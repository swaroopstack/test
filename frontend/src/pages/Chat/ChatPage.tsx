import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchConversations } from "../../services/chatApi";
import { useChatStore } from "../../store/chatStore";
import { ChatLayout } from "../../layouts/ChatLayout";
import { Sidebar } from "../../components/chat/Sidebar";
import { ChatWindow } from "../../components/chat/ChatWindow";
import { NewChatModal } from "../../components/modals/NewChatModal";

export default function ChatPage() {
  const { conversationId } = useParams();
  const conversations = useChatStore((s) => s.conversations);
  const setConversations = useChatStore((s) => s.setConversations);
  const [showNewChat, setShowNewChat] = useState(false);

  const { data } = useQuery({
    queryKey: ["conversations"],
    queryFn: fetchConversations,
  });

  useEffect(() => {
    if (data) setConversations(data);
  }, [data, setConversations]);

  const activeConversation = conversations.find((c) => c.id === conversationId);

  return (
    <ChatLayout sidebar={<Sidebar onNewChat={() => setShowNewChat(true)} />}>
      {activeConversation ? (
        <ChatWindow conversation={activeConversation} />
      ) : (
        <div className="flex flex-1 items-center justify-center text-center text-ink-500">
          <div>
            <p className="font-display text-lg text-ink-300">Select a conversation</p>
            <p className="mt-1 text-sm">or start a new one from the sidebar.</p>
          </div>
        </div>
      )}
      {showNewChat && <NewChatModal onClose={() => setShowNewChat(false)} />}
    </ChatLayout>
  );
}
