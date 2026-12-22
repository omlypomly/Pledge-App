import { SignOutButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Account suspended | Pledge." };

export default function SuspendedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <div className="max-w-sm text-center">
        <h1 className="text-title-3 font-bold text-fg-1">This account is suspended</h1>
        <p className="mt-2 text-body text-fg-2">You can&apos;t use Pledge with this account right now.</p>
        <div className="mt-6">
          <SignOutButton>
            <Button variant="outline">Sign out</Button>
          </SignOutButton>
        </div>
      </div>
    </div>
  );
}
