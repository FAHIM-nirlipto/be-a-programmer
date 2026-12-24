---
id: qa-fundamentals
title: "Software Testing Fundamentals: What, Why and How Much"
module: qa-fundamentals
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: []
objectives:
  - Explain the difference between an error, a defect (bug) and a failure.
  - Describe verification vs validation, and static vs dynamic testing.
  - Place unit, integration, system and acceptance tests in the testing pyramid.
  - Apply the core testing principles - exhaustive testing is impossible, defects cluster, early testing saves money.
challenges: [qa-fundamentals-ch-catch-the-discount-bug]
projects: [qa-regression-suite]
quiz:
  - type: choice
    question: A developer misreads the requirement (error), writes the wrong condition (defect), and a customer is charged twice (failure). Which one does testing directly observe?
    options: ["The error", "The defect", "The failure", "None of them"]
    answer: 2
    explanation: Dynamic testing observes failures - wrong behaviour when the software runs. Debugging then finds the defect; reviews can catch errors and defects earlier.
  - type: choice
    question: Which statement best describes "testing shows the presence of defects, not their absence"?
    options:
      - "If all tests pass, the software has no bugs"
      - "Tests can prove bugs exist, but passing tests only reduce the risk that undiscovered bugs remain"
      - "Testing is useless"
      - "Only manual testing finds bugs"
    answer: 1
    explanation: No finite set of tests can prove correctness. Good testing lowers risk; it does not give a guarantee.
  - type: output
    question: What does this tiny test print?
    code: |
      def add_vat(price):
          return price * 1.15

      actual = round(add_vat(200), 2)
      expected = 230.0
      print("PASS" if actual == expected else f"FAIL: expected {expected}, got {actual}")
    answer: "PASS"
    explanation: 200 * 1.15 is 229.99999999999997 in floating point, but rounding to 2 decimals gives 230.0, which matches.
  - type: choice
    question: In the testing pyramid, which kind of test should you usually have the MOST of?
    options: ["End-to-end UI tests", "Manual exploratory sessions", "Unit tests", "Acceptance tests"]
    answer: 2
    explanation: Unit tests are fast, cheap and precise. UI end-to-end tests are valuable but slow and brittle, so you keep fewer of them.
  - type: choice
    question: "Verification asks \"are we building the product right?\". What does validation ask?"
    options:
      - "Is the code formatted correctly?"
      - "Are we building the right product - does it meet the user's real needs?"
      - "Did the build pass?"
      - "Is the database valid?"
    answer: 1
    explanation: Verification checks against the specification; validation checks against the user's actual needs.
  - type: output
    question: What does this print?
    code: |
      def fee(total):
          return 0 if total >= 1000 else 60

      print([fee(t) for t in (999, 1000, 1001)])
    answer: "[60, 0, 0]"
    explanation: 999 is below the limit so the fee is 60; 1000 and 1001 satisfy "1000 or more", so they ship free.
  - type: choice
    question: A regression suite has passed unchanged for a year while users keep reporting new bugs. What helps most?
    options:
      - "Run the same suite twice as often"
      - "Review the tests and add new ones for new risks, data and behaviour"
      - "Delete the suite because passing tests are useless"
      - "Stop accepting user reports"
    answer: 1
    explanation: Tests wear out. The same checks keep looking in the same places, so they must be refreshed as the product and its risks change.
exercise:
  prompt: >
    Complete the mini test runner. `check(name, actual, expected)` must print `PASS <name>` or
    `FAIL <name>: expected <expected>, got <actual>` and return True/False. The last line prints the summary.
  language: python
  starter: |
    def check(name, actual, expected):
        # TODO: print PASS/FAIL and return whether it passed
        return True

    def is_adult(age):
        return age > 18          # requirement: 18 and older are adults

    results = [
        check("age 30 is adult", is_adult(30), True),
        check("age 18 is adult", is_adult(18), True),
        check("age 5 is not adult", is_adult(5), False),
    ]
    print(f"{results.count(True)} passed, {results.count(False)} failed")
  expectedOutput: |
    PASS age 30 is adult
    FAIL age 18 is adult: expected True, got False
    PASS age 5 is not adult
    2 passed, 1 failed
  hint: "ok = actual == expected; print one of the two messages with an f-string; return ok."
  solution: |
    def check(name, actual, expected):
        ok = actual == expected
        if ok:
            print(f"PASS {name}")
        else:
            print(f"FAIL {name}: expected {expected}, got {actual}")
        return ok

    def is_adult(age):
        return age > 18          # requirement: 18 and older are adults

    results = [
        check("age 30 is adult", is_adult(30), True),
        check("age 18 is adult", is_adult(18), True),
        check("age 5 is not adult", is_adult(5), False),
    ]
    print(f"{results.count(True)} passed, {results.count(False)} failed")
---

## Why it matters

Every company that ships software ships bugs. The question is whether customers find them or the team does. A
payment charged twice, an exam result shown to the wrong student, a mobile banking app that crashes on older phones -
each costs money, trust and sometimes legal trouble. **Software testing** is the discipline of finding those problems
early and giving the team honest information about quality. QA engineers are not "people who click around"; they
design evidence that the product does what it should, and they build machines that keep checking it.

## The simple explanation

Some precise vocabulary first, because interviews and bug trackers use it:

* An **error** (mistake) is a human action: misunderstanding a requirement, a typo.
* A **defect** (bug, fault) is the wrong thing in the product: a wrong condition in the code, a missing field in a form.
* A **failure** is what users see when a defect is executed: wrong total, crash, error page.

**Testing** is any activity that evaluates the product to find defects and assess quality:

* **Static testing** examines without running: reviewing requirements, code reviews, linters.
* **Dynamic testing** runs the software with chosen inputs and compares actual with **expected results**.
* **Verification** - are we building the product *right* (does it match the specification)?
* **Validation** - are we building the *right product* (does it solve the user's problem)?

Test levels, from small to large, usually drawn as the **testing pyramid**:

```text
            /\        E2E / UI tests     - few: slow, brittle, but test the real user journey
           /  \
          /----\      Integration / API  - more: components talking to each other, DB, services
         /      \
        /--------\    Unit tests         - many: one function or class, fast and precise
```

Acceptance testing sits on top: users or product owners confirm the system meets their needs.

Seven classic **principles** worth remembering:

1. Testing shows the presence of defects, not their absence.
2. Exhaustive testing is impossible - so you choose tests by risk and technique.
3. Early testing saves time and money - a defect found in requirements costs far less than one found in production.
4. Defects cluster - a few modules usually contain most bugs.
5. Tests wear out (the "pesticide paradox") - repeating the same tests finds fewer new bugs; refresh them.
6. Testing is context dependent - a banking app and a game need different testing.
7. "No bugs found" does not mean useful - a bug-free product that solves the wrong problem still fails (validation).

## Real-world analogy

Testing software is like inspecting a new building before people move in. Reviewing the architect's drawings is
static testing - cheap, early, and it catches a staircase that leads into a wall. Checking each beam's strength is
unit testing; checking that plumbing connects to the water supply is integration testing; walking through the whole
building turning on taps and lights is system testing; the family walking through and saying "yes, this works for
us" is acceptance testing. You cannot test every possible use of every room - you prioritise by risk: fire exits and
electrics first.

## Code example

A minimal test runner shows the core idea behind every testing framework: run the code, compare the actual result
with the expected result, report clearly.

```python
def shipping_fee(order_total):
    """Requirement: orders of 1000 taka or more ship free; otherwise the fee is 60 taka."""
    if order_total > 1000:
        return 0
    return 60

cases = [
    ("small order", 250, 60),
    ("exactly 1000 ships free", 1000, 0),
    ("big order", 5000, 0),
    ("zero total", 0, 60),
]

passed = failed = 0
for name, total, expected in cases:
    actual = shipping_fee(total)
    if actual == expected:
        passed += 1
        print(f"PASS  {name}")
    else:
        failed += 1
        print(f"FAIL  {name}: input={total} expected={expected} actual={actual}")

print(f"\n{passed} passed, {failed} failed")
```

## Step-by-step walkthrough

1. The docstring is the **requirement**. Every test case must trace back to a requirement - otherwise what are you
   comparing against?
2. Each case has a name, an input and an **expected result** written *before* running the code. Deciding the expected
   result afterwards ("well, it returned 60, so 60 is right") is the most common beginner mistake.
3. The loop runs each case and compares actual against expected.
4. The case "exactly 1000 ships free" fails: the code uses `>` where the requirement says "1000 or more". This is a
   **defect**; the wrong fee at checkout would be the **failure**.
5. Notice which case found it - the one sitting exactly on the boundary. That is not luck; boundaries are where
   defects cluster, which the next lesson turns into a technique.
6. The summary line is what a CI system reads: any failure turns the build red.

## Another worked example

A discount function has a second kind of requirement: what it must **refuse**. For an invalid input, raising an error
is the correct behaviour, so the expected result of a negative test is the error itself.

```python
def apply_discount(total, percent):
    """Requirement: percent must be from 0 to 50. Any other value raises ValueError."""
    if percent > 50:
        raise ValueError("discount too large")
    return total - total * percent // 100

cases = [
    ("no discount",        1000,  0, 1000),
    ("ten percent",        1000, 10,  900),
    ("largest discount",   1000, 50,  500),
    ("above max rejected", 1000, 51, ValueError),
    ("negative rejected",  1000, -5, ValueError),
]

for name, total, percent, expected in cases:
    try:
        actual = apply_discount(total, percent)
    except ValueError:
        actual = ValueError
    if actual == expected:
        print(f"PASS  {name}")
    else:
        print(f"FAIL  {name}: got {actual}")
```

What is new here:

* A **negative test** expects a refusal. `ValueError` is stored in the table like any other expected result.
* `try`/`except` turns the raised error into a value the runner can compare, so one bad input does not stop the run.
* The output is four `PASS` lines followed by `FAIL  negative rejected: got 1050`.
* The defect is a **missing** condition: nothing checks `percent < 0`, so a "discount" of -5 makes the customer pay
  more. Reading the existing lines would not show it as easily as testing what should be refused.

## Common mistakes

* **Testing without expected results.** "It didn't crash" is not a test. Write the expected outcome first.
* **Only testing the happy path.** Real users type nothing, type too much, double-click, lose network.
* **Testing too late.** Waiting for a "finished" product makes every bug expensive. Review requirements and test as
  soon as something is runnable.
* **Treating automation as the goal.** Automation repeats checks; humans still design them and explore for new
  problems.
* **Vague bug claims.** "Checkout is broken" helps nobody - report steps, expected and actual results (see the Bug
  Reporting lesson).
* **Believing 100% passing means no bugs.** It means no *known* checks failed.

## Try it yourself

Three short exercises. Write your answer down before you check it.

1. **Name the thing.** Label each as error, defect or failure: (a) a developer misunderstands "1000 or more";
   (b) the code says `> 1000`; (c) a customer is charged 60 taka on a 1000 taka order.
   *Expected:* (a) error, (b) defect, (c) failure.
2. **Pick the level.** Which test level fits best: (a) one function that calculates a fee; (b) the order service
   saving to a real database; (c) the shop owner confirming the checkout works for her business?
   *Expected:* (a) unit, (b) integration, (c) acceptance.
3. **Fix and extend.** In the first code example change `>` to `>=`, add the case `("just below", 999, 60)` and run it.
   *Expected:* `5 passed, 0 failed`.

For every test you write, be able to say which requirement it checks.

## Mini assignment

Pick an everyday app you use (a ride-sharing app, a food delivery app or your university portal). Write ten test cases
for one feature - for example "apply a promo code" - with columns: id, title, preconditions, steps, test data,
expected result. Include at least three negative cases (invalid code, expired code, code used twice) and one boundary
case. Then mark which of your cases you would automate at the unit, API and UI level, and why.

## Summary

* Error (human mistake) -> defect (wrong thing in the product) -> failure (wrong behaviour observed).
* Static testing reviews without running; dynamic testing executes and compares actual with expected.
* Verification checks against the spec; validation checks against real user needs.
* Use the testing pyramid: many unit tests, fewer integration tests, few end-to-end tests.
* Exhaustive testing is impossible - test early, focus on risk, and expect defects to cluster.
