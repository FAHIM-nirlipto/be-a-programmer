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
challenges: [fund-algorithms-ch-order-steps, fund-algorithms-ch-predict-loop-trace]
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
