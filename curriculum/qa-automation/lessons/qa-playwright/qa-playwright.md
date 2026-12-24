---
id: qa-playwright
title: "Playwright: Reliable UI Automation with the Page Object Model"
module: qa-playwright
order: 1
difficulty: intermediate
minutes: 55
language: javascript
prerequisites: [qa-api-testing]
objectives:
  - Set up Playwright Test with TypeScript and run tests headless, headed and in UI mode.
  - Locate elements with user-facing locators (getByRole, getByLabel, getByText, getByTestId).
  - Use web-first assertions and auto-waiting instead of fixed sleeps.
  - Structure a suite with the Page Object Model, fixtures and API-based setup.
challenges: [qa-playwright-ch-flaky-wait]
projects: [qa-ui-automation-framework, qa-e2e-framework]
quiz:
  - type: choice
    question: Which locator is the most robust for a "Save" button?
    options:
      - "page.locator('#root > div:nth-child(3) > button.btn-primary')"
      - "page.getByRole('button', { name: 'Save' })"
      - "page.locator('//div[3]/button[1]')"
      - "page.locator('.css-1x2y3z')"
    answer: 1
    explanation: Role + accessible name is how users (and screen readers) find the button; it survives layout and styling changes.
  - type: choice
    question: Why is `await page.waitForTimeout(3000)` a bad way to wait for a table to load?
    options:
      - "It is not valid Playwright code"
      - "It is slow when the table is fast and still fails when the table is slower than 3 s - the cause of flaky tests"
      - "It uses too much memory"
      - "Playwright ignores it"
    answer: 1
    explanation: "Use web-first assertions that retry until a condition holds, e.g. await expect(rows).toHaveCount(20)."
  - type: output
    question: A page object is just a class. What does this plain JavaScript print?
    code: |
      class LoginPage {
        constructor(log) { this.log = log; }
        async login(user, pass) { this.log.push(`fill ${user}`, "fill ****", "click Log in"); }
      }
      const log = [];
      new LoginPage(log).login("admin", "secret").then(() => console.log(log.join(" | ")));
    answer: "fill admin | fill **** | click Log in"
    explanation: The page object hides the steps behind one meaningful method; tests call login() instead of repeating selectors.
  - type: choice
    question: Your UI test for "edit a student" needs an existing student. What is the best way to create it?
    options:
      - "Click through the 'Add student' form in every test"
      - "Create it through the API (or a seed) in a fixture, then test only the edit flow in the UI"
      - "Hope one already exists in the database"
      - "Use the student created by the previous test"
    answer: 1
    explanation: API setup is fast and reliable; each UI test should exercise only the flow it is about, with its own data.
  - type: output
    question: This models a test that forgets to await a click. What does it print?
    code: |
      const steps = [];
      const click = async () => { await null; steps.push("clicked"); };
      async function run() {
        const pending = click();
        steps.push("asserted");
        await pending;
        console.log(steps.join(" -> "));
      }
      run();
    answer: "asserted -> clicked"
    explanation: Without await the next line runs before the action has finished, so the assertion can run too early. Put await in front of every Playwright action and web-first assertion.
  - type: choice
    question: "getByRole('button', { name: 'Edit' }).click() fails with a strict mode violation because it matches 20 buttons. What is the best fix?"
    options:
      - "Always add .first() to the locator"
      - "Narrow the locator: first pick the row of the student you want, then the Edit button inside it"
      - "Add waitForTimeout(3000) before the click"
      - "Replace it with an absolute XPath"
    answer: 1
    explanation: Scoping to the row says which button you mean. first() silences the error but may edit the wrong student.
exercise:
  prompt: >
    Complete the page object `SearchPage` for a fake page object API. `search(term)` must fill the search box and
    press Enter; `resultCount()` must return the number of result rows. The program prints the actions and the count.
  language: javascript
  starter: |
    // A tiny fake "page" that records actions, standing in for Playwright's Page.
    const fakePage = {
      actions: [],
      rows: ["Ayesha Khan", "Karim Khan"],
      async fill(label, value) { this.actions.push(`fill ${label}=${value}`); },
      async press(label, key) { this.actions.push(`press ${label} ${key}`); },
      async count(selector) { return selector === "result-row" ? this.rows.length : 0; },
    };

    class SearchPage {
      constructor(page) { this.page = page; }
      async search(term) {
        // TODO: fill "Search" with term, then press Enter in "Search"
      }
      async resultCount() {
        // TODO: count "result-row"
        return -1;
      }
    }

    (async () => {
      const search = new SearchPage(fakePage);
      await search.search("khan");
      console.log(fakePage.actions.join("\n"));
      console.log("results:", await search.resultCount());
    })();
  expectedOutput: |
    fill Search=khan
    press Search Enter
    results: 2
  hint: "await this.page.fill('Search', term); await this.page.press('Search', 'Enter'); return this.page.count('result-row');"
  solution: |
    const fakePage = {
      actions: [],
      rows: ["Ayesha Khan", "Karim Khan"],
      async fill(label, value) { this.actions.push(`fill ${label}=${value}`); },
      async press(label, key) { this.actions.push(`press ${label} ${key}`); },
      async count(selector) { return selector === "result-row" ? this.rows.length : 0; },
    };

    class SearchPage {
      constructor(page) { this.page = page; }
      async search(term) {
        await this.page.fill("Search", term);
        await this.page.press("Search", "Enter");
      }
      async resultCount() {
        return this.page.count("result-row");
      }
    }

    (async () => {
      const search = new SearchPage(fakePage);
      await search.search("khan");
      console.log(fakePage.actions.join("\n"));
      console.log("results:", await search.resultCount());
    })();
---

## Why it matters

UI tests are the only automated tests that see the application the way users do: real browser, real clicks, real
rendering. They are also notorious for being slow and **flaky** - passing and failing without code changes - which
makes teams stop trusting them. **Playwright** (by Microsoft) was designed to fix that: it waits automatically, runs
Chromium, Firefox and WebKit, isolates every test in a fresh browser context, and records traces you can replay. Combined
with the **Page Object Model**, it lets you build UI suites that stay maintainable as the product grows. Playwright is
now one of the most requested automation skills in QA job adverts.

## The simple explanation

Install and create a project (Node 20+):

```bash norun
npm init playwright@latest        # choose TypeScript, tests folder, GitHub Actions workflow
npx playwright test               # run all tests headless on the configured browsers
npx playwright test --ui          # interactive UI mode with time-travel debugging
npx playwright codegen localhost:5173   # record actions to discover good locators
npx playwright show-report        # open the HTML report
```

Core concepts:

* **Locators** find elements. Prefer what users see: `getByRole('button', { name: 'Save' })`, `getByLabel('Email')`,
  `getByText('Welcome')`, `getByPlaceholder(...)`, and `getByTestId('student-row')` when nothing visible is unique.
  Avoid long CSS/XPath chains tied to layout.
* **Auto-waiting**: actions such as `click()` and `fill()` wait until the element is attached, visible, stable and
  enabled.
* **Web-first assertions** retry until they pass or time out: `await expect(locator).toBeVisible()`,
  `toHaveText`, `toHaveCount`, `toHaveURL`. Never add fixed sleeps.
* **Isolation**: every test gets a new browser context (fresh cookies and storage), so tests do not leak state.
* **Fixtures** provide ready objects to tests (`page`, `request` for API calls, and your own fixtures like a logged-in
  page or a page object).

The **Page Object Model (POM)** puts the knowledge of *how* to interact with a page in one class, so tests read like
user stories and a changed selector is fixed in one place:

```text
 tests/students.spec.ts   ->  "admin edits a student's grade"      (WHAT - the scenario and assertions)
          |
 pages/StudentsPage.ts    ->  search(), openStudent(), editGrade()  (HOW - locators and actions)
          |
 Playwright page          ->  browser
```

## Real-world analogy

A page object is like a TV remote. You press "Volume up" without knowing which infrared signal it sends. If the TV
manufacturer changes the signal, only the remote is updated - you keep pressing the same button. Tests press
`loginPage.login("admin", ...)`; when the login form changes, only `LoginPage` changes, not the fifty tests that log in.

## Code example

A page object and tests for the student portal (TypeScript, Playwright Test - run with `npx playwright test`):

```typescript norun
// pages/StudentsPage.ts
import { expect, type Locator, type Page } from "@playwright/test";

export class StudentsPage {
  readonly search: Locator;
  readonly rows: Locator;

  constructor(private readonly page: Page) {
    this.search = page.getByRole("searchbox", { name: "Search students" });
    this.rows = page.getByTestId("student-row");
  }

  async goto() {
    await this.page.goto("/students");
    await expect(this.page.getByRole("heading", { name: "Students" })).toBeVisible();
  }

  async searchFor(term: string) {
    await this.search.fill(term);
    await this.search.press("Enter");
  }

  row(name: string): Locator {
    return this.rows.filter({ hasText: name });
  }

  async editGrade(name: string, grade: number) {
    await this.row(name).getByRole("button", { name: "Edit" }).click();
    await this.page.getByLabel("Grade").fill(String(grade));
    await this.page.getByRole("button", { name: "Save" }).click();
  }
}
```

```typescript norun
// tests/students.spec.ts
import { test, expect } from "@playwright/test";
import { StudentsPage } from "../pages/StudentsPage";

test.use({ storageState: "playwright/.auth/admin.json" });   // logged in once in a setup project

test("admin can change a student's grade", async ({ page, request }) => {
  // Arrange: create test data through the API - fast and independent of the UI
  const email = `pw-${Date.now()}@example.org`;
  const created = await request.post("/api/students", {
    data: { firstName: "Play", lastName: "Wright", email, dateOfBirth: "2011-02-02", grade: 7 },
  });
  expect(created.status()).toBe(201);
  const student = await created.json();

  // Act: only the flow under test goes through the UI
  const students = new StudentsPage(page);
  await students.goto();
  await students.searchFor("Wright");
  await students.editGrade("Play Wright", 8);

  // Assert: web-first assertions retry until true
  await expect(students.row("Play Wright")).toContainText("8");

  // Clean up
  await request.delete(`/api/students/${student.id}`);
});
```

## Step-by-step walkthrough

1. `StudentsPage` declares locators once, using roles, labels and a test id - no fragile CSS paths.
2. `goto()` navigates and *asserts* the page is ready, so later steps start from a known state.
3. `row(name)` returns a locator filtered by text; methods like `editGrade` combine several low-level steps into one
   meaningful action.
4. In the test, `storageState` reuses a login saved once by a setup project - logging in through the UI in every test
   would be slow and would test login fifty times.
5. Test data is created through the `request` fixture (an API client sharing the base URL) - the **Arrange** step.
6. Only the editing flow uses the UI - the **Act** step.
7. `expect(...).toContainText("8")` keeps retrying until the table re-renders, with no sleeps - the **Assert** step.
8. The test deletes its data, so it can run in parallel with others and be repeated.

## Another worked example

A student table loads in two pieces: first 8 rows, then all 20. This plain JavaScript program models why a one-time
check fails, why a retrying assertion passes, and why you must wait for the **final** state. It uses a fake clock, so
it finishes instantly.

```javascript
// A model of a web-first assertion: read again and again until it matches or time runs out.
let now = 0; // fake milliseconds
const rows = () => (now < 300 ? 0 : now < 700 ? 8 : 20); // the table loads in two pieces

function expectCount(read, expected, timeout = 5000, interval = 100) {
  for (now = 0; now <= timeout; now += interval) {
    if (read() === expected) return `passed at ${now} ms`;
  }
  return `failed: expected ${expected}, got ${read()} after ${timeout} ms`;
}

now = 0;
console.log("one-time check:", rows() === 20 ? "passed" : `failed, got ${rows()}`);
console.log("retrying 20:", expectCount(rows, 20));
console.log("retrying 25:", expectCount(rows, 25, 1000));
now = 500;
console.log("rows visible at 500 ms:", rows());
```

What is new here:

* The one-time check reads the table only once, at 0 ms, and prints `one-time check: failed, got 0`.
* The retrying version prints `retrying 20: passed at 700 ms` - it waited exactly as long as needed.
* A wrong expectation still fails after the timeout: `retrying 25: failed: expected 25, got 20 after 1000 ms`.
* The last line is `rows visible at 500 ms: 8`. A test that only waits for "some rows" would continue here with
  half a table, so assert the exact count or the last thing that appears.

## Common mistakes

* **Fixed sleeps** (`waitForTimeout`) - the number one cause of slow and flaky suites.
* **Brittle selectors** based on layout or generated class names. Ask developers for accessible names or `data-testid`.
* **Assertions inside page objects that hide intent** - keep the important checks in the test; page objects may assert
  readiness.
* **Tests that depend on each other** or on shared accounts and data. Use isolated contexts and per-test data.
* **Everything through the UI.** Set up and verify via API where possible; keep UI steps for what you are testing.
* **Ignoring traces.** Turn on `trace: 'on-first-retry'` and read the trace before "fixing" a flaky test with retries.

## Try it yourself

Three short drills, from easy to harder.

1. **User-facing locators.** Write locators for an input labelled "Email" and a button named "Log in". *Expected:*
   `page.getByLabel('Email')` and `page.getByRole('button', { name: 'Log in' })`.
2. **A table that is too slow.** In the worked example above, make the second piece arrive at `6000` ms instead of
   `700`. *Expected:* `retrying 20: failed: expected 20, got 8 after 5000 ms`.
3. **Empty state.** On paper, write a Playwright test that searches for `zzz` and checks that nothing is found.
   *Expected:* it asserts a visible "no results" message and `toHaveCount(0)` on the rows, with no `waitForTimeout`.

A count of zero is also true before the page has loaded anything, which is why the message matters.

## Mini assignment

Create a Playwright project against the student portal (or any public demo app). Write page objects for the login and
list pages, a `setup` project that logs in once and saves `storageState`, and three tests: successful login, search
with no results (empty state), and an edit flow with API-created data. Run them in Chromium and Firefox, then run with
`--repeat-each=10` to prove they are not flaky.

## Summary

* Playwright Test runs fast, isolated, cross-browser UI tests with auto-waiting and traces.
* Prefer user-facing locators (`getByRole`, `getByLabel`, `getByTestId`) over CSS/XPath paths.
* Use web-first assertions; never fixed sleeps.
* The Page Object Model keeps locators and actions in one place and makes tests read like scenarios.
* Arrange with the API, act in the UI, assert with retrying expectations, and clean up.
