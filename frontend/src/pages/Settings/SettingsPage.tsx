import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { logoutRequest } from "../../services/authApi";
import { api } from "../../services/apiClient";
import { Avatar } from "../../components/common/Avatar";
import { Button } from "../../components/common/Button";
import { TextField } from "../../components/ui/TextField";
import { disconnectSocket } from "../../sockets/socketClient";

export default function SettingsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user!);
  const updateUser = useAuthStore((s) => s.updateUser);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio ?? "");
  const [statusMessage, setStatusMessage] = useState(user.statusMessage ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const { data } = await api.put(`/users/${user.id}`, { name, bio, statusMessage });
      updateUser(data.user);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await logoutRequest().catch(() => {});
    disconnectSocket();
    clearSession();
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-ink-900 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/chat" className="text-sm text-ink-400 hover:text-ink-200">
            ← Back to chat
          </Link>
          <Button variant="danger" size="sm" onClick={handleLogout}>
            Log out
          </Button>
        </div>

        <div className="mb-6 flex items-center gap-4">
          <Avatar name={user.name} src={user.avatar} size="lg" />
          <div>
            <p className="font-display text-lg text-ink-50">{user.name}</p>
            <p className="text-sm text-ink-400">@{user.username}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="flex flex-col gap-4 rounded-chat border border-ink-700 bg-ink-800/50 p-6">
          <TextField label="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <TextField
            label="Status message"
            value={statusMessage}
            onChange={(e) => setStatusMessage(e.target.value)}
            placeholder="What's on your mind?"
          />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="bio" className="text-sm font-medium text-ink-300">
              Bio
            </label>
            <textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="rounded-lg border border-ink-600 bg-ink-800 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500 focus:border-signal-400 focus:outline-none"
            />
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
          {saved && <p className="text-center text-sm text-presence-online">Saved.</p>}
        </form>

        <p className="mt-6 text-center text-xs text-ink-500">
          File uploads, friend management UI, reactions, and admin tools aren't wired up in this
          build yet — see the README for what's stubbed.
        </p>
      </div>
    </div>
  );
}
