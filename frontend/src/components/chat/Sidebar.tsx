import { useNavigate, useParams } from "react-router-dom";
import clsx from "clsx";
import type { Conversation } from "../../types";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { Avatar } from "../common/Avatar";

function conversationLabel(conversation: Conversation, currentUserId: string): string {
  if (conversation.type === "GROUP") return conversation.name ?? "Unnamed group";
  const other = conversation.members.find((m) => m.userId !== currentUserId);
  return other?.user.name ?? "Direct message";
}

function conversationAvatarSource(conversation: Conversation, currentUserId: string) {
  if (conversation.type === "GROUP") {
    return { name: conversation.name ?? "Group", src: conversation.avatar, userId: undefined as string | undefined };
  }
  const other = conversation.members.find((m) => m.userId !== currentUserId);
  return { name: other?.user.name ?? "User", src: other?.user.avatar, userId: other?.userId };
}

export function Sidebar({ onNewChat }: { onNewChat: () => void }) {
  const navigate = useNavigate();
  const { conversationId: activeId } = useParams();
  const currentUserId = useAuthStore((s) => s.user!.id);
  const conversations = useChatStore((s) => s.conversations);
  const onlineUserIds = useChatStore((s) => s.onlineUserIds);

  const sorted = [...conversations].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <aside className="flex h-full w-72 flex-col border-r border-ink-700 bg-ink-900">
      <div className="flex items-center justify-between px-4 py-4">
        <h1 className="font-display text-xl text-ink-50">Threadline</h1>
        <button
          onClick={onNewChat}
          className="rounded-full bg-ink-700 px-3 py-1 text-sm text-ink-200 hover:bg-ink-600"
          aria-label="Start a new conversation"
        >
          + New
        </button>
      </div>

      <nav className="scrollbar-thin flex-1 overflow-y-auto px-2">
        {sorted.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-ink-500">
            No conversations yet. Start one with the + New button.
          </p>
        )}
        {sorted.map((conversation) => {
          const label = conversationLabel(conversation, currentUserId);
          const avatarSource = conversationAvatarSource(conversation, currentUserId);
          const isOnline = avatarSource.userId ? onlineUserIds.has(avatarSource.userId) : false;
          const lastMessage = conversation.messages?.[0];
          const isActive = conversation.id === activeId;

          return (
            <button
              key={conversation.id}
              onClick={() => navigate(`/chat/${conversation.id}`)}
              className={clsx(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                isActive ? "bg-ink-700" : "hover:bg-ink-800"
              )}
            >
              <Avatar
                name={avatarSource.name}
                src={avatarSource.src}
                showPresence={conversation.type === "DIRECT"}
                online={isOnline}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-ink-100">{label}</p>
                <p className="truncate text-xs text-ink-400">
                  {lastMessage
                    ? lastMessage.isDeleted
                      ? "Message deleted"
                      : lastMessage.content
                    : "No messages yet"}
                </p>
              </div>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
