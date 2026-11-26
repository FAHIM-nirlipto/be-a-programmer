import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { vi } from 'vitest';
import { App } from '../App';
import type { Page, Student } from '../api/types';
import { saveSession } from '../auth/tokenStorage';

/** Builds an unsigned JWT-shaped token. The client only *reads* claims, so no signature is needed. */
export function makeToken(claims: Record<string, unknown>): string {
  const encode = (obj: unknown) =>
    btoa(JSON.stringify(obj)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode(claims)}.signature`;
}

export const ADMIN_TOKEN = makeToken({ sub: 'admin', roles: ['ROLE_ADMIN'] });
export const USER_TOKEN = makeToken({ sub: 'student', roles: ['ROLE_USER'] });

export interface RecordedCall {
  method: string;
  url: URL;
  body: unknown;
  headers: Record<string, string>;
}

type Reply = { status: number; body?: unknown };
type Handler = (call: RecordedCall) => Reply;

/**
 * Replaces the global fetch with a tiny fake server.
 * Keys look like "GET /api/students" (query string ignored when matching).
 * Every request is recorded in `calls` so tests can assert what was sent.
 */
export function mockFetch(routes: Record<string, Handler | Reply>) {
  const calls: RecordedCall[] = [];
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(String(input));
    const method = init.method ?? 'GET';
    const call: RecordedCall = {
      method,
      url,
      body: init.body ? JSON.parse(String(init.body)) : undefined,
      headers: (init.headers ?? {}) as Record<string, string>,
    };
    calls.push(call);
    const route = routes[`${method} ${url.pathname}`];
    if (!route) throw new Error(`No mock for ${method} ${url.pathname}`);
    const reply = typeof route === 'function' ? route(call) : route;
    const text = reply.body === undefined ? null : JSON.stringify(reply.body);
    return new Response(text, { status: reply.status, headers: { 'Content-Type': 'application/json' } });
  });
  vi.stubGlobal('fetch', fetchMock);
  return { calls, fetchMock };
}

/** Render the whole app at `path`, optionally already logged in with `token`. */
export function renderApp(path: string, token?: string) {
  if (token) {
    saveSession({ token, username: 'tester', expiresAt: Date.now() + 60 * 60 * 1000 });
  }
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

let nextId = 1;
export function student(overrides: Partial<Student> = {}): Student {
  const id = overrides.id ?? nextId++;
  return {
    id,
    firstName: 'Ayesha',
    lastName: `Khan${id}`,
    email: `student${id}@example.org`,
    dateOfBirth: '2010-03-14',
    grade: 9,
    createdAt: '2026-01-01T10:00:00Z',
    ...overrides,
  };
}

export function page<T>(content: T[], extra: Partial<Page<T>> = {}): Page<T> {
  return { content, page: 0, size: 10, totalElements: content.length, totalPages: 1, ...extra };
}
