import Link from "next/link";
import { ChevronRight, Users } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

type ListChallenge = {
  id: string;
  name: string;
  status: string;
  stakeAmount: number;
  creatorId: string;
  participants: { userId: string; status: string; depositedAt: Date | null }[];
  _count: { participants: number };
};

/** What the person should know or do next about a challenge, in a few words. */
function nextStep(c: ListChallenge, userId: string): { label: string; tone: string } {
  const me = c.participants.find((p) => p.userId === userId);
  const paid = c.participants.filter((p) => p.depositedAt).length;
  switch (c.status) {
    case "DRAFT":
    case "PENDING":
      if (!me?.depositedAt) return { label: "Pay your stake", tone: "bg-brand-subtle text-brand-fg" };
      if (c.creatorId === userId) {
        return paid >= 2
          ? { label: "Ready to start", tone: "bg-success-subtle text-success" }
          : { label: "Invite people", tone: "bg-warning-subtle text-warning" };
      }
      return { label: "Waiting to start", tone: "bg-surface-3 text-fg-2" };
    case "ACTIVE":
      return me?.status === "ELIMINATED"
        ? { label: "Out", tone: "bg-danger-subtle text-danger" }
        : { label: "In progress", tone: "bg-success-subtle text-success" };
    case "COMPLETED":
      return me?.status === "WINNER"
        ? { label: "Won", tone: "bg-success-subtle text-success" }
        : { label: "Finished", tone: "bg-surface-3 text-fg-2" };
    default:
      return { label: "Cancelled", tone: "bg-surface-3 text-fg-2" };
  }
}

export function ChallengeList({ challenges, userId }: { challenges: ListChallenge[]; userId: string }) {
  return (
    <ul className="divide-y divide-stroke-2 overflow-hidden rounded-xl border border-stroke-2 bg-surface">
      {challenges.map((c) => {
        const step = nextStep(c, userId);
        return (
          <li key={c.id}>
            <Link href={`/challenges/${c.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-surface-hover">
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-lg font-bold text-fg-1">{c.name}</p>
                <p className="mt-0.5 flex items-center gap-3 text-caption text-fg-3">
                  <span className="flex items-center gap-1"><Users className="h-3 w-3" />{c._count.participants}</span>
                  <span>{formatCurrency(c.stakeAmount)} stake</span>
                </p>
              </div>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-caption font-bold ${step.tone}`}>{step.label}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-fg-3" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
