---
id: test-design-techniques
title: Test Design Techniques Cheat Sheet
category: cheatsheet
tracks: [qa-automation]
languages: [python]
summary: Equivalence partitioning, boundary values, decision tables, state transitions, pairwise and error guessing - each with a worked example.
---

# Test Design Techniques Cheat Sheet

You cannot test every input. These techniques pick a small set of tests with a high chance of finding defects - and
give you a defensible reason for each one. Always take expected results from the **requirement**, never from the
current behaviour of the code.

## Quick chooser

| Situation | Technique |
|---|---|
| A field with ranges or classes of values | Equivalence partitioning + boundary values |
| Several conditions combine into an outcome | Decision table |
| Behaviour depends on the current status | State transition testing |
| Many independent options/configurations | Pairwise (all-pairs) |
| Any feature, after the systematic techniques | Error guessing / exploratory testing |

## 1. Equivalence partitioning (EP)

Split inputs into groups the system should treat the same way; test one representative per group, **including invalid
groups**.

**Example** - "Loan term must be 6 to 60 months (whole numbers)."

| Partition | Representative | Expected |
|---|---|---|
| below range (<= 5) | 3 | rejected |
| valid (6-60) | 24 | accepted |
| above range (>= 61) | 90 | rejected |
| not a number | "abc" | rejected |
| decimal | 12.5 | rejected |
| empty | "" | rejected ("required") |

Remember non-obvious partitions: empty, whitespace, wrong type, too long, special characters, other languages
(Bangla text), negative zero, very large numbers.

## 2. Boundary value analysis (BVA)

Defects cluster at edges (`>` vs `>=`). For each boundary, test on it and just beyond it.

* **Two-value BVA**: `min-1, min, max, max+1`
* **Three-value BVA**: `min-1, min, min+1, max-1, max, max+1`
* "1" means the smallest meaningful step: 1 for integers, 0.01 for money, 1 day for dates, 1 character for lengths.

**Example** - loan term 6-60: two-value -> 5, 6, 60, 61; three-value adds 7 and 59.

Watch for **internal boundaries**: "interest is 9% up to 36 months and 11% above" adds 36/37.

```python
from decimal import Decimal

def bva(lo, hi, step):
    lo, hi, step = Decimal(lo), Decimal(hi), Decimal(step)
    return sorted({lo - step, lo, lo + step, hi - step, hi, hi + step})

print([str(v) for v in bva("6", "60", "1")])          # ['5', '6', '7', '59', '60', '61']
print([str(v) for v in bva("2.00", "4.00", "0.01")])  # CGPA: ['1.99', '2.00', '2.01', '3.99', '4.00', '4.01']
```

## 3. Decision tables

List conditions (rows), every relevant combination (columns) and the expected action. Great for business rules;
exposes missing and contradictory rules.

**Example** - "Members get free delivery. Non-members get free delivery on orders of 1000 taka or more. Coupon FREESHIP
gives free delivery to anyone, but not on heavy items (over 20 kg)."

| | R1 | R2 | R3 | R4 | R5 | R6 |
|---|---|---|---|---|---|---|
| Member? | Y | N | N | N | - | N |
| Order >= 1000? | - | Y | N | N | - | N |
| Coupon FREESHIP? | - | - | N | Y | Y | Y |
| Heavy (> 20 kg)? | N | N | - | N | Y | N |
| **Free delivery** | Y | Y | N | Y | **?** | Y |

`-` means "does not matter". Column R5 shows a gap the requirement does not answer: does a member with a heavy item get
free delivery? Asking that question before coding is the real value of the technique. Each column becomes at least one
test.

## 4. State transition testing

Model states, events and transitions; test every valid transition and important invalid ones.

**Example** - an online order:

```text
            pay              ship              deliver
   NEW ------------> PAID ----------> SHIPPED ----------> DELIVERED
    |                 |
    | cancel          | cancel (refund)
    v                 v
 CANCELLED <----------+
```

| Test | From | Event | Expected |
|---|---|---|---|
| T1 | NEW | pay | PAID |
| T2 | PAID | ship | SHIPPED |
| T3 | SHIPPED | deliver | DELIVERED |
| T4 | NEW | cancel | CANCELLED |
| T5 | PAID | cancel | CANCELLED + refund |
| T6 (invalid) | SHIPPED | cancel | rejected, state unchanged |
| T7 (invalid) | CANCELLED | pay | rejected |
| T8 (invalid) | NEW | ship | rejected |

Coverage levels: every state visited; every valid transition (0-switch); sequences of two transitions (1-switch) for
risky flows. Also classic: "account locked after 3 failed logins" (test 2 fails, 3 fails, successful login resetting
the counter).

## 5. Pairwise (all-pairs) testing

When many parameters each have several values, testing all combinations explodes (3 browsers x 3 OSes x 2 languages x
2 user roles = 36). Most defects are triggered by a single value or an interaction of **two** parameters, so pairwise
testing covers every pair of values at least once with far fewer tests.

| # | Browser | OS | Language | Role |
|---|---|---|---|---|
| 1 | Chrome | Windows | English | Admin |
| 2 | Chrome | macOS | Bangla | User |
| 3 | Chrome | Android | English | User |
| 4 | Firefox | Windows | Bangla | User |
| 5 | Firefox | macOS | English | Admin |
| 6 | Firefox | Android | Bangla | Admin |
| 7 | Safari | Windows | English | User |
| 8 | Safari | macOS | Bangla | Admin |
| 9 | Safari | Android | Bangla | User |

Nine rows instead of 36, and every pair (for example Firefox + Bangla, Android + Admin) appears at least once. Use a
tool (PICT, allpairspy) to generate the table, then add specific high-risk combinations by hand.

## 6. Error guessing and checklists

Use experience to target likely mistakes the formal techniques may miss:

* empty, null, whitespace-only and very long inputs; leading/trailing spaces
* special characters: `' " < > & %`, emoji, Bangla text, right-to-left text
* zero, negative, maximum integer, decimals with many places
* dates: 29 February, end of month, time zones, daylight saving, year boundaries
* double-click on submit, back button after payment, refresh during upload
* two users editing the same record; session expiry mid-form
* slow or lost network; server errors (500, timeouts)
* permissions: another user's id in the URL

## 7. Writing the test case

| Field | Example |
|---|---|
| ID / title | TC-LOAN-04 - Term of 61 months is rejected |
| Technique | BVA (upper boundary + 1) |
| Requirement | REQ-12 Loan term 6-60 months |
| Preconditions | Logged in as a customer, on the loan form |
| Steps | 1. Enter amount 50000 2. Enter term 61 3. Press Calculate |
| Expected result | Message "Term must be between 6 and 60 months"; no offer shown |
| Priority | High |

## Checklist before you finish designing

- [ ] Every requirement maps to at least one test (traceability)
- [ ] Every input has valid **and** invalid partitions
- [ ] Every boundary - including internal ones - is tested on and just outside
- [ ] Business rules with combined conditions have a decision table
- [ ] Status-driven features have valid and invalid transition tests
- [ ] Expected results come from the requirement, and ambiguities were raised as questions
- [ ] Highest-risk tests are marked for automation
