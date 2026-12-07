import Link from "next/link";
import { Trophy } from "lucide-react";

export function Logo() {
  return (
    <Link href="/" className="hover-wiggle flex items-center gap-2 rounded-md" aria-label="Pledge home">
      <span className="wiggle-target flex h-8 w-8 items-center justify-center rounded-full bg-brand text-on-brand">
        <Trophy className="h-4 w-4" />
      </span>
      <span className="text-body-lg font-semibold text-fg-1">Pledge</span>
    </Link>
  );
}
