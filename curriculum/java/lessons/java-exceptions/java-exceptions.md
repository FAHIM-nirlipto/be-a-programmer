---
id: java-exceptions
title: Exceptions - try, catch and finally
module: java-exceptions
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [java-interfaces]
objectives:
  - Explain what an exception is and read a stack trace from top to bottom.
  - Handle exceptions with try/catch, multiple catch blocks and multi-catch.
  - Use finally for clean-up and know when it runs.
  - Recognise the most common runtime exceptions and prevent them where possible.
challenges: [java-exceptions-ch-safe-divide]
quiz:
  - type: output
    question: What does this print?
    code: |
      try {
          int[] a = new int[2];
          a[5] = 1;
          System.out.println("A");
      } catch (ArrayIndexOutOfBoundsException e) {
          System.out.println("B");
      } finally {
          System.out.println("C");
      }
    answer: |
      B
      C
    explanation: The exception jumps straight to the matching catch, so "A" is skipped. finally always runs afterwards.
  - type: output
    question: What does this print?
    code: |
      try {
          System.out.println(Integer.parseInt("12a"));
      } catch (NumberFormatException e) {
          System.out.println("bad number");
      }
      System.out.println("done");
    answer: |
      bad number
      done
    explanation: parseInt throws NumberFormatException for "12a". After the catch block the program continues normally.
  - type: choice
    question: In a stack trace, which line usually points to YOUR bug first?
    options:
      - "The last line of the trace"
      - "The first 'at' line that belongs to your own code (your package / class)"
      - "Any line containing java.base"
      - "Stack traces never show your code"
    answer: 1
    explanation: The top of the trace is where the exception was thrown. Skip JDK frames (java.base/...) until you reach the first frame from your own classes - that is where to look.
  - type: choice
    question: Why must `catch (Exception e)` come AFTER `catch (NumberFormatException e)` in the same try?
    options:
      - "Alphabetical order is required"
      - "A catch for a parent type placed first would catch everything, making the specific catch unreachable - a compile error"
      - "It does not matter"
      - "Exception can only be caught in finally"
    answer: 1
    explanation: Catch blocks are checked top to bottom. List specific exception types before more general ones.
  - type: output
    question: What does this print?
    code: |
      static String check(String s) {
          try {
              return "length " + s.length();
          } catch (NullPointerException e) {
              return "null input";
          } finally {
              System.out.println("checked");
          }
      }
      // in main:
      System.out.println(check(null));
    answer: |
      checked
      null input
    explanation: finally runs after the return value of the catch block has been prepared but before the method actually returns, so "checked" is printed first.
  - type: choice
    question: You import 500 rows from a text file and a few rows contain bad numbers. You want to skip only those rows. Where should the try/catch go?
    options:
      - "Around the whole loop"
      - "Inside the loop, around the work for one row"
      - "Only in main, around the method call"
      - "In a finally block after the loop"
    answer: 1
    explanation: When an exception leaves the loop body it ends the whole loop. Catching it inside the loop lets the next row be processed.
exercise:
  prompt: >
    The program reads a quantity from stdin (the test input is `ten`). Instead of crashing, catch the
    `NumberFormatException` and print `Invalid quantity: ten`. For valid numbers it should keep printing
    `Quantity: <n>`.
  language: java
  input: "ten\n"
  starter: |
    import java.util.Scanner;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String text = in.nextLine().strip();
            int quantity = Integer.parseInt(text);
            System.out.println("Quantity: " + quantity);
        }
    }
  expectedOutput: "Invalid quantity: ten"
  hint: Wrap the parseInt line and the println in try { ... } and add catch (NumberFormatException e) { ... } that prints the message with the original text.
  solution: |
    import java.util.Scanner;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String text = in.nextLine().strip();
            try {
                int quantity = Integer.parseInt(text);
                System.out.println("Quantity: " + quantity);
            } catch (NumberFormatException e) {
                System.out.println("Invalid quantity: " + text);
            }
        }
    }
---

## Why it matters

Real programs meet a messy world: users type "ten" instead of 10, files are missing, networks drop, a database is
down, a list is empty when you expected an item. Without a plan, one bad input crashes the whole program - and
for a server, that can mean every user sees an error page. **Exceptions** are Java's way of reporting "something
went wrong here" and letting the right part of the program decide what to do. Reading stack traces quickly is
also one of the most valuable debugging skills you can have; employers explicitly look for it.

## The simple explanation

An **exception** is an object that describes an unusual event, created and **thrown** at the point where the
problem happens. When an exception is thrown, Java immediately stops the current code and looks for a matching
**catch** block - first in the current method, then in the method that called it, and so on up the *call stack*.
If nothing catches it, the program terminates and prints a **stack trace**.

```java norun
try {
    // code that might fail
} catch (NumberFormatException e) {
    // runs only if that exception type (or a subclass) was thrown in the try block
} catch (ArithmeticException | NullPointerException e) {
    // multi-catch (Java 7+): one block for several unrelated types
} finally {
    // ALWAYS runs - after try, or after a catch - used for clean-up
}
```

* Only code inside `try` is protected. As soon as an exception is thrown, the rest of the `try` block is skipped.
* Catch blocks are checked **top to bottom**; the first matching type wins. Put specific types before general ones.
* After a catch block finishes, execution continues **after** the whole try statement.
* `finally` runs whether the try succeeded, an exception was caught, or even if the try/catch executes `return`.

Useful methods on an exception: `e.getMessage()` (the description), `e.getClass().getSimpleName()` and
`e.printStackTrace()` (prints the full trace to standard error).

**Common runtime exceptions you will meet:**

| Exception | Typical cause |
|---|---|
| `NullPointerException` | calling a method or field on `null` |
| `ArrayIndexOutOfBoundsException` | index `< 0` or `>= length` |
| `StringIndexOutOfBoundsException` | bad index in `charAt` / `substring` |
| `ArithmeticException` | integer division by zero (`5 / 0`) |
| `NumberFormatException` | `Integer.parseInt("abc")` |
| `ClassCastException` | invalid downcast |
| `IllegalArgumentException` | a method rejects an argument (you throw these yourself) |
| `InputMismatchException` | `Scanner.nextInt()` sees text |

Many of these are **bugs** that you should *prevent* (check for `null`, check bounds) rather than catch. Catch the
ones caused by the outside world - bad user input, files, networks.

**Reading a stack trace:**

```text
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at Main.average(Main.java:4)
	at Main.main(Main.java:9)
```

Line 1: the exception type and message. Then the call stack, **most recent call first**: the exception happened in
`average` at line 4 of `Main.java`, which was called by `main` at line 9. Start at the top, skip JDK frames
(`java.base/...`), and go to the first line of your own code.

## Real-world analogy

A restaurant kitchen. A cook (a method) discovers the fish is spoiled - he cannot continue the order. He does not
silently serve something random; he raises his hand and shouts the problem (throws an exception). If the head chef
nearby knows what to do ("use chicken instead") she handles it (catch). If not, the problem goes up to the manager,
and if nobody handles it, the order fails and the customer is told (the program stops with a stack trace).
Whatever happens, the cook cleans his station at the end of the shift - that is `finally`.

## Visual explanation

```text
 main() calls loadOrder() calls parseQuantity()   <- call stack grows downward

   main ------------------------------+  try { loadOrder(); } catch (NumberFormatException e) { ... }
     loadOrder ----------------+      |                       ^
       parseQuantity           |      |                       |  3. caught here, program continues
         Integer.parseInt("x") |      |                       |
           THROWS NumberFormatException --> 1. not caught in parseQuantity
                                       --> 2. not caught in loadOrder (propagates up)
```

## Code example

```java
public class Main {

    static int parseQuantity(String text) {
        return Integer.parseInt(text.strip());      // may throw NumberFormatException
    }

    static int pricePerItem(int total, int quantity) {
        return total / quantity;                     // may throw ArithmeticException
    }

    static void processOrder(String quantityText, int total) {
        System.out.println("Processing '" + quantityText + "'");
        try {
            int qty = parseQuantity(quantityText);
            int each = pricePerItem(total, qty);
            System.out.println("  " + qty + " items at " + each + " tk each");
        } catch (NumberFormatException e) {
            System.out.println("  Not a number: " + e.getMessage());
        } catch (ArithmeticException e) {
            System.out.println("  Quantity cannot be zero");
        } finally {
            System.out.println("  (order log closed)");
        }
    }

    public static void main(String[] args) {
        processOrder("4", 1000);
        processOrder("four", 1000);
        processOrder("0", 1000);

        String[] names = {"Ana", null};
        for (String n : names) {
            if (n == null) {                         // prevent, don't catch, a NullPointerException
                System.out.println("Skipping missing name");
                continue;
            }
            System.out.println("Name length: " + n.length());
        }
        System.out.println("Program finished normally");
    }
}
```

## Step-by-step walkthrough

1. `processOrder("4", 1000)` - parsing succeeds, `1000 / 4 = 250`, no exception. The catch blocks are skipped, and
   `finally` still prints the log line.
2. `processOrder("four", 1000)` - `Integer.parseInt` throws `NumberFormatException` *inside* `parseQuantity`. That
   method has no try, so the exception **propagates** to `processOrder`, where the first catch matches. Its message
   is `For input string: "four"`. The line that would print the price is never reached. `finally` runs.
3. `processOrder("0", 1000)` - parsing works, but `1000 / 0` throws `ArithmeticException: / by zero`. The second
   catch handles it, then `finally` runs.
4. In the loop, we *prevent* a `NullPointerException` with a simple check instead of catching it. Catching NPEs
   usually hides a bug.
5. Because every exception was handled, the program reaches `Program finished normally`.

## Another worked example

A teacher imports marks as lines like `Rina:82`. Some lines are broken. One bad line must not stop the import, and at
the end the teacher wants a summary.

```java
public class Main {

    static int readMark(String line) {
        String[] parts = line.split(":");
        int mark = Integer.parseInt(parts[1].strip());
        if (mark < 0 || mark > 100) {
            throw new IllegalArgumentException("out of range: " + mark);
        }
        return mark;
    }

    public static void main(String[] args) {
        String[] lines = {"Rina:82", "Karim:abc", "Sumi", "Nadia:140", "Tariq:67"};
        int total = 0;
        int ok = 0;
        for (String line : lines) {
            try {                                       // one try per line
                total += readMark(line);
                ok++;
            } catch (NumberFormatException e) {         // child type first
                System.out.println(line + " -> not a number");
            } catch (ArrayIndexOutOfBoundsException e) {
                System.out.println(line + " -> mark is missing");
            } catch (IllegalArgumentException e) {
                System.out.println(line + " -> " + e.getMessage());
            }
        }
        System.out.println("imported " + ok + " of " + lines.length + ", average " + (total / ok));
    }
}
```

What is new here:

* The `try` is **inside** the loop, so after a bad line the loop simply continues with the next one.
* `NumberFormatException` is a subclass of `IllegalArgumentException`, so it must be caught first.
* `total += readMark(line)` changes nothing if `readMark` throws, and `ok++` is skipped too.
* The program prints `Karim:abc -> not a number`, `Sumi -> mark is missing`, `Nadia:140 -> out of range: 140` and
  `imported 2 of 5, average 74`.

## Common mistakes

* **Swallowing exceptions.** `catch (Exception e) { }` hides problems forever. At minimum log or print what
  happened - or do not catch it at all.
* **Catching `Exception` (or `Throwable`) everywhere.** You also catch bugs you did not expect. Catch the specific
  types you know how to handle.
* **Using exceptions for normal control flow.** Do not loop over an array until `ArrayIndexOutOfBoundsException`;
  use `length`.
* **Wrong catch order.** `catch (Exception e)` before `catch (NumberFormatException e)` is a compile error
  ("exception has already been caught").
* **Reading only the last line of a stack trace.** The top line (type + message) and the first frame of *your*
  code are where the answer usually is. Also look for `Caused by:` sections.
* **Floating-point division by zero.** `5.0 / 0` does not throw; it gives `Infinity`. Only integer division throws.

## Try it yourself

Three short drills. Write each one in the Playground, run it, then compare with the expected result.

1. **Catch one.** Divide `10 / 0` inside `try`, catch `ArithmeticException` and print `e.getMessage()`.
   *Expected:* `/ by zero`.
2. **Order of lines.** Print `try` inside a try block, then access index 3 of a two-element array, print `catch` in the
   handler and `finally` in `finally`. *Expected:* `try`, `catch`, `finally` on three lines.
3. **Sum the good ones.** Loop over `{"5", "x", "7"}`, parse each inside its own try and add up the valid numbers.
   *Expected:* `12`.

When a drill surprises you, call `e.printStackTrace()` and read the trace from the top.

## Mini assignment

Write a "safe calculator" that reads lines like `12 / 4`, `7 * x` or `5 / 0` from a String array (simulating
input). For each line, split it into three parts, parse both numbers, apply the operator and print the result.
Handle at least: a non-numeric operand (`NumberFormatException`), division by zero (`ArithmeticException`), an
unknown operator (throw and catch your own `IllegalArgumentException`), and a line with missing parts
(`ArrayIndexOutOfBoundsException` - or better, prevent it by checking the array length). Every line must produce
one clear output line, and the program must never crash.

## Summary

* An exception is an object thrown when something goes wrong; it travels up the call stack until caught.
* `try` protects code, `catch` handles specific types (most specific first, `|` for multi-catch), `finally` always
  runs.
* Read stack traces from the top: type, message, then the first frame in your own code.
* Prevent bug-type exceptions (null, bounds) with checks; catch exceptions caused by the outside world.
* Never swallow an exception silently.
* Next: checked vs unchecked exceptions, `throws`, custom exceptions and try-with-resources.
