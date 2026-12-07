import { CreateChallengeForm } from "@/components/challenges/create/CreateChallengeForm";
import { requireOnboardedUser } from "@/lib/onboarding";

export default async function CreateChallengePage({
  searchParams,
}: {
  searchParams: Promise<{ goal?: string }>;
}) {
  const { goal } = await searchParams;
  await requireOnboardedUser(goal ? `/challenges/create?goal=${goal}` : "/challenges/create");
  return (
    <div className="min-h-screen bg-canvas">
      <CreateChallengeForm initialGoalType={goal} />
    </div>
  );
}
