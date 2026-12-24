---
id: java-loops-control
title: break, continue, do-while and Nested Loops
module: java-loops
order: 2
difficulty: beginner
minutes: 30
language: java
prerequisites: [java-loops]
objectives:
  - Stop a loop early with break and skip one iteration with continue.
  - Use do-while when the body must run at least once.
  - Write nested loops for grids, tables and pairs, and count their iterations.
  - Use a labelled break to leave an outer loop - and know when to avoid it.
challenges: [java-loops-ch-predict-nested]
quiz:
  - type: output
    question: What does this print?
    code: |
      for (int i = 1; i <= 6; i++) {
          if (i == 4) break;
          System.out.print(i);
      }
    answer: "123"
    explanation: When i reaches 4, break ends the whole loop immediately, so 4, 5 and 6 are never printed.
  - type: output
    question: What does this print?
    code: |
      for (int i = 1; i <= 6; i++) {
          if (i % 2 == 0) continue;
          System.out.print(i);
      }
    answer: "135"
    explanation: continue skips the rest of the body for even numbers and jumps to the next iteration.
  - type: output
    question: What does this print?
    code: |
      int n = 10;
      do {
          System.out.println("ran with n=" + n);
      } while (n < 5);
    answer: "ran with n=10"
    explanation: A do-while checks its condition AFTER the body, so the body always runs at least once even though 10 < 5 is false.
  - type: choice
    question: An outer loop runs 4 times and the inner loop runs 5 times for each outer iteration. How many times does the inner body run?
    options: ["9", "5", "20", "45"]
    answer: 2
    explanation: Nested loops multiply - 4 outer iterations x 5 inner iterations = 20.
  - type: choice
    question: Inside a nested loop, which loop does a plain `break;` leave?
    options: ["Both loops", "Only the innermost loop that contains it", "Only the outer loop", "The whole method"]
    answer: 1
    explanation: An unlabelled break leaves only the closest enclosing loop (or switch). Use a labelled break or a method with return to leave both.
  - type: output
    question: What does this print?
    code: |
      for (int i = 1; i <= 3; i++) {
          for (int j = 1; j <= 3; j++) {
              if (j == i) continue;
              System.out.print(i + "" + j + " ");
          }
      }
    answer: "12 13 21 23 31 32"
    explanation: continue skips only the current turn of the inner loop, so the pairs with equal numbers are left out.
  - type: choice
    question: The condition is false before the loop starts. How many times does the body run in a while loop and in a do-while loop?
    options: ["0 and 0", "0 and 1", "1 and 1", "1 and 0"]
    answer: 1
    explanation: while checks before the body, do-while checks after it, so do-while always runs the body once.
exercise:
  prompt: >
    Print a right-angled triangle of stars with 4 rows: row 1 has one `*`, row 2 has two, and so on. The starter
    prints 4 stars on every row because the inner loop's limit is wrong.
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            int rows = 4;
            for (int row = 1; row <= rows; row++) {
                for (int col = 1; col <= rows; col++) {
                    System.out.print("*");
                }
                System.out.println();
            }
        }
    }
  expectedOutput: |
    *
    **
    ***
    ****
  hint: The number of stars on a row equals the row number. Which variable should limit the inner loop?
  solution: |
    public class Main {
        public static void main(String[] args) {
            int rows = 4;
            for (int row = 1; row <= rows; row++) {
                for (int col = 1; col <= row; col++) {
                    System.out.print("*");
                }
                System.out.println();
            }
        }
    }
---

## Why it matters

Real loops rarely just count from 1 to 10. You search a list and stop as soon as you find what you need. You
process records but skip the invalid ones. You show a menu at least once and repeat it until the user chooses
"Exit". You walk through rows and columns of a seat map, a spreadsheet or a game board. `break`, `continue`,
`do-while` and nested loops give you that control. They also appear constantly in coding interviews ("find the
first pair that sums to X").

## The simple explanation

**`break`** ends the loop immediately. Execution continues with the first statement *after* the loop.

**`continue`** skips the rest of the *current* iteration and jumps to the next one (in a `for` loop, the update
`i++` still runs).

```java norun
for (int i = 1; i <= 10; i++) {
    if (i == 7) break;        // stop completely at 7
    if (i % 2 == 0) continue; // skip even numbers
    System.out.println(i);    // prints 1, 3, 5
}
```

**`do-while`** checks the condition *after* the body, so the body runs **at least once**:

```java norun
int choice;
do {
    showMenu();
    choice = readChoice();
} while (choice != 0);
```

Note the semicolon after `while (...)` - it is required here, unlike in a normal while loop.

**Nested loops** are loops inside loops. For every iteration of the outer loop, the inner loop runs completely.
The total number of inner iterations is outer count × inner count. Think "for every row, for every column".

**Labelled break.** A plain `break` leaves only the innermost loop. To leave an outer loop, put a label before it
and name it in the break:

```java norun
search:
for (int r = 0; r < 3; r++) {
    for (int c = 0; c < 3; c++) {
        if (grid[r][c] == target) {
            break search;     // leaves BOTH loops
        }
    }
}
```

Labels are legal but rare in professional code. Usually it is cleaner to move the nested loops into a method and
`return` when you find the answer - you will learn methods in the next module.

## Real-world analogy

You are checking exam papers in a stack. `continue` is "this paper is blank, put it aside and take the next one".
`break` is "the fire alarm rang, stop checking right now". A `do-while` is a shopkeeper who always greets you at
least once, then keeps asking "anything else?" until you say no. Nested loops are a cinema usher checking every
seat: for every row, walk along every seat in that row.

## Visual explanation

```text
 Nested loop: rows = 3, cols = 4      (outer x inner = 12 visits)

        col: 1    2    3    4
 row 1     (1,1)(1,2)(1,3)(1,4)   <- inner loop runs fully
 row 2     (2,1)(2,2)(2,3)(2,4)   <- then outer moves on, inner restarts
 row 3     (3,1)(3,2)(3,3)(3,4)

 continue -> jump to next (r,c) in the same row
 break    -> leave the current row's inner loop, go to the next row
```

## Code example

```java
public class Main {
    public static void main(String[] args) {
        // 1. break: find the first number above 100 divisible by 17
        int found = -1;
        for (int n = 101; n <= 1000; n++) {
            if (n % 17 == 0) {
                found = n;
                break;
            }
        }
        System.out.println("First multiple of 17 above 100: " + found);

        // 2. continue: sum only the positive readings
        int[] readings = {12, -3, 7, -1, 20};
        int total = 0;
        for (int r : readings) {
            if (r < 0) {
                continue;            // skip faulty sensor values
            }
            total += r;
        }
        System.out.println("Sum of valid readings: " + total);

        // 3. do-while: runs at least once
        int attempts = 0;
        int code;
        do {
            attempts++;
            code = attempts * 3;     // pretend each attempt returns a code
        } while (code < 10);
        System.out.println("Attempts needed: " + attempts);

        // 4. nested loops: a small multiplication grid
        for (int row = 1; row <= 3; row++) {
            for (int col = 1; col <= 4; col++) {
                System.out.print(row * col + "\t");
            }
            System.out.println();
        }

        // 5. labelled break: first pair (a, b) with a * b == 12
        outer:
        for (int a = 1; a <= 5; a++) {
            for (int b = 1; b <= 5; b++) {
                if (a * b == 12) {
                    System.out.println("Pair found: " + a + " x " + b);
                    break outer;
                }
            }
        }
    }
}
```

## Step-by-step walkthrough

1. **break.** The loop tests 101, 102... At 102 (`17 × 6`) the condition is true, we store it and `break`
   immediately - checking the remaining 898 numbers would be wasted work.
2. **continue.** The for-each loop `for (int r : readings)` visits each value of the array (arrays come in a later
   module). Negative values hit `continue`, so `total += r` is skipped for them: 12 + 7 + 20 = `39`.
3. **do-while.** The body runs, then the condition is checked: attempts 1 → code 3, attempts 2 → code 6,
   attempts 3 → code 9, attempts 4 → code 12, now `12 < 10` is false → stop. `Attempts needed: 4`.
4. **Nested loops.** For row 1 the inner loop prints `1 2 3 4`, then `println()` ends the line. The inner loop
   restarts for row 2 (`2 4 6 8`) and row 3 (`3 6 9 12`). `\t` is a tab character for alignment.
5. **Labelled break.** When `a = 3, b = 4`, the product is 12, we print the pair and `break outer` ends both
   loops. Without the label, the outer loop would continue and also print `4 x 3`.

## Another worked example

The first example showed each tool separately. Here they work on two puzzles: drawing a centred pyramid, and
finding the first right-angled triangle whose sides add up to 30.

```java
public class Main {
    public static void main(String[] args) {
        int height = 4;
        for (int row = 1; row <= height; row++) {
            for (int s = 1; s <= height - row; s++) {
                System.out.print(" ");
            }
            for (int star = 1; star <= 2 * row - 1; star++) {
                System.out.print("*");
            }
            System.out.println();
        }

        int tried = 0;
        search:
        for (int a = 1; a < 30; a++) {
            for (int b = a; b < 30; b++) {
                int c = 30 - a - b;
                if (c <= b) {
                    continue;                 // c must be the longest side
                }
                tried++;
                if (a * a + b * b == c * c) {
                    System.out.println("Triangle: " + a + " " + b + " " + c);
                    break search;
                }
            }
        }
        System.out.println("Candidates tried: " + tried);
    }
}
```

What is new here:

* **Two inner loops in one row**: the first prints the spaces, the second the stars. Their limits depend on `row`.
* **Starting the inner loop at `a`** avoids testing the same pair twice (`5, 12` and `12, 5`).
* **`continue` as a filter** removes impossible candidates before the real test.
* **Output:** the pyramid lines are `*`, `***`, `*****` and `*******`, centred by 3, 2, 1 and 0 spaces, followed by
  `Triangle: 5 12 13` and `Candidates tried: 54`.

## Common mistakes

* **Thinking `break` leaves all loops.** It leaves only the innermost one.
* **`continue` in a while loop before the update.** In `while (i < 10) { if (i == 5) continue; i++; }`, `i` gets
  stuck at 5 forever. Update first, or use a `for` loop where the update always runs.
* **Forgetting the semicolon after `do { } while (cond)`.** It is a compile error.
* **Wrong variable in the inner loop.** Writing `i++` in the inner loop instead of `j++` creates confusing bugs
  or infinite loops. Give loop variables meaningful names like `row` and `col`.
* **Accidental quadratic work.** Two nested loops over 100,000 items each mean 10 billion steps. Count your
  iterations before nesting loops over large data.
* **Using break/continue everywhere.** A loop with five different exits is hard to read. Often a clearer loop
  condition is better.

## Try it yourself

Three short drills. Write each one in the Playground and compare with the expected result.

1. **Skip the threes.** Print the numbers 1 to 10 on one line, leaving out multiples of 3. *Expected:*
   `1 2 4 5 7 8 10`.
2. **Digits with do-while.** Count the digits of `0` using `do-while`. *Expected:* `1`.
3. **First pair.** With two nested loops over 1 to 10, print the first pair `a`, `b` with `a < b` and `a + b == 11`,
   then leave both loops. *Expected:* `1 10`.

If a loop never ends, check whether a `continue` jumps over the line that changes the loop variable.

## Mini assignment

1. Print every prime number below 50. For each candidate `n`, use an inner loop that tries divisors from 2
   upwards and `break`s as soon as one divides `n`.
2. Print this pattern with nested loops (5 rows), then change it so the triangle is upside-down:

```text
1
12
123
1234
12345
```

3. Simulate a PIN prompt with `do-while`: given an array of attempts `{1111, 2222, 4321}` and the correct PIN
   `4321`, loop until the correct PIN is "entered" or three attempts are used, then print the result.

## Summary

* `break` exits the nearest loop; `continue` skips to the next iteration.
* `do-while` checks after the body, so it always runs at least once - ideal for menus and retry prompts.
* Nested loops multiply: outer × inner iterations. Use clear names such as `row`/`col`.
* A labelled `break outer;` leaves an outer loop, but extracting a method and using `return` is usually cleaner.
* Next: methods - name a piece of logic once and reuse it everywhere.
