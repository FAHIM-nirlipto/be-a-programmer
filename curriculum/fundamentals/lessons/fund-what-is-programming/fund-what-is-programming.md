---
id: fund-what-is-programming
title: What Is Programming?
module: fund-what-is-programming
order: 1
difficulty: beginner
minutes: 20
language: python
prerequisites: []
objectives:
  - Explain in your own words what a program and a programmer are.
  - Understand why a computer needs every step spelled out exactly.
  - Read a three-line Python program and predict what it prints.
  - Recognise that instructions run in order, from top to bottom.
challenges: [fund-what-is-programming-ch-predict-greeting]
quiz:
  - type: choice
    question: Which sentence best describes a program?
    options:
      - "A picture of a computer screen"
      - "A precise list of instructions that a computer follows"
      - "A website that sells software"
      - "The electricity that powers a computer"
    answer: 1
    explanation: A program is a list of exact instructions. The computer follows them one by one, without guessing.
  - type: output
    question: What does this Python program print?
    code: |
      print("Good")
      print("morning")
    answer: |
      Good
      morning
    explanation: Each print() writes its text on its own line, and the lines run from top to bottom.
  - type: choice
    question: You tell a friend "make me tea" and they do it. Why can't you say the same thing to a computer?
    options:
      - "Computers do not like tea"
      - "Computers only understand English words in capital letters"
      - "A computer has no common sense, so every small step must be written out exactly"
      - "Computers can only do maths"
    answer: 2
    explanation: Your friend fills in the gaps with experience. A computer has no experience, so a program must spell out every step.
  - type: output
    question: What does this print? (Watch the order.)
    code: |
      print(2 + 3)
      print("2 + 3")
    answer: |
      5
      2 + 3
    explanation: Without quotes Python calculates 2 + 3 = 5. With quotes it is just text and is printed exactly as written.
---

## Why it matters

Every app on your phone, every website, every bank transfer and every traffic light that changes colour on time
runs because somebody wrote a **program**. Programming is the skill of telling a computer exactly what to do. Once
you can do it, a computer stops being a box you *use* and becomes a tool you can *command* - to automate boring
work, to build products, or to get paid as a developer.

The good news: programming is not magic and not only for maths geniuses. It is mostly careful, step-by-step
thinking written down in a special language. If you can write clear directions for a friend, you can learn to
program.

## The simple explanation

A **program** is a list of instructions written for a computer. A **programmer** is the person who writes that
list. A **programming language** (Python, Java, JavaScript...) is the set of words and rules the instructions
must follow so the computer can understand them.

Three facts explain almost everything about how programs behave:

1. **The computer follows the instructions exactly.** It does not guess what you meant. If you write the wrong
   step, it happily does the wrong step.
2. **The instructions run in order**, normally from the top line to the bottom line.
3. **The computer is extremely fast but has no common sense.** It can do billions of tiny steps per second, yet it
   will never notice that your instruction is silly.

Here is a complete Python program with one instruction:

```python
print("Hello, world!")
```

`print` is an instruction that means "show this on the screen". The text inside the quotes is what gets shown.

## Real-world analogy

Imagine writing directions for a robot that has never been inside a kitchen. You cannot just say *"make a cup of
tea"*. The robot does not know what tea is. You have to write:

```text
1. Pick up the kettle.
2. Fill it with water from the tap.
3. Put the kettle on the stove and switch it on.
4. Wait until the water boils.
5. Put one tea bag into the cup.
6. Pour the hot water into the cup.
7. Wait three minutes, then remove the tea bag.
```

If you forget step 2, the robot boils an empty kettle. If you swap steps 5 and 6, you still get tea, but if you
swap steps 1 and 6 the robot tries to pour water it does not have. That robot is your computer, and that list is
a program. Programming is mostly the art of writing directions this precise.

## Visual explanation

```text
   You (the programmer)
          |
          |  write instructions in a programming language
          v
   +--------------------+
   |  print("Hi")       |   <- the program (source code)
   |  print(2 + 3)      |
   +--------------------+
          |
          |  the computer runs it, top to bottom
          v
   +--------------------+
   |  Hi                |   <- the output you see
   |  5                 |
   +--------------------+
```

## Code example

This small program introduces itself, does a calculation and prints the results. Press **Run** to see it work.

```python
print("Hello! I am a tiny program.")
print("I can do maths faster than you:")
print(1234 * 5678)
print("But I only do what I am told.")
print("Done.")
```

The output will be:

```text
Hello! I am a tiny program.
I can do maths faster than you:
7006652
But I only do what I am told.
Done.
```

## Step-by-step walkthrough

1. Python starts at the **first line**: `print("Hello! I am a tiny program.")`. It shows the text between the
   quotes. The quotes themselves are not printed - they only mark where the text begins and ends.
2. It moves to line 2 and prints another sentence. Each `print` starts a new line on the screen.
3. Line 3 is `print(1234 * 5678)`. There are **no quotes**, so Python treats `1234 * 5678` as a calculation
   (`*` means multiply), works out `7006652`, and prints the answer.
4. Lines 4 and 5 print two more sentences.
5. After the last line there are no more instructions, so the program **ends**.

Notice that nothing about this felt clever. The computer did five tiny jobs in the exact order you wrote them.
Large programs - games, banking systems, social networks - are the same idea with thousands of instructions
organised carefully.

## Common mistakes

* **Expecting the computer to "know what you mean".** If you write `prnt("Hi")` with a typo, Python does not
  guess. It stops and shows an error such as `NameError: name 'prnt' is not defined`. Errors are not insults -
  they are the computer telling you exactly where it got confused.
* **Forgetting the quotes around text.** `print(Hello)` makes Python look for something *named* Hello, which does
  not exist. Text must be inside quotes: `print("Hello")`.
* **Mixing up text and numbers.** `print("2 + 3")` prints `2 + 3`, while `print(2 + 3)` prints `5`. Quotes mean
  "show this exactly".
* **Thinking you must be a maths expert.** Most programming is about logic and organisation, not advanced maths.
* **Being afraid of breaking the computer.** You cannot damage your computer by running a small practice
  program. Experiment freely.

```python norun
prnt("Hi")   # typo - Python stops with NameError: name 'prnt' is not defined
```

## Mini assignment

1. Write the instructions for a familiar task - brushing your teeth, making rice, or sending a text message - as
   a numbered list of at least eight steps. Make each step so precise that a robot with no common sense could
   follow it.
2. Give your list to someone else and ask them to follow it *literally*. Note every place where they could do
   something silly because a step was missing or unclear. Fix those steps.
3. In the code example above, add a line that prints your own name and another that prints the result of
   `365 * 24` (the number of hours in a year). Run it and check the output.

## Summary

* A **program** is a precise list of instructions; a **programmer** writes it; a **programming language** is the
  vocabulary and grammar for those instructions.
* Computers follow instructions **exactly**, **in order**, and **very fast**, but with **no common sense**.
* `print(...)` shows something on the screen. Text goes inside quotes; calculations do not.
* Errors are helpful messages, not failures.
* Next you will look inside the machine itself and see what the CPU, memory and storage do while your program
  runs.
