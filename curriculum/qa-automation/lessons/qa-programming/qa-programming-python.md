---
id: qa-programming-python
title: "Python for Testers: Test Data, JSON and Comparing Results"
module: qa-programming
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [qa-api-testing]
objectives:
  - Use lists, dicts and sets to compare expected and actual results quickly and precisely.
  - Load test data from CSV and JSON text with the standard library and convert it to the right types.
  - Normalise strings before comparing them, and know when normalising would hide a real bug.
  - Raise and handle exceptions so a broken test data file fails loudly with a useful message.
  - Keep test helpers small, named after what they check, and free of hidden state.
challenges: [qa-programming-ch-csv-test-data]
quiz:
  - type: output
    question: What does this print?
    code: |
      expected = {1, 2, 3}
      actual = {2, 3, 4}
      print(sorted(expected - actual), sorted(actual - expected))
    answer: "[1] [4]"
    explanation: "expected - actual is what should exist but does not (missing); actual - expected is what exists but should not (unexpected)."
  - type: output
    question: What does this print?
    code: |
      import json
      data = json.loads('{"id": 7, "active": true, "tags": null}')
      print(data["active"], data["tags"])
    answer: "True None"
    explanation: JSON true becomes Python True and JSON null becomes None. Knowing the mapping helps when an assertion compares the wrong types.
  - type: choice
    question: "A helper that reads a test data file catches every exception with `except Exception: pass` and returns an empty list. What is the risk?"
    options:
      - "None - fewer errors is better"
      - "A broken or missing file silently produces zero test cases, so the suite goes green while testing nothing"
      - "It makes the tests slower"
      - "Python does not allow except Exception"
    answer: 1
    explanation: Swallowed errors turn a broken setup into a false pass. Let the exception propagate, or raise a clearer one that names the file and line.
  - type: output
    question: What does this print?
    code: |
      email = "  Rina@Example.ORG "
      print(email.strip().lower() == "rina@example.org", email == "rina@example.org")
    answer: "True False"
    explanation: strip() removes surrounding spaces and lower() removes case differences, so the normalised value matches while the raw value does not.
  - type: choice
    question: Why do QA teams keep test data in CSV or JSON files instead of inside the test functions?
    options:
      - "Python cannot store data in code"
      - "Adding a case becomes a data change anyone can review, and the same data can drive several tests or tools"
      - "Files make tests run faster"
      - "It hides the data from developers"
    answer: 1
    explanation: Separating data from test logic makes boundary and negative cases easy to add and review, and lets the same rows feed pytest, Postman or a load test.
  - type: output
    question: What does this print?
    code: |
      print("10" > "9", int("10") > int("9"))
    answer: "False True"
    explanation: Strings are compared character by character, and "1" comes before "9". Convert CSV values to numbers before comparing them.
  - type: choice
    question: The API returns the right records in a different order, and order is not part of the requirement. How should you compare them?
    options:
      - "Compare the two lists with == and report a failure"
      - "Build a dict keyed by id for each side and compare record by record"
      - "Compare only the number of records"
      - "Convert both lists to one long string"
    answer: 1
    explanation: Looking records up by id ignores order and still finds missing, unexpected and changed records.
exercise:
  prompt: >
    Complete `diff_fields(expected, actual)` for two dicts. Return a list of problems: `<key>: missing` for a key only
    in expected, `<key>: expected <e!r>, got <a!r>` for a different value, and `<key>: unexpected field` for a key
    only in actual (after the others, in actual's order).
  language: python
  starter: |
    def diff_fields(expected, actual):
        problems = []
        # TODO: missing keys, different values, unexpected keys
        return problems

    expected = {"id": 7, "email": "rina@example.org", "grade": 9, "active": True}
    actual = {"id": "7", "email": "rina@example.org", "active": True, "role": "admin"}
    for line in diff_fields(expected, actual) or ["all fields match"]:
        print(line)
    print(diff_fields({"a": 1}, {"a": 1}) or "all fields match")
  expectedOutput: |
    id: expected 7, got '7'
    grade: missing
    role: unexpected field
    all fields match
  hint: "Loop over expected.items() first (missing or different), then loop over actual and report keys that are not in expected. Use !r in the f-string so '7' shows its quotes."
  solution: |
    def diff_fields(expected, actual):
        problems = []
        for key, exp in expected.items():
            if key not in actual:
                problems.append(f"{key}: missing")
            elif actual[key] != exp:
                problems.append(f"{key}: expected {exp!r}, got {actual[key]!r}")
        for key in actual:
            if key not in expected:
                problems.append(f"{key}: unexpected field")
        return problems

    expected = {"id": 7, "email": "rina@example.org", "grade": 9, "active": True}
    actual = {"id": "7", "email": "rina@example.org", "active": True, "role": "admin"}
    for line in diff_fields(expected, actual) or ["all fields match"]:
        print(line)
    print(diff_fields({"a": 1}, {"a": 1}) or "all fields match")
---

## Why it matters

Automation tools such as pytest, Selenium and Playwright give you the *mechanics* of testing: running a browser,
sending a request, reporting a failure. Everything in between is ordinary programming. You read rows of test data,
turn text into numbers, compare a list of 200 expected records with what the API returned, and explain the
difference in one clear line. Testers who are comfortable with collections, strings, JSON and exceptions write
suites that are short, trustworthy and easy to debug. Testers who are not end up with copy-pasted tests full of
`print` statements that nobody dares to touch.

This lesson covers the Python a tester uses every day. The next lesson shows the same ideas in Java.

## The simple explanation

Four building blocks cover most automation code:

| Need | Python tool | Example |
|---|---|---|
| A sequence of cases | `list` | rows read from a CSV file |
| Look something up by key | `dict` | `{student_id: record}` from an API response |
| "What is missing / extra?" | `set` | `expected_ids - actual_ids` |
| A fixed-shape record | `@dataclass(frozen=True)` | `Student(id=1, email=..., grade=9)` that compares with `==` |

Around them you need three skills:

* **Reading data**: `csv.DictReader` turns each row into a dict keyed by the header; `json.loads` turns JSON text
  into dicts and lists. Both give you **strings** for CSV values, so convert with `int(...)` and handle the error.
* **Normalising**: `strip()`, `lower()`, sorting lists whose order does not matter. Normalise only what the
  requirement says is insignificant. If the spec says emails are stored in lower case, then a mixed-case email from
  the API is a bug, and lower-casing it in your test would hide that bug.
* **Exceptions**: a test data problem should stop the run with a message like
  `grades.csv line 4: grade 'ten' is not a number`, not with a silent empty list.

## Real-world analogy

Think of a warehouse stock check. The clerk has a delivery note (expected) and the boxes on the shelf (actual). A
good clerk does not read both lists from top to bottom hoping they line up. They tick items off by product code:
which codes are on the note but not on the shelf, which boxes arrived without being ordered, and which codes match
but with the wrong quantity. Sets give you the first two answers instantly; a dict keyed by code gives you the
third.

## Code example

Expected data comes from a CSV file (here an inline string so it runs anywhere); actual data comes from a JSON API
response. The program reports every difference.

```python
import csv
import io
import json
from dataclasses import dataclass

TEST_DATA = """id,email,grade
1,rina@example.org,9
2,arif@example.org,10
3,mitu@example.org,7
"""

API_RESPONSE = """[{"id": 1, "email": "rina@example.org", "grade": 9},
 {"id": 2, "email": " arif@example.org", "grade": 11},
 {"id": 4, "email": "joy@example.org", "grade": 8}]"""


@dataclass(frozen=True)
class Student:
    id: int
    email: str
    grade: int


class TestDataError(Exception):
    """Raised when the test data itself is broken."""


def load_expected(text):
    students = {}
    for line_no, row in enumerate(csv.DictReader(io.StringIO(text)), start=2):
        try:
            student = Student(int(row["id"]), row["email"].strip(), int(row["grade"]))
        except (ValueError, KeyError) as e:
            raise TestDataError(f"test data line {line_no}: {e}") from e
        students[student.id] = student
    return students


def load_actual(text):
    items = json.loads(text)
    return {s["id"]: Student(s["id"], s["email"].strip(), s["grade"]) for s in items}


def compare(expected, actual):
    problems = [f"missing student {i}" for i in sorted(expected.keys() - actual.keys())]
    problems += [f"unexpected student {i}" for i in sorted(actual.keys() - expected.keys())]
    for i in sorted(expected.keys() & actual.keys()):
        if expected[i] != actual[i]:
            problems.append(f"student {i}: expected {expected[i]}, got {actual[i]}")
    return problems


for problem in compare(load_expected(TEST_DATA), load_actual(API_RESPONSE)):
    print(problem)

try:
    load_expected("id,email,grade\n5,nila@example.org,ten\n")
except TestDataError as e:
    print("setup error:", e)
```

## Step-by-step walkthrough

1. `csv.DictReader` reads the header once and gives each row as `{"id": "1", "email": ..., "grade": "9"}`. Every
   value is a string, so `int(...)` converts the numeric columns.
2. `enumerate(..., start=2)` tracks the file line number (line 1 is the header) so error messages can point at the
   exact row.
3. `Student` is a frozen dataclass. It gets `==` and a readable `repr` for free, which is why the mismatch line
   prints `Student(id=2, email='arif@example.org', grade=10)` with no extra code.
4. The API returned `" arif@example.org"` with a leading space. Both loaders call `strip()` because the team agreed
   surrounding spaces do not matter here - so the only real difference for student 2 is the grade.
5. `expected.keys() - actual.keys()` behaves like a set difference: student 3 is missing, student 4 is unexpected.
   `&` gives the ids present in both, which are compared field by field.
6. `sorted(...)` makes the report order stable. A report that changes order from run to run is hard to diff in CI.
7. The bad row `ten` raises `ValueError`; `load_expected` wraps it in `TestDataError` with the line number, and
   `from e` keeps the original cause in the traceback. The run prints
   `setup error: test data line 2: invalid literal for int() with base 10: 'ten'`.

## Another worked example

A list endpoint can return rows that each look fine but are wrong **together**: the same id twice, or one email stored
with different capital letters. This check looks for duplicates and also handles a JSON `null`.

```python
import json
from collections import Counter

RESPONSE = """{"content": [
  {"id": 1, "email": "rina@example.org", "tags": ["new"]},
  {"id": 2, "email": "Rina@example.org", "tags": []},
  {"id": 3, "email": "arif@example.org", "tags": null},
  {"id": 3, "email": "mitu@example.org", "tags": ["new", "paid"]}
]}"""

rows = json.loads(RESPONSE)["content"]


def duplicates(values):
    return sorted(value for value, count in Counter(values).items() if count > 1)


print("duplicate ids:", duplicates(r["id"] for r in rows))
print("duplicate emails (raw):", duplicates(r["email"] for r in rows))
print("duplicate emails (ignoring case):", duplicates(r["email"].lower() for r in rows))

tag_count = Counter(tag for r in rows for tag in (r["tags"] or []))
print("tags:", dict(tag_count))
print("rows with null tags:", [r["id"] for r in rows if r["tags"] is None])
```

What is new here:

* `Counter` counts how often each value appears; keeping counts above 1 gives the duplicates.
* The output starts with `duplicate ids: [3]` and `duplicate emails (raw): []`, but ignoring case finds
  `['rina@example.org']`. Whether that is a defect depends on the requirement for email addresses.
* `r["tags"] or []` turns `null` (Python `None`) into an empty list, so the loop does not crash.
* The last lines are `tags: {'new': 2, 'paid': 1}` and `rows with null tags: [3]`. An empty list and `null` are
  different answers, so report the `null` if the contract promises a list.

## Common mistakes

* **Comparing lists when order does not matter.** `[1, 2] == [2, 1]` is `False`. Use sets or sort first - but only
  when the requirement says order is irrelevant. If the API promises "sorted by name", test the order.
* **Forgetting that CSV values are strings.** `"10" > "9"` is `False` because strings compare character by
  character. Convert before comparing numbers.
* **Normalising away a bug.** Lower-casing, trimming or rounding the actual value can hide exactly the defect the test
  should find. Normalise what the spec calls insignificant, nothing more.
* **`except Exception: pass` in helpers.** It turns a broken data file into a suite that silently tests nothing.
* **Mutable shared state**, such as a module-level list that helpers append to. The second test sees the first
  test's leftovers. Return new values instead.
* **Helper names that hide intent**, like `check1()`. Name helpers after the rule they verify:
  `assert_page_is_consistent(body)`.

## Try it yourself

Three short scripts.

1. **Missing and unexpected.** With `expected = {"a", "b", "c"}` and `actual = {"b", "c", "d"}`, print both
   differences as sorted lists. *Expected:* `['a']` and `['d']`.
2. **Read CSV.** From the text `"name,marks\nrina,80\narif,35\nmitu,40\n"` count the rows with marks of at least 40.
   *Expected:* `2`.
3. **Fail loudly.** Write `to_int(text, line_no)` that raises `ValueError` with a clear message, and call it with
   `"ten"` and `3`. *Expected:* the error message is `line 3: 'ten' is not a number`.

Print the value with `repr` when two things look equal but the comparison says they are not.

## Mini assignment

Export a few rows from any table you know (students, products, orders) into a CSV file and write a JSON file that
"the API returned", with one missing record, one extra record, one wrong field and one difference that should be
ignored (extra spaces). Write a script that loads both files with `csv` and `json`, compares them by id and prints
a stable report. Then break the CSV on purpose (a letter in a number column) and make sure the error names the line.

## Summary

* Lists hold cases, dicts look records up by key, sets answer "missing or extra?" in one expression.
* `csv.DictReader` and `json.loads` cover most test data; CSV values are strings until you convert them.
* A frozen dataclass gives you equality and readable output for records with no extra code.
* Normalise only what the requirement calls insignificant, or you will hide real defects.
* Broken test data should raise a clear exception with the file line, never produce an empty, green run.
