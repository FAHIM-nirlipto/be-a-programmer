---
id: qa-cypress
title: "Cypress: In-Browser Testing, Retry-ability and Network Stubs"
module: qa-cypress
order: 1
difficulty: intermediate
minutes: 55
language: javascript
prerequisites: [qa-playwright]
objectives:
  - Explain how Cypress runs inside the browser and why cy commands are queued instead of awaited.
  - Rely on automatic retry-ability of queries and assertions instead of fixed waits.
  - Select elements with data-cy attributes and keep login logic in custom commands.
  - Stub and wait for network calls with cy.intercept and fixtures.
  - Compare Cypress, Playwright and Selenium and pick one for a given team.
challenges: [qa-cypress-ch-intercept-routes, qa-cypress-ch-stale-subject]
projects: [qa-e2e-framework]
quiz:
  - type: output
    question: This tiny model of the Cypress command queue enqueues work instead of doing it immediately. What does it print?
    code: |
      const order = [];
      const queue = [];
      const cy = { log(msg) { queue.push(() => order.push(msg)); } };
      cy.log("A");
      order.push("B");
      cy.log("C");
      queue.forEach(run => run());
      console.log(order.join(" "));
    answer: "B A C"
    explanation: cy.log only adds a command to the queue. The plain push of "B" happens right away; the queued commands run later, in order. Real Cypress behaves the same way, which is why mixing cy commands with ordinary synchronous code surprises people.
  - type: choice
    question: Which assertion is retried until it passes or the timeout (4 s by default) expires?
    options:
      - "cy.get('[data-cy=row]').then($rows => expect($rows).to.have.length(20))"
      - "cy.get('[data-cy=row]').should('have.length', 20)"
      - "const rows = Cypress.$('[data-cy=row]'); expect(rows).to.have.length(20)"
      - "None - Cypress never retries"
    answer: 1
    explanation: ".should() re-runs the query and the assertion together until they pass. A .then() callback runs once with whatever the query returned at that moment, and Cypress.$ is a plain synchronous jQuery call."
  - type: choice
    question: Why does the Cypress team recommend selectors such as cy.get('[data-cy=submit]')?
    options:
      - "They are faster to type"
      - "They exist only for tests, so CSS refactors, text changes and layout changes do not break them"
      - "Cypress cannot use ids or classes"
      - "They make the page load faster"
    answer: 1
    explanation: A data-cy attribute documents that a test depends on the element and is isolated from styling (classes) and copy changes (text).
  - type: choice
    question: "A test defines cy.intercept('GET', '/api/**', { statusCode: 500 }) first and cy.intercept('GET', '/api/students', { fixture: 'students.json' }) second. What does GET /api/students receive?"
    options:
      - "The 500 error, because the first matching intercept wins"
      - "The students fixture, because newer intercepts are matched before older ones"
      - "A real response from the server"
      - "Both responses"
    answer: 1
    explanation: Since Cypress 7, request handlers run in reverse order of definition, so a later, more specific intercept overrides an earlier catch-all.
  - type: choice
    question: Your team must test a flow that opens a second browser tab and also automate Safari on real devices. Which statement is most accurate?
    options:
      - "Cypress handles both out of the box"
      - "Cypress does not support multiple tabs and its WebKit support is experimental; Playwright or Selenium fit better here"
      - "Only Cypress can test Safari"
      - "No tool can test multiple tabs"
    answer: 1
    explanation: Cypress controls one tab from inside the browser. Playwright handles multiple pages and WebKit; Selenium drives real Safari through safaridriver and device clouds.
  - type: output
    question: This models a value that is only set inside a queued callback. What does it print?
    code: |
      const queue = [];
      let heading = "empty";
      queue.push(() => { heading = "Dashboard"; });
      console.log("before:", heading);
      queue.forEach(run => run());
      console.log("after:", heading);
    answer: "before: empty\nafter: Dashboard"
    explanation: The callback is only queued when the first log runs. In Cypress too, use a value inside then() or through an alias, not on the next line of your test.
  - type: choice
    question: After you move login into cy.session, the next test starts on a blank page and cannot find the student list. Why?
    options:
      - "cy.session is broken and should be removed"
      - "cy.session restores cookies and storage but does not open a page, so the test must call cy.visit"
      - "The test needs cy.wait(3000) after the session"
      - "A fixture file is missing"
    answer: 1
    explanation: A session is browser state, not a page. Visit the page you want to test after restoring it.
exercise:
  prompt: >
    Cypress custom commands are registered with Cypress.Commands.add and called like built-in commands. In this
    model, `cy.get`, `cy.type` and `cy.click` only add entries to a queue. Implement `dataCy(name)` so it returns the
    selector `[data-cy="<name>"]`, then register a `login(email, password)` command that gets the email field, types
    the email, gets the password field, types the password, gets the submit button and clicks it.
  language: javascript
  starter: |
    const queue = [];
    const cy = {
      get(selector) { queue.push(`get ${selector}`); return cy; },
      type(text) { queue.push(`type ${text}`); return cy; },
      click() { queue.push("click"); return cy; },
    };
    const Commands = {
      add(name, fn) {
        cy[name] = (...args) => { queue.push(`-- ${name}`); fn(...args); return cy; };
      },
    };

    function dataCy(name) {
      // TODO: return the attribute selector for data-cy="<name>"
      return name;
    }

    // TODO: Commands.add("login", (email, password) => { ... }) using dataCy("email"),
    // dataCy("password") and dataCy("submit")

    // The "test": it only enqueues commands
    cy.login("rina@example.com", "S3cret!");
    cy.get(dataCy("welcome"));
    console.log(`test function returned, queue has ${queue.length} commands`);
    queue.forEach((command, i) => console.log(`${i + 1}. ${command}`));
  expectedOutput: |
    test function returned, queue has 8 commands
    1. -- login
    2. get [data-cy="email"]
    3. type rina@example.com
    4. get [data-cy="password"]
    5. type S3cret!
    6. get [data-cy="submit"]
    7. click
    8. get [data-cy="welcome"]
  hint: "dataCy can be a template literal: `[data-cy=\"${name}\"]`. Inside the login command chain the calls: cy.get(dataCy(\"email\")).type(email); and so on."
  solution: |
    const queue = [];
    const cy = {
      get(selector) { queue.push(`get ${selector}`); return cy; },
      type(text) { queue.push(`type ${text}`); return cy; },
      click() { queue.push("click"); return cy; },
    };
    const Commands = {
      add(name, fn) {
        cy[name] = (...args) => { queue.push(`-- ${name}`); fn(...args); return cy; };
      },
    };

    function dataCy(name) {
      return `[data-cy="${name}"]`;
    }

    Commands.add("login", (email, password) => {
      cy.get(dataCy("email")).type(email);
      cy.get(dataCy("password")).type(password);
      cy.get(dataCy("submit")).click();
    });

    // The "test": it only enqueues commands
    cy.login("rina@example.com", "S3cret!");
    cy.get(dataCy("welcome"));
    console.log(`test function returned, queue has ${queue.length} commands`);
    queue.forEach((command, i) => console.log(`${i + 1}. ${command}`));
---

## Why it matters

Cypress made end-to-end testing pleasant for front-end developers: one `npm install`, an interactive runner that
shows every command next to a live preview of the app, time-travel snapshots and readable errors. Many JavaScript
product teams (React, Vue, Angular) chose it for exactly that reason, so it appears in a large share of QA and
"SDET" job adverts. To work on those teams you need to understand what makes Cypress different from Selenium and
Playwright - above all its **command queue** and **retry-ability** - because most "Cypress is flaky" complaints come
from fighting those two ideas instead of using them.

## The simple explanation

Selenium and Playwright drive the browser from **outside** (your test process sends commands over a protocol).
Cypress runs your test code **inside** the browser, in the same run loop as the application, with a Node.js process
beside it for things a browser cannot do (files, database seeding through `cy.task`).

```text
 Node process (cypress run)          Browser
 - config, plugins, cy.task  <--->   [ spec iframe: your test ]  ->  [ app iframe: your site ]
 - proxy for all network traffic     same origin, direct DOM access, sees every request
```

Three consequences:

1. **Commands are queued.** `cy.get(...)`, `cy.click()` and friends do not run when your line executes; they are added
   to a queue that Cypress runs afterwards, one by one. They are not Promises, so you never `await` them. Values come
   out through `.then()` or aliases (`.as('row')`).
2. **Automatic retry-ability.** Queries (`get`, `find`, `contains`) are retried together with the assertions attached
   by `.should()` until both pass or the timeout (default 4 s, `defaultCommandTimeout`) runs out. Actions such as
   `click()` are not retried but wait until the element is actionable (visible, not covered, not disabled).
3. **Network control.** Because every request passes through Cypress, `cy.intercept()` can spy on, stub or delay any
   request, and `cy.wait('@alias')` waits for it.

Good habits:

* **Select with `data-cy` attributes**: `cy.get('[data-cy=submit]')`. They survive CSS and copy changes.
* **Fixtures**: JSON files in `cypress/fixtures/` used as stub responses (`{ fixture: 'students.json' }`) or test data
  (`cy.fixture('user')`).
* **Custom commands** in `cypress/support/commands.js` wrap repeated flows such as logging in; `cy.session()` caches
  the login between tests.

## Real-world analogy

Ordering at a restaurant: you tell the waiter "starter, main, dessert" and the waiter writes them on a ticket - nothing
is cooked while you are still talking. That ticket is the command queue. Retry-ability is the waiter who, asked
"bring the soup when it is hot", keeps checking the kitchen until the soup is hot or the kitchen closes, instead of
glancing once and reporting "soup is cold".

## Code example

`cypress.config.js`, a custom command and a spec (needs Cypress installed, so `norun`):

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

`cypress/fixtures/students.json` holds three student objects. Run with `npx cypress open` (interactive) or
`npx cypress run` (headless, for CI).

## Step-by-step walkthrough

1. `defineConfig` sets the `baseUrl`, so specs call `cy.visit("/students")` instead of full URLs.
2. The `login` custom command hides the login steps; `cy.session` runs them once and restores cookies and storage for
   later tests, which keeps the suite fast.
3. In the first test the intercept is registered **before** `cy.visit`, because the page requests students while it
   loads. The fixture replaces the real response, so the test does not depend on what is in the database.
4. `cy.wait("@getStudents")` waits for that specific request instead of guessing a time.
5. `.should("have.length", 3)` retries the `get` until three rows are rendered - no sleep needed.
6. The second test stubs a 500 error - a state that is hard to produce with a real backend - and checks the error
   banner.
7. The third test does not stub; it **spies**: the real request goes to the server and the test asserts on the
   request body the UI sent.

### Cypress, Playwright or Selenium?

| | Cypress | Playwright | Selenium |
|---|---|---|---|
| Runs | inside the browser | outside, via CDP/own protocols | outside, W3C WebDriver |
| Languages | JavaScript / TypeScript | JS/TS, Python, Java, .NET | Java, Python, C#, JS, Ruby |
| Browsers | Chrome family, Firefox, Electron (WebKit experimental) | Chromium, Firefox, WebKit | every major browser, real Safari |
| Multiple tabs | no | yes | yes |
| Waiting | automatic retry-ability | auto-waiting + web-first assertions | explicit waits you write |
| Best fit | JS front-end teams, fast feedback | cross-browser, multi-tab, many languages | large existing suites, Grid, enterprise Java |

## Another worked example

The `login` command above relies on `cy.session`. This plain JavaScript model shows what a session cache does, so you
can see when a real login happens and when an old one is restored.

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

What is new here:

* The **id** decides whether a cached session can be reused. Here it is the email and the password together.
* The output is `login ran for rina@example.com`, `restored session of rina@example.com`,
  `login ran for admin@example.com`, `login ran for rina@example.com` (the password changed) and finally
  `real logins: 3 tests: 4`.
* If you left the user out of the id, one user's session could be handed to another test.
* Real Cypress also accepts a `validate` function that checks a restored session is still alive, and you still call
  `cy.visit` afterwards, because restoring a session does not open a page.

## Common mistakes

* **Treating commands as synchronous**: `const text = cy.get("h1").invoke("text")` does not give you a string. Use
  `.then(text => ...)` or `.should(...)`.
* **`cy.wait(3000)`** with a number - a fixed sleep. Wait for an alias (`cy.wait("@getStudents")`) or an assertion.
* **Asserting in `.then()`** when you need retrying - use `.should()` so the query is re-run.
* **Registering `cy.intercept` after `cy.visit`** - the request already happened, so `cy.wait` times out.
* **Selecting by CSS classes or text** that designers change. Add `data-cy` attributes.
* **Logging in through the UI in every test** without `cy.session` or an API login.
* **Sharing state between `it` blocks** - each test should set up its own data.

## Try it yourself

Three short drills, from easy to harder.

1. **Select and click.** Write the command that clicks `<button class="btn" data-cy="save">Save</button>`.
   *Expected:* `cy.get('[data-cy=save]').click()`.
2. **One more test.** In the worked example above, add `["admin@example.com", "Adm1n!"]` at the end of the list.
   *Expected:* the new line is `restored session of admin@example.com` and the last line is
   `real logins: 3 tests: 5`.
3. **Empty list.** On paper, write a test that stubs `GET /api/students*` with an empty array and checks the page.
   *Expected:* `cy.intercept` comes before `cy.visit`, you `cy.wait` for the alias, then assert the empty message and
   `should("have.length", 0)` on the rows, with no `cy.wait` on a number.

Say out loud which lines only add to the queue; that habit prevents most Cypress surprises.

## Mini assignment

Add Cypress to a small front-end (the student portal or any demo app): create a `login` custom command with
`cy.session`, a fixture with three students, and three specs - list rendered from a stubbed response, the error banner
for a stubbed 500, and a spy that checks the POST body when a student is added. Run `npx cypress run` twice in a row
and confirm the results are identical.

## Summary

* Cypress runs inside the browser; commands are queued and run later, never awaited.
* Queries plus `.should()` assertions retry automatically; `.then()` callbacks do not.
* Use `data-cy` selectors, fixtures and custom commands to keep specs short and stable.
* `cy.intercept` spies on or stubs requests, and `cy.wait('@alias')` replaces fixed sleeps; newer intercepts win.
* Choose Cypress for JS teams and fast feedback; Playwright or Selenium for multi-tab, WebKit or many-language needs.
