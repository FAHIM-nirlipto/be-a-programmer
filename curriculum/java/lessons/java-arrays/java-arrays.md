---
id: java-arrays
title: Arrays - Many Values, One Name
module: java-arrays
order: 1
difficulty: beginner
minutes: 35
language: java
prerequisites: [java-methods]
objectives:
  - Create arrays, read and write elements by index, and use length.
  - Loop over arrays with an index loop and with the enhanced for-each loop.
  - Use java.util.Arrays for printing, sorting, filling and copying.
  - Recognise and prevent ArrayIndexOutOfBoundsException and off-by-one errors.
challenges: [java-arrays-ch-max-min-average, java-arrays-ch-reverse-in-place, java-arrays-ch-debug-off-by-one]
quiz:
  - type: output
    question: What does this print?
    code: |
      int[] nums = {4, 8, 15, 16, 23, 42};
      System.out.println(nums[2] + " " + nums.length);
    answer: "15 6"
    explanation: Indexes start at 0, so nums[2] is the third element, 15. length is the number of elements, 6.
  - type: choice
    question: An array has length 5. What is the index of its LAST element?
    options: ["5", "4", "6", "-1"]
    answer: 1
    explanation: Valid indexes are 0 to length - 1, so 0..4. Accessing index 5 throws ArrayIndexOutOfBoundsException.
  - type: output
    question: What does this print?
    code: |
      int[] a = {1, 2, 3};
      int[] b = a;
      b[0] = 99;
      System.out.println(a[0]);
    answer: "99"
    explanation: Arrays are objects. b = a copies the reference, so both variables point to the SAME array. Use Arrays.copyOf or clone() for a real copy.
  - type: output
    question: What does this print?
    code: |
      double[] prices = new double[3];
      System.out.println(prices[1]);
    answer: "0.0"
    explanation: A new array is filled with default values - 0 for int, 0.0 for double, false for boolean, null for objects.
  - type: choice
    question: Which code prints an int array as [3, 1, 2]?
    options:
      - "System.out.println(arr);"
      - "System.out.println(Arrays.toString(arr));"
      - "System.out.println(arr.toString());"
      - "System.out.println(arr[]);"
    answer: 1
    explanation: Printing the array directly shows something like [I@1b6d3586 (type and hash). Arrays.toString formats the contents.
  - type: output
    question: What does this print?
    code: |
      int[] a = {5, 2, 9};
      int[] b = Arrays.copyOf(a, 4);
      Arrays.sort(a);
      System.out.println(a[0] + " " + b[0] + " " + b[3]);
    answer: "2 5 0"
    explanation: copyOf makes a separate array of length 4 - the three values plus one default 0. Sorting a afterwards changes only a (2, 5, 9), so a[0] is 2 while the copy still starts with 5 and ends with the padded 0.
  - type: choice
    question: "`int[] marks = {70, 80};` then `for (int m : marks) { m = m + 5; }`. What does the array contain after the loop?"
    options:
      - "{75, 85} - for-each updates every element"
      - "{70, 80} - m is a copy of each element, so changing m does not touch the array"
      - "{75, 80} - only the first element is updated"
      - "Nothing - the code throws ArrayIndexOutOfBoundsException"
    answer: 1
    explanation: In a for-each loop the variable receives a copy of each value. Assigning to it changes only that local copy. To change the elements you need the position - an index loop with marks[i] = marks[i] + 5.
exercise:
  prompt: >
    Count how many temperatures in the array are above 30 and print `Hot days: 3`. The starter's loop skips the
    last element, so it prints the wrong count.
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            int[] temps = {28, 33, 31, 29, 27, 35};
            int hot = 0;
            for (int i = 0; i < temps.length - 1; i++) {
                if (temps[i] > 30) {
                    hot++;
                }
            }
            System.out.println("Hot days: " + hot);
        }
    }
  expectedOutput: "Hot days: 3"
  hint: The last valid index is temps.length - 1, so the condition should allow i to reach it. Compare i < temps.length with i < temps.length - 1.
  solution: |
    public class Main {
        public static void main(String[] args) {
            int[] temps = {28, 33, 31, 29, 27, 35};
            int hot = 0;
            for (int i = 0; i < temps.length; i++) {
                if (temps[i] > 30) {
                    hot++;
                }
            }
            System.out.println("Hot days: " + hot);
        }
    }
---

## Why it matters

Imagine storing the marks of 40 students with 40 separate variables - `mark1`, `mark2` ... `mark40` - and then
computing the average. Now imagine 4,000 students. An **array** stores many values of the same type under one
name, and a loop processes them all with the same few lines. Arrays are the foundation under `ArrayList`,
`String`, image pixels, game boards and database result buffers. They also produce one of the most common runtime
errors you will ever see: `ArrayIndexOutOfBoundsException`. Understanding indexes deeply prevents it.

## The simple explanation

An **array** is a fixed-size row of slots, all of the same type. Each slot has a number called its **index**,
starting at **0**.

```java norun
int[] marks = new int[5];          // 5 slots, all start as 0
String[] names = {"Ana", "Bilal", "Chen"};   // create and fill at once

marks[0] = 78;                      // write to the first slot
System.out.println(names[1]);       // read the second slot -> Bilal
System.out.println(marks.length);   // number of slots -> 5 (a field, no parentheses)
```

Key rules:

* The size is fixed when the array is created. It cannot grow later - you will use `ArrayList` for that in the
  Collections module.
* Valid indexes are `0` to `length - 1`. Anything else throws `ArrayIndexOutOfBoundsException` at runtime.
* A new array is filled with **default values**: `0`, `0.0`, `false`, `'\u0000'` or `null`.
* Arrays are **objects**: the variable holds a reference to the array. Assigning `b = a` does not copy the
  contents.

**Looping** - two styles:

```java norun
for (int i = 0; i < marks.length; i++) {   // index loop: you know the position
    System.out.println(i + ": " + marks[i]);
}
for (int m : marks) {                      // for-each loop: just the values
    System.out.println(m);
}
```

Use for-each when you only read values; use the index loop when you need the position or want to change elements.

**`java.util.Arrays` helpers** (add `import java.util.Arrays;`):

| Method | What it does |
|---|---|
| `Arrays.toString(a)` | `"[3, 1, 2]"` - readable printing |
| `Arrays.sort(a)` | sorts in ascending order, in place |
| `Arrays.fill(a, 7)` | sets every element to 7 |
| `Arrays.copyOf(a, n)` | new array with the first `n` elements (pads with defaults if longer) |
| `Arrays.equals(a, b)` | compares contents (`a == b` compares references) |

**Two-dimensional arrays** are arrays of arrays - handy for grids: `int[][] seats = new int[3][4];` has 3 rows of
4 columns; `seats[1][2]` is row 1, column 2; `seats.length` is the number of rows and `seats[0].length` the number
of columns.

## Real-world analogy

An array is a row of numbered post-office boxes. All boxes are the same size (same type). The numbering starts at
0, not 1 - a quirk you must remember. The row was built with a fixed number of boxes; you cannot bolt on a new box
later, you would have to build a bigger row and move everything. If you ask for box 10 in a row of 10 boxes
(numbered 0-9), the clerk refuses loudly - that is the `ArrayIndexOutOfBoundsException`.

## Visual explanation

```text
 int[] marks = {78, 92, 65, 88, 70};

 index:    0     1     2     3     4        length = 5
         +-----+-----+-----+-----+-----+
 marks ->| 78  | 92  | 65  | 88  | 70  |    marks[5] -> ArrayIndexOutOfBoundsException
         +-----+-----+-----+-----+-----+
            ^                       ^
         marks[0]              marks[length - 1]
```

## Code example

```java
import java.util.Arrays;

public class Main {

    static double average(int[] values) {
        int sum = 0;
        for (int v : values) {
            sum += v;
        }
        return (double) sum / values.length;
    }

    static int indexOf(int[] values, int target) {
        for (int i = 0; i < values.length; i++) {
            if (values[i] == target) {
                return i;
            }
        }
        return -1;                       // convention: -1 means "not found"
    }

    public static void main(String[] args) {
        int[] marks = {78, 92, 65, 88, 70};

        System.out.println("Marks: " + Arrays.toString(marks));
        System.out.println("First: " + marks[0] + ", last: " + marks[marks.length - 1]);
        System.out.printf("Average: %.1f%n", average(marks));

        int highest = marks[0];
        for (int i = 1; i < marks.length; i++) {
            if (marks[i] > highest) {
                highest = marks[i];
            }
        }
        System.out.println("Highest: " + highest);
        System.out.println("Index of 88: " + indexOf(marks, 88));
        System.out.println("Index of 50: " + indexOf(marks, 50));

        int[] sorted = Arrays.copyOf(marks, marks.length);
        Arrays.sort(sorted);
        System.out.println("Sorted copy: " + Arrays.toString(sorted));
        System.out.println("Original:    " + Arrays.toString(marks));

        int[][] grid = {
            {1, 2, 3},
            {4, 5, 6}
        };
        System.out.println("Rows: " + grid.length + ", cols: " + grid[0].length + ", grid[1][2] = " + grid[1][2]);
    }
}
```

## Step-by-step walkthrough

1. `{78, 92, 65, 88, 70}` creates an array of length 5. `Arrays.toString` prints it as `[78, 92, 65, 88, 70]`.
2. `marks[marks.length - 1]` is the safe way to reach the last element, whatever the length.
3. `average` takes an `int[]` parameter - you can pass whole arrays to methods. The for-each loop adds the values
   (393), and the cast avoids integer division: `78.6`.
4. The maximum search starts with the first element as "best so far" and compares the rest. Starting with `0`
   would be wrong for arrays of negative numbers.
5. `indexOf` returns the position as soon as it finds the target, or `-1` when the loop finishes without a match.
6. `Arrays.copyOf` makes a real copy, so sorting `sorted` leaves `marks` in its original order.
7. `grid` is a 2D array with 2 rows and 3 columns; `grid[1][2]` is the second row, third column: `6`.

## Another worked example

The first example only **read** from its array. This one changes an array inside a method, uses an array as a set
of counters, and walks a 2D array with nested loops - three patterns you will meet in almost every program that
handles marks, votes, stock or a game board.

```java
import java.util.Arrays;

public class Main {

    static void addBonus(int[] marks, int bonus) {
        for (int i = 0; i < marks.length; i++) {
            marks[i] = Math.min(marks[i] + bonus, 100);   // write back into the same array
        }
    }

    public static void main(String[] args) {
        int[] marks = {78, 92, 65, 98, 70};
        addBonus(marks, 5);
        System.out.println("After bonus: " + Arrays.toString(marks));

        int[] rolls = {3, 6, 1, 3, 6, 6, 2, 3, 6};
        int[] count = new int[7];                 // slots 0..6; slot 0 stays unused
        for (int r : rolls) {
            count[r]++;                           // the value itself is the index
        }
        for (int face = 1; face <= 6; face++) {
            System.out.println(face + " came up " + count[face] + " time(s)");
        }

        int[][] sales = {{120, 80, 100}, {90, 60, 150}};
        for (int row = 0; row < sales.length; row++) {
            int rowTotal = 0;
            for (int col = 0; col < sales[row].length; col++) {
                rowTotal += sales[row][col];
            }
            System.out.println("Shop " + (row + 1) + " total: " + rowTotal);
        }
    }
}
```

What is new here:

* **A method can change the caller's array.** `addBonus` receives a copy of the *reference*, so `marks` inside the
  method and `marks` in `main` are the same array. That is why a `void` method is enough here - compare it with
  `tryToChange(int value)` from the methods lesson, which could not change the caller's `int`. It prints
  `After bonus: [83, 97, 70, 100, 75]`; `Math.min` keeps 98 + 5 from going above 100.
* **Changing elements needs the index loop.** `marks[i] = ...` writes into slot `i`. A for-each loop would only
  change its own copy of each value.
* **A counting array.** `count` has one counter per dice face. `count[r]++` uses the rolled value as the index, so
  one pass over `rolls` counts everything - no `if` chain. The array has 7 slots so that the faces 1 to 6 can be
  used directly as indexes. The output is `1 came up 1 time(s)`, `2 came up 1 time(s)`, `3 came up 3 time(s)`,
  `4 came up 0 time(s)`, `5 came up 0 time(s)` and `6 came up 4 time(s)`.
* **Nested loops over a 2D array.** The outer loop picks a row, the inner loop walks its columns.
  `sales[row].length` asks that row for its own length, and `rowTotal` is reset for each row because it is
  declared inside the outer loop. The last two lines are `Shop 1 total: 300` and `Shop 2 total: 300`.

## Common mistakes

* **Off-by-one.** `for (int i = 0; i <= arr.length; i++)` reads `arr[arr.length]` on the last round and crashes.
  The idiom is `i < arr.length`.
* **Starting a "max" at 0.** For `{-5, -2, -9}` the answer would wrongly be 0. Start from `arr[0]`.
* **Printing an array directly.** You get `[I@6d06d69c`. Use `Arrays.toString`.
* **Thinking `b = a` copies.** Both names now point at the same array. Use `Arrays.copyOf` or `a.clone()`.
* **Comparing with `==`.** Two arrays with equal contents are still different objects. Use `Arrays.equals`.
* **Using `length()` or `size()`.** For arrays it is the field `length`; `String` has `length()`; lists have
  `size()`.
* **Forgetting that an empty array exists.** `new int[0]` is valid; code like `arr[0]` or dividing by
  `arr.length` must handle it.

## Try it yourself

Three short drills. Use `int[] nums = {4, 8, 15, 16, 23, 42};` for all of them, write the code in the Playground
and compare with the expected result.

1. **First plus last.** Print the sum of the first and the last element. Use `nums.length`, not the number 5.
   *Expected:* `46`.
2. **Count the even numbers.** Loop over the array with for-each and count the values that are even.
   *Expected:* `4`.
3. **Running totals.** Create a second array of the same length in which every slot holds the sum of all elements
   up to and including that position, then print it with `Arrays.toString`.
   *Expected:* `[4, 12, 27, 43, 66, 108]`.

If you get an `ArrayIndexOutOfBoundsException`, read the number in the message - it is the index you asked for -
and compare it with the length of the array.

## Mini assignment

Write a program with `int[] sales = {1200, 450, 980, 3100, 760, 2200, 1500};` (one week of sales). Using methods
that take the array as a parameter, print: the total, the average, the best day's index (0 = Monday) and day
name from a `String[] days` array, how many days were above the average, and the array sorted from highest to
lowest (sort a copy, then print it backwards). Finally test your methods with an array of length 1 and think
about what should happen for length 0.

## Summary

* An array is a fixed-size, zero-indexed sequence of values of one type: `int[] a = new int[5];` or `{...}`.
* Valid indexes are `0` to `a.length - 1`; anything else throws `ArrayIndexOutOfBoundsException`.
* Use `i < a.length` in index loops; use for-each when you only need the values.
* Arrays are objects: assignment shares, `Arrays.copyOf` copies, `Arrays.equals` compares contents.
* `java.util.Arrays` gives you `toString`, `sort`, `fill`, `copyOf` and more.
* Next: Strings - Java's most used object, full of useful methods.
