"use server";

import { requireReadyUser } from "@/lib/auth";
import { UserError, returnUserErrors } from "@/lib/errors";
import { requireUsage } from "@/lib/usage-limits";
import { starterDescription, writeDescription, type DescriptionInput } from "@/lib/ai/describe";
import { generateMilestones } from "@/lib/ai/verification";
import { senseCheckWithinLimit } from "@/lib/ai/sense-check";
import { validateGoal, DURATIONS, GOAL_TYPES } from "@/lib/validation/challenge";

/** Used by the create form when someone leaves the goal step. */
export async function checkGoal(input: { name: string; description: string; goalType: string }) {
  const user = await returnUserErrors(requireReadyUser);
  if ("error" in user) return { ok: false as const, errors: { description: user.error } };

  const errors = validateGoal(input);
  if (Object.keys(errors).length) return { ok: false as const, errors };

  const sense = await senseCheckWithinLimit(user.id, input);
  if (!sense.sensible) {
    return { ok: false as const, errors: { description: sense.reason || "This doesn't read like a goal you can prove. Try describing it more clearly." } };
  }
  return { ok: true as const };
}

/** Drafts milestones with AI on the server, so the API key never reaches the browser. */
export async function draftMilestones(input: { description: string; goalType: string; durationMonths: number }) {
  return returnUserErrors(async () => {
    const user = await requireReadyUser();
    if (!DURATIONS.includes(input.durationMonths as never)) throw new UserError("Pick a length for the challenge first.");
    if (!GOAL_TYPES.includes(input.goalType as never)) throw new UserError("Pick the kind of goal first.");
    if (typeof input.description !== "string" || !input.description.trim() || input.description.length > 500) {
      throw new UserError("Describe the goal in 500 characters or fewer first.");
    }
    await requireUsage(user.id, "ai.milestones");
    return { milestones: await generateMilestones(input.description, input.durationMonths, input.goalType) };
  });
}

/**
 * Writes the challenge description from its name and goal type.
 * Without AI, an empty box still gets a starter to edit, but the person's own words are never replaced by one.
 */
export async function draftDescription(input: DescriptionInput) {
  const user = await returnUserErrors(requireReadyUser);
  if ("error" in user) return { ok: false as const, errors: { description: user.error } };

  const { name, goalType, description: tooLong } = validateGoal(input);
  if (name || goalType) return { ok: false as const, errors: { ...(name && { name }), ...(goalType && { goalType }) } };
  if (input.description.trim().length > 500) return { ok: false as const, errors: { description: tooLong } };

  // Without a key nothing is spent, so the free starter text doesn't count towards the limit.
  if (process.env.OPENAI_API_KEY) {
    const usage = await returnUserErrors(() => requireUsage(user.id, "ai.description"));
    if (usage) return { ok: false as const, errors: { description: usage.error } };
  }

  const written = await writeDescription(input);
  if (written) return { ok: true as const, description: written, source: "ai" as const };
  if (input.description.trim()) {
    return { ok: false as const, errors: { description: "The AI writer isn't available right now, so your text is unchanged." } };
  }
  return { ok: true as const, description: starterDescription(input), source: "starter" as const };
}
