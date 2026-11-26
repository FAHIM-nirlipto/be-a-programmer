---
id: py-conditions
title: Conditions - if, elif, else and match
module: py-conditions
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [py-operators]
objectives:
  - Write decisions with if, elif and else and order the branches correctly.
  - Use truthiness and conditional expressions to keep decisions short.
  - Use the match statement (Python 3.10+) for command-style and shape-based decisions.
  - Recognise and avoid unreachable branches.
challenges: [py-conditions-ch-grade, py-conditions-ch-match-command]
quiz:
  - type: output
    question: What does this print?
    code: |
      score = 85
      if score >= 50:
          print("pass")
      elif score >= 80:
          print("distinction")
      else:
          print("fail")
    answer: "pass"
    explanation: "Python checks branches from top to bottom and runs only the first true one. 85 >= 50 is already true, so the elif is never checked - the branches are in the wrong order."
  - type: output
    question: What does this print?
    code: |
      items = []
      if items:
          print("has items")
      else:
          print("empty")
    answer: "empty"
    explanation: An empty list is falsy, so the else branch runs. This is the idiomatic emptiness check.
  - type: output
    question: What does this print?
    code: |
      n = 7
      label = "even" if n % 2 == 0 else "odd"
      print(label)
    answer: "odd"
    explanation: The conditional expression picks the value before if when the condition is true, otherwise the value after else.
  - type: output
    question: What does this print?
    code: |
      command = "stop"
      match command:
          case "start" | "go":
              print("starting")
          case "stop":
              print("stopping")
          case _:
              print("unknown")
    answer: "stopping"
    explanation: "match compares the subject with each case in order. | means \"or\", and _ is the catch-all wildcard."
  - type: choice
    question: In which Python version did the match statement arrive?
    options: ["2.7", "3.6", "3.10", "3.13"]
    answer: 2
    explanation: Structural pattern matching (match/case) was added in Python 3.10. This track uses 3.12+, so you can rely on it.
exercise:
  prompt: >
    Classify the temperature 18 as `cold` (below 10), `mild` (10 up to and including 25) or `hot` (above 25).
    The program prints the wrong word - fix the conditions so it prints `mild`.
  language: python
  starter: |
    temp = 18
    if temp > 10:
        print("hot")
    elif temp > 25:
        print("mild")
    else:
        print("cold")
  expectedOutput: "mild"
  hint: Check the most specific or extreme case first, and make sure every branch can actually be reached.
  solution: |
    temp = 18
    if temp < 10:
        print("cold")
    elif temp <= 25:
        print("mild")
    else:
        print("hot")
---

## Why it matters

Software is full of decisions. Is the password correct? Is the cart empty? Which shipping price applies to this
city? Should this user see the admin page? A program without conditions does the same thing every time; conditions
let it react to data. Getting decisions right is also where many real bugs hide - a branch in the wrong order or a
`>` that should have been `>=` can charge thousands of customers the wrong price.

## The simple explanation

An `if` statement runs its block only when its condition is truthy:

```python norun
if balance >= price:
    print("Payment accepted")
```

Add more branches with `elif` ("else if") and a fallback with `else`. Python checks the conditions **from top to
bottom** and runs **only the first branch whose condition is true**. The rest are skipped, even if they would also
be true.

```python norun
if score >= 80:
    grade = "A"
elif score >= 60:
    grade = "B"
else:
    grade = "C"
```

Because order matters, put the most specific (or the most extreme) condition first.

A **conditional expression** chooses between two *values* on one line:
`status = "adult" if age >= 18 else "minor"`. Use it for simple value choices, not for complex logic.

The **match statement** (Python 3.10+) compares one value - the *subject* - against a list of **patterns**:

```python norun
match http_status:
    case 200:
        text = "OK"
    case 404:
        text = "Not Found"
    case 500 | 502 | 503:
        text = "Server error"
    case _:
        text = "Other"
```

`|` combines alternatives and `_` matches anything. `match` can do much more than a `switch` in other languages:
it can **destructure** sequences, for example `case ["move", direction]:` matches a two-item list whose first item
is `"move"` and stores the second in `direction`. A `case` may also carry a **guard**: `case int(n) if n < 0:`.

## Real-world analogy

A hospital triage nurse checks patients in a fixed order: "Not breathing? -> emergency room. Bleeding heavily? ->
urgent care. Otherwise -> waiting room." The order is the whole point: someone who is both not breathing and
bleeding goes to the emergency room, because that check comes first. An `if/elif/else` chain is that checklist.

`match` is more like a mail sorter who looks at the *shape* of each envelope: a small letter goes here, a parcel with
a customs label goes there, anything else goes to "unknown".

## Visual explanation

```text
            score = 72
                |
        score >= 80 ? --yes--> grade "A" ----+
                | no                         |
        score >= 60 ? --yes--> grade "B" ----+   only ONE branch runs
                | no                         |
             else -----------> grade "C" ----+
                                             |
                                             v
                                       continue program
```

## Code example

```python
def shipping_cost(city: str, total: float) -> int:
    if total >= 2000:
        return 0                      # free shipping, most generous rule first
    elif city == "Dhaka":
        return 60
    elif city in ("Chattogram", "Sylhet", "Khulna"):
        return 100
    else:
        return 150


def describe(command: list[str]) -> str:
    match command:
        case ["help"]:
            return "Showing help"
        case ["add", item]:
            return f"Adding {item}"
        case ["add", *items]:
            return f"Adding {len(items)} items"
        case ["remove", item] if item.isdigit():
            return f"Removing item number {item}"
        case []:
            return "Nothing typed"
        case _:
            return f"Unknown command: {' '.join(command)}"


print(shipping_cost("Dhaka", 500))
print(shipping_cost("Sylhet", 500))
print(shipping_cost("Rajshahi", 2500))

for line in ["help", "add milk", "add eggs bread rice", "remove 3", "remove milk", ""]:
    print(describe(line.split()))

stock = 0
print("in stock" if stock > 0 else "sold out")
```

## Step-by-step walkthrough

1. `shipping_cost` checks the free-shipping rule first. If it came last, a 2500-taka order in Dhaka would be charged
   60 because the `city == "Dhaka"` branch would win.
2. `city in ("Chattogram", "Sylhet", "Khulna")` replaces three `or` comparisons with one readable membership test.
3. `return` inside a branch ends the function immediately, so no other branch runs after it.
4. In `describe`, `line.split()` turns `"add milk"` into the list `["add", "milk"]`.
5. `case ["help"]:` matches a list with exactly one item equal to `"help"`.
6. `case ["add", item]:` matches exactly two items and **binds** the second to the name `item`.
7. `case ["add", *items]:` matches `"add"` followed by any number of items, collected into a list. Because
   the two-item case is checked first, this branch only sees 1 or 3+ items.
8. `case ["remove", item] if item.isdigit():` - the **guard** after `if` must also be true, so `remove milk`
   falls through to `_`.
9. `case []:` matches the empty list produced by splitting an empty string.
10. The last line is a conditional expression and prints `sold out`.

## Common mistakes

* **Wrong branch order.** A broad condition early in the chain swallows the specific ones below it.
* **Gaps and overlaps at boundaries.** Decide explicitly whether 60 belongs to "B" or "C" and use `>=` or `>`
  consistently. Test the boundary values themselves.
* **Writing `if x == True:`.** Just write `if x:`. And for emptiness, `if not items:` beats `if len(items) == 0:`.
* **Using a bare name as a match pattern to compare.** `case limit:` does not compare with a variable called
  `limit` - it captures *anything* into a new name `limit` and always matches. Compare against constants with dotted
  names (`case Color.RED:`) or use a guard.
* **Forgetting `case _:`.** Without it, an unexpected value silently matches nothing.

## Mini assignment

Write `bmi.py` that computes BMI (`weight / height ** 2`) for a few hard-coded people and prints a category:
under 18.5 `underweight`, under 25 `normal`, under 30 `overweight`, otherwise `obese`. Test the exact boundary values
18.5, 25 and 30 and check your output matches the rules. Then write a small `match` that turns the strings
`"y"`, `"yes"`, `"Y"` into `True`, `"n"`, `"no"` into `False`, and anything else into `None`.

## Summary

* `if / elif / else` runs only the first branch whose condition is truthy - order matters.
* Use truthiness for emptiness checks and `in` for "one of these values".
* `x if cond else y` chooses between two values on one line.
* `match` (3.10+) matches values and shapes, with `|` for alternatives, `_` as the wildcard and `if` guards.
* Always test boundaries: the values exactly on the edge of each rule.
