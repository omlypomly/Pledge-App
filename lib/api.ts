import { NextResponse } from "next/server";
import { UserError } from "@/lib/errors";
import { takeUsage, type UsageAction } from "@/lib/usage-limits";

export function apiError(error: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ error }, { status, headers });
}

/** Returns a 429 response when the person is over the limit, or null when they can go ahead. */
export async function limitResponse(userId: string, action: UsageAction) {
  const usage = await takeUsage(userId, action);
  return usage.ok ? null : apiError(usage.message, 429, { "Retry-After": String(usage.retryAfterSeconds) });
}

/** Runs a route and turns errors into JSON. Unexpected ones are logged, never sent to the browser. */
export async function handleApi(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof UserError) return apiError(error.message, 403);
    console.error("API error:", error);
    return apiError("Something went wrong. Try again.", 500);
  }
}

/** The request's JSON body as an object, or an empty object if it isn't one. */
export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  return body && typeof body === "object" ? (body as Record<string, unknown>) : {};
}
