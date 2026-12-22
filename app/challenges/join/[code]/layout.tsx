import { requireOnboardedUser } from "@/lib/onboarding";

/** Invitees sign in and finish onboarding first, then come straight back to the invite. */
export default async function JoinLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  await requireOnboardedUser(`/challenges/join/${encodeURIComponent(code)}`);
  return children;
}
