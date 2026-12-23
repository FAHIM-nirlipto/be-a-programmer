---
id: py-intro
title: What Python Is and Why People Love It
module: py-intro
order: 1
difficulty: beginner
minutes: 20
language: python
prerequisites: []
objectives:
  - Describe what Python is and the kinds of jobs it is used for.
  - Explain the difference between an interpreted language like Python and a compiled language like Java.
  - Write and run a first program that uses print().
  - Control how print() separates and ends its output.
challenges: [py-intro-ch-predict-print]
quiz:
  - type: choice
    question: Which statement about Python is true?
    options:
      - "Python code must be compiled to an .exe before it can run"
      - "Python is read and executed by an interpreter, line by line from your source file"
      - "Python can only be used for data science"
      - "Python programs must contain a class called Main"
    answer: 1
    explanation: The python interpreter reads your .py file and runs it. (Internally it compiles to bytecode first, but you never do a separate build step.)
  - type: output
    question: What does this print?
    code: |
      print("a", "b", "c", sep="-")
    answer: "a-b-c"
    explanation: sep replaces the default single space that print() puts between its arguments.
  - type: output
    question: What does this print?
    code: |
      print("Hello", end=" ")
      print("world")
    answer: "Hello world"
    explanation: end=" " replaces the newline that print() normally adds, so the second print continues on the same line.
  - type: choice
    question: What does indentation (leading spaces) mean in Python?
    options:
      - "Nothing, it is only for readability"
      - "It marks which lines belong to a block, such as the body of an if or a loop"
      - "It turns a line into a comment"
      - "It makes the line run faster"
    answer: 1
    explanation: Python uses indentation instead of curly braces to group statements into blocks. Wrong indentation is a real error.
  - type: output
    question: What does this print?
    code: |
      print("1", "2", sep="+", end="=")
      print(1 + 2)
    answer: "1+2=3"
    explanation: sep="+" joins the two strings as 1+2, end="=" replaces the newline with =, and the second print adds the numbers and continues on the same line with 3.
  - type: choice
    question: A script has 10 print lines. Line 7 is misspelled as `Print("seven")`. What happens when you run the file?
    options:
      - "Nothing is printed, because Python checks every name before it starts"
      - "Lines 1 to 6 print normally, then the program stops at line 7 with a NameError"
      - "Python skips line 7 and prints the other nine lines"
      - "All ten lines print, followed by a warning"
    answer: 1
    explanation: The interpreter runs the file from top to bottom and only discovers the unknown name Print when it reaches line 7. Everything before it has already run; everything after it never runs.
exercise:
  prompt: >
    Change the program so it prints exactly two lines: `Hello, Python!` on the first line and
    `I am learning to code.` on the second line.
  language: python
  starter: |
    print("Hello, World!")
  expectedOutput: |
    Hello, Python!
    I am learning to code.
  hint: Each call to print() produces one line. You need two calls.
  solution: |
    print("Hello, Python!")
    print("I am learning to code.")
---

## Why it matters

Python is one of the most widely used programming languages in the world. Teams use it to automate boring office
work, build web backends (Django, FastAPI, Flask), analyse data, train machine-learning models, write test
automation, glue different systems together and run servers. Many universities teach it as a first language because
the code reads almost like English.

Learning Python gives you a tool you can use on day one - renaming 500 files, cleaning a spreadsheet, checking a
website - and a language that companies hire for. It is also a great second language if you already know Java:
you will be surprised how much less code you need to write for the same job.

## The simple explanation

A **programming language** is a precise way of giving instructions to a computer. Python is a language with three
big personalities:

* **Readable.** Python was designed so that code is easy to read. There are no semicolons at the end of lines and no
  curly braces around blocks - **indentation** (the spaces at the start of a line) shows which lines belong together.
* **Interpreted.** You do not build a separate executable. You hand your `.py` file to the **Python interpreter**
  (the program called `python`) and it runs your instructions from top to bottom. Behind the scenes it turns your
  code into *bytecode* for speed, but that step is automatic.
* **Dynamically typed.** You do not write the type of a variable. `age = 21` is enough; Python figures out that `21`
  is an integer while the program runs. Types still exist - they are just checked at run time instead of compile
  time.

The very first function every Python learner meets is `print()`. It takes one or more values and writes them to
the screen (to be exact, to **standard output**, often called *stdout*).

```python
print("Hello, World!")
```

That single line is a complete Python program. Compare that with Java, where the same job needs a class, a `main`
method and several keywords.

## Real-world analogy

Think of a recipe card in a kitchen. A compiled language is like a restaurant that first translates the whole
recipe into a factory production line, tests the line, and only then starts cooking. Python is like a cook who
reads the recipe card aloud and does each step immediately: "Boil water. Add rice. Wait ten minutes." If step 7 is
written wrongly, the cook still happily performs steps 1 to 6 and only stops when reaching step 7.

That is exactly how Python behaves: a mistake on line 7 is only discovered when line 7 runs. It makes Python fast
to experiment with, and it is why testing your code matters so much.

## Visual explanation

```text
  hello.py  (your source code, plain text)
      |
      v
  +----------------------+
  |  python interpreter  |   reads the file, compiles to bytecode,
  |  (CPython 3.12+)     |   then executes it statement by statement
  +----------------------+
      |
      v
  stdout:  Hello, World!
```

## Code example

```python
print("Welcome to Be A Programmer")
print("Python version used in this track: 3.12 or newer")

# print() accepts several values and puts a space between them
print("Language:", "Python", "| Year created:", 1991)

# sep changes the separator, end changes what is printed at the end
print("2026", "11", "19", sep="-")
print("Loading", end="")
print("...", end="")
print(" done!")

# Text in quotes is a string; numbers are written without quotes
print(7 + 3)
print("7" + "3")
```

Press **Run** and look carefully at the last two lines.

## Step-by-step walkthrough

1. `print("Welcome to Be A Programmer")` writes the text between the quotes and then a newline, so the next output
   starts on a fresh line.
2. Lines that begin with `#` are **comments**. Python ignores them completely; they are notes for humans.
3. `print("Language:", "Python", "| Year created:", 1991)` passes four values separated by commas. `print()`
   converts each one to text and joins them with a single space. Notice that `1991` is a number, not text, and
   print still handles it.
4. `sep="-"` is a **keyword argument**. It tells `print()` to put `-` between the values instead of a space, so the
   output is `2026-11-19`.
5. `end=""` replaces the newline at the end with nothing, so `Loading`, `...` and ` done!` all appear on one line:
   `Loading... done!`.
6. `print(7 + 3)` adds two numbers and prints `10`.
7. `print("7" + "3")` joins two **strings** and prints `73`. The quotes completely change the meaning of `+`. You
   will study this properly in the Variables and Operators lessons.

## Another worked example

The first example tried the features of `print()` one by one. This one combines them for a real job: a tea stall
wants a small receipt on the screen. Everything is done with `print()` alone - no variables yet - so you can see
how far `sep`, `end` and a few small tricks already take you.

```python
# A small shop receipt built only with print()
print("=" * 28)
print("      DHAKA TEA STALL")
print("=" * 28)

# sep="" glues the parts together with nothing in between
print("Order #", 4521, sep="")

# several values with a custom separator between the columns
print("Tea", 2, 30, sep=" | ")
print("Biscuit", 4, 40, sep=" | ")
print("Samosa", 3, 45, sep=" | ")

# print() with no arguments writes an empty line
print()

# end=" " keeps the next print on the same line
print("Total:", end=" ")
print(30 + 40 + 45, "taka")

# \n inside a string starts a new line in the middle of one print
print("Thank you!\nCome again.")
```

What is new here:

* `"=" * 28` repeats a string: a string multiplied by a number gives that many copies, here a line of 28 `=`
  characters. It is the quickest way to draw a border.
* `sep=""` (an empty string) removes the space completely, so `"Order #"` and `4521` print as `Order #4521`.
  `sep` can also be longer than one character: `sep=" | "` produces rows such as `Tea | 2 | 30`.
* `print()` with nothing between the parentheses prints only the newline - an empty line that separates the items
  from the total.
* Python calculates `30 + 40 + 45` **before** printing, and because of `end=" "` on the line above, the result
  appears as `Total: 115 taka` on one line.
* `\n` is the **newline character**. Inside a string it breaks the line, so the last `print()` produces two lines:
  `Thank you!` and `Come again.`. The whole receipt is 11 lines long, including the empty one.

## Common mistakes

* **Forgetting the parentheses.** `print "hi"` was valid in Python 2, which reached end of life in 2020. In Python 3
  `print` is a function and needs parentheses: `print("hi")`. If you find old tutorials using Python 2 syntax,
  skip them.
* **Mismatched quotes.** `print("hello')` fails with a `SyntaxError` because the string opens with `"` and never
  closes. Use the same quote character on both sides.
* **Unexpected indentation.** A line that starts with spaces where Python does not expect a block raises
  `IndentationError: unexpected indent`. At the top level of a file, statements start in column 0.
* **Capital letters.** Python is case-sensitive. `Print("hi")` raises `NameError: name 'Print' is not defined`.
* **Confusing `"7"` with `7`.** Text in quotes is a string even if it looks like a number.

```python norun
Print("This fails")   # NameError: name 'Print' is not defined
```

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **City route.** With a single `print()` call that receives the three strings `"Dhaka"`, `"Chattogram"` and
   `"Sylhet"`, print them joined by dashes. *Expected:* `Dhaka-Chattogram-Sylhet`.
2. **Countdown on one line.** Use exactly two `print()` calls: the first prints the numbers `1`, `2`, `3` with
   `sep` and `end`, the second prints `go!`. *Expected:* one line, `1, 2, 3, go!`.
3. **Predict, then run.** Write down what `print("5" + "5")`, `print(5 + 5)` and `print("5" * 3)` will show
   before you run them. *Expected:* `55`, then `10`, then `555`.

If a result differs, compare your output with the expected one character by character - a missing space or an
extra newline is the most common difference, and `sep` and `end` are where to look.

## Mini assignment

Write a program called `about_me.py` that prints a small "business card":

1. Your name on the first line.
2. A line of 20 `=` characters underneath (hint: `print("=" * 20)` - try it!).
3. Your city and your favourite food on one line, separated by ` | `, using a single `print()` call with `sep`.
4. A last line that uses `end` so that `Status:` and `learning Python` from two separate `print()` calls appear on
   the same line.

Run it, then deliberately remove one closing quote and read the `SyntaxError` that Python reports. Notice that it
tells you the file name and the line number - that is your first traceback.

## Summary

* Python is a readable, interpreted, dynamically typed language used for automation, web, data and AI.
* The `python` interpreter runs your `.py` file from top to bottom; errors appear when the bad line is reached.
* Indentation is part of the syntax, and Python is case-sensitive.
* `print()` writes values to standard output; `sep` controls the separator and `end` controls the line ending.
* Next you will install Python on your own machine and learn the different ways to run code.
