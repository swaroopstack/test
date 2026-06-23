import { create } from "zustand";
import type { User } from "../types";

interface AuthState {
  user: User | null;
  accessToken: string | null;
  setSession: (user: User, accessToken: string) => void;
  updateUser: (patch: Partial<User>) => void;
  clearSession: () => void;
}

// Access token lives only in memory (this store), never localStorage — an
// XSS payload that can read localStorage can exfiltrate a token that lives
// there. The refresh token is httpOnly so JS can't touch it either way; on
// a hard page reload, App.tsx calls /api/auth/refresh once to repopulate
// this store from the refresh cookie.
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  setSession: (user, accessToken) => set({ user, accessToken }),
  updateUser: (patch) => set((state) => ({ user: state.user ? { ...state.user, ...patch } : null })),
  clearSession: () => set({ user: null, accessToken: null }),
}));
