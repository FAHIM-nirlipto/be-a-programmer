---
id: py-loops
title: Loops - for, while, range, enumerate and zip
module: py-loops
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-conditions]
objectives:
  - Repeat work with for loops over ranges, strings and lists.
  - Use while loops for repetition with an unknown number of steps.
  - Control loops with break, continue and the loop else clause.
  - Write idiomatic loops with enumerate() and zip() instead of manual index counters.
challenges: [py-loops-ch-digit-sum, py-loops-ch-off-by-one]
quiz:
  - type: output
    question: What does this print?
    code: |
      print(list(range(2, 11, 3)))
    answer: "[2, 5, 8]"
    explanation: range(start, stop, step) starts at 2, adds 3 each time, and stops BEFORE 11.
  - type: output
    question: What does this print?
    code: |
      for i in range(5):
          if i == 3:
              break
          print(i, end=" ")
    answer: "0 1 2"
    explanation: break leaves the loop immediately when i is 3, so 3 and 4 are never printed.
  - type: output
    question: What does this print?
    code: |
      for name, age in zip(["Ana", "Bo", "Cy"], [30, 25]):
          print(name, age)
    answer: |
      Ana 30
      Bo 25
    explanation: zip stops at the shortest input, so "Cy" has no partner and is skipped.
  - type: output
    question: What does this print?
    code: |
      for n in [3, 5, 7]:
          if n % 2 == 0:
              print("found even")
              break
      else:
          print("no even numbers")
    answer: "no even numbers"
    explanation: The else of a loop runs only if the loop finished without break. No even number was found, so it runs.
  - type: choice
    question: Which loop is the idiomatic way to get both position and value from a list called names?
    options:
      - "for i in range(len(names)): print(i, names[i])"
      - "for i, name in enumerate(names): print(i, name)"
      - "i = 0; while i < len(names): ..."
      - "for name in names: print(names.index(name), name)"
    answer: 1
    explanation: enumerate yields (index, value) pairs. The index() version is also wrong when the list has duplicates.
  - type: output
    question: What does this print?
    code: |
      for i in range(1, 4):
          for j in range(i):
              print("*", end="")
          print()
    answer: |
      *
      **
      ***
    explanation: "The inner loop runs i times for each round of the outer loop: once, then twice, then three times. The bare print() after the inner loop ends the line."
  - type: choice
    question: "What happens when this runs? `i = 0`, then `while i < 5:` with the body `if i == 2: continue` followed by `i += 1`."
    options:
      - "It ends normally after five rounds"
      - "It skips the round where i is 2 and then ends"
      - "It never ends - continue jumps back to the condition before i += 1 can run, so i stays 2"
      - "It raises an error because continue is not allowed in a while loop"
    answer: 2
    explanation: "continue skips the REST of the body, and the rest of the body is the only place where i changes. Once i is 2 the condition 2 < 5 stays true forever. In a while loop, update the counter before any continue (a for loop does not have this problem)."
exercise:
  prompt: >
    Print a numbered shopping list starting at 1, one item per line in the form `1. rice`. The starter starts at 0
    and is clumsy - fix it (bonus: use enumerate with start=1).
  language: python
  starter: |
    items = ["rice", "lentils", "onions"]
    for i in range(len(items)):
        print(f"{i}. {items[i]}")
  expectedOutput: |
    1. rice
    2. lentils
    3. onions
  hint: enumerate(items, start=1) gives you (1, "rice"), (2, "lentils"), ...
  solution: |
    items = ["rice", "lentils", "onions"]
    for number, item in enumerate(items, start=1):
        print(f"{number}. {item}")
---

## Why it matters

Computers are valuable because they do boring things thousands of times without getting tired: send an invoice to
every customer, check every row of a spreadsheet, retry a network call until it works. Loops are how you express
"do this again". Python's loops are designed to work directly with collections, so idiomatic Python code rarely
needs index counters at all - and code without index arithmetic has fewer off-by-one bugs.

## The simple explanation

A **`for` loop** walks over any **iterable** - something that can hand out its items one by one: a list, a string,
a range of numbers, the lines of a file.

```python norun
for fruit in ["mango", "banana", "lychee"]:
    print(fruit)
```

**`range(stop)`**, **`range(start, stop)`** and **`range(start, stop, step)`** produce numbers lazily. The stop value
is **excluded**: `range(1, 5)` gives 1, 2, 3, 4.

A **`while` loop** repeats as long as a condition stays true. Use it when you do not know in advance how many times
you will repeat - for example "until the user types quit" or "while the balance is positive".

Two keywords change the flow:

* **`break`** - leave the loop now.
* **`continue`** - skip the rest of this round and start the next one.

Loops may have an **`else`** block, which runs only when the loop ended normally (without `break`). It is perfect
for "search, and report if nothing was found".

Two helpers make loops idiomatic:

* **`enumerate(items, start=0)`** gives `(index, item)` pairs.
* **`zip(a, b)`** walks several sequences in parallel and gives tuples; it stops at the shortest one. In Python
  3.10+ `zip(a, b, strict=True)` raises an error if the lengths differ.

## Real-world analogy

A `for` loop is a teacher calling the register: "for each student on the list: call their name." The list decides
how many times. A `while` loop is a goalkeeper in a penalty shoot-out: "while the score is level, take another
penalty" - nobody knows in advance how many rounds that will take. `break` is the referee's final whistle;
`continue` is skipping a student who is absent and moving on to the next name.

## Visual explanation

```text
 for item in [10, 20, 30]:

   iteration 1   item = 10   -> run body
   iteration 2   item = 20   -> run body
   iteration 3   item = 30   -> run body
   no more items -> run loop's else (if no break) -> continue after the loop

 while balance > 0:
   check condition -> True  -> run body -> check again ...
   check condition -> False -> leave loop
```

## Code example

```python
# 1. for over a range
for n in range(1, 6):
    print(n, "squared is", n ** 2)

# 2. accumulate a total
prices = [120, 45, 300, 15]
total = 0
for price in prices:
    total += price
print("Total:", total)

# 3. enumerate and zip
students = ["Rina", "Karim", "Mitu"]
marks = [78, 91, 64]
for rank, (name, mark) in enumerate(zip(students, marks), start=1):
    print(f"{rank}. {name:<6} {mark}")

# 4. continue and break
for number in [4, -1, 9, 0, 12]:
    if number < 0:
        continue          # skip negatives
    if number == 0:
        print("zero found, stopping")
        break
    print("processing", number)

# 5. while with an unknown number of steps
balance = 1000
months = 0
while balance > 0:
    balance -= 275
    months += 1
print(f"Money lasts {months} months")

# 6. for ... else
emails = ["a@x.com", "b@y.com"]
for email in emails:
    if email.endswith("@admin.com"):
        print("admin found:", email)
        break
else:
    print("no admin account")
```

## Step-by-step walkthrough

1. `range(1, 6)` produces 1 to 5 - the stop value 6 is excluded.
2. The total pattern: start with `0`, add each item. (Later you will write `sum(prices)`, but you must understand
   the loop behind it.)
3. `zip(students, marks)` pairs each name with its mark: `("Rina", 78)`, ... `enumerate(..., start=1)` numbers those
   pairs, and `rank, (name, mark)` unpacks the nested tuple in one go. `{name:<6}` left-aligns the name in 6
   characters so the marks line up.
4. In the fourth loop, `-1` hits `continue` and is skipped silently; `0` hits `break`, so `12` is never processed.
5. The `while` loop subtracts 275 per month: 1000 -> 725 -> 450 -> 175 -> -100. After the 4th month the condition
   `balance > 0` is false, so it prints `Money lasts 4 months`.
6. The `for ... else` finds no admin email, never breaks, and therefore runs the `else`.

## Another worked example

The first example used one loop at a time. This one shows four patterns you will meet in real programs: a loop
**inside** a loop, a `while True` loop that decides in the middle of its body when to stop, counting **down**, and
remembering the best item seen so far.

```python
# 1. nested loops: a seat map, one line per row
for row in "ABC":
    line = ""
    for seat in range(1, 5):
        line += f"{row}{seat} "
    print(line.rstrip())

# 2. while True + break: the exit test sits in the middle of the body
n = 6
steps = 0
while True:
    if n == 1:
        break
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    steps += 1
print("reached 1 after", steps, "steps")

# 3. counting down with a negative step
for seconds in range(15, 0, -5):
    print(seconds, "seconds left")

# 4. find the best item while walking two lists in parallel
days = ["Sat", "Sun", "Mon", "Tue"]
sales = [4200, 6100, 3900, 6100]
best_day = ""
best_amount = -1
for day, amount in zip(days, sales):
    if amount > best_amount:
        best_amount = amount
        best_day = day
print("best day:", best_day, best_amount)
```

What is new here:

* **Nested loops.** A string is iterable too, so `for row in "ABC"` gives `"A"`, `"B"`, `"C"`. For **each** row the
  inner loop runs completely (4 seats), so the body of the inner loop runs 3 x 4 = 12 times. `line` is reset inside
  the outer loop, once per row. The output starts with `A1 A2 A3 A4`, `B1 B2 B3 B4`, `C1 C2 C3 C4`.
* **`while True` with `break`.** The condition is always true, so the loop can only end through `break`. Use this
  shape when the natural place for the exit test is not the top of the loop. The values go 6 -> 3 -> 10 -> 5 -> 16
  -> 8 -> 4 -> 2 -> 1, so it prints `reached 1 after 8 steps`.
* **A negative step.** `range(15, 0, -5)` gives 15, 10, 5 - the stop value `0` is still excluded. It prints
  `15 seconds left`, `10 seconds left`, `5 seconds left`.
* **The "best so far" pattern.** Start with a value that any real item beats (`-1`), and replace it whenever a
  better one appears. Because the test is `>` and not `>=`, a later day with the *same* amount does not replace the
  earlier one: both Sun and Tue sold 6100, and the result is `best day: Sun 6100`.

## Common mistakes

* **Off-by-one with range.** `range(1, 10)` stops at 9. To include 10, write `range(1, 11)`.
* **Infinite while loops.** If nothing in the body moves the condition towards false, the loop never ends. Make sure
  the variable in the condition changes every round. Press `Ctrl+C` to stop a runaway program.
* **`for i in range(len(items))` everywhere.** It works, but `for item in items` or `enumerate` is clearer and avoids
  index mistakes.
* **Changing a list while looping over it.** Removing items from the list you are iterating makes Python skip
  elements. Loop over a copy (`items[:]`) or build a new list.
* **Expecting the loop variable to be a copy you can assign to.** `for x in nums: x = 0` does not change the list.

```python norun
nums = [1, 2, 2, 3]
for n in nums:
    if n == 2:
        nums.remove(n)   # bug: skips the second 2
print(nums)              # [1, 2, 3]
```

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Multiples of 3.** Add up every number from 1 to 30 (inclusive) that is divisible by 3 and print the total.
   *Expected:* `165`.
2. **Numbered words with their length.** For `words = ["tea", "coffee", "milk"]` use `enumerate` with `start=1` to
   print one line per word in the form `1: tea (3)`, where the number in brackets is `len(word)`. *Expected:* three
   lines, the last one `3: milk (4)`.
3. **Prime or not.** For a number `n`, loop over the possible divisors `2 .. n-1`. At the first divisor you find,
   print it as `91 = 7 x 13` and `break`; use the loop's `else` to print `97 is prime` when no divisor exists.
   *Expected:* `91 = 7 x 13` for `n = 91` and `97 is prime` for `n = 97`.

If a loop does something unexpected, put a `print` of the loop variable as the first line of the body and read the
values round by round - the bug is almost always visible in the second or the last round.

## Mini assignment

Write `multiplication.py` that prints the multiplication table from 1 to 10 for the number 7, aligned like
`7 x  3 = 21`. Then write a second loop that finds the **first** number between 1 and 100 that is divisible by
both 6 and 15, prints it, and stops; use `for ... else` to print `not found` if your range were too small. Finally,
use `zip` to print three city names next to their populations.

## Summary

* `for` walks over any iterable; `range(start, stop, step)` excludes `stop`.
* `while` repeats while a condition holds - make sure it eventually becomes false.
* `break` exits, `continue` skips to the next round, loop `else` runs only without `break`.
* Prefer `enumerate` over index counters and `zip` for parallel lists.
* Never modify the list you are currently iterating over.
