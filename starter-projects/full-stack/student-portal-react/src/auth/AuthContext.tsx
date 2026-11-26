import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi, createApi, type Api } from '../api/endpoints';
import { readTokenInfo, type Role } from './jwt';
import { clearSession, loadSession, saveSession, type StoredSession } from './tokenStorage';

interface AuthState {
  token: string | null;
  username: string | null;
  role: Role;
  /** True when the UI should offer create/edit/delete buttons. */
  canWrite: boolean;
  /** A one-off message for the login page, e.g. "Your session has expired". */
  notice: string | null;
  login(username: string, password: string): Promise<void>;
  logout(notice?: string): void;
  /** Call after a 403: the server told us this user may not write, so hide write actions. */
  markWriteForbidden(): void;
  api: Api;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  // Lazy initial state: read sessionStorage once, on first render (survives a page refresh).
  const [session, setSession] = useState<StoredSession | null>(() => loadSession());
  const [notice, setNotice] = useState<string | null>(null);
  const [writeForbidden, setWriteForbidden] = useState(false);

  const logout = useCallback(
    (message?: string) => {
      clearSession();
      setSession(null);
      setWriteForbidden(false);
      setNotice(message ?? null);
      queryClient.clear(); // never show one user's cached data to the next user
    },
    [queryClient],
  );

  const login = useCallback(async (username: string, password: string) => {
    const result = await authApi.login({ username, password });
    const next: StoredSession = {
      token: result.accessToken,
      username: readTokenInfo(result.accessToken).username ?? username,
      expiresAt: Date.now() + result.expiresIn * 1000,
    };
    saveSession(next);
    setSession(next);
    setWriteForbidden(false);
    setNotice(null);
  }, []);

  // Log out automatically when the token's lifetime runs out.
  useEffect(() => {
    if (!session) return;
    const ms = session.expiresAt - Date.now();
    // setTimeout's delay is a 32-bit number (~24.8 days); longer delays would fire at once.
    if (ms > 2_147_483_647) return;
    const timer = setTimeout(() => logout('Your session has expired. Please sign in again.'), Math.max(ms, 0));
    return () => clearTimeout(timer);
  }, [session, logout]);

  const value = useMemo<AuthState>(() => {
    const token = session?.token ?? null;
    const role = token ? readTokenInfo(token).role : 'UNKNOWN';
    return {
      token,
      username: session?.username ?? null,
      role,
      // UNKNOWN (token without role claims) still shows the buttons; the server has the last
      // word and a 403 flips writeForbidden, after which they disappear.
      canWrite: Boolean(token) && role !== 'USER' && !writeForbidden,
      notice,
      login,
      logout,
      markWriteForbidden: () => setWriteForbidden(true),
      api: createApi({
        token,
        onUnauthorized: () => logout('Your session has expired. Please sign in again.'),
      }),
    };
  }, [session, notice, writeForbidden, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

/** Shortcut for components that only need to call the API. */
export function useApi(): Api {
  return useAuth().api;
}
