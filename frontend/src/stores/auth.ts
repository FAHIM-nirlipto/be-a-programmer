import { create } from "zustand";
import type { AuthResponse, User } from "@/lib/types";

const KEY = "bap.session";

/**
 * The access token is kept in localStorage so a local learner stays signed in across restarts.
 * Trade-off documented in docs/CODE_EXECUTION_SECURITY.md: fine for a local single-user academy; a public deployment
 * should switch to HttpOnly cookies.
 */
interface Saved {
  token: string;
  expiresAt: number;
  user: User;
}

function load(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as Saved;
    return s.expiresAt > Date.now() ? s : null;
  } catch {
    return null;
  }
}

interface AuthState {
  token: string | null;
  user: User | null;
  setSession: (res: AuthResponse) => void;
  setUser: (u: User) => void;
  clear: () => void;
}

const initial = load();

export const useAuth = create<AuthState>((set, get) => ({
  token: initial?.token ?? null,
  user: initial?.user ?? null,
  setSession: (res) => {
    const saved: Saved = { token: res.accessToken, user: res.user, expiresAt: Date.now() + res.expiresIn * 1000 };
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch {
      /* private mode: session lasts until reload */
    }
    set({ token: res.accessToken, user: res.user });
  },
  setUser: (u) => {
    set({ user: u });
    const t = get().token;
    if (!t) return;
    try {
      const s = load();
      if (s) localStorage.setItem(KEY, JSON.stringify({ ...s, user: u }));
    } catch {
      /* ignore */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    set({ token: null, user: null });
  },
}));
