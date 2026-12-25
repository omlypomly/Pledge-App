import { NextRequest, NextResponse } from "next/server";
import { requireParticipant, requireReadyUser, requireUser } from "@/lib/auth";
import { apiError, handleApi, limitResponse, readJson } from "@/lib/api";
import { chatChannel } from "@/lib/chat-channel";
import { prisma } from "@/lib/prisma";
import { getPusher } from "@/lib/pusher";

const MESSAGE_MAX = 1000;

export async function POST(req: NextRequest) {
  return handleApi(async () => {
    const user = await requireReadyUser();
    const { challengeId, content } = await readJson(req);
    const text = typeof content === "string" ? content.trim() : "";
    if (!text) return apiError("Write a message first.", 400);
    if (text.length > MESSAGE_MAX) return apiError(`Keep messages under ${MESSAGE_MAX} characters.`, 400);

    const participant = await requireParticipant(user.id, challengeId);
    const limited = await limitResponse(user.id, "chat.send");
    if (limited) return limited;

    const message = await prisma.chatMessage.create({
      data: { challengeId: participant.challengeId, userId: user.id, content: text },
      include: { user: { select: { id: true, displayName: true, avatarUrl: true } } },
    });

    await getPusher()?.trigger(chatChannel(participant.challengeId), "new-message", {
      id: message.id,
      content: message.content,
      createdAt: message.createdAt,
      user: message.user,
    });

    return NextResponse.json({ success: true, message });
  });
}

export async function GET(req: NextRequest) {
  return handleApi(async () => {
    const user = await requireUser();
    const { searchParams } = new URL(req.url);
    const cursor = searchParams.get("cursor");
    const { challengeId } = await requireParticipant(user.id, searchParams.get("challengeId"));

    const messages = await prisma.chatMessage.findMany({
      where: { challengeId },
      include: { user: { select: { id: true, displayName: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    return NextResponse.json({ messages: messages.reverse() });
  });
}
