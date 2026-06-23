import { useEffect } from "react";
import { useAuthStore } from "../store/authStore";
import { useChatStore } from "../store/chatStore";
import { connectSocket, disconnectSocket } from "../sockets/socketClient";
import type { Conversation, Message } from "../types";

// Mounted once near the root (inside ChatLayout) for the lifetime of the
// session. Connects the socket when an access token exists, tears it down
// on logout, and fans incoming events out into the Zustand store so any
// component reading from the store re-renders automatically.
export function useChatSocket() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const appendMessage = useChatStore((s) => s.appendMessage);
  const updateMessage = useChatStore((s) => s.updateMessage);
  const removeMessage = useChatStore((s) => s.removeMessage);
  const setTyping = useChatStore((s) => s.setTyping);
  const setUserOnline = useChatStore((s) => s.setUserOnline);
  const upsertConversation = useChatStore((s) => s.upsertConversation);

  useEffect(() => {
    if (!accessToken) return;

    const socket = connectSocket(accessToken);

    const onMessageReceive = ({ message }: { message: Message }) => appendMessage(message);
    const onMessageEdited = ({ message }: { message: Message }) => updateMessage(message);
    const onMessageDeleted = ({ conversationId, messageId }: { conversationId: string; messageId: string }) =>
      removeMessage(conversationId, messageId);
    const onTypingStart = ({ conversationId, userId }: { conversationId: string; userId: string }) =>
      setTyping(conversationId, userId, true);
    const onTypingStop = ({ conversationId, userId }: { conversationId: string; userId: string }) =>
      setTyping(conversationId, userId, false);
    const onUserOnline = ({ userId }: { userId: string }) => setUserOnline(userId, true);
    const onUserOffline = ({ userId }: { userId: string }) => setUserOnline(userId, false);
    const onGroupJoin = ({ conversation }: { conversation: Conversation }) =>
      upsertConversation(conversation);

    socket.on("message_receive", onMessageReceive);
    socket.on("message_edited", onMessageEdited);
    socket.on("message_deleted", onMessageDeleted);
    socket.on("typing_start", onTypingStart);
    socket.on("typing_stop", onTypingStop);
    socket.on("user_online", onUserOnline);
    socket.on("user_offline", onUserOffline);
    socket.on("group_join", onGroupJoin);

    return () => {
      socket.off("message_receive", onMessageReceive);
      socket.off("message_edited", onMessageEdited);
      socket.off("message_deleted", onMessageDeleted);
      socket.off("typing_start", onTypingStart);
      socket.off("typing_stop", onTypingStop);
      socket.off("user_online", onUserOnline);
      socket.off("user_offline", onUserOffline);
      socket.off("group_join", onGroupJoin);
    };
  }, [accessToken, appendMessage, updateMessage, removeMessage, setTyping, setUserOnline, upsertConversation]);

  useEffect(() => {
    if (!accessToken) {
      disconnectSocket();
    }
  }, [accessToken]);
}
