import { prisma } from "@/lib/prisma";
import { deleteOldUsage } from "@/lib/usage-limits";
import { revalidatePath } from "next/cache";

/*
 * Challenge lifecycle steps that run on a schedule, not from the browser.
 * These are deliberately not server actions: they have no auth checks of
 * their own, so only the cron route may call them.
 */

/** Check-in states that still count as "handed in" for a milestone. */
const LIVE_SUBMISSION = ["PENDING", "AI_REVIEWING", "COMMUNITY_VOTING", "DISPUTE", "APPROVED"] as const;
/** Check-in states that are still waiting on a decision. */
const UNDECIDED_SUBMISSION = ["PENDING", "AI_REVIEWING", "COMMUNITY_VOTING", "DISPUTE"] as const;

export async function eliminateParticipant(participantId: string, milestoneId: string) {
  const participant = await prisma.participant.update({
    where: { id: participantId },
    data: {
      status: "ELIMINATED",
      eliminatedAt: new Date(),
      eliminationMilestoneId: milestoneId,
    },
    include: {
      user: { select: { displayName: true } },
      challenge: { select: { name: true } },
    },
  });

  await prisma.chatMessage.create({
    data: {
      challengeId: participant.challengeId,
      userId: participant.userId,
      content: `${participant.user.displayName || "A participant"} missed a milestone and is out of the challenge.`,
      isSystem: true,
    },
  });

  await prisma.notification.create({
    data: {
      userId: participant.userId,
      challengeId: participant.challengeId,
      type: "ELIMINATED",
      title: "You're out of the challenge",
      body: `You missed a milestone in ${participant.challenge.name}, so your stake stays in the pool.`,
    },
  });
}

export async function completeChallenge(challengeId: string) {
  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: { participants: { where: { status: "ACTIVE" } } },
  });
  if (!challenge || challenge.status !== "ACTIVE") return { winners: 0, prizePerWinner: 0 };

  const winners = challenge.participants;
  const grossPerWinner = winners.length > 0 ? challenge.prizePool / winners.length : 0;
  const feePerWinner = grossPerWinner * (challenge.platformFeePercent / 100);
  const prizePerWinner = grossPerWinner - feePerWinner;

  await prisma.$transaction([
    prisma.challenge.update({
      where: { id: challengeId },
      data: { status: "COMPLETED", winnersCount: winners.length },
    }),
    ...winners.flatMap((p) => [
      prisma.participant.update({
        where: { id: p.id },
        data: { status: "WINNER", payoutAmount: prizePerWinner },
      }),
      prisma.payout.create({
        data: {
          challengeId,
          participantId: p.id,
          amount: grossPerWinner,
          platformFee: feePerWinner,
          netAmount: prizePerWinner,
          status: "PENDING",
        },
      }),
      // totalEarned is added when the payout is actually transferred.
      prisma.user.update({
        where: { id: p.userId },
        data: { challengesWon: { increment: 1 }, xp: { increment: 500 } },
      }),
      prisma.notification.create({
        data: {
          userId: p.userId,
          challengeId,
          type: "CHALLENGE_ENDED",
          title: "You finished the challenge",
          body: `You made it through ${challenge.name}. Your share of the pool is on its way.`,
        },
      }),
    ]),
  ]);

  return { winners: winners.length, prizePerWinner };
}

/**
 * Close voting that ran past its deadline. With votes, the majority decides.
 * With no votes, the check-in goes to an admin as a dispute.
 */
async function resolveExpiredVotes(now: Date) {
  const expired = await prisma.submission.findMany({
    where: { status: "COMMUNITY_VOTING", votingDeadline: { lt: now } },
    include: { participant: true },
  });

  for (const s of expired) {
    const total = s.communityApprove + s.communityReject;
    const status = total === 0 ? "DISPUTE" : s.communityApprove >= s.communityReject ? "APPROVED" : "REJECTED";

    await prisma.submission.update({
      where: { id: s.id },
      data: { status, reviewedAt: now },
    });

    if (status === "APPROVED") {
      await prisma.milestone.update({
        where: { id: s.milestoneId },
        data: { completedCount: { increment: 1 } },
      });
      await prisma.participant.update({
        where: { id: s.participantId },
        data: { lastSubmissionAt: now, xpEarned: { increment: 100 } },
      });
      await prisma.user.update({
        where: { id: s.participant.userId },
        data: { xp: { increment: 100 } },
      });
    }
  }
  return expired.length;
}

/**
 * Knock out anyone who let a milestone deadline pass without a check-in that is
 * approved or still under review. Someone whose check-in is rejected after the
 * deadline is knocked out on the next run.
 */
async function eliminateMissedMilestones(now: Date) {
  let eliminated = 0;
  const challenges = await prisma.challenge.findMany({
    where: { status: "ACTIVE" },
    include: {
      milestones: { where: { deadline: { lt: now } } },
      participants: { where: { status: "ACTIVE" } },
    },
  });

  for (const challenge of challenges) {
    for (const milestone of challenge.milestones) {
      for (const participant of challenge.participants) {
        if (participant.status !== "ACTIVE") continue;
        const handedIn = await prisma.submission.count({
          where: {
            participantId: participant.id,
            milestoneId: milestone.id,
            status: { in: [...LIVE_SUBMISSION] },
          },
        });
        if (handedIn === 0) {
          await eliminateParticipant(participant.id, milestone.id);
          participant.status = "ELIMINATED";
          eliminated++;
        }
      }

      if (milestone.status === "PENDING" || milestone.status === "ACTIVE") {
        await prisma.milestone.update({
          where: { id: milestone.id },
          data: { status: milestone.completedCount > 0 ? "COMPLETED" : "FAILED" },
        });
      }
    }
    revalidatePath(`/challenges/${challenge.id}`);
  }
  return eliminated;
}

/** End challenges whose end date has passed, once no check-ins are still being decided. */
async function completeFinishedChallenges(now: Date) {
  let completed = 0;
  const due = await prisma.challenge.findMany({
    where: { status: "ACTIVE", endsAt: { lt: now } },
    select: { id: true },
  });

  for (const { id } of due) {
    const undecided = await prisma.submission.count({
      where: { challengeId: id, status: { in: [...UNDECIDED_SUBMISSION] } },
    });
    if (undecided > 0) continue;
    await completeChallenge(id);
    revalidatePath(`/challenges/${id}`);
    completed++;
  }
  return completed;
}

export async function runDailyChallengeJob(now = new Date()) {
  const votesResolved = await resolveExpiredVotes(now);
  const eliminated = await eliminateMissedMilestones(now);
  const challengesCompleted = await completeFinishedChallenges(now);
  const oldUsageDeleted = await deleteOldUsage(now);
  return { votesResolved, eliminated, challengesCompleted, oldUsageDeleted };
}
