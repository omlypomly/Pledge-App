import { redirect } from "next/navigation";
import { syncUser } from "@/lib/actions/users";

/** Someone has finished onboarding once they've confirmed their age and accepted the terms. */
export function isOnboarded(user: { ageVerified: boolean; tosAccepted: boolean }) {
  return user.ageVerified && user.tosAccepted;
}

/**
 * For signed-in pages: makes sure the user has a database record and has finished
 * onboarding, and sends them to the onboarding steps if not.
 */
export async function requireOnboardedUser(returnTo?: string) {
  const user = await syncUser();
  if (!user) redirect("/sign-in");
  if (user.isBanned) redirect("/suspended");
  if (!isOnboarded(user)) {
    redirect(returnTo ? `/onboarding?next=${encodeURIComponent(returnTo)}` : "/onboarding");
  }
  return user;
}

/** Only allow redirects back into this site, never to another domain. */
export function safeNextPath(next: string | undefined | null): string | null {
  if (!next) return null;
  try {
    const url = new URL(next, "http://placeholder.local");
    if (url.origin !== "http://placeholder.local" && url.origin !== process.env.NEXT_PUBLIC_APP_URL) return null;
    const path = url.pathname + url.search + url.hash;
    return path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/onboarding") ? path : null;
  } catch {
    return null;
  }
}
