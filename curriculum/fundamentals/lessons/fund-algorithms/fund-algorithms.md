---
id: fund-algorithms
title: Algorithms - Step-by-Step Recipes
module: fund-algorithms
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-how-computers-work]
objectives:
  - Define an algorithm and list the properties of a good one.
  - Break an everyday problem into ordered, unambiguous steps.
  - Recognise the three building blocks - sequence, decision and repetition.
  - Trace a small algorithm by hand and predict its result.
challenges: [fund-algorithms-ch-order-steps, fund-algorithms-ch-predict-loop-trace, fund-algorithms-ch-library-fine]
quiz:
  - type: choice
    question: "You want an algorithm to find the largest number in a list. Which order of steps is correct?"
    options:
      - "1) Compare each number with the biggest so far  2) Remember the first number as the biggest so far  3) Report the biggest"
      - "1) Remember the first number as the biggest so far  2) Compare each remaining number and replace the biggest if it is larger  3) Report the biggest"
      - "1) Report the biggest  2) Remember the first number  3) Compare the rest"
      - "1) Compare the rest  2) Report the biggest  3) Remember the first number"
    answer: 1
    explanation: You must start with a value to compare against, then look at every other number, and only report at the end.
  - type: choice
    question: Which of these is NOT a property of a good algorithm?
    options:
      - "Each step is clear and unambiguous"
      - "It finishes after a finite number of steps"
      - "It only works if the person running it can guess the missing steps"
      - "It produces the correct result for every valid input"
    answer: 2
    explanation: A good algorithm never relies on guessing - a computer cannot guess.
  - type: output
    question: Trace this algorithm by hand. What does it print?
    code: |
      total = 0
      for n in [4, 1, 5]:
          total = total + n
      print(total)
    answer: "10"
    explanation: total goes 0 -> 4 -> 5 -> 10, and then it is printed once.
  - type: output
    question: What does this print?
    code: |
      temperature = 31
      if temperature > 30:
          print("Hot")
      else:
          print("Fine")
    answer: "Hot"
    explanation: 31 is greater than 30, so the decision takes the first branch.
  - type: choice
    question: "\"Keep stirring until the sauce is thick\" is an example of which building block?"
    options: ["Sequence", "Decision", "Repetition (a loop)", "Input"]
    answer: 2
    explanation: The same action repeats while a condition is still true - that is repetition, also called a loop.
  - type: output
    question: Trace this counting algorithm by hand. What does it print?
    code: |
      count = 0
      for n in [3, 8, 5, 10]:
          if n > 4:
              count = count + 1
      print(count)
    answer: "3"
    explanation: The decision is asked four times. 3 > 4 is no; 8, 5 and 10 are yes, so count goes 0 -> 1 -> 2 -> 3 and is printed once after the loop.
  - type: choice
    question: "A \"find the largest number\" algorithm starts with `biggest = 0` instead of the first number of the list. For which list does it give a WRONG answer?"
    options:
      - "[3, 9, 4]"
      - "[0, 0, 0]"
      - "[-5, -2, -8]"
      - "[7]"
    answer: 2
    explanation: No negative number is greater than 0, so biggest never changes and the algorithm reports 0 - a number that is not even in the list. A correct algorithm must work for every valid input, not only for the ones you tried.
---

## Why it matters

Before a professional developer writes code, they decide *how* the problem will be solved. That plan is called an
**algorithm**. The language - Python, Java, JavaScript - is just the way the plan is written down. Developers who
can design a clear algorithm can learn any language quickly; developers who skip this step write code that "almost
works" and spend hours debugging it.

Algorithms are also what technical interviews test. "Find the duplicates in this list", "reverse this word",
"which route is shortest" - all of these are algorithm questions.

## The simple explanation

An **algorithm** is a finite list of clear steps that solves a problem. A cooking recipe, the instructions for
assembling furniture, and the way you do long division on paper are all algorithms.

A good algorithm has four properties:

1. **Input** - it knows what information it starts with (a list of numbers, a word, a map).
2. **Clear steps** - every step means exactly one thing. "Add a little salt" is unclear; "add 5 grams of salt" is
   clear.
3. **It finishes** - after a finite number of steps it stops. An algorithm that never ends is broken.
4. **Output** - it produces a result, and the result is correct for every valid input.

Every algorithm, however large, is built from only three building blocks:

* **Sequence** - do this, then this, then this.
* **Decision** (also called *selection* or *condition*) - *if* something is true do this, *otherwise* do that.
* **Repetition** (also called a *loop*) - repeat these steps for each item, or until something happens.

## Real-world analogy

Think about how you find a friend's name in a printed phone list sorted alphabetically.

A slow algorithm: start at the first name and read every name until you find it. With 10,000 names that may take
10,000 looks.

A smarter algorithm: open the list in the middle. If your friend's name comes *before* that page alphabetically,
throw away the second half; otherwise throw away the first half. Repeat with the half that is left. With 10,000
names you need only about 14 looks.

Both are correct algorithms. The second is **more efficient**. Choosing a good algorithm often matters more than
having a fast computer - later in this track you will learn to measure that difference with *Big-O*.

## Visual explanation

A **flowchart** draws an algorithm as boxes and arrows. Here is "find the largest number in a list":

```text
            +-------------------------+
            | START: list of numbers  |
            +------------+------------+
                         v
            +-------------------------+
            | biggest = first number  |          sequence
            +------------+------------+
                         v
            +-------------------------+
     +----> | any numbers left?       |---- no ----+     repetition
     |      +------------+------------+            |
     |                   | yes                     |
     |                   v                         |
     |      +-------------------------+            |
     |      | next number > biggest?  |            |     decision
     |      +-----+-------------+-----+            |
     |        yes |             | no               |
     |            v             |                  |
     |   +-----------------+    |                  |
     |   | biggest = number|    |                  |
     |   +--------+--------+    |                  |
     +------------+-------------+                  |
                                                   v
                                     +---------------------------+
                                     | OUTPUT biggest, then STOP |
                                     +---------------------------+
```

## Code example

Here is the same algorithm in Python. Do not worry about every symbol yet - match each line to a box in the
flowchart.

```python
numbers = [12, 45, 7, 45, 30, 2]

biggest = numbers[0]          # start with the first number
for n in numbers:             # repetition: look at every number
    if n > biggest:           # decision
        biggest = n           # remember the new biggest

print("The largest number is", biggest)
```

Output:

```text
The largest number is 45
```

## Step-by-step walkthrough

**Tracing** means running an algorithm by hand, writing down the value of every variable after each step.
Professional developers do this on paper all the time. Here is the trace for the program above:

```text
 step   n    n > biggest?   biggest
 ----  ---   ------------   -------
 start  -         -           12
   1   12    12 > 12  no      12
   2   45    45 > 12  yes     45
   3    7     7 > 45  no      45
   4   45    45 > 45  no      45
   5   30    30 > 45  no      45
   6    2     2 > 45  no      45
 print the result -> 45
```

1. `biggest = numbers[0]` stores the first number, `12`. (Lists start counting at position 0.)
2. The `for` loop takes each number in turn and calls it `n`.
3. For each `n` the `if` asks one yes/no question: is it bigger than the best so far?
4. Only when the answer is *yes* does `biggest` change.
5. After the last number the loop ends and the result is printed **once**.

Notice the second `45`: it is not *greater than* 45, so nothing changes. That is fine - the answer is still right.

## Another worked example

"Find the largest" remembers one value. Many real problems need to **count** things and to remember **where**
something happened. A teacher has the marks of a class test and wants to know three things: how many students
passed (40 or more), which student was the first to fail, and whether more than half of the class passed.

In plain words first: *start a counter at zero; go through the marks in order and keep track of the position; if
a mark is 40 or more add one to the counter, otherwise - if no fail was noted yet - note this position; at the end
report the counter and the position, and compare the counter with half of the class.*

```python
marks = [55, 32, 78, 40, 91, 28, 64]
pass_mark = 40

passed = 0                    # a counter starts at zero
first_fail = 0                # 0 means "no failed mark found yet"
position = 0
for m in marks:               # repetition: every mark, in order
    position = position + 1
    if m >= pass_mark:        # decision 1: count this mark or not
        passed = passed + 1
    else:
        if first_fail == 0:   # decision 2: remember only the FIRST fail
            first_fail = position

print("Passed:", passed, "of", position)
print("First failed mark is at position", first_fail)
if passed * 2 > position:     # a decision after the loop, on the final result
    print("More than half of the class passed")
else:
    print("Half of the class or more must repeat the test")
```

What is new here:

* **A counter.** `passed` starts at 0 and grows by one each time the decision says yes. Trace it: 55 yes (1),
  32 no, 78 yes (2), 40 yes (3), 91 yes (4), 28 no, 64 yes (5).
* **The boundary case.** The mark `40` passes because the step says `>=` ("40 or more"), not `>`. Deciding what
  happens *exactly at* the limit is part of making a step unambiguous.
* **Remembering the first occurrence.** A decision inside a decision: `first_fail` is filled in only while it is
  still 0, so the later fail at position 6 does not overwrite position 2.
* **A decision after the repetition.** The last `if` uses the finished results. `passed * 2 > position` means
  "more than half" without any division: 10 > 7 is true.
* The output is `Passed: 5 of 7`, then `First failed mark is at position 2`, then
  `More than half of the class passed`.

## Common mistakes

* **Starting with the wrong value.** Many beginners write `biggest = 0`. That works for `[3, 9, 4]` but returns
  `0` for `[-5, -2, -8]`, which is wrong. Starting from the first element of the list works for every input.
* **Vague steps.** "Check the numbers" is not a step. *Which* numbers? Compared to *what*? Write steps a robot
  could follow.
* **Forgetting the end condition.** "Keep adding 1 until the number equals 10" never stops if you start at 11.
  Always ask: *is it guaranteed to finish?*
* **Doing the output inside the loop.** Printing inside the loop shows a result after every number instead of one
  final answer.
* **Jumping straight to code.** Write the steps in plain words or a flowchart first. Code becomes a translation
  job instead of a guessing game.
* **Testing only the happy case.** Try your algorithm on an empty list, a list of one item, negative numbers and
  duplicates.

## Try it yourself

Three short drills. Do the first one on paper; for the other two write the steps in plain words first, then check
them in the Playground if you like.

1. **Trace it.** Trace the "find the largest" algorithm by hand on `[5, 9, 2, 9, 11]`. How many times does
   `biggest` change after its starting value? *Expected:* 2 times (to 9, then to 11); the result is `11`.
2. **Count the even numbers.** Write numbered steps that count how many numbers in a list are even, and trace
   them on `[4, 7, 10, 3, 8]`. *Expected:* `3`.
3. **Halving.** A sorted list has 1,000 names and every look lets you throw away half of what is left (round up
   when the number is odd). How many looks until only one name remains? *Expected:* 10
   (1000, 500, 250, 125, 63, 32, 16, 8, 4, 2, 1).

If a result differs, draw the trace table with one row per step - the row where your table and your expectation
disagree is exactly where the mistake is.

## Mini assignment

1. Write an algorithm in numbered plain-language steps for **finding the smallest** number in a list. Trace it by
   hand on `[8, 3, 9, -1, 4]` using a table like the one above.
2. Write an algorithm for deciding what to wear: *if* it is raining take an umbrella, *otherwise* check the
   temperature, and so on. Mark each step as sequence, decision or repetition.
3. Change the Python example so it finds the smallest number instead. You only need to change one symbol and one
   word - find them.

## Summary

* An **algorithm** is a finite list of clear steps that turns input into correct output.
* All algorithms are built from **sequence**, **decision** and **repetition**.
* Flowcharts and plain-language steps let you design the solution before writing code.
* **Tracing** by hand is how you check an algorithm and predict a program's result.
* Two correct algorithms can differ hugely in **efficiency**.
* Next you will see how algorithms are written as **source code** and how different programming languages turn
  that code into something the CPU can run.
