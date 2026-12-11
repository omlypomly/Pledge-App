"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <div className="max-w-sm text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-subtle text-danger">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-title-3 font-bold text-fg-1">Something went wrong</h1>
        <p className="mt-2 text-body text-fg-2">
          That didn&apos;t work. Try again, and if it keeps happening, go back to your dashboard.
        </p>
        {error.digest && <p className="mt-2 text-caption text-fg-3">Error {error.digest}</p>}
        <div className="mt-6 flex justify-center gap-2">
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">Dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
