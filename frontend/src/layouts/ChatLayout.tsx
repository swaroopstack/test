import type { ReactNode } from "react";
import { useChatSocket } from "../hooks/useChatSocket";

export function ChatLayout({ sidebar, children }: { sidebar: ReactNode; children: ReactNode }) {
  // Mounted for the lifetime of the chat section of the app — keeps exactly
  // one socket connection alive and fans events into the store regardless
  // of which conversation is currently open.
  useChatSocket();

  return (
    <div className="flex h-screen overflow-hidden bg-ink-900">
      {sidebar}
      {children}
    </div>
  );
}
