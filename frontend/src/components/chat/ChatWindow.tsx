import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Conversation } from "../../types";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { fetchMessages } from "../../services/chatApi";
import { Avatar } from "../common/Avatar";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { MessageInput } from "./MessageInput";

function conversationLabel(conversation: Conversation, currentUserId: string): string {
  if (conversation.type === "GROUP") return conversation.name ?? "Unnamed group";
  const other = conversation.members.find((m) => m.userId !== currentUserId);
  return other?.user.name ?? "Direct message";
}

export function ChatWindow({ conversation }: { conversation: Conversation }) {
  const currentUserId = useAuthStore((s) => s.user!.id);
  const onlineUserIds = useChatStore((s) => s.onlineUserIds);
  const messages = useChatStore((s) => s.messagesByConversation[conversation.id]);
  const setMessages = useChatStore((s) => s.setMessages);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["messages", conversation.id],
    queryFn: () => fetchMessages(conversation.id),
  });

  useEffect(() => {
    if (data) setMessages(conversation.id, data);
  }, [data, conversation.id, setMessages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  const memberNamesById = Object.fromEntries(
    conversation.members.map((m) => [m.userId, m.user.name])
  );

  const otherMember =
    conversation.type === "DIRECT"
      ? conversation.members.find((m) => m.userId !== currentUserId)
      : undefined;
  const isOtherOnline = otherMember ? onlineUserIds.has(otherMember.userId) : false;

  return (
    <div className="flex h-full flex-1 flex-col bg-ink-900">
      <header className="flex items-center gap-3 border-b border-ink-700 px-5 py-3.5">
        <Avatar
          name={conversationLabel(conversation, currentUserId)}
          src={conversation.type === "GROUP" ? conversation.avatar : otherMember?.user.avatar}
          showPresence={conversation.type === "DIRECT"}
          online={isOtherOnline}
        />
        <div>
          <h2 className="font-medium text-ink-50">{conversationLabel(conversation, currentUserId)}</h2>
          <p className="text-xs text-ink-400">
            {conversation.type === "GROUP"
              ? `${conversation.members.length} members`
              : isOtherOnline
                ? "Online"
                : "Offline"}
          </p>
        </div>
      </header>

      <div ref={scrollRef} className="scrollbar-thin flex-1 overflow-y-auto px-5 py-4">
        {isLoading && <p className="text-center text-sm text-ink-500">Loading messages…</p>}
        {!isLoading && (messages?.length ?? 0) === 0 && (
          <p className="text-center text-sm text-ink-500">No messages yet. Say hello!</p>
        )}
        <div className="flex flex-col gap-3">
          {messages?.map((message, i) => {
            const prev = messages[i - 1];
            const showSenderName = conversation.type === "GROUP" && prev?.senderId !== message.senderId;
            return (
              <MessageBubble
                key={message.id}
                message={message}
                isOwn={message.senderId === currentUserId}
                showSenderName={showSenderName}
              />
            );
          })}
        </div>
      </div>

      <TypingIndicator conversationId={conversation.id} memberNamesById={memberNamesById} />
      <MessageInput conversationId={conversation.id} />
    </div>
  );
}
