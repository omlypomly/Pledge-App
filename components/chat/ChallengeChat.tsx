"use client";

import { useState, useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import Pusher from "pusher-js";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Loader2 } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import { chatChannel } from "@/lib/chat-channel";
import { toast } from "sonner";

interface Message {
  id: string;
  content: string;
  createdAt: string;
  isSystem?: boolean;
  user: {
    id: string;
    displayName: string | null;
    avatarUrl: string | null;
  };
}

interface ChallengeChatProps {
  challengeId: string;
}

export default function ChallengeChat({ challengeId }: ChallengeChatProps) {
  const { user: clerkUser } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/chat?challengeId=${challengeId}`)
      .then((r) => r.json())
      .then((data) => {
        setMessages(data.messages || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [challengeId]);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_PUSHER_APP_KEY) return;

    const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_APP_KEY, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || "us2",
      authEndpoint: "/api/pusher/auth",
    });

    const channel = pusher.subscribe(chatChannel(challengeId));
    channel.bind("new-message", (data: Message) => {
      setMessages((prev) => {
        const exists = prev.some((m) => m.id === data.id);
        return exists ? prev : [...prev, data];
      });
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe(chatChannel(challengeId));
    };
  }, [challengeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || sending) return;

    const content = input.trim();
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId, content }),
      });
      if (!res.ok) {
        const { error } = await res.json();
        setInput(content);
        toast.error(error ?? "Your message didn't send. Try again.");
      }
    } catch {
      setInput(content);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48 text-fg-3">
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
        Loading chat...
      </div>
    );
  }

  return (
    <div className="flex flex-col h-96 bg-surface rounded-lg border border-stroke-2 overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-fg-3 text-sm py-8">
            No messages yet. Say hi! 👋
          </div>
        )}

        {messages.map((msg) => {
          const isOwn = msg.user.id === clerkUser?.id;

          if (msg.isSystem) {
            return (
              <div key={msg.id} className="text-center">
                <span className="text-xs text-fg-3 bg-surface px-3 py-1 rounded-full">
                  {msg.content}
                </span>
              </div>
            );
          }

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${isOwn ? "flex-row-reverse" : ""}`}
            >
              <Avatar className="w-8 h-8 flex-shrink-0">
                <AvatarImage src={msg.user.avatarUrl ?? ""} />
                <AvatarFallback className="text-xs">
                  {msg.user.displayName?.[0] ?? "?"}
                </AvatarFallback>
              </Avatar>
              <div className={`max-w-xs ${isOwn ? "items-end" : "items-start"} flex flex-col`}>
                {!isOwn && (
                  <span className="text-xs text-fg-3 mb-1">
                    {msg.user.displayName || "Anonymous"}
                  </span>
                )}
                <div
                  className={`px-3 py-2 rounded-lg text-sm ${
                    isOwn
                      ? "bg-brand text-fg-1 rounded-tr-sm"
                      : "bg-surface-3 text-fg-1 rounded-tl-sm"
                  }`}
                >
                  {msg.content}
                </div>
                <span className="text-xs text-fg-3 mt-0.5">
                  {formatRelativeTime(new Date(msg.createdAt))}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-stroke-2 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          className="flex-1 bg-surface border-stroke-2"
          disabled={sending}
          maxLength={1000}
        />
        <Button
          size="icon"
          onClick={sendMessage}
          disabled={!input.trim() || sending}
          className="bg-brand hover:bg-brand"
        >
          {sending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
