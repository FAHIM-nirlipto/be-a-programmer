---
id: java-operators
title: Operators - Making Values Work Together
module: java-operators
order: 1
difficulty: beginner
minutes: 30
language: java
prerequisites: [java-variables]
objectives:
  - Use arithmetic operators, including integer division and the remainder operator %.
  - Use compound assignment (+=, -=...) and increment/decrement (++, --) correctly.
  - Compare values with relational operators and combine conditions with &&, || and !.
  - Predict results using operator precedence and add parentheses to make intent clear.
challenges: [java-operators-ch-predict-increments, java-operators-ch-change-maker]
quiz:
  - type: output
    question: What does this print?
    code: |
      int a = 17;
      System.out.println(a / 5 + " " + a % 5);
    answer: "3 2"
    explanation: 17 / 5 is integer division (3) and 17 % 5 is the remainder (2).
  - type: output
    question: What does this print?
    code: |
      int x = 5;
      int y = x++ + 10;
      System.out.println(x + " " + y);
    answer: "6 15"
    explanation: x++ uses the OLD value 5 in the expression, then increases x to 6. So y = 15 and x = 6.
  - type: choice
    question: Which expression is true when age is between 18 and 60 inclusive?
    options: ["age > 18 || age < 60", "age >= 18 && age <= 60", "18 <= age <= 60", "age >= 18 & age =< 60"]
    answer: 1
    explanation: Both conditions must hold, so use &&. Java does not support the chained form 18 <= age <= 60, and =< is not an operator.
  - type: output
    question: What does this print?
    code: |
      System.out.println(2 + 3 * 4);
      System.out.println((2 + 3) * 4);
    answer: |
      14
      20
    explanation: "* has higher precedence than +, so 3 * 4 happens first. Parentheses change the order."
  - type: choice
    question: Why is `if (user != null && user.isActive())` safe even when user is null?
    options:
      - "Because && evaluates both sides at the same time"
      - "Because && stops after the left side is false (short-circuit), so isActive() is never called"
      - "Because null is treated as true"
      - "It is not safe; it always throws an exception"
    answer: 1
    explanation: "&& short-circuits: if the left operand is false, the right one is not evaluated."
exercise:
  prompt: >
    A shop sells pens in packs of 12. Given `pens = 100`, print how many full packs can be made and how many pens
    are left over, in the format `Packs: 8, left: 4`. The starter prints the wrong numbers.
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            int pens = 100;
            int packSize = 12;
            int packs = pens - packSize;
            int left = pens / packSize;
            System.out.println("Packs: " + packs + ", left: " + left);
        }
    }
  expectedOutput: "Packs: 8, left: 4"
  hint: Full packs come from integer division (/). What is left over comes from the remainder operator (%).
  solution: |
    public class Main {
        public static void main(String[] args) {
            int pens = 100;
            int packSize = 12;
            int packs = pens / packSize;
            int left = pens % packSize;
            System.out.println("Packs: " + packs + ", left: " + left);
        }
    }
---

## Why it matters

Variables store values; **operators** make those values do something. Calculating a shopping cart total,
checking whether a password is long enough, deciding if a user is old enough, splitting a bill, finding out
whether a number is even - all of it is operators. Most beginner bugs in calculations come from three sources:
integer division, the difference between `x++` and `++x`, and precedence surprises. Master those and your numbers
will be right the first time.

## The simple explanation

An **operator** is a symbol that takes one or more values (operands) and produces a new value.

**Arithmetic operators**

| Operator | Meaning | Example | Result |
|---|---|---|---|
| `+` | add (or join Strings) | `7 + 2` | `9` |
| `-` | subtract | `7 - 2` | `5` |
| `*` | multiply | `7 * 2` | `14` |
| `/` | divide | `7 / 2` / `7.0 / 2` | `3` / `3.5` |
| `%` | remainder (modulo) | `7 % 2` | `1` |

`%` is surprisingly useful: `n % 2 == 0` means "n is even", `n % 10` gives the last digit, and `total % size`
tells you what is left after making groups.

**Assignment and compound assignment**: `=` stores a value. `x += 5` is short for `x = x + 5`; the same works for
`-=`, `*=`, `/=` and `%=`.

**Increment and decrement**: `x++` and `++x` both add 1 to `x`; `x--` and `--x` subtract 1. The difference shows
up only when the expression is used inside a larger expression:

* `x++` (postfix) - *use the old value, then increase*.
* `++x` (prefix) - *increase first, then use the new value*.

**Relational operators** compare and produce a `boolean`: `==`, `!=`, `<`, `>`, `<=`, `>=`.

**Logical operators** combine booleans: `&&` (and), `||` (or), `!` (not). `&&` and `||` are
**short-circuit** operators: Java stops evaluating as soon as the answer is known.

**Precedence** (who goes first), from high to low for the common ones:

```text
 ++ -- !  (unary)
 *  /  %
 +  -
 <  >  <=  >=
 ==  !=
 &&
 ||
 =  +=  -=  ...   (assignment, last)
```

When in doubt, add parentheses. They cost nothing and make your intent obvious to the next reader.

## Real-world analogy

Think of a calculator with extra buttons. `+ - * /` are the usual keys. `%` is the "what is left over?" key a
shopkeeper uses when packing 100 eggs into trays of 30: three full trays, ten eggs left. Relational operators are
the questions a ticket checker asks - "is your age at least 18?" - and the answer is only yes or no. Logical
operators combine those questions: "do you have a ticket **and** an ID?" - if the ticket is missing, the checker
does not even look at the ID. That is short-circuiting.

## Code example

```java
public class Main {
    public static void main(String[] args) {
        int price = 250;          // taka per item
        int quantity = 3;
        int total = price * quantity;
        total -= 50;              // discount voucher: total = total - 50
        System.out.println("Total after voucher: " + total);

        int minutes = 135;
        System.out.println(minutes / 60 + " h " + minutes % 60 + " min");

        int n = 7;
        boolean isEven = n % 2 == 0;
        System.out.println(n + " is even? " + isEven);

        int counter = 10;
        int a = counter++;        // a gets 10, counter becomes 11
        int b = ++counter;        // counter becomes 12, b gets 12
        System.out.println("a=" + a + " b=" + b + " counter=" + counter);

        int age = 22;
        boolean hasTicket = true;
        boolean canEnter = age >= 18 && hasTicket;
        System.out.println("Can enter: " + canEnter);
        System.out.println("Not allowed: " + !canEnter);

        double average = (double) (85 + 90 + 78) / 3;
        System.out.printf("Average: %.2f%n", average);
    }
}
```

## Step-by-step walkthrough

1. `price * quantity` = `750`. `total -= 50` updates it to `700`.
2. `minutes / 60` is `2` (integer division) and `minutes % 60` is `15`, so the line prints `2 h 15 min`.
3. `n % 2 == 0` - `%` runs first (`7 % 2` is `1`), then `==` compares `1` with `0` → `false`.
4. `int a = counter++;` stores the **old** value `10` in `a`, then increments `counter` to `11`.
5. `int b = ++counter;` increments first (`12`), then stores `12` in `b`.
6. `age >= 18 && hasTicket` - both sides are `true`, so `canEnter` is `true`; `!canEnter` flips it to `false`.
7. `(double) (85 + 90 + 78) / 3` - the parentheses add first (`253`), the cast turns it into `253.0`, and the
   division gives `84.333...`, printed as `84.33`.

## Common mistakes

* **`=` instead of `==`.** `=` assigns, `==` compares. In Java, `if (x = 5)` does not compile for an `int`, which
  is a nice safety net - but with `boolean` variables `if (done = true)` compiles and is always true.
* **Integer division in averages.** `(a + b + c) / 3` with `int`s throws away the fraction. Cast or use `3.0`.
* **Chained comparisons.** `0 < x < 10` does not compile. Write `x > 0 && x < 10`.
* **Overusing `++` in complex expressions.** `y = x++ + ++x;` is legal but unreadable. Put `x++` on its own line.
* **String joining surprises.** `"Sum: " + 2 + 3` prints `Sum: 23`. Write `"Sum: " + (2 + 3)`.
* **Comparing `double`s with `==`.** `0.1 + 0.2 == 0.3` is `false`. Compare with a small tolerance:
  `Math.abs(a - b) < 1e-9`.
* **Negative remainders.** In Java `-7 % 3` is `-1`, not `2`: the result has the sign of the left operand. Use
  `Math.floorMod(-7, 3)` when you need `2`.

## Mini assignment

Write a program that starts with `int seconds = 100000;` and prints it as days, hours, minutes and seconds
(`1 d 3 h 46 min 40 s`), using only `/` and `%`. Then add a boolean `isWeekendLong` that is true when the number of
days is at least 2 **or** the hours are at least 20, and print it. Change `seconds` to a few different values and
check every answer by hand.

## Summary

* Arithmetic: `+ - * / %`. Two `int`s divide as integers; `%` gives the remainder.
* `+=`, `-=`, `*=`... update a variable in place. `x++` uses then increments; `++x` increments then uses.
* Comparisons give `boolean`; combine them with `&&`, `||`, `!` - `&&`/`||` short-circuit.
* Precedence: unary, then `* / %`, then `+ -`, then comparisons, then `&&`, `||`, assignment. Use parentheses.
* Next: use these boolean expressions to make decisions with `if`, `else` and `switch`.
