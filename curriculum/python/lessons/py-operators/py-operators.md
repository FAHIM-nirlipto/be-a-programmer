---
id: py-operators
title: Operators - Arithmetic, Comparison and Logic
module: py-operators
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [py-variables]
objectives:
  - Use arithmetic operators including true division, floor division, modulo and power.
  - Compare values, including chained comparisons such as 0 <= x < 10.
  - Combine conditions with and, or, not and understand short-circuit evaluation.
  - Use augmented assignment, membership (in) and identity (is) operators correctly.
challenges: [py-operators-ch-time-convert, py-operators-ch-predict-precedence]
quiz:
  - type: output
    question: What does this print?
    code: |
      print(7 / 2, 7 // 2, 7 % 2)
    answer: "3.5 3 1"
    explanation: "/ is true division and always returns a float. // is floor division. % is the remainder."
  - type: output
    question: What does this print?
    code: |
      print(-7 // 2, -7 % 2)
    answer: "-4 1"
    explanation: "// rounds down towards negative infinity, so -3.5 becomes -4. The remainder keeps the sign of the divisor: -7 = 2 * -4 + 1."
  - type: output
    question: What does this print?
    code: |
      age = 25
      print(18 <= age < 30)
    answer: "True"
    explanation: "Chained comparisons mean 18 <= age and age < 30. Both are true."
  - type: choice
    question: What is the value of 2 + 3 * 2 ** 2?
    options: ["100", "14", "20", "36"]
    answer: 1
    explanation: "** binds tightest (2 ** 2 = 4), then * (3 * 4 = 12), then + (2 + 12 = 14)."
  - type: output
    question: What does this print?
    code: |
      name = ""
      print(name or "Guest")
    answer: "Guest"
    explanation: "or returns the first truthy operand, or the last one. The empty string is falsy, so \"Guest\" is returned."
exercise:
  prompt: >
    A shop packs eggs into boxes of 12. For 100 eggs, print the number of full boxes and the eggs left over in the
    form `8 boxes, 4 left`. Fix the operators.
  language: python
  starter: |
    eggs = 100
    boxes = eggs / 12
    left = eggs - 12
    print(f"{boxes} boxes, {left} left")
  expectedOutput: "8 boxes, 4 left"
  hint: You need floor division for full boxes and the remainder operator for what is left. divmod() does both at once.
  solution: |
    eggs = 100
    boxes, left = divmod(eggs, 12)
    print(f"{boxes} boxes, {left} left")
---

## Why it matters

Almost every line of real code calculates or decides something: a discount, a delivery date, whether a password is
long enough, whether a user may see a page. Operators are the verbs of those calculations. Python's operators look
familiar from school maths, but a few behave differently from Java or JavaScript - `/` always gives a float, `//`
rounds **down**, `and`/`or` return values instead of plain `True`/`False`. Knowing these details prevents a
whole family of quiet bugs.

## The simple explanation

**Arithmetic operators**

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+ - *` | add, subtract, multiply | `4 * 3` | `12` |
| `/` | true division (always float) | `7 / 2` | `3.5` |
| `//` | floor division (round down) | `7 // 2` | `3` |
| `%` | remainder (modulo) | `7 % 2` | `1` |
| `**` | power | `2 ** 10` | `1024` |

**Comparison operators** `==  !=  <  <=  >  >=` give a `bool`. Python lets you **chain** them like in maths:
`0 <= score <= 100`.

**Logical operators** are words: `and`, `or`, `not`. They **short-circuit**: `a and b` does not evaluate `b` if `a`
is already falsy; `a or b` does not evaluate `b` if `a` is truthy. They also return one of their operands, which is
why `name or "Guest"` is a common way to provide a default.

**Augmented assignment** shortens updates: `total += price` means `total = total + price`. There is no `++` in
Python - write `count += 1`.

**Membership** `in` / `not in` checks whether a value is inside a collection or a string: `"a" in "cat"` is `True`.

**Identity** `is` / `is not` checks whether two names refer to the *same object*. Use it for `None`
(`x is None`), and use `==` for comparing values.

## Real-world analogy

A cashier dividing 100 eggs into boxes of 12 is doing two operations at once: "how many full boxes?" (floor
division, 8) and "how many eggs are loose?" (remainder, 4). Short-circuit logic is like a security guard checking a
list: "Do you have an ID **and** a ticket?" If you have no ID, the guard does not even look for your ticket.

## Visual explanation

```text
 Precedence (higher binds first)
 -------------------------------
   **                 power (right to left: 2 ** 3 ** 2 == 2 ** 9)
   -x  +x             unary minus / plus
   *  /  //  %        multiply, divide
   +  -               add, subtract
   <  <=  ==  !=  in  is ...   comparisons (can be chained)
   not
   and
   or                 lowest

 When in doubt, add parentheses - they cost nothing and help the reader.
```

## Code example

```python
seconds = 7384
hours, rest = divmod(seconds, 3600)
minutes, secs = divmod(rest, 60)
print(f"{seconds} s = {hours} h {minutes} min {secs} s")

price = 120
quantity = 3
total = price * quantity
total -= 30            # coupon
total *= 1.05          # 5% VAT
print(f"Total: {total:.2f}")

score = 73
print("valid score:", 0 <= score <= 100)
print("passed:", score >= 40 and score <= 100)
print("even:", score % 2 == 0)

username = ""
print("Hello,", username or "Guest")

print("py" in "python", 5 in [1, 2, 3])

result = None
print(result is None)

# integer vs float division
print(10 / 5, 10 // 5)
print(round(2.675, 2), round(7 / 3, 3))
```

## Step-by-step walkthrough

1. `divmod(seconds, 3600)` returns two values at once: the floor quotient and the remainder. `7384` seconds is
   `2` hours with `184` seconds left; `divmod(184, 60)` gives `3` minutes and `4` seconds.
2. `total -= 30` and `total *= 1.05` are augmented assignments. After them `total` is a float (`346.5` with possible
   tiny float noise), which is why we format it with `:.2f`.
3. `0 <= score <= 100` is a chained comparison: Python evaluates it as `0 <= score and score <= 100`, but reads
   `score` only once.
4. `score % 2 == 0` is the classic even-number test: `%` binds tighter than `==`.
5. `username or "Guest"` - the empty string is falsy, so `or` returns its right operand.
6. `"py" in "python"` checks for a substring; `5 in [1, 2, 3]` checks list membership.
7. `result is None` is the idiomatic way to test for `None`.
8. `10 / 5` prints `2.0` (a float!) while `10 // 5` prints `2`.
9. `round(2.675, 2)` prints `2.67`, not `2.68` - the float `2.675` is stored as `2.67499999...`. Python also uses
   "banker's rounding" for exact halves: `round(2.5)` is `2`.

## Common mistakes

* **Expecting `/` to give an int.** In Python 3, `10 / 5` is `2.0`. Use `//` when you need an integer.
* **Floor division with negatives.** `-7 // 2` is `-4`, not `-3`. It rounds down, not towards zero.
* **Writing `x++`.** It is a `SyntaxError`. Use `x += 1`.
* **`=` vs `==`.** `if x = 5:` is a `SyntaxError`; comparison needs `==`.
* **Using `is` to compare numbers or strings.** `a is b` may be true for small numbers and false for big ones - it
  checks identity, not equality. Use `==`.
* **`if x == 1 or 2:`** is always true, because it means `(x == 1) or 2` and `2` is truthy. Write
  `if x == 1 or x == 2:` or `if x in (1, 2):`.

```python norun
x = 7
if x == 1 or 2:      # bug: always runs
    print("x is 1 or 2")
```

## Mini assignment

Write `change.py`: a customer pays 500 taka for a bill of 237 taka. Compute the change and break it down into
notes of 100, 50, 20, 10, 5, 2 and 1 using `//` and `%` (or `divmod`). Print one line per note value that is
actually used, for example `100 x 2`. Then add a check that prints a warning if the payment is smaller than the bill,
using a comparison and `not`.

## Summary

* `/` is true division (float), `//` floor division, `%` remainder, `**` power; `divmod` gives quotient and
  remainder together.
* Comparisons can be chained: `0 <= x < 10`.
* `and`, `or`, `not` short-circuit and return operands; `value or default` is a common idiom.
* Use `+=` style updates; there is no `++`.
* `in` checks membership, `is` checks identity - use `is` only for `None`, `True`, `False`.
