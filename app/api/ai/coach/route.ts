import { NextRequest, NextResponse } from "next/server";
import { requireParticipant, requireReadyUser } from "@/lib/auth";
import { handleApi, limitResponse, readJson } from "@/lib/api";
import { generateMotivationalMessage } from "@/lib/ai/verification";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  return handleApi(async () => {
    const user = await requireReadyUser();
    const { challengeId } = await readJson(req);
    const participant = await requireParticipant(user.id, challengeId);

    const limited = await limitResponse(user.id, "ai.coach");
    if (limited) return limited;

    const [challenge, completed] = await Promise.all([
      prisma.challenge.findUniqueOrThrow({
        where: { id: participant.challengeId },
        include: { milestones: { orderBy: { orderIndex: "asc" } } },
      }),
      prisma.submission.count({ where: { participantId: participant.id, status: "APPROVED" } }),
    ]);

    const nextMilestone = challenge.milestones.find((m) => m.status === "ACTIVE" || m.status === "PENDING");
    const daysLeft = nextMilestone ? Math.ceil((nextMilestone.deadline.getTime() - Date.now()) / 86400000) : 0;

    const message = await generateMotivationalMessage(
      user.displayName || "Champion",
      challenge.name,
      daysLeft,
      completed,
      challenge.milestones.length
    );
    return NextResponse.json({ message });
  });
}
