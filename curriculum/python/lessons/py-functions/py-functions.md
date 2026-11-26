---
id: py-functions
title: Functions - Defining, Calling and Returning Values
module: py-functions
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [py-loops]
objectives:
  - Define functions with def, parameters and a return value.
  - Explain the difference between printing a value and returning it.
  - Return several values at once and unpack them.
  - Document functions with docstrings and simple type hints.
challenges: [py-functions-ch-is-prime]
quiz:
  - type: output
    question: What does this print?
    code: |
      def greet(name):
          print("Hi", name)

      result = greet("Ana")
      print(result)
    answer: |
      Hi Ana
      None
    explanation: greet prints but has no return statement, so it returns None, which is then printed.
  - type: output
    question: What does this print?
    code: |
      def min_max(values):
          return min(values), max(values)

      low, high = min_max([4, 9, 1])
      print(high - low)
    answer: "8"
    explanation: The function returns a tuple (1, 9) which is unpacked into low and high. 9 - 1 = 8.
  - type: choice
    question: What happens to the code after a return statement inside the same function call?
    options:
      - "It still runs"
      - "It runs only if the return value is None"
      - "It does not run - return ends the function immediately"
      - "It raises an error"
    answer: 2
    explanation: return hands the value back to the caller and leaves the function at once.
  - type: choice
    question: What is the main reason to put code into a function?
    options:
      - "Functions make programs run faster"
      - "To give a piece of logic a name so it can be reused and tested on its own"
      - "Python requires all code to be inside functions"
      - "Functions use less memory than loops"
    answer: 1
    explanation: Functions remove duplication, make code readable through good names, and give you small units you can test.
exercise:
  prompt: >
    Write the body of `area_of_rectangle(width, height)` so that it **returns** the area. The program then prints
    `Area: 12`.
  language: python
  starter: |
    def area_of_rectangle(width, height):
        print(width * height)


    area = area_of_rectangle(3, 4)
    print(f"Area: {area}")
  expectedOutput: "Area: 12"
  hint: The function prints instead of returning, so area becomes None. Replace print(...) with return ...
  solution: |
    def area_of_rectangle(width, height):
        return width * height


    area = area_of_rectangle(3, 4)
    print(f"Area: {area}")
---

## Why it matters

As soon as a program grows past a few dozen lines, you start repeating yourself: the same VAT calculation in three
places, the same validation in four. When the VAT rate changes, you must find every copy - and you will miss one.
**Functions** fix that. They let you give a name to a piece of logic, write it once, and use it everywhere. They
also make code readable (`if is_valid_email(address):` explains itself) and testable, because you can check a
small function on its own. In professional code, almost everything lives inside functions.

## The simple explanation

A function is a named, reusable block of code. You **define** it once with `def`, and **call** it as often as you
like.

```python norun
def add_vat(price):
    return price * 1.15
```

* `def` starts the definition, `add_vat` is the name, and `price` is a **parameter** - a placeholder for the value
  the caller will pass in.
* The indented block is the **body**.
* `return` sends a value back to the caller and **ends the function**.

Calling it: `total = add_vat(200)`. The value `200` is the **argument**. Inside the function, `price` refers to
`200`; the call expression `add_vat(200)` is replaced by the returned value `230.0`.

If a function has no `return` (or a bare `return`), it returns **`None`**. That is the difference between
**printing** and **returning**: `print` shows something to a human; `return` hands a value to the rest of the
program so it can keep working with it.

A function can return **several values** by returning a tuple: `return low, high`. The caller unpacks them:
`low, high = min_max(data)`.

The first string inside the body is the **docstring**. Optional **type hints** document what goes in and comes out:
`def add_vat(price: float) -> float:`. Python does not enforce hints at run time, but editors and tools such as
mypy use them to catch mistakes.

## Real-world analogy

A function is like a juice machine in a cafe. You put in ingredients (arguments), the machine follows its fixed
internal recipe (the body), and it gives you back a glass of juice (the return value). You do not need to know how
the machine works inside to use it, and the same machine serves a hundred customers. A machine that only *shows* you
a picture of juice on its screen but gives you nothing is a function that prints instead of returning.

## Visual explanation

```text
  caller                                function
  ------                                --------
  total = add_vat(200)  ---- 200 ---->  def add_vat(price):      price = 200
                                            return price * 1.15
        <------------- 230.0 -----------
  total = 230.0

  Each call gets its own fresh local variables; they disappear when the call ends.
```

## Code example

```python
VAT_RATE = 0.15


def add_vat(price: float) -> float:
    """Return the price including VAT."""
    return price * (1 + VAT_RATE)


def average(numbers: list[float]) -> float:
    """Return the arithmetic mean of numbers. Returns 0.0 for an empty list."""
    if not numbers:
        return 0.0
    return sum(numbers) / len(numbers)


def min_max(numbers: list[int]) -> tuple[int, int]:
    """Return the smallest and the largest number as a pair."""
    smallest = largest = numbers[0]
    for n in numbers[1:]:
        if n < smallest:
            smallest = n
        elif n > largest:
            largest = n
    return smallest, largest


def print_report(title: str, values: list[int]) -> None:
    """Print a small report. Returns nothing (None)."""
    low, high = min_max(values)
    print(f"== {title} ==")
    print(f"avg {average(values):.1f}, min {low}, max {high}")


print(f"{add_vat(200):.2f}")
print(average([]))
print_report("Marks", [72, 88, 95, 61])
help_text = average.__doc__
print(help_text)
```

## Step-by-step walkthrough

1. `VAT_RATE` is a module-level constant; functions can read it.
2. `add_vat` multiplies by `1.15` and **returns** the result; the caller formats it, which keeps the function
   reusable for both display and further maths.
3. `average` uses a **guard clause**: `if not numbers: return 0.0` handles the empty list first and avoids a
   `ZeroDivisionError`. Early returns keep the main logic unindented.
4. `min_max` walks the list once and returns two values. `return smallest, largest` actually builds a tuple.
5. `print_report` *uses* the other functions. Functions calling functions is how programs are built: small, named
   steps combined into bigger ones. Its return type is `None` because its job is a side effect (printing).
6. `low, high = min_max(values)` unpacks the returned tuple into two names.
7. `average.__doc__` reads the docstring. In the REPL, `help(average)` shows it nicely.

Output:

```text
230.00
0.0
== Marks ==
avg 79.0, min 61, max 95
Return the arithmetic mean of numbers. Returns 0.0 for an empty list.
```

## Common mistakes

* **Printing instead of returning.** `x = func()` is then `None`, and the next calculation fails with
  `TypeError: unsupported operand type(s) for +: 'NoneType' and 'int'`.
* **Forgetting the parentheses.** `total = add_vat` stores the function itself, not its result. Call it:
  `add_vat(200)`.
* **Calling before defining.** Python runs top to bottom; calling a function on a line above its `def` raises
  `NameError` (unless that call is inside another function that runs later).
* **Code after `return`.** It never runs. Linters flag it as unreachable.
* **Functions that do too much.** If you need "and" to describe it (`load_and_validate_and_print`), split it.
* **Returning in only some branches.** If one path has no `return`, that path returns `None` silently.

```python norun
def sign(n):
    if n > 0:
        return "positive"
    elif n < 0:
        return "negative"
    # n == 0 falls off the end and returns None!
```

## Mini assignment

Write three functions in `temperature.py`: `c_to_f(c)`, `f_to_c(f)`, and `describe(c)` which returns `"freezing"`,
`"cold"`, `"warm"` or `"hot"` for sensible ranges. Give each a docstring and type hints. Then write a loop that
calls them for `[-5, 0, 18, 31, 40]` and prints a table. None of the three functions should call `print` - only the
loop at the bottom prints.

## Summary

* `def name(params):` defines a function; calling it runs the body with the given arguments.
* `return` hands back a value and ends the call; no `return` means `None`.
* Return several values as a tuple and unpack them at the call site.
* Separate calculating (return) from presenting (print) - it makes functions reusable and testable.
* Add docstrings and type hints; next lesson covers default values, keyword arguments, `*args`, `**kwargs` and scope.
