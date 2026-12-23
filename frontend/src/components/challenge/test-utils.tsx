import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { vi } from "vitest";

export type Handler = (url: URL, init: RequestInit | undefined) => unknown;

/**
 * Routes fetch calls to handlers keyed by "METHOD /path" (path without /api). A handler returning a Response is
 * passed through; anything else is sent as JSON 200. Unknown routes answer 404.
 */
export function mockApi(routes: Record<string, Handler | object>) {
  const calls: { method: string; path: string; body: unknown }[] = [];
  const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const url = new URL(String(input), "http://localhost");
    const method = (init?.method ?? "GET").toUpperCase();
    const path = url.pathname.replace(/^\/api/, "");
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ method, path, body });
    const h = routes[`${method} ${path}`];
    if (h === undefined) return new Response(JSON.stringify({ error: { code: "NOT_FOUND", message: "nope" } }), { status: 404 });
    const out = typeof h === "function" ? (h as Handler)(url, init) : h;
    if (out instanceof Response) return out;
    return new Response(JSON.stringify(out ?? null), { status: 200, headers: { "Content-Type": "application/json" } });
  });
  return { spy, calls };
}

export function renderRoute(ui: ReactElement, { path, url }: { path: string; url: string }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          <Route path={path} element={ui} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

export const RUNTIMES_OK = {
  mode: "local",
  limits: { timeoutSeconds: 10, maxOutputBytes: 65536 },
  runtimes: {
    java: { language: "java", available: true, version: "21", detail: "JDK" },
    python: { language: "python", available: true, version: "3.12", detail: "command: python" },
    javascript: { language: "javascript", available: true, version: "Node 20", detail: "command: node" },
    sql: { language: "sql", available: true, version: "SQLite", detail: "in-memory" },
    c: { language: "c", available: false, version: null, detail: "GCC not found" },
    cpp: { language: "cpp", available: false, version: null, detail: "G++ not found" },
    go: { language: "go", available: false, version: null, detail: "Go not found" },
    php: { language: "php", available: true, version: "PHP 8.3", detail: "command: php" },
  },
};
