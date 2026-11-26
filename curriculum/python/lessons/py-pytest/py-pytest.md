---
id: py-pytest
title: Unit Testing with pytest
module: py-pytest
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [py-functions, py-exceptions, py-modules]
objectives:
  - Explain what a unit test is and why automated tests pay for themselves.
  - Write pytest tests with plain assert, run them and read the failure report.
  - Test exceptions with pytest.raises and many cases with @pytest.mark.parametrize.
  - Share setup with fixtures (including tmp_path) and organise a tests/ folder.
challenges: [py-pytest-ch-tiny-test-runner, py-pytest-ch-read-tests]
quiz:
  - type: choice
    question: Which functions does pytest collect as tests by default?
    options:
      - "Every function in every file"
      - "Functions named test_* in files named test_*.py or *_test.py"
      - "Only functions decorated with @test"
      - "Methods of classes that inherit from pytest.Test"
    answer: 1
    explanation: pytest discovers test_*.py / *_test.py files, then test_* functions and Test* classes inside them.
  - type: choice
    question: How do you check that `withdraw(-5)` raises ValueError?
    options:
      - "assert withdraw(-5) == ValueError"
      - "with pytest.raises(ValueError): withdraw(-5)"
      - "try: withdraw(-5) except: pass"
      - "pytest.expect(ValueError, withdraw)"
    answer: 1
    explanation: pytest.raises is a context manager; the test fails if the block does not raise that exception.
  - type: output
    question: This plain-Python test helper is run. What does it print?
    code: |
      def check(name, condition):
          print(("PASS " if condition else "FAIL ") + name)

      def add(a, b):
          return a + b

      check("adds", add(2, 2) == 4)
      check("floats", add(0.1, 0.2) == 0.3)
    answer: |
      PASS adds
      FAIL floats
    explanation: 0.1 + 0.2 is 0.30000000000000004. Compare floats with pytest.approx or math.isclose.
  - type: choice
    question: What is a fixture?
    options:
      - "A test that always passes"
      - "A function that prepares something a test needs; pytest injects its result when a test names it as a parameter"
      - "A broken test"
      - "A configuration file"
    answer: 1
    explanation: Fixtures provide setup (and teardown via yield) and are requested by parameter name.
  - type: choice
    question: A parametrize decorator lists 4 cases on one test function. How many test results does pytest report?
    options: ["1", "4", "It depends on the asserts", "0 - parametrized tests are skipped"]
    answer: 1
    explanation: Each parameter set becomes its own test item with its own id, e.g. test_grade[95-A].
exercise:
  prompt: >
    Below is a small function and a list of test functions using plain assert. Finish the runner loop so it calls
    each test, prints `PASS name` or `FAIL name: message` (catching AssertionError), and finally prints
    `2 passed, 1 failed`.
  language: python
  starter: |
    def slugify(title):
        return title.strip().lower().replace(" ", "-")


    def test_simple():
        assert slugify("Hello World") == "hello-world"


    def test_strips():
        assert slugify("  Python  ") == "python"


    def test_punctuation():
        assert slugify("Hi, there!") == "hi-there", "punctuation should be removed"


    tests = [test_simple, test_strips, test_punctuation]
    # TODO: run each test and print the results
  expectedOutput: |
    PASS test_simple
    PASS test_strips
    FAIL test_punctuation: punctuation should be removed
    2 passed, 1 failed
  hint: Loop over tests, call test() inside try, catch AssertionError as e and print e. Use test.__name__ for the name.
  solution: |
    def slugify(title):
        return title.strip().lower().replace(" ", "-")


    def test_simple():
        assert slugify("Hello World") == "hello-world"


    def test_strips():
        assert slugify("  Python  ") == "python"


    def test_punctuation():
        assert slugify("Hi, there!") == "hi-there", "punctuation should be removed"


    tests = [test_simple, test_strips, test_punctuation]
    passed = failed = 0
    for test in tests:
        try:
            test()
        except AssertionError as e:
            failed += 1
            print(f"FAIL {test.__name__}: {e}")
        else:
            passed += 1
            print(f"PASS {test.__name__}")
    print(f"{passed} passed, {failed} failed")
---

## Why it matters

Every time you change code you risk breaking something that used to work. Checking everything by hand after every
change is slow, boring and gets skipped. **Automated tests** are small programs that check your program - in
seconds, every time, on every machine, and in CI before code is merged.

Tests also change how you design code: functions that are easy to test are small, take inputs and return outputs.
Interviewers routinely ask how you would test something, and many take-home assignments are graded partly on tests.
In Python, **pytest** is the de-facto standard: plain `assert` statements, excellent failure messages and a huge
plugin ecosystem (coverage, Django, async, mocking).

## The simple explanation

* A **unit test** checks one small unit of behaviour: "`slugify('Hello World')` returns `'hello-world'`".
* With pytest a test is just a function whose name starts with `test_`, in a file whose name starts with `test_`.
  Inside, you use plain `assert`.
* You run `pytest` in the project folder. It **discovers** the tests, runs them and reports passes and failures. If
  an assert fails, pytest shows the values on both sides.
* Each test follows **Arrange - Act - Assert**: set up data, call the code, check the result.
* **Fixtures** prepare shared things (a temp folder, a database connection, sample data). **Parametrize** runs the
  same test with many inputs.

## Real-world analogy

A car factory does not wait for customers to discover broken brakes. Every car passes a test bench: the brakes are
pressed, the lights switched on, the doors slammed - the same checklist, automatically, for every car. If a new
supplier's part breaks the indicator, the bench catches it the same day. Your test suite is that bench; a
**fixture** is the rig that holds the car in place before each check.

## Code example

Project layout and the code under test:

```text
calc-project/
+-- pricing.py
+-- tests/
    +-- test_pricing.py
```

```python
# pricing.py
def apply_discount(price: float, percent: float) -> float:
    if not 0 <= percent <= 100:
        raise ValueError("percent must be between 0 and 100")
    return round(price * (100 - percent) / 100, 2)


def grade(score: int) -> str:
    if score >= 90:
        return "A"
    if score >= 75:
        return "B"
    return "C"

print(apply_discount(200, 15), grade(80))
```

The tests (these need pytest, so run them in your own terminal):

```python norun
# tests/test_pricing.py
import pytest
from pricing import apply_discount, grade


def test_discount_reduces_price():
    assert apply_discount(200, 15) == 170.0          # Arrange + Act + Assert in one line


def test_zero_discount_keeps_price():
    assert apply_discount(99.99, 0) == 99.99


def test_invalid_percent_raises():
    with pytest.raises(ValueError, match="between 0 and 100"):
        apply_discount(100, 120)


@pytest.mark.parametrize(
    ("score", "expected"),
    [(100, "A"), (90, "A"), (89, "B"), (75, "B"), (74, "C"), (0, "C")],
)
def test_grade_boundaries(score, expected):
    assert grade(score) == expected


@pytest.fixture
def price_file(tmp_path):                 # tmp_path is a built-in fixture: a fresh temporary folder
    path = tmp_path / "prices.txt"
    path.write_text("100\n250\n", encoding="utf-8")
    return path


def test_reads_prices(price_file):
    prices = [float(line) for line in price_file.read_text().splitlines()]
    assert sum(prices) == pytest.approx(350.0)
```

Run them:

```bash norun
python -m pip install pytest
python -m pytest              # run everything
python -m pytest -q           # quiet summary
python -m pytest -k grade     # only tests whose name contains "grade"
python -m pytest -x           # stop at the first failure
python -m pytest --lf         # re-run only the tests that failed last time
```

## Step-by-step walkthrough

1. `python -m pytest` searches the current folder for `test_*.py` files and collects `test_*` functions. Running it
   via `python -m` also puts the current folder on `sys.path`, so `from pricing import ...` works.
2. `test_discount_reduces_price` calls the function and asserts the result. pytest **rewrites assert statements** so
   a failure shows both values, e.g. `assert 170.5 == 170.0`.
3. `pytest.raises(ValueError, match=...)` passes only if that exception is raised and its message matches the regular
   expression. A test that expects an error is as important as a happy-path test.
4. `@pytest.mark.parametrize` turns one function into six tests - one per tuple - each reported separately
   (`test_grade_boundaries[89-B]`). Boundary values (90, 89, 75, 74) are where bugs hide.
5. `price_file` is a **fixture**. Because `test_reads_prices` has a parameter with the same name, pytest calls the
   fixture first and passes in its return value. `tmp_path` is a built-in fixture giving a unique temporary
   directory, so tests never touch your real files.
6. `pytest.approx` compares floats with a tolerance, avoiding the `0.1 + 0.2` trap.
7. A fixture can `yield` instead of `return`; code after the `yield` is teardown (closing a connection, deleting
   data). Fixtures shared by many files go in `tests/conftest.py`.
8. The output ends with a summary such as `9 passed in 0.03s`. In CI, a non-zero exit code fails the build.

The standard library also has `unittest` (class-based, `self.assertEqual`); pytest runs those tests too, so you will
meet both styles in real codebases.

## Common mistakes

* **Naming** - a file called `pricing_tests.py` or a function called `check_discount` is silently not collected.
* **Tests that depend on each other** or on execution order. Each test must set up its own data.
* **Testing implementation details** (private helpers, exact log text) instead of behaviour, so every refactor
  breaks tests.
* **Comparing floats with `==`.** Use `pytest.approx`.
* **No failing test first.** Write the test, watch it fail, then make it pass - otherwise you might be testing
  nothing (for example, forgetting `assert` makes the test always pass).
* **Hitting the real network, clock or database** in unit tests. Inject dependencies or use fakes and `monkeypatch`
  so tests are fast and deterministic.

## Mini assignment

Create a `stringtools.py` with `slugify(title)`, `word_count(text)` and `truncate(text, n)` (adds `...` when cut).
Write `tests/test_stringtools.py` with at least eight tests: normal cases, empty strings, extra spaces, a
parametrized table for `truncate`, and a `pytest.raises` test for a negative `n`. Run with `-q`, break one function
on purpose, read the failure report, then fix it. Bonus: `python -m pip install pytest-cov` and run
`pytest --cov=stringtools`.

## Summary

* pytest finds `test_*` functions in `test_*.py` files; tests use plain `assert` and get detailed failure output.
* Structure tests as Arrange - Act - Assert and test edge cases and errors (`pytest.raises`).
* `@pytest.mark.parametrize` runs one test over many inputs; fixtures (`tmp_path`, your own, `conftest.py`) provide
  setup and teardown.
* Keep tests fast, independent and deterministic; run them on every change and in CI.
* Next: when a test fails and you do not know why - **debugging**.
