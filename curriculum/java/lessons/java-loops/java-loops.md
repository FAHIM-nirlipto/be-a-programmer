---
id: java-loops
title: Repeating Work with for and while
module: java-loops
order: 1
difficulty: beginner
minutes: 30
language: java
prerequisites: [java-conditions]
objectives:
  - Write a counting for loop and explain its three parts.
  - Use a while loop when the number of repetitions is not known in advance.
  - Build running totals and counters inside loops.
  - Spot off-by-one errors and infinite loops.
challenges: [java-loops-ch-fizzbuzz, java-loops-ch-digit-sum-bug]
quiz:
  - type: output
    question: What does this print?
    code: |
      for (int i = 1; i <= 3; i++) {
          System.out.print(i + " ");
      }
    answer: "1 2 3"
    explanation: i starts at 1, the loop runs while i <= 3, and i++ adds 1 after each round. The trailing space is ignored when comparing.
  - type: output
    question: How many lines does this print?
    code: |
      int count = 0;
      for (int i = 0; i < 10; i += 3) {
          count++;
      }
      System.out.println(count);
    answer: "4"
    explanation: i takes the values 0, 3, 6, 9. At 12 the condition i < 10 is false, so the body ran 4 times.
  - type: choice
    question: When is a while loop a more natural choice than a for loop?
    options:
      - "When you know you need exactly 10 repetitions"
      - "When you repeat until something happens, e.g. until the user types quit or a number becomes 0"
      - "Never - while loops are deprecated"
      - "Only when looping over an array"
    answer: 1
    explanation: for is ideal for counting; while is ideal for repeat-until-condition situations where you do not know the count in advance.
  - type: choice
    question: What is wrong with this loop? `int i = 0; while (i < 5) { System.out.println(i); }`
    options:
      - "Nothing, it prints 0 to 4"
      - "i is never changed, so the condition stays true forever - an infinite loop"
      - "while needs a semicolon after the condition"
      - "You cannot print inside a while loop"
    answer: 1
    explanation: The loop variable must move towards making the condition false. Add i++ inside the body.
exercise:
  prompt: >
    Print the multiplication table of 7 from `7 x 1 = 7` up to `7 x 10 = 70`, one line each. The starter stops
    too early and starts at the wrong number.
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            int n = 7;
            for (int i = 0; i < 10; i++) {
                System.out.println(n + " x " + i + " = " + (n * i));
            }
        }
    }
  expectedOutput: |
    7 x 1 = 7
    7 x 2 = 14
    7 x 3 = 21
    7 x 4 = 28
    7 x 5 = 35
    7 x 6 = 42
    7 x 7 = 49
    7 x 8 = 56
    7 x 9 = 63
    7 x 10 = 70
  hint: The loop should start at 1 and include 10. Look at the initial value and at < versus <=.
  solution: |
    public class Main {
        public static void main(String[] args) {
            int n = 7;
            for (int i = 1; i <= 10; i++) {
                System.out.println(n + " x " + i + " = " + (n * i));
            }
        }
    }
---

## Why it matters

Computers are brilliant at doing the same thing many times without getting bored or making typos. Sending a
reminder to 10,000 customers, adding up every item in an invoice, checking every character of a password,
retrying a network call until it succeeds - all loops. Without loops you would copy and paste the same line
again and again, and your program could only handle exactly the amount of data you planned for.

## The simple explanation

A **loop** repeats a block of code while a condition is `true`. Each repetition is called an **iteration**.

### The `for` loop - when you are counting

```java norun
for (int i = 1; i <= 5; i++) {
    System.out.println("Round " + i);
}
```

The header has three parts separated by semicolons:

1. **Initialisation** `int i = 1` - runs once, before the loop starts.
2. **Condition** `i <= 5` - checked *before every* iteration; when it is `false`, the loop ends.
3. **Update** `i++` - runs *after every* iteration.

The variable `i` exists only inside the loop. By convention counters are named `i`, `j`, `k`, but a meaningful
name such as `day` or `row` is often better.

### The `while` loop - when you repeat until something changes

```java norun
int balance = 1000;
int months = 0;
while (balance < 2000) {
    balance = balance + balance / 10;   // 10% growth
    months++;
}
```

A `while` loop only has a condition. You set up the variables before it and change them inside it. Use `while`
when you do **not** know in advance how many repetitions are needed: reading input until it ends, halving a number
until it reaches 1, retrying until success.

If the condition is false at the very beginning, neither loop runs at all - zero iterations is perfectly legal.

### Common loop patterns

* **Counter**: `count++` whenever something matches.
* **Accumulator** (running total): `sum += value` on every iteration.
* **Search**: remember the best value so far (`if (x > max) max = x;`).

## Real-world analogy

A `for` loop is a fitness coach saying *"do 20 push-ups"* - you count from 1 to 20 and stop. A `while` loop is
*"keep running until you hear the whistle"* - you do not know how many laps it will take; you keep checking the
condition (has the whistle blown?) before every lap. If the coach forgets to ever blow the whistle, you run forever
- that is an infinite loop.

## Visual explanation

```text
 for (init; condition; update) { body }

      init
        |
        v
   +-> condition? --false--> exit loop
   |      | true
   |      v
   |    body
   |      |
   |      v
   +--- update
```

## Code example

```java
public class Main {
    public static void main(String[] args) {
        // 1. Counting with for: sum of 1..100
        int sum = 0;
        for (int i = 1; i <= 100; i++) {
            sum += i;
        }
        System.out.println("Sum 1..100 = " + sum);

        // 2. Counter: how many multiples of 7 between 1 and 50?
        int multiples = 0;
        for (int n = 1; n <= 50; n++) {
            if (n % 7 == 0) {
                multiples++;
            }
        }
        System.out.println("Multiples of 7: " + multiples);

        // 3. Counting down
        for (int t = 3; t >= 1; t--) {
            System.out.print(t + "... ");
        }
        System.out.println("Go!");

        // 4. while: how many years until savings double at 8% per year?
        double savings = 10000;
        int years = 0;
        while (savings < 20000) {
            savings = savings * 1.08;
            years++;
        }
        System.out.printf("Doubled after %d years: %.2f%n", years, savings);

        // 5. while: count the digits of a number
        int number = 907315;
        int digits = 0;
        while (number > 0) {
            number = number / 10;
            digits++;
        }
        System.out.println("Digits: " + digits);
    }
}
```

## Step-by-step walkthrough

1. **Sum 1..100.** `sum` starts at 0. On each iteration `i` is added: 0+1, 1+2, 3+3... After the last round
   (`i = 100`) the update makes `i` 101, the condition fails and the loop ends. Result: `5050`.
2. **Counter.** The `if` inside the loop runs 50 times, but `multiples++` only happens for 7, 14, 21, 28, 35, 42
   and 49 → `7`.
3. **Counting down.** The update can be `t--`; the condition `t >= 1` stops after 1. `print` keeps everything on one
   line, then `println("Go!")` finishes it: `3... 2... 1... Go!`.
4. **while with an unknown count.** We cannot easily say in advance how many years are needed, so we repeat
   *while* the goal is not reached. After 9 years the amount is 19,990.05 - just short - so a tenth round runs and
   the loop stops at 21,589.25 after `10` years.
5. **Digit counting.** Dividing an `int` by 10 removes its last digit (907315 → 90731 → ... → 0). Each removal is
   counted, giving `6`. Note that for `number = 0` this loop reports 0 digits - a classic edge case to think about.

## Common mistakes

* **Off-by-one errors.** `for (int i = 0; i <= 10; i++)` runs **11** times. Ask: where should it start, and should
  the last value be included (`<=`) or excluded (`<`)? Check the first and last iteration on paper.
* **Infinite loops.** A `while` whose variable never changes, or a `for` whose update goes the wrong way
  (`for (int i = 0; i < 10; i--)`). If your program "hangs", suspect a loop.
* **Semicolon after the header.** `for (int i = 0; i < 5; i++);` has an empty body; the block below runs once.
* **Resetting the accumulator inside the loop.** `int sum = 0;` must be *before* the loop, or it restarts every
  round.
* **Using the loop variable after the loop.** `i` declared in a `for` header does not exist after the closing
  brace. Declare it before the loop if you need it later.
* **Changing the counter inside a for body.** Modifying `i` in the body as well as in the update makes the loop
  very hard to follow.

## Mini assignment

1. Print all even numbers from 2 to 40 on one line, separated by spaces - once using `i += 2` and once using
   `i++` with an `if`.
2. Using a `while` loop, compute the *reverse* of an integer: 1234 becomes 4321. Hint: `n % 10` gives the last
   digit, `n / 10` removes it, and `reversed = reversed * 10 + digit` builds the new number.
3. Write the "Collatz" loop: start from any positive number; if it is even halve it, otherwise make it `3n + 1`;
   count the steps until it reaches 1. Try 6, 7 and 27.

## Summary

* `for (init; condition; update)` is for counting; `while (condition)` is for repeat-until situations.
* The condition is checked before every iteration; a loop may run zero times.
* Counters (`count++`) and accumulators (`sum += x`) are the bread and butter of loops.
* Check the first and the last iteration to avoid off-by-one errors, and make sure the condition can become false.
* Next: control loops precisely with `break`, `continue`, `do-while` and nested loops.
