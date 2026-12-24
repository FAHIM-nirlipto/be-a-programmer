import { expect, test, type Page } from "@playwright/test";

/**
 * Reading tools in a real browser: highlight, click-to-read, next lesson, focus mode, text size.
 * The API and the speech engine are faked (test machines have different voices), so no backend is needed.
 */

const filler = Array.from({ length: 12 }, (_, i) => `Paragraph ${i + 1} explains one more thing about boxes. It has two sentences.`).join("\n\n");

const lesson = (id: string, title: string, nextId: string | null) => ({
  id, title, trackId: "java", trackTitle: "Java", moduleId: "m", moduleTitle: "Basics", order: 1, difficulty: "beginner", minutes: 10,
  language: "java", objectives: ["Explain what a variable is."], prerequisites: [], lang: "en", translated: true, availableLanguages: ["en"],
  body: `## Why it matters\n\nA **variable** is a named box. It holds a value.\n\n\`\`\`java norun\nint age = 25;\n\`\`\`\n\n| Type | Holds |\n|---|---|\n| \`int\` | whole numbers |\n\n${filler}`,
  quiz: [], exercise: null, challenges: [], projects: [], previous: null,
  next: nextId ? { id: nextId, title: "Next one", moduleId: "m", minutes: 5 } : null,
  progress: { status: "STARTED", quizBestScore: 0, quizAttempts: 0, exercisePassed: false }, passMark: 70,
});

async function open(page: Page) {
  await page.addInitScript(() => {
    const user = { id: 1, username: "reader", displayName: "Reader", email: "r@example.org", role: "LEARNER" };
    localStorage.setItem("bap.session", JSON.stringify({ token: "t", user, expiresAt: Date.now() + 3600_000 }));
    const said: string[] = [];
    let now: SpeechSynthesisUtterance | null = null;
    const voice = { name: "Test voice", lang: "en-US", localService: true, voiceURI: "test", default: true };
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: class { text: string; constructor(text: string) { this.text = text; } } });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => [voice],
        cancel: () => (now = null),
        speak: (u: SpeechSynthesisUtterance) => {
          said.push(u.text);
          now = u;
          setTimeout(() => {
            if (now !== u) return;
            u.onstart?.({} as SpeechSynthesisEvent);
            u.onboundary?.({ name: "word", charIndex: 0, charLength: 1 } as SpeechSynthesisEvent);
          }, 5);
        },
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    });
    Object.assign(window, { said, finishSentence: () => now?.onend?.({} as SpeechSynthesisEvent) });
  });
  const me = { user: { id: 1, username: "reader", displayName: "Reader", email: "r@example.org", role: "LEARNER" }, profile: { onboarded: true, experienceLevel: "SOME", language: "en", mentorMode: "BEGINNER_TEACHER", extraTracks: [] } };
  await page.route((url) => url.pathname.startsWith("/api/"), (route) => {
    const path = new URL(route.request().url()).pathname.slice(4);
    const json: Record<string, unknown> = { "/me": me, "/lessons/a": lesson("a", "Variables", "b"), "/lessons/b": lesson("b", "Types", null), "/bookmarks": [], "/run/runtimes": { mode: "local", limits: {}, runtimes: {} } };
    return path in json ? route.fulfill({ json: json[path] }) : route.fulfill({ status: 404, json: { error: { code: "NOT_FOUND", message: "nope" } } });
  });
  await page.goto("/learn/a");
  await expect(page.getByRole("heading", { level: 1, name: "Variables" })).toBeVisible({ timeout: 60_000 });
}

const said = (page: Page) => page.evaluate(() => (window as unknown as { said: string[] }).said);
const lastSaid = async (page: Page) => (await said(page)).at(-1);
const highlighted = (page: Page, name: string) => page.evaluate((n) => [...((CSS.highlights as unknown as Map<string, Set<Range>>).get(n) ?? [])].map(String).join(), name);
const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);

test("reads a lesson aloud, follows clicks and continues with the next lesson", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  await page.getByRole("button", { name: "Listen", exact: true }).click();
  await expect(page.getByTestId("reader-bar")).toBeVisible();
  await expect.poll(() => lastSaid(page)).toBe("Variables");

  await page.getByText("It holds a value.").click({ position: { x: 250, y: 12 } });
  await expect.poll(() => lastSaid(page)).toBe("It holds a value.");
  expect(await highlighted(page, "reader-sentence")).toBe("It holds a value.");
  await expect.poll(() => highlighted(page, "reader-word")).toBe("I");

  await page.evaluate(() => (window as unknown as { finishSentence: () => void }).finishSentence());
  await expect.poll(() => lastSaid(page)).toContain("code example");
  await expect(page.locator('[data-code="java"]')).toHaveAttribute("data-reading", "block");

  await page.getByRole("button", { name: "Player options" }).click();
  await page.getByRole("switch", { name: "Continue with the next lesson" }).click();
  await noOverflow(page);
  await page.getByRole("slider", { name: "Reading progress" }).press("End");
  await expect.poll(() => lastSaid(page)).toBe("It has two sentences.");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  await page.evaluate(() => (window as unknown as { finishSentence: () => void }).finishSentence());
  await expect(page).toHaveURL(/\/learn\/b$/);
  await expect.poll(() => lastSaid(page)).toBe("Types");
  await expect(page.getByTestId("reader-bar")).toBeVisible();
  expect(errors).toEqual([]);
});

test("text size and focus mode change the lesson view", async ({ page }) => {
  await open(page);
  const size = () => page.getByText("It holds a value.").evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  const before = await size();
  await page.getByRole("button", { name: "Reading view" }).click();
  await page.getByRole("radio", { name: "XL" }).click();
  expect(await size()).toBeGreaterThan(before * 1.25);
  await page.getByRole("switch", { name: "Focus mode" }).click();
  await expect(page.locator("header").first()).toBeHidden();
  await noOverflow(page);
  await page.keyboard.press("Escape");
  await expect(page.locator("header").first()).toBeVisible();
});
