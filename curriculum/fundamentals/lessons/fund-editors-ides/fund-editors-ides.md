---
id: fund-editors-ides
title: IDEs and Code Editors
module: fund-editors-ides
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-command-line-power-tools]
objectives:
  - Explain the difference between a plain text editor, a code editor and an IDE.
  - Choose between VS Code and IntelliJ IDEA for a given language.
  - Use the features that save the most time - completion, navigation, refactoring, the integrated terminal.
  - Set a breakpoint and step through a program with a debugger.
challenges: [fund-editors-ides-ch-debugger-pause, fund-editors-ides-ch-rename-safely]
exercise:
  prompt: >
    A colleague says the average of the scores 72, 91 and 58 should be 73.7, but this program prints a bigger
    number. Imagine pausing it with a breakpoint on the return line and inspecting the variables - then fix the bug
    so it prints `Average: 73.7`.
  language: python
  starter: |
    def average(numbers):
        total = sum(numbers)
        return total / (len(numbers) - 1)

    scores = [72, 91, 58]
    print("Average:", round(average(scores), 1))
  expectedOutput: "Average: 73.7"
  hint: In the debugger, total is 221 and len(numbers) is 3. What are you really dividing by?
  solution: |
    def average(numbers):
        total = sum(numbers)
        return total / len(numbers)

    scores = [72, 91, 58]
    print("Average:", round(average(scores), 1))
quiz:
  - type: choice
    question: What is the main difference between a code editor such as VS Code and a full IDE such as IntelliJ IDEA?
    options:
      - "Only an IDE can save files"
      - "An IDE deeply understands one language ecosystem and bundles build, run, debug and refactoring tools; a code editor is lighter and gains those through extensions"
      - "Code editors only work on Linux"
      - "There is no difference, the words mean the same"
    answer: 1
    explanation: Both edit code; an IDE ships with deep language understanding and tooling, while an editor starts light and grows with extensions.
  - type: choice
    question: What does a breakpoint do?
    options:
      - "Deletes the line it is on"
      - "Pauses the program at that line while debugging so you can inspect variables"
      - "Makes the program run faster"
      - "Marks the line as a comment"
    answer: 1
    explanation: The debugger stops before running that line; you can then look at every variable and step forward one line at a time.
  - type: output
    question: You step through this program with a debugger. What is the value printed at the end?
    code: |
      total = 0
      for price in [10, 20, 30]:
          total = total + price
      print(total)
    answer: "60"
    explanation: "Watching total in the debugger you would see 0, 10, 30 and finally 60."
  - type: choice
    question: You want to rename a function used in 40 files. What is the safest way?
    options:
      - "Find-and-replace the text in every file"
      - "Use the IDE's Rename refactoring (F2 in VS Code, Shift+F6 in IntelliJ)"
      - "Rename it in one file and wait for users to report errors"
      - "Copy the function under the new name and keep both forever"
    answer: 1
    explanation: The rename refactoring understands the code, so it changes real usages and skips unrelated text that merely looks the same.
  - type: output
    question: You put a breakpoint on the last line and look at the Variables panel. What does the program print when you press Continue?
    code: |
      def double(n):
          return n * 2

      x = 3
      y = double(x)
      x = y + 1
      print(x, y)
    answer: "7 6"
    explanation: "double(3) returns 6, so y is 6. Then x is replaced by y + 1 = 7. The Variables panel would show x = 7 and y = 6 just before the print runs."
  - type: choice
    question: A loop processes 5000 orders and only the order with id 4321 gets a wrong total. What is the most efficient way to inspect that one round?
    options:
      - "Put a normal breakpoint in the loop and press Continue until you reach it"
      - "Put a conditional breakpoint in the loop with the condition order_id == 4321"
      - "Add a print for every variable and read all 5000 blocks of output"
      - "Run the program again and hope the total is right this time"
    answer: 1
    explanation: A conditional breakpoint pauses only when its condition is True, so the debugger skips the 4320 healthy rounds and stops exactly on the one you need to look at.
---

## Why it matters

You will spend more hours inside your editor than in any other program. A good setup catches typos while you type,
jumps to the definition of any function in one click, runs tests with a shortcut, and lets you pause a running
program to look inside it. A bad setup - or not knowing the features of a good one - turns every small task into
manual searching and guessing.

Employers also expect it. In a pair-programming interview, being comfortable in your editor makes you look (and
feel) like someone who already does this every day.

## The simple explanation

There are three levels of tools for writing code:

1. **Plain text editor** - Notepad, TextEdit, nano. They save characters to a file and nothing more.
2. **Code editor** - **Visual Studio Code (VS Code)**, Sublime Text, Vim, Neovim. Fast and light, with syntax
   colouring, many languages, and **extensions** that add features.
3. **IDE (Integrated Development Environment)** - **IntelliJ IDEA** (Java, Kotlin), **PyCharm** (Python),
   **Visual Studio** (C#), Android Studio. Everything in one box: editor, build tools, run configurations, debugger,
   test runner, database browser, deep refactoring.

The features that matter most, whatever tool you use:

| Feature | What it does for you |
|---|---|
| Syntax highlighting | Colours keywords, strings and comments so mistakes stand out. |
| Code completion (IntelliSense) | Suggests names and methods as you type. |
| Inline errors (linting) | Underlines problems before you even run the code. |
| Go to definition | Jump to where a function or class is written. |
| Find usages | Show every place a function is called. |
| Refactoring | Safely rename, extract a method, move a file - updating every usage. |
| Integrated terminal | A shell inside the editor, already in your project folder. |
| Debugger | Pause the program at a **breakpoint** and inspect variables. |
| Git integration | See changes, stage, commit and resolve conflicts visually. |
| Formatter | Re-indents and tidies code automatically on save. |

**Which one should you use?**

* **VS Code** - free, runs everywhere, excellent for Python, JavaScript/TypeScript, web front ends, and as a
  general-purpose editor. Install the official *Python* extension (by Microsoft) for Python work.
* **IntelliJ IDEA** - the industry standard for Java and Spring Boot. The free *Community Edition* covers core Java;
  the paid *Ultimate Edition* adds Spring and web tooling (students can often get it free).
* **PyCharm** - IntelliJ's sibling for Python and Django.

Many professionals use both: IntelliJ for the Java backend, VS Code for everything else.

## Real-world analogy

A plain text editor is a pen and paper. A code editor is a smart notebook with spell-check and sticky tabs, to
which you can clip extra tools. An IDE is a fully equipped workshop: the workbench, the measuring tools, the saw
and the safety goggles are all already installed, labelled, and know about each other. The workshop is heavier and
takes longer to "open the doors", but for building a whole house (a large Java project) it is the right place.

## Visual explanation

```text
 +-------------------------------------------------------------------+
 | Explorer     |  main.py                                     x     |
 |  project/    |  1  def average(numbers):                         |
 |   main.py    |  2      total = sum(numbers)                      |
 |   tests/     |  3 (o)  return total / len(numbers)   <- breakpoint|
 |   README.md  |  4                                                |
 |--------------|-------------------------------------------------- |
 | VARIABLES    |  TERMINAL   PROBLEMS   DEBUG CONSOLE              |
 |  numbers=[4, |  $ python main.py                                 |
 |   6, 8]      |                                                   |
 |  total=18    |                                                   |
 +-------------------------------------------------------------------+
   ^ debugger shows live values         ^ integrated terminal
```

## Code example

Open this program in VS Code (with the Python extension) or PyCharm and follow the walkthrough with the debugger:

```python
def average(numbers):
    total = sum(numbers)
    return total / len(numbers)


def grade(score):
    if score >= 80:
        return "A"
    if score >= 60:
        return "B"
    return "C"


scores = [72, 91, 58]
avg = average(scores)
print("Average:", round(avg, 1))
for s in scores:
    print(s, grade(s))
```

Press **Run** here first to see the normal output, then debug it locally.

## Step-by-step walkthrough

1. **Open the folder, not just the file.** In VS Code use *File > Open Folder*; in IntelliJ *File > Open*. The tool
   then understands your whole project: imports, tests, Git.
2. **Pick the interpreter / SDK.** VS Code shows the Python version in the status bar; click it to choose. IntelliJ
   asks for a *Project SDK* (for example JDK 21). Wrong interpreter = mysterious "module not found" errors.
3. **Set a breakpoint.** Click in the margin left of line 3 (`return total / len(numbers)`). A red dot appears.
4. **Start debugging.** Press **F5** in VS Code, or the bug icon (Shift+F9) in IntelliJ/PyCharm. The program stops at
   the red dot *before* running that line.
5. **Inspect.** The *Variables* panel shows `numbers = [72, 91, 58]` and `total = 221`. You can hover over any
   variable in the editor too.
6. **Step.** *Step Over* (F10 / F8) runs the current line; *Step Into* (F11 / F7) goes inside a function call;
   *Continue* (F5 / F9) runs to the next breakpoint. Step into `grade(s)` and watch which `if` matches.
7. **Experiment.** Change `scores` to an empty list and debug again: you will stop on line 3 and see that
   `len(numbers)` is `0` - the exact cause of the `ZeroDivisionError` that follows.

Shortcuts worth learning in week one:

| Action | VS Code | IntelliJ / PyCharm |
|---|---|---|
| Command palette / search everything | Ctrl+Shift+P | Shift Shift |
| Open file by name | Ctrl+P | Ctrl+Shift+N |
| Go to definition | F12 | Ctrl+B |
| Rename symbol | F2 | Shift+F6 |
| Format document | Shift+Alt+F | Ctrl+Alt+L |
| Toggle terminal | Ctrl+` | Alt+F12 |
| Comment line | Ctrl+/ | Ctrl+/ |

(On macOS use Cmd instead of Ctrl.)

## Another worked example

The first example stopped on every visit to one line. Real bugs usually hide in **one** round of a loop: a cart has
five items and the customer complains that one of them was given away for free. Stopping five times and pressing
Continue is fine for five items, but not for five thousand - so this time we use a **conditional breakpoint** and
the **call stack**.

```python
def apply_discount(price, percent):
    discount = price * percent / 100
    return price - discount


def cart_total(items):
    total = 0
    for name, price, percent in items:
        final = apply_discount(price, percent)
        total += final
        print(f"{name:10} {price:6} -> {final:8.1f}")
    return total


cart = [
    ("keyboard", 2500, 10),
    ("mouse", 800, 0),
    ("monitor", 18000, 15),
    ("cable", 150, 100),
    ("headset", 3200, 25),
]
print("Total:", cart_total(cart))
```

What is new here:

* **Conditional breakpoint.** Set a breakpoint on `return price - discount`, right-click the red dot and choose
  *Edit Breakpoint* (VS Code) or *Condition* (IntelliJ/PyCharm), then type `percent >= 100`. The program now runs
  through the keyboard, the mouse and the monitor without stopping and pauses only on the suspicious item.
* **Call stack.** When it pauses, the *Call Stack* panel shows `apply_discount` on top, `cart_total` below it and
  the main module at the bottom. Click `cart_total` and the Variables panel switches to that function: you see
  `name = 'cable'` and `total = 18350.0` - the function that *called* you often holds the real clue.
* **Watch expression.** Add `price - discount` to the *Watch* panel. It shows `0.0` before the `return` line has
  even run, so you can test an idea without changing the code.
* **Step Out** (Shift+F11 in VS Code, Shift+F8 in IntelliJ) finishes the current function and stops again in the
  caller - the quick way back up after a Step Into.
* The program is not "wrong" as code: the data is. The output ends with `cable         150 ->      0.0`, then the
  headset line, then `Total: 20750.0`. The debugger showed you **which input** produces the strange result, and that
  is what you report to the team.

## Common mistakes

* **Installing twenty extensions on day one.** Each one slows the editor and some conflict. Start with the official
  language extension, a formatter and GitLens or the built-in Git view.
* **Debugging with `print` only.** Prints are fine for quick checks, but a debugger shows *every* variable at once
  without editing and rerunning the code.
* **Wrong interpreter or SDK.** If imports fail in the editor but work in the terminal (or the reverse), the two are
  using different Python/JDK installations.
* **Ignoring the yellow and red underlines.** The editor is telling you something before the user does. Hover and
  read.
* **Find-and-replace instead of rename refactoring.** Text replace also changes comments, strings and unrelated
  names that happen to match.
* **Opening a single file instead of the project folder** - completion and navigation then only half work.

## Try it yourself

Three short drills. Do them in your own editor with the code example from this lesson open as a folder.

1. **Navigate without the mouse.** Put the cursor on the call `average(scores)` and press the *Go to definition*
   shortcut, then use the *Rename symbol* shortcut on `avg` and call it `mean_score`. *Expected:* the cursor jumps
   to line 1 (`def average`), and after the rename both places that used `avg` say `mean_score`.
2. **Read values in the debugger.** Set a breakpoint on the line `return "B"` and start debugging. *Expected:* the
   program pauses exactly once, and the Variables panel shows `score = 72` (91 returns earlier with "A", 58 never
   reaches that line).
3. **Conditional breakpoint.** Set a breakpoint on the first line inside `grade` with the condition `score < 60`.
   *Expected:* the program pauses only once, with `score = 58`; press Step Over twice and watch it reach
   `return "C"`.

If the debugger does not stop where you expect, check that you started it with *Debug* (F5), not with a plain
*Run* - a normal run ignores every breakpoint.

## Mini assignment

1. Install VS Code with the Python extension (see the *Install VS Code and IntelliJ* setup guide in Resources). If
   you plan to learn Java, install IntelliJ IDEA Community Edition too.
2. Create a folder `editor-practice`, open it as a folder, and paste in the code example.
3. Set a breakpoint inside `grade`, start the debugger, and write down the value of `score` the first three times
   it stops.
4. Use the Rename refactoring to rename `average` to `mean`, and check that both usages changed.
5. Learn three shortcuts from the table and use them for a whole day without touching the mouse for those actions.

## Summary

* Text editor < code editor (VS Code) < IDE (IntelliJ IDEA, PyCharm): more built-in understanding as you go right.
* VS Code is the flexible all-rounder; IntelliJ IDEA is the standard for Java and Spring.
* The big time-savers are completion, go-to-definition, rename refactoring, the integrated terminal and the
  debugger.
* A breakpoint pauses the program so you can inspect variables and step line by line.
* Next you will protect all this work with **Git**, the version-control system every team uses.
