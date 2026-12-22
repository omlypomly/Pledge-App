import { addDays, addMonths } from "date-fns";
import { gibberishReason, lengthReason, wordCountReason } from "./text";

export const GOAL_TYPES = [
  "FITNESS_WEIGHT_LOSS", "FITNESS_RUNNING", "FITNESS_CYCLING", "FINANCE_SAVINGS", "FINANCE_DEBT_PAYOFF",
  "HABIT_QUIT_SMOKING", "HABIT_READING", "LEARNING_CODING", "LEARNING_LANGUAGE", "BUSINESS_REVENUE", "CUSTOM",
] as const;
export const VERIFICATION_METHODS = ["PHOTO_UPLOAD", "VIDEO_UPLOAD", "STRAVA", "APPLE_HEALTH", "BANK_STATEMENT", "CUSTOM"] as const;
export const DURATIONS = [2, 3, 6, 12] as const;

export const LIMITS = {
  stakeMin: 10,
  stakeMax: 10_000,
  peopleMin: 2,
  peopleMax: 15,
  milestonesMax: 12,
} as const;

/** Field name → message. Empty means valid. */
export type Errors = Record<string, string>;

function firstOf(...reasons: (string | null)[]) {
  return reasons.find(Boolean) ?? null;
}

export function validateGoal(input: { name: string; description: string; goalType: string }): Errors {
  const e: Errors = {};
  if (!GOAL_TYPES.includes(input.goalType as never)) e.goalType = "Pick the kind of goal.";
  const name = firstOf(lengthReason(input.name, "The name", 4, 60), gibberishReason(input.name));
  if (name) e.name = name;
  const description = firstOf(
    lengthReason(input.description, "The description", 20, 500),
    wordCountReason(input.description, "The description", 5),
    gibberishReason(input.description)
  );
  if (description) e.description = description;
  return e;
}

export function validateProof(input: { verificationMethod: string }): Errors {
  return VERIFICATION_METHODS.includes(input.verificationMethod as never)
    ? {}
    : { verificationMethod: "Pick how people will prove their progress." };
}

export function validateStakes(input: { durationMonths: number; stakeAmount: number; maxParticipants: number }): Errors {
  const e: Errors = {};
  if (!DURATIONS.includes(input.durationMonths as never)) e.durationMonths = "Pick a length for the challenge.";
  if (!Number.isFinite(input.stakeAmount) || input.stakeAmount < LIMITS.stakeMin || input.stakeAmount > LIMITS.stakeMax) {
    e.stakeAmount = `The stake must be between $${LIMITS.stakeMin} and $${LIMITS.stakeMax.toLocaleString()}.`;
  } else if (Math.round(input.stakeAmount * 100) !== input.stakeAmount * 100) {
    e.stakeAmount = "Use dollars and cents only.";
  }
  if (!Number.isInteger(input.maxParticipants) || input.maxParticipants < LIMITS.peopleMin || input.maxParticipants > LIMITS.peopleMax) {
    e.maxParticipants = `Allow between ${LIMITS.peopleMin} and ${LIMITS.peopleMax} people.`;
  }
  return e;
}

export interface MilestoneInput {
  title: string;
  description: string;
  deadline: Date;
  targetValue?: number;
  targetUnit?: string;
}

/** Errors are keyed like "milestones.0.title". */
export function validateMilestones(milestones: MilestoneInput[], durationMonths: number, now = new Date()): Errors {
  const e: Errors = {};
  if (milestones.length === 0) e.milestones = "Add at least one milestone.";
  if (milestones.length > LIMITS.milestonesMax) e.milestones = `Use ${LIMITS.milestonesMax} milestones or fewer.`;

  // The challenge clock starts later, so give a day of slack on both ends.
  const earliest = addDays(now, 1);
  const latest = addDays(addMonths(now, durationMonths), 1);
  let previous: Date | null = null;

  milestones.forEach((m, i) => {
    const key = (f: string) => `milestones.${i}.${f}`;
    const title = firstOf(lengthReason(m.title, "The title", 3, 60), gibberishReason(m.title));
    if (title) e[key("title")] = title;
    const description = firstOf(
      lengthReason(m.description, "What to prove", 10, 300),
      wordCountReason(m.description, "What to prove", 3),
      gibberishReason(m.description)
    );
    if (description) e[key("description")] = description;

    const d = m.deadline instanceof Date ? m.deadline : new Date(m.deadline);
    if (Number.isNaN(d.getTime())) e[key("deadline")] = "Pick a date.";
    else if (d < earliest) e[key("deadline")] = "Pick a date after tomorrow.";
    else if (d > latest) e[key("deadline")] = `Pick a date within the ${durationMonths}-month challenge.`;
    else if (previous && d <= previous) e[key("deadline")] = "Each milestone must come after the one before it.";
    if (!Number.isNaN(d.getTime())) previous = d;

    const hasValue = m.targetValue !== undefined && m.targetValue !== null && !Number.isNaN(m.targetValue);
    const unit = m.targetUnit?.trim() ?? "";
    if (hasValue && (!Number.isFinite(m.targetValue!) || m.targetValue === 0 || Math.abs(m.targetValue!) > 1_000_000)) {
      e[key("targetValue")] = "Use a realistic number.";
    }
    if (hasValue && !unit) e[key("targetUnit")] = "Add a unit, like km or pages.";
    if (unit && !hasValue) e[key("targetValue")] = "Add a number to go with the unit.";
    if (unit && (unit.length > 15 || !/^[a-zA-Z$%€£ ./]+$/.test(unit))) e[key("targetUnit")] = "Use a short unit, like km or pages.";
  });

  return e;
}

export function validateChallenge(input: {
  name: string;
  description: string;
  goalType: string;
  verificationMethod: string;
  durationMonths: number;
  stakeAmount: number;
  maxParticipants: number;
  milestones: MilestoneInput[];
}): Errors {
  return {
    ...validateGoal(input),
    ...validateProof(input),
    ...validateStakes(input),
    ...validateMilestones(input.milestones, input.durationMonths),
  };
}
