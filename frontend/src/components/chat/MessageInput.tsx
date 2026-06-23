import { useState, type KeyboardEvent } from "react";
import { getSocket } from "../../sockets/socketClient";
import { useTypingEmitter } from "../../hooks/useTypingEmitter";

export function MessageInput({ conversationId }: { conversationId: string }) {
  const [value, setValue] = useState("");
  const { notifyTyping, notifyStopped } = useTypingEmitter(conversationId);

  function send() {
    const content = value.trim();
    if (!content) return;

    // Sent over the socket (not REST) for the lowest-latency path to other
    // members; the ack callback surfaces a send failure (e.g. removed from
    // the conversation) without needing to poll for it.
    getSocket()?.emit(
      "message_send",
      { conversationId, content },
      (response: { error?: string }) => {
        if (response?.error) {
          console.error("Failed to send message:", response.error);
        }
      }
    );

    setValue("");
    notifyStopped();
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div className="border-t border-ink-700 bg-ink-900 p-3">
      <div className="flex items-end gap-2 rounded-chat border border-ink-600 bg-ink-800 px-3 py-2">
        <textarea
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (e.target.value) notifyTyping();
            else notifyStopped();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Write a message…"
          rows={1}
          className="flex-1 resize-none bg-transparent text-sm text-ink-100 placeholder:text-ink-500 focus:outline-none"
        />
        <button
          onClick={send}
          disabled={!value.trim()}
          className="rounded-lg bg-signal-500 px-3 py-1.5 text-sm font-medium text-ink-950 hover:bg-signal-400 disabled:bg-ink-600 disabled:text-ink-400"
        >
          Send
        </button>
      </div>
    </div>
  );
}
