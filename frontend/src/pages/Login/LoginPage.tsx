import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { loginRequest } from "../../services/authApi";
import { useAuthStore } from "../../store/authStore";
import { TextField } from "../../components/ui/TextField";
import { Button } from "../../components/common/Button";

export default function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { user, accessToken } = await loginRequest({ email, password });
      setSession(user, accessToken);
      navigate("/chat");
    } catch (err) {
      const message =
        err instanceof AxiosError ? err.response?.data?.message : "Something went wrong";
      setError(message ?? "Couldn't sign in. Check your details and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-900 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="font-display text-3xl text-ink-50">Threadline</h1>
          <p className="mt-2 text-ink-400">Pick up where the conversation left off.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-chat border border-ink-700 bg-ink-800/50 p-6">
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" disabled={loading} className="mt-2">
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-400">
          New here?{" "}
          <Link to="/register" className="text-signal-400 hover:text-signal-500">
            Create an account
          </Link>
        </p>

        <p className="mt-4 text-center text-xs text-ink-500">
          Demo accounts (seeded): alice@example.com / bob@example.com — password "password123"
        </p>
      </div>
    </div>
  );
}
