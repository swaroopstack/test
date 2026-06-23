import { useState } from "react";
import clsx from "clsx";
import type { Message } from "../../types";
import { Avatar } from "../common/Avatar";
import { editMessageRequest, deleteMessageRequest } from "../../services/chatApi";

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function MessageBubble({
  message,
  isOwn,
  showSenderName,
}: {
  message: Message;
  isOwn: boolean;
  showSenderName: boolean;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const [menuOpen, setMenuOpen] = useState(false);

  async function saveEdit() {
    if (draft.trim() && draft !== message.content) {
      await editMessageRequest(message.id, draft.trim());
    }
    setIsEditing(false);
  }

  async function handleDelete() {
    setMenuOpen(false);
    await deleteMessageRequest(message.id);
  }

  if (message.isDeleted) {
    return (
      <div className={clsx("flex", isOwn ? "justify-end" : "justify-start")}>
        <p className="rounded-chat bg-ink-800/50 px-3 py-2 text-sm italic text-ink-500">
          Message deleted
        </p>
      </div>
    );
  }

  return (
    <div className={clsx("group flex gap-2", isOwn ? "justify-end" : "justify-start")}>
      {!isOwn && (
        <div className="w-8">{showSenderName && <Avatar name={message.sender.name} src={message.sender.avatar} size="sm" />}</div>
      )}

      <div className={clsx("flex max-w-md flex-col", isOwn && "items-end")}>
        {showSenderName && !isOwn && (
          <span className="mb-1 px-1 text-xs font-medium text-ink-400">{message.sender.name}</span>
        )}

        {message.replyTo && (
          <div className="mb-1 max-w-full truncate rounded-md border-l-2 border-signal-500 bg-ink-800/60 px-2 py-1 text-xs text-ink-400">
            {message.replyTo.content}
          </div>
        )}

        {isEditing ? (
          <div className="flex w-full flex-col gap-1.5">
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveEdit();
                if (e.key === "Escape") setIsEditing(false);
              }}
              className="rounded-lg border border-signal-400 bg-ink-800 px-3 py-2 text-sm text-ink-100 focus:outline-none"
            />
            <div className="flex gap-2 text-xs text-ink-400">
              <button onClick={saveEdit} className="text-signal-400 hover:underline">
                Save
              </button>
              <button onClick={() => setIsEditing(false)} className="hover:underline">
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="relative">
            <div
              className={clsx(
                "rounded-chat px-3 py-2 text-sm leading-relaxed",
                isOwn ? "bg-signal-500 text-ink-950" : "bg-ink-700 text-ink-100"
              )}
            >
              {message.content}
              {message.isEdited && (
                <span className={clsx("ml-1.5 text-xs", isOwn ? "text-ink-950/60" : "text-ink-400")}>
                  (edited)
                </span>
              )}
            </div>

            {isOwn && (
              <div className="absolute -top-2 right-0 hidden group-hover:block">
                <button
                  onClick={() => setMenuOpen((v) => !v)}
                  className="rounded-full bg-ink-700 px-1.5 py-0.5 text-xs text-ink-300 hover:bg-ink-600"
                  aria-label="Message options"
                >
                  ⋯
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-6 z-10 w-32 rounded-lg border border-ink-600 bg-ink-800 py-1 shadow-lg">
                    <button
                      onClick={() => {
                        setIsEditing(true);
                        setMenuOpen(false);
                      }}
                      className="block w-full px-3 py-1.5 text-left text-xs text-ink-200 hover:bg-ink-700"
                    >
                      Edit
                    </button>
                    <button
                      onClick={handleDelete}
                      className="block w-full px-3 py-1.5 text-left text-xs text-red-400 hover:bg-ink-700"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <span className="mt-1 px-1 text-xs text-ink-500">{formatTime(message.createdAt)}</span>
      </div>
    </div>
  );
}
