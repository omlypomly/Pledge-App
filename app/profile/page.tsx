import { redirect } from "next/navigation";
import { requireOnboardedUser } from "@/lib/onboarding";

/** The sidebar links here; send people to their own profile. */
export default async function MyProfilePage() {
  const user = await requireOnboardedUser("/profile");
  redirect(`/profile/${user.id}`);
}
