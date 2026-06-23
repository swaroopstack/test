import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { registerRequest } from "../../services/authApi";
import { useAuthStore } from "../../store/authStore";
import { TextField } from "../../components/ui/TextField";
import { Button } from "../../components/common/Button";

export default function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { user, accessToken } = await registerRequest(form);
      setSession(user, accessToken);
      navigate("/chat");
    } catch (err) {
      const message =
        err instanceof AxiosError ? err.response?.data?.message : "Something went wrong";
      setError(message ?? "Couldn't create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-900 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl text-ink-50">Threadline</h1>
          <p className="mt-2 text-ink-400">Create an account to start chatting.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-chat border border-ink-700 bg-ink-800/50 p-6">
          <TextField
            label="Full name"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            required
          />
          <TextField
            label="Username"
            value={form.username}
            onChange={(e) => update("username", e.target.value)}
            pattern="[a-zA-Z0-9_]+"
            title="Letters, numbers, and underscores only"
            required
          />
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            required
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            minLength={8}
            required
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" disabled={loading} className="mt-2">
            {loading ? "Creating account…" : "Create account"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-400">
          Already have an account?{" "}
          <Link to="/login" className="text-signal-400 hover:text-signal-500">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
