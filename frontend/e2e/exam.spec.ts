import { expect, test } from "@playwright/test";

const API = process.env.E2E_API_URL ?? "http://localhost:8095";

test("take a practical exam and see what to revise", async ({ page, request }, info) => {
  const name = "exam" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
  const session = await (await request.post(`${API}/api/auth/register`, { data: { username: name, email: `${name}@example.org`, password: "password123" } })).json();
  await request.put(`${API}/api/me/profile`, { headers: { Authorization: `Bearer ${session.accessToken}` }, data: { careerTrack: "python", experienceLevel: "SOME", onboarded: true } });
  await page.addInitScript((s) => {
    localStorage.setItem("bap.session", JSON.stringify({ token: s.accessToken, user: s.user, expiresAt: Date.now() + 3600_000 }));
  }, session);

  await page.goto("/exams");
  await page.getByRole("button", { name: /^Start exam/ }).first().click();
  await expect(page.getByTestId("exam-timer")).toBeVisible({ timeout: 60_000 });
  await page.locator("input[type=radio]").first().check();
  await expect(page.getByText("1 of 10 questions answered")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
  await page.screenshot({ path: info.outputPath("exam.png") });

  // the answers survive a reload
  await page.reload();
  await expect(page.getByText("1 of 10 questions answered")).toBeVisible({ timeout: 60_000 });

  await page.getByRole("button", { name: "Hand in" }).click();
  await page.getByRole("button", { name: "Yes, hand in" }).click();
  await expect(page.getByTestId("exam-result")).toContainText("Not passed yet", { timeout: 60_000 });
  await expect(page.getByText("Read these lessons again")).toBeVisible();
  await page.screenshot({ path: info.outputPath("result.png") });
});
