"use server";

import { auth } from "@clerk/nextjs/server";
import { starterDescription, writeDescription, type DescriptionInput } from "@/lib/ai/describe";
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

/**
 * Writes the challenge description from its name and goal type.
 * Without AI, an empty box still gets a starter to edit, but the person's own words are never replaced by one.
 */
export async function draftDescription(input: DescriptionInput) {
  const { userId } = await auth();
  if (!userId) return { ok: false as const, errors: { description: "Sign in to continue." } };

  const { name, goalType, description: tooLong } = validateGoal(input);
  if (name || goalType) return { ok: false as const, errors: { ...(name && { name }), ...(goalType && { goalType }) } };
  if (input.description.trim().length > 500) return { ok: false as const, errors: { description: tooLong } };

  const written = await writeDescription(input);
  if (written) return { ok: true as const, description: written, source: "ai" as const };
  if (input.description.trim()) {
    return { ok: false as const, errors: { description: "The AI writer isn't available right now, so your text is unchanged." } };
  }
  return { ok: true as const, description: starterDescription(input), source: "starter" as const };
}
