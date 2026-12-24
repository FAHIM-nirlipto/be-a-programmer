---
id: qa-pytest
title: "Pytest: Fixtures, Parametrisation and Readable Tests"
module: qa-pytest
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [qa-test-design]
objectives:
  - Write and run pytest tests with plain assert statements and read the failure output.
  - Share setup and teardown with fixtures (including yield fixtures and scopes) and conftest.py.
  - Turn a test-design table into one parametrised test.
  - Organise a suite with markers, test ids and pytest.raises for expected exceptions.
challenges: [qa-pytest-ch-fixture-order]
projects: [qa-api-test-suite, qa-regression-suite]
quiz:
  - type: choice
    question: Which file name will pytest discover by default?
    options: ["students_check.py", "test_students.py", "StudentsTest.java", "students.test"]
    answer: 1
    explanation: By default pytest collects files named test_*.py or *_test.py, and inside them functions named test_*.
  - type: choice
    question: What does the code after `yield` in a fixture do?
    options:
      - "It never runs"
      - "It runs after the test finishes (teardown), even if the test failed"
      - "It runs before the test"
      - "It becomes the test's return value"
    answer: 1
    explanation: Code before yield is setup, the yielded value goes to the test, and code after yield is teardown.
  - type: output
    question: This mimics @pytest.mark.parametrize with a loop. What does it print?
    code: |
      def slug(text):
          return "-".join(text.lower().split())

      cases = [("Hello World", "hello-world"), ("  Dhaka  City ", "dhaka-city"), ("A", "a")]
      print(sum(slug(given) == expected for given, expected in cases), "of", len(cases), "passed")
    answer: "3 of 3 passed"
    explanation: split() with no arguments drops extra whitespace, so all three cases produce the expected slug.
  - type: choice
    question: How do you assert that a function raises ValueError for a negative amount?
    options:
      - "assert withdraw(-5) == ValueError"
      - "with pytest.raises(ValueError): withdraw(-5)"
      - "try: withdraw(-5) except: pass"
      - "assert raises(withdraw(-5))"
    answer: 1
    explanation: pytest.raises fails the test if the expected exception is NOT raised, and can also check the message with match=.
  - type: output
    question: A yield fixture is a generator. What does this print?
    code: |
      log = []

      def cart_fixture():
          log.append("setup")
          yield "cart"
          log.append("teardown")

      fixture = cart_fixture()
      value = next(fixture)
      log.append(f"test uses {value}")
      next(fixture, None)
      print(", ".join(log))
    answer: "setup, test uses cart, teardown"
    explanation: The first next() runs up to yield, the test works with the yielded value, and the second next() resumes the function after yield.
  - type: choice
    question: A session-scoped fixture returns a list of users. One test removes a user, and another test fails only when it runs after that one. What is the best fix?
    options:
      - "Reorder the files so the failing test runs first"
      - "Give every test its own data, for example by making the fixture function-scoped"
      - "Add automatic retries to the failing test"
      - "Mark the failing test as slow"
    answer: 1
    explanation: The tests share a mutable object. Reordering hides the problem until the order changes again.
exercise:
  prompt: >
    Complete `run_parametrized(test_name, func, cases)`: for each `(case_id, args, expected)` call `func(*args)` and
    print `<test_name>[<case_id>] PASSED` or `... FAILED (got X)` - the same report format pytest uses.
  language: python
  starter: |
    def run_parametrized(test_name, func, cases):
        # TODO
        pass

    def vat(amount, rate=0.15):
        return round(amount * rate, 2)

    run_parametrized("test_vat", vat, [
        ("zero", (0,), 0),
        ("normal", (200,), 30.0),
        ("custom-rate", (100, 0.05), 5.0),
        ("wrong-expectation", (10,), 1.0),
    ])
  expectedOutput: |
    test_vat[zero] PASSED
    test_vat[normal] PASSED
    test_vat[custom-rate] PASSED
    test_vat[wrong-expectation] FAILED (got 1.5)
  hint: "for case_id, args, expected in cases: actual = func(*args); print a line depending on actual == expected."
  solution: |
    def run_parametrized(test_name, func, cases):
        for case_id, args, expected in cases:
            actual = func(*args)
            if actual == expected:
                print(f"{test_name}[{case_id}] PASSED")
            else:
                print(f"{test_name}[{case_id}] FAILED (got {actual})")

    def vat(amount, rate=0.15):
        return round(amount * rate, 2)

    run_parametrized("test_vat", vat, [
        ("zero", (0,), 0),
        ("normal", (200,), 30.0),
        ("custom-rate", (100, 0.05), 5.0),
        ("wrong-expectation", (10,), 1.0),
    ])
---

## Why it matters

Python is the most popular language for test automation after Java, and **pytest** is its standard test framework. It
runs everything from unit tests to API suites to Selenium and Playwright UI tests. Its strengths - plain `assert`,
powerful fixtures, parametrisation and a huge plugin ecosystem - let a QA engineer write many meaningful tests with
little code. If you build the API test suite project in this track, you will build it with pytest.

## The simple explanation

A pytest test is just a function whose name starts with `test_`, in a file named `test_*.py`, using a normal `assert`.
When an assert fails, pytest shows the values on both sides - no special assertion methods needed.

```python norun
# test_pricing.py
from pricing import final_price

def test_discount_applied_for_members():
    assert final_price(1000, member=True) == 900
```

Run with `pytest` (all tests), `pytest -v` (verbose), `pytest -k discount` (name filter), `pytest -x` (stop at first
failure), `pytest --lf` (only last failures).

**Fixtures** provide what tests need - data, a database connection, an API client, a logged-in browser. A test asks
for a fixture by naming it as a parameter. A fixture that uses `yield` runs **setup** before the test and **teardown**
after it, even if the test fails:

```python norun
import pytest

@pytest.fixture
def cart():
    c = Cart()             # setup
    yield c                # the test runs here and receives c
    c.clear()              # teardown
```

The **scope** decides how often a fixture is created: `function` (default, every test), `module`, `session` (once for
the whole run - good for expensive logins). Fixtures shared by many files go in `conftest.py`, which pytest loads
automatically.

**Parametrisation** turns a test-design table into one test with many cases:

```python norun
@pytest.mark.parametrize("score, expected", [(59, 0), (60, 10), (79, 10), (80, 25), (100, 25)],
                         ids=["below-60", "at-60", "at-79", "at-80", "max"])
def test_discount_percent(score, expected):
    assert discount_percent(score) == expected
```

**Markers** label tests (`@pytest.mark.smoke`, `@pytest.mark.slow`) so you can run subsets (`pytest -m smoke`).
`pytest.raises` checks expected exceptions.

## Real-world analogy

Fixtures are like a restaurant's mise en place. Before service, the cook prepares chopped onions, sauces and clean
plates (setup); every dish (test) simply takes what it needs; after service everything is cleaned (teardown). Some
things are prepared fresh for every dish (function scope), some once for the whole evening (session scope). No cook
should start a dish by washing yesterday's pans.

## Code example

A realistic pytest file for a small bank-account module. It needs pytest installed (`pip install pytest`), so it is
marked `norun`; save both parts and run `pytest -v`.

```python norun
# account.py
class InsufficientFunds(Exception):
    pass

class Account:
    def __init__(self, owner, balance=0):
        if balance < 0:
            raise ValueError("opening balance cannot be negative")
        self.owner, self.balance = owner, balance

    def withdraw(self, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        if amount > self.balance:
            raise InsufficientFunds(f"balance {self.balance} is less than {amount}")
        self.balance -= amount
        return self.balance
```

```python norun
# test_account.py
import pytest
from account import Account, InsufficientFunds

@pytest.fixture
def account():
    return Account("Rina", balance=1000)

def test_withdraw_reduces_balance(account):
    assert account.withdraw(300) == 700

@pytest.mark.parametrize("amount, remaining", [(1, 999), (999, 1), (1000, 0)],
                         ids=["min", "just-below-balance", "whole-balance"])
def test_withdraw_boundaries(account, amount, remaining):
    assert account.withdraw(amount) == remaining

@pytest.mark.parametrize("amount", [0, -50])
def test_withdraw_rejects_non_positive(account, amount):
    with pytest.raises(ValueError, match="positive"):
        account.withdraw(amount)

def test_cannot_overdraw(account):
    with pytest.raises(InsufficientFunds):
        account.withdraw(1001)
    assert account.balance == 1000          # state unchanged after the failure

def test_negative_opening_balance():
    with pytest.raises(ValueError):
        Account("Karim", balance=-1)
```

The same idea without pytest, runnable right here - a reminder that a test is just code that compares actual with
expected:

```python
class Account:
    def __init__(self, balance):
        self.balance = balance
    def withdraw(self, amount):
        if amount <= 0 or amount > self.balance:
            raise ValueError("invalid amount")
        self.balance -= amount
        return self.balance

for amount, expected in [(1, 999), (1000, 0), (1001, "error"), (0, "error")]:
    acc = Account(1000)                  # fresh "fixture" for every case
    try:
        actual = acc.withdraw(amount)
    except ValueError:
        actual = "error"
    print(f"withdraw({amount}) -> {actual!r:8} {'PASSED' if actual == expected else 'FAILED'}")
```

## Step-by-step walkthrough

1. The `account` fixture creates a fresh account with 1000 for **every** test, so tests cannot affect each other.
2. `test_withdraw_reduces_balance` is the happy path with a plain assert.
3. `test_withdraw_boundaries` is a boundary-value table in one test; the `ids` make the report readable
   (`test_withdraw_boundaries[whole-balance]`).
4. `pytest.raises(ValueError, match="positive")` checks both the exception type and its message.
5. `test_cannot_overdraw` also verifies that a failed withdrawal leaves the balance unchanged - checking side effects is
   what separates good tests from shallow ones.
6. The runnable version shows the same structure by hand: a fresh object per case (a fixture), a table of inputs and
   expected outcomes (parametrisation), and expected exceptions mapped to `"error"`.

## Another worked example

A payment function retries when the gateway times out. A real gateway cannot be asked to time out on demand, so the
test passes in a **fake** one that answers from a script. This version runs without pytest.

```python
class FakeGateway:
    def __init__(self, replies):
        self.replies = list(replies)
        self.calls = []

    def charge(self, amount):
        self.calls.append(amount)
        reply = self.replies.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return reply

def pay(gateway, amount, attempts=3):
    if amount <= 0:
        raise ValueError("amount must be positive")
    for attempt in range(1, attempts + 1):
        try:
            return f"{gateway.charge(amount)} on attempt {attempt}"
        except TimeoutError:
            pass
    return "gave up"

cases = {
    "first-try": (["paid"], 500),
    "one-timeout": ([TimeoutError(), "paid"], 500),
    "gateway-down": ([TimeoutError()] * 3, 500),
    "bad-amount": ([], 0),
}
for case_id, (replies, amount) in cases.items():
    gateway = FakeGateway(replies)          # fresh fake, like a function-scoped fixture
    try:
        result = pay(gateway, amount)
    except ValueError as error:
        result = f"ValueError: {error}"
    print(f"{case_id:13} calls={len(gateway.calls)} -> {result}")
```

What is new here:

* The fake records every call, so the test can check **how often** the gateway was used, not only the result.
* The output shows `calls=1 -> paid on attempt 1`, `calls=2 -> paid on attempt 2`, `calls=3 -> gave up` and, for the
  bad amount, `calls=0 -> ValueError: amount must be positive`.
* `calls=0` proves that invalid input never reaches the gateway.
* A real payment must not be retried blindly: a timeout does not prove that no money moved. Ask how the gateway
  prevents a double charge (usually an idempotency key).

## Common mistakes

* **Tests that share state** through module-level objects. Use function-scoped fixtures for anything mutable.
* **Copy-pasted tests** that differ only in data - use `parametrize`.
* **Catching exceptions manually** with try/except and forgetting to fail when nothing is raised. Use `pytest.raises`.
* **Asserting too little** (`assert response`) or too much in one test. One behaviour per test, with precise asserts.
* **Session-scoped fixtures returning mutable objects** that tests modify - one test then breaks another.
* **Hidden network or time dependencies** in unit tests. Fake them, or mark such tests and run them separately.

## Try it yourself

Three short drills, from easy to harder.

1. **Discovery.** Which of `test_login.py`, `login_test.py` and `check_login.py` does pytest collect by default?
   *Expected:* the first two.
2. **Parametrise VAT.** Write one parametrised test for the pairs `(0, 0)`, `(100, 15.0)` and `(200, 30.0)` using the
   `vat` function from the exercise, and run `pytest -v`. *Expected:* three `PASSED` lines and `3 passed`.
3. **Two timeouts.** In the worked example above, add the case `"two-timeouts"` with two `TimeoutError()` replies and
   then `"paid"`. *Expected:* `calls=3 -> paid on attempt 3`.

When a test needs something slow or unreliable, ask what a fake of it must record.

## Mini assignment

Write a `discount.py` module implementing the course-fee discount rules from the fundamentals challenge, then a
`test_discount.py` with: a fixture providing a standard fee, a parametrised boundary test with readable ids for scores
-1, 0, 59, 60, 79, 80, 100, 101, a `pytest.raises` test for invalid scores and a `@pytest.mark.smoke` happy-path test.
Run `pytest -v`, then `pytest -m smoke`, and break the code on purpose to read pytest's failure output.

## Summary

* pytest tests are plain functions with plain `assert`s in `test_*.py` files.
* Fixtures supply setup and teardown (`yield`), with scopes and shared `conftest.py` files.
* `@pytest.mark.parametrize` turns test-design tables into readable, data-driven tests.
* `pytest.raises` checks expected exceptions; markers select subsets of the suite.
* Keep tests independent, precise and focused on one behaviour each.
