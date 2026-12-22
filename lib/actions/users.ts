"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { UserError, returnUserErrors } from "@/lib/errors";
import { requireUsage, takeUsage } from "@/lib/usage-limits";
import { revalidatePath } from "next/cache";
import { validateBio, validateDisplayName, validateOnboarding, validateUsername } from "@/lib/validation/profile";

export async function syncUser() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return null;

  const clerkUser = await currentUser();
  if (!clerkUser) return null;

  const email =
    clerkUser.emailAddresses[0]?.emailAddress || "";
  const displayName =
    `${clerkUser.firstName || ""} ${clerkUser.lastName || ""}`.trim() ||
    email.split("@")[0];

  const user = await prisma.user.upsert({
    where: { clerkId },
    // Keep the name the person chose during onboarding; only fill it in on first sign-in.
    update: {
      email,
      avatarUrl: clerkUser.imageUrl,
      lastActiveAt: new Date(),
    },
    create: {
      clerkId,
      email,
      displayName,
      avatarUrl: clerkUser.imageUrl,
    },
  });

  return user;
}

/** What other signed-in people can see. Never add email, payment or moderation fields here. */
export async function getUserProfile(userId: string) {
  await requireUser();
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      displayName: true,
      username: true,
      avatarUrl: true,
      bio: true,
      xp: true,
      level: true,
      streakCount: true,
      longestStreak: true,
      totalEarned: true,
      challengesWon: true,
      challengesEntered: true,
      badges: true,
      participants: {
        include: {
          challenge: {
            select: { id: true, name: true, status: true, endsAt: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });
}

export async function updateProfile(input: { displayName?: string; username?: string; bio?: string }) {
  return returnUserErrors(async () => {
    const user = await requireUser();

    // Copy the editable fields one by one. The browser controls this object, so passing it
    // straight to the database would let someone set their own role, XP or earnings.
    const { displayName, username, bio } = input;
    for (const value of [displayName, username, bio]) {
      if (value !== undefined && typeof value !== "string") throw new UserError("That didn't look right. Try again.");
    }
    const problem =
      (displayName !== undefined && validateDisplayName(displayName)) ||
      (username && validateUsername(username)) ||
      (bio !== undefined && validateBio(bio));
    if (problem) throw new UserError(problem);
    await requireUsage(user.id, "profile.update");

    const cleanUsername = username?.trim().toLowerCase() || undefined;
    if (cleanUsername) {
      const existing = await prisma.user.findFirst({ where: { username: cleanUsername, id: { not: user.id } } });
      if (existing) throw new UserError("Username already taken");
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { displayName: displayName?.trim(), username: cleanUsername, bio: bio?.trim() },
    });

    revalidatePath(`/profile/${user.id}`);
    return { success: true as const };
  });
}

export async function acceptTerms() {
  const { userId: clerkId } = await auth();
  if (!clerkId) throw new Error("Unauthorized");

  await prisma.user.update({
    where: { clerkId },
    data: { tosAccepted: true },
  });

  return { success: true };
}

export async function verifyAge() {
  const { userId: clerkId } = await auth();
  if (!clerkId) throw new Error("Unauthorized");

  await prisma.user.update({
    where: { clerkId },
    data: { ageVerified: true },
  });

  return { success: true };
}

export async function getLeaderboard(limit = 50) {
  return prisma.user.findMany({
    // People who haven't finished signing up haven't agreed to be shown publicly.
    where: { isBanned: false, tosAccepted: true },
    select: {
      id: true,
      displayName: true,
      avatarUrl: true,
      username: true,
      xp: true,
      level: true,
      challengesWon: true,
      totalEarned: true,
      challengesEntered: true,
    },
    orderBy: { xp: "desc" },
    take: Math.min(limit, 100),
  });
}

export async function getNotifications() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return [];

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return [];

  return prisma.notification.findMany({
    where: { userId: user.id },
    include: {
      challenge: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function markNotificationsRead() {
  const { userId: clerkId } = await auth();
  if (!clerkId) return;

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) return;

  await prisma.notification.updateMany({
    where: { userId: user.id, isRead: false },
    data: { isRead: true },
  });

  revalidatePath("/dashboard");
}

/** Saves the onboarding answers. Returns field errors instead of throwing so the form can show them. */
export async function completeOnboarding(input: {
  displayName: string;
  username: string;
  isAdult: boolean;
  acceptsTerms: boolean;
}) {
  const user = await syncUser();
  if (!user) return { ok: false as const, errors: { form: "Sign in to continue." } };

  const errors = validateOnboarding(input);
  if (Object.keys(errors).length) return { ok: false as const, errors };

  if (user.isBanned) return { ok: false as const, errors: { form: "This account is suspended." } };
  const usage = await takeUsage(user.id, "profile.update");
  if (!usage.ok) return { ok: false as const, errors: { form: usage.message } };

  const username = input.username.trim().toLowerCase();
  const taken = await prisma.user.findFirst({ where: { username, id: { not: user.id } } });
  if (taken) return { ok: false as const, errors: { username: "That username is taken. Try another." } };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      displayName: input.displayName.trim(),
      username,
      ageVerified: true,
      tosAccepted: true,
    },
  });
  revalidatePath("/dashboard");
  return { ok: true as const };
}
