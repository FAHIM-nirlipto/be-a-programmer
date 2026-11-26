import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import DashboardPage from "./DashboardPage";
import type { Dashboard } from "@/lib/types";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const dashboard: Dashboard = {
  displayName: "Demo Learner",
  careerTrack: "fundamentals",
  careerTrackTitle: "Programming Foundations",
  experienceLevel: "NONE",
  onboarded: true,
  stats: {
    totalXp: 110,
    level: { level: 1, title: "Curious Beginner", minXp: 0, nextLevelXp: 200, nextTitle: "Code Explorer" },
    currentStreak: 3,
    bestStreak: 5,
    xpThisWeek: 110,
    achievements: [
      { id: "first-program", title: "First Program", description: "Ran code", icon: "play", earned: true, earnedAt: "2026-11-19T16:08:50Z" },
      { id: "first-bug-fixed", title: "First Bug Fixed", description: "Fixed a bug", icon: "bug", earned: false },
    ],
  },
  recommended: { id: "fund-what-is-programming", title: "What Is Programming?", trackId: "fundamentals", moduleTitle: "What is programming?", minutes: 20, reason: "Next step in your roadmap" },
  continueLesson: null,
  missions: [
    { id: "learn", kind: "LEARN", title: "Complete one lesson", description: "Pass the quiz.", link: "/learn/fund-what-is-programming", done: true },
    { id: "practice", kind: "PRACTICE", title: "Solve one challenge", description: "Try it.", link: "/challenges/ch-1", done: false },
    { id: "debug", kind: "DEBUG", title: "Fix a bug in the Debugging Lab", description: "Investigate.", link: "/challenges/ch-2", done: false },
  ],
  daily: { goalMinutes: 60, minutesLogged: 15, outcomesToday: 1, missionsDone: 1, missionsTotal: 3 },
  weeklyChallenge: null,
  recentChallenges: [],
  projects: [],
  trackSkills: null,
  counters: { lessonsCompleted: 4, challengesSolved: 2, challengesAttempted: 3, successRate: 66.7, studyMinutes: 240 },
  today: [],
  nextAction: "Finish the lesson “What Is Programming?”",
  nextActionLink: "/learn/fund-what-is-programming",
};

function renderDashboard() {
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/api/dashboard")) return json(dashboard);
    return json({}, 404);
  });
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("DashboardPage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows the welcome, recommended lesson and the next action", async () => {
    renderDashboard();
    expect(await screen.findByRole("heading", { name: "Demo Learner" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "What Is Programming?" })).toBeInTheDocument();
    const next = screen.getByRole("link", { name: "Finish the lesson “What Is Programming?”" });
    expect(next).toHaveAttribute("href", "/learn/fund-what-is-programming");
    expect(screen.getByRole("link", { name: /start/i })).toHaveAttribute("href", "/learn/fund-what-is-programming");
  });

  it("renders today's three missions with their done state and links", async () => {
    renderDashboard();
    const learn = await screen.findByRole("link", { name: /complete one lesson/i });
    expect(learn).toHaveAttribute("href", "/learn/fund-what-is-programming");
    expect(within(learn).getByLabelText("Done")).toBeInTheDocument();
    const practice = screen.getByRole("link", { name: /solve one challenge/i });
    expect(practice).toHaveAttribute("href", "/challenges/ch-1");
    expect(within(practice).getByLabelText("Not done yet")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /fix a bug in the debugging lab/i })).toBeInTheDocument();
    expect(screen.getByText("1/3 done")).toBeInTheDocument();
  });

  it("shows level, streak, daily minutes and counters", async () => {
    renderDashboard();
    expect(await screen.findByText("Curious Beginner")).toBeInTheDocument();
    expect(screen.getByText("90 XP to Code Explorer")).toBeInTheDocument();
    expect(screen.getByText("15 / 60 min")).toBeInTheDocument();
    expect(screen.getByText("67%")).toBeInTheDocument();
    expect(screen.getByText("Lessons completed")).toBeInTheDocument();
  });
});
