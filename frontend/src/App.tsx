import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "./services/apiClient";
import { useAuthStore } from "./store/authStore";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import LoginPage from "./pages/Login/LoginPage";
import RegisterPage from "./pages/Register/RegisterPage";
import ChatPage from "./pages/Chat/ChatPage";
import SettingsPage from "./pages/Settings/SettingsPage";

export default function App() {
  const setSession = useAuthStore((s) => s.setSession);
  const [bootstrapped, setBootstrapped] = useState(false);

  // On a hard reload, the access token (in-memory only) is gone but the
  // httpOnly refresh cookie persists — so we try one silent refresh before
  // deciding whether the person is actually logged out.
  useEffect(() => {
    axios
      .post(`${API_BASE_URL}/api/auth/refresh`, {}, { withCredentials: true })
      .then((res) => setSession(res.data.user, res.data.accessToken))
      .catch(() => {
        // No valid session — fine, the user will see the login page.
      })
      .finally(() => setBootstrapped(true));
  }, [setSession]);

  if (!bootstrapped) {
    return (
      <div className="flex h-screen items-center justify-center bg-ink-900 text-ink-400">
        Loading…
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/chat/:conversationId"
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/chat" replace />} />
    </Routes>
  );
}
