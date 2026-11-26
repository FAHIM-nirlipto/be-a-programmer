/**
 * Reading (NOT verifying) a JWT in the browser.
 *
 * A JWT is three base64url parts: header.payload.signature. The payload is plain JSON that
 * anyone can read - the signature only lets the *server* detect tampering. So we may use the
 * claims to decide what to SHOW, but the server must still enforce permissions (and it does:
 * a normal user gets 403 on write calls no matter what the UI shows).
 */

export type Role = 'ADMIN' | 'USER' | 'UNKNOWN';

export interface TokenInfo {
  username: string | null;
  role: Role;
}

export function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const part = token.split('.')[1];
  if (!part) return null; // not a JWT (an opaque token is also allowed by the contract)
  try {
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const json = new TextDecoder().decode(
      Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')), (c) =>
        c.charCodeAt(0),
      ),
    );
    const payload: unknown = JSON.parse(json);
    return payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Collects role-like strings from the claim names Spring Boot and Django libraries commonly use. */
function roleStrings(payload: Record<string, unknown>): string[] | null {
  const found: string[] = [];
  let sawRoleClaim = false;
  for (const claim of ['roles', 'role', 'authorities', 'scope', 'scp', 'groups']) {
    const value = payload[claim];
    if (value === undefined) continue;
    sawRoleClaim = true;
    const items = Array.isArray(value) ? value : String(value).split(/[\s,]+/);
    for (const item of items) {
      // Spring sometimes serialises authorities as { "authority": "ROLE_ADMIN" }.
      if (item && typeof item === 'object' && 'authority' in item) found.push(String(item.authority));
      else found.push(String(item));
    }
  }
  if (typeof payload.is_staff === 'boolean') {
    sawRoleClaim = true; // Django's built-in "staff" flag
    if (payload.is_staff) found.push('ADMIN');
  }
  return sawRoleClaim ? found : null;
}

export function readTokenInfo(token: string): TokenInfo {
  const payload = decodeJwtPayload(token);
  if (!payload) return { username: null, role: 'UNKNOWN' };

  const rawName = payload.username ?? payload.sub;
  const username = typeof rawName === 'string' ? rawName : null;
  const roles = roleStrings(payload);
  if (roles === null) return { username, role: 'UNKNOWN' };

  const isAdmin = roles.some((r) => r.toUpperCase().replace(/^ROLE_/, '') === 'ADMIN');
  return { username, role: isAdmin ? 'ADMIN' : 'USER' };
}
