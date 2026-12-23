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
  - type: output
    question: What does this print?
    code: |
      count = "3"
      print(count * 2, int(count) * 2)
    answer: "33 6"
    explanation: count is a string, so count * 2 repeats the text and gives "33". int(count) is the number 3, and 3 * 2 is 6.
  - type: choice
    question: "You run `a = 5`, then `b = a`, then `a = 10`. What does `print(b)` show, and why?"
    options:
      - "10, because b is another name for a"
      - "5, because b was bound to the value 5 and re-binding a does not touch b"
      - "None, because a was changed after b was created"
      - "It raises NameError"
    answer: 1
    explanation: "b = a makes b refer to the same value that a refers to at that moment - the object 5. a = 10 only moves the label a to a different object. Names point to values, never to other names."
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

## Another worked example

The first example looked at each type on its own. In real programs the types meet: data typed into a form or read
from a file arrives as **text**, you convert it, calculate with it, and format the result for a person to read.
This script builds a small pay slip from three text values.

```python
# Data typed into a web form always arrives as text
name = "Karim Ahmed"
salary_text = "52500"
bonus_percent_text = "7.5"
middle_name = None

salary = int(salary_text)
bonus = salary * float(bonus_percent_text) / 100
total = salary + bonus

print(f"Employee : {name}")
print(f"Salary   : {salary:>12,}")
print(f"Bonus    : {bonus:>12,.2f}")
print(f"Total    : {total:>12,.2f}")
print(type(salary).__name__, type(bonus).__name__, type(total).__name__)

# None means "no value was given" - test it with is
if middle_name is None:
    print("Middle name: not given")

# a trap: every non-empty string is truthy, even "False"
is_active_text = "False"
print(bool(is_active_text), is_active_text == "True")

# floats are approximate - round only when you display them
print(0.1 + 0.2, f"{0.1 + 0.2:.2f}")
```

What is new here:

* **Convert once, at the edge.** `salary_text` and `bonus_percent_text` are converted right after they arrive;
  from then on the program works only with real numbers. `"52500"` becomes an `int`, `"7.5"` needs `float()`.
* **Mixing `int` and `float` gives `float`.** The type line prints `int float float`: the bonus is `3937.5`, and
  adding it to the `int` salary makes the total a `float` as well.
* **Format specs can be combined.** In `{bonus:>12,.2f}` the `>12` right-aligns the value in a field 12 characters
  wide, `,` adds the thousands separator and `.2f` fixes two decimals. That is why the three amounts line up in a
  column: `      52,500`, `    3,937.50` and `   56,437.50`.
* **`is None` in a real check.** `middle_name` was never filled in, so the program prints
  `Middle name: not given` instead of showing the word `None` to a user.
* **`bool()` of text is not a parser.** `bool("False")` is `True` because the string is not empty; comparing the
  text with `== "True"` gives the answer you actually want, so the line prints `True False`. The last line prints
  `0.30000000000000004 0.30` - the stored float is slightly off, the formatted one is what you show.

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

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Text to numbers.** Start with `width_text = "4"` and `height_text = "2.5"`. Convert both and print the area
   of the rectangle with an f-string. *Expected:* `Area: 10.0`.
2. **A readable amount.** Store `1234567.891` in `amount` and print it with a thousands separator and exactly two
   decimals. *Expected:* `Amount: 1,234,567.89`.
3. **Predict the types.** Before running, write down the type name of each of these values: `3 + 4`, `3 + 0.5`,
   `"3" + "4"`, `3 > 4` and `None`. Then print them all with `type(...).__name__`. *Expected:*
   `int float str bool NoneType`.

If a result surprises you, print `type(x).__name__` for every variable involved - most beginner bugs in Python are
a value that has a different type than you assumed.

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
