---
id: fund-first-program
title: Your First Tiny Program
module: fund-first-program
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [fund-developer-life]
objectives:
  - Write and run a Python program that prints text with print().
  - Store values in variables and use them in calculations.
  - Read a line of input with input() and convert it to a number with int().
  - Read a simple error message and fix the line it points to.
challenges: [fund-first-program-ch-greeting-card, fund-first-program-ch-sum-two-numbers]
quiz:
  - type: output
    question: What does this program print?
    code: |
      print("Hello")
      print("World")
    answer: |
      Hello
      World
    explanation: Each print() call writes its text on a new line, in the order the lines appear.
  - type: output
    question: What does this print?
    code: |
      apples = 3
      apples = apples + 2
      print(apples)
    answer: "5"
    explanation: The variable starts at 3. The second line reads 3, adds 2 and stores 5 back into apples.
  - type: output
    question: What does this print? Be careful with the quotes.
    code: |
      print("2" + "3")
      print(2 + 3)
    answer: |
      23
      5
    explanation: '"2" and "3" are text (strings), and + glues text together. 2 and 3 without quotes are numbers, so + adds them.'
  - type: choice
    question: The user types 7 when this line runs - `age = input("Age? ")`. What is stored in age?
    options: ['The number 7', 'The text "7"', 'Nothing - input() only works with words', 'An error']
    answer: 1
    explanation: input() always returns text. Use int(input(...)) when you need a whole number you can calculate with.
  - type: choice
    question: 'Python reports `NameError: name ''nmae'' is not defined`. What is the most likely cause?'
    options:
      - "Python is not installed correctly"
      - "A variable name is misspelled - nmae instead of name"
      - "The computer is out of memory"
      - "You forgot to save the file as .txt"
    answer: 1
    explanation: A NameError means Python met a name it has never seen. A typo in a variable name is the most common reason.
  - type: output
    question: What does this print?
    code: |
      typed = "8"
      cups = int(typed)
      print(cups * 2)
      print(typed * 2)
    answer: |
      16
      88
    explanation: cups is a number, so * 2 doubles it. typed is still text, and text * 2 repeats the text.
  - type: choice
    question: You change the value of a variable on line 1, but the screen still shows the old result. What is the most likely reason?
    options:
      - "Python remembers old values forever"
      - "You did not save the file or did not run the program again"
      - "Variables can never be changed"
      - "print() only works once"
    answer: 1
    explanation: Python runs the saved file as it is at the moment you run it. Save, then run again.
exercise:
  prompt: >
    Change the program so it greets **Mina** instead of Rafi, and add one more line that calculates and prints the
    number of minutes in a day. The output must be exactly the three lines shown in the expected output.
    Calculate the minutes with `*` - do not type 1440 yourself.
  language: python
  starter: |
    name = "Rafi"
    hours = 24
    print("Hello, " + name + "!")
    print("Hours in a day:", hours)
  expectedOutput: |
    Hello, Mina!
    Hours in a day: 24
    Minutes in a day: 1440
  hint: Change the text inside the quotes on the first line, then add a print line that uses hours * 60.
  solution: |
    name = "Mina"
    hours = 24
    print("Hello, " + name + "!")
    print("Hours in a day:", hours)
    print("Minutes in a day:", hours * 60)
---

## Why it matters

Everything so far has been ideas. Now you will give the computer real instructions and watch it obey. The
moment a program you wrote prints something on the screen is the moment programming stops being abstract.
The tiny program in this lesson uses the same three abilities every big application has: it **shows output**,
it **remembers values**, and it **reacts to input**. A banking app, a game and a website do exactly these things -
just millions of times more.

## The simple explanation

A Python program is a text file with instructions, one per line. Python reads it from **top to bottom** and
runs each line in turn.

Three instructions are enough to start:

* `print(...)` shows something on the screen. Text goes inside quotes: `print("Hi")`. Numbers do not need quotes:
  `print(42)`.
* `name = value` creates a **variable**: a label for a value you want to remember. `age = 20` stores 20 under the
  name `age`. The `=` means "store", not "is equal to".
* `input("question")` waits for the user to type something and press Enter, and gives back what they typed - always
  as **text**. To do maths with it, convert it: `int(input("Age? "))`.

Text in quotes is called a **string**. Whole numbers are called **integers** (`int`). The difference matters:
`"2" + "3"` glues text and gives `23`, while `2 + 3` adds numbers and gives `5`.

## Real-world analogy

Writing a program is like leaving a note for a very obedient but very literal house-sitter. "Water the plants" is
too vague - which plants, how much water? The house-sitter will follow each line in order, exactly as written, and
will stop and complain if a line makes no sense. Variables are the sticky labels you put on jars ("SUGAR",
"RICE") so later instructions can say "use the jar labelled SUGAR". `input()` is the house-sitter phoning you to
ask a question and writing your answer on a new sticky label.

## Visual explanation

```text
 program.py                       what happens
 ----------------------------     ------------------------------------------
 1  name = "Rafi"            -->  label "name" now points to the text "Rafi"
 2  year = 2026              -->  label "year" now points to the number 2026
 3  print("Hi", name)        -->  screen:  Hi Rafi
 4  print(year + 1)          -->  Python calculates 2027, screen: 2027

 Memory after line 2:
   +--------+-----------+
   | name   | "Rafi"    |   string (text)
   | year   | 2026      |   int (whole number)
   +--------+-----------+
```

## Code example

Press **Run** and look at each output line. Then change values and run it again - you cannot break anything.

```python
# Lines that start with # are comments. Python ignores them.
name = "Rafi"
city = "Dhaka"
birth_year = 2004
this_year = 2026

age = this_year - birth_year

print("Hello, my name is", name)
print("I live in " + city + ".")
print("I am", age, "years old.")
print("In 10 years I will be", age + 10)
print("2" + "3", "vs", 2 + 3)
```

To make the program ask questions, use `input()`. In the playground, type the answers in the input box before
running; on your own computer, the terminal waits for you to type. (This example is not run automatically because
it needs your typing.)

```python norun
name = input("What is your name? ")
birth_year = int(input("Which year were you born? "))
age = 2026 - birth_year
print("Nice to meet you,", name)
print("You are about", age, "years old.")
```

## Step-by-step walkthrough

1. `name = "Rafi"` stores the text `Rafi` under the label `name`. The quotes say "this is text".
2. `birth_year = 2004` stores a number. No quotes, because we want to calculate with it.
3. `age = this_year - birth_year` calculates `2026 - 2004` and stores `22` in `age`. The right side is worked out
   first, then the result is stored.
4. `print("Hello, my name is", name)` - when you give `print` several things separated by commas, it prints them
   with one space between them.
5. `print("I live in " + city + ".")` builds one string with `+`. Notice the spaces you must add yourself inside
   the quotes.
6. `print("I am", age, "years old.")` mixes text and a number using commas, which is the easy way.
7. `age + 10` is calculated inside the `print`, so the program shows `32` without changing `age`.
8. The last line shows the string-versus-number difference: `23 vs 5`.
9. In the second example, `int(...)` turns the typed text, such as `"2004"`, into the number `2004`. Without
   `int`, the subtraction would fail, because you cannot subtract text from a number.

To run Python on your own computer, install it (see the *Install Python* setup guide), save the code in a file
called `hello.py`, open a terminal in that folder and type `python hello.py` (on Linux and macOS often
`python3 hello.py`).

## Another worked example

A tea stall wants a small program that makes the bill and counts the change. The customer's answers are written as
text in the code, exactly as `input()` would give them, so you can press **Run** without typing.

```python
# What the customer "typed" (input() would give text like this)
cups_text = "7"
paid_text = "200"

price_per_cup = 12
cups = int(cups_text)
paid = int(paid_text)

bill = cups * price_per_cup
change = paid - bill

fifties = change // 50           # how many whole 50 taka notes
rest = change % 50               # what is left after those notes
tens = rest // 10
coins = rest % 10

print("Bill:", bill, "taka")
print("Change:", change, "taka")
print("50 taka notes:", fifties)
print("10 taka notes:", tens)
print("1 taka coins:", coins)
print("Thank you for buying " + str(cups) + " cups!")
```

What is new here:

* `//` divides and keeps only the whole part: `116 // 50` is `2`.
* `%` gives the **remainder**: `116 % 50` is `16`, the money still to be given.
* `str(cups)` turns a number back into text so that `+` can join it.
* One result (`rest`) is stored and reused by the next calculation.
* The output is `Bill: 84 taka`, `Change: 116 taka`, `50 taka notes: 2`, `10 taka notes: 1`, `1 taka coins: 6` and
  `Thank you for buying 7 cups!`.

## Common mistakes

* **Missing quotes around text.** `print(Hello)` makes Python look for a variable called `Hello` and report
  `NameError`. Write `print("Hello")`.
* **Mismatched quotes or brackets.** `print("Hi)` gives `SyntaxError`. Every `(` needs a `)` and every `"` needs a
  closing `"`.
* **Capital letters.** Python is case-sensitive: `Print("Hi")` fails, and `Name` and `name` are two different
  variables.
* **Forgetting `int()` on input.** `input()` returns text, so `input() + 1` gives `TypeError: can only concatenate
  str (not "int") to str`.
* **Adding text and numbers with `+`.** `"I am " + 22` fails. Use commas in `print`, or convert: `str(22)`.
* **Not reading the error.** Python tells you the **line number** and the **error type**. Look at the last line
  of the message first, then at the line it points to.

```python norun
print("Total: " + 5)   # TypeError: can only concatenate str (not "int") to str
```

## Try it yourself

Start from the programs above and change one thing at a time.

1. In the tea stall program, set `cups_text` to `"5"`.
   *Expected:* the bill is `60` taka and the change is `140` taka (two 50 notes, four 10 notes, no coins).
2. Store `total_minutes = 135` and print it as hours and minutes using `//` and `%`.
   *Expected:* `2 hours 15 minutes`.
3. Store `first = "12"` and `second = "30"`. Print their sum as numbers, then the two texts glued together.
   *Expected:* `42`, then `1230`.

Predict the output before you run it; a wrong prediction shows you exactly what to study.

## Mini assignment

1. Write a program with variables for your name, your favourite food and the number of cups of tea you drink
   per day. Print one sentence with all three.
2. Add a line that prints how many cups that is per week (`* 7`) and per year (`* 365`).
3. Change it to ask for the number of cups with `int(input(...))` instead of hard-coding it.
4. Break it on purpose three times: remove a quote, misspell a variable, and remove `int()`. Read each error message
   and write down, in your own words, what it was telling you.

## Summary

* A Python program runs line by line, from top to bottom.
* `print()` shows output; `=` stores a value in a variable; `input()` reads what the user types as text.
* Text in quotes is a string; numbers without quotes are numbers. `int()` converts text to a whole number.
* Error messages are help, not punishment: read the error type and the line number.
* You have written a real program. Stage 1 now gives you the developer's everyday tools - the terminal, Git and
  how the web talks.
