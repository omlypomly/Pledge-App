import { NextRequest, NextResponse } from "next/server";
import { requireParticipant, requireUser } from "@/lib/auth";
import { apiError, handleApi } from "@/lib/api";
import { challengeIdFromChannel } from "@/lib/chat-channel";
import { getPusher } from "@/lib/pusher";

/** Pusher asks this before letting someone listen to a challenge's chat. */
export async function POST(req: NextRequest) {
  return handleApi(async () => {
    const user = await requireUser();
    const pusher = getPusher();
    if (!pusher) return apiError("Live chat isn't set up.", 503);

    const data = await req.formData();
    const socketId = data.get("socket_id");
    const channel = data.get("channel_name");
    if (typeof socketId !== "string" || typeof channel !== "string") return apiError("Missing params", 400);

    await requireParticipant(user.id, challengeIdFromChannel(channel));
    return NextResponse.json(pusher.authorizeChannel(socketId, channel));
  });
}
