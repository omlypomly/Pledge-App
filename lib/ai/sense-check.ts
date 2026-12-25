import { checkChallengeMakesSense, type SenseCheck } from "@/lib/ai/verification";
import { takeUsage } from "@/lib/usage-limits";

/**
 * The AI sense check, up to the person's limit. Past it the check is skipped rather
 * than blocking them, because the rule-based checks have already passed.
 */
export async function senseCheckWithinLimit(
  userId: string,
  input: Parameters<typeof checkChallengeMakesSense>[0]
): Promise<SenseCheck> {
  if (!process.env.OPENAI_API_KEY) return { sensible: true, reason: "" };
  const usage = await takeUsage(userId, "ai.goal-check");
  return usage.ok ? checkChallengeMakesSense(input) : { sensible: true, reason: "" };
}
