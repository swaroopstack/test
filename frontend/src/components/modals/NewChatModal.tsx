import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { searchUsers, createConversation } from "../../services/chatApi";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { Avatar } from "../common/Avatar";
import { Button } from "../common/Button";

export function NewChatModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const currentUserId = useAuthStore((s) => s.user!.id);
  const upsertConversation = useChatStore((s) => s.upsertConversation);

  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [groupName, setGroupName] = useState("");
  const [creating, setCreating] = useState(false);

  const { data: users } = useQuery({
    queryKey: ["userSearch", query],
    queryFn: () => searchUsers(query),
    enabled: query.length > 0,
  });

  const isGroup = selectedIds.length > 1;

  function toggleSelected(userId: string) {
    setSelectedIds((ids) => (ids.includes(userId) ? ids.filter((id) => id !== userId) : [...ids, userId]));
  }

  async function handleCreate() {
    if (selectedIds.length === 0) return;
    setCreating(true);
    try {
      const conversation = await createConversation({
        type: isGroup ? "GROUP" : "DIRECT",
        memberIds: selectedIds,
        name: isGroup ? groupName || undefined : undefined,
      });
      upsertConversation(conversation);
      navigate(`/chat/${conversation.id}`);
      onClose();
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-chat border border-ink-700 bg-ink-800 p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 font-display text-lg text-ink-50">New conversation</h2>

        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or username…"
          className="mb-3 w-full rounded-lg border border-ink-600 bg-ink-900 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500 focus:border-signal-400 focus:outline-none"
        />

        {isGroup && (
          <input
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Group name"
            className="mb-3 w-full rounded-lg border border-ink-600 bg-ink-900 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500 focus:border-signal-400 focus:outline-none"
          />
        )}

        <div className="scrollbar-thin mb-4 max-h-60 overflow-y-auto">
          {users
            ?.filter((u) => u.id !== currentUserId)
            .map((user) => {
              const selected = selectedIds.includes(user.id);
              return (
                <button
                  key={user.id}
                  onClick={() => toggleSelected(user.id)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-ink-700"
                >
                  <Avatar name={user.name} src={user.avatar} size="sm" />
                  <div className="flex-1">
                    <p className="text-sm text-ink-100">{user.name}</p>
                    <p className="text-xs text-ink-400">@{user.username}</p>
                  </div>
                  <span
                    className={`h-4 w-4 rounded border ${
                      selected ? "border-signal-400 bg-signal-400" : "border-ink-500"
                    }`}
                  />
                </button>
              );
            })}
          {query && users?.length === 0 && (
            <p className="px-2 py-3 text-sm text-ink-500">No users found.</p>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={selectedIds.length === 0 || creating}>
            {creating ? "Creating…" : isGroup ? "Create group" : "Start chat"}
          </Button>
        </div>
      </div>
    </div>
  );
}
