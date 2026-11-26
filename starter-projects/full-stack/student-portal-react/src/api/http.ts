import { API_URL } from '../config';
import type { ErrorBody } from './types';

/**
 * Every failed request becomes an ApiError, so components only need one `instanceof` check.
 * status 0 means the request never reached the server (backend down, wrong URL, CORS).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  token?: string | null;
  /** Called when an authenticated request gets 401 (token expired or revoked). */
  onUnauthorized?: () => void;
}

/** A thin wrapper around fetch(): JSON in, JSON out, errors normalised to ApiError. */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, onUnauthorized } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // fetch only rejects for network-level failures, never for HTTP error statuses.
    throw new ApiError(0, `Cannot reach the API at ${API_URL}. Is the backend running?`);
  }

  // A 401 on a request that carried a token means our session is no longer valid.
  // (A 401 from the login form just means "wrong password" - we must not log out for that.)
  if (response.status === 401 && token) onUnauthorized?.();

  if (response.status === 204) return undefined as T;

  const data: unknown = await readJson(response);
  if (!response.ok) {
    const err = (data ?? {}) as Partial<ErrorBody>;
    throw new ApiError(
      response.status,
      err.message || response.statusText || `Request failed (${response.status})`,
      err.fieldErrors ?? {},
    );
  }
  return data as T;
}

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null; // e.g. an HTML error page from a proxy
  }
}

/** A friendly sentence for any error, used by <ErrorMessage>. */
export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403) return 'You do not have permission to do that (admin only).';
    if (error.status === 404) return 'Not found. It may have been deleted.';
    return error.message;
  }
  return error instanceof Error ? error.message : 'Something went wrong.';
}
