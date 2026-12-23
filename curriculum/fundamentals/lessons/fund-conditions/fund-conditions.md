---
id: fund-conditions
title: "Conditions: if, elif and else"
module: fund-conditions
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-input-output]
objectives:
  - Make a program choose between paths with if, elif and else.
  - Write correct boolean conditions with comparisons, and, or and not.
  - Order the branches of an elif chain so the right one wins.
  - Understand indentation as the way Python marks a block.
challenges: [fund-conditions-ch-grade-calculator, fund-conditions-ch-leap-year-bug]
quiz:
  - type: output
    question: What does this print?
    code: |
      temp = 30
      if temp > 35:
          print("hot")
      elif temp > 25:
          print("warm")
      else:
          print("cool")
    answer: "warm"
    explanation: 30 > 35 is False, so Python checks the elif. 30 > 25 is True, so it prints warm and skips the rest.
  - type: output
    question: What does this print?
    code: |
      x = 15
      if x > 10:
          print("A")
      if x > 5:
          print("B")
    answer: |
      A
      B
    explanation: These are two separate if statements, not an elif chain, so both are checked and both are True.
  - type: choice
    question: Which condition is True only for numbers from 1 to 10 inclusive?
    options: ["n > 1 and n < 10", "n >= 1 or n <= 10", "1 <= n <= 10", "not n > 1"]
    answer: 2
    explanation: "1 <= n <= 10 includes both ends. The `or` version is True for every number."
  - type: choice
    question: What is wrong with this code? `if score > 50 print("pass")`
    options:
      - "Nothing"
      - "The colon after the condition is missing and the body must be on an indented line"
      - "if must be written IF"
      - "print cannot be used inside if"
    answer: 1
    explanation: Python needs a colon at the end of the if line and an indented block for the body.
  - type: output
    question: What does this print?
    code: |
      name = ""
      if name:
          print("Hi", name)
      else:
          print("Hi stranger")
    answer: "Hi stranger"
    explanation: An empty string is falsy, so the else branch runs.
  - type: output
    question: What does this print?
    code: |
      n = 15
      if n % 3 == 0:
          print("Fizz")
      if n % 5 == 0:
          print("Buzz")
      elif n % 2 == 1:
          print("Odd")
      else:
          print("Even")
    answer: |
      Fizz
      Buzz
    explanation: "There are two separate statements. The first `if` prints Fizz. The second one is its own if/elif/else chain: n % 5 == 0 is True, so it prints Buzz and its elif and else are skipped."
  - type: choice
    question: "Which single condition does the same as `if logged_in:` with `if is_admin:` nested inside it?"
    options:
      - "if logged_in or is_admin:"
      - "if logged_in and is_admin:"
      - "if not logged_in and is_admin:"
      - "if logged_in == is_admin:"
    answer: 1
    explanation: The inner block runs only when the outer condition AND the inner condition are both True, which is exactly what `and` expresses. The `==` version would also be True when both are False.
exercise:
  prompt: >
    A cinema charges by age: under 12 pay 100, 60 and over pay 120, everyone else pays 200. The program reads one
    age. For the input 65 it should print `120`, but the branches are in the wrong order. Fix it.
  language: python
  input: "65\n"
  starter: |
    age = int(input())
    if age >= 12:
        print(200)
    elif age >= 60:
        print(120)
    else:
        print(100)
  expectedOutput: "120"
  hint: Python stops at the first True branch. 65 >= 12 is already True. Which check should come first?
  solution: |
    age = int(input())
    if age < 12:
        print(100)
    elif age >= 60:
        print(120)
    else:
        print(200)
---

## Why it matters

Until now every line of your programs ran, top to bottom, every time. Real programs **decide**: show the login
page or the dashboard, approve the payment or decline it, charge a child price or an adult price, print "out of
stock" or "add to cart". Conditions are the first tool that lets one program behave differently for different
inputs. Every feature you ever build will contain them, and most logic bugs in production are conditions that
are slightly wrong at the edges - `>` where `>=` was meant.

## The simple explanation

An `if` statement runs a block of code **only when a condition is True**:

```python
balance = 500
price = 350
if balance >= price:
    print("Payment approved")
    balance = balance - price
print("Balance:", balance)
```

The pieces:

* `if` + a **condition** (any expression that is True or False) + a **colon** `:`.
* An **indented block** (4 spaces) - the lines that belong to the `if`. When the indentation ends, the `if` ends.
* `elif` (short for *else if*) adds another condition, checked only if all previous ones were False.
* `else` catches everything that is left. It has no condition.

Python checks the branches **from top to bottom and runs only the first one that is True**. Then it jumps past
the whole chain.

Values used as conditions are converted with `bool()`: `0`, `0.0`, `""`, `[]` and `None` count as False
(*falsy*); everything else counts as True (*truthy*). So `if name:` means "if name is not empty".

## Real-world analogy

A security guard at an office gate follows a checklist from the top: *"Has a staff badge? Let them in. Otherwise,
is the visitor on today's list? Send them to reception. Otherwise, turn them away."* The guard stops at the first
rule that matches - a staff member who also appears on the visitor list is not sent to reception. That is an
`if / elif / else` chain, and the order of the rules on the checklist matters.

## Visual explanation

```text
            +----------------------+
            |  score = 72          |
            +----------+-----------+
                       |
              score >= 80 ? ---- yes ---> print("A") ----+
                       | no                               |
              score >= 60 ? ---- yes ---> print("B") ----+   <- runs, then jumps
                       | no                               |
                    else  ------------> print("F") ------+
                                                          |
                                                          v
                                                  next line of program
```

## Code example

```python
def grade(score):
    if score < 0 or score > 100:
        return "invalid"
    elif score >= 80:
        return "A"
    elif score >= 60:
        return "B"
    elif score >= 40:
        return "C"
    else:
        return "F"

for s in [95, 80, 79, 40, 12, 101]:
    print(s, grade(s))

temperature = 31
is_raining = False
if temperature > 30 and not is_raining:
    print("Go swimming")
elif is_raining:
    print("Take an umbrella")
else:
    print("Go for a walk")

username = "admin"
role = "editor" if username == "admin" else "viewer"   # one-line conditional expression
print(role)
```

(The `def` and `for` lines are a preview of functions and loops - here they just let us test several scores at
once.)

## Step-by-step walkthrough

1. The first check rejects impossible scores. Putting validation first keeps the later branches simple.
2. For `95`, `score >= 80` is True, so `"A"` is returned and the remaining `elif`s are never looked at.
3. For `79`, the A-branch is False, the B-branch (`>= 60`) is True - result `"B"`. Note that we did not need
   `score >= 60 and score < 80`: reaching the second `elif` already proves the score is below 80.
4. `80` hits the boundary exactly; because we used `>=`, it is an A. Always test the boundary values.
5. `101` is caught by the validation branch and returns `"invalid"`.
6. `temperature > 30 and not is_raining` is `True and True`, so "Go swimming" is printed.
7. `x if condition else y` is a compact *conditional expression* for choosing between two values.

Java writes the same logic with parentheses around the condition and braces around each block:

```java norun
if (score < 0 || score > 100) {
    grade = "invalid";
} else if (score >= 80) {
    grade = "A";
} else if (score >= 60) {
    grade = "B";
} else {
    grade = "F";
}
String role = username.equals("admin") ? "editor" : "viewer";   // ternary operator
```

## Another worked example

The grade example had one question with several answers. Real rules are usually messier: several different
reasons to say "no", and a follow-up question that only makes sense after a "yes". This cash machine shows both,
and then a decision placed **inside** another decision.

```python
balance = 5000
amount = 4500
card_blocked = False

# guard checks first: every reason to refuse gets its own branch
if card_blocked:
    message = "card blocked"
elif amount <= 0:
    message = "invalid amount"
elif amount % 500 != 0:
    message = "amount must be a multiple of 500"
elif amount > balance:
    message = "insufficient funds"
else:
    balance -= amount
    message = "take your cash"
    if balance < 1000:               # nested if: only asked after a success
        message += " (low balance)"
print(message, "| balance:", balance)

# a decision inside a decision
day = "Fri"
hour = 15
if day in ("Fri", "Sat"):
    if hour < 12:
        status = "weekend morning"
    else:
        status = "weekend afternoon"
else:
    status = "working day"
print(status)
```

What is new here:

* **Guard branches.** Each `elif` handles one reason to refuse, cheapest check first. Only when every guard is
  False does the `else` do the real work, so the "happy path" never runs with bad data.
* **A nested `if`.** The low-balance question is indented inside the `else`, so it is asked only after a
  successful withdrawal. With `amount = 4500` the first line printed is
  `take your cash (low balance) | balance: 500`.
* **Try other inputs in your head.** `amount = 1300` stops at the third branch (`amount must be a multiple of 500`)
  and the balance stays 5000; `amount = 6000` passes that check and stops at `insufficient funds`.
* **`in` as a condition.** `day in ("Fri", "Sat")` is True when `day` equals any of the listed values - shorter
  and safer than `day == "Fri" or day == "Sat"`.
* **Two levels of decision.** The outer `if` chooses weekend or working day; the inner one runs only for the
  weekend and splits it by time. Output: `weekend afternoon`. Each extra level adds 4 more spaces - more than two
  or three levels is a sign that the logic should be simplified.

## Common mistakes

* **Wrong branch order.** If the most general test comes first (`age >= 12` before `age >= 60`), the specific one
  can never run. Go from most specific to most general, or from highest to lowest threshold.
* **Missing colon or indentation.** `if x > 3` without `:` is a `SyntaxError`; a body that is not indented
  raises `IndentationError`. Use 4 spaces, never a mix of tabs and spaces.
* **`=` instead of `==`** in a condition - a `SyntaxError` in Python, a silent bug in some other languages.
* **`if x == 1 or 2:`** is always True because `2` is truthy on its own. Write `if x == 1 or x == 2:` or
  `if x in (1, 2):`.
* **Several `if`s where you meant `elif`.** Separate `if`s are all checked, so more than one branch can run.
* **Off-by-one boundaries.** "Free for children under 5" is `age < 5`, not `age <= 5`. Read requirements
  carefully and write a test for the exact boundary.
* **Comparing text and numbers.** `input()` gives a str; `"65" >= 60` raises `TypeError`. Convert first.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Even or odd.** Store a whole number in `n` and print `even` or `odd`. *Expected:* `odd` for 7, `even` for 10.
2. **Sign of a number.** For a number `n` print `negative`, `zero` or `positive` with one `if / elif / else` chain.
   *Expected:* `negative` for -3, `zero` for 0, `positive` for 8.
3. **Delivery charge.** Store `total` and `is_member`. Delivery is free (`0`) when the total is at least 1000 **or**
   the customer is a member; otherwise it costs `60` for a total of at least 500 and `100` below that.
   *Expected:* `0` for (1200, False), `60` for (700, False), `0` for (300, True), `100` for (300, False).

For every condition you write, test the value exactly **on** the boundary (500, 1000) as well as one on each side -
that is where conditions break.

## Mini assignment

Write an "electricity bill" program. It reads the units used in a month and prints the bill using these slabs:
the first 100 units cost 5 per unit, units 101-300 cost 7 per unit, and every unit above 300 costs 10. If the
input is negative, print `invalid`. Test it with `0`, `100`, `101`, `300`, `301` and `-5`, and write the expected
answers down **before** you run it. Getting the boundaries right is the whole exercise.

## Summary

* `if condition:` runs an indented block only when the condition is True; `elif` and `else` add alternatives.
* Python checks branches from top to bottom and runs **only the first** True one.
* Combine conditions with `and`, `or`, `not`; empty values are falsy.
* Order branches carefully and always test the boundary values.
* Next you will make code repeat with **loops**.
