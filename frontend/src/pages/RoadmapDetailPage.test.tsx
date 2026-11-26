import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import RoadmapDetailPage from "./RoadmapDetailPage";
import type { TrackDetail } from "@/lib/types";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const detail: TrackDetail = {
  summary: {
    id: "ai-engineering",
    title: "AI Engineer",
    tagline: "Build useful, safe applications on top of modern AI models.",
    icon: "sparkles",
    color: "#ec4899",
    description: "AI engineers build **products** with models.",
    prerequisites: ["python"],
    languages: ["python"],
    estimatedHours: 300,
    moduleCount: 3,
    modulesWithContent: 2,
    lessonCount: 2,
    challengeCount: 3,
    projectCount: 1,
    coveragePercent: 66,
    progressPercent: 0,
  },
  outcomes: ["Build a RAG application over your own documents."],
  readiness: ["You can explain why an LLM hallucinates."],
  portfolio: ["A local RAG application with an evaluation set."],
  interview: "ai-engineering",
  skills: {
    trackId: "ai-engineering",
    title: "AI Engineer",
    lessonCount: 2,
    lessonsCompleted: 1,
    percent: 50,
    skillsTotal: 3,
    skillsCompetent: 1,
    stages: [
      {
        id: "s1",
        title: "Neural Networks",
        skills: [
          { id: "ai-python", title: "Python for AI", lessonCount: 0, lessonsCompleted: 0, challengeCount: 0, challengesSolved: 0, averageQuiz: 0, competency: "NOT_STARTED", planned: true, nextLessonId: null, explanation: "This module is planned - its lessons have not been written yet." },
          { id: "ai-neural-networks", title: "Neural Networks Basics", lessonCount: 1, lessonsCompleted: 1, challengeCount: 2, challengesSolved: 2, averageQuiz: 95, competency: "COMPETENT", planned: false, nextLessonId: null, explanation: "Lessons and challenges passed." },
          { id: "ai-embeddings", title: "Embeddings", lessonCount: 1, lessonsCompleted: 0, challengeCount: 1, challengesSolved: 0, averageQuiz: 0, competency: "NOT_STARTED", planned: false, nextLessonId: "ai-embeddings-1", explanation: "Not started yet." },
        ],
      },
    ],
  },
  projects: [{ id: "ai-local-rag", title: "Local RAG Application", level: "advanced", hours: 30 }],
  nextLessonId: "ai-embeddings-1",
};

function renderDetail() {
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/api/tracks/ai-engineering")) return json(detail);
    if (url.endsWith("/api/tracks")) return json([{ ...detail.summary, id: "python", title: "Python Developer" }]);
    return json({}, 404);
  });
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter initialEntries={["/roadmaps/ai-engineering"]}>
        <Routes>
          <Route path="/roadmaps/:trackId" element={<RoadmapDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("RoadmapDetailPage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("explains that competency is earned by assessments with a full legend", async () => {
    renderDetail();
    const legend = (await screen.findByRole("heading", { name: "How competency works" })).closest("section")!;
    expect(legend).toHaveTextContent(/earned by assessments/i);
    expect(legend).toHaveTextContent(/does not change it/i);
    for (const label of ["Not started", "Learning", "Practicing", "Developing", "Competent", "Advanced", "Planned"]) {
      expect(within(legend).getByText(label)).toBeInTheDocument();
    }
  });

  it("marks planned modules as planned and not clickable, and links real skills", async () => {
    renderDetail();
    const planned = await screen.findByText("Python for AI");
    const plannedCard = planned.closest("[data-planned]");
    expect(plannedCard).not.toBeNull();
    expect(within(plannedCard as HTMLElement).getByText("Planned")).toBeInTheDocument();
    expect(planned.closest("a")).toBeNull();

    // a skill with a next lesson opens it; a finished skill opens its challenges
    expect(screen.getByText("Embeddings").closest("a")).toHaveAttribute("href", "/learn/ai-embeddings-1");
    expect(screen.getByText("Neural Networks Basics").closest("a")).toHaveAttribute("href", "/challenges?module=ai-neural-networks");
    expect(screen.getByText("1/1 lessons")).toBeInTheDocument();
    expect(screen.getByText("2/2 challenges")).toBeInTheDocument();
  });

  it("shows honest coverage, readiness, projects, interview link and the continue CTA", async () => {
    renderDetail();
    expect(await screen.findByText("2 of 3 modules written")).toBeInTheDocument();
    expect(screen.getByText("You can explain why an LLM hallucinates.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /local rag application/i })).toHaveAttribute("href", "/projects/ai-local-rag");
    expect(screen.getByRole("link", { name: /open question bank/i })).toHaveAttribute("href", "/interview?bank=ai-engineering");
    expect(screen.getByRole("link", { name: /continue: next lesson/i })).toHaveAttribute("href", "/learn/ai-embeddings-1");
    expect(await screen.findByRole("link", { name: "Python Developer" })).toHaveAttribute("href", "/roadmaps/python");
  });
});
