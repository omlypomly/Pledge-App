import type { NextRequest } from "next/server";
import { runDailyChallengeJob } from "@/lib/challenge-lifecycle";

// Vercel Cron calls this once a day (see vercel.json) with
// "Authorization: Bearer <CRON_SECRET>".
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await runDailyChallengeJob();
  return Response.json(result);
}
