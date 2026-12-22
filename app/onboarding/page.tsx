import { redirect } from "next/navigation";
import { syncUser } from "@/lib/actions/users";
import { isOnboarded, safeNextPath } from "@/lib/onboarding";
import { OnboardingFlow } from "@/components/onboarding/OnboardingFlow";

export const dynamic = "force-dynamic";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await syncUser();
  if (!user) redirect("/sign-in");
  if (user.isBanned) redirect("/suspended");

  const next = safeNextPath((await searchParams).next);
  if (isOnboarded(user)) redirect(next ?? "/dashboard");

  const suggestedUsername =
    user.username ??
    user.email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 20);

  return (
    <div className="min-h-screen bg-canvas">
      <OnboardingFlow
        defaultName={user.displayName ?? ""}
        defaultUsername={suggestedUsername}
        next={next}
      />
    </div>
  );
}
