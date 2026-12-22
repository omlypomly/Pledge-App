"use server";

import { auth } from "@clerk/nextjs/server";
import { checkChallengeMakesSense, generateMilestones } from "@/lib/ai/verification";
import { validateGoal, DURATIONS } from "@/lib/validation/challenge";

/** Used by the create form when someone leaves the goal step. */
export async function checkGoal(input: { name: string; description: string; goalType: string }) {
  const { userId } = await auth();
  if (!userId) return { ok: false as const, errors: { form: "Sign in to continue." } };

  const errors = validateGoal(input);
  if (Object.keys(errors).length) return { ok: false as const, errors };

  const sense = await checkChallengeMakesSense(input);
  if (!sense.sensible) {
    return { ok: false as const, errors: { description: sense.reason || "This doesn't read like a goal you can prove. Try describing it more clearly." } };
  }
  return { ok: true as const };
}

/** Drafts milestones with AI on the server, so the API key never reaches the browser. */
export async function draftMilestones(input: { description: string; goalType: string; durationMonths: number }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Sign in to continue.");
  if (!DURATIONS.includes(input.durationMonths as never)) throw new Error("Pick a length for the challenge first.");
  return generateMilestones(input.description, input.durationMonths, input.goalType);
}
