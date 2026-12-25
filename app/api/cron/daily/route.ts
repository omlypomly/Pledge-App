import { createHash, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { runDailyChallengeJob } from "@/lib/challenge-lifecycle";

/** Compares hashes so the time taken doesn't hint at how much of the secret was right. */
function matches(given: string | null, expected: string) {
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(given ?? ""), hash(expected));
}

// Vercel Cron calls this once a day (see vercel.json) with
// "Authorization: Bearer <CRON_SECRET>".
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !matches(request.headers.get("authorization"), `Bearer ${secret}`)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runDailyChallengeJob();
  return Response.json(result);
}
