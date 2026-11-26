---
id: py-strings
title: Strings - Text Processing and Formatting
module: py-strings
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-dicts-patterns]
objectives:
  - Index, slice and loop over strings and explain why strings are immutable.
  - Clean and inspect text with strip, lower, split, join, replace, startswith and find.
  - Format output with f-strings, including width, alignment and number formats.
  - Build strings efficiently with join instead of repeated +.
challenges: [py-strings-ch-palindrome, py-strings-ch-format-receipt]
quiz:
  - type: output
    question: What does this print?
    code: |
      s = "  Hello, World  "
      print(s.strip().lower().replace("world", "python"))
    answer: "hello, python"
    explanation: Each method returns a new string, so the calls can be chained left to right.
  - type: output
    question: What does this print?
    code: |
      word = "python"
      print(word[1:4], word[::-1])
    answer: "yth nohtyp"
    explanation: "[1:4] takes indexes 1, 2, 3. [::-1] walks backwards and reverses the string."
  - type: output
    question: What does this print?
    code: |
      print("-".join(["2026", "11", "19"]), "a,b,,c".split(","))
    answer: "2026-11-19 ['a', 'b', '', 'c']"
    explanation: "join glues a list of strings with the separator. split(\",\") keeps the empty piece between two commas."
  - type: choice
    question: What happens after `name = "rina"` when you run `name[0] = "R"`?
    options:
      - "name becomes \"Rina\""
      - "TypeError - strings are immutable"
      - "A new variable is created"
      - "IndexError"
    answer: 1
    explanation: "Strings cannot be changed in place. Build a new one: name = \"R\" + name[1:] or name.capitalize()."
  - type: output
    question: What does this print?
    code: |
      item, price = "Tea", 45.5
      print(f"[{item:<6}|{price:>8.2f}]")
    answer: "[Tea   |   45.50]"
    explanation: "<6 left-aligns in 6 characters; >8.2f right-aligns a float with 2 decimals in 8 characters."
exercise:
  prompt: >
    Turn the messy user input into a clean, title-cased full name with single spaces and print it:
    `Rina Akter Chowdhury`.
  language: python
  starter: |
    raw = "   rINA    akter  chowdhury  "
    print(raw.capitalize())
  expectedOutput: "Rina Akter Chowdhury"
  hint: split() with no argument splits on any run of whitespace and drops empty pieces. Then capitalise each part and join with " ".
  solution: |
    raw = "   rINA    akter  chowdhury  "
    print(" ".join(part.capitalize() for part in raw.split()))
---

## Why it matters

Most data that reaches a program starts life as text: form fields, file lines, CSV cells, URLs, log messages, API
responses. Before you can calculate anything, you must clean it ("  Dhaka " is not equal to "dhaka"), split it into
pieces, and finally present results as readable text. Python's string toolkit is one of the best of any language,
and knowing its methods saves you from writing dozens of fragile loops.

## The simple explanation

A **string** (`str`) is an immutable sequence of Unicode characters. Write it with single or double quotes; use
triple quotes for multi-line text. Python 3 strings handle Bangla, emoji and every other script natively.

**Sequence operations** work like lists: `s[0]`, `s[-1]`, slices `s[2:5]`, `len(s)`, `for ch in s`, `"sub" in s`.

**Immutable** means every method returns a **new** string. `s.upper()` does not change `s`; you must store the
result: `s = s.upper()`.

The methods you will use daily:

| Purpose | Methods |
|---|---|
| clean | `strip()`, `lstrip()`, `rstrip()`, `removeprefix()`, `removesuffix()` |
| case | `lower()`, `upper()`, `title()`, `capitalize()`, `casefold()` (for comparisons) |
| search | `find()` (returns `-1` if absent), `index()` (raises), `count()`, `startswith()`, `endswith()` |
| test | `isdigit()`, `isalpha()`, `isalnum()`, `isspace()` |
| split/join | `split(sep)`, `splitlines()`, `sep.join(list_of_strings)` |
| change | `replace(old, new)`, `zfill(width)`, `center()`, `ljust()`, `rjust()` |

**f-strings** format values: `f"{value:spec}"`. Common specs: `:.2f` (2 decimals), `:,` (thousands separator),
`:>10` (right-align in 10), `:<10` (left), `:^10` (centre), `:05d` (pad an int with zeros), `:%` (percentage).
`f"{x=}"` prints `x=` and the value - handy for debugging.

**Escape sequences**: `\n` newline, `\t` tab, `\\` backslash. A **raw string** `r"C:\new\table"` keeps backslashes
literally - useful for Windows paths and regular expressions.

## Real-world analogy

A string is a printed name badge. You can read any letter on it, cut out a part of it (a slice) and photocopy it in
capitals - but you cannot rub out one letter on the original badge. Every "change" prints a new badge.

`split` and `join` are a train being uncoupled into carriages at one station and coupled again at another,
with a chosen connector between the carriages.

## Visual explanation

```text
  s = "P y t h o n"
  index:  0 1 2 3 4 5
  negative: -6 ... -1

  s[0:2]  -> "Py"           s[-3:] -> "hon"         s[::-1] -> "nohtyP"

  "a,b,c".split(",")   ->  ["a", "b", "c"]
  " | ".join(["a","b"]) -> "a | b"
```

## Code example

```python
raw_email = "  Rina.Akter@Example.COM \n"
email = raw_email.strip().lower()
user, domain = email.split("@")
print(email, "| user:", user, "| domain:", domain)
print("valid domain:", domain.endswith((".com", ".org")))

phone = "017-1234-5678"
digits = phone.replace("-", "")
print(digits, digits.isdigit(), len(digits))
print("masked:", "*" * (len(digits) - 3) + digits[-3:])

sentence = "Python makes text processing pleasant"
words = sentence.split()
print(len(words), "words; longest:", max(words, key=len))
print(" ".join(w[::-1] for w in words))
print(sentence.find("text"), sentence.find("java"))

# f-string formatting
items = [("Tea", 2, 45.5), ("Biscuit", 1, 30), ("Chocolate", 3, 120)]
print(f"{'Item':<10}{'Qty':>4}{'Total':>10}")
for name, qty, price in items:
    print(f"{name:<10}{qty:>4}{qty * price:>10.2f}")
grand = sum(q * p for _, q, p in items)
print(f"{'TOTAL':<14}{grand:>10,.2f}")
print(f"{0.256:.1%}", f"{7:03d}", f"{grand=}")

# removeprefix / removesuffix (3.9+)
print("report_2026.csv".removesuffix(".csv").removeprefix("report_"))
```

## Step-by-step walkthrough

1. `strip()` removes the spaces and the trailing newline; `lower()` normalises the case. Comparing emails without
   this step is a classic bug.
2. `split("@")` returns two pieces which we unpack. `endswith` accepts a tuple of options.
3. `replace("-", "")` removes dashes; `isdigit()` verifies only digits remain. String multiplication
   `"*" * n` builds the mask.
4. `max(words, key=len)` finds the longest word. The generator inside `join` reverses each word.
5. `find` returns the index of the first match, or `-1` when not found (unlike `index`, which raises `ValueError`).
6. The receipt uses alignment specs: names left-aligned in 10 characters, quantities right-aligned in 4, totals in
   10 with 2 decimals. `{'Item':<10}` formats a literal string inside the f-string (note the different quotes).
7. `:.1%` multiplies by 100 and adds `%` (`25.6%`); `:03d` zero-pads (`007`); `{grand=}` prints
   `grand=525.5`.
8. `removesuffix` and `removeprefix` strip exact text from the ends, leaving `2026`. (Do not use `strip(".csv")`
   for this - `strip` removes any of those *characters*, not the word.)

## Common mistakes

* **Forgetting to store the result.** `name.strip()` alone changes nothing.
* **`+` with numbers.** `"Age: " + 21` raises `TypeError: can only concatenate str (not "int") to str`. Use an
  f-string.
* **Building long strings with `+=` in a loop.** It creates a new string each time. Collect pieces in a list and
  `"".join(pieces)` at the end.
* **`strip("abc")` removes characters, not a substring.** Use `removeprefix`/`removesuffix`.
* **Backslashes in Windows paths.** `"C:\new"` contains a newline. Use a raw string, forward slashes, or better,
  `pathlib`.
* **Case-sensitive comparisons of user input.** Compare `a.casefold() == b.casefold()`.

## Mini assignment

Write `slugify(title)` that turns `"  10 Tips for Learning Python in 2026! "` into
`"10-tips-for-learning-python-in-2026"`: lower-case it, keep only letters, digits and spaces (use `isalnum()` in a
loop or generator), split on whitespace and join with `-`. Then print a three-column table of five books (title,
author, price) aligned with f-string specs, with prices formatted to two decimals.

## Summary

* Strings are immutable sequences; every method returns a new string.
* Clean with `strip`/`lower`/`casefold`, break apart with `split`, rebuild with `sep.join(...)`.
* `find` returns `-1`, `index` raises; `startswith`/`endswith` accept tuples.
* f-string specs control width, alignment and number format: `:<10`, `:>8.2f`, `:,`, `:.1%`.
* Use `join` for building big strings and raw strings or `pathlib` for Windows paths.
