import { prisma } from "@/lib/prisma";
import { UserError } from "@/lib/errors";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

interface Rule {
  /** Finishes the sentence "You've reached the limit for ...". */
  label: string;
  /** Most uses per person, as [count, seconds]. Every window has to have room. */
  perUser: [count: number, seconds: number][];
  /** Most uses a day across everyone. Caps the OpenAI bill even if someone makes many accounts. */
  everyonePerDay?: number;
}

/** Every limit in the app. Change the numbers here. */
export const USAGE_RULES = {
  // These cost money.
  "ai.goal-check": { label: "goal checks", perUser: [[10, 10 * MINUTE], [40, DAY]], everyonePerDay: 1000 },
  "ai.description": { label: "AI descriptions", perUser: [[5, 10 * MINUTE], [20, DAY]], everyonePerDay: 1000 },
  "ai.milestones": { label: "AI milestone drafts", perUser: [[3, 10 * MINUTE], [10, DAY]], everyonePerDay: 100 },
  "ai.proof-check": { label: "AI proof checks", perUser: [[10, DAY]], everyonePerDay: 100 },
  "ai.coach": { label: "coach messages", perUser: [[10, DAY]], everyonePerDay: 500 },
  "upload": { label: "uploads", perUser: [[10, HOUR], [30, DAY]] },
  // These don't, but can be used to spam or probe.
  "challenge.create": { label: "new challenges", perUser: [[5, HOUR], [10, DAY]] },
  "challenge.join": { label: "joining challenges", perUser: [[10, HOUR], [20, DAY]] },
  "invite.lookup": { label: "opening invites", perUser: [[30, 10 * MINUTE]] },
  "proof.submit": { label: "check-ins", perUser: [[10, HOUR], [30, DAY]] },
  "vote": { label: "votes", perUser: [[30, 10 * MINUTE], [200, DAY]] },
  "payment.checkout": { label: "payment attempts", perUser: [[10, HOUR]] },
  "chat.send": { label: "messages", perUser: [[20, MINUTE], [500, DAY]] },
  "profile.update": { label: "profile changes", perUser: [[20, HOUR]] },
} satisfies Record<string, Rule>;

export type UsageAction = keyof typeof USAGE_RULES;

/** Usage rows live in AuditLog, marked with this entity, so limits need no extra table or service. */
export const USAGE_ENTITY = "usage";

export type UsageResult = { ok: true } | { ok: false; message: string; retryAfterSeconds: number };

function waitText(seconds: number) {
  if (seconds <= 90) return "in a minute";
  if (seconds < HOUR) return `in ${Math.ceil(seconds / MINUTE)} minutes`;
  const hours = Math.ceil(seconds / HOUR);
  return hours === 1 ? "in an hour" : `in ${hours} hours`;
}

/** Records one use of an action, or says how long to wait if there's no room left. */
export async function takeUsage(userId: string, action: UsageAction): Promise<UsageResult> {
  const rule: Rule = USAGE_RULES[action];
  const now = Date.now();
  const since = (seconds: number) => new Date(now - seconds * 1000);

  return prisma.$transaction(async (tx) => {
    // Lock per person and action, so a burst of parallel requests can't all see room for one more.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`${action}:${userId}`}))`;

    for (const [count, seconds] of rule.perUser) {
      // The use that has to expire before there's room again.
      const blocking = await tx.auditLog.findFirst({
        where: { userId, entity: USAGE_ENTITY, entityId: action, createdAt: { gt: since(seconds) } },
        orderBy: { createdAt: "desc" },
        skip: count - 1,
        select: { createdAt: true },
      });
      if (blocking) {
        const wait = Math.max(1, Math.ceil((blocking.createdAt.getTime() + seconds * 1000 - now) / 1000));
        return {
          ok: false as const,
          message: `You've reached the limit for ${rule.label}. Try again ${waitText(wait)}.`,
          retryAfterSeconds: wait,
        };
      }
    }

    if (rule.everyonePerDay) {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${action}))`;
      const used = await tx.auditLog.count({
        where: { entity: USAGE_ENTITY, entityId: action, createdAt: { gt: since(DAY) } },
      });
      if (used >= rule.everyonePerDay) {
        return {
          ok: false as const,
          message: `Pledge has used up today's ${rule.label}. Try again tomorrow.`,
          retryAfterSeconds: HOUR,
        };
      }
    }

    await tx.auditLog.create({ data: { userId, action, entity: USAGE_ENTITY, entityId: action } });
    return { ok: true as const };
  });
}

/** Same as takeUsage, but throws a message the person can read. */
export async function requireUsage(userId: string, action: UsageAction) {
  const usage = await takeUsage(userId, action);
  if (!usage.ok) throw new UserError(usage.message);
}

/** No limit looks back more than a day, so older usage rows are only clutter. */
export async function deleteOldUsage(now = new Date()) {
  const { count } = await prisma.auditLog.deleteMany({
    where: { entity: USAGE_ENTITY, createdAt: { lt: new Date(now.getTime() - 7 * DAY * 1000) } },
  });
  return count;
}
