---
id: fund-debugging-mindset
title: The Debugging Mindset
module: fund-debugging-mindset
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [fund-sdlc]
objectives:
  - Read a Python traceback and find the exact line and error type.
  - Follow a repeatable loop - reproduce, read, hypothesise, test, fix, verify.
  - Use print debugging and a debugger with breakpoints.
  - Shrink a problem to the smallest example that still fails.
challenges: [fund-debugging-mindset-ch-fix-average, fund-debugging-mindset-ch-order-the-hunt]
quiz:
  - type: choice
    question: In a Python traceback, where is the line that actually raised the error?
    options:
      - "The first line of the traceback"
      - "The last 'File ... line N' entry, just above the error message"
      - "It is never shown"
      - "Always in main.py line 1"
    answer: 1
    explanation: Python prints the call chain from the outside in. The last File entry is where the error happened; the very last line is the error type and message.
  - type: output
    question: What does this print?
    code: |
      prices = [10, 20, 30]
      total = 0
      for p in prices:
          total = p
      print(total)
    answer: "30"
    explanation: The bug is total = p instead of total += p - each loop overwrites total, so only the last price remains.
  - type: choice
    question: A user says "the report is wrong sometimes". What is your first step?
    options:
      - "Rewrite the report module"
      - "Find a way to reproduce the problem reliably"
      - "Add try/except everywhere"
      - "Restart the server"
    answer: 1
    explanation: Without a reliable reproduction you cannot test a hypothesis or prove a fix.
  - type: output
    question: What does this print?
    code: |
      try:
          int("12a")
      except ValueError as e:
          print(type(e).__name__)
    answer: "ValueError"
    explanation: int() cannot convert "12a", so it raises ValueError; type(e).__name__ is the class name.
  - type: choice
    question: Which error tells you that you used a variable name Python does not know?
    options: ["TypeError", "IndexError", "NameError", "ZeroDivisionError"]
    answer: 2
    explanation: NameError means the name was never defined - often a typo such as totl instead of total.
  - type: output
    question: What does this print?
    code: |
      def last_item(items):
          return items[len(items)]

      try:
          print(last_item([4, 5, 6]))
      except IndexError:
          print("IndexError")
    answer: "IndexError"
    explanation: A list of 3 items has indexes 0, 1, 2. items[len(items)] asks for index 3, which does not exist. The correct expression is items[len(items) - 1] or items[-1].
  - type: choice
    question: You changed one line and the original failing input now works. What should you do before saying it is fixed?
    options:
      - "Nothing, the job is done"
      - "Run other inputs, including edge cases, to check that nothing else broke"
      - "Change a few more lines to be safe"
      - "Delete the code that was not involved"
    answer: 1
    explanation: Verifying means the original reproduction plus other cases. A fix for one input can break another, such as the empty list or a boundary value.
---

## Why it matters

Professional developers spend a large part of every week not writing new code but figuring out why existing code
does something unexpected. The difference between a junior who is stuck for a day and one who fixes the issue in
twenty minutes is rarely intelligence - it is **method**. Good debuggers do not guess randomly and change ten things
at once. They read the evidence, form one hypothesis, test it, and repeat. This lesson gives you that method so that
every red error message becomes a clue instead of a panic.

## The simple explanation

A **bug** is any difference between what the program does and what it should do. There are three broad kinds:

* **Syntax errors** - the code is not valid Python, so it does not start at all (`SyntaxError`, missing colon or
  bracket).
* **Runtime errors (exceptions)** - the code starts but crashes on a line (`ZeroDivisionError`, `KeyError`,
  `TypeError`).
* **Logic errors** - no crash, but the answer is wrong. These are the hardest because nothing tells you where to
  look.

The **debugging loop**:

1. **Reproduce** - make the bug happen on purpose, with known input.
2. **Read** - read the whole error message and traceback, slowly.
3. **Hypothesise** - "I think `count` is 0 when the list is empty".
4. **Test the hypothesis** - add a `print`, set a breakpoint, or write a tiny test. Change *one* thing.
5. **Fix** - make the smallest change that removes the cause, not just the symptom.
6. **Verify** - run the original reproduction again, plus other cases, so the fix did not break something else.

**Reading a traceback.** Python prints the chain of calls that led to the crash. Read it **from the bottom up**:
the last line is the error type and message, the line above it is the code that failed, and the entries above that
show how the program got there.

Common exception names worth memorising:

| Error | Usual meaning |
|---|---|
| `NameError` | a variable or function name is misspelled or not defined yet |
| `TypeError` | wrong type, e.g. `"5" + 3` |
| `ValueError` | right type, wrong value, e.g. `int("abc")` |
| `IndexError` | list position does not exist |
| `KeyError` | dictionary key does not exist |
| `ZeroDivisionError` | division by zero |
| `AttributeError` | the object has no such method or field, e.g. `None.upper()` |

## Real-world analogy

A doctor does not prescribe medicine the moment you say "I feel bad". They ask when it started and what makes it
worse (**reproduce**), look at your temperature and blood test (**read the evidence**), suspect a cause such as
an infection (**hypothesis**), order one specific test to confirm it (**test**), prescribe a treatment
(**fix**), and ask you to come back next week (**verify**). A doctor who gave you five medicines at once would
never know which one worked - and neither will you if you change five lines of code at once.

## Visual explanation

```text
 Traceback (most recent call last):
   File "main.py", line 9, in <module>          <- 3. where it started (your top-level code)
     print(average(scores))
   File "main.py", line 4, in average           <- 2. the line that FAILED - look here first
     return total / len(numbers)
 ZeroDivisionError: division by zero            <- 1. WHAT went wrong - read this first

 Read bottom-up:  1 -> 2 -> 3

 The loop:  reproduce -> read -> hypothesise -> test -> fix -> verify
                ^                                                 |
                +------------- not fixed? new hypothesis ---------+
```

## Code example

Here is a function with a logic bug and a crash hidden in it. Instead of guessing, we add temporary debug prints
that show the values at each step, catch the crash to see its type, and then compare with a fixed version.

```python
def average_buggy(numbers):
    total = 0
    for n in numbers:
        total = n                      # suspicious line
        print(f"  [debug] n={n} total={total}")
    return total / len(numbers)

def average_fixed(numbers):
    if not numbers:                    # handle the empty case explicitly
        return 0.0
    total = 0
    for n in numbers:
        total += n
    return total / len(numbers)

scores = [70, 80, 90]
print("Expected 80.0")
print("Buggy:", average_buggy(scores))

try:
    average_buggy([])
except ZeroDivisionError as e:
    print("Empty list crashes with:", type(e).__name__, "-", e)

print("Fixed:", average_fixed(scores))
print("Fixed, empty:", average_fixed([]))
```

When prints are not enough, use a **debugger**. In VS Code or IntelliJ click left of a line number to set a
**breakpoint**, start in Debug mode, and the program pauses there so you can inspect every variable and step line by
line. Python also has a built-in one:

```python norun
def average(numbers):
    total = 0
    for n in numbers:
        breakpoint()        # pauses here: type p total, p n, then n (next) or c (continue)
        total += n
    return total / len(numbers)
```

## Step-by-step walkthrough

1. We **reproduce** with known input `[70, 80, 90]` and write down the expected answer, `80.0`, *before* running.
   Without an expected value you cannot tell whether output is wrong.
2. The debug prints show `total` jumping 70, 80, 90 instead of growing 70, 150, 240. The **hypothesis** "total is
   being replaced, not added to" is confirmed by evidence, not by guessing.
3. The buggy function returns `90 / 3 = 30.0` - a logic error with no crash.
4. Calling it with `[]` crashes. Catching `ZeroDivisionError` and printing `type(e).__name__` shows the exact
   exception, the same name you would see at the bottom of a traceback.
5. `average_fixed` changes `=` to `+=` and handles the empty list explicitly. One cause, one change each.
6. We **verify** with both the normal input and the edge case. Edge cases - empty input, zero, negative numbers, a
   single item - are where bugs hide.
7. Finally, remove the `[debug]` prints before committing. They were scaffolding, not part of the program.

## Another worked example

This bug does not crash and the code looks reasonable. A shop gives 10% off for orders of 1000 taka **or more**,
but a customer who spent exactly 1000 complains. Instead of testing by hand, we write a small table of cases and let
the program tell us which one fails.

```python
def final_price_buggy(amount):
    if amount > 1000:
        return amount - amount // 10
    return amount

def final_price_fixed(amount):
    if amount >= 1000:
        return amount - amount // 10
    return amount

cases = [(500, 500), (999, 999), (1000, 900), (2000, 1800)]

def check(func):
    failures = 0
    for amount, expected in cases:
        actual = func(amount)
        if actual != expected:
            failures += 1
            print(f"  FAIL amount={amount} expected={expected} got={actual}")
    print(f"{func.__name__}: {len(cases) - failures}/{len(cases)} passed")

check(final_price_buggy)
check(final_price_fixed)
```

What is new here:

* Each case is a pair: an input and the answer we expect **from the business rule**, not from the code.
* The cases sit on the **boundary** (999, 1000) on purpose. `>` and `>=` differ only there, so tests with 500 and
  2000 alone would never find this bug.
* The output first shows `FAIL amount=1000 expected=900 got=1000` and `final_price_buggy: 3/4 passed`, then
  `final_price_fixed: 4/4 passed`.
* `check` receives a function as an argument and `func.__name__` gives its name, so the same cases verify the old
  and the new version. This is the idea behind automated tests, which you will write properly later.

## Common mistakes

* **Not reading the message.** "It does not work" is not a description. The traceback usually names the file, the
  line and the problem.
* **Reading the traceback top-down and stopping.** The most useful lines are at the bottom.
* **Changing many things at once.** If it starts working, you will not know why; if it breaks more, you will not
  know which change did it.
* **Fixing the symptom.** Wrapping everything in `try/except: pass` hides the error, it does not remove it.
* **Assuming instead of checking.** "This variable is definitely a number" - print `type(x)` and find out.
* **Not shrinking the problem.** Cut the failing case down to the smallest input and fewest lines that still fail.
  Often the bug becomes obvious, and if not, you have a perfect question to ask a colleague.
* **Never taking a break.** After an hour of staring, a 10-minute walk or explaining the problem out loud to someone
  (or a rubber duck) often reveals the answer.

## Try it yourself

Three short drills. Predict first, then run.

1. **Name the exception.** Run `[1, 2, 3][3]`, then `{"a": 1}["b"]`, one at a time. *Expected:* `IndexError` for the
   first and `KeyError` for the second.
2. **Find the logic bug.** This should print the sum of 1 to 5: `total = 0`, then `for i in range(1, 5): total += i`,
   then `print(total)`. Add a debug print inside the loop, find the cause and fix it. *Expected:* `10` before the
   fix, `15` after.
3. **Shrink the failure.** A function that computes `sum(values) / len(values)` crashes somewhere inside a list of
   100 lists. Write the smallest input that reproduces the crash. *Expected:* `[]`, giving `ZeroDivisionError`.

Write down your hypothesis in one sentence before each fix - it stops you from guessing.

## Mini assignment

1. Write three tiny programs that deliberately cause a `NameError`, a `TypeError` and an `IndexError`. Run each and
   read the traceback bottom-up. Write one sentence per error explaining it in your own words.
2. Take `average_buggy`, delete the debug print, and use your editor's debugger instead: set a breakpoint on the
   `total = n` line and watch `total` change in the variables panel.
3. Keep a "bug diary" for one week: for every bug you hit, write the symptom, the cause and how you found it. You
   will be surprised how often the same causes repeat.

## Summary

* Bugs are syntax errors, runtime exceptions, or logic errors with wrong results.
* Follow the loop: reproduce, read, hypothesise, test one thing, fix, verify.
* Read tracebacks bottom-up: error type and message, then the failing line, then how you got there.
* Use print debugging for quick checks and breakpoints for step-by-step inspection.
* Shrink the problem, test edge cases, and remove debug code before committing.
* This completes Stage 1 - next, Stage 2 teaches the programming building blocks you will debug for the rest of
  your career.
