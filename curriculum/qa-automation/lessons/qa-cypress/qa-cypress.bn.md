---
title: "Cypress: ব্রাউজারের ভেতরে টেস্টিং, Retry-ability এবং Network Stub"
objectives:
  - Cypress কীভাবে ব্রাউজারের ভেতরে চলে এবং cy কমান্ড কেন await না করে queue করা হয় তা ব্যাখ্যা করা।
  - নির্দিষ্ট সময়ের wait এর বদলে query ও assertion এর স্বয়ংক্রিয় retry-ability র উপর নির্ভর করা।
  - data-cy attribute দিয়ে এলিমেন্ট বাছা এবং login এর লজিক custom command এ রাখা।
  - cy.intercept ও fixture দিয়ে network কল stub করা এবং সেগুলোর জন্য অপেক্ষা করা।
  - Cypress, Playwright ও Selenium তুলনা করে একটি নির্দিষ্ট টিমের জন্য উপযুক্তটি বেছে নেওয়া।
quiz:
  - question: Cypress এর command queue র এই ছোট্ট মডেলটি কাজ সাথে সাথে না করে queue তে জমা রাখে। এটি কী প্রিন্ট করে?
    explanation: cy.log শুধু queue তে একটি কমান্ড যোগ করে। সাধারণ push করা "B" সাথে সাথে ঘটে; queue র কমান্ডগুলো পরে ক্রমানুসারে চলে। আসল Cypress ও একই রকম আচরণ করে, তাই cy কমান্ডের সাথে সাধারণ synchronous কোড মেশালে অনেকে অবাক হন।
  - question: কোন assertion টি পাস না করা বা timeout (ডিফল্ট 4 s) শেষ না হওয়া পর্যন্ত retry হয়?
    options:
      - "cy.get('[data-cy=row]').then($rows => expect($rows).to.have.length(20))"
      - "cy.get('[data-cy=row]').should('have.length', 20)"
      - "const rows = Cypress.$('[data-cy=row]'); expect(rows).to.have.length(20)"
      - "কোনোটিই না - Cypress কখনো retry করে না"
    explanation: ".should() query ও assertion দুটোকেই পাস না করা পর্যন্ত একসাথে আবার চালায়। .then() callback সেই মুহূর্তে query যা ফেরত দিয়েছে তা নিয়ে একবারই চলে, আর Cypress.$ একটি সাধারণ synchronous jQuery কল।"
  - question: Cypress টিম cy.get('[data-cy=submit]') এর মতো selector ব্যবহারের পরামর্শ কেন দেয়?
    options:
      - "এগুলো টাইপ করতে কম সময় লাগে"
      - "এগুলো শুধু টেস্টের জন্যই থাকে, তাই CSS refactor, টেক্সট বদল বা layout বদলে ভাঙে না"
      - "Cypress id বা class ব্যবহার করতে পারে না"
      - "এগুলো পেজ দ্রুত লোড করায়"
    explanation: data-cy attribute জানিয়ে দেয় যে একটি টেস্ট এই এলিমেন্টের উপর নির্ভর করে, আর এটি styling (class) ও লেখার পরিবর্তন (text) থেকে আলাদা থাকে।
  - question: "একটি টেস্ট প্রথমে cy.intercept('GET', '/api/**', { statusCode: 500 }) এবং পরে cy.intercept('GET', '/api/students', { fixture: 'students.json' }) লিখল। GET /api/students কী পাবে?"
    options:
      - "500 error, কারণ প্রথমে মিলে যাওয়া intercept জেতে"
      - "students fixture, কারণ পুরনোর আগে নতুন intercept মিলিয়ে দেখা হয়"
      - "সার্ভারের আসল response"
      - "দুটো response ই"
    explanation: Cypress 7 থেকে request handler গুলো সংজ্ঞার উল্টো ক্রমে চলে, তাই পরের বেশি নির্দিষ্ট intercept টি আগের catch-all কে ছাপিয়ে যায়।
  - question: আপনার টিমকে এমন একটি flow টেস্ট করতে হবে যা ব্রাউজারের দ্বিতীয় ট্যাব খোলে, আবার আসল ডিভাইসে Safari ও অটোমেট করতে হবে। কোন কথাটি সবচেয়ে সঠিক?
    options:
      - "Cypress বাড়তি কিছু ছাড়াই দুটোই সামলায়"
      - "Cypress একাধিক ট্যাব সমর্থন করে না এবং এর WebKit সমর্থন experimental; এখানে Playwright বা Selenium বেশি মানানসই"
      - "শুধু Cypress ই Safari টেস্ট করতে পারে"
      - "কোনো টুলই একাধিক ট্যাব টেস্ট করতে পারে না"
    explanation: Cypress ব্রাউজারের ভেতর থেকে একটি ট্যাব নিয়ন্ত্রণ করে। Playwright একাধিক page ও WebKit সামলায়; Selenium safaridriver ও device cloud এর মাধ্যমে আসল Safari চালায়।
  - question: এটি এমন একটি মানের মডেল যা শুধু queue করা callback এর ভেতরে সেট হয়। এটি কী প্রিন্ট করে?
    explanation: প্রথম log চলার সময় callback টি শুধু queue তে আছে। Cypress এও মানটি then() এর ভেতরে বা alias দিয়ে ব্যবহার করুন, টেস্টের পরের লাইনে নয়।
  - question: login কে cy.session এ সরানোর পর পরের টেস্টটি ফাঁকা পেজে শুরু হলো এবং শিক্ষার্থীর তালিকা খুঁজে পেল না। কেন?
    options:
      - "cy.session নষ্ট, এটি সরিয়ে ফেলা উচিত"
      - "cy.session cookie ও storage ফিরিয়ে আনে কিন্তু কোনো পেজ খোলে না, তাই টেস্টকে cy.visit কল করতে হবে"
      - "session এর পরে টেস্টে cy.wait(3000) দরকার"
      - "একটি fixture ফাইল হারিয়ে গেছে"
    explanation: session হলো ব্রাউজারের অবস্থা, কোনো পেজ নয়। এটি ফিরিয়ে আনার পর যে পেজ টেস্ট করবেন সেটিতে visit করুন।
exercise:
  prompt: >
    Cypress এর custom command `Cypress.Commands.add` দিয়ে নিবন্ধন করা হয় এবং built-in কমান্ডের মতোই কল করা হয়। এই মডেলে
    `cy.get`, `cy.type` ও `cy.click` শুধু একটি queue তে entry যোগ করে। `dataCy(name)` এমনভাবে লিখুন যেন এটি
    `[data-cy="<name>"]` selector ফেরত দেয়, তারপর একটি `login(email, password)` কমান্ড নিবন্ধন করুন যা email field টি
    নেয়, email টাইপ করে, password field টি নেয়, password টাইপ করে, submit বাটন নেয় এবং ক্লিক করে।
  hint: "dataCy একটি template literal হতে পারে: `[data-cy=\"${name}\"]`। login কমান্ডের ভেতরে কলগুলো chain করুন: cy.get(dataCy(\"email\")).type(email); এভাবে বাকিগুলো।"
---

## কেন এটা গুরুত্বপূর্ণ

Cypress ফ্রন্ট-এন্ড ডেভেলপারদের জন্য end-to-end টেস্টিংকে আনন্দদায়ক করেছে: একটি `npm install`, একটি interactive runner যা
প্রতিটি কমান্ড অ্যাপের live preview এর পাশে দেখায়, time-travel snapshot এবং পড়ার মতো error message। অনেক JavaScript product
টিম (React, Vue, Angular) ঠিক এই কারণেই এটি বেছে নিয়েছে, তাই QA ও "SDET" চাকরির বিজ্ঞাপনের বড় একটি অংশে এর নাম থাকে। এসব
টিমে কাজ করতে হলে আপনাকে বুঝতে হবে Cypress কোথায় Selenium ও Playwright থেকে আলাদা - সবচেয়ে বড় কথা এর **command queue** ও
**retry-ability** - কারণ "Cypress flaky" অভিযোগের বেশিরভাগই আসে এই দুটি ধারণাকে কাজে না লাগিয়ে উল্টো এদের সাথে লড়াই করা
থেকে।

## সহজ ব্যাখ্যা

Selenium ও Playwright ব্রাউজারকে **বাইরে** থেকে চালায় (আপনার টেস্ট প্রসেস একটি protocol দিয়ে কমান্ড পাঠায়)। Cypress আপনার
টেস্ট কোড চালায় ব্রাউজারের **ভেতরে**, অ্যাপ্লিকেশনের সাথে একই run loop এ, আর পাশে থাকে একটি Node.js প্রসেস সেই কাজগুলোর
জন্য যা ব্রাউজার পারে না (ফাইল, `cy.task` দিয়ে ডেটাবেস seed করা)।

```text
 Node প্রসেস (cypress run)            ব্রাউজার
 - config, plugins, cy.task  <--->   [ spec iframe: আপনার টেস্ট ]  ->  [ app iframe: আপনার সাইট ]
 - সব network traffic এর proxy        same origin, সরাসরি DOM access, প্রতিটি request দেখে
```

এর তিনটি ফল:

1. **কমান্ড queue করা হয়।** আপনার লাইনটি চলার সময় `cy.get(...)`, `cy.click()` ইত্যাদি কাজ করে না; এগুলো একটি queue তে জমা
   হয়, যা Cypress পরে একটি একটি করে চালায়। এগুলো Promise নয়, তাই কখনো `await` করবেন না। মান বের হয় `.then()` বা alias
   (`.as('row')`) দিয়ে।
2. **স্বয়ংক্রিয় retry-ability।** Query (`get`, `find`, `contains`) গুলো `.should()` দিয়ে জোড়া assertion সহ retry হয়, যতক্ষণ না
   দুটোই পাস করে অথবা timeout (ডিফল্ট 4 s, `defaultCommandTimeout`) ফুরায়। `click()` এর মতো action retry হয় না, তবে
   এলিমেন্টটি actionable (দৃশ্যমান, ঢাকা নয়, disabled নয়) না হওয়া পর্যন্ত অপেক্ষা করে।
3. **Network নিয়ন্ত্রণ।** প্রতিটি request Cypress এর ভেতর দিয়ে যায় বলে `cy.intercept()` যেকোনো request এর উপর নজর রাখতে,
   stub করতে বা দেরি করাতে পারে, আর `cy.wait('@alias')` তার জন্য অপেক্ষা করে।

ভালো অভ্যাস:

* **`data-cy` attribute দিয়ে বাছুন**: `cy.get('[data-cy=submit]')`। CSS বা লেখা বদলালেও এগুলো টিকে থাকে।
* **Fixture**: `cypress/fixtures/` এর JSON ফাইল, যা stub response (`{ fixture: 'students.json' }`) বা টেস্ট ডেটা
  (`cy.fixture('user')`) হিসেবে ব্যবহৃত হয়।
* `cypress/support/commands.js` এর **custom command** login এর মতো বারবার করা flow গুলোকে মুড়ে রাখে; `cy.session()` টেস্টগুলোর
  মধ্যে login টি cache করে রাখে।

## বাস্তব জীবনের উপমা

রেস্টুরেন্টে অর্ডার দেওয়া: আপনি ওয়েটারকে বলেন "starter, main, dessert", আর ওয়েটার তা একটি টিকিটে লিখে নেন - আপনি কথা বলার
সময় কিছুই রান্না হয় না। ওই টিকিটটিই command queue। Retry-ability হলো সেই ওয়েটার, যাকে বলা হয়েছে "স্যুপ গরম হলে আনবেন";
তিনি একবার উঁকি দিয়ে "স্যুপ ঠান্ডা" বলে রিপোর্ট করেন না, বরং স্যুপ গরম হওয়া বা রান্নাঘর বন্ধ হওয়া পর্যন্ত বারবার দেখতে
থাকেন।

## কোড উদাহরণ

`cypress.config.js`, একটি custom command এবং একটি spec (Cypress ইনস্টল থাকতে হবে, তাই `norun`):

```javascript norun
// cypress.config.js
const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: "http://localhost:5173",
    defaultCommandTimeout: 6000,
  },
});
```

```javascript norun
// cypress/support/commands.js
Cypress.Commands.add("login", (email, password) => {
  cy.session([email, password], () => {
    cy.visit("/login");
    cy.get("[data-cy=email]").type(email);
    cy.get("[data-cy=password]").type(password, { log: false });
    cy.get("[data-cy=submit]").click();
    cy.location("pathname").should("eq", "/dashboard");
  });
});
```

```javascript norun
// cypress/e2e/students.cy.js
describe("student list", () => {
  beforeEach(() => {
    cy.login("rina@example.com", "S3cret!");
  });

  it("shows students from the API", () => {
    cy.intercept("GET", "/api/students*", { fixture: "students.json" }).as("getStudents");
    cy.visit("/students");
    cy.wait("@getStudents");
    cy.get("[data-cy=student-row]").should("have.length", 3);
    cy.contains("[data-cy=student-row]", "Ayesha Khan").should("be.visible");
  });

  it("shows a friendly message when the server fails", () => {
    cy.intercept("GET", "/api/students*", { statusCode: 500, body: { error: "boom" } }).as("broken");
    cy.visit("/students");
    cy.wait("@broken");
    cy.get("[data-cy=error-banner]").should("contain", "Could not load students");
  });

  it("sends the right payload when adding a student", () => {
    cy.intercept("POST", "/api/students").as("create");
    cy.visit("/students/new");
    cy.get("[data-cy=first-name]").type("Karim");
    cy.get("[data-cy=save]").click();
    cy.wait("@create").its("request.body").should("include", { firstName: "Karim" });
  });
});
```

`cypress/fixtures/students.json` এ তিনটি শিক্ষার্থী অবজেক্ট থাকে। চালান `npx cypress open` (interactive) অথবা
`npx cypress run` (headless, CI এর জন্য) দিয়ে।

## ধাপে ধাপে বিশ্লেষণ

1. `defineConfig` এ `baseUrl` ঠিক করা হয়, তাই spec গুলো পুরো URL এর বদলে `cy.visit("/students")` লেখে।
2. `login` custom command login এর ধাপগুলো আড়াল করে; `cy.session` সেগুলো একবার চালায় এবং পরের টেস্টে cookie ও storage
   ফিরিয়ে আনে, এতে suite দ্রুত থাকে।
3. প্রথম টেস্টে intercept টি `cy.visit` এর **আগে** নিবন্ধন করা হয়েছে, কারণ পেজ লোড হওয়ার সময়ই শিক্ষার্থীদের request পাঠায়।
   fixture আসল response এর জায়গা নেয়, তাই ডেটাবেসে কী আছে তার উপর টেস্ট নির্ভর করে না।
4. `cy.wait("@getStudents")` সময় আন্দাজ না করে সেই নির্দিষ্ট request টির জন্য অপেক্ষা করে।
5. `.should("have.length", 3)` তিনটি সারি render না হওয়া পর্যন্ত `get` টি retry করে - কোনো sleep লাগে না।
6. দ্বিতীয় টেস্ট একটি 500 error stub করে - আসল backend এ যে অবস্থা তৈরি করা কঠিন - এবং error banner যাচাই করে।
7. তৃতীয় টেস্ট stub করে না; **spy** করে: আসল request সার্ভারে যায়, আর টেস্ট UI এর পাঠানো request body র উপর assert করে।

### Cypress, Playwright না Selenium?

| | Cypress | Playwright | Selenium |
|---|---|---|---|
| কোথায় চলে | ব্রাউজারের ভেতরে | বাইরে, CDP/নিজস্ব protocol দিয়ে | বাইরে, W3C WebDriver |
| ভাষা | JavaScript / TypeScript | JS/TS, Python, Java, .NET | Java, Python, C#, JS, Ruby |
| ব্রাউজার | Chrome family, Firefox, Electron (WebKit experimental) | Chromium, Firefox, WebKit | সব বড় ব্রাউজার, আসল Safari |
| একাধিক ট্যাব | না | হ্যাঁ | হ্যাঁ |
| অপেক্ষা | স্বয়ংক্রিয় retry-ability | auto-waiting + web-first assertion | আপনার লেখা explicit wait |
| কোথায় সবচেয়ে মানায় | JS ফ্রন্ট-এন্ড টিম, দ্রুত feedback | cross-browser, একাধিক ট্যাব, বহু ভাষা | বিদ্যমান বড় suite, Grid, enterprise Java |

## আরেকটি উদাহরণ

উপরের `login` কমান্ডটি `cy.session` এর উপর নির্ভর করে। এই সাধারণ JavaScript মডেল দেখায় একটি session cache কী করে, যাতে
আপনি বুঝতে পারেন কখন সত্যিকার login হয় আর কখন পুরনোটি ফিরিয়ে আনা হয়।

```javascript
// A model of cy.session: run the login only when this id has not been seen before.
const sessions = new Map();
let logins = 0;

function session(id, setup) {
  const key = JSON.stringify(id);
  if (!sessions.has(key)) {
    sessions.set(key, setup());
    return `login ran for ${id[0]}`;
  }
  return `restored session of ${id[0]}`;
}

const login = (email, password) =>
  session([email, password], () => ({ cookie: `sid-${++logins}` }));

const tests = [
  ["rina@example.com", "S3cret!"],
  ["rina@example.com", "S3cret!"],
  ["admin@example.com", "Adm1n!"],
  ["rina@example.com", "N3wPass!"],
];
for (const [email, password] of tests) console.log(login(email, password));
console.log("real logins:", logins, "tests:", tests.length);
```

এখানে নতুন যা আছে:

* cache করা session আবার ব্যবহার করা যাবে কি না তা ঠিক করে **id**। এখানে id হলো email ও password দুটো মিলে।
* আউটপুট হলো `login ran for rina@example.com`, `restored session of rina@example.com`,
  `login ran for admin@example.com`, `login ran for rina@example.com` (password বদলেছে) এবং সবশেষে
  `real logins: 3 tests: 4`।
* id থেকে ব্যবহারকারীকে বাদ দিলে একজনের session অন্য টেস্টের হাতে চলে যেতে পারত।
* আসল Cypress একটি `validate` ফাংশনও নেয়, যা ফিরিয়ে আনা session এখনো সচল কি না যাচাই করে; আর আপনাকে এরপরও `cy.visit` কল
  করতে হয়, কারণ session ফিরিয়ে আনলে কোনো পেজ খোলে না।

## সাধারণ ভুলগুলো

* **কমান্ডকে synchronous ভাবা**: `const text = cy.get("h1").invoke("text")` আপনাকে কোনো স্ট্রিং দেয় না।
  `.then(text => ...)` বা `.should(...)` ব্যবহার করুন।
* **সংখ্যা দিয়ে `cy.wait(3000)`** - এটি নির্দিষ্ট সময়ের sleep। কোনো alias (`cy.wait("@getStudents")`) বা assertion এর জন্য
  অপেক্ষা করুন।
* **যেখানে retry দরকার সেখানে `.then()` এর ভেতরে assert করা** - `.should()` ব্যবহার করুন, যাতে query আবার চলে।
* **`cy.visit` এর পরে `cy.intercept` নিবন্ধন করা** - request ততক্ষণে হয়ে গেছে, তাই `cy.wait` timeout হয়।
* **ডিজাইনাররা বদলান এমন CSS class বা টেক্সট দিয়ে বাছাই করা।** `data-cy` attribute যোগ করুন।
* **`cy.session` বা API login ছাড়া প্রতিটি টেস্টে UI দিয়ে login করা।**
* **`it` ব্লকগুলোর মধ্যে অবস্থা ভাগাভাগি করা** - প্রতিটি টেস্টের নিজের ডেটা নিজে সাজানো উচিত।

## নিজে চেষ্টা করুন

সহজ থেকে কঠিন, তিনটি ছোট অনুশীলন।

1. **বাছুন ও ক্লিক করুন।** `<button class="btn" data-cy="save">Save</button>` এ ক্লিক করার কমান্ডটি লিখুন।
   *প্রত্যাশিত:* `cy.get('[data-cy=save]').click()`।
2. **আরও একটি টেস্ট।** উপরের আরেকটি উদাহরণে তালিকার শেষে `["admin@example.com", "Adm1n!"]` যোগ করুন। *প্রত্যাশিত:* নতুন
   লাইনটি `restored session of admin@example.com` এবং শেষ লাইনটি `real logins: 3 tests: 5`।
3. **ফাঁকা তালিকা।** কাগজে এমন একটি টেস্ট লিখুন যা `GET /api/students*` কে ফাঁকা অ্যারে দিয়ে stub করে এবং পেজ যাচাই করে।
   *প্রত্যাশিত:* `cy.intercept` আসে `cy.visit` এর আগে, alias এর জন্য `cy.wait`, তারপর empty message এবং সারিতে
   `should("have.length", 0)` assert করা, কোনো সংখ্যা দিয়ে `cy.wait` ছাড়া।

কোন লাইনগুলো শুধু queue তে যোগ করে তা মুখে বলুন; এই অভ্যাস Cypress এর বেশিরভাগ চমক ঠেকিয়ে দেয়।

## ছোট অ্যাসাইনমেন্ট

একটি ছোট ফ্রন্ট-এন্ডে (student portal বা যেকোনো demo app) Cypress যোগ করুন: `cy.session` সহ একটি `login` custom command,
তিনজন শিক্ষার্থীর একটি fixture এবং তিনটি spec তৈরি করুন - stub করা response থেকে তালিকা দেখানো, stub করা 500 এর জন্য error
banner, এবং একটি spy যা শিক্ষার্থী যোগ করার সময় POST body যাচাই করে। `npx cypress run` পরপর দুবার চালিয়ে নিশ্চিত করুন যে
ফলাফল হুবহু একই।

## সারসংক্ষেপ

* Cypress ব্রাউজারের ভেতরে চলে; কমান্ড queue হয় এবং পরে চলে, কখনো await করা হয় না।
* Query ও `.should()` assertion স্বয়ংক্রিয়ভাবে retry হয়; `.then()` callback হয় না।
* spec ছোট ও স্থিতিশীল রাখতে `data-cy` selector, fixture ও custom command ব্যবহার করুন।
* `cy.intercept` request এর উপর spy করে বা stub করে, আর `cy.wait('@alias')` নির্দিষ্ট sleep এর জায়গা নেয়; নতুন intercept জেতে।
* JS টিম ও দ্রুত feedback এর জন্য Cypress; একাধিক ট্যাব, WebKit বা বহু ভাষার প্রয়োজনে Playwright বা Selenium বেছে নিন।
