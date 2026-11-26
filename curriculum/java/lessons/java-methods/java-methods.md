---
id: java-methods
title: Methods - Naming and Reusing Logic
module: java-methods
order: 1
difficulty: beginner
minutes: 35
language: java
prerequisites: [java-loops-control]
objectives:
  - Declare a method with parameters and a return type, and call it.
  - Explain the difference between void methods and methods that return a value.
  - Overload methods and explain how Java chooses which one to call.
  - Explain pass-by-value and why a method cannot change the caller's int variable.
challenges: [java-methods-ch-is-prime, java-methods-ch-extract-method]
quiz:
  - type: output
    question: What does this print?
    code: |
      static int square(int x) {
          return x * x;
      }
      // in main:
      System.out.println(square(3) + square(4));
    answer: "25"
    explanation: square(3) returns 9 and square(4) returns 16; 9 + 16 = 25.
  - type: output
    question: What does this print?
    code: |
      static void addTen(int n) {
          n = n + 10;
      }
      // in main:
      int score = 5;
      addTen(score);
      System.out.println(score);
    answer: "5"
    explanation: Java passes a COPY of the value. The method changes its own copy n; the caller's score stays 5. Return the new value instead.
  - type: choice
    question: Which method signature correctly declares a method that takes two doubles and returns their average?
    options:
      - "static average(double a, double b)"
      - "static double average(double a, double b)"
      - "static void average(double a, b)"
      - "double static average(a, b)"
    answer: 1
    explanation: "A method needs a return type (double), a name, and a typed parameter list: (double a, double b)."
  - type: choice
    question: Two methods are named `area` - one takes `(double radius)`, the other `(double w, double h)`. What is this called?
    options: ["Overriding", "Overloading", "Recursion", "Shadowing"]
    answer: 1
    explanation: Same name, different parameter lists in the same class is overloading. Java picks the version whose parameters match the arguments.
exercise:
  prompt: >
    Complete the method `max3` so that it returns the largest of its three arguments. `main` calls it with 4, 19
    and 7 and should print `Largest: 19`. The starter always returns the first argument.
  language: java
  starter: |
    public class Main {
        static int max3(int a, int b, int c) {
            int best = a;
            // TODO: compare best with b and c
            return best;
        }

        public static void main(String[] args) {
            System.out.println("Largest: " + max3(4, 19, 7));
        }
    }
  expectedOutput: "Largest: 19"
  hint: Use two if statements - if b is bigger than best, best becomes b; then do the same for c. (Math.max also works.)
  solution: |
    public class Main {
        static int max3(int a, int b, int c) {
            int best = a;
            if (b > best) {
                best = b;
            }
            if (c > best) {
                best = c;
            }
            return best;
        }

        public static void main(String[] args) {
            System.out.println("Largest: " + max3(4, 19, 7));
        }
    }
---

## Why it matters

So far everything lived inside `main`. That works for twenty lines, but real programs have thousands. If the same
VAT calculation appears in ten places and the tax rate changes, you must find and fix all ten - and you will miss
one. **Methods** let you write a piece of logic once, give it a meaningful name, and call it wherever you need
it. Well-named methods also make code read like a story: `if (isEligible(applicant)) sendOffer(applicant);`.
In job interviews and code reviews, "extract this into a method" is one of the most common pieces of feedback.

## The simple explanation

A **method** is a named block of code that can receive input (**parameters**) and give back a result (a
**return value**).

```java norun
static double priceWithVat(double price, double vatRate) {
    double vat = price * vatRate;
    return price + vat;
}
```

* `static` - the method belongs to the class; you can call it from `main` without creating an object (objects come
  in the OOP stage).
* `double` - the **return type**: the kind of value the method gives back. Use `void` when it returns nothing.
* `priceWithVat` - the name: a verb or question, in camelCase.
* `(double price, double vatRate)` - the **parameters**: local variables that receive the caller's values.
* `return price + vat;` - ends the method and hands the value back to the caller.

**Calling** the method: `double total = priceWithVat(1000, 0.15);`. The values in the call (`1000`, `0.15`) are
called **arguments**. They are matched to the parameters by position and must have compatible types.

A `void` method does work but returns nothing - typically printing or changing something:

```java norun
static void printLine(int width) {
    System.out.println("-".repeat(width));
}
```

**Overloading** means several methods share a name but have different parameter lists. Java picks the one that
matches the arguments: `area(2.0)` calls the circle version, `area(3.0, 4.0)` the rectangle version. The return
type alone cannot distinguish overloads.

**Pass-by-value.** Java always passes a *copy* of each argument's value. If a method changes its `int` parameter,
the caller's variable does not change. (For objects, the copied value is a *reference*, which you will explore in
the classes module - the method can then change the object, but not which object the caller's variable points to.)

**Scope.** Variables declared inside a method exist only inside that method. Two methods can each have a variable
called `total` without any conflict.

## Real-world analogy

A method is like a coffee machine. You put in inputs (water, beans, the size you choose - the parameters), it does
its internal work that you do not need to watch, and it gives you one thing back (a cup of coffee - the return
value). You do not rebuild the machine every time you want coffee; you just press the button (call the method).
Overloading is a machine with different buttons named "Coffee" that accept different inputs: one for a single
shot, one for a shot plus milk. Pass-by-value is giving the barista a photocopy of your loyalty card: whatever
they scribble on the copy, your original card stays clean.

## Visual explanation

```text
 main                              priceWithVat
 +---------------------------+     +----------------------------+
 | total = priceWithVat(     | --> | price   = 1000.0  (copy)   |
 |           1000, 0.15);    |     | vatRate = 0.15    (copy)   |
 |                           |     | vat     = 150.0            |
 | total = 1150.0  <---------+---- | return 1150.0              |
 +---------------------------+     +----------------------------+
   each call gets its own fresh set of local variables (a stack frame)
```

## Code example

```java
public class Main {

    static double priceWithVat(double price, double vatRate) {
        return price + price * vatRate;
    }

    static boolean isEven(int n) {
        return n % 2 == 0;
    }

    static int sumUpTo(int limit) {
        int sum = 0;
        for (int i = 1; i <= limit; i++) {
            sum += i;
        }
        return sum;
    }

    static double area(double radius) {                 // circle
        return Math.PI * radius * radius;
    }

    static double area(double width, double height) {   // rectangle (overload)
        return width * height;
    }

    static void printReceiptLine(String item, double amount) {
        System.out.printf("%-10s %8.2f%n", item, amount);
    }

    static void tryToChange(int value) {
        value = 999;                                     // changes only the local copy
    }

    public static void main(String[] args) {
        printReceiptLine("Laptop", priceWithVat(50000, 0.15));
        printReceiptLine("Mouse", priceWithVat(800, 0.15));

        System.out.println("Is 42 even? " + isEven(42));
        System.out.println("Sum 1..10 = " + sumUpTo(10));
        System.out.printf("Circle area: %.2f%n", area(2.0));
        System.out.println("Rectangle area: " + area(3.0, 4.0));

        int original = 5;
        tryToChange(original);
        System.out.println("original is still " + original);
    }
}
```

## Step-by-step walkthrough

1. `main` calls `priceWithVat(50000, 0.15)`. Java creates a new stack frame for the method with `price = 50000.0`
   and `vatRate = 0.15`, computes `57500.0` and returns it.
2. That return value is passed straight into `printReceiptLine`, which formats it: `%-10s` left-aligns the name in
   10 characters, `%8.2f` right-aligns the amount in 8 characters with 2 decimals.
3. `isEven(42)` returns a `boolean` - methods that answer yes/no questions are usually named `isX`, `hasX` or
   `canX`.
4. `sumUpTo(10)` contains a loop; the caller only sees the name and the result `55`. That hiding of details is
   called **abstraction**.
5. `area(2.0)` matches the one-parameter overload (circle, about `12.57`); `area(3.0, 4.0)` matches the
   two-parameter overload (`12.0`).
6. `tryToChange(original)` receives a copy of `5`, sets its own copy to 999, and returns. `original` is unchanged.

## Common mistakes

* **Forgetting `return`.** A non-void method must return a value on *every* path, or you get
  `error: missing return statement`.
* **Ignoring the return value.** `priceWithVat(100, 0.15);` on its own computes a value and throws it away. Store
  it or use it.
* **Printing instead of returning.** A method that prints the result cannot be reused in a calculation. Prefer
  returning values and printing in the caller.
* **Expecting a method to change the caller's primitive.** Return the new value: `score = addTen(score);`.
* **Methods that do too much.** If you need "and" to describe it (`readValidateAndSaveAndEmail`), split it.
  Good methods are short and do one thing.
* **Unclear names.** `doIt`, `calc2` and `process` tell the reader nothing. Use verbs that describe the result:
  `calculateDiscount`, `isValidEmail`.

## Mini assignment

Write a small "grade toolkit" class with these methods and call each from `main` with several inputs:

* `static double average(int a, int b, int c)` - remember integer division.
* `static char letterGrade(double avg)` - `'A'` for 80+, `'B'` for 65+, `'C'` for 50+, otherwise `'F'`.
* `static boolean passed(double avg)` - true for 50 or more.
* `static void printReport(String name, int a, int b, int c)` - uses the three methods above to print one line.

Then add an overload `average(int a, int b)` and check that both versions are called correctly.

## Summary

* A method has a return type (or `void`), a name, parameters and a body; `return` sends a value back.
* Arguments are matched to parameters by position; Java passes copies of values (pass-by-value).
* Overloading = same name, different parameter lists.
* Local variables live only inside their method; each call gets a fresh stack frame.
* Small, well-named methods that return values are easier to test and reuse.
* Next: arrays - storing many values of the same type under one name.
