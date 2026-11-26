---
id: py-syntax
title: Python Syntax - Statements, Indentation and Comments
module: py-syntax
order: 1
difficulty: beginner
minutes: 25
language: python
prerequisites: [py-setup]
objectives:
  - Explain how Python uses indentation and colons to build blocks.
  - Write comments and docstrings that help readers.
  - Split long statements over several lines correctly.
  - Read input with input() and follow the basic PEP 8 style rules.
challenges: [py-syntax-ch-fix-indentation]
quiz:
  - type: choice
    question: Which character ends a line that starts a block, such as an if statement or a loop?
    options: ["; (semicolon)", ": (colon)", "{ (curly brace)", ". (full stop)"]
    answer: 1
    explanation: "Block headers such as if, for, while, def and class end with a colon, and the block below is indented."
  - type: output
    question: What does this print?
    code: |
      x = 5
      if x > 10:
          print("big")
      print("done")
    answer: "done"
    explanation: "Only the indented line belongs to the if. print(\"done\") is back at column 0, so it always runs."
  - type: output
    question: What does this print?
    code: |
      x = 5
      if x > 10:
          print("big")
          print("done")
      print("end")
    answer: "end"
    explanation: Both indented prints belong to the if block. The condition is False, so they are skipped; only the unindented print("end") runs.
  - type: choice
    question: What does input() return when the user types 42 and presses Enter?
    options: ["The integer 42", "The string \"42\"", "The float 42.0", "None"]
    answer: 1
    explanation: "input() always returns a string. Convert it with int() or float() when you need a number."
  - type: choice
    question: Which name follows Python's naming convention (PEP 8) for a variable?
    options: ["totalPrice", "TotalPrice", "total_price", "TOTAL-PRICE"]
    answer: 2
    explanation: Variables and functions use snake_case. CamelCase is for classes, UPPER_CASE for constants, and hyphens are not allowed in names at all.
---

## Why it matters

Every language has grammar. In English a missing full stop is ugly but readable; in a programming language a
missing colon stops the whole program. Python's grammar is small, but it has one rule that surprises people coming
from Java, C or JavaScript: **whitespace is meaningful**. Once you understand how indentation creates blocks, most
`SyntaxError` and `IndentationError` messages become easy to fix, and you will also be able to read other people's
code with confidence.

## The simple explanation

A Python program is a list of **statements**, normally one per line. There are no semicolons at the end.

```python
greeting = "Hi"
print(greeting)
```

Some statements own other statements - for example an `if` owns the lines that run only when its condition is
true. Such a **compound statement** has a *header* that ends with a colon `:`, and its **block** (also called the
body or suite) is written below it, indented by the same amount, normally **4 spaces**. The block ends when the
indentation goes back.

```python
temperature = 31
if temperature > 30:
    print("It is hot.")          # inside the if
    print("Drink some water.")   # inside the if
print("Weather check finished.") # outside - always runs
```

**Comments** start with `#` and run to the end of the line. A string written as the first statement of a file or a
function is a **docstring** - documentation that tools can read.

**Long lines** can be split inside any brackets `()`, `[]`, `{}` - Python knows the statement is not finished until
the bracket closes. This is the preferred style; a backslash `\` at the end of a line also works but is fragile.

**Input** comes from the `input()` function. It shows an optional prompt, waits for a line, and returns that line
as a **string** without the trailing newline.

```python norun
name = input("Your name: ")
print("Hello,", name)
```

## Real-world analogy

Think of an outline for a school essay. Main points start at the left margin; sub-points are indented under the
point they belong to. Nobody needs brackets to see that "1.a" belongs to "1" - the indentation says it. Python reads
your code the same way. If you indent a sub-point by accident, it suddenly belongs to a different main point, and
the meaning of the essay changes. That is why a wrong indent is not a style issue in Python - it is a logic change.

## Visual explanation

```text
 column 0     column 4      column 8
 |            |             |
 if is_member:                         <- header ends with :
              discount = 10            <- block of the if
              if total > 1000:         <- nested header
                            discount = 20   <- block of the inner if
              print(discount)          <- back in the outer block
 print("bye")                          <- back at top level
```

## Code example

```python
"""Shopping summary - a tiny script that shows Python's syntax rules."""

# Constants are written in UPPER_CASE by convention
DELIVERY_FEE = 60
FREE_DELIVERY_FROM = 1000

items_total = 850  # pretend the user bought items worth 850 taka
is_member = True

if is_member:
    discount = 50
    print("Member discount applied:", discount)
else:
    discount = 0

grand_total = (
    items_total
    - discount
    + (0 if items_total >= FREE_DELIVERY_FROM else DELIVERY_FEE)
)
print("Grand total:", grand_total)
```

## Step-by-step walkthrough

1. The first line is a **module docstring**. It does nothing when the program runs, but editors and `help()` show it.
2. `# Constants ...` is a comment. Python skips it.
3. `DELIVERY_FEE = 60` - an UPPER_CASE name tells readers "this value is not supposed to change". Python does not
   enforce it; it is a convention.
4. `if is_member:` ends with a colon, so the next indented lines form its block. Both `discount = 50` and the
   `print` belong to the `if`.
5. `else:` sits at the same indentation as `if`, so it pairs with it. Its block sets `discount = 0`.
6. `grand_total = (` opens a bracket, so Python keeps reading the next lines as one statement until `)` closes it.
   This lets us put each part of the calculation on its own line.
7. `(0 if ... else DELIVERY_FEE)` is a *conditional expression* - a one-line choice between two values. Since 850 is
   below 1000 the delivery fee is added: `850 - 50 + 60 = 860`.
8. The program prints `Member discount applied: 50` and `Grand total: 860`.

### Style rules worth adopting now (PEP 8)

* 4 spaces per indentation level. Never mix tabs and spaces - configure your editor to insert spaces.
* `snake_case` for variables and functions, `PascalCase` for classes, `UPPER_CASE` for constants.
* Spaces around `=` and operators: `total = price * qty`, not `total=price*qty`.
* Keep lines under about 79-100 characters; split long ones inside brackets.

## Common mistakes

* **Forgetting the colon.** `if x > 3` raises `SyntaxError: expected ':'`.
* **Inconsistent indentation.** Indenting one line with 4 spaces and the next with 3 raises
  `IndentationError: unindent does not match any outer indentation level`.
* **Accidentally de-indenting.** The program runs but a line now executes always instead of conditionally. This
  is the most dangerous mistake because there is no error message - only wrong behaviour.
* **An empty block.** A header must have at least one statement. Use `pass` as a placeholder:
  `if debug: pass`.
* **Treating input() as a number.** `input()` returns text. `"5" + 1` raises `TypeError`; write `int(input())`.

```python norun
if total > 100
    print("big order")      # SyntaxError: expected ':'
```

## Mini assignment

Write a script `ticket.py` that stores a person's `age` in a variable and prints which ticket they need:
under 12 prints `Child ticket`, 60 or older prints `Senior ticket`, anything else `Adult ticket`. Add a module
docstring, at least two useful comments, and one long `print()` call split over three lines inside its brackets.
Then break it on purpose three times - remove a colon, mix indentation, and de-indent a line - and read each error
(or, for the last one, notice the silently wrong output).

## Summary

* One statement per line; no semicolons needed.
* Headers end with `:`; the indented lines below form the block; de-indenting ends it.
* Use 4 spaces, never tabs mixed with spaces.
* `#` starts a comment; a string at the top of a file or function is a docstring.
* Split long statements inside brackets. `input()` always returns a string.
