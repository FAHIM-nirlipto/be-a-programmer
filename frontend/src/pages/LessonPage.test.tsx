import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ExerciseResult, LessonView, QuizResult } from "@/lib/types";
import { mockApi, renderRoute, RUNTIMES_OK } from "@/components/challenge/test-utils";
import LessonPage from "./LessonPage";

vi.mock("@/components/code/CodeEditor", () => ({
  CodeEditor: ({ value, onChange, ariaLabel }: { value: string; onChange?: (v: string) => void; ariaLabel?: string }) => (
    <textarea aria-label={ariaLabel ?? "code"} value={value} onChange={(e) => onChange?.(e.target.value)} />
  ),
}));

const progress = { status: "STARTED" as const, quizBestScore: 0, quizAttempts: 0, exercisePassed: false };

const lesson: LessonView = {
  id: "py-vars",
  title: "Variables",
  trackId: "python",
  trackTitle: "Python Developer",
  moduleId: "py-basics",
  moduleTitle: "Basics",
  order: 1,
  difficulty: "beginner",
  minutes: 20,
  language: "python",
  objectives: ["Store values in variables"],
  prerequisites: [],
  body: "## Why it matters\n\nVariables hold values.\n\n## Summary\n\nDone.",
  lang: "en",
  translated: true,
  availableLanguages: ["en"],
  quiz: [
    { index: 0, type: "choice", question: "What is a variable?", options: ["A loop", "A named value"] },
    { index: 1, type: "output", question: "What does this print?", code: "print(2 + 3)" },
  ],
  exercise: { prompt: "Print the sum.", language: "python", starter: "print(1)", input: "", expectedOutput: "5\n" },
  challenges: [],
  projects: [],
  next: { id: "py-types", title: "Types", moduleId: "py-basics", minutes: 15 },
  previous: null,
  progress,
  passMark: 70,
};

const reward = { xp: 0, newAchievements: [], levelUp: false, level: null };

describe("LessonPage", () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => vi.restoreAllMocks());

  it("submits the quiz and shows per-question results with explanations", async () => {
    const quizResult: QuizResult = {
      score: 50,
      passed: false,
      correct: 1,
      total: 2,
      results: [
        { index: 0, correct: true, correctIndex: 1, explanation: "A variable is a **named** value." },
        { index: 1, correct: false, correctAnswer: "5", explanation: "2 + 3 is evaluated first." },
      ],
      progress: { ...progress, quizAttempts: 1, quizBestScore: 50 },
      lessonCompleted: false,
      reward,
      nextStep: "Review the walkthrough and try again.",
    };
    const { calls } = mockApi({
      "GET /lessons/py-vars": lesson,
      "GET /bookmarks": [],
      "GET /run/runtimes": RUNTIMES_OK,
      "POST /lessons/py-vars/quiz": quizResult,
    });
    const user = userEvent.setup();
    renderRoute(<LessonPage />, { path: "/learn/:lessonId", url: "/learn/py-vars" });

    expect(await screen.findByRole("heading", { level: 1, name: "Variables" })).toBeInTheDocument();
    await user.click(screen.getByLabelText("A named value"));
    await user.type(screen.getByLabelText(/Type the exact output/), "6");
    await user.click(screen.getByRole("button", { name: /Submit answers/ }));

    const summary = await screen.findByTestId("quiz-summary");
    expect(summary).toHaveTextContent("50%");
    expect(summary).toHaveTextContent("1 of 2 correct");
    expect(summary).toHaveTextContent("Need 70% to pass");
    expect(calls.find((c) => c.path === "/lessons/py-vars/quiz")?.body).toEqual({ answers: { "0": 1, "1": "6" } });

    const q1 = screen.getByTestId("quiz-q-1");
    expect(within(q1).getByLabelText("Incorrect")).toBeInTheDocument();
    expect(within(q1).getByText("2 + 3 is evaluated first.")).toBeInTheDocument();
    expect(within(q1).getByText(/Correct answer/)).toHaveTextContent("5");
    expect(within(screen.getByTestId("quiz-q-0")).getByLabelText("Correct")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Retry quiz/ })).toBeInTheDocument();
  });

  it("checks the exercise and shows the failing test with expected vs actual output", async () => {
    const result: ExerciseResult = {
      report: {
        available: true,
        passed: false,
        score: 0,
        passedCount: 0,
        total: 1,
        compileOutput: null,
        tests: [{ name: "expected output", hidden: false, passed: false, input: "", expected: "5", actual: "1", error: null, status: "OK", durationMs: 40 }],
        checks: [],
        engine: "local",
        message: "Your output does not match yet.",
      },
      progress: { ...progress },
      lessonCompleted: false,
      reward,
      solutionAvailable: false,
    };
    const { calls } = mockApi({
      "GET /lessons/py-vars": lesson,
      "GET /bookmarks": [],
      "GET /run/runtimes": RUNTIMES_OK,
      "POST /lessons/py-vars/exercise": result,
    });
    const user = userEvent.setup();
    renderRoute(<LessonPage />, { path: "/learn/:lessonId", url: "/learn/py-vars" });

    await screen.findByRole("heading", { level: 1, name: "Variables" });
    await user.click(screen.getByRole("button", { name: /Check my answer/ }));

    const report = await screen.findByTestId("test-report");
    expect(report).toHaveTextContent("0 of 1 tests passed");
    const row = within(report).getByTestId("test-row");
    expect(within(row).getByText("Expected")).toBeInTheDocument();
    expect(within(row).getByText("Your output")).toBeInTheDocument();
    expect(within(row).getByText("5")).toBeInTheDocument();
    expect(within(row).getByText("1")).toBeInTheDocument();
    expect(calls.find((c) => c.path === "/lessons/py-vars/exercise")?.body).toEqual({ code: "print(1)" });
    // Solution stays locked until the backend says otherwise.
    expect(screen.queryByRole("button", { name: /Show solution/ })).not.toBeInTheDocument();
  });

  it("shows the not-translated note when Bangla is selected but missing", async () => {
    localStorage.setItem("bap.lang", "bn");
    const { usePrefs } = await import("@/stores/prefs");
    usePrefs.setState({ lang: "bn" });
    mockApi({
      "GET /lessons/py-vars": { ...lesson, lang: "en", translated: false },
      "GET /bookmarks": [],
      "GET /run/runtimes": RUNTIMES_OK,
    });
    renderRoute(<LessonPage />, { path: "/learn/:lessonId", url: "/learn/py-vars" });
    await waitFor(() => expect(screen.getByRole("note")).toBeInTheDocument());
    usePrefs.setState({ lang: "en" });
  });
});
