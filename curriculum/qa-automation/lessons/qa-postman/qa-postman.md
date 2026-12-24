---
id: qa-postman
title: "Postman: Collections, Variables, Test Scripts and Newman"
module: qa-postman
order: 1
difficulty: intermediate
minutes: 55
language: javascript
prerequisites: [qa-api-testing]
objectives:
  - Organise API requests into a collection with folders and environments instead of hard-coded URLs.
  - Explain the five variable scopes and which one wins when the same name is defined twice.
  - Write pre-request and post-response scripts with pm.test and pm.expect.
  - Chain requests by saving a value (such as a token or a new id) into a variable.
  - Run a collection data-driven with the Collection Runner and in CI with Newman.
challenges: [qa-postman-ch-resolve-variables, qa-postman-ch-token-chain, qa-postman-ch-data-driven-report]
projects: [qa-api-test-suite]
quiz:
  - type: choice
    question: "The variable baseUrl is defined as a global, in the collection and in the active environment with three different values. Which value does {{baseUrl}} use?"
    options: ["The global value", "The collection value", "The environment value", "Postman reports an error"]
    answer: 2
    explanation: "The narrowest scope wins: local, then data, then environment, then collection, then global. Of the three defined here, environment is the narrowest."
  - type: choice
    question: Where should you save the access token returned by POST /api/auth/login so the next requests can use it?
    options:
      - "Copy it by hand into every request's Authorization header"
      - "In the login request's post-response script, with pm.environment.set (or pm.collectionVariables.set), then use {{token}} in the other requests"
      - "In a pre-request script of the login request itself"
      - "In the collection description"
    answer: 1
    explanation: The token only exists after the login response arrives, so a post-response script extracts it and stores it in a variable that later requests reference.
  - type: output
    question: "This plain JavaScript copies what Postman does with {{...}} placeholders. What does it print?"
    code: |
      const vars = { host: "localhost:8000", id: 7 };
      const url = "http://{{host}}/api/students/{{id}}?view={{view}}";
      console.log(url.replace(/\{\{(\w+)\}\}/g, (m, name) => name in vars ? vars[name] : m));
    answer: "http://localhost:8000/api/students/7?view={{view}}"
    explanation: Known names are replaced; an undefined variable is left exactly as written, which is also how Postman shows an unresolved variable in a request.
  - type: choice
    question: Why does a team run its Postman collection with Newman in the CI pipeline?
    options:
      - "Newman makes requests faster than Postman"
      - "Newman runs the same collection from the command line and exits with a non-zero code when a test fails, so the build fails"
      - "Newman is needed to write pm.test scripts"
      - "Postman collections cannot be exported"
    answer: 1
    explanation: A failing assertion makes newman exit with a non-zero status code, which CI tools treat as a failed step. Reporters such as junit also produce a report file.
  - type: output
    question: "A data file drives three iterations. What does this simulation print?"
    code: |
      const rows = [{ grade: 0, expected: 400 }, { grade: 5, expected: 201 }, { grade: 13, expected: 400 }];
      const api = g => (g >= 1 && g <= 12 ? 201 : 400);
      const failed = rows.filter(r => api(r.grade) !== r.expected).length;
      console.log(`${rows.length} iterations, ${failed} failed`);
    answer: "3 iterations, 0 failed"
    explanation: All three rows get the status their data row expects, so no iteration fails.
  - type: output
    question: What does this print?
    code: |
      const vars = {};
      const body = { accessToken: "xyz" };
      vars.token = body.token;
      console.log(`Bearer ${vars.token}`);
    answer: "Bearer undefined"
    explanation: The field is accessToken, not token, so undefined is stored without any error. Assert that a value exists before you save it.
  - type: choice
    question: Why put the status, contract and response-time checks in separate pm.test blocks?
    options:
      - "A request may only be sent once for each pm.test"
      - "The report shows which check failed, and one failure does not hide the results of the others"
      - "pm.expect works only once in a script"
      - "Separate blocks make the server respond faster"
    answer: 1
    explanation: A failed expectation throws and ends only its own pm.test, so the other checks still run and are reported by name.
exercise:
  prompt: >
    Postman's pm.test(name, fn) runs fn, marks the test passed if it finishes and failed if it throws. Implement
    `test(name, fn)` so it prints `PASS <name>` or `FAIL <name> - <error message>`, and keeps going after a failure.
    `expect` is already written for you.
  language: javascript
  starter: |
    function expect(actual) {
      return {
        toEqual(expected) {
          if (actual !== expected) throw new Error(`expected ${expected} but got ${actual}`);
        },
      };
    }

    function test(name, fn) {
      // TODO: run fn and print PASS or FAIL with the error message
      fn();
    }

    const response = { code: 201, body: { id: 42, grade: 13 } };
    test("status is 201", () => expect(response.code).toEqual(201));
    test("grade is 9", () => expect(response.body.grade).toEqual(9));
    test("id is 42", () => expect(response.body.id).toEqual(42));
  expectedOutput: |
    PASS status is 201
    FAIL grade is 9 - expected 9 but got 13
    PASS id is 42
  hint: Wrap the call to fn() in try/catch. Print PASS after fn() returns, and FAIL with err.message in the catch block.
  solution: |
    function expect(actual) {
      return {
        toEqual(expected) {
          if (actual !== expected) throw new Error(`expected ${expected} but got ${actual}`);
        },
      };
    }

    function test(name, fn) {
      try {
        fn();
        console.log(`PASS ${name}`);
      } catch (err) {
        console.log(`FAIL ${name} - ${err.message}`);
      }
    }

    const response = { code: 201, body: { id: 42, grade: 13 } };
    test("status is 201", () => expect(response.code).toEqual(201));
    test("grade is 9", () => expect(response.body.grade).toEqual(9));
    test("id is 42", () => expect(response.body.id).toEqual(42));
---

## Why it matters

In the API testing lesson you learned *what* to check in a response. Postman is the tool most QA teams use to
explore an API by hand and then turn that exploration into a repeatable, automated suite - without setting up a
programming project first. Job adverts for QA roles mention Postman more often than almost any other tool, and
developers send you Postman collections to describe how their endpoints work. Knowing how to structure a collection,
write test scripts and run it in CI with Newman turns clicking around into real regression testing.

## The simple explanation

Postman is an application for sending HTTP requests and inspecting the responses. Four ideas make it a testing tool:

1. **Collection** - a folder of saved requests (with sub-folders), for example `Auth`, `Students`, `Enrollments`.
   A collection can be exported as a JSON file and committed to Git.
2. **Environment** - a named set of variables such as `baseUrl` and `adminPassword`. You keep one environment for
   `local`, one for `staging`, and switch with a dropdown. Requests use `{{baseUrl}}/api/students` instead of a
   hard-coded address.
3. **Scripts** - JavaScript that runs inside Postman's sandbox. A *pre-request* script runs before the request is
   sent (prepare data); a *post-response* script runs after the response arrives (assertions, saving values). In
   older Postman versions the post-response script lived in a tab called **Tests**; since Postman 10/11 both live
   under a **Scripts** tab.
4. **Runner and Newman** - the Collection Runner executes every request in order, optionally once per row of a CSV
   or JSON data file. Newman is the command-line runner for the same collection, used in CI.

### Variable scopes

A variable can be defined in five places. When the same name exists in more than one, the **narrowest** scope wins:

```text
 narrowest (wins)                                           broadest
 local  >  data (iteration row)  >  environment  >  collection  >  global
 pm.variables   pm.iterationData   pm.environment   pm.collectionVariables   pm.globals
```

So a `baseUrl` in the active environment overrides the collection's default, which is exactly what you want when
switching from local to staging. A variable that is not defined anywhere stays as the literal text `{{name}}` and
the request usually fails in a confusing way - the first thing to check when a URL looks wrong.

## Real-world analogy

Think of a collection as a recipe book, and an environment as the kitchen you cook in. The recipe says "preheat
{{oven}} to 180 degrees"; at home that means your gas oven, at the restaurant it means the big convection oven. The
recipe never changes - only the kitchen does. Scripts are the cook tasting the dish at each step ("is it salty
enough?") and writing a note for the next step ("the sauce is in pot 3").

## Code example

These scripts run only inside Postman or Newman (the `pm` object does not exist in plain Node), so they are `norun`.
First, the post-response script of `POST {{baseUrl}}/api/auth/login`:

```javascript norun
pm.test("login returns 200", () => {
  pm.response.to.have.status(200);
});

const body = pm.response.json();

pm.test("response contains an access token", () => {
  pm.expect(body.accessToken).to.be.a("string").and.not.empty;
});

// chain: save the token for every following request
pm.environment.set("token", body.accessToken);
```

The pre-request script and post-response script of `POST {{baseUrl}}/api/students`, whose Authorization header is
`Bearer {{token}}` and whose body uses `"email": "{{studentEmail}}"`:

```javascript norun
// pre-request: unique data so the test can run again tomorrow
pm.collectionVariables.set("studentEmail", `qa-${Date.now()}@example.org`);
```

```javascript norun
// post-response
pm.test("student is created", () => pm.response.to.have.status(201));

const student = pm.response.json();
pm.test("contract: id is a number and email echoes the request", () => {
  pm.expect(student.id).to.be.a("number");
  pm.expect(student.email).to.eql(pm.collectionVariables.get("studentEmail"));
});
pm.test("responds within 800 ms", () => {
  pm.expect(pm.response.responseTime).to.be.below(800);
});

pm.collectionVariables.set("studentId", student.id);   // used by GET and DELETE /api/students/{{studentId}}
```

The same collection in CI, with a data file and a JUnit report:

```bash
npm install -g newman
newman run students.postman_collection.json \
  -e staging.postman_environment.json \
  -d grade-boundaries.csv \
  -r cli,junit --reporter-junit-export results/newman.xml
```

What `{{...}}` substitution does is ordinary string work, and you can try it in plain JavaScript:

```javascript
const environment = { baseUrl: "http://localhost:8000", token: "abc123" };
const request = { method: "GET", url: "{{baseUrl}}/api/students/{{studentId}}", auth: "Bearer {{token}}" };

const resolve = text => text.replace(/\{\{(\w+)\}\}/g, (whole, name) =>
  name in environment ? environment[name] : whole);

console.log(request.method, resolve(request.url));
console.log("Authorization:", resolve(request.auth));
```

## Step-by-step walkthrough

1. The login request checks its status, then checks the token **before** saving it. If the token is missing you get
   a clear failed test here instead of a mysterious 401 three requests later.
2. `pm.environment.set("token", ...)` is the chaining step. Every later request writes `Bearer {{token}}` and
   Postman substitutes the current value just before sending.
3. The create request's pre-request script makes a unique email with `Date.now()`. Postman also offers dynamic
   variables like `{{$guid}}`, `{{$timestamp}}` and `{{$randomEmail}}` for the same purpose.
4. The post-response script checks status, contract and response time in separate `pm.test` blocks, so the report
   tells you *which* check failed. A failed `pm.expect` throws, which marks only its own `pm.test` as failed.
5. Saving `studentId` lets the next requests (`GET`, `DELETE`) work on the record this run created - and the DELETE
   at the end of the folder cleans it up.
6. Newman runs the exported collection with the staging environment, one iteration per CSV row (`-d`). Inside
   scripts a row's values are available as `{{grade}}` or `pm.iterationData.get("grade")`. A failing assertion
   makes Newman exit with a non-zero code, which fails the CI job.
7. The last block shows the substitution rule: known names are replaced, unknown ones stay as `{{studentId}}`.

## Another worked example

A list request returns many records, and one status assertion says nothing about them. This post-response logic checks
**every item** and reports exactly which one is wrong. It is written in plain JavaScript so you can run it here; in
Postman `body` would come from `pm.response.json()`.

```javascript
const body = {
  totalElements: 3,
  content: [
    { id: 1, email: "rina@example.org", grade: 9 },
    { id: 2, email: "arif.example.org", grade: 10 },
    { id: 3, email: "mitu@example.org", grade: "7" },
  ],
};

function check(student) {
  const problems = [];
  if (typeof student.id !== "number") problems.push("id is not a number");
  if (!String(student.email).includes("@")) problems.push("email has no @");
  if (typeof student.grade !== "number") problems.push("grade is not a number");
  return problems;
}

let failed = 0;
body.content.forEach((student, index) => {
  const problems = check(student);
  if (problems.length > 0) {
    failed++;
    console.log(`content[${index}]: ${problems.join(", ")}`);
  }
});
console.log(`count matches: ${body.content.length === body.totalElements}`);
console.log(`${body.content.length} items checked, ${failed} failed`);
```

What is new here:

* The loop covers **all** items; checking only `content[0]` would pass here although two records are broken.
* The index in the message (`content[1]: email has no @`, `content[2]: grade is not a number`) tells the developer
  where to look.
* The last two lines are `count matches: true` and `3 items checked, 2 failed`. The count check is valid only when
  everything fits on one page.
* In Postman you would put one `pm.expect(...)` per rule inside a `pm.test`, for example
  `pm.expect(student.grade, "grade of id " + student.id).to.be.a("number")`.

## Common mistakes

* **Hard-coding URLs and tokens** in requests. One environment switch should move the whole suite to staging.
* **Committing secrets.** Put passwords in environment variables, mark them secret, and keep real values out of the
  exported files in Git; in CI pass them with `--env-var "adminPassword=..."` from the CI secret store.
* **Saving before checking.** `pm.environment.set("token", body.token)` when the field is really `accessToken`
  stores `undefined`, and every following request fails with 401.
* **Order-dependent folders without cleanup.** If "create" fails, "update" and "delete" fail too; keep chains short
  and delete what you create.
* **Only asserting the status code.** Check the body, types and response time as well.
* **Defining the same variable in several scopes by accident**, then wondering why your change has no effect -
  a narrower scope is overriding it.

## Try it yourself

Three exercises. The first one needs only pen and paper.

1. **Which value wins?** `baseUrl` is `http://a` in the collection and `http://b` in the active environment. Which is
   used, and which after you select "No environment"? *Expected:* `http://b`, then `http://a`.
2. **Repair the data.** In the JavaScript example correct the two broken records and run it.
   *Expected:* `count matches: true` and `3 items checked, 0 failed`.
3. **Chain two requests.** Against a starter backend, save the token in the login request's post-response script and
   use `Bearer {{token}}` in `GET {{baseUrl}}/api/students`. *Expected:* `200`; after you clear the `token`
   variable, `401`.

When a request behaves strangely, look at the resolved URL and headers in the Postman Console first.

## Mini assignment

Build a collection for the academy's Student Management API (`starter-projects/API_CONTRACT.md`) with folders `Auth`
and `Students`, a `local` environment, and at least ten requests: login (saves the token), create (saves the id),
read, update, delete, list with paging, plus negative requests for 400, 401, 403, 404 and 409. Add a CSV with five
grade values (0, 1, 12, 13, "abc") and their expected status codes, run it in the Collection Runner, then run it with
Newman and open the JUnit report.

## Summary

* A collection groups requests; environments hold the values that change between local, staging and production.
* Variable precedence, narrowest first: local, data, environment, collection, global. Undefined variables stay as
  `{{name}}`.
* Pre-request scripts prepare data; post-response scripts assert with `pm.test` / `pm.expect` and save values.
* Chaining means saving a token or id in a variable and referencing it in later requests.
* The Collection Runner and Newman run the suite data-driven; Newman's exit code and JUnit report plug into CI.
