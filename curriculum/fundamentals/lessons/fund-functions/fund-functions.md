---
id: fund-functions
title: Functions
module: fund-functions
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [fund-loops]
objectives:
  - Define functions with parameters and return values.
  - Explain the difference between printing a value and returning it.
  - Describe how the call stack keeps track of function calls.
  - Use default arguments and keep variables local to a function.
challenges: [fund-functions-ch-refactor-duplicate, fund-functions-ch-debug-early-return]
projects: [fund-number-guessing-game]
quiz:
  - type: output
    question: What does this print?
    code: |
      def double(x):
          return x * 2

      print(double(4) + double(1))
    answer: "10"
    explanation: double(4) returns 8, double(1) returns 2, and 8 + 2 is 10.
  - type: output
    question: What does this print?
    code: |
      def greet(name):
          print("Hi", name)

      result = greet("Sam")
      print(result)
    answer: |
      Hi Sam
      None
    explanation: greet prints but has no return statement, so it returns None, which is then printed.
  - type: choice
    question: What is the difference between a parameter and an argument?
    options:
      - "There is none"
      - "A parameter is the name in the def line; an argument is the actual value passed in the call"
      - "Arguments are only for numbers"
      - "Parameters are global variables"
    answer: 1
    explanation: In def area(w, h), w and h are parameters. In area(3, 4), 3 and 4 are arguments.
  - type: output
    question: What does this print?
    code: |
      def power(base, exp=2):
          return base ** exp

      print(power(3), power(2, 5))
    answer: "9 32"
    explanation: exp defaults to 2 when it is not passed, so power(3) is 9; power(2, 5) is 32.
  - type: choice
    question: What happens to the lines inside a function after a `return` statement has run?
    options: ["They run afterwards", "They are skipped - return leaves the function immediately", "They run only once", "Python raises an error"]
    answer: 1
    explanation: return ends the function call at once and hands the value back to the caller.
  - type: output
    question: What does this print?
    code: |
      total = 10

      def reset():
          total = 0
          return total

      reset()
      print(total)
    answer: "10"
    explanation: The total inside reset is a new local variable. It disappears when the function returns, and the outer total is never changed.
  - type: choice
    question: Which function is the easiest to reuse and test?
    options:
      - "One that reads with input() and prints the answer itself"
      - "One that receives values as parameters and returns the result"
      - "One that changes several global variables"
      - "One that does ten unrelated things"
    answer: 1
    explanation: With parameters in and a return value out, you can call the function from anywhere and compare the result with what you expect.
exercise:
  prompt: >
    Write a function `bmi(weight_kg, height_m)` that RETURNS weight divided by height squared, rounded to 1 decimal
    place with round(). The program already reads the inputs and prints the result. For 70 and 1.75 it must print
    `22.9`.
  language: python
  input: "70\n1.75\n"
  starter: |
    def bmi(weight_kg, height_m):
        pass  # TODO: return the BMI rounded to 1 decimal

    weight = float(input())
    height = float(input())
    print(bmi(weight, height))
  expectedOutput: "22.9"
  hint: "Height squared is height_m ** 2. Use return round(value, 1) - not print."
  solution: |
    def bmi(weight_kg, height_m):
        return round(weight_kg / height_m ** 2, 1)

    weight = float(input())
    height = float(input())
    print(bmi(weight, height))
---

## Why it matters

As programs grow, the same steps appear again and again: calculate a discount, validate an email, format a
date. Copying those lines everywhere means that when the rule changes - and business rules always change - you
have to find and fix every copy, and you will miss one. A **function** gives a block of code a name so you can
write it once, test it once and use it everywhere. Functions are also how professionals *think*: a big problem is
broken into small named steps, each simple enough to understand on its own. Every framework you will use later -
Spring, Django, React - is built from functions (or their object-oriented cousins, methods).

## The simple explanation

```python
def area(width, height):
    result = width * height
    return result

print(area(3, 4))
print(area(10, 2) + 1)
```

* `def` starts a **definition**. `area` is the function's name; `width` and `height` are its **parameters** -
  placeholders for the values it will receive.
* The indented body is not run when Python reads the `def`. It runs only when the function is **called**:
  `area(3, 4)`. The values `3` and `4` are the **arguments**.
* `return` sends a value back to the place where the function was called and **ends the function immediately**.
  The call `area(3, 4)` is then replaced by its result, `12`, like a value in an expression.
* A function without `return` (or with a bare `return`) gives back `None`.

**Print vs return** is the most important distinction in this lesson. `print` shows something to a human; the
program cannot use it afterwards. `return` hands a value to the code that called the function, which can store
it, add it or pass it on. Functions that calculate should *return*; leave printing to the outer program.

Variables created inside a function are **local**: they exist only during that call and disappear when it
returns. That is why two functions can both use a variable called `total` without interfering.

## Real-world analogy

A function is like a coffee machine. You give it inputs (beans, water, the "large" button - the arguments), it
does its internal work you do not need to watch, and it gives you a result (a cup - the return value). You can
use the same machine a hundred times a day with different inputs. If the machine only *showed a picture* of the
coffee on its screen, that would be `print` - nice to look at, but you cannot drink it.

## Visual explanation

Every call gets its own **frame** on the **call stack** - a pile of "what am I doing right now" notes. A new call
is placed on top; when it returns, its frame is removed and Python continues where it left off below.

```python
def tax(amount):
    return amount * 0.15

def total_price(price, qty):
    subtotal = price * qty
    return subtotal + tax(subtotal)

print(total_price(200, 3))
```

```text
 step 1: main calls total_price      step 2: total_price calls tax     step 3: tax returns 90.0
 +--------------------------+        +--------------------------+       +--------------------------+
 |                          |        | tax(amount=600)          |       |                          |
 +--------------------------+        +--------------------------+       +--------------------------+
 | total_price(price=200,   |        | total_price(price=200,   |       | total_price: 600 + 90.0  |
 |   qty=3, subtotal=600)   |        |   qty=3, subtotal=600)   |       |   returns 690.0          |
 +--------------------------+        +--------------------------+       +--------------------------+
 | <module>: print(...)     |        | <module>: print(...)     |       | <module>: print(690.0)   |
 +--------------------------+        +--------------------------+       +--------------------------+
        top of stack is the code running right now
```

When an error happens, Python prints this stack as a **traceback**, so understanding frames is also the key to
reading error messages.

## Code example

```python
def is_even(n):
    return n % 2 == 0

def average(numbers):
    if len(numbers) == 0:
        return 0.0               # early return for the special case
    return sum(numbers) / len(numbers)

def describe(name, score, max_score=100):
    percent = score / max_score * 100
    return f"{name}: {percent:.0f}%"

print(is_even(10), is_even(7))
print(average([70, 80, 90]))
print(average([]))
print(describe("Rafi", 45, 50))
print(describe("Nadia", 88))               # uses the default max_score
print(describe(score=30, name="Tom"))      # keyword arguments, any order

evens = [n for n in range(1, 11) if is_even(n)]
print(evens)
```

## Step-by-step walkthrough

1. `is_even` returns the result of a comparison - a `bool`. Short functions that answer a yes/no question are
   very common and make conditions read like English: `if is_even(n):`.
2. `average` handles the empty list first and returns early, which avoids a `ZeroDivisionError`. The second
   `return` runs only for non-empty lists.
3. `describe` has a **default argument**: `max_score=100` is used when the caller does not pass a third value.
4. `describe(score=30, name="Tom")` passes **keyword arguments**, so the order no longer matters and the call
   documents itself.
5. The last lines reuse `is_even` inside a list comprehension - once a function exists, it can be used anywhere.

Java calls functions **methods** and requires you to declare the type of every parameter and of the return value:

```java norun
static double average(int[] numbers) {
    if (numbers.length == 0) {
        return 0.0;
    }
    int sum = 0;
    for (int n : numbers) sum += n;
    return (double) sum / numbers.length;
}
// call it: double avg = average(new int[]{70, 80, 90});
```

## Another worked example

Now several small functions work together to make an electricity bill. The price per unit changes after the first
100 units, VAT is added on top, and one function returns **two** values at once.

```python
def energy_charge(units):
    if units <= 100:
        return units * 5
    return 100 * 5 + (units - 100) * 8

def add_vat(amount, rate=5):
    return amount + amount * rate / 100

def bill(units):
    charge = energy_charge(units)
    total = add_vat(charge)
    return charge, total

for units in range(50, 251, 100):
    charge, total = bill(units)
    print(f"{units} units: charge {charge}, total {total:.2f}")
```

What is new here:

* Each function does **one** job, and `bill` only combines them. If the VAT rate or the slab price changes, you edit
  exactly one place.
* `energy_charge` has two `return` lines. The first one handles small users and leaves at once, so no `else` is
  needed.
* `return charge, total` sends back two values as a pair, and `charge, total = bill(units)` unpacks them into two
  variables.
* The loop calls `bill` with 50, 150 and 250. The output is `50 units: charge 250, total 262.50`,
  `150 units: charge 900, total 945.00` and `250 units: charge 1700, total 1785.00`.

## Common mistakes

* **Printing instead of returning.** `def add(a, b): print(a + b)` looks fine until you write `add(1, 2) * 10`
  and get `TypeError: unsupported operand type(s) for *: 'NoneType' and 'int'`.
* **Returning too early.** A `return` inside a loop ends the whole function on the first round. If you need to
  check every item, return *after* the loop (see the debugging mission for this module).
* **Forgetting the parentheses.** `print(area)` prints `<function area at 0x...>` - the function itself, not a
  call. Write `area(3, 4)`.
* **Wrong number of arguments.** `area(3)` raises `TypeError: area() missing 1 required positional argument`.
* **Using a mutable default.** `def add_item(item, basket=[])` shares one list between all calls. Use
  `basket=None` and create a new list inside.
* **Relying on global variables.** A function that reads and changes outside variables is hard to test. Pass
  inputs as parameters and return outputs.

## Try it yourself

Three short drills. Return the result and print it outside the function.

1. **Square.** Write `square(n)` and print `square(3) + square(4)`. *Expected:* `25`.
2. **Largest of three.** Write `largest(a, b, c)` using `if` statements, without `max()`, and print
   `largest(7, 12, 9)`. *Expected:* `12`.
3. **Count with a function.** Write `is_leap(year)` that returns `True` if the year is divisible by 4 and not by 100,
   or is divisible by 400. Use it in a loop to count the leap years from 2000 to 2100 inclusive. *Expected:* `25`.

Test each function with one easy input and one tricky input before you move on.

## Mini assignment

Write three small functions and a few lines that use them:

1. `celsius_to_fahrenheit(c)` that returns `c * 9 / 5 + 32`.
2. `is_fever(temp_c)` that returns `True` when the temperature is 38 or more - and uses no `if` at all.
3. `report(name, temp_c)` that returns a sentence such as `"Mina: 38.5 C / 101.3 F - fever"`, calling the other two.

Print `report(...)` for three people. Then change the fever threshold to 37.8: notice that you edit **one** line,
which is the whole point of functions.

## Summary

* `def name(parameters):` defines a function; calling it with arguments runs the body.
* `return` hands a value back and ends the call; without it the function returns `None`.
* Calculating functions should return, not print.
* Each call gets its own frame on the call stack with its own local variables.
* Next you will store many values in one variable with **lists**.
