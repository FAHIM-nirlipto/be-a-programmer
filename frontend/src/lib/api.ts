import { tr } from "@/lib/i18n";
import { useAuth } from "@/stores/auth";
import { usePrefs } from "@/stores/prefs";

export class ApiError extends Error {
  status: number;
  code: string;
  fields: Record<string, string>;

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

/** Human-friendly message for any thrown error (field errors are joined in when present). */
export function errorMessage(err: unknown, fallback = tr("shell.error.generic")): string {
  if (err instanceof ApiError) {
    if (err.status === 0) return tr("shell.error.unreachable");
    if (err.status === 429) return err.message || tr("shell.error.tooMany");
    if (err.status >= 500) return fallback;
    const fields = Object.entries(err.fields);
    if (fields.length > 0) return fields.map(([k, v]) => `${humanize(k)} ${v}`).join(". ");
    return err.message || fallback;
  }
  return fallback;
}

function humanize(field: string) {
  const s = field.replace(/([A-Z])/g, " $1").toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

type Query = Record<string, string | number | boolean | null | undefined>;

export function apiUrl(path: string, query?: Query) {
  const base = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ?? "";
  const url = `${base}/api${path}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Query;
  signal?: AbortSignal;
}

/** Calls the backend. Throws {@link ApiError}; a 401 signs the learner out. */
export async function api<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  // X-Lang tells the server which language to answer in (lessons, challenges, projects, interview questions...)
  const headers: Record<string, string> = { Accept: "application/json", "X-Lang": usePrefs.getState().lang };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const token = useAuth.getState().token;
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(apiUrl(path, opts.query), {
      method: opts.method ?? "GET",
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: opts.signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError(0, "NETWORK", tr("shell.error.network"));
  }
  if (!res.ok) {
    let body: { error?: { code?: string; message?: string; fields?: Record<string, string> } } = {};
    try {
      body = await res.json();
    } catch {
      /* non-JSON */
    }
    if (res.status === 401 && token && !path.startsWith("/auth/")) useAuth.getState().clear();
    throw new ApiError(res.status, body.error?.code ?? "HTTP_" + res.status, body.error?.message ?? res.statusText,
      body.error?.fields ?? {});
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Downloads a file from an authenticated endpoint (Markdown exports, README templates...). */
export async function download(path: string, fallbackName: string) {
  const token = useAuth.getState().token;
  const res = await fetch(apiUrl(path), {
    headers: { "X-Lang": usePrefs.getState().lang, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!res.ok) throw new ApiError(res.status, "HTTP_" + res.status, tr("shell.error.download"));
  const blob = await res.blob();
  const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? fallbackName;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const http = {
  get: <T>(path: string, query?: Query, signal?: AbortSignal) => api<T>(path, { query, signal }),
  post: <T>(path: string, body?: unknown, query?: Query) => api<T>(path, { method: "POST", body, query }),
  put: <T>(path: string, body?: unknown) => api<T>(path, { method: "PUT", body }),
  patch: <T>(path: string, body?: unknown) => api<T>(path, { method: "PATCH", body }),
  del: <T>(path: string) => api<T>(path, { method: "DELETE" }),
};
