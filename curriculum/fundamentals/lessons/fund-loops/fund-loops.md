---
id: fund-loops
title: "Loops: for and while"
module: fund-loops
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [fund-conditions]
objectives:
  - Repeat code with for loops over range() and over collections.
  - Repeat code with while loops and make sure they stop.
  - Use the accumulator pattern to count, sum and find a maximum.
  - Control a loop with break and continue, and avoid off-by-one errors.
challenges: [fund-loops-ch-multiplication-table, fund-loops-ch-sum-of-digits, fund-loops-ch-debug-index-error]
quiz:
  - type: output
    question: What does this print?
    code: |
      for i in range(3):
          print(i)
    answer: |
      0
      1
      2
    explanation: range(3) produces 0, 1, 2. It starts at 0 and stops BEFORE 3.
  - type: output
    question: What does this print?
    code: |
      total = 0
      for n in range(1, 5):
          total += n
      print(total)
    answer: "10"
    explanation: range(1, 5) is 1, 2, 3, 4 and their sum is 10.
  - type: choice
    question: "Why does this loop never stop? `n = 5` then `while n > 0: print(n)`"
    options:
      - "while loops always run forever"
      - "n is never changed inside the loop, so n > 0 stays True"
      - "print cannot be used in a while loop"
      - "5 is not a valid starting value"
    answer: 1
    explanation: A while loop needs something inside it that eventually makes the condition False, such as n -= 1.
  - type: output
    question: What does this print?
    code: |
      for n in range(10):
          if n % 2 == 0:
              continue
          if n > 6:
              break
          print(n)
    answer: |
      1
      3
      5
    explanation: continue skips even numbers; break stops the whole loop when n reaches 7.
  - type: choice
    question: Which range produces 10, 8, 6, 4, 2?
    options: ["range(10, 2)", "range(10, 0, -2)", "range(2, 10, 2)", "range(10, 1, 2)"]
    answer: 1
    explanation: range(start, stop, step) with a negative step counts down and stops before 0.
  - type: output
    question: How many times does this loop run? What does it print?
    code: |
      count = 0
      n = 20
      while n > 1:
          n = n // 2
          count += 1
      print(count)
    answer: "4"
    explanation: n goes 20 -> 10 -> 5 -> 2 -> 1. That is four halvings; when n is 1 the condition n > 1 is False and the loop ends.
  - type: choice
    question: You want the sum of all numbers in a list. Where must `total = 0` be written?
    options:
      - "As the first line inside the loop"
      - "Before the loop starts"
      - "After the loop ends"
      - "It does not matter"
    answer: 1
    explanation: An accumulator is initialised once, before the loop. Inside the loop it would be reset to 0 on every round and only the last number would survive.
exercise:
  prompt: >
    The program reads a whole number n and should print the sum of all EVEN numbers from 1 to n inclusive. For
    n = 10 that is 2 + 4 + 6 + 8 + 10 = `30`. The loop below has two bugs - it skips the last number and adds the
    wrong numbers. Fix it.
  language: python
  input: "10\n"
  starter: |
    n = int(input())
    total = 0
    for i in range(1, n):
        if i % 2 == 1:
            total += i
    print(total)
  expectedOutput: "30"
  hint: range stops before its second argument, so use n + 1. An even number has i % 2 == 0.
  solution: |
    n = int(input())
    total = 0
    for i in range(1, n + 1):
        if i % 2 == 0:
            total += i
    print(total)
---

## Why it matters

Computers are valuable because they do the same thing millions of times without getting bored or making a
typing mistake. Sending a reminder to every customer, adding up every line of an invoice, checking every
password attempt, drawing every frame of a game - all of these are **loops**. Without loops you would need one
line of code per customer. With a loop, three lines handle ten customers or ten million.

## The simple explanation

Python has two loops.

**`for` - "do this for each item".** Use it when you know what you are going through: a range of numbers, the
items in a list, the characters in a string.

```python
for day in ["Mon", "Tue", "Wed"]:
    print("Stand-up meeting on", day)

for i in range(1, 4):
    print("Round", i)
```

`range(stop)` gives `0 .. stop-1`; `range(start, stop)` gives `start .. stop-1`; `range(start, stop, step)` jumps
by `step`, which may be negative. **The stop value is never included** - that single rule prevents most loop bugs
once you remember it.

**`while` - "keep going as long as".** Use it when you do not know in advance how many repetitions you need:
until the user types `quit`, until the balance is paid off, until a number has no digits left.

```python
balance = 1000
months = 0
while balance > 0:
    balance -= 300
    months += 1
print("Paid off after", months, "months")
```

Two keywords change the flow inside any loop: `break` leaves the loop immediately, `continue` skips the rest of
this round and starts the next one.

## Real-world analogy

A `for` loop is a teacher calling the attendance register: there is a known list, and the teacher goes through it
name by name, doing the same thing for each. A `while` loop is filling a bucket from a tap: you do not count the
seconds in advance, you keep checking "is it full yet?" and stop when the answer is yes. Forget to check, and the
bathroom floods - the programming version is an **infinite loop**.

## Visual explanation

How `for i in range(1, 4): total += i` runs, one round at a time:

```text
 start: total = 0
          |
          v
   +--> next value from range(1, 4)? ---- no more values ----> exit loop, print(total) -> 6
   |      | yes
   |      v
   |   round 1: i = 1   total = 0 + 1 = 1
   |   round 2: i = 2   total = 1 + 2 = 3
   |   round 3: i = 3   total = 3 + 3 = 6
   |      |
   +------+          (4 is the stop value - it is never used)
```

A `while` loop checks its condition **before** every round:

```text
  balance=1000 -> 1000 > 0? yes -> balance=700, months=1
  balance=700  ->  700 > 0? yes -> balance=400, months=2
  balance=400  ->  400 > 0? yes -> balance=100, months=3
  balance=100  ->  100 > 0? yes -> balance=-200, months=4
  balance=-200 -> -200 > 0? no  -> leave the loop
```

## Code example

```python
scores = [72, 88, 45, 91, 60]

# accumulator pattern: start with a neutral value, update it every round
total = 0
highest = scores[0]
passed = 0
for score in scores:
    total += score
    if score > highest:
        highest = score
    if score >= 50:
        passed += 1
print("average:", total / len(scores))
print("highest:", highest, "passed:", passed)

# loop with the index as well as the value
for position, score in enumerate(scores, start=1):
    print(f"#{position}: {score}")

# while + break: find the first score below 50
i = 0
while i < len(scores):
    if scores[i] < 50:
        print("first fail at index", i)
        break
    i += 1

# nested loops: a small multiplication grid
for row in range(1, 4):
    line = ""
    for col in range(1, 4):
        line += f"{row * col:4}"
    print(line)
```

## Step-by-step walkthrough

1. `total`, `highest` and `passed` are **accumulators**. Each starts with a value that cannot distort the result:
   `0` for a sum or a count, the first item for a maximum.
2. `for score in scores:` gives each value in turn; inside, we update all three accumulators.
3. After the loop we use the results. Code at the original indentation runs once, after the loop finishes.
4. `enumerate(scores, start=1)` hands out pairs `(1, 72)`, `(2, 88)`, ... when you need the position too.
5. The `while` loop walks the list by index. `i < len(scores)` keeps the index valid: a list of 5 items has
   indexes 0 to 4. `break` stops as soon as we find what we want, and `i += 1` makes progress each round.
6. The nested loop runs the inner loop completely for **each** round of the outer loop: 3 × 3 = 9 products.
   `{row * col:4}` pads each number to width 4 so the columns line up.

Java's `for` loop spells out the three parts that Python's `range` hides - start, condition and step:

```java norun
int total = 0;
for (int i = 1; i <= 3; i++) {     // start; keep going while; step
    total += i;
}
for (int score : scores) {         // "for-each", like Python's for score in scores
    System.out.println(score);
}
while (balance > 0) { balance -= 300; months++; }
```

## Another worked example

The first example walked through a list of scores. This one shows the two loops doing the jobs they are best at:
a `for` loop that **skips** some items, and a `while` loop for a question whose number of rounds you cannot know
in advance - "how long until...?".

```python
prices = [120, 0, 450, 80, 0, 300]

# 1) for + continue: add up a receipt, skipping the free items
total = 0
paid_items = 0
for price in prices:
    if price == 0:
        continue
    total += price
    paid_items += 1
print("items paid for:", paid_items, "total:", total)

# 2) while: how many months until the savings reach the goal?
goal = 60000
saved = 0
month = 0
while saved < goal:
    month += 1
    saved += 8000
    if month % 6 == 0:
        saved += 5000
print("goal reached in month", month, "with", saved)
```

What is new here:

* `continue` jumps straight to the next price, so the two lines below it never run for a free item. The result is
  `items paid for: 4 total: 950`.
* The `while` loop cannot be written as a simple `range`, because the bonus in every sixth month changes how fast
  the money grows. We let the loop run and **count** the rounds in `month`.
* Trace it: after month 5 there is 40000; month 6 adds 8000 plus the 5000 bonus = 53000; month 7 reaches 61000,
  `saved < goal` becomes False and the loop stops. Output: `goal reached in month 7 with 61000`.
* The loop is safe because `saved` grows on every round - the condition must become False eventually.

## Common mistakes

* **Off-by-one.** `range(1, 10)` stops at 9. To include `n`, write `range(1, n + 1)`. When indexing, the last valid
  index is `len(items) - 1`; `range(len(items) + 1)` causes `IndexError: list index out of range`.
* **Infinite `while` loops.** If nothing inside the loop moves the condition towards False, it never ends. Press
  `Ctrl+C` to stop it, then look for the missing `i += 1`.
* **Resetting the accumulator inside the loop.** `for x in data: total = 0; total += x` throws the sum away every
  round. Initialise **before** the loop.
* **Printing inside the loop by accident.** A `print` indented one level too far runs every round instead of once.
* **Changing a list while looping over it.** Removing items from the list you are iterating skips elements.
  Build a new list instead.
* **Using `while` where `for` fits.** If you are walking a known collection, `for` is shorter and cannot loop
  forever.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Countdown.** Use `range` with a negative step to print `5 4 3 2 1` (one number per line) and then
   `Liftoff!`. *Expected:* six lines, the last one `Liftoff!`.
2. **Count the vowels.** Loop over the characters of `"programming"` and count how many are in `"aeiou"`.
   *Expected:* `3`.
3. **First sum above 100.** Add 1 + 2 + 3 + ... with a `while` loop and stop as soon as the sum is greater than
   100. Print the last number you added. *Expected:* `14` (the sum is 105).

If a result differs, print the loop variable inside the loop and read the values round by round - that is how
professionals find a loop bug.

## Mini assignment

Write a "number guessing referee". Store a secret number in a variable. Put a list of guesses in another variable
(for example `[50, 25, 37, 31, 34]`). Loop over the guesses and print `too high`, `too low` or `correct after N
guesses` - and stop the loop with `break` once the guess is correct. If the list ends without a correct guess,
print `not found`. (Bonus: Python's `for ... else` runs the `else` block only when the loop did **not** `break` -
try using it for the "not found" message.)

## Summary

* `for` goes through each item of a collection or `range`; `while` repeats while a condition is True.
* `range(start, stop, step)` never includes `stop`.
* Accumulators (sum, count, max) are initialised before the loop and updated inside it.
* `break` leaves a loop, `continue` skips to the next round; every `while` needs a way to end.
* Next you will package reusable logic into **functions**.
