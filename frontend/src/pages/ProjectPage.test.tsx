import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProjectPage from "./ProjectPage";
import type { ProjectDetail } from "@/lib/types";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function detail(checked: number[], completed: boolean): ProjectDetail {
  return {
    project: {
      id: "py-cli",
      title: "Command-Line Task Manager",
      trackId: "python",
      level: "beginner",
      hours: 10,
      summary: "Build a to-do manager.",
      scenario: "Nusrat wants a terminal task list.",
      functional: ["Add a task"],
      nonFunctional: ["No tracebacks"],
      architecture: "Layers:\n\n```text\ncli -> tasks -> storage\n```",
      schema: "CREATE TABLE task (id INTEGER PRIMARY KEY);",
      api: [{ method: "GET", path: "/tasks", description: "List tasks" }],
      tasks: ["Create the repo"],
      readme: "# Task Manager",
      reviewChecklist: ["Tests pass"],
    },
    implementations: [{ stack: "Python 3.12", path: "starter-projects/py-cli", run: "python -m taskman list", availableLocally: true }],
    status: "IN_PROGRESS",
    implementation: "Python 3.12",
    repoUrl: null,
    milestones: [
      {
        id: "m1",
        title: "Data model and storage",
        description: "Save and load safely.",
        acceptance: ["A Task dataclass exists", "Saving then loading returns equal tasks"],
        checked,
        notes: null,
        completed,
      },
    ],
  };
}

describe("ProjectPage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("saves a self-assessed milestone checklist and reflects completion", async () => {
    const puts: { url: string; body: unknown }[] = [];
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      if (url.endsWith("/api/projects/py-cli") && method === "GET") return json(detail([0], false));
      if (url.endsWith("/api/bookmarks")) return json([]);
      if (url.includes("/milestones/m1") && method === "PUT") {
        const body = JSON.parse(String(init?.body));
        puts.push({ url, body });
        return json({ project: detail(body.checked, body.checked.length === 2), reward: { xp: 40, newAchievements: [], levelUp: false }, projectCompleted: false });
      }
      return json({ error: { code: "NOT_FOUND", message: "nope" } }, 404);
    });
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={["/projects/py-cli"]}>
          <Routes>
            <Route path="/projects/:projectId" element={<ProjectPage />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(await screen.findByRole("heading", { name: "Command-Line Task Manager" })).toBeInTheDocument();
    expect(screen.getByText(/Self-assessed\./)).toBeInTheDocument();
    expect(screen.getByText("Available in this repo")).toBeInTheDocument();

    const first = screen.getByLabelText("A Task dataclass exists") as HTMLInputElement;
    const second = screen.getByLabelText("Saving then loading returns equal tasks") as HTMLInputElement;
    expect(first.checked).toBe(true);
    expect(second.checked).toBe(false);
    expect(screen.getByText("1/2")).toBeInTheDocument();

    await userEvent.click(second);
    await waitFor(() => expect(puts).toHaveLength(1));
    expect(puts[0]!.body).toEqual({ checked: [0, 1], notes: null });
    expect(await screen.findByText(/2\/2/)).toBeInTheDocument();
    expect(screen.getByText(/done/)).toBeInTheDocument();
  });
});
