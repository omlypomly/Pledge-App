"use server";

import { requireReadyUser, requireUser } from "@/lib/auth";
import { UserError, returnUserErrors } from "@/lib/errors";
import { requireUsage } from "@/lib/usage-limits";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { validateChallenge } from "@/lib/validation/challenge";
import { senseCheckWithinLimit } from "@/lib/ai/sense-check";
import { generateInviteCode, generateInviteLink } from "@/lib/utils";
import { getAppUrl } from "@/lib/app-url";
import type { CreateChallengeInput } from "@/types";
import { addMonths } from "date-fns";

export async function createChallenge(input: CreateChallengeInput) {
  try {
    const user = await requireReadyUser();

    // Never trust the browser: run the same checks the form runs, plus the AI sense check.
    const errors = validateChallenge(input);
    if (Object.keys(errors).length) {
      return { success: false as const, error: Object.values(errors)[0], errors };
    }
    await requireUsage(user.id, "challenge.create");
    const sense = await senseCheckWithinLimit(user.id, input);
    if (!sense.sensible) {
      return {
        success: false as const,
        error: sense.reason || "This challenge doesn't read like a goal you can prove.",
        errors: { description: sense.reason },
      };
    }

  const inviteCode = generateInviteCode();
  const inviteLink = generateInviteLink(await getAppUrl(), inviteCode);

  const challenge = await prisma.challenge.create({
    data: {
      name: input.name.trim(),
      description: input.description.trim(),
      goalType: input.goalType as never,
      verificationMethod: input.verificationMethod as never,
      durationMonths: input.durationMonths,
      stakeAmount: input.stakeAmount,
      maxParticipants: input.maxParticipants,
      inviteCode,
      inviteLink,
      creatorId: user.id,
      milestones: {
        create: input.milestones.map((m, i) => ({
          title: m.title.trim(),
          description: m.description.trim(),
          deadline: m.deadline,
          targetValue: m.targetValue,
          targetUnit: m.targetUnit?.trim() || undefined,
          orderIndex: i + 1,
        })),
      },
    },
    include: { milestones: true },
  });

  await prisma.participant.create({
    data: {
      userId: user.id,
      challengeId: challenge.id,
      stakeAmount: input.stakeAmount,
      status: "INVITED",
    },
  });

    revalidatePath("/dashboard");
    return { success: true as const, challenge };
  } catch (error) {
    if (error instanceof UserError) return { success: false as const, error: error.message };
    console.error("createChallenge error:", error);
    return { success: false as const, error: "Failed to create challenge" };
  }
}

export async function joinChallenge(inviteCode: string) {
  return returnUserErrors(async () => {
    const user = await requireReadyUser();
    await requireUsage(user.id, "challenge.join");

    const challengeId = await prisma.$transaction(async (tx) => {
      const found = await tx.challenge.findUnique({ where: { inviteCode: String(inviteCode) }, select: { id: true } });
      if (!found) throw new UserError("Challenge not found");
      // Lock the challenge so two people can't both take the last spot.
      await tx.$executeRaw`SELECT 1 FROM "Challenge" WHERE id = ${found.id} FOR UPDATE`;

      const challenge = await tx.challenge.findUniqueOrThrow({
        where: { id: found.id },
        include: { participants: { select: { userId: true } } },
      });
      if (challenge.status === "ACTIVE") throw new UserError("Challenge already started");
      if (challenge.status !== "DRAFT" && challenge.status !== "PENDING") throw new UserError("Challenge is over");
      if (challenge.participants.some((p) => p.userId === user.id)) throw new UserError("Already joined this challenge");
      if (challenge.participants.length >= challenge.maxParticipants) throw new UserError("Challenge is full");

      await tx.participant.create({
        data: { userId: user.id, challengeId: challenge.id, stakeAmount: challenge.stakeAmount, status: "INVITED" },
      });
      await tx.chatMessage.create({
        data: {
          challengeId: challenge.id,
          userId: user.id,
          content: `${user.displayName || "A new member"} joined the challenge! 🎉`,
          isSystem: true,
        },
      });
      return challenge.id;
    });

    revalidatePath(`/challenges/${challengeId}`);
    return { challengeId };
  });
}

/** Only people in the challenge and admins can open it, because it holds the chat, the proof and the invite code. */
export async function getChallengeById(id: string) {
  const user = await requireUser();

  return prisma.challenge.findFirst({
    where: { id, ...(user.role !== "ADMIN" && { participants: { some: { userId: user.id } } }) },
    include: {
      creator: {
        select: { id: true, displayName: true, avatarUrl: true, username: true },
      },
      participants: {
        include: {
          user: {
            select: {
              id: true,
              displayName: true,
              avatarUrl: true,
              username: true,
              xp: true,
              level: true,
            },
          },
        },
        orderBy: { joinedAt: "asc" },
      },
      milestones: {
        orderBy: { orderIndex: "asc" },
        include: {
          submissions: {
            where: { participant: { userId: user.id } },
            orderBy: { submittedAt: "desc" },
            take: 1,
          },
        },
      },
      _count: { select: { participants: true, chatMessages: true } },
    },
  });
}

export async function getUserChallenges() {
  const user = await requireUser();

  return prisma.challenge.findMany({
    where: {
      participants: { some: { userId: user.id } },
    },
    include: {
      creator: {
        select: { displayName: true, avatarUrl: true },
      },
      participants: {
        select: { userId: true, status: true, depositedAt: true },
      },
      milestones: {
        select: { id: true, title: true, status: true, deadline: true },
        orderBy: { orderIndex: "asc" },
      },
      _count: { select: { participants: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function startChallenge(challengeId: string) {
  const user = await requireReadyUser();

  const challenge = await prisma.challenge.findUnique({
    where: { id: challengeId },
    include: {
      participants: { where: { depositedAt: { not: null } } },
    },
  });

  if (!challenge) throw new Error("Challenge not found");
  if (challenge.creatorId !== user.id) throw new Error("Not the creator");
  if (challenge.status !== "PENDING") throw new Error("Challenge not in pending state");

  const now = new Date();
  const endsAt = addMonths(now, challenge.durationMonths);

  // Only the first of two quick clicks finds the challenge still waiting to start.
  const started = await prisma.challenge.updateMany({
    where: { id: challengeId, status: "PENDING" },
    data: {
      status: "ACTIVE",
      startsAt: now,
      endsAt,
      prizePool: challenge.participants.length * challenge.stakeAmount,
      totalParticipants: challenge.participants.length,
    },
  });
  if (started.count === 0) throw new Error("Challenge not in pending state");

  await prisma.participant.updateMany({
    where: { challengeId, depositedAt: { not: null } },
    data: { status: "ACTIVE" },
  });

  await prisma.chatMessage.create({
    data: {
      challengeId,
      userId: user.id,
      content: "🚀 Challenge has officially started! Good luck everyone!",
      isSystem: true,
    },
  });

  revalidatePath(`/challenges/${challengeId}`);
  return { success: true };
}
