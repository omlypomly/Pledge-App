import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { UserError } from "@/lib/errors";

/** The signed-in person's database record. Throws if they're signed out, unknown or suspended. */
export async function requireUser() {
  const { userId: clerkId } = await auth();
  if (!clerkId) throw new UserError("Sign in to continue.");
  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) throw new UserError("Finish setting up your account first.");
  if (user.isBanned) throw new UserError("This account is suspended.");
  return user;
}

/** Same as requireUser, for anything that needs a confirmed age and accepted terms. */
export async function requireReadyUser() {
  const user = await requireUser();
  if (!user.ageVerified || !user.tosAccepted) throw new UserError("Finish setting up your account first.");
  return user;
}

/** Someone's place in a challenge, or an error if they aren't in it. */
export async function requireParticipant(userId: string, challengeId: unknown) {
  const participant =
    typeof challengeId === "string"
      ? await prisma.participant.findUnique({ where: { userId_challengeId: { userId, challengeId } } })
      : null;
  if (!participant) throw new UserError("You're not in this challenge.");
  return participant;
}
