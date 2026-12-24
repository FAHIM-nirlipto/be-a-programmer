---
id: qa-test-design
title: "Test Case Design: Equivalence Partitioning and Boundary Values"
module: qa-test-design
order: 1
difficulty: beginner
minutes: 50
language: python
prerequisites: [qa-fundamentals]
objectives:
  - Split inputs into valid and invalid equivalence partitions.
  - Derive boundary values (two-value and three-value BVA) for ranges.
  - Combine the techniques into a small, strong set of test cases with expected results.
  - Write test cases clearly enough that anyone (or any machine) can run them.
challenges: [qa-test-design-ch-kill-the-mutants, qa-test-design-ch-boundary-generator]
projects: [qa-api-test-suite, qa-regression-suite]
quiz:
  - type: choice
    question: A field accepts ages 18 to 60. How many equivalence partitions are there for a whole-number age?
    options: ["1", "2", "3", "61"]
    answer: 2
    explanation: "Three: below 18 (invalid), 18-60 (valid), above 60 (invalid). One value from each represents the whole partition."
  - type: output
    question: What does this print (two-value boundary analysis for the range 18-60)?
    code: |
      low, high = 18, 60
      print([low - 1, low, high, high + 1])
    answer: "[17, 18, 60, 61]"
    explanation: Each boundary is tested with the value on it and the nearest value on the other side.
  - type: choice
    question: Why do boundary values find so many defects?
    options:
      - "Programs run slower at boundaries"
      - "Developers often write > instead of >= (or the reverse), so off-by-one mistakes appear exactly at the edges"
      - "Boundaries are random"
      - "Databases reject boundary values"
    answer: 1
    explanation: Off-by-one comparison errors are among the most common defects, and only boundary inputs reveal them.
  - type: choice
    question: "A password must be 8-64 characters. Which set is the BEST minimal test set for the length rule?"
    options:
      - "10, 20, 30 characters"
      - "7, 8, 64, 65 characters"
      - "0 and 1000 characters only"
      - "8 characters only"
    answer: 1
    explanation: Two-value BVA covers both edges of the valid range and the nearest invalid values; middle values add little.
  - type: output
    question: What does this print (three-value boundary values for the range 5-10)?
    code: |
      low, high = 5, 10
      print([low - 1, low, low + 1, high - 1, high, high + 1])
    answer: "[4, 5, 6, 9, 10, 11]"
    explanation: Three-value analysis takes the boundary, the value just outside and the value just inside, at both ends.
  - type: choice
    question: "Free delivery starts at 500.00 taka and prices have two decimals. Which is the closest value below the boundary?"
    options: ["499", "499.90", "499.99", "500.01"]
    answer: 2
    explanation: The closest neighbour depends on precision. With two decimals the smallest step is 0.01.
exercise:
  prompt: >
    Complete `classify(age)` for the rule "ages 0 to 2 are free; a junior ticket is for ages 3 to 12 inclusive; below 0
    or above 120 is invalid; everything else is a regular ticket". Then the program runs a boundary-value test table and prints the
    result of each case.
  language: python
  starter: |
    def classify(age):
        # TODO: return "invalid", "free" (0-2), "junior" (3-12) or "regular" (13-120)
        return "regular"

    cases = [(-1, "invalid"), (0, "free"), (2, "free"), (3, "junior"), (12, "junior"),
             (13, "regular"), (120, "regular"), (121, "invalid")]
    for age, expected in cases:
        actual = classify(age)
        print(age, "PASS" if actual == expected else f"FAIL got {actual}")
  expectedOutput: |
    -1 PASS
    0 PASS
    2 PASS
    3 PASS
    12 PASS
    13 PASS
    120 PASS
    121 PASS
  hint: "Check invalid first (age < 0 or age > 120), then age <= 2, then age <= 12."
  solution: |
    def classify(age):
        if age < 0 or age > 120:
            return "invalid"
        if age <= 2:
            return "free"
        if age <= 12:
            return "junior"
        return "regular"

    cases = [(-1, "invalid"), (0, "free"), (2, "free"), (3, "junior"), (12, "junior"),
             (13, "regular"), (120, "regular"), (121, "invalid")]
    for age, expected in cases:
        actual = classify(age)
        print(age, "PASS" if actual == expected else f"FAIL got {actual}")
---

## Why it matters

A form field that accepts a number from 1 to 1000 has over a thousand possible valid inputs and infinitely many invalid
ones. You cannot test them all, and testing random values wastes time. **Test design techniques** give you a small set
of inputs that has the best chance of finding defects, plus a clear argument for *why* those inputs were chosen.
Equivalence partitioning and boundary value analysis are the two techniques you will use every working day, and almost
every QA interview asks you to apply them on the spot.

## The simple explanation

**Equivalence partitioning (EP)** divides all possible inputs into groups (partitions) that the system should treat the
same way. If one value from a group works, the others probably do too, so you test **one representative per
partition** - including the **invalid** partitions.

Example rule: *a delivery app accepts orders weighing more than 0 kg and up to 20 kg.*

```text
        invalid            valid                  invalid
   ... -2  -1   0 | 0.1 ......... 10 ......... 20 | 20.1  21  25 ...
   <----- P1 ---->|<------------ P2 ------------->|<------ P3 ------>
   representative: -1        representative: 10        representative: 25
```

Also think about partitions that are not on the number line: empty input, letters instead of digits, decimals where
integers are required, extremely large numbers.

**Boundary value analysis (BVA)** focuses on the edges of each partition, because that is where developers make
off-by-one mistakes (`>` instead of `>=`).

* **Two-value BVA**: for each boundary, test the value on the boundary and the closest value on the other side.
  For an integer range 1-1000: `0, 1, 1000, 1001`.
* **Three-value BVA**: also test the value just inside: `0, 1, 2, 999, 1000, 1001`. Use it for risky logic.

"Closest value" depends on precision: for whole numbers it is +/-1; for money with two decimals it is +/-0.01; for
dates it is one day.

**Putting them together**: one test per partition (EP) + the boundary values (BVA) + any special values from
experience (empty, zero, maximum length). Each test case gets an **expected result** taken from the requirement, never
from the current behaviour of the code.

## Real-world analogy

A doctor checking a child's temperature does not need to test every possible decimal. They know the meaningful groups:
too low, normal, fever, dangerous fever. One reading in each group tells them how the thermometer and their judgement
behave. But they pay special attention near the edges - 37.4 vs 37.5 degrees - because a small mistake at the edge
changes the diagnosis. Partitions are the groups; boundaries are the edges where mistakes matter most.

## Code example

A complete test design for a realistic rule, executed against an implementation:

> *Mobile recharge amount must be a whole number from 20 to 1000 taka. Amounts of 500 or more get a 2% bonus
> (rounded down to whole taka).*

```python
def recharge(amount):
    if not isinstance(amount, int) or isinstance(amount, bool):
        return "error: whole taka only"
    if amount < 20 or amount > 1000:
        return "error: out of range"
    bonus = amount * 2 // 100 if amount >= 500 else 0
    return amount + bonus

# EP: below range | 20-499 (no bonus) | 500-1000 (bonus) | above range | not a whole number
# BVA (two-value) on every boundary: 19/20, 499/500, 1000/1001
tests = [
    ("EP below range",          5,      "error: out of range"),
    ("BVA just below min",     19,      "error: out of range"),
    ("BVA min",                20,      20),
    ("EP no-bonus partition", 250,      250),
    ("BVA last without bonus", 499,     499),
    ("BVA first with bonus",  500,      510),
    ("EP bonus partition",    750,      765),
    ("BVA max",              1000,      1020),
    ("BVA just above max",   1001,      "error: out of range"),
    ("EP not whole number",  50.5,      "error: whole taka only"),
    ("EP wrong type",        "100",     "error: whole taka only"),
]

for name, value, expected in tests:
    actual = recharge(value)
    status = "PASS" if actual == expected else "FAIL"
    print(f"{status}  {name:24s} input={value!r:7} expected={expected!r} actual={actual!r}")
```

## Step-by-step walkthrough

1. Read the rule and list every **partition**: below 20, 20-499, 500-1000, above 1000, and "not a whole number". The
   bonus rule creates an extra internal boundary at 500 - easy to miss if you only look at the range.
2. For each boundary (20, 500, 1000) take the value **on** it and the nearest value **outside** it: 19/20, 499/500,
   1000/1001.
3. Add one representative from the middle of each partition (250, 750) and representatives of the type partitions
   (50.5 and the string "100").
4. Work out every expected result **from the requirement**: 500 gets a 2% bonus of 10, so 510; 1000 gets 20, so 1020.
5. Name each test after the technique and partition it covers - reviewers can then see the coverage at a glance.
6. Eleven tests cover what thousands of random inputs would not. Change `amount >= 500` to `amount > 500` in the code
   and run it again: exactly the test "BVA first with bonus" fails. That is the power of BVA.

## Another worked example

Boundaries are not only numbers in a range. This time the input is a **date**, so the closest neighbour of a boundary
is one day away, and we use three-value analysis on both edges of a coupon's validity period.

```python
from datetime import date, timedelta

START = date(2026, 6, 1)
END = date(2026, 6, 10)

def coupon_status(order_day):
    """Requirement: the coupon works from 1 June to 10 June 2026, both days included."""
    if order_day < START:
        return "not started"
    if order_day >= END:
        return "expired"
    return "valid"

one_day = timedelta(days=1)
cases = [
    (START - one_day, "not started"),
    (START,           "valid"),
    (START + one_day, "valid"),
    (END - one_day,   "valid"),
    (END,             "valid"),
    (END + one_day,   "expired"),
]
for day, expected in cases:
    actual = coupon_status(day)
    mark = "PASS" if actual == expected else "FAIL"
    print(f"{mark}  {day.isoformat()}  expected={expected:11} actual={actual}")
```

What is new here:

* The precision of a date is one day, so `timedelta(days=1)` plays the role that `1` played for whole numbers.
* The cases are built **from the boundaries** (`START`, `END`) instead of being typed one by one.
* Five lines say `PASS`; only one fails:
  `FAIL  2026-06-10  expected=valid       actual=expired`.
* The defect is `>=` where the requirement needs `>`: customers lose the last day of the offer. A test with a date in
  the middle of the period would never have found it.

## Common mistakes

* **Forgetting invalid partitions.** Half of real-world defects come from inputs the developer did not expect.
* **Testing only the middle.** 250 and 750 pass even when every comparison operator is wrong.
* **Missing hidden boundaries.** Internal rules (bonus from 500, discount from 80 points) create boundaries inside
  the valid range.
* **Wrong precision.** For prices with two decimals, the neighbour of 100.00 is 99.99, not 99.
* **Deriving expected results from the code.** The code may be wrong; the requirement is the oracle.
* **Duplicating partitions.** Testing 30, 40 and 50 in the same partition adds time but not information.

## Try it yourself

Three exercises. Write the values on paper first.

1. **Quantity field.** A cart accepts a whole-number quantity from 1 to 10. List the partitions and the two-value
   boundary values. *Expected:* 3 partitions (below 1, 1-10, above 10) and the values `0, 1, 10, 11`.
2. **Username length.** A username needs 3 to 15 characters. List the lengths for three-value BVA.
   *Expected:* `2, 3, 4, 14, 15, 16`.
3. **Move the defect.** In the coupon code, fix `>=` to `>` and run it. Then change `<` to `<=` and predict which case
   fails before you run it. *Expected:* first all six `PASS`, then only `2026-06-01` fails.

If a requirement does not say whether an edge is included, ask before you write the expected result.

## Mini assignment

A university portal accepts a course registration if the student has completed **at least 30 credits**, their CGPA is
**between 2.00 and 4.00 inclusive** (two decimals), and they register for **12 to 21 credits** this semester. Write the
partitions and boundary values for each of the three inputs (remember CGPA precision is 0.01). Then write the test cases
as a Python list of tuples like the code example and implement a `can_register(...)` function to run them against.

## Summary

* Equivalence partitioning: one representative per group of inputs treated the same way - valid and invalid.
* Boundary value analysis: test on and just outside every edge (two-value) or also just inside (three-value).
* Look for internal boundaries and non-numeric partitions (empty, wrong type, too long).
* Expected results come from the requirement, never from the implementation.
* A dozen well-chosen tests beat hundreds of random ones.
