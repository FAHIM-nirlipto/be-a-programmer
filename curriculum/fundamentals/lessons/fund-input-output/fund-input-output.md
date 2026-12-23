---
id: fund-input-output
title: Input and Output
module: fund-input-output
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-operators]
objectives:
  - Read text from standard input with input() and convert it to numbers.
  - Read several values from one line with split().
  - Print neatly with print() options and f-strings, including decimals and alignment.
  - Explain what stdin and stdout are and why automated graders use them.
challenges: [fund-input-output-ch-receipt]
quiz:
  - type: choice
    question: The user types 25 and presses Enter. What does `x = input()` store in x?
    options: ["the int 25", "the float 25.0", "the str \"25\"", "nothing until you call int()"]
    answer: 2
    explanation: input() always returns a str. Convert it yourself with int() or float().
  - type: output
    question: What does this print?
    code: |
      print("a", "b", "c", sep="-")
    answer: "a-b-c"
    explanation: sep replaces the default single space between the printed values.
  - type: output
    question: What does this print?
    code: |
      price = 7.5
      print(f"Total: {price * 3:.2f}")
    answer: "Total: 22.50"
    explanation: The expression inside {} is evaluated (22.5) and :.2f formats it with two decimals.
  - type: choice
    question: A line contains `3 4`. Which code stores the numbers 3 and 4 as ints in a and b?
    options:
      - "a, b = input()"
      - "a, b = int(input())"
      - "a, b = map(int, input().split())"
      - "a, b = input().split(int)"
    answer: 2
    explanation: split() breaks the line into ["3", "4"] and map(int, ...) converts each piece to an int.
  - type: output
    question: What does this print?
    code: |
      print("Loading", end="")
      print("...")
    answer: "Loading..."
    explanation: end="" stops print from adding a newline, so the second print continues on the same line.
  - type: output
    question: What does this print?
    code: |
      print(f"{7:03}|{'ab':>4}|{2.5:.1f}")
    answer: "007|  ab|2.5"
    explanation: "`:03` pads the number with zeros to width 3, `:>4` right-aligns the text in 4 characters (two spaces first), and `:.1f` keeps one decimal."
  - type: choice
    question: "A challenge expects the output `12` for the input 6. Your program is `n = int(input(\"Enter n: \"))` followed by `print(n * 2)`. Why does the grader reject it?"
    options:
      - "int() cannot convert the text 6"
      - "The prompt text is also written to stdout, so the output is `Enter n: 12` instead of `12`"
      - "print() adds a newline, and graders do not accept newlines"
      - "n * 2 gives 66 because n is text"
    answer: 1
    explanation: Everything your program writes to stdout is compared, including the prompt of input(). Use a plain input() so that only the result is printed.
exercise:
  prompt: >
    The program receives a name on the first line and a birth year on the second line. Print exactly
    `Hello, Ayesha! In 2030 you will be 35.` for the input below. The starter prints the wrong text and crashes
    on the maths - fix it using int() and an f-string.
  language: python
  input: "Ayesha\n1995\n"
  starter: |
    name = input()
    year = input()
    print("Hello, " + name + "!")
  expectedOutput: "Hello, Ayesha! In 2030 you will be 35."
  hint: Convert the year with int(input()). Then use f"Hello, {name}! In 2030 you will be {2030 - year}."
  solution: |
    name = input()
    year = int(input())
    print(f"Hello, {name}! In 2030 you will be {2030 - year}.")
---

## Why it matters

A program that cannot receive data can only ever calculate the same thing. A program that cannot show results
is useless even if it calculates correctly. **Input** and **output** are the two doors of every program:
a calculator reads keystrokes and shows a result, a web server reads a request and sends back a page, a mobile
app reads a tap and redraws the screen.

In this academy - and in coding interviews, competitive programming sites and many company test tools - programs
receive their data on **standard input** and write results to **standard output**. That is how the grader can
run your solution with dozens of hidden inputs and compare what you printed, character by character. Learning
to read input precisely and print output exactly is a professional skill, not a classroom trick.

## The simple explanation

Every running program gets three standard "pipes" from the operating system:

* **stdin** (standard input) - text flowing *in*, normally from the keyboard, or from a file or another program.
* **stdout** (standard output) - normal results flowing *out*, normally to the terminal.
* **stderr** (standard error) - error messages, kept separate so they do not mix with real results.

In Python:

* `input()` reads **one line** from stdin and returns it as a `str`, without the Enter key at the end.
  You can pass a prompt - `input("Your name: ")` - but graders do not need it, so we usually leave it out.
* `print(...)` writes its arguments to stdout, separated by a space (`sep=" "`) and followed by a newline
  (`end="\n"`). You can change both.
* An **f-string** - `f"...{expression}..."` - puts values straight into text. After a colon you can add a format:
  `{x:.2f}` two decimals, `{n:5}` width 5, `{name:<10}` left-align in 10 characters, `{n:,}` thousands separators.

## Real-world analogy

A restaurant kitchen has an order window and a serving hatch. Orders arrive at the window on paper slips -
that is stdin; the cook has to read the slip exactly as written, and "two" written as text still has to be
understood as the number 2. Finished plates leave through the hatch - stdout. Complaints go to the manager's
office instead of the dining room - that is stderr. The kitchen does not care whether the slip was written by a
waiter or printed by a tablet, just as your program does not care whether stdin is a keyboard or a test file.

## Visual explanation

```text
                 +---------------------------+
  keyboard  ---> |  stdin   input()          |
  or file        |                           |
                 |      your program         |
                 |                           |
                 |  stdout  print()  ------->|---> terminal / grader
                 |  stderr  errors   ------->|---> terminal (red)
                 +---------------------------+

  input line:   "3 4\n"
  input()       "3 4"
  .split()      ["3", "4"]
  map(int, ..)  3, 4
```

## Code example

Reading input needs someone to type, so this part is shown without a Run button:

```python norun
name = input("Your name: ")          # always a str
age = int(input("Your age: "))        # convert immediately
width, height = map(int, input().split())   # two numbers on one line: "3 4"
print(f"{name} is {age}; area = {width * height}")
```

Formatting output is something you can try right away:

```python
item = "Notebook"
price = 45.5
qty = 3
total = price * qty

print("Item:", item, "Qty:", qty)
print("2024", "11", "19", sep="-")
print("No newline here -> ", end="")
print("continues on the same line")

print(f"{item} x{qty} = {total:.2f} BDT")
print(f"|{item:<12}|{qty:>4}|{total:>10.2f}|")
print(f"|{'Pen':<12}|{10:>4}|{50:>10.2f}|")
print(f"Population: {10200000:,}")
print(f"Share: {0.4567:.1%}")
```

## Step-by-step walkthrough

1. `input("Your name: ")` shows the prompt, waits for Enter and returns the text typed.
2. `int(input(...))` converts straight away; if the user types `abc`, Python raises `ValueError` here - you will
   learn to handle that in the error-handling module.
3. `input().split()` breaks one line at whitespace into a list of strings, and `map(int, ...)` converts each.
   The number of names on the left must match the number of pieces, or you get a `ValueError`.
4. `print("Item:", item, ...)` prints the values separated by single spaces.
5. `sep="-"` builds a date-like `2024-11-19`; `end=""` keeps the cursor on the same line.
6. `{total:.2f}` shows `136.50` - rounding for display only; the variable still holds `136.5`.
7. `{item:<12}` pads the name to 12 characters on the left side, `{qty:>4}` right-aligns the number in 4
   characters. Together they make columns line up, which is how receipts and reports are printed.
8. `{10200000:,}` prints `10,200,000` and `{0.4567:.1%}` prints `45.7%`.

Java separates the same ideas into `Scanner` for input and `printf` for formatted output:

```java norun
Scanner in = new Scanner(System.in);
String name = in.nextLine();
int age = Integer.parseInt(in.nextLine());
System.out.printf("%-12s|%4d|%10.2f%n", "Notebook", 3, 136.5);   // same column layout
```

## Another worked example

The first example formatted single lines. Here the whole journey is in one program: one raw line of text (stored
in a variable so the example can run without a keyboard) is taken apart, converted, calculated with, and printed
as a small invoice whose columns line up. That is exactly the shape of most challenge solutions.

```python
# one line exactly as input() would return it: item, quantity, unit price
line = "Notebook 30 45.50"
item, qty_text, price_text = line.split()
qty = int(qty_text)
price = float(price_text)

# a line with another separator: split on the comma instead of on spaces
day, month, year = map(int, "9,3,2025".split(","))

subtotal = qty * price
vat = subtotal * 0.05
total = subtotal + vat
invoice_no = 42

print(f"{'INVOICE':^28}")
print("-" * 28)
print(f"No: {invoice_no:05}   Date: {day:02}/{month:02}/{year}")
print(f"{item:<12}{qty:>4}{subtotal:>12.2f}")
print(f"{'VAT 5%':<12}{'':>4}{vat:>12.2f}")
print(f"{'TOTAL':<12}{'':>4}{total:>12,.2f}")
print("-" * 28)
print("Thank you", "come again", sep=" | ", end="!\n")
print(f"{qty=} {price=}")
```

What is new here:

* **Mixed types on one line.** `map(int, ...)` only works when every piece is a whole number. Here the pieces are a
  word, an int and a float, so we unpack three strings first and convert each one separately.
* **`split(",")` takes a separator.** Without an argument `split()` cuts at whitespace; with `","` it cuts at
  commas, which is how dates and CSV-style lines are read.
* **More format codes.** `{'INVOICE':^28}` centres text in 28 characters, `{invoice_no:05}` pads with zeros
  (`00042`), `{day:02}` turns `9` into `09`, and `{total:>12,.2f}` combines width, a thousands separator and two
  decimals. A fixed width per column (12 + 4 + 12 = 28) is what keeps the table straight.
* **`sep` and `end` together.** The last-but-one line prints `Thank you | come again!` - `sep` goes between the
  values and `end` replaces the newline.
* **`{qty=}` is a debugging shortcut.** It prints the name and the value: `qty=30 price=45.5`. The complete output:

```text
          INVOICE
----------------------------
No: 00042   Date: 09/03/2025
Notebook      30     1365.00
VAT 5%                 68.25
TOTAL               1,433.25
----------------------------
Thank you | come again!
qty=30 price=45.5
```

## Common mistakes

* **Doing maths on raw input.** `input() + 1` raises `TypeError` because the input is text. Convert first.
* **Printing extra text for a grader.** `input("Enter a number: ")` writes the prompt to stdout, so the grader
  sees `Enter a number: 42` instead of `42` and marks it wrong. Use plain `input()` in challenges.
* **Wrong number of values when unpacking.** `a, b = input().split()` fails if the line has three words:
  `ValueError: too many values to unpack`.
* **Trailing or missing spaces.** `print("Total:", 5, ".")` prints `Total: 5 .` with a space before the dot.
  Build exact text with an f-string: `print(f"Total: {5}.")`.
* **Rounding the stored value instead of the display.** Keep full precision in calculations and format only
  when printing, otherwise rounding errors pile up.
* **Reading past the end of input.** Calling `input()` when no line is left raises `EOFError`. Read exactly as
  many lines as the task describes.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Two date styles.** Store `year = 2024`, `month = 11` and `day = 19`. Using only `print` and `sep`, print the
   date once with dashes and once with slashes, day first. *Expected:* `2024-11-19` and `19/11/2024`.
2. **Money format.** With `price = 1234.5`, print the price with a thousands separator and two decimals.
   *Expected:* `Price: 1,234.50 BDT`.
3. **A line of input.** Pretend `line = "12 5"` came from `input()`. Split it, convert both pieces and print the
   division with two decimals. *Expected:* `12 / 5 = 2.40`.

If your output looks right but a grader still rejects it, compare character by character: a missing space, an
extra space or a different number of decimals is almost always the reason.

## Mini assignment

Write a "tip calculator" that reads three lines: the bill amount (a decimal), the tip percentage (a whole
number) and the number of people. Print a small table:

```text
Bill        1250.00
Tip (15%)    187.50
Total       1437.50
Per person   479.17
```

Use f-strings with alignment so the numbers line up on the right. Then test it with a bill of `0` and with one
person, and check that the columns still look right.

## Summary

* `input()` reads one line from stdin and **always returns a str** - convert it with `int()` or `float()`.
* Read several values from one line with `input().split()` and `map(int, ...)`.
* `print()` has `sep` and `end` options; f-strings format values with `:.2f`, `:<10`, `:>5`, `:,` and `:%`.
* Automated graders compare your stdout exactly, so print only what the task asks for.
* Next you will make programs choose between paths with **conditions**.
