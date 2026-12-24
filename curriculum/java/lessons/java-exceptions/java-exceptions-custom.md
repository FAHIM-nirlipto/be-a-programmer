---
id: java-exceptions-custom
title: Checked vs Unchecked, Custom Exceptions and try-with-resources
module: java-exceptions
order: 2
difficulty: intermediate
minutes: 40
language: java
prerequisites: [java-exceptions]
objectives:
  - Explain the exception hierarchy - Throwable, Error, Exception, RuntimeException.
  - Distinguish checked from unchecked exceptions and use throw and throws correctly.
  - Create custom exception classes that carry useful information, and wrap causes.
  - Close resources safely with try-with-resources and AutoCloseable.
challenges: [java-exceptions-ch-custom-exception]
quiz:
  - type: choice
    question: Which of these is a CHECKED exception (the compiler forces you to handle or declare it)?
    options: ["NullPointerException", "IllegalArgumentException", "IOException", "ArithmeticException"]
    answer: 2
    explanation: IOException extends Exception but not RuntimeException, so it is checked. The other three extend RuntimeException and are unchecked.
  - type: choice
    question: What is the difference between `throw` and `throws`?
    options:
      - "They are synonyms"
      - "throw actually throws an exception object; throws in a method signature declares which checked exceptions may leave the method"
      - "throws is used inside catch blocks only"
      - "throw is for checked exceptions, throws for unchecked"
    answer: 1
    explanation: "throw new X(...) is a statement. throws X is part of the method declaration and warns callers."
  - type: output
    question: In what order are the lines printed?
    code: |
      class Res implements AutoCloseable {
          String n;
          Res(String n) { this.n = n; System.out.println("open " + n); }
          public void close() { System.out.println("close " + n); }
      }
      // in main:
      try (Res a = new Res("A"); Res b = new Res("B")) {
          System.out.println("work");
      }
    answer: |
      open A
      open B
      work
      close B
      close A
    explanation: Resources are opened in order and closed automatically in REVERSE order when the try block ends.
  - type: choice
    question: When should a custom exception extend RuntimeException rather than Exception?
    options:
      - "Never; custom exceptions must be checked"
      - "When callers usually cannot do anything meaningful to recover, or it signals a programming/business-rule error that should bubble up"
      - "Only when the exception has no message"
      - "When it is thrown from a constructor"
    answer: 1
    explanation: Modern Java code (and Spring) mostly uses unchecked exceptions; use checked ones when the caller is realistically expected to recover, such as a missing file the user can choose again.
  - type: output
    question: What does this print?
    code: |
      class AppException extends RuntimeException {
          AppException(String message, Throwable cause) { super(message, cause); }
      }
      // in main:
      try {
          try {
              Integer.parseInt("x");
          } catch (NumberFormatException e) {
              throw new AppException("bad config", e);
          }
      } catch (AppException e) {
          System.out.println(e.getMessage());
          System.out.println(e.getCause().getClass().getSimpleName());
      }
    answer: |
      bad config
      NumberFormatException
    explanation: The new exception has its own message and keeps the original exception as its cause, which getCause() returns.
  - type: choice
    question: A method throws a checked exception that you declared as `class PaymentFailedException extends Exception`. What must a caller do?
    options:
      - "Nothing, custom exceptions are always unchecked"
      - "Catch it, or declare it with throws"
      - "Add a finally block"
      - "Use try-with-resources"
    answer: 1
    explanation: Whether an exception is checked depends on its parent class. Extending Exception but not RuntimeException makes it checked, so the compiler enforces handling or declaring.
exercise:
  prompt: >
    Create a custom unchecked exception `InvalidAgeException` (extending `RuntimeException`, with a constructor that
    takes a message). `register` must throw it for ages below 0 or above 150. The program should print
    `Registered 30` and then `Error: age must be 0-150, got 200`.
  language: java
  starter: |
    public class Main {

        static void register(int age) {
            // TODO: throw InvalidAgeException for invalid ages
            System.out.println("Registered " + age);
        }

        public static void main(String[] args) {
            int[] ages = {30, 200};
            for (int age : ages) {
                try {
                    register(age);
                } catch (RuntimeException e) {
                    System.out.println("Error: " + e.getMessage());
                }
            }
        }
    }
  expectedOutput: |
    Registered 30
    Error: age must be 0-150, got 200
  hint: 'Declare class InvalidAgeException extends RuntimeException { InvalidAgeException(String msg) { super(msg); } } above Main, then in register: if (age < 0 || age > 150) throw new InvalidAgeException("age must be 0-150, got " + age);'
  solution: |
    class InvalidAgeException extends RuntimeException {
        InvalidAgeException(String message) {
            super(message);
        }
    }

    public class Main {

        static void register(int age) {
            if (age < 0 || age > 150) {
                throw new InvalidAgeException("age must be 0-150, got " + age);
            }
            System.out.println("Registered " + age);
        }

        public static void main(String[] args) {
            int[] ages = {30, 200};
            for (int age : ages) {
                try {
                    register(age);
                } catch (RuntimeException e) {
                    System.out.println("Error: " + e.getMessage());
                }
            }
        }
    }
---

## Why it matters

Catching exceptions is half the story. Professional code also *throws* the right exceptions, with names and
messages that explain the problem in the language of the business: `InsufficientFundsException: balance 500,
requested 800` tells the reader far more than `IllegalStateException`. Spring Boot's error handling is built on
custom exception types mapped to HTTP status codes. And every program that opens a file, a database connection or a
network socket must close it even when something fails - forgetting that leaks resources until the server falls
over. This lesson covers the tools for all of it.

## The simple explanation

### The hierarchy

```text
                     Throwable
                    /         \
               Error           Exception
    (JVM problems: OutOfMemoryError,   \
     StackOverflowError - don't catch)  \--------------------------+
                                     RuntimeException           IOException, SQLException,
                                     (UNCHECKED)                InterruptedException ...
                              NullPointerException,             (CHECKED)
                              IllegalArgumentException,
                              IllegalStateException,
                              ArithmeticException ...
```

* **Checked exceptions** - subclasses of `Exception` that are *not* `RuntimeException`. The compiler insists that
  you either catch them or declare them with `throws`. They model expected problems from the outside world
  (`IOException` when a file is missing).
* **Unchecked exceptions** - `RuntimeException` and its subclasses (and `Error`). The compiler does not force you
  to handle them. They usually mean a programming error or a broken rule.
* **`Error`** - serious JVM problems. Do not catch them in normal code.

### `throw` and `throws`

```java norun
static String readConfig(String path) throws IOException {     // declares: may throw IOException
    if (path.isBlank()) {
        throw new IllegalArgumentException("path is blank");    // throw: actually throws
    }
    return Files.readString(Path.of(path));                     // may throw IOException
}
```

A caller of `readConfig` must handle `IOException` (try/catch) or declare `throws IOException` itself.

### Custom exceptions

Extend `RuntimeException` (unchecked) or `Exception` (checked), pass a message to `super(...)`, and add fields for
any useful data. Wrap low-level exceptions to keep the original **cause**:

```java norun
catch (SQLException e) {
    throw new OrderStorageException("could not save order " + id, e);   // e becomes the "Caused by:"
}
```

### try-with-resources (Java 7+)

Any object implementing **`AutoCloseable`** (files, streams, database connections, `Scanner`) can be declared in
parentheses after `try`. Java calls `close()` automatically when the block ends - normally *or* by exception - in
reverse order of opening. It replaces long, error-prone `finally { if (x != null) x.close(); }` code.

## Real-world analogy

Checked exceptions are like the safety warnings on a gas cylinder: the law (the compiler) insists every installer
reads them and has a plan. Unchecked exceptions are like a cook cutting his finger - nobody writes a contract about
it in advance, but when it happens it must be reported. A custom exception is a precise incident report form: "Fridge
3 temperature 12°C, limit 5°C" instead of "something bad happened". Try-with-resources is the rule "whoever opens a
tap closes it, even if the phone rings" - automatic, every time.

## Visual explanation

```text
 try (Connection c = open(); Statement s = c.create()) {     open c, then s
     ... work ... (may throw)                                 |
 }                                                            v
 -> s.close()   then   c.close()      ALWAYS, reverse order
 -> then the exception (if any) continues to the catch / caller
```

## Code example

```java
class InsufficientFundsException extends RuntimeException {
    private final double balance;
    private final double requested;

    InsufficientFundsException(double balance, double requested) {
        super("balance " + balance + ", requested " + requested);
        this.balance = balance;
        this.requested = requested;
    }

    double shortfall() { return requested - balance; }
}

class AuditLog implements AutoCloseable {
    private final String name;

    AuditLog(String name) {
        this.name = name;
        System.out.println("[" + name + "] opened");
    }

    void write(String line) { System.out.println("[" + name + "] " + line); }

    @Override
    public void close() { System.out.println("[" + name + "] closed"); }
}

class Account {
    private double balance;

    Account(double balance) { this.balance = balance; }

    void withdraw(double amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("amount must be positive: " + amount);
        }
        if (amount > balance) {
            throw new InsufficientFundsException(balance, amount);
        }
        balance -= amount;
    }

    double getBalance() { return balance; }
}

public class Main {

    static void checkedDemo(boolean fail) throws Exception {   // checked: caller must handle
        if (fail) {
            throw new Exception("checked problem");
        }
    }

    public static void main(String[] args) {
        Account acc = new Account(500);
        double[] requests = {200, 800, -5};

        for (double r : requests) {
            try (AuditLog log = new AuditLog("tx-" + (int) r)) {
                acc.withdraw(r);
                log.write("withdrew " + r + ", balance " + acc.getBalance());
            } catch (InsufficientFundsException e) {
                System.out.println("Declined (" + e.getMessage() + "), short by " + e.shortfall());
            } catch (IllegalArgumentException e) {
                System.out.println("Invalid request: " + e.getMessage());
            }
        }

        try {
            checkedDemo(true);
        } catch (Exception e) {
            RuntimeException wrapped = new RuntimeException("demo failed", e);
            System.out.println(wrapped.getMessage() + " <- caused by: " + wrapped.getCause().getMessage());
        }
    }
}
```

## Step-by-step walkthrough

1. `InsufficientFundsException` extends `RuntimeException`, builds a clear message with `super(...)` and keeps the
   numbers as fields, so a handler can compute `shortfall()` instead of parsing text.
2. `Account.withdraw` **throws** two different exceptions for two different broken rules.
3. In the loop, `AuditLog` is declared in the try-with-resources header. For the 200 request: opened, withdrawal
   logged, then **closed automatically**.
4. For 800: `withdraw` throws, the log is **closed first**, and only then does the matching catch run - you see
   `[tx-800] closed` before `Declined (balance 300.0, requested 800.0), short by 500.0`.
5. For -5: the same pattern with `IllegalArgumentException`.
6. `checkedDemo` declares `throws Exception`, so the compiler forces `main` to catch it. We wrap it in a
   `RuntimeException` with the original as the **cause**, which is how layers translate low-level errors without
   losing information.

## Another worked example

An app reads its server port from a setting. A wrong setting is something the caller can recover from (use a default),
so this time the custom exception is **checked**.

```java
class ConfigException extends Exception {             // checked: callers must deal with it
    ConfigException(String message, Throwable cause) {
        super(message, cause);
    }
}

public class Main {

    static int readPort(String value) throws ConfigException {
        try {
            int port = Integer.parseInt(value);
            if (port < 1 || port > 65535) {
                throw new ConfigException("port out of range: " + port, null);
            }
            return port;
        } catch (NumberFormatException e) {
            throw new ConfigException("port is not a number: " + value, e);    // wrap the cause
        }
    }

    public static void main(String[] args) {
        String[] settings = {"8080", "eighty", "70000"};
        for (String setting : settings) {
            int port;
            try {
                port = readPort(setting);
            } catch (ConfigException e) {
                System.out.println("warning: " + e.getMessage() + " (cause: "
                        + (e.getCause() == null ? "none" : e.getCause().getClass().getSimpleName()) + ")");
                port = 3000;                          // recover with a default
            }
            System.out.println("using port " + port);
        }
    }
}
```

What is new here:

* `ConfigException` extends `Exception`, so `readPort` must say `throws ConfigException` and `main` must catch it.
* The low-level `NumberFormatException` is translated into one meaningful type, and kept as the cause.
* The handler **recovers** by choosing a default. That is the situation where a checked exception earns its place.
* The output is `using port 8080`; then `warning: port is not a number: eighty (cause: NumberFormatException)` and
  `using port 3000`; then `warning: port out of range: 70000 (cause: none)` and `using port 3000`.

## Common mistakes

* **`catch (Exception e) {}` to silence the compiler** about a checked exception. Handle it or declare `throws`.
* **Losing the cause.** `throw new MyException(e.getMessage())` throws away the original stack trace; pass `e` as
  the cause.
* **Vague custom exceptions.** `MyException("error")` helps nobody. Include the values involved.
* **Checked exceptions for programming errors.** Invalid arguments and broken invariants are unchecked
  (`IllegalArgumentException`, `IllegalStateException`).
* **Closing resources by hand in `finally`.** Easy to get wrong when `close()` itself throws. Use try-with-resources.
* **Catching `Throwable` or `Error`.** You cannot fix an `OutOfMemoryError` in a catch block.
* **Throwing from `finally`.** It replaces the original exception, which is then lost.

## Try it yourself

Three short drills. Write each one in the Playground, run it, then compare with the expected result.

1. **Your own type.** Create `class EmptyCartException extends RuntimeException` with a message constructor, throw it
   with `"cart is empty"` and catch it. *Expected:* `cart is empty`.
2. **Declare it.** Write `static void save(String name) throws Exception` that throws `new Exception("no name")` for a
   blank name. Call it with `""` and catch it. *Expected:* `no name`.
3. **Auto close.** Write a class implementing `AutoCloseable` that prints `closed` in `close()`. Use it in
   try-with-resources, printing `working` inside. *Expected:* `working` then `closed`.

Remove the `catch` from drill 2 and read the compiler message about the unreported exception.

## Mini assignment

Build a mini "library loan" module: custom unchecked exceptions `BookNotFoundException` (holds the requested
title) and `LoanLimitExceededException` (holds the member name and the limit). A `Library` class with
`borrow(String member, String title)` throws them. Wrap every borrow call in a try-with-resources that uses your own
`LoanReceipt implements AutoCloseable` (printing "receipt printed" in `close()`). Run five borrow attempts that
exercise every path and check that receipts are always printed, even for failures.

## Summary

* `Throwable` → `Error` (don't catch) and `Exception`; `RuntimeException` and its subclasses are **unchecked**,
  other `Exception`s are **checked**.
* Checked exceptions must be caught or declared with `throws`; `throw` creates and throws an exception object.
* Custom exceptions carry domain-specific names, clear messages, useful fields and the original cause.
* try-with-resources closes every `AutoCloseable` automatically, in reverse order, even on failure.
* Never swallow exceptions, never lose the cause.
* You have finished the OOP stage! Next stage: the Collections Framework and other advanced Java tools.
