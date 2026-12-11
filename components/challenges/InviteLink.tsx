"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function InviteLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy. Select the link and copy it yourself.");
    }
  }
  return (
    <div className="flex gap-2 rounded-full border border-stroke-1 bg-surface p-1 pl-4">
      <input readOnly value={url} aria-label="Invite link" className="min-w-0 flex-1 bg-transparent text-body outline-none" onFocus={(e) => e.target.select()} />
      <Button type="button" size="sm" onClick={copy}>
        {copied ? <Check /> : <Copy />}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
}
