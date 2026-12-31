import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ChallengeView, SubmitResult } from "@/lib/types";
import { mockApi, renderRoute, RUNTIMES_OK } from "@/components/challenge/test-utils";
import ChallengePage from "./ChallengePage";

vi.mock("@/components/code/CodeEditor", () => ({
  CodeEditor: ({ value, onChange, ariaLabel }: { value: string; onChange?: (v: string) => void; ariaLabel?: string }) => (
    <textarea aria-label={ariaLabel ?? "code"} value={value} onChange={(e) => onChange?.(e.target.value)} />
  ),
}));

const baseProgress = { attempts: 0, hintsRevealed: 0, bestScore: 0, solved: false, solutionRevealed: false, solutionAvailable: false };
const reward = { xp: 0, newAchievements: [], levelUp: false, level: null };

function challenge(over: Partial<ChallengeView>): ChallengeView {
  return {
    id: "ch-1",
    title: "Sum two numbers",
    trackId: "python",
    moduleId: "py-basics",
    moduleTitle: "Basics",
    type: "write-code",
    difficulty: "easy",
    minutes: 10,
    objective: "Add numbers",
    instructions: "Read two numbers and print the sum.",
    language: "python",
    starterFiles: [{ name: "main.py", content: "print(0)\n" }],
    hintCount: 2,
    revealedHints: [],
    publicTests: [{ name: "simple", input: "1 2\n", expected: "3" }],
    hiddenTestCount: 1,
    mustContain: [],
    mustNotContain: [],
    ordered: false,
    relatedLessons: [],
    progress: baseProgress,
    weekly: false,
    ...over,
  };
}

describe("ChallengePage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("renders hidden test results without input, expected or actual output", async () => {
    const result: SubmitResult = {
      passed: false,
      score: 50,
      message: "1 of 2 tests passed.",
      progress: { ...baseProgress, attempts: 1, bestScore: 50 },
      reward,
      report: {
        available: true,
        passed: false,
        score: 50,
        passedCount: 1,
        total: 2,
        compileOutput: null,
        tests: [
          { name: "simple", hidden: false, passed: true, input: "1 2\n", expected: "3", actual: "3", error: null, status: "OK", durationMs: 30 },
          { name: "hidden test 1", hidden: true, passed: false, input: null, expected: null, actual: null, error: null, status: "OK", durationMs: 31 },
        ],
        checks: [],
        engine: "local",
        message: "1 of 2 tests passed.",
      },
    };
    const { calls } = mockApi({
      "GET /challenges/ch-1": challenge({}),
      "GET /run/runtimes": RUNTIMES_OK,
      "POST /challenges/ch-1/submit": result,
    });
    const user = userEvent.setup();
    renderRoute(<ChallengePage />, { path: "/challenges/:challengeId", url: "/challenges/ch-1" });

    await screen.findByRole("heading", { level: 1, name: "Sum two numbers" });
    await user.click(screen.getByRole("button", { name: /^Submit$/ }));

    const report = await screen.findByTestId("test-report");
    expect(report).toHaveTextContent("1 of 2 tests passed");
    const rows = within(report).getAllByTestId("test-row");
    const hidden = rows[1]!;
    expect(hidden).toHaveTextContent("hidden test 1");
    expect(hidden).toHaveTextContent(/A hidden test failed/);
    expect(within(hidden).queryByText("Input")).not.toBeInTheDocument();
    expect(within(hidden).queryByText("Expected")).not.toBeInTheDocument();
    expect(within(hidden).queryByText("Your output")).not.toBeInTheDocument();
    expect(calls.find((c) => c.path === "/challenges/ch-1/submit")?.body).toEqual({ files: [{ name: "main.py", content: "print(0)\n" }] });
  });

  it("submits a predict-output answer and shows the result", async () => {
    const view = challenge({
      id: "ch-2",
      title: "Predict it",
      type: "predict-output",
      starterFiles: [],
      publicTests: [],
      hiddenTestCount: 0,
      code: 'print("a")\nprint(1 + 1)\n',
    });
    const result: SubmitResult = {
      passed: true,
      score: 100,
      message: "Correct! That is exactly what it prints.",
      progress: { ...baseProgress, attempts: 1, bestScore: 100, solved: true },
      reward: { ...reward, xp: 20 },
      explanation: "Lines run top to bottom.",
    };
    const { calls } = mockApi({
      "GET /challenges/ch-2": view,
      "GET /run/runtimes": RUNTIMES_OK,
      "POST /challenges/ch-2/submit": result,
      "GET /challenges": [],
    });
    const user = userEvent.setup();
    renderRoute(<ChallengePage />, { path: "/challenges/:challengeId", url: "/challenges/ch-2" });

    await screen.findByRole("heading", { level: 1, name: "Predict it" });
    const submit = screen.getByRole("button", { name: /Submit answer/ });
    expect(submit).toBeDisabled();
    await user.type(screen.getByLabelText("Exact output"), "a{enter}2");
    await user.click(submit);

    expect(await screen.findByTestId("answer-result")).toHaveTextContent("Correct! That is exactly what it prints.");
    expect(await screen.findByTestId("solved-panel")).toHaveTextContent("Lines run top to bottom.");
    expect(calls.find((c) => c.path === "/challenges/ch-2/submit")?.body).toEqual({ answerText: "a\n2" });
  });

  it("submits an arrange-steps challenge in the order the learner made", async () => {
    const { calls } = mockApi({
      "GET /challenges/ch-1": challenge({ type: "arrange-steps", language: null as never, starterFiles: [], publicTests: [], hiddenTestCount: 0, question: "Order?", options: ["`bake`", "mix", "eat"] }),
      "POST /challenges/ch-1/submit": { passed: true, score: 100, message: "Correct.", progress: { ...baseProgress, attempts: 1, solved: true, bestScore: 100 }, reward } as unknown as SubmitResult,
      "GET /runtimes": RUNTIMES_OK,
      "GET /challenges": [],
    });
    renderRoute(<ChallengePage />, { path: "/challenges/:challengeId", url: "/challenges/ch-1" });
    await userEvent.click(await screen.findByRole("button", { name: "Move down: bake" }));
    expect(screen.getAllByTestId("arrange-step").map((li) => li.textContent)).toEqual(["1mix", "2bake", "3eat"]);
    await userEvent.click(screen.getByRole("button", { name: /Submit answer/ }));
    expect(await screen.findByTestId("answer-result")).toHaveTextContent("Correct.");
    expect(calls.find((c) => c.method === "POST")!.body).toEqual({ answerText: "1,0,2" });
  });
});
