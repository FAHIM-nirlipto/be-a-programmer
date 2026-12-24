---
title: "Playwright: Page Object Model দিয়ে নির্ভরযোগ্য UI অটোমেশন"
objectives:
  - TypeScript সহ Playwright Test সেট আপ করা এবং headless, headed ও UI mode এ টেস্ট চালানো।
  - ব্যবহারকারী-কেন্দ্রিক locator (getByRole, getByLabel, getByText, getByTestId) দিয়ে এলিমেন্ট খোঁজা।
  - নির্দিষ্ট সময়ের sleep এর বদলে web-first assertion ও auto-waiting ব্যবহার করা।
  - Page Object Model, fixture ও API-ভিত্তিক setup দিয়ে একটি suite সাজানো।
quiz:
  - question: একটি "Save" বাটনের জন্য কোন locator সবচেয়ে টেকসই?
    options:
      - "page.locator('#root > div:nth-child(3) > button.btn-primary')"
      - "page.getByRole('button', { name: 'Save' })"
      - "page.locator('//div[3]/button[1]')"
      - "page.locator('.css-1x2y3z')"
    explanation: role ও accessible name দিয়েই ব্যবহারকারী (এবং screen reader) বাটনটি খুঁজে পান; layout বা styling বদলালেও এটি টিকে থাকে।
  - question: একটি টেবিল লোড হওয়ার জন্য অপেক্ষা করতে `await page.waitForTimeout(3000)` কেন খারাপ উপায়?
    options:
      - "এটি বৈধ Playwright কোড নয়"
      - "টেবিল দ্রুত এলে এটি অযথা ধীর, আর 3 s এর বেশি লাগলে তবুও ব্যর্থ হয় - flaky টেস্টের আসল কারণ"
      - "এটি অনেক বেশি মেমরি খায়"
      - "Playwright এটিকে উপেক্ষা করে"
    explanation: "এমন web-first assertion ব্যবহার করুন যা শর্ত পূরণ না হওয়া পর্যন্ত আবার চেষ্টা করে, যেমন await expect(rows).toHaveCount(20)।"
  - question: page object আসলে একটি ক্লাস মাত্র। এই সাধারণ JavaScript কী প্রিন্ট করে?
    explanation: page object ধাপগুলোকে একটি অর্থপূর্ণ মেথডের আড়ালে রাখে; টেস্টগুলো selector বারবার না লিখে login() কল করে।
  - question: '"একজন শিক্ষার্থীর তথ্য সম্পাদনা" করার UI টেস্টে আগে থেকে একজন শিক্ষার্থী থাকা দরকার। তাকে তৈরি করার সবচেয়ে ভালো উপায় কোনটি?'
    options:
      - "প্রতিটি টেস্টে 'Add student' ফর্ম ক্লিক করে পূরণ করা"
      - "fixture এ API (বা seed) দিয়ে তৈরি করা, তারপর UI তে শুধু সম্পাদনার ধাপটি টেস্ট করা"
      - "ডেটাবেসে আগে থেকেই একজন আছে বলে ধরে নেওয়া"
      - "আগের টেস্টে তৈরি করা শিক্ষার্থীকে ব্যবহার করা"
    explanation: API দিয়ে setup দ্রুত ও নির্ভরযোগ্য; প্রতিটি UI টেস্টের উচিত নিজের ডেটা নিয়ে শুধু নিজের বিষয়টুকু যাচাই করা।
  - question: এটি এমন একটি টেস্টের মডেল যে click এ await দিতে ভুলে গেছে। এটি কী প্রিন্ট করে?
    explanation: await না থাকলে action শেষ হওয়ার আগেই পরের লাইন চলে, তাই assertion সময়ের আগে চলে যেতে পারে। প্রতিটি Playwright action ও web-first assertion এর আগে await দিন।
  - question: "getByRole('button', { name: 'Edit' }).click() strict mode violation দিয়ে ব্যর্থ হলো, কারণ এটি 20টি বাটনের সাথে মেলে। সবচেয়ে ভালো সমাধান কোনটি?"
    options:
      - "locator এর শেষে সবসময় .first() যোগ করা"
      - "locator সংকীর্ণ করা: আগে কাঙ্ক্ষিত শিক্ষার্থীর সারিটি ধরুন, তারপর তার ভেতরের Edit বাটন"
      - "ক্লিকের আগে waitForTimeout(3000) যোগ করা"
      - "এর বদলে absolute XPath লেখা"
    explanation: সারিতে সীমাবদ্ধ করলে স্পষ্ট হয় আপনি কোন বাটনটি চান। first() ত্রুটিটি চুপ করিয়ে দেয়, কিন্তু ভুল শিক্ষার্থীকে সম্পাদনা করে ফেলতে পারে।
exercise:
  prompt: >
    একটি নকল page object API এর জন্য `SearchPage` page object টি সম্পূর্ণ করুন। `search(term)` কে সার্চ বক্স পূরণ করে
    Enter চাপতে হবে; `resultCount()` কে ফলাফলের সারির সংখ্যা ফেরত দিতে হবে। প্রোগ্রামটি action গুলো এবং সংখ্যাটি প্রিন্ট
    করে।
  hint: "await this.page.fill('Search', term); await this.page.press('Search', 'Enter'); return this.page.count('result-row');"
---

## কেন এটা গুরুত্বপূর্ণ

UI টেস্টই একমাত্র অটোমেটেড টেস্ট যা অ্যাপ্লিকেশনকে ব্যবহারকারীর চোখে দেখে: আসল ব্রাউজার, আসল ক্লিক, আসল rendering। আবার
ধীর ও **flaky** হওয়ার জন্যও এদের দুর্নাম আছে - কোড না বদলেও কখনো পাস, কখনো ফেল - ফলে টিম এদের উপর ভরসা হারায়।
**Playwright** (Microsoft এর তৈরি) বানানোই হয়েছে এই সমস্যা মেটাতে: এটি নিজে থেকে অপেক্ষা করে, Chromium, Firefox ও WebKit
চালায়, প্রতিটি টেস্টকে একটি নতুন browser context এ আলাদা রাখে, এবং পরে আবার চালিয়ে দেখার মতো trace রেকর্ড করে।
**Page Object Model** এর সাথে মিলে এটি দিয়ে এমন UI suite বানানো যায় যা product বড় হলেও রক্ষণাবেক্ষণযোগ্য থাকে। QA চাকরির
বিজ্ঞাপনে সবচেয়ে বেশি চাওয়া অটোমেশন দক্ষতাগুলোর একটি এখন Playwright।

## সহজ ব্যাখ্যা

ইনস্টল করে একটি প্রজেক্ট তৈরি করুন (Node 20+):

```bash norun
npm init playwright@latest        # choose TypeScript, tests folder, GitHub Actions workflow
npx playwright test               # run all tests headless on the configured browsers
npx playwright test --ui          # interactive UI mode with time-travel debugging
npx playwright codegen localhost:5173   # record actions to discover good locators
npx playwright show-report        # open the HTML report
```

মূল ধারণাগুলো:

* **Locator** এলিমেন্ট খোঁজে। ব্যবহারকারী যা দেখেন তাকে অগ্রাধিকার দিন: `getByRole('button', { name: 'Save' })`,
  `getByLabel('Email')`, `getByText('Welcome')`, `getByPlaceholder(...)`, আর দৃশ্যমান কিছুই অনন্য না হলে
  `getByTestId('student-row')`। layout এর সাথে বাঁধা লম্বা CSS/XPath চেইন এড়িয়ে চলুন।
* **Auto-waiting**: `click()` ও `fill()` এর মতো action এলিমেন্টটি যুক্ত, দৃশ্যমান, স্থির ও enabled না হওয়া পর্যন্ত অপেক্ষা করে।
* **Web-first assertion** পাস না করা বা timeout না হওয়া পর্যন্ত আবার চেষ্টা করে: `await expect(locator).toBeVisible()`,
  `toHaveText`, `toHaveCount`, `toHaveURL`। নির্দিষ্ট সময়ের sleep কখনো যোগ করবেন না।
* **Isolation**: প্রতিটি টেস্ট একটি নতুন browser context পায় (নতুন cookie ও storage), তাই এক টেস্টের অবস্থা অন্যটিতে যায় না।
* **Fixture** টেস্টকে তৈরি অবস্থায় অবজেক্ট দেয় (`page`, API কলের জন্য `request`, এবং আপনার নিজের fixture, যেমন login করা
  পেজ বা page object)।

**Page Object Model (POM)** একটি পেজের সাথে *কীভাবে* কাজ করতে হয় সেই জ্ঞান একটি ক্লাসে রাখে। ফলে টেস্টগুলো user story এর
মতো পড়া যায় এবং কোনো selector বদলালে এক জায়গায় ঠিক করলেই হয়:

```text
 tests/students.spec.ts   ->  "admin edits a student's grade"      (কী করব - scenario ও assertion)
          |
 pages/StudentsPage.ts    ->  search(), openStudent(), editGrade()  (কীভাবে করব - locator ও action)
          |
 Playwright page          ->  ব্রাউজার
```

## বাস্তব জীবনের উপমা

page object হলো TV র রিমোটের মতো। কোন infrared সংকেত যাচ্ছে তা না জেনেই আপনি "Volume up" চাপেন। TV নির্মাতা সংকেত বদলালে
শুধু রিমোটটি হালনাগাদ হয় - আপনি একই বাটন চাপতে থাকেন। টেস্ট চাপে `loginPage.login("admin", ...)`; login ফর্ম বদলালে শুধু
`LoginPage` বদলায়, login করা পঞ্চাশটি টেস্ট নয়।

## কোড উদাহরণ

student portal এর জন্য একটি page object ও টেস্ট (TypeScript, Playwright Test - `npx playwright test` দিয়ে চালান):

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

## ধাপে ধাপে বিশ্লেষণ

1. `StudentsPage` role, label ও test id ব্যবহার করে locator গুলো একবারই ঘোষণা করে - কোনো ভঙ্গুর CSS path নেই।
2. `goto()` পেজে যায় এবং পেজ যে তৈরি তা *assert* করে, তাই পরের ধাপগুলো জানা অবস্থা থেকে শুরু হয়।
3. `row(name)` টেক্সট দিয়ে filter করা একটি locator ফেরত দেয়; `editGrade` এর মতো মেথড কয়েকটি ছোট ধাপকে একটি অর্থপূর্ণ কাজে
   জোড়া দেয়।
4. টেস্টে `storageState` একটি setup project এ একবার সেভ করা login আবার ব্যবহার করে - প্রতি টেস্টে UI দিয়ে login করলে তা ধীর
   হতো এবং login পঞ্চাশবার টেস্ট হতো।
5. টেস্ট ডেটা তৈরি হয় `request` fixture দিয়ে (একই base URL ব্যবহার করা একটি API client) - এটি **Arrange** ধাপ।
6. শুধু সম্পাদনার ধাপটি UI ব্যবহার করে - এটি **Act** ধাপ।
7. `expect(...).toContainText("8")` টেবিল নতুন করে render না হওয়া পর্যন্ত চেষ্টা চালিয়ে যায়, কোনো sleep ছাড়াই - এটি
   **Assert** ধাপ।
8. টেস্ট নিজের ডেটা মুছে ফেলে, তাই এটি অন্যদের সাথে parallel এ চলতে পারে এবং বারবার চালানো যায়।

## আরেকটি উদাহরণ

একটি শিক্ষার্থীর টেবিল দুই দফায় লোড হয়: প্রথমে 8টি সারি, তারপর পুরো 20টি। এই সাধারণ JavaScript প্রোগ্রাম মডেল করে দেখায়
কেন একবারের পরীক্ষা ব্যর্থ হয়, কেন বারবার চেষ্টা করা assertion পাস করে, এবং কেন আপনাকে **চূড়ান্ত** অবস্থার জন্য অপেক্ষা
করতে হবে। এতে নকল ঘড়ি ব্যবহার করা হয়েছে, তাই এটি মুহূর্তেই শেষ হয়।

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

এখানে নতুন যা আছে:

* একবারের পরীক্ষাটি টেবিল মাত্র একবার পড়ে, 0 ms এ, এবং প্রিন্ট করে `one-time check: failed, got 0`।
* retry করা সংস্করণটি প্রিন্ট করে `retrying 20: passed at 700 ms` - ঠিক যতটুকু দরকার ততটুকুই অপেক্ষা করেছে।
* ভুল প্রত্যাশা timeout এর পরও ব্যর্থ হয়: `retrying 25: failed: expected 25, got 20 after 1000 ms`।
* শেষ লাইনটি `rows visible at 500 ms: 8`। যে টেস্ট শুধু "কিছু সারি" আসার অপেক্ষা করে, সে অর্ধেক টেবিল নিয়েই এখানে এগিয়ে যেত।
  তাই সঠিক সংখ্যাটি অথবা সবশেষে যা আসে সেটি assert করুন।

## সাধারণ ভুলগুলো

* **নির্দিষ্ট সময়ের sleep** (`waitForTimeout`) - ধীর ও flaky suite এর এক নম্বর কারণ।
* **layout বা স্বয়ংক্রিয় class name এর উপর নির্ভরশীল ভঙ্গুর selector।** ডেভেলপারদের কাছে accessible name বা `data-testid`
  চান।
* **page object এর ভেতরে এমন assertion যা উদ্দেশ্য আড়াল করে** - গুরুত্বপূর্ণ যাচাইগুলো টেস্টে রাখুন; page object শুধু পেজ
  তৈরি কি না তা assert করতে পারে।
* **একে অন্যের উপর বা shared account ও ডেটার উপর নির্ভরশীল টেস্ট।** আলাদা context এবং প্রতি টেস্টের নিজস্ব ডেটা ব্যবহার করুন।
* **সবকিছু UI দিয়ে করা।** যেখানে সম্ভব API দিয়ে setup ও verify করুন; যা টেস্ট করছেন শুধু সেটুকুর ধাপ UI তে রাখুন।
* **trace উপেক্ষা করা।** `trace: 'on-first-retry'` চালু করুন এবং retry দিয়ে flaky টেস্ট "ঠিক করার" আগে trace পড়ুন।

## নিজে চেষ্টা করুন

সহজ থেকে কঠিন, তিনটি ছোট অনুশীলন।

1. **ব্যবহারকারী-কেন্দ্রিক locator।** "Email" label ওয়ালা একটি input এবং "Log in" নামের একটি বাটনের জন্য locator লিখুন।
   *প্রত্যাশিত:* `page.getByLabel('Email')` এবং `page.getByRole('button', { name: 'Log in' })`।
2. **অতিরিক্ত ধীর টেবিল।** উপরের আরেকটি উদাহরণে দ্বিতীয় দফাটি `700` এর বদলে `6000` ms এ আসুক। *প্রত্যাশিত:*
   `retrying 20: failed: expected 20, got 8 after 5000 ms`।
3. **Empty state।** কাগজে এমন একটি Playwright টেস্ট লিখুন যা `zzz` সার্চ করে যাচাই করে যে কিছু পাওয়া যায়নি।
   *প্রত্যাশিত:* এটি দৃশ্যমান "no results" বার্তা এবং সারিতে `toHaveCount(0)` assert করে, কোনো `waitForTimeout` ছাড়া।

পেজ কিছু লোড করার আগেও সংখ্যাটি শূন্যই থাকে, তাই বার্তাটি যাচাই করা জরুরি।

## ছোট অ্যাসাইনমেন্ট

student portal (বা যেকোনো public demo app) এর জন্য একটি Playwright প্রজেক্ট তৈরি করুন। login ও list পেজের page object লিখুন,
একটি `setup` project যা একবার login করে `storageState` সেভ করে, এবং তিনটি টেস্ট: সফল login, ফলাফলহীন সার্চ (empty state),
এবং API দিয়ে তৈরি ডেটা নিয়ে একটি সম্পাদনার flow। এগুলো Chromium ও Firefox এ চালান, তারপর `--repeat-each=10` দিয়ে চালিয়ে
প্রমাণ করুন যে এরা flaky নয়।

## সারসংক্ষেপ

* Playwright Test auto-waiting ও trace সহ দ্রুত, আলাদা আলাদা, cross-browser UI টেস্ট চালায়।
* CSS/XPath path এর চেয়ে ব্যবহারকারী-কেন্দ্রিক locator (`getByRole`, `getByLabel`, `getByTestId`) কে অগ্রাধিকার দিন।
* web-first assertion ব্যবহার করুন; নির্দিষ্ট সময়ের sleep কখনো নয়।
* Page Object Model locator ও action এক জায়গায় রাখে এবং টেস্টকে scenario র মতো পড়ার যোগ্য করে।
* API দিয়ে arrange করুন, UI তে act করুন, retry করা expectation দিয়ে assert করুন, এবং শেষে পরিষ্কার করুন।
