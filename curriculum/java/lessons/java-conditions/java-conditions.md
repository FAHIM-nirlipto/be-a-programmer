---
id: java-conditions
title: Making Decisions with if, else and switch
module: java-conditions
order: 1
difficulty: beginner
minutes: 30
language: java
prerequisites: [java-operators]
objectives:
  - Write if, if-else and else-if chains that choose exactly one path.
  - Combine conditions with &&, || and ! and order checks from most to least specific.
  - Use the classic switch statement and the Java 14+ switch expression with arrows.
  - Avoid fall-through bugs, dangling else and String comparison with ==.
challenges: [java-conditions-ch-grade-calculator, java-conditions-ch-day-type-switch]
quiz:
  - type: output
    question: What does this print?
    code: |
      int marks = 75;
      if (marks >= 80) {
          System.out.println("A");
      } else if (marks >= 70) {
          System.out.println("B");
      } else if (marks >= 60) {
          System.out.println("C");
      } else {
          System.out.println("F");
      }
    answer: "B"
    explanation: The chain stops at the first true condition. 75 >= 80 is false, 75 >= 70 is true, so B is printed and the rest is skipped.
  - type: output
    question: What does this classic switch print when day is 2?
    code: |
      int day = 2;
      switch (day) {
          case 1: System.out.println("Mon");
          case 2: System.out.println("Tue");
          case 3: System.out.println("Wed");
          default: System.out.println("?");
      }
    answer: |
      Tue
      Wed
      ?
    explanation: Without break, a classic switch FALLS THROUGH into the following cases. This is the most famous switch bug.
  - type: choice
    question: Which is the correct way to check if a String input equals "yes"?
    options: ['input == "yes"', 'input.equals("yes")', 'input = "yes"', 'input.equals(yes)']
    answer: 1
    explanation: == compares references (are they the same object?). equals compares the characters. Always use equals for String content.
  - type: choice
    question: What is special about a switch EXPRESSION such as `String t = switch (d) { case 6, 7 -> "weekend"; default -> "weekday"; };`?
    options:
      - "It needs break after every case"
      - "It produces a value, has no fall-through with ->, and must cover every possible input"
      - "It only works with boolean values"
      - "It is only available in Java 8"
    answer: 1
    explanation: Switch expressions (standard since Java 14) return a value, arrow cases never fall through, and the compiler demands exhaustiveness (usually via default).
  - type: output
    question: What does this print?
    code: |
      int score = 2;
      String result = switch (score) {
          case 1 -> "one";
          case 2 -> {
              int doubled = score * 2;
              yield "double " + doubled;
          }
          default -> "other";
      };
      System.out.println(result);
    answer: "double 4"
    explanation: An arrow case with a block returns its value with yield. Only the matching case runs.
  - type: choice
    question: What does `if (x > 5); { System.out.println("big"); }` do when x is 1?
    options:
      - "Prints nothing"
      - "Prints big, because the semicolon ends the if and the block always runs"
      - "Does not compile"
      - "Throws an exception"
    answer: 1
    explanation: The semicolon is an empty statement and becomes the whole body of the if. The block after it is just an ordinary block.
exercise:
  prompt: >
    Ticket prices depend on age: under 5 is free (`0`), 5-17 pay `150`, 18-59 pay `300`, 60 and over pay `200`.
    The program reads an age from stdin (the test uses `65`) and must print `Price: 200`. The starter's
    conditions are in the wrong order and the senior rule is wrong.
  language: java
  input: "65\n"
  starter: |
    import java.util.Scanner;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            int age = in.nextInt();
            int price;
            if (age >= 18) {
                price = 300;
            } else if (age > 60) {
                price = 200;
            } else if (age >= 5) {
                price = 150;
            } else {
                price = 0;
            }
            System.out.println("Price: " + price);
        }
    }
  expectedOutput: "Price: 200"
  hint: An else-if chain stops at the first true condition. Which condition should be checked before age >= 18? And is 60 itself a senior?
  solution: |
    import java.util.Scanner;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            int age = in.nextInt();
            int price;
            if (age >= 60) {
                price = 200;
            } else if (age >= 18) {
                price = 300;
            } else if (age >= 5) {
                price = 150;
            } else {
                price = 0;
            }
            System.out.println("Price: " + price);
        }
    }
---

## Why it matters

A program that always does the same thing is not very useful. Real software constantly decides: *is the password
correct? Is the cart empty? Is this payment above the daily limit? Which discount applies?* Conditional statements
are how code chooses a path. They are also where many real production bugs hide - a condition checked in the
wrong order, a missing `else`, a forgotten `break`. Writing clear conditions is one of the first signs of a
professional developer.

## The simple explanation

**`if`** runs a block only when a boolean condition is `true`:

```java norun
if (balance < 0) {
    System.out.println("Warning: overdrawn");
}
```

**`if-else`** chooses between two paths. **`else if`** chains several checks; Java tests them top to bottom and
runs **only the first** matching block. The final `else` catches everything that did not match.

```java norun
if (temp >= 35) {
    System.out.println("Very hot");
} else if (temp >= 25) {
    System.out.println("Warm");
} else {
    System.out.println("Cool");
}
```

Because the chain stops at the first match, **order matters**: put the most specific (or most restrictive) checks
first. If `temp >= 25` came first, 40 degrees would print "Warm".

**`switch`** picks a branch by comparing one value against several constants. It works with `int`, `char`,
`String` and enums. Java has two styles:

```java norun
// Classic switch STATEMENT (colon style) - needs break, or it falls through
switch (day) {
    case 6:
    case 7:
        System.out.println("Weekend");
        break;
    default:
        System.out.println("Weekday");
}

// Modern switch EXPRESSION (arrow style, standard since Java 14) - no fall-through, returns a value
String type = switch (day) {
    case 6, 7 -> "Weekend";
    case 1, 2, 3, 4, 5 -> "Weekday";
    default -> "Invalid day";
};
```

In new Java 21 code, prefer the arrow form: it is shorter, it cannot fall through by accident, and when used as an
expression the compiler forces you to handle every case. Inside an arrow case with several statements, use a
block and `yield` to return the value: `case 0 -> { log(); yield "zero"; }`.

The **ternary operator** is a tiny if-else that produces a value: `String label = age >= 18 ? "adult" : "minor";`.
Use it for simple choices only.

## Real-world analogy

A conditional is a road junction with signposts. An `if-else if-else` chain is a row of exits on a highway: you
take the **first** exit that matches your destination and never see the rest. A `switch` is a lift (elevator)
panel: you press one number and arrive directly at that floor. The classic switch is an old lift with a fault - if
nobody presses stop (`break`), it keeps going to the floors below. The modern arrow switch stops exactly where you
asked.

## Visual explanation

```text
            marks = 75
                |
         [ marks >= 80 ? ] --yes--> print "A" --+
                | no                            |
         [ marks >= 70 ? ] --yes--> print "B" --+   <- taken
                | no                            |
         [ marks >= 60 ? ] --yes--> print "C" --+
                | no                            |
             print "F" -------------------------+
                                                v
                                         continue program
```

## Code example

```java
public class Main {
    public static void main(String[] args) {
        int amount = 12000;      // withdrawal request in taka
        int balance = 15000;
        boolean cardBlocked = false;
        int dailyLimit = 20000;

        if (cardBlocked) {
            System.out.println("Card is blocked.");
        } else if (amount <= 0) {
            System.out.println("Amount must be positive.");
        } else if (amount > balance) {
            System.out.println("Insufficient balance.");
        } else if (amount > dailyLimit) {
            System.out.println("Above daily limit.");
        } else {
            balance -= amount;
            System.out.println("Withdrawn " + amount + ", new balance " + balance);
        }

        String level = balance >= 5000 ? "normal" : "low";
        System.out.println("Balance level: " + level);

        int month = 2;
        int days = switch (month) {
            case 2 -> 28;
            case 4, 6, 9, 11 -> 30;
            case 1, 3, 5, 7, 8, 10, 12 -> 31;
            default -> -1;
        };
        System.out.println("Days in month " + month + ": " + days);

        String command = "stop";
        switch (command) {
            case "start" -> System.out.println("Starting...");
            case "stop" -> System.out.println("Stopping...");
            default -> System.out.println("Unknown command");
        }
    }
}
```

## Step-by-step walkthrough

1. The withdrawal checks run in order of importance: blocked card first, then invalid amount, then not enough
   money, then the daily limit. Only when all problems are ruled out does the `else` change the balance. This
   "guard first, happy path last" order is a common professional pattern.
2. With `amount = 12000` and `balance = 15000`, the first four conditions are false, so the `else` runs:
   `Withdrawn 12000, new balance 3000`.
3. The ternary checks `3000 >= 5000` → false → `level` is `"low"`.
4. The switch **expression** maps `month` to a day count. `case 4, 6, 9, 11 ->` lists several labels at once.
   Because it is an expression assigned to `days`, it must produce a value for every `int`, hence `default`.
5. The last switch is a **statement** with arrows on a `String`. Only the `"stop"` branch runs - no `break`
   needed.

## Another worked example

The first example was a cash machine. A parcel delivery fee is different: one rule depends on another, so some
conditions live *inside* others, and the switch needs more than one line in a case.

```java
public class Main {
    public static void main(String[] args) {
        String city = "Sylhet";
        double weightKg = 3.5;
        char speed = 'E';                 // E = express, N = normal
        boolean member = true;

        int fee;
        if ("Dhaka".equals(city)) {
            fee = 60;
        } else {
            fee = 120;
            if (weightKg > 2) {           // only outside Dhaka
                fee += 30;
            }
        }

        fee = switch (speed) {
            case 'E' -> {
                int extra = fee / 2;
                yield fee + extra;
            }
            case 'N' -> fee;
            default -> -1;
        };

        if (member && fee > 100) {
            fee -= 25;
        }
        System.out.println("Delivery fee: " + fee);
    }
}
```

What is new here:

* **Nested `if`.** The weight rule is checked only for parcels that leave Dhaka.
* **`switch` on a `char`**, used as an expression that replaces the old value of `fee`.
* **`yield`** returns the value from a case that needs a block with more than one statement.
* **Following the numbers:** outside Dhaka gives 120, the weight adds 30 (150), express adds half (225), the
  member discount takes 25, so the output is `Delivery fee: 200`.

## Common mistakes

* **Wrong order in an else-if chain.** Put narrow conditions before broad ones (`>= 90` before `>= 50`).
* **Using `;` after the condition.** `if (x > 5);` ends the `if` immediately, and the block below *always* runs.
* **Skipping braces.** `if (ok) doA(); doB();` - only `doA()` is conditional, even if the indentation suggests
  otherwise. Always use `{ }`.
* **Comparing Strings with `==`.** Use `"yes".equals(input)` - putting the literal first also avoids a
  `NullPointerException` when `input` is `null`.
* **Forgetting `break` in a classic switch.** Execution falls into the next case. Prefer arrow cases.
* **Overlapping ranges or gaps.** `if (age < 18) ... else if (age > 18)` forgets exactly 18. Test boundary values.

## Try it yourself

Three short drills. Write each one in the Playground and compare with the expected result.

1. **Sign.** Put `-8` in a variable and print `positive`, `negative` or `zero`. *Expected:* `negative`.
2. **Largest of three.** For `14`, `52` and `37`, print the largest using `if` only. *Expected:* `52`.
3. **Season.** Use a switch expression with several labels per case to turn month `7` into a season name, with
   months 3-5 `summer`, 6-10 `rainy` and the rest `winter`. *Expected:* `rainy`.

Test each program again with a boundary value such as `0` or two equal numbers.

## Mini assignment

Write a program for an electricity bill: units up to 100 cost 5 taka each, units 101-300 cost 7 taka each (only
for the units above 100), and units above 300 cost 10 taka each for the part above 300. Add a 5% surcharge when
the bill exceeds 2000 taka. Test it with 0, 100, 101, 300, 301 and 500 units and check each result by hand -
boundary values are where conditions break. Then write a switch expression that converts a grade letter
(`'A'`, `'B'`, `'C'`, `'F'`) into a message.

## Summary

* `if` / `else if` / `else` run exactly one matching branch, tested top to bottom - order your checks carefully.
* Always use braces, never put `;` after `if (...)`, and compare Strings with `equals`.
* The ternary `cond ? a : b` is a compact if-else for values.
* Classic `switch` with `:` falls through without `break`; modern arrow `switch` (Java 14+) does not, and as an
  expression it returns a value and must be exhaustive.
* Next: loops, so your program can repeat work instead of copying lines.
