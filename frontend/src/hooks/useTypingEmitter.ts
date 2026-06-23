import { useCallback, useRef } from "react";
import { getSocket } from "../sockets/socketClient";

const TYPING_STOP_DELAY_MS = 2000;

// Re-emits typing_start at most once per active typing burst (not on every
// keystroke) and auto-emits typing_stop after a pause, so we don't flood the
// socket on every character typed.
export function useTypingEmitter(conversationId: string | null) {
  const isTypingRef = useRef(false);
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notifyTyping = useCallback(() => {
    if (!conversationId) return;
    const socket = getSocket();
    if (!socket) return;

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit("typing_start", { conversationId });
    }

    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
    stopTimerRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socket.emit("typing_stop", { conversationId });
    }, TYPING_STOP_DELAY_MS);
  }, [conversationId]);

  const notifyStopped = useCallback(() => {
    if (!conversationId) return;
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
    isTypingRef.current = false;
    getSocket()?.emit("typing_stop", { conversationId });
  }, [conversationId]);

  return { notifyTyping, notifyStopped };
}
