import { NextRequest, NextResponse } from "next/server";
import { draftMilestones } from "@/lib/actions/ai";
import { apiError, handleApi, readJson } from "@/lib/api";

/** Same checks and limits as the "Draft with AI" button, which calls draftMilestones directly. */
export async function POST(req: NextRequest) {
  return handleApi(async () => {
    const { goalDescription, durationMonths, goalType } = await readJson(req);
    const result = await draftMilestones({
      description: goalDescription as string,
      durationMonths: durationMonths as number,
      goalType: goalType as string,
    });
    return "error" in result ? apiError(result.error, 400) : NextResponse.json(result);
  });
}
