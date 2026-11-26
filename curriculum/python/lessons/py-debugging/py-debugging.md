---
id: py-debugging
title: Debugging - Tracebacks, pdb and the VS Code Debugger
module: py-debugging
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [py-exceptions, py-logging]
objectives:
  - Read a traceback from the bottom up and find the line that failed and why.
  - Follow a systematic debugging process - reproduce, isolate, hypothesise, verify.
  - Use breakpoint() and the pdb commands n, s, c, p, pp, l, w, u, d and q.
  - Set breakpoints, step through code and inspect variables in the VS Code debugger.
challenges: [py-debugging-ch-read-traceback]
quiz:
  - type: choice
    question: Where should you start reading a Python traceback?
    options:
      - "At the top line, 'Traceback (most recent call last)'"
      - "At the last line (the exception type and message), then the frames just above it"
      - "In the middle"
      - "Only the file names matter"
    answer: 1
    explanation: The last line says what went wrong; the last frame above it says where. Frames above that show how you got there.
  - type: choice
    question: In pdb, what is the difference between n (next) and s (step)?
    options:
      - "There is none"
      - "n runs the current line and stops at the next line in the same function; s goes inside a function called on the current line"
      - "n restarts the program, s stops it"
      - "s skips the current line without running it"
    answer: 1
    explanation: Use s to dive into a call, n to stay at the current level, c to continue to the next breakpoint.
  - type: output
    question: What does this print?
    code: |
      def parse(values):
          total = 0
          for v in values:
              try:
                  total += int(v)
              except ValueError as e:
                  print(type(e).__name__, "on", repr(v))
          return total

      print(parse(["3", "x", "4"]))
    answer: |
      ValueError on 'x'
      7
    explanation: The bad value is reported with repr so hidden spaces or quotes become visible, then the loop continues.
  - type: choice
    question: What does calling breakpoint() do in Python 3.7+?
    options:
      - "Raises an exception"
      - "Pauses the program and opens the debugger (pdb by default) at that line"
      - "Prints all variables and exits"
      - "Nothing unless running in VS Code"
    answer: 1
    explanation: breakpoint() calls sys.breakpointhook, which starts pdb unless PYTHONBREAKPOINT changes or disables it (PYTHONBREAKPOINT=0).
  - type: choice
    question: "A traceback ends with `KeyError: 'email'`. What is the most likely cause?"
    options:
      - "The email variable is None"
      - "A dict was indexed with the key 'email' but has no such key"
      - "The program ran out of memory"
      - "The file email.py is missing"
    answer: 1
    explanation: KeyError means a missing dictionary key. Check the dict's real keys (print(d.keys())) - often a spelling or case difference.
exercise:
  prompt: >
    The function should return the average order value per customer, but it crashes. Read the error, find the bug
    and fix it (do not just catch the exception). The program must print `{'rina': 150.0, 'tamim': 80.0}`.
  language: python
  starter: |
    orders = [
        {"customer": "Rina", "amount": 100},
        {"customer": "rina ", "amount": 200},
        {"customer": "Tamim", "amount": 80},
    ]


    def average_per_customer(orders):
        totals = {}
        counts = {}
        for order in orders:
            name = order["customer"].strip().lower()
            totals[name] = totals.get(name, 0) + order["amount"]
            counts[name] += 1
        return {name: totals[name] / counts[name] for name in totals}


    print(average_per_customer(orders))
  expectedOutput: "{'rina': 150.0, 'tamim': 80.0}"
  hint: The traceback ends with KeyError on the counts line. counts starts empty - how did the totals line avoid the same problem?
  solution: |
    orders = [
        {"customer": "Rina", "amount": 100},
        {"customer": "rina ", "amount": 200},
        {"customer": "Tamim", "amount": 80},
    ]


    def average_per_customer(orders):
        totals = {}
        counts = {}
        for order in orders:
            name = order["customer"].strip().lower()
            totals[name] = totals.get(name, 0) + order["amount"]
            counts[name] = counts.get(name, 0) + 1
        return {name: totals[name] / counts[name] for name in totals}


    print(average_per_customer(orders))
---

## Why it matters

Professional developers spend a large share of their time not writing new code but figuring out why existing code
does something unexpected. The difference between a junior who is stuck for a day and one who fixes the bug in
twenty minutes is rarely intelligence - it is **method**: reading the error properly, reproducing the problem,
forming a hypothesis and checking it with the right tool.

Python gives you excellent clues: detailed tracebacks (with `^^^^` markers since 3.11), an interactive debugger in
the standard library (`pdb`) and first-class editor debuggers. This lesson teaches you to use all three.

## The simple explanation

**Reading a traceback.** When an exception is not caught, Python prints the chain of function calls that led to it.

```text
Traceback (most recent call last):
  File "report.py", line 14, in <module>          <- 3. where it started (your script)
    print(build_report(rows))
          ~~~~~~~~~~~~^^^^^^
  File "report.py", line 9, in build_report      <- 2. the function that was running
    total += row["price"] * row["qty"]
             ~~~^^^^^^^^^
KeyError: 'price'                                <- 1. READ THIS FIRST: what went wrong
```

Read **bottom-up**: the last line is the exception type and message; the frame directly above is the exact line;
earlier frames show who called whom. Frames inside libraries (`site-packages`) are usually not the culprit - find the
last frame that is **your** code.

**The debugging loop.**

1. **Reproduce** reliably with the smallest input.
2. **Read** the error and the code around the failing line.
3. **Hypothesise**: "I think `row` has no `price` key because the CSV header says `Price`."
4. **Verify** with evidence: a `print(repr(...))`, a log line, or the debugger. Do not change code at random.
5. **Fix** the cause, then add a test so it never returns.

## Real-world analogy

A doctor does not prescribe medicine by guessing. She asks where it hurts (the exception message), examines that
spot (the failing line), orders a test to confirm her theory (a print or a breakpoint), and only then treats the
cause - not just the symptom. Wrapping a crash in `try/except: pass` is like giving painkillers for a broken leg: the
complaint stops, the damage continues.

## Code example

A small bug hunt. The function should count words per line, but the total is wrong:

```python
def count_words(lines):
    counts = []
    for line in lines:
        words = line.split(" ")          # suspicious: what about double spaces?
        counts.append(len(words))
    return counts


text = ["hello world", "one  two", ""]
result = count_words(text)
print(result)                            # expected [2, 2, 0]

# Step 1 - verify with evidence instead of guessing
for line in text:
    print(repr(line), "->", line.split(" "))

# Step 2 - the fix: split() with no argument splits on any whitespace and drops empty strings
print([len(line.split()) for line in text])
```

The evidence shows `'one  two'.split(" ")` returns `['one', '', 'two']` and `''.split(" ")` returns `['']`.

Using the interactive debugger - add a `breakpoint()` and run the file in a terminal:

```python norun
def count_words(lines):
    counts = []
    for line in lines:
        breakpoint()                    # execution pauses here, a (Pdb) prompt appears
        words = line.split(" ")
        counts.append(len(words))
    return counts
```

```text
(Pdb) p line                 print an expression        -> 'one  two'
(Pdb) n                      run this line, stop at the next
(Pdb) pp words               pretty-print               -> ['one', '', 'two']
(Pdb) l                      list source around the current line
(Pdb) w                      where: show the call stack
(Pdb) u / d                  move up / down the stack to inspect callers
(Pdb) s                      step INTO a function call on this line
(Pdb) b 12                   set a breakpoint at line 12
(Pdb) c                      continue until the next breakpoint
(Pdb) q                      quit the debugger (stops the program)
```

You can also start any script under the debugger without editing it: `python -m pdb report.py`, or jump into the
failing frame after a crash with `python -i report.py` followed by `import pdb; pdb.pm()`.

**VS Code debugger.** Install the Python extension, open the file, click in the gutter left of a line number to set
a red breakpoint dot and press **F5** (choose "Python File"). Then use **F10** step over, **F11** step into,
**Shift+F11** step out, **F5** continue. The *Variables* panel shows locals, *Watch* evaluates expressions, and the
*Debug Console* lets you run Python in the paused frame. For repeatable setups VS Code stores a configuration:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Run report.py with sample data",
      "type": "debugpy",
      "request": "launch",
      "program": "${workspaceFolder}/report.py",
      "args": ["data/sample.csv"],
      "console": "integratedTerminal",
      "justMyCode": true
    }
  ]
}
```

That file lives in `.vscode/launch.json`. Right-clicking a breakpoint lets you add a **condition** (`line == ""`)
so it only pauses for the interesting iteration.

## Step-by-step walkthrough

1. The first run prints `[2, 3, 1]` instead of `[2, 2, 0]` - a **logic bug**, no traceback at all. These are the
   bugs where method matters most.
2. Instead of guessing, we print `repr(line)` and the result of the suspicious call. `repr` reveals hidden
   characters: double spaces, trailing `\n`, tabs, `'None'` as a string.
3. The evidence explains everything: `split(" ")` creates empty strings between consecutive spaces, and splitting an
   empty string gives `['']` (one element).
4. The fix is `split()` without arguments. We confirm it by printing the new result, and in a real project we would
   add a parametrized test with these three lines.
5. With `breakpoint()`, the same investigation happens interactively: `p line`, `n`, `pp words`. Remove the
   breakpoint before committing - linters such as ruff can flag forgotten ones.
6. In VS Code the same steps are clicks: breakpoint, F5, inspect *Variables*, F10 through the loop.

## Common mistakes

* **Reading the traceback top-down** and getting lost in framework frames.
* **Changing several things at once.** If it starts working, you will not know which change fixed it - and the
  others may have introduced new bugs.
* **Swallowing exceptions** (`except: pass`) to make an error "go away".
* **Printing without `repr`.** `print(value)` shows `5` for both `5` and `"5"`; `repr` shows `'5'`.
* **Forgetting `breakpoint()` in committed code**, which freezes a server or CI job waiting for input.
* **Not reproducing first.** If you cannot trigger the bug on demand, you cannot know it is fixed.
* **Debugging the wrong file or interpreter.** Check `sys.executable` and that you saved the file.

## Mini assignment

Write a 30-line script that reads `name,score` lines and prints the class average and the top student, and
deliberately plant three bugs: a `KeyError`, an off-by-one in a loop and a string/number comparison
(`"9" > "10"`). Swap scripts with a friend (or wait a day) and fix them using: one traceback read bottom-up, one
`print(repr(...))` investigation and one session with `breakpoint()` using `n`, `p` and `c`. Write down your
hypothesis *before* each fix.

## Summary

* Read tracebacks bottom-up: exception type and message, then the last frame of your own code.
* Debug with a loop: reproduce, read, hypothesise, verify with evidence, fix, add a test.
* `print(repr(x))` and logging are quick evidence; `breakpoint()` / `python -m pdb` give an interactive debugger
  (`n`, `s`, `c`, `p`, `pp`, `l`, `w`, `u`, `d`, `b`, `q`).
* VS Code: gutter breakpoints, F5, F10/F11, Variables and Debug Console, `launch.json` for repeatable runs.
* Next: saving your working states safely with **Git**.
