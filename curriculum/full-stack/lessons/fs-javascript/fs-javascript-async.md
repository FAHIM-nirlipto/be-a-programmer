---
id: fs-javascript-async
title: "Asynchronous JavaScript: Promises, async/await and fetch"
module: fs-javascript
order: 2
difficulty: intermediate
minutes: 50
language: javascript
prerequisites: [fs-javascript-basics]
objectives:
  - Explain why JavaScript needs asynchronous code and how the event loop schedules work.
  - Create and consume promises with then/catch and with async/await.
  - Run independent tasks in parallel with Promise.all and handle failures.
  - Call an API with fetch, check response.ok and parse JSON correctly.
challenges: [fs-javascript-ch-event-loop-order, fs-javascript-ch-fix-async-total]
projects: [fs-task-manager, fs-student-portal]
quiz:
  - type: output
    question: What does this print?
    code: |
      console.log("A");
      setTimeout(() => console.log("B"), 0);
      Promise.resolve().then(() => console.log("C"));
      console.log("D");
    answer: |
      A
      D
      C
      B
    explanation: Synchronous code runs first (A, D). Then all microtasks (promise callbacks, C) run before the next macrotask (the timer, B).
  - type: choice
    question: What does an async function always return?
    options: ["The value you return, immediately", "A Promise", "undefined", "A callback"]
    answer: 1
    explanation: Even `async function f() { return 1; }` returns a Promise that resolves to 1.
  - type: choice
    question: fetch() resolved, but the server answered 404. What happened to the promise?
    options:
      - "It rejected with a 404 error"
      - "It resolved normally - you must check response.ok or response.status yourself"
      - "It never settles"
      - "It retries automatically"
    answer: 1
    explanation: fetch only rejects on network failures. HTTP error statuses still resolve, so check response.ok.
  - type: choice
    question: You need three independent API results before rendering. What is the fastest correct approach?
    options:
      - "await each call one after another"
      - "await Promise.all([callA(), callB(), callC()])"
      - "Use setTimeout to wait 3 seconds"
      - "Call them without await"
    answer: 1
    explanation: Promise.all runs them concurrently and resolves when all succeed (or rejects as soon as one fails).
  - type: output
    question: What does this print?
    code: |
      async function f() {
        console.log("1");
        await null;
        console.log("2");
      }
      f();
      console.log("3");
    answer: |
      1
      3
      2
    explanation: An async function runs synchronously until its first await. The rest is queued as a microtask, so the caller continues and prints 3 first.
  - type: choice
    question: You retry a failed request. Which request is the most dangerous to retry automatically?
    options:
      - "GET /api/products"
      - "A POST that charges the customer's card, with no idempotency key"
      - "A GET that returned a network error"
      - "DELETE /api/drafts/7"
    answer: 1
    explanation: The server may have processed the first attempt even though the reply was lost. Repeating a payment POST can charge twice.
exercise:
  prompt: >
    `loadUser` and `loadOrders` simulate API calls. Complete `main` so it waits for both IN PARALLEL with
    Promise.all and prints `Rina has 3 orders`.
  language: javascript
  starter: |
    const delay = (ms, value) => new Promise(resolve => setTimeout(() => resolve(value), ms));
    const loadUser = () => delay(30, { name: "Rina" });
    const loadOrders = () => delay(20, [101, 102, 103]);

    async function main() {
      // TODO: await both with Promise.all and print the sentence
      console.log("loading...");
    }

    main();
  expectedOutput: "Rina has 3 orders"
  hint: "const [user, orders] = await Promise.all([loadUser(), loadOrders()]);"
  solution: |
    const delay = (ms, value) => new Promise(resolve => setTimeout(() => resolve(value), ms));
    const loadUser = () => delay(30, { name: "Rina" });
    const loadOrders = () => delay(20, [101, 102, 103]);

    async function main() {
      const [user, orders] = await Promise.all([loadUser(), loadOrders()]);
      console.log(`${user.name} has ${orders.length} orders`);
    }

    main();
---

## Why it matters

Almost everything interesting in a web application takes time: loading data from an API, reading a file, waiting
for a user to click. JavaScript runs your code on a **single thread** - if it simply stopped and waited for a slow
network request, the whole page would freeze. Asynchronous programming lets your code *start* a slow operation,
carry on, and react when the result arrives. Every `fetch` to your backend, every database call in Node and every
loading spinner in React depends on understanding promises and `async/await`.

## The simple explanation

A **Promise** is an object representing a result that is not ready yet. It is in one of three states: *pending*,
*fulfilled* (with a value) or *rejected* (with an error). You attach reactions:

```javascript
const p = new Promise(resolve => setTimeout(() => resolve(42), 10));
p.then(value => console.log("got", value)).catch(err => console.error(err));
```

`async/await` is nicer syntax for the same thing. Inside an `async` function, `await promise` pauses *that
function* (not the whole program) until the promise settles, then gives you the value or throws the error:

```javascript norun
async function loadProfile() {
  try {
    const res = await fetch("/api/me");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("could not load profile:", err.message);
    return null;
  }
}
```

**The event loop** is the scheduler that makes this work:

```text
  call stack (runs your synchronous code to the end)
        |
        v  when the stack is empty:
  1. run ALL microtasks  (promise callbacks, code after await)
  2. run ONE macrotask   (setTimeout/setInterval callbacks, I/O, UI events)
  3. repeat
```

That is why a resolved promise's `.then` runs before a `setTimeout(..., 0)` callback.

**fetch** is the browser's (and Node 18+'s) function for HTTP requests. It returns a promise of a `Response`. Two
details trip everyone up: it **does not reject on HTTP errors** like 404 or 500 (check `res.ok`), and the body must
be read with another await: `await res.json()`.

To run independent tasks at the same time use `Promise.all([...])` (fails fast if any fails) or
`Promise.allSettled([...])` (waits for all and reports each outcome).

## Real-world analogy

Ordering at a busy fuchka stall: you pay and receive a token (the promise). You do not stand frozen at the counter;
you chat with friends (other code runs). When your number is called (the promise resolves), you collect your plate
(`then` / `await`). If they run out of tamarind water, they call your number to say so (rejection) and you choose
something else (`catch`). The stall owner calling numbers in order is the event loop.

## Code example

Runnable in Node: simulated API calls with delays, sequential versus parallel, and error handling.

```javascript
const delay = (ms, value, fail = false) =>
  new Promise((resolve, reject) =>
    setTimeout(() => (fail ? reject(new Error(value)) : resolve(value)), ms));

const getUser = id => delay(50, { id, name: "Rina" });
const getCourses = id => delay(50, ["CS101", "MATH201"]);
const getGrades = id => delay(50, null, true).catch(() => "grades unavailable");

async function sequential() {
  const start = Date.now();
  const user = await getUser(1);
  const courses = await getCourses(1);
  return { user: user.name, courses, ms: Date.now() - start };
}

async function parallel() {
  const start = Date.now();
  const [user, courses, grades] = await Promise.all([getUser(1), getCourses(1), getGrades(1)]);
  return { user: user.name, courses, grades, ms: Date.now() - start };
}

async function main() {
  const s = await sequential();
  console.log("sequential took about", Math.round(s.ms / 50) * 50, "ms");
  const p = await parallel();
  console.log("parallel took about", Math.round(p.ms / 50) * 50, "ms", p.grades);

  try {
    await delay(10, "server returned 500", true);
  } catch (err) {
    console.log("caught:", err.message);
  }

  const results = await Promise.allSettled([getUser(2), delay(10, "timeout", true)]);
  console.log(results.map(r => r.status));
}

main();
```

## Step-by-step walkthrough

1. `delay` wraps `setTimeout` in a promise: after `ms` milliseconds it resolves with `value`, or rejects with an
   `Error` when `fail` is true. This is how you "promisify" callback-based APIs.
2. `getGrades` always fails, but its own `.catch` turns the failure into a fallback value - so `Promise.all` does not
   reject because of it.
3. `sequential` awaits one call, then the next: total time is the **sum** (about 100 ms).
4. `parallel` starts all three before awaiting, so total time is the **longest** single call (about 50 ms). For
   independent requests, this is a free speed-up.
5. The `try/catch` around `await` handles a rejection exactly like a thrown error.
6. `Promise.allSettled` never rejects; it reports `fulfilled` or `rejected` for each promise, useful for dashboards
   where one widget failing should not blank the whole page.

## Another worked example

The first example ran several calls once. Real networks also fail **for a moment**, so this one retries a failing
call, waiting a little longer each time (**exponential backoff**). Here `await` inside a loop is exactly right,
because each attempt must finish before the next one starts.

```javascript
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function flakyService(failures) {
  let calls = 0;
  return async () => {
    calls += 1;
    if (calls <= failures) throw new Error(`network down (call ${calls})`);
    return `data after ${calls} calls`;
  };
}

async function retry(task, attempts, delayMs) {
  for (let i = 1; i <= attempts; i++) {
    try {
      return await task();
    } catch (err) {
      if (i === attempts) throw err;
      console.log(`${err.message} - retrying in ${delayMs} ms`);
      await sleep(delayMs);
      delayMs *= 2;
    }
  }
}

async function main() {
  console.log(await retry(flakyService(2), 4, 10));
  try {
    await retry(flakyService(5), 3, 10);
  } catch (err) {
    console.log("gave up:", err.message);
  }
}

main();
```

What is new here:

* `retry` receives a **function**, not a promise. A promise has already started and cannot be run again.
* `return await task()` matters: without `await`, a rejection would skip the `catch` block inside the loop.
* The first call prints `network down (call 1) - retrying in 10 ms`, then
  `network down (call 2) - retrying in 20 ms`, then `data after 3 calls`.
* The second service fails too often: two retry lines are printed again and then
  `gave up: network down (call 3)`.
* Retry only operations that are safe to repeat, and always set a maximum number of attempts.

## Common mistakes

* **Forgetting `await`.** `const data = fetch(url);` gives you a Promise, not data. The bug shows up as
  `[object Promise]` or `undefined` properties.
* **`await` inside `forEach`.** `forEach` ignores the returned promises, so the code after the loop runs before the
  work finishes. Use `for...of` (sequential) or `Promise.all(items.map(...))` (parallel).
* **Not checking `res.ok`.** A 404 HTML error page then fails in `res.json()` with a confusing parse error.
* **Unhandled rejections.** Every promise chain needs a `catch` somewhere; in Node an unhandled rejection crashes
  the process.
* **Accidental sequential code.** Awaiting independent requests one by one makes pages slow.
* **Mixing up async and parallel.** JavaScript does not run your functions on several CPU cores; it overlaps
  *waiting*, which is what network-heavy apps need.

## Try it yourself

Three short drills. Run each one with `node`.

1. **Predict first.** Print `A` synchronously, schedule `B` with `setTimeout(..., 0)`, schedule `C` with
   `queueMicrotask`, then print `D`. *Expected:* `A D C B`, one per line.
2. **Total time.** Make three delays of 30, 60 and 90 ms. Await them one by one, then together with `Promise.all`,
   and measure both with `Date.now()`. *Expected:* about `180` ms and about `90` ms.
3. **Partial failure.** Give `Promise.allSettled` two resolving and one rejecting promise and print how many
   fulfilled. *Expected:* `2`.

Say the order of the output aloud before you run the code; the places where you guess wrong are the places to
study.

## Mini assignment

Write `fetchWithTimeout(promise, ms)` that resolves with the promise's value, or rejects with
`new Error("timeout")` if it takes longer than `ms` (hint: `Promise.race` with a delayed rejection). Test it with
`delay(100, "slow")` and timeouts of 50 and 200. Then rewrite a `forEach` + `await` loop of your own into both a
sequential `for...of` and a parallel `Promise.all` version, and measure the difference with `Date.now()`.

## Summary

* Promises represent future values; `async/await` lets you write asynchronous code that reads top to bottom.
* The event loop runs synchronous code, then all microtasks (promises), then one macrotask (timers, I/O).
* Use `Promise.all` for independent work in parallel and `allSettled` when partial failure is acceptable.
* `fetch` resolves on HTTP errors - always check `res.ok`, then `await res.json()`.
* Next: catching type mistakes before they run with **TypeScript**.
