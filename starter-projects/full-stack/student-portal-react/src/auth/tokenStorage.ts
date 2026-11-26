/**
 * Where the access token lives.
 *
 *  - In memory (React state) for normal use.
 *  - Copied to sessionStorage so a page refresh does not log you out. sessionStorage is
 *    cleared when the tab closes and is not shared with other tabs - a reasonable middle
 *    ground for a learning project. (localStorage would survive forever; an httpOnly cookie
 *    set by the server is safer against XSS but needs backend support.)
 */

export interface StoredSession {
  token: string;
  username: string;
  expiresAt: number; // epoch milliseconds
}

const KEY = 'student-portal.session';

export function saveSession(session: StoredSession): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    // Storage can be disabled (private mode, strict settings). In-memory still works.
  }
}

export function loadSession(now = Date.now()): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as StoredSession;
    if (!session.token || session.expiresAt <= now) {
      clearSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
