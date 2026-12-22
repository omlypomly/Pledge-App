import Link from "next/link";
import { PlusCircle, Trophy } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Button } from "@/components/ui/button";
import { ChallengeList } from "@/components/challenges/ChallengeList";
import { requireOnboardedUser } from "@/lib/onboarding";
import { getUserChallenges } from "@/lib/actions/challenges";

export const metadata = { title: "My challenges · Pledge" };

export default async function MyChallengesPage() {
  const user = await requireOnboardedUser("/challenges");
  const challenges = await getUserChallenges();

  const groups = [
    { title: "Getting started", items: challenges.filter((c) => c.status === "DRAFT" || c.status === "PENDING") },
    { title: "In progress", items: challenges.filter((c) => c.status === "ACTIVE") },
    { title: "Finished", items: challenges.filter((c) => c.status === "COMPLETED" || c.status === "CANCELLED") },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar />
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-title-2 font-bold text-fg-1">My challenges</h1>
            <Button asChild>
              <Link href="/challenges/create"><PlusCircle /> New challenge</Link>
            </Button>
          </div>

          {groups.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-stroke-1 py-16 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-brand-subtle">
                <Trophy className="h-7 w-7 text-brand-fg" />
              </span>
              <div>
                <p className="text-body-lg font-bold text-fg-1">No challenges yet</p>
                <p className="mt-1 text-body text-fg-3">Start one, or open an invite link a friend sent you.</p>
              </div>
              <Button asChild>
                <Link href="/challenges/create">Start a challenge</Link>
              </Button>
            </div>
          ) : (
            groups.map((g) => (
              <section key={g.title} className="space-y-3">
                <h2 className="text-subtitle font-bold text-fg-1">{g.title}</h2>
                <ChallengeList challenges={g.items} userId={user.id} />
              </section>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
