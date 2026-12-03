---
id: fs-testing-basics
title: "Testing Basics: the Pyramid and Arrange-Act-Assert"
module: fs-testing
order: 1
difficulty: intermediate
minutes: 40
language: javascript
prerequisites: [fs-rest]
objectives:
  - Explain why automated tests exist and what each level of the test pyramid is for.
  - Tell unit, integration and end-to-end tests apart and choose the right one for a bug.
  - Write a readable test with the Arrange-Act-Assert structure.
  - Recognise the same test written in JUnit 5, pytest and Vitest.
challenges: [fs-testing-ch-slugify-green, fs-testing-ch-pagination-mission]
quiz:
  - type: choice
    question: In a healthy test pyramid, which kind of test do you have the MOST of?
    options:
      - "End-to-end tests that click through the real UI"
      - "Manual tests done by a tester before each release"
      - "Fast unit tests that check one function or class in isolation"
      - "Load tests"
    answer: 2
    explanation: Unit tests are cheap to write, run in milliseconds and point straight at the broken code, so they form the wide base. End-to-end tests are valuable but slow and fragile, so you keep a few for the critical journeys.
  - type: choice
    question: "A test starts the Spring Boot app with a real (test) database and sends POST /api/orders. What kind of test is it?"
    options: ["Unit test", "Integration test", "End-to-end test", "Smoke test of the browser"]
    answer: 1
    explanation: It checks that several real parts (controller, service, repository, database) work together, but without a browser. That is an integration test.
  - type: output
    question: This "test" checks an add function. What does it print?
    code: |
      function add(a, b) { return a + b; }
      console.log(add("2", 3) === 5 ? "PASS" : "FAIL");
    answer: "FAIL"
    explanation: '"2" + 3 is the string "23" in JavaScript, and "23" === 5 is false. A tiny test like this catches a value arriving from a form as text instead of a number.'
  - type: choice
    question: What belongs in the Assert part of a test?
    options:
      - "Creating the objects the test needs"
      - "Calling the code under test"
      - "Checking that the result (or the observable effect) is what you expected"
      - "Printing debug output"
    answer: 2
    explanation: Arrange prepares, Act does exactly one thing, Assert verifies. Keeping them separate makes a failing test easy to read.
  - type: choice
    question: A test passes on your laptop but fails on CI about one time in ten. What is this called and what should you do?
    options:
      - "A flaky test - find the hidden dependency (time, order, randomness, network) and remove it"
      - "A slow test - delete it"
      - "Normal behaviour - just press re-run"
      - "A compile error - upgrade the JDK"
    answer: 0
    explanation: Flaky tests usually depend on the current time, test order, shared data or a real network call. Re-running hides the problem and teaches the team to ignore red builds.
exercise:
  prompt: >
    The password rules are - at least 8 characters, at least one digit and at least one uppercase letter.
    Two of the five tests below fail. Fix `isStrongPassword` (do not touch the tests) so every line prints PASS.
  language: javascript
  starter: |
    function isStrongPassword(pw) {
      return pw.length > 8 && /[0-9]/.test(pw);
    }

    function test(name, fn) {
      try { fn(); console.log("PASS " + name); }
      catch (e) { console.log("FAIL " + name + " - " + e.message); }
    }
    function expectEqual(actual, expected) {
      if (actual !== expected) throw new Error("expected " + expected + " but got " + actual);
    }

    test("accepts a strong password", () => expectEqual(isStrongPassword("Secret123"), true));
    test("rejects a short password", () => expectEqual(isStrongPassword("Ab1"), false));
    test("exactly 8 characters is enough", () => expectEqual(isStrongPassword("Abcdefg1"), true));
    test("requires a digit", () => expectEqual(isStrongPassword("Abcdefghij"), false));
    test("requires an uppercase letter", () => expectEqual(isStrongPassword("secret123"), false));
  expectedOutput: |
    PASS accepts a strong password
    PASS rejects a short password
    PASS exactly 8 characters is enough
    PASS requires a digit
    PASS requires an uppercase letter
  hint: '"At least 8" means >= 8, not > 8. And add a second regular expression check for /[A-Z]/.'
  solution: |
    function isStrongPassword(pw) {
      return pw.length >= 8 && /[0-9]/.test(pw) && /[A-Z]/.test(pw);
    }

    function test(name, fn) {
      try { fn(); console.log("PASS " + name); }
      catch (e) { console.log("FAIL " + name + " - " + e.message); }
    }
    function expectEqual(actual, expected) {
      if (actual !== expected) throw new Error("expected " + expected + " but got " + actual);
    }

    test("accepts a strong password", () => expectEqual(isStrongPassword("Secret123"), true));
    test("rejects a short password", () => expectEqual(isStrongPassword("Ab1"), false));
    test("exactly 8 characters is enough", () => expectEqual(isStrongPassword("Abcdefg1"), true));
    test("requires a digit", () => expectEqual(isStrongPassword("Abcdefghij"), false));
    test("requires an uppercase letter", () => expectEqual(isStrongPassword("secret123"), false));
---

## Why it matters

Every time you change code you risk breaking something that used to work. Without tests, the only way to know is to
click through the whole application by hand - and nobody does that properly at six in the evening before a release.
An **automated test** is a small program that runs your code with known inputs and checks the result. A good test
suite lets you refactor without fear, documents how the code is supposed to behave, and turns "a customer found a
bug" into "CI found a bug two minutes after the push".

Interviewers ask about testing because it separates people who can *write* code from people who can *maintain* it.
A portfolio project with a real test folder stands out immediately.

## The simple explanation

A test answers one question: *"if I do this, do I get that?"* Most tests follow three steps, called
**Arrange-Act-Assert (AAA)**:

1. **Arrange** - prepare the inputs and objects (a cart with two items).
2. **Act** - call the one thing you are testing (`cart.total()`).
3. **Assert** - compare the result with what you expected (`540`).

Tests come in three sizes, usually drawn as the **test pyramid**:

```text
            /\
           /E2E\        few   - real browser + real backend + real DB, a whole user journey
          /------\               slow (seconds-minutes), fragile, but closest to the user
         /  Integ \     some  - several real parts together: controller + service + DB,
        /----------\             or a React page + its hooks, no browser automation
       /    Unit    \   many  - one function or class, no network, no database
      /--------------\           milliseconds each, pinpoint the exact broken line
```

* **Unit tests** check one small piece in isolation. They are fast, so you can have hundreds.
* **Integration tests** check that pieces fit together: the SQL really returns what the repository expects, the
  endpoint really serialises the JSON you documented.
* **End-to-end (E2E) tests** drive the real application like a user would (Playwright, Cypress). They catch
  wiring mistakes nothing else can, but each one is slow, so keep them for critical journeys such as
  "sign up, log in, place an order".

## Real-world analogy

Think of building a bus. A unit test is checking each brake pad on a bench before it is fitted. An integration test
is checking that the brake pedal, the hydraulic line and the pads stop a wheel together. An end-to-end test is a
driver taking the finished bus around the depot with passengers' weight in it. You would never skip the test drive -
but if you only did test drives, every faulty brake pad would be found by a driver, slowly and expensively, and you
would still not know *which* pad was bad.

## Code example

Real projects use a test framework, but a framework is just a convenient wrapper around this idea. Here is a
tiny hand-made test runner so you can see the mechanics - press **Run**:

```javascript
function test(name, fn) {
  try { fn(); console.log(`PASS ${name}`); }
  catch (e) { console.log(`FAIL ${name} - ${e.message}`); }
}
function expectEqual(actual, expected) {
  if (actual !== expected) throw new Error(`expected ${expected} but got ${actual}`);
}

// code under test: money is kept in cents to avoid floating point surprises
function cartTotal(items, couponPercent = 0) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return Math.round(subtotal * (100 - couponPercent) / 100);
}

test("empty cart costs nothing", () => {
  expectEqual(cartTotal([]), 0);
});

test("adds price times quantity", () => {
  const items = [{ price: 250, qty: 2 }, { price: 100, qty: 1 }];   // Arrange
  const total = cartTotal(items);                                    // Act
  expectEqual(total, 600);                                           // Assert
});

test("applies a 10% coupon", () => {
  expectEqual(cartTotal([{ price: 600, qty: 1 }], 10), 540);
});

test("a coupon can never make the total negative", () => {
  expectEqual(cartTotal([{ price: 600, qty: 1 }], 120), 0);
});
```

The last test fails - and that is the point. It documents a rule nobody implemented yet: a 120% coupon (a typo
by an admin) would pay the customer money.

The same unit test in the three frameworks you will meet in this track (they need a project set up, so they do not
run here):

```java norun
// JUnit 5 - src/test/java/shop/CartTest.java, run with: mvn test
class CartTest {
    @Test
    void appliesTenPercentCoupon() {
        Cart cart = new Cart(List.of(new Item("pen", 250, 2), new Item("pad", 100, 1)));  // Arrange
        long total = cart.totalCents(10);                                                // Act
        assertEquals(540, total);                                                        // Assert
    }
}
```

```python norun
# pytest - tests/test_cart.py, run with: pytest
import pytest
from shop.cart import cart_total

@pytest.mark.parametrize("items, coupon, expected", [
    ([], 0, 0),
    ([(250, 2), (100, 1)], 0, 600),
    ([(600, 1)], 10, 540),
])
def test_cart_total(items, coupon, expected):
    assert cart_total(items, coupon) == expected
```

```javascript norun
// Vitest - src/cart.test.ts, run with: npx vitest
import { describe, it, expect } from "vitest";
import { cartTotal } from "./cart";

describe("cartTotal", () => {
  it("applies a 10% coupon", () => {
    expect(cartTotal([{ price: 600, qty: 1 }], 10)).toBe(540);
  });
});
```

## Step-by-step walkthrough

1. `test(name, fn)` runs one test function. If the function throws, the test failed; otherwise it passed. JUnit,
   pytest and Vitest all work this way under the hood - an assertion is simply code that throws on mismatch.
2. `expectEqual` is our **assertion**. Its error message says *expected X but got Y*, which is exactly the
   information you need when a test turns red. Good assertion messages save hours.
3. The "adds price times quantity" test shows AAA with one line per step. Most tests should be this short.
4. Each test is **independent**: it builds its own data. A test that relies on another test running first will
   break the day someone runs them in a different order.
5. The failing coupon test shows the habit called **test-first bug fixing**: when you find a bug, first write a test
   that reproduces it (red), then fix the code (green). The test then guards against the bug returning.
6. The pytest version uses `parametrize` to run one test body with several input rows. JUnit has
   `@ParameterizedTest` and Vitest has `it.each` for the same idea - use them when only the data changes.

## Common mistakes

* **Testing the implementation instead of the behaviour.** Assert on what the function returns or what the user
  sees, not on which private helper it called. Otherwise every refactor breaks the tests even when nothing is wrong.
* **Several acts in one test.** If a test registers, logs in, edits a profile and deletes it, the name cannot say
  what failed. One behaviour per test.
* **No edge cases.** Empty lists, zero, negative numbers, the exact boundary ("at least 8"), very large values and
  duplicates are where bugs live. The happy path alone proves little.
* **Flaky tests.** Depending on the current date, random numbers, test order or a real external API makes tests
  fail "sometimes". Inject the clock, fix the random seed, reset data per test.
* **Chasing 100% coverage.** Coverage tells you which lines ran, not whether you checked anything. A test without a
  meaningful assertion raises coverage and catches nothing.
* **An upside-down pyramid** (an "ice-cream cone"): mostly slow UI tests and few unit tests. The suite takes forty
  minutes, fails randomly and nobody trusts it.

## Mini assignment

Pick a project of yours and list five behaviours it must have (for example "an empty search returns all products").
For each, decide whether it deserves a unit, integration or end-to-end test and write down why. Then write the unit
tests for at least two of them using your stack's framework - JUnit 5 for Spring Boot (`mvn test`), pytest for
Django/Python, Vitest for a Vite React app. Make one test fail on purpose and read the failure message: could a
teammate understand the problem from the message alone?

## Summary

* Automated tests run your code with known inputs and check the result, so changes are safe and bugs are found early.
* The pyramid: many fast unit tests, some integration tests, a few end-to-end tests for critical journeys.
* Write tests as Arrange-Act-Assert, one behaviour per test, with clear names and assertion messages.
* Test the edges - empty, zero, boundaries, big values - and keep tests independent and deterministic.
* Next: replacing slow or unpredictable dependencies with **test doubles**, and testing REST endpoints and React
  components.
