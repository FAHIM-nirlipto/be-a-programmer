---
id: py-variables
title: Variables and Data Types
module: py-variables
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [py-syntax]
objectives:
  - Explain what a variable is in Python (a name bound to an object).
  - Use the core types int, float, str, bool and None, and check them with type().
  - Convert between types with int(), float(), str() and bool().
  - Format values for output with f-strings.
challenges: [py-variables-ch-bill-split, py-variables-ch-predict-types]
quiz:
  - type: output
    question: What does this print?
    code: |
      x = 10
      x = "ten"
      print(type(x).__name__)
    answer: "str"
    explanation: A Python name can be re-bound to a value of any type. The last assignment wins, so x refers to a str.
  - type: output
    question: What does this print?
    code: |
      print(int("7") + 3, "7" + "3")
    answer: "10 73"
    explanation: int("7") converts the text to the number 7, so the first value is 10. "7" + "3" joins two strings.
  - type: choice
    question: Which value is falsy (treated as False in an if)?
    options: ["\"False\"", "\" \"", "0", "[0]"]
    answer: 2
    explanation: "0, 0.0, empty strings, empty collections and None are falsy. \"False\" and \" \" are non-empty strings, and [0] is a non-empty list, so they are truthy."
  - type: output
    question: What does this print?
    code: |
      price = 1234.5
      print(f"{price:,.2f}")
    answer: "1,234.50"
    explanation: ", adds a thousands separator and .2f shows exactly two decimals."
  - type: choice
    question: What happens when you run int("3.5")?
    options: ["It returns 3", "It returns 4", "It raises ValueError", "It returns 3.5"]
    answer: 2
    explanation: "int() on a string only accepts whole-number text. Use int(float(\"3.5\")) if you really want to truncate."
exercise:
  prompt: >
    The program should print the total price of 3 notebooks that cost 45.5 each, formatted with two decimals:
    `Total: 136.50`. Fix it.
  language: python
  starter: |
    price = "45.5"
    quantity = 3
    total = price * quantity
    print(f"Total: {total}")
  expectedOutput: "Total: 136.50"
  hint: "\"45.5\" is a string; multiplying a string by 3 repeats it. Convert it with float(), then format with :.2f."
  solution: |
    price = float("45.5")
    quantity = 3
    total = price * quantity
    print(f"Total: {total:.2f}")
---

## Why it matters

Programs are about data: a customer's name, the items in a cart, whether a payment succeeded. Variables give that
data a name so you can use it later, and **types** decide what you can do with it - you can add two numbers, but
adding a number to a name makes no sense. Python lets you write variables without declaring types, which is
wonderfully quick, but it also means *you* must understand the types, because Python will only complain at run
time, often in front of a user.

## The simple explanation

A **variable** in Python is a **name that refers to a value**. You create it simply by assigning:

```python
city = "Dhaka"
population = 10_300_000
area_km2 = 306.4
is_capital = True
mayor = None
```

There is no `int` or `String` keyword. The value has a type; the name does not. You can later point the same name
at a different value, even of a different type.

The core built-in types:

| Type | Meaning | Examples |
|---|---|---|
| `int` | whole numbers, **unlimited size** | `42`, `-7`, `10_300_000` |
| `float` | decimal numbers (approximate) | `3.14`, `-0.5`, `1e6` |
| `str` | text, immutable | `"Dhaka"`, `'Dhaka'`, `"it's"` |
| `bool` | `True` or `False` | `True` |
| `NoneType` | "no value" | `None` |

Check a value's type with `type(value)`. Convert between types with **constructor functions**: `int("42")`,
`float("3.5")`, `str(99)`, `bool(0)`.

To put values inside text, use an **f-string**: a string with an `f` in front, where anything in `{}` is evaluated:
`f"{city} has {population:,} people"`.

## Real-world analogy

Picture sticky-note labels and boxes in a storeroom. The box holds the actual thing (the value). A variable is a
sticky note with a name written on it, stuck to a box. `city = "Dhaka"` sticks the note `city` onto a box holding
the text "Dhaka". Later `city = "Chattogram"` peels the note off and sticks it on a different box. The box decides
what you can do (you cannot do maths with a box of text); the note just helps you find it.

This is different from Java's model where the box itself is labelled with a type. In Python, *labels are free,
boxes have types*.

## Visual explanation

```text
 names (labels)        objects (values with types)
 --------------        ---------------------------
 city        -------->  "Dhaka"        str
 population  -------->  10300000       int
 area_km2    -------->  306.4          float
 is_capital  -------->  True           bool
 mayor       -------->  None           NoneType

 after:  city = "Chattogram"
 city        -------->  "Chattogram"   str     ("Dhaka" is no longer referenced)
```

## Code example

```python
name = "Rina"
age = 21
height_m = 1.62
has_laptop = True

print(type(name), type(age), type(height_m), type(has_laptop))

# f-strings: put expressions inside {}
print(f"{name} is {age} years old and {height_m} m tall.")
print(f"In months: {age * 12}")
print(f"Height in cm, no decimals: {height_m * 100:.0f}")

# conversions
age_text = "21"
print(age_text + "1")          # string joining
print(int(age_text) + 1)       # number addition
print(float("2.50") * 2)
print(str(3.0) + " stars")

# truthiness
print(bool(0), bool(42), bool(""), bool("hi"), bool(None))

# big integers just work
print(2 ** 100)

# multiple assignment and swapping
a, b = 1, 2
a, b = b, a
print(a, b)
```

## Step-by-step walkthrough

1. Four assignments create four names, each referring to a value of a different type.
2. `type(...)` prints classes like `<class 'str'>`. Every value in Python is an object of some class.
3. The f-string `f"{name} is {age} ..."` replaces each `{}` with the value of the expression inside.
4. `{age * 12}` shows that any expression is allowed in the braces, not only names.
5. `{height_m * 100:.0f}` uses a **format spec** after the colon: `.0f` means "float with 0 decimals", so it
   prints `162`.
6. `age_text + "1"` joins strings into `"211"`. `int(age_text) + 1` converts first and gives `22`.
7. `float("2.50") * 2` gives `5.0`; `str(3.0) + " stars"` gives `3.0 stars`.
8. `bool(...)` shows **truthiness**: zero, empty text and `None` are falsy; most other values are truthy.
9. `2 ** 100` prints a 31-digit number. Python integers never overflow, unlike Java's `int`.
10. `a, b = b, a` swaps two values in one line - Python builds the right-hand pair first, then unpacks it.

## Common mistakes

* **Treating `input()` text as a number.** `"5" * 3` is `"555"`, not `15`. Convert first.
* **`int("3.5")` raises `ValueError`.** Convert to float first, or validate the text.
* **Expecting exact decimals from float.** `0.1 + 0.2` is `0.30000000000000004`. Round for display with
  `f"{x:.2f}"`; for money use `decimal.Decimal`.
* **Comparing to `None` with `==`.** It works, but the idiom is `if mayor is None:`.
* **Shadowing built-ins.** `str = "hello"` or `list = [1, 2]` hides the built-in function for the rest of the file;
  later `str(5)` fails with `TypeError: 'str' object is not callable`.
* **Using a name before assigning it** raises `NameError: name 'total' is not defined`.

```python norun
str = "oops"
print(str(5))   # TypeError: 'str' object is not callable
```

## Mini assignment

Create a "profile card" program with at least one variable of each type: `int`, `float`, `str`, `bool` and `None`.
Print each variable with its type name using `type(x).__name__`. Then print one f-string sentence that uses three of
the variables and formats the float with exactly one decimal place. Finally, convert the string `"1999"` to a
number and print how old someone born in that year is in 2026.

## Summary

* A variable is a name bound to a value; the value has a type, the name does not.
* Core types: `int` (unlimited), `float` (approximate), `str`, `bool`, `None`.
* Convert with `int()`, `float()`, `str()`, `bool()`; invalid text raises `ValueError`.
* Use f-strings with format specs like `:.2f` and `:,` for readable output.
* Empty and zero values are falsy; `is None` is the idiomatic None check.
