"use server";

import { requireParticipant, requireReadyUser, requireUser } from "@/lib/auth";
import { UserError, returnUserErrors } from "@/lib/errors";
import { requireUsage, takeUsage } from "@/lib/usage-limits";
import { proofProblem } from "@/lib/validation/proof";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { skippedVerification, verifyMilestoneProof } from "@/lib/ai/verification";
import { inspectProofImages, summarizeProofChecks } from "@/lib/ai/proof-checks";
import { addHours } from "date-fns";

export async function submitMilestoneProof(data: {
  challengeId: string;
  milestoneId: string;
  proofUrls: string[];
  proofType: string;
  notes?: string;
}) {
  return returnUserErrors(() => submitProof(data));
}

async function submitProof(data: Parameters<typeof submitMilestoneProof>[0]) {
  const user = await requireReadyUser();
  const participant = await requireParticipant(user.id, data.challengeId);
  if (participant.status === "ELIMINATED") throw new UserError("You're out of this challenge.");
  if (participant.status !== "ACTIVE") throw new UserError("Only people who have paid their stake can check in.");

  const problem = proofProblem(data);
  if (problem) throw new UserError(problem);

  const milestone = await prisma.milestone.findFirst({
    where: { id: String(data.milestoneId), challengeId: participant.challengeId },
    include: { challenge: true },
  });
  if (!milestone) throw new UserError("Milestone not found");
  if (milestone.challenge.status !== "ACTIVE") throw new UserError("This challenge isn't running.");

  await requireUsage(user.id, "proof.submit");

  const submission = await prisma.$transaction(async (tx) => {
    // Lock the participant so a double click can't create two check-ins, and two AI checks.
    await tx.$executeRaw`SELECT 1 FROM "Participant" WHERE id = ${participant.id} FOR UPDATE`;
    const existing = await tx.submission.findFirst({
      where: {
        participantId: participant.id,
        milestoneId: milestone.id,
        status: { in: ["APPROVED", "PENDING", "AI_REVIEWING", "COMMUNITY_VOTING"] },
      },
    });
    if (existing) throw new UserError("Already submitted for this milestone");

    return tx.submission.create({
      data: {
        participantId: participant.id,
        milestoneId: milestone.id,
        challengeId: participant.challengeId,
        proofUrls: data.proofUrls,
        proofType: data.proofType as never,
        notes: data.notes,
        status: "AI_REVIEWING",
      },
    });
  });

  // Run AI verification
  try {
    // File checks the AI can't do reliably: reused photos and photo dates.
    const facts = await inspectProofImages(data.proofUrls);
    const hashes = facts.map((f) => f.sha256).filter((h): h is string => Boolean(h));
    const earlier = hashes.length
      ? await prisma.submission.findMany({
          where: {
            challengeId: data.challengeId,
            id: { not: submission.id },
            OR: hashes.map((h) => ({ pHashFingerprint: { contains: h } })),
          },
          select: { pHashFingerprint: true },
        })
      : [];
    const seen = new Set(earlier.flatMap((e) => (e.pHashFingerprint ?? "").split(",")));
    const duplicateUrls = facts.filter((f) => f.sha256 && seen.has(f.sha256)).map((f) => f.url);

    const previousMilestone = await prisma.milestone.findFirst({
      where: { challengeId: data.challengeId, orderIndex: { lt: milestone.orderIndex } },
      orderBy: { orderIndex: "desc" },
    });
    const windowStart = previousMilestone?.deadline ?? milestone.challenge.startsAt ?? null;
    const checks = summarizeProofChecks(facts, duplicateUrls, { from: windowStart, to: new Date() });

    await prisma.submission.update({
      where: { id: submission.id },
      data: { pHashFingerprint: hashes.join(",") || null },
    });

    // Money rides on check-ins, so running out of AI checks sends one to a group vote instead of refusing it.
    const usage = await takeUsage(user.id, "ai.proof-check");
    const rawAi = usage.ok
      ? await verifyMilestoneProof(
          data.proofUrls,
          milestone.description,
          milestone.challenge.goalType,
          milestone.targetValue ?? undefined,
          milestone.targetUnit ?? undefined
        )
      : skippedVerification("The daily limit for AI checks was reached, so this check-in needs a group vote.");
    const aiResult = {
      ...rawAi,
      confidence: Math.min(rawAi.confidence, checks.confidenceCap),
      flags: [...rawAi.flags, ...checks.flags],
      analysis: [rawAi.analysis, ...checks.notes].join(" "),
    };

    let newStatus: string;
    let votingDeadline: Date | undefined;

    if (aiResult.confidence >= 80) {
      newStatus = "APPROVED";
      await prisma.milestone.update({
        where: { id: data.milestoneId },
        data: { completedCount: { increment: 1 } },
      });
      await prisma.participant.update({
        where: { id: participant.id },
        data: {
          lastSubmissionAt: new Date(),
          xpEarned: { increment: 100 },
        },
      });
      await prisma.user.update({
        where: { id: user.id },
        data: { xp: { increment: 100 } },
      });
    } else {
      newStatus = "COMMUNITY_VOTING";
      votingDeadline = addHours(new Date(), 24);
    }

    await prisma.submission.update({
      where: { id: submission.id },
      data: {
        status: newStatus as never,
        aiConfidence: aiResult.confidence,
        aiAnalysis: aiResult.analysis,
        aiFlags: aiResult.flags,
        riskScore: aiResult.riskScore,
        votingDeadline,
      },
    });

    revalidatePath(`/challenges/${data.challengeId}`);
    return {
      success: true,
      submissionId: submission.id,
      status: newStatus,
      aiConfidence: aiResult.confidence,
      requiresVoting: newStatus === "COMMUNITY_VOTING",
    };
  } catch {
    await prisma.submission.update({
      where: { id: submission.id },
      data: { status: "COMMUNITY_VOTING", votingDeadline: addHours(new Date(), 24) },
    });
    return {
      success: true,
      submissionId: submission.id,
      status: "COMMUNITY_VOTING",
      requiresVoting: true,
    };
  }
}

export async function voteOnSubmission(submissionId: string, voteType: "APPROVE" | "REJECT") {
  return returnUserErrors(() => castVote(submissionId, voteType));
}

async function castVote(submissionId: string, voteType: "APPROVE" | "REJECT") {
  const user = await requireReadyUser();
  if (voteType !== "APPROVE" && voteType !== "REJECT") throw new UserError("Pick approve or reject.");

  const submission = await prisma.submission.findUnique({
    where: { id: String(submissionId) },
    include: { participant: true },
  });
  if (!submission) throw new UserError("Submission not found");

  // Joining is free, so only people with a paid stake still in play get a say.
  const participant = await requireParticipant(user.id, submission.challengeId);
  if (participant.status !== "ACTIVE") throw new UserError("Only people still in the challenge can vote.");
  if (participant.id === submission.participantId) throw new UserError("Cannot vote on own submission");
  if (submission.status !== "COMMUNITY_VOTING") throw new UserError("Not in voting phase");

  const existing = await prisma.vote.findUnique({
    where: { submissionId_userId: { submissionId, userId: user.id } },
  });
  if (existing) throw new UserError("Already voted");
  await requireUsage(user.id, "vote");

  await prisma.$transaction([
    prisma.vote.create({
      data: {
        submissionId,
        participantId: participant.id,
        userId: user.id,
        voteType: voteType as never,
      },
    }),
    prisma.submission.update({
      where: { id: submissionId },
      data:
        voteType === "APPROVE"
          ? { communityApprove: { increment: 1 } }
          : { communityReject: { increment: 1 } },
    }),
  ]);

  const updated = await prisma.submission.findUnique({ where: { id: submissionId } });
  if (!updated) throw new Error("Submission not found");

  const totalVotes = updated.communityApprove + updated.communityReject;
  const approveRatio = updated.communityApprove / Math.max(totalVotes, 1);

  // Small challenges may have fewer than 3 other active people, so the quorum
  // shrinks to however many can vote. Otherwise the check-in would never resolve.
  const eligibleVoters = await prisma.participant.count({
    where: {
      challengeId: submission.challengeId,
      status: "ACTIVE",
      id: { not: submission.participantId },
    },
  });
  const quorum = Math.max(1, Math.min(3, eligibleVoters));

  let finalStatus = updated.status;
  if (totalVotes >= quorum) {
    if (approveRatio >= 0.6) {
      finalStatus = "APPROVED";
    } else if (approveRatio <= 0.4) {
      finalStatus = "REJECTED";
    } else if (totalVotes >= Math.max(quorum, 5) || totalVotes >= eligibleVoters) {
      finalStatus = "DISPUTE";
    }
  }

  if (finalStatus !== updated.status) {
    // Two votes can land together. Only the one that closes the voting hands out XP.
    const closed = await prisma.submission.updateMany({
      where: { id: submissionId, status: "COMMUNITY_VOTING" },
      data: { status: finalStatus as never, reviewedAt: new Date() },
    });

    if (closed.count > 0 && finalStatus === "APPROVED") {
      await prisma.milestone.update({
        where: { id: submission.milestoneId },
        data: { completedCount: { increment: 1 } },
      });
      // XP goes to the person whose check-in was approved, not the voter.
      await prisma.participant.update({
        where: { id: submission.participantId },
        data: { lastSubmissionAt: new Date(), xpEarned: { increment: 100 } },
      });
      await prisma.user.update({
        where: { id: submission.participant.userId },
        data: { xp: { increment: 100 } },
      });
    }
  }

  revalidatePath(`/challenges/${submission.challengeId}`);
  revalidatePath("/dashboard");
  return { success: true, newStatus: finalStatus };
}

export async function getSubmissionsForVoting(challengeId: string) {
  const user = await requireUser();
  const participant = await requireParticipant(user.id, challengeId);
  if (participant.status !== "ACTIVE") return [];

  return prisma.submission.findMany({
    where: {
      challengeId,
      status: "COMMUNITY_VOTING",
      participant: { userId: { not: user.id } },
      votes: { none: { userId: user.id } },
    },
    include: {
      milestone: true,
      participant: {
        include: {
          user: { select: { displayName: true, avatarUrl: true } },
        },
      },
    },
    orderBy: { votingDeadline: "asc" },
  });
}
