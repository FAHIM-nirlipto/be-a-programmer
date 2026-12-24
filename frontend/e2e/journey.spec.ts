import { expect, test, type Page } from "@playwright/test";

/**
 * The product promise, in a real browser against the real backend and real code execution:
 * a new learner registers, onboards as a Java developer, opens a lesson, RUNS Java code, passes the quiz,
 * solves the exercise, earns an achievement, solves a challenge with hidden tests, and is offered the next lesson.
 */

const EXERCISE_SOLUTION = `public class Main {
public static void main(String[] args) {
double price = 45.5;
int quantity = 3;
System.out.println(price * quantity);
}
}`;

const CHALLENGE_SOLUTION = `import java.util.Scanner;
public class Main {
public static void main(String[] args) {
double c = new Scanner(System.in).nextDouble();
System.out.println(String.format("%.1f", c * 9.0 / 5 + 32));
}
}`;

/** Replace the content of the (n-th) Monaco editor without auto-indent/auto-close interfering. */
async function setEditor(page: Page, code: string, nth = 0) {
  const editor = page.locator(".monaco-editor").nth(nth);
  await editor.click();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("Delete");
  // Paste instead of typing: typing triggers Monaco's auto-closing brackets and auto-indent.
  await page.evaluate((c) => navigator.clipboard.writeText(c), code);
  await page.keyboard.press("ControlOrMeta+V");
}

test("a new learner goes from registration to a solved Java challenge", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const name = "e2e" + Date.now().toString(36);

  // 1. register
  await page.goto("/register");
  await page.getByLabel("Username", { exact: true }).fill(name);
  await page.getByLabel("Email").fill(`${name}@example.org`);
  await page.getByLabel("Password").fill("password123");
  await page.locator('button[type="submit"]').click();

  // 2. onboarding: "What kind of developer do you want to become?" → Java Developer
  await page.getByRole("radio", { name: /i can write small programs/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await expect(page.getByText("What kind of developer do you want to become?")).toBeVisible();
  await page.getByRole("radio", { name: /java developer/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByRole("button", { name: /skip|next/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByRole("button", { name: /build my plan/i }).click();
  await expect(page.getByText("We will start from zero and guide you step by step.")).toBeVisible();
  await page.getByRole("button", { name: /start my first lesson/i }).click();
  await expect(page).toHaveURL(/\/learn\/java-/);

  // 3. the roadmap knows the learner chose Java
  await page.goto("/dashboard");
  await expect(page.getByText(/Java Developer/).first()).toBeVisible();

  // 4. open "Variables and Data Types" and RUN the lesson's Java example for real
  await page.goto("/learn/java-variables");
  await expect(page.getByRole("heading", { level: 1, name: "Variables and Data Types" })).toBeVisible();
  const example = page.locator("div.group", { hasText: "Each person gets" }).first();
  await example.getByRole("button", { name: "Run" }).click();
  await expect(example.getByTestId("run-output")).toContainText("Each person gets 3 apples", { timeout: 90_000 });
  await expect(example.getByTestId("run-output")).toContainText("Verified execution");

  // 5. the quiz is graded on the server
  await page.getByLabel("double", { exact: true }).check();
  await page.getByLabel(/Type the exact output/).first().fill("3");
  await page.getByLabel("boolean ready = \"true\";").check();
  await page.getByLabel(/Declaring creates the named box/).check();
  await page.getByLabel(/Type the exact output/).nth(1).fill("7 7.9");
  await page.getByLabel("long", { exact: true }).check();
  await page.getByRole("button", { name: /Submit answers/ }).click();
  await expect(page.getByTestId("quiz-summary")).toContainText("100");

  // 6. solve the exercise (real compile + run) → lesson completed + first achievements
  await setEditor(page, EXERCISE_SOLUTION, 0);
  await page.getByRole("button", { name: /Check my answer/ }).click();
  await expect(page.getByTestId("test-report")).toBeVisible({ timeout: 90_000 });
  await expect(page.getByText(/Achievement unlocked/).first()).toBeVisible({ timeout: 90_000 });
  await expect(page.getByRole("link", { name: /Operators/ }).first()).toBeVisible(); // next lesson is offered

  // 7. a challenge with hidden tests
  await page.goto("/challenges/java-variables-ch-temperature-converter");
  await expect(page.getByText(/hidden/i).first()).toBeVisible();
  await setEditor(page, CHALLENGE_SOLUTION, 0);
  await page.getByRole("button", { name: /^Submit/ }).click();
  await expect(page.getByTestId("test-report")).toContainText(/4 of 4|All tests passed/i, { timeout: 90_000 });
  await expect(page.getByTestId("test-report")).not.toContainText("212.0"); // hidden expected output never shown

  // 8. progress is visible and honest
  await page.goto("/portfolio");
  await expect(page.getByText(/not accredited/i).first()).toBeVisible();
  await expect(page.getByText("First Program").first()).toBeVisible();
});
