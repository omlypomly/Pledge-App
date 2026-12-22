import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Setup check. Reports only whether each piece is configured, never the values.
const REQUIRED = [
  "DATABASE_URL",
  "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
  "CLERK_SECRET_KEY",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "OPENAI_API_KEY",
  "UPLOADTHING_TOKEN",
  "CRON_SECRET",
  "NEXT_PUBLIC_APP_URL",
] as const;

async function checkDatabase(): Promise<string> {
  if (!process.env.DATABASE_URL) return "DATABASE_URL is not set";
  try {
    await prisma.user.count();
    return "ok";
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "P2021") return "connected, but the tables don't exist yet: run `npx prisma db push`";
    return "can't connect: check DATABASE_URL";
  }
}

export async function GET() {
  const env = Object.fromEntries(REQUIRED.map((name) => [name, Boolean(process.env[name])]));
  const database = await checkDatabase();
  const ok = database === "ok" && Object.values(env).every(Boolean);
  return NextResponse.json({ ok, database, env }, { status: ok ? 200 : 503 });
}
