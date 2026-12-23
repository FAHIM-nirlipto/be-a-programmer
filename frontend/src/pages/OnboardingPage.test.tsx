import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import OnboardingPage from "./OnboardingPage";
import { translate } from "@/lib/i18n";
import { useAuth } from "@/stores/auth";
import { usePrefs } from "@/stores/prefs";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const user = { id: 1, username: "learner", email: "l@example.org", displayName: "Demo Learner", role: "LEARNER" as const };
const profile = {
  onboarded: false,
  experienceLevel: "BEGINNER",
  careerTrack: "fundamentals",
  extraTracks: [],
  dailyMinutes: 60,
  studyDaysPerWeek: 5,
  targetMonths: 12,
  language: "en",
  hasLocalEnv: false,
  theme: "system",
  reminderTime: null,
  mentorMode: "BEGINNER_TEACHER",
};
const track = (id: string, title: string) => ({
  id,
  title,
  tagline: `${title} tagline`,
  icon: "code",
  color: "#3b82f6",
  description: "",
  prerequisites: [],
  languages: ["python"],
  estimatedHours: 200,
  moduleCount: 10,
  modulesWithContent: 8,
  lessonCount: 20,
  challengeCount: 30,
  projectCount: 2,
  coveragePercent: 80,
});

describe("OnboardingPage", () => {
  beforeEach(() => {
    useAuth.setState({ token: "tok", user });
    usePrefs.getState().setLang("en");
  });
  afterEach(() => {
    vi.restoreAllMocks();
    useAuth.setState({ token: null, user: null });
    usePrefs.getState().setLang("en");
  });

  it("walks through the steps, saves the profile with onboarded=true, shows the estimate and opens the first lesson", async () => {
    const calls: { url: string; method: string; body: unknown }[] = [];
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = String(input);
      const method = init?.method ?? "GET";
      calls.push({ url, method, body: init?.body ? JSON.parse(String(init.body)) : undefined });
      if (url.endsWith("/api/me") && method === "GET") return json({ user, profile });
      if (url.endsWith("/api/me/profile")) return json({ user, profile: { ...profile, onboarded: true } });
      if (url.endsWith("/api/tracks")) return json([track("fundamentals", "Programming Foundations"), track("python", "Python Developer"), track("django", "Django Developer")]);
      if (url.endsWith("/api/planner/plan"))
        return json({
          estimate: {
            trackId: "python",
            trackTitle: "Python Developer",
            remainingLessons: 20,
            remainingLessonMinutes: 600,
            projectHours: 40,
            totalHoursNeeded: 150,
            weeklyMinutes: 450,
            estimatedWeeks: 20,
            estimatedMonths: 4.6,
            targetMonths: 6,
            verdict: "REALISTIC",
            note: "Your target fits your study time.",
          },
          dailyTemplate: [],
          weakTopics: [],
          nextLessons: [],
          advice: [],
        });
      if (url.endsWith("/api/dashboard")) return json({ recommended: { id: "py-first-lesson" }, continueLesson: null });
      return json({}, 404);
    });

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <MemoryRouter initialEntries={["/onboarding"]}>
          <Routes>
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/learn/:id" element={<p>LESSON PAGE</p>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    const u = userEvent.setup();

    // 1. experience
    await u.click(await screen.findByRole("radio", { name: /i have never programmed/i }));
    await u.click(screen.getByRole("button", { name: /next/i }));
    // 2. career path - with honest coverage
    expect(await screen.findByText("What kind of developer do you want to become?")).toBeInTheDocument();
    expect(screen.getAllByText(/8 of 10 modules written/).length).toBeGreaterThan(0);
    await u.click(screen.getByRole("radio", { name: /python developer/i }));
    await u.click(screen.getByRole("button", { name: /next/i }));
    // 3. extra tracks
    await u.click(await screen.findByRole("checkbox", { name: /django developer/i }));
    await u.click(screen.getByRole("button", { name: /next/i }));
    // 4. time
    await u.click(await screen.findByRole("radio", { name: "90 min" }));
    await u.click(screen.getByRole("radio", { name: "6 days" }));
    await u.click(screen.getByRole("radio", { name: "6 months" }));
    await u.click(screen.getByRole("button", { name: /next/i }));
    // 5. language + local env
    await u.click(await screen.findByRole("radio", { name: /বাংলা/ }));
    await u.click(screen.getByRole("radio", { name: /yes/i }));
    await u.click(screen.getByRole("button", { name: /build my plan/i }));

    // The learner picked বাংলা, so from here on the interface is in Bangla
    // (English: "Excellent." / "We will start from zero and guide you step by step." / "Start my first lesson").
    expect(await screen.findByText(translate("bn", "account.onboarding.doneTitle"))).toBeInTheDocument();
    expect(screen.getByText(translate("bn", "account.onboarding.doneText"))).toBeInTheDocument();
    expect(await screen.findByText("4.6")).toBeInTheDocument();

    const put = calls.find((c) => c.method === "PUT" && c.url.endsWith("/api/me/profile"));
    expect(put?.body).toEqual({
      experienceLevel: "NONE",
      careerTrack: "python",
      extraTracks: ["django"],
      dailyMinutes: 90,
      studyDaysPerWeek: 6,
      targetMonths: 6,
      language: "bn",
      hasLocalEnv: true,
      onboarded: true,
    });
    expect(usePrefs.getState().lang).toBe("bn");

    await u.click(screen.getByRole("button", { name: new RegExp(translate("bn", "account.onboarding.startFirstLesson")) }));
    expect(await screen.findByText("LESSON PAGE")).toBeInTheDocument();
  }, 30_000);
});
