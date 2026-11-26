import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import AdminPage from "./AdminPage";
import { useAuth } from "@/stores/auth";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <AdminPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("AdminPage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    useAuth.setState({ token: null, user: null });
  });

  it("shows a friendly forbidden state to learners and never calls admin endpoints", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    useAuth.setState({
      token: "t",
      user: { id: 2, username: "learner", email: "l@example.com", displayName: "Learner", role: "LEARNER" },
    });
    renderPage();
    expect(screen.getByText("This area is for administrators")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to your dashboard" })).toHaveAttribute("href", "/dashboard");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("shows stats and curriculum issues to admins", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith("/api/admin/stats")) {
        return json({
          users: 7,
          executionsLast24h: 3,
          executionMode: "local",
          runtimes: { python: { language: "python", available: true, version: "Python 3.12", detail: "command: python" } },
          mentor: { activeProvider: "rule-based", activeLabel: "Offline mentor (rule-based)", aiAvailable: false, providers: [], modes: [] },
        });
      }
      if (url.endsWith("/api/admin/curriculum")) {
        return json({
          contentRoot: "F:/be-a-programmer",
          issues: [{ path: "java/lessons/x.md", message: "unknown challenge x-ch" }],
          coverage: { tracks: [], totalLessons: 1, totalChallenges: 1, totalProjects: 0, totalResources: 0, interviewQuestions: 0, translatedLessons: 0, issues: 1 },
        });
      }
      return json({}, 404);
    });
    useAuth.setState({
      token: "t",
      user: { id: 1, username: "admin", email: "a@example.com", displayName: "Admin", role: "ADMIN" },
    });
    renderPage();
    expect(await screen.findByText("unknown challenge x-ch")).toBeInTheDocument();
    expect(screen.getByText("curriculum/java/lessons/x.md")).toBeInTheDocument();
    expect(await screen.findByText("7")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Reload curriculum/ })).toBeInTheDocument();
    expect(screen.getByText("python scripts/validate_curriculum.py --run")).toBeInTheDocument();
  });
});
