import { useChatStore } from "../../store/chatStore";

export function TypingIndicator({
  conversationId,
  memberNamesById,
}: {
  conversationId: string;
  memberNamesById: Record<string, string>;
}) {
  const typingUserIds = useChatStore((s) => s.typingByConversation[conversationId]);

  if (!typingUserIds || typingUserIds.size === 0) return null;

  const names = Array.from(typingUserIds).map((id) => memberNamesById[id] ?? "Someone");
  const label =
    names.length === 1
      ? `${names[0]} is typing…`
      : names.length === 2
        ? `${names[0]} and ${names[1]} are typing…`
        : `${names.length} people are typing…`;

  return (
    <div className="flex items-center gap-2 px-4 py-1.5 text-xs text-ink-400">
      <span className="flex gap-0.5">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-400 [animation-delay:-0.3s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-400 [animation-delay:-0.15s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-400" />
      </span>
      {label}
    </div>
  );
}
