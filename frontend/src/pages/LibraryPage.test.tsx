import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import LibraryPage from "./LibraryPage";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const ALL = [
  { id: "git-cheatsheet", title: "Git Cheat Sheet", category: "cheatsheet", tracks: ["python"], languages: ["bash"], summary: "Git commands" },
  { id: "py-debugging", title: "Debugging Python", category: "debugging-guide", tracks: ["python"], languages: ["python"], summary: "Tracebacks" },
];

describe("LibraryPage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("filters resources by category and search, and lists bookmarks", async () => {
    const urls: string[] = [];
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = new URL(String(input), "http://localhost");
      urls.push(url.pathname + url.search);
      if (url.pathname === "/api/tracks") return json([]);
      if (url.pathname === "/api/bookmarks") {
        return json([{ id: 1, itemType: "LESSON", itemId: "py-loops", title: "Loops", link: "/learn/py-loops" }]);
      }
      if (url.pathname === "/api/resources") {
        const cat = url.searchParams.get("category");
        const q = url.searchParams.get("q")?.toLowerCase();
        return json(ALL.filter((r) => (!cat || r.category === cat) && (!q || r.title.toLowerCase().includes(q))));
      }
      return json({ error: { code: "NOT_FOUND", message: "nope" } }, 404);
    });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>
          <LibraryPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Git Cheat Sheet")).toBeInTheDocument();
    expect(screen.getByText("Debugging Python")).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: /Loops/ })).toHaveAttribute("href", "/learn/py-loops");
    expect(screen.getAllByRole("link", { name: /coverage/i })[0]).toHaveAttribute("href", "/coverage");

    await userEvent.click(screen.getByRole("button", { name: "Debugging guides" }));
    await waitFor(() => expect(screen.queryByText("Git Cheat Sheet")).not.toBeInTheDocument());
    expect(screen.getByText("Debugging Python")).toBeInTheDocument();
    expect(urls).toContain("/api/resources?category=debugging-guide");

    await userEvent.click(screen.getByRole("button", { name: "All" }));
    await userEvent.type(screen.getByLabelText("Search the library"), "git");
    await waitFor(() => expect(screen.queryByText("Debugging Python")).not.toBeInTheDocument());
    expect(screen.getByText("Git Cheat Sheet")).toBeInTheDocument();
    expect(urls).toContain("/api/resources?q=git");
  });
});
