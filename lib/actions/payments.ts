"use server";

import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAppUrl } from "@/lib/app-url";

/**
 * Sends the current user to Stripe Checkout to pay their stake for a challenge.
 * The Stripe webhook marks the stake as paid once the payment succeeds.
 */
export async function startStakeCheckout(challengeId: string) {
  const { userId: clerkId } = await auth();
  if (!clerkId) throw new Error("Unauthorized");

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) throw new Error("User not found");

  const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
  if (!challenge) throw new Error("Challenge not found");
  if (challenge.status !== "DRAFT" && challenge.status !== "PENDING") {
    throw new Error("This challenge isn't taking stakes anymore");
  }

  const participant = await prisma.participant.findUnique({
    where: { userId_challengeId: { userId: user.id, challengeId } },
  });
  if (!participant) throw new Error("Join the challenge before paying your stake");
  if (participant.depositedAt) redirect(`/challenges/${challengeId}`);

  const appUrl = await getAppUrl();
  const metadata = {
    challengeId,
    userId: user.id,
    participantId: participant.id,
    type: "stake_deposit",
  };

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: user.email ?? undefined,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: Math.round(participant.stakeAmount * 100),
          product_data: { name: `Stake for "${challenge.name}"` },
        },
      },
    ],
    payment_intent_data: { metadata },
    metadata,
    success_url: `${appUrl}/challenges/${challengeId}?stake=paid`,
    cancel_url: `${appUrl}/challenges/${challengeId}?stake=cancelled`,
  });

  if (!session.url) throw new Error("Couldn't start checkout");
  redirect(session.url);
}

export async function processPayouts(challengeId: string) {
  const { userId: clerkId } = await auth();
  if (!clerkId) throw new Error("Unauthorized");

  const user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user || user.role !== "ADMIN") throw new Error("Admin only");

  const payouts = await prisma.payout.findMany({
    where: { challengeId, status: "PENDING" },
    include: {
      participant: {
        include: { user: { select: { stripeAccountId: true, id: true } } },
      },
    },
  });

  const results = [];

  for (const payout of payouts) {
    const stripeAccountId = payout.participant.user.stripeAccountId;

    if (!stripeAccountId) {
      results.push({ payoutId: payout.id, error: "No Stripe account" });
      continue;
    }

    try {
      const transfer = await stripe.transfers.create({
        amount: Math.round(payout.netAmount * 100),
        currency: "usd",
        destination: stripeAccountId,
        metadata: {
          challengeId,
          payoutId: payout.id,
          userId: payout.participant.user.id,
        },
      });

      await prisma.payout.update({
        where: { id: payout.id },
        data: {
          status: "COMPLETED",
          stripeTransferId: transfer.id,
          processedAt: new Date(),
        },
      });

      await prisma.user.update({
        where: { id: payout.participant.user.id },
        data: { totalEarned: { increment: payout.netAmount } },
      });

      results.push({ payoutId: payout.id, success: true, transferId: transfer.id });
    } catch (err) {
      results.push({ payoutId: payout.id, error: String(err) });
    }
  }

  revalidatePath(`/challenges/${challengeId}`);
  return { success: true, results };
}
