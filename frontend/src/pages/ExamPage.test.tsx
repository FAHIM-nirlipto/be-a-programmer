import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { mockApi, renderRoute } from "@/components/challenge/test-utils";
import type { ExamResult, ExamView } from "@/lib/types";
import ExamPage from "./ExamPage";

vi.mock("@/components/code/CodeEditor", () => ({
  CodeEditor: ({ value, onChange, ariaLabel }: { value: string; onChange?: (v: string) => void; ariaLabel?: string }) => (
    <textarea aria-label={ariaLabel} value={value} onChange={(e) => onChange?.(e.target.value)} />
  ),
}));

const summary = { id: 7, trackId: "python", trackTitle: "Python", stageId: "s1", stageTitle: "Basics", startedAt: "2026-12-31T10:00:00Z", open: true, submitted: false, score: 0, theoryScore: 0, practicalScore: null, passed: false };
const exam: ExamView = {
  summary,
  secondsLeft: 600,
  passMark: 70,
  practicalMinimum: 50,
  questions: [
    { key: "py-a:0", type: "choice", question: "Pick two", options: ["one", "two"] },
    { key: "py-a:1", type: "output", question: "What is printed?", code: "print(3)" },
  ],
  tasks: [{ id: "t1", title: "Sum", instructions: "Add.", language: "python", starter: "print(0)", dataset: null, publicTests: [], hiddenTestCount: 1 }],
};
const result: ExamResult = {
  summary: { ...summary, open: false, submitted: true, score: 75, theoryScore: 50, practicalScore: 100, passed: true },
  late: false,
  questions: [
    { key: "py-a:0", correct: true, correctIndex: 1 },
    { key: "py-a:1", correct: false, correctAnswer: "3", explanation: "It prints three." },
  ],
  tasks: [{ id: "t1", passed: true, score: 100, message: "All tests passed." }],
  revise: [{ lessonId: "py-a", title: "Printing" }],
  reward: { xp: 0, newAchievements: [], levelUp: false, level: null } as unknown as ExamResult["reward"],
};
const open = () => renderRoute(<ExamPage />, { path: "/exams/:examId", url: "/exams/7" });

describe("ExamPage", () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("hands in after a confirmation and shows what to revise", async () => {
    const { calls } = mockApi({ "GET /exams/7": exam, "POST /exams/7/submit": result });
    open();
    await userEvent.click(await screen.findByLabelText("two"));
    await userEvent.type(screen.getByLabelText("Task 1: Sum"), "#");
    expect(screen.getByText("1 of 2 questions answered")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Hand in/ }));
    expect(calls.some((c) => c.method === "POST")).toBe(false);
    await userEvent.click(screen.getByRole("button", { name: "Yes, hand in" }));

    expect(await screen.findByText("You passed")).toBeInTheDocument();
    expect(calls.find((c) => c.method === "POST")!.body).toEqual({ answers: { "py-a:0": 1 }, code: { t1: "print(0)#" } });
    expect(screen.getByRole("link", { name: "Printing" })).toHaveAttribute("href", "/learn/py-a");
    expect(screen.getByText("It prints three.")).toBeInTheDocument();
    expect(sessionStorage.getItem("bap.exam.7")).toBeNull();
  });

  it("restores answers after a reload", async () => {
    mockApi({ "GET /exams/7": exam });
    const first = open();
    await userEvent.click(await screen.findByLabelText("two"));
    first.unmount();
    open();
    expect(await screen.findByLabelText("two")).toBeChecked();
  });

  it("hands in once by itself when the time is up", async () => {
    const { calls } = mockApi({ "GET /exams/7": { ...exam, secondsLeft: 0 }, "POST /exams/7/submit": result });
    open();
    await waitFor(() => expect(calls.filter((c) => c.method === "POST")).toHaveLength(1));
    expect(await screen.findByTestId("exam-result")).toBeInTheDocument();
  });
});
