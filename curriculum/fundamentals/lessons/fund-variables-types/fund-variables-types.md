---
id: fund-variables-types
title: Variables and Data Types
module: fund-variables-types
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-first-program]
objectives:
  - Explain what a variable is and how a name points to a value.
  - Recognise the four basic Python types - int, float, str and bool.
  - Convert between types with int(), float(), str() and bool().
  - Check a value's type with type() and avoid "text that looks like a number" bugs.
challenges: [fund-variables-types-ch-minutes-to-hours, fund-variables-types-ch-predict-types]
quiz:
  - type: choice
    question: Which type does Python give the value 3.0?
    options: ["int", "float", "str", "bool"]
    answer: 1
    explanation: Any number written with a decimal point is a float, even when the fraction is zero.
  - type: output
    question: What does this print?
    code: |
      a = "5"
      b = "7"
      print(a + b)
    answer: "57"
    explanation: Both values are strings (text in quotes), so + glues them together instead of adding them.
  - type: output
    question: What does this print?
    code: |
      price = int("12") + 3
      print(price)
    answer: "15"
    explanation: int("12") converts the text "12" into the whole number 12, and 12 + 3 is 15.
  - type: choice
    question: What happens when Python runs `age = int("twenty")`?
    options:
      - "age becomes 20"
      - "age becomes 0"
      - "Python stops with a ValueError"
      - "age becomes the text twenty"
    answer: 2
    explanation: int() only understands text made of digits. "twenty" is not, so Python raises ValueError.
  - type: output
    question: What does this print?
    code: |
      x = 10
      x = x * 2
      x = x - 5
      print(x)
    answer: "15"
    explanation: "The name x is re-assigned three times: 10, then 20, then 15. Only the latest value counts."
exercise:
  prompt: >
    The program reads two whole numbers from input (one per line) and should print their sum. Right now it prints
    the two numbers glued together. Convert the input so the program prints `42` for the inputs 40 and 2.
  language: python
  input: "40\n2\n"
  starter: |
    first = input()
    second = input()
    print(first + second)
  expectedOutput: "42"
  hint: input() always returns a str. Wrap each call in int(...) before adding.
  solution: |
    first = int(input())
    second = int(input())
    print(first + second)
---

## Why it matters

A program that cannot remember anything can only repeat one fixed action. Real software remembers all the time:
the items in a shopping cart, the score in a game, whether you are logged in, the name you typed a second ago.
**Variables** are how a program remembers, and **data types** decide what you are allowed to do with each
remembered value. Adding two prices, joining a first and last name, and checking whether a door is locked are
three different operations on three different types.

Almost every beginner bug in the first month is a type bug: a number that is secretly text, a decimal that was
cut off, a comparison between `"10"` and `10`. Understanding types early saves you hours of confusion.

## The simple explanation

A **variable** is a name that refers to a value. You create one with `=`, which in programming means
*"store the value on the right under the name on the left"*, not "is equal to".

```python
city = "Dhaka"
population = 10_200_000
average_temp = 26.5
is_capital = True
print(city, population, average_temp, is_capital)
```

Every value has a **type**. The four you will use constantly:

| Type | Meaning | Examples |
|---|---|---|
| `int` | whole numbers, any size | `0`, `-12`, `10_200_000` |
| `float` | numbers with a decimal point | `26.5`, `3.0`, `-0.25` |
| `str` | text (a *string* of characters) | `"Dhaka"`, `'hi'`, `"42"` |
| `bool` | yes / no | `True`, `False` |

Python is **dynamically typed**: the *value* carries the type, not the name. You can later write
`city = 5` and Python will not complain. That freedom is convenient, but it also means Python only discovers a
type mistake when the line actually runs.

Ask Python what type a value has with `type()`, and convert between types with `int()`, `float()`, `str()` and
`bool()`.

## Real-world analogy

Think of sticky notes on boxes in a storeroom. The sticky note is the variable name, the box is the value, and
what is inside the box (shoes, rice, documents) is the type. You can peel the note `spare` off the shoe box and
stick it on the rice box - the name moves, the boxes stay what they are. And you cannot "add" a box of shoes to
a box of documents in any meaningful way, which is exactly why `"5" + 5` fails in Python.

## Visual explanation

```text
  names (variables)          values in memory
  +-------------+           +---------------------+
  | city        | --------> | "Dhaka"     (str)   |
  +-------------+           +---------------------+
  | population  | --------> | 10200000    (int)   |
  +-------------+           +---------------------+
  | is_capital  | --------> | True        (bool)  |
  +-------------+           +---------------------+

  after   city = 5
  | city        | --------> | 5           (int)   |   the old "Dhaka" is no longer used
```

## Code example

```python
name = "Rina"
age = 21
height_m = 1.62
has_laptop = True

print(type(name), type(age), type(height_m), type(has_laptop))

age = age + 1                      # re-assign: read 21, add 1, store 22
print(name, "will be", age)

typed_text = "40"                  # what input() would give you
print(typed_text + typed_text)     # joins text   -> 4040
print(int(typed_text) + int(typed_text))   # adds numbers -> 80

print(7 / 2)                       # true division always gives a float
print(7 // 2)                      # floor division gives an int
print(float(3), int(3.99), str(12) + "kg")
print(bool(0), bool(""), bool("no"))
```

Press **Run** and match each output line with the line of code that produced it.

## Step-by-step walkthrough

1. `name = "Rina"` creates a `str`; the quotes are what make it text.
2. `age = 21` is an `int`, `height_m = 1.62` is a `float` because of the decimal point, and `True` (capital T,
   no quotes) is a `bool`.
3. `type(...)` prints `<class 'str'>` and friends - Python calls types *classes*.
4. `age = age + 1` reads the right side first (21 + 1), then stores 22 under the same name.
5. `typed_text + typed_text` joins two strings: `4040`. After `int(...)` the same values are added: `80`.
6. `7 / 2` is `3.5` - the `/` operator always produces a float. `7 // 2` is `3`, the whole part.
7. `int(3.99)` is `3`: converting a float to an int **cuts off** the fraction, it does not round.
8. `bool()` treats `0`, `""` (empty text) and empty collections as `False`; almost everything else is `True` -
   even the text `"no"`.

The same idea in Java looks stricter, because Java fixes the type of the *name* before the program runs:

```java norun
String name = "Rina";
int age = 21;
double heightM = 1.62;
boolean hasLaptop = true;
age = age + 1;          // fine
// age = "old";         // compile error: a String does not fit in an int variable
int sum = Integer.parseInt("40") + Integer.parseInt("40");   // like int() in Python
```

Different syntax, same concept: a name, a type and a value.

## Common mistakes

* **Forgetting that `input()` returns text.** `input()` always gives a `str`, even when the user types digits.
  Convert it: `age = int(input())`.
* **Mixing text and numbers with `+`.** `"Age: " + 21` raises `TypeError: can only concatenate str (not "int")
  to str`. Use `"Age: " + str(21)` or, better, an f-string: `f"Age: {age}"`.
* **Expecting `int()` to round.** `int(2.9)` is `2`. Use `round(2.9)` if you want `3`.
* **Writing `true` instead of `True`.** Python's booleans are capitalised; `true` is just an unknown name
  (`NameError`).
* **Invalid conversions.** `int("3.5")` and `int("twenty")` both raise `ValueError`. Convert `"3.5"` with
  `float()` first.
* **Unclear names.** `x`, `a2`, `data` tell the reader nothing. Prefer `total_price`, `student_count` -
  Python style uses lowercase words joined by underscores (*snake_case*).
* **Trusting floats with money.** `0.1 + 0.2` prints `0.30000000000000004`, because floats are stored in
  binary. For exact money use whole cents (`int`) or the `decimal` module.

## Mini assignment

Write a small "profile card" program. Store at least five facts in variables using all four types: a name, an
age, a height in metres, a city and whether the person is a student. Print one line per fact using
f-strings, for example `f"Height: {height_m} m"`. Then add:

1. a line that prints the age in months (`age * 12`),
2. a line that prints `type()` of every variable,
3. an experiment: put `"21"` (in quotes) into `age`, run the months line again and read the result. Explain in
   a comment why `"21" * 12` does not crash but gives a strange answer.

## Summary

* A variable is a **name that refers to a value**; `=` means "store", and you can re-assign at any time.
* The core types are `int`, `float`, `str` and `bool`; `type()` tells you which one you have.
* `input()` returns `str` - convert with `int()` or `float()` before doing maths.
* `/` always returns a float, `//` returns the whole part, and `int()` truncates instead of rounding.
* Next you will combine values with **operators** to build expressions.
