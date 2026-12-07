import { SignUp } from "@clerk/nextjs";
import { safeNextPath } from "@/lib/onboarding";

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  // New accounts always go through onboarding, then on to wherever they were headed.
  const next = safeNextPath((await searchParams).redirect_url);
  const afterSignUp = next ? `/onboarding?next=${encodeURIComponent(next)}` : "/onboarding";

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-fg-1">Pledge.</h1>
          <p className="text-fg-3 mt-2">Create your account. It takes about a minute.</p>
        </div>
        <SignUp
          forceRedirectUrl={afterSignUp}
          appearance={{
            elements: {
              rootBox: "w-full",
              card: "bg-transparent shadow-none border-0 p-0",
              headerTitle: "hidden",
              headerSubtitle: "hidden",
            },
          }}
        />
      </div>
    </div>
  );
}
