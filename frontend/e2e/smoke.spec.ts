import { expect, test } from "@playwright/test";

/** Every main page renders for a signed-in, onboarded learner, without errors or horizontal scrolling. */

const API = process.env.E2E_API_URL ?? "http://localhost:8095";

const PAGES = ["/dashboard", "/roadmaps", "/roadmaps/java", "/roadmaps/ai-agent-dev", "/roadmaps/blockchain", "/labs", "/labs?lab=chain", "/labs?lab=plan", "/labs?lab=priority", "/labs?lab=git", "/labs?lab=cpu", "/labs?lab=subnet", "/labs?lab=circuit", "/exams", "/roadmaps/project-management", "/roadmaps/computer-fundamentals", "/roadmaps/networking", "/roadmaps/electronics", "/learn/net-ipv4-subnetting", "/learn/elec-logic-gates", "/learn/agent-loop", "/learn/java-variables",
  "/learn", "/challenges", "/debug-lab", "/playground",
  "/projects", "/mentor", "/interview", "/library", "/planner", "/portfolio", "/settings"];

test("main pages render without errors at this viewport", async ({ page, request }) => {
  const name = "smoke" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  const reg = await request.post(`${API}/api/auth/register`, {
    data: { username: name, email: `${name}@example.org`, password: "password123" },
  });
  const session = await reg.json();
  await request.put(`${API}/api/me/profile`, {
    headers: { Authorization: `Bearer ${session.accessToken}` },
    data: { careerTrack: "python", experienceLevel: "SOME", onboarded: true },
  });
  await page.addInitScript((s) => {
    localStorage.setItem("bap.session", JSON.stringify({ token: s.accessToken, user: s.user, expiresAt: Date.now() + 3600_000 }));
  }, session);

  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.locator("main h1").first()).toBeVisible({ timeout: 60_000 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path} scrolls horizontally`).toBeLessThanOrEqual(1);
  }
  expect(errors).toEqual([]);
});
