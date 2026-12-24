---
id: java-encapsulation
title: Encapsulation - Protecting an Object's State
module: java-encapsulation
order: 1
difficulty: beginner
minutes: 30
language: java
prerequisites: [java-constructors]
objectives:
  - Explain encapsulation and the four access modifiers (private, default, protected, public).
  - Hide fields with private and expose safe operations instead of raw setters.
  - Write getters and validating setters, and keep class invariants true at all times.
  - Recognise when an object should be immutable.
challenges: [java-encapsulation-ch-bank-account-withdraw]
quiz:
  - type: choice
    question: Which access modifier makes a field visible ONLY inside its own class?
    options: ["public", "protected", "private", "no modifier (package-private)"]
    answer: 2
    explanation: private members are accessible only inside the class that declares them.
  - type: choice
    question: What is an "invariant" of a class?
    options:
      - "A variable that never changes its name"
      - "A rule about the object's state that must always be true, e.g. balance is never negative"
      - "A method that has no parameters"
      - "A constant declared with static final"
    answer: 1
    explanation: Encapsulation exists to protect invariants. Every public method must leave the object in a state where the rules still hold.
  - type: output
    question: What does this print?
    code: |
      class Thermostat {
          private int target = 22;
          void setTarget(int t) {
              if (t >= 16 && t <= 30) target = t;
          }
          int getTarget() { return target; }
      }
      // in main:
      Thermostat th = new Thermostat();
      th.setTarget(45);
      th.setTarget(25);
      th.setTarget(10);
      System.out.println(th.getTarget());
    answer: "25"
    explanation: Only 25 passes the validation in the setter. 45 and 10 are ignored, so the target stays 25.
  - type: choice
    question: Why is `account.deposit(500)` usually a better design than `account.setBalance(account.getBalance() + 500)`?
    options:
      - "It is shorter to type, nothing more"
      - "The class keeps control of the rule (amount must be positive, a transaction can be logged) instead of every caller re-implementing it"
      - "Setters are not allowed in Java"
      - "getBalance() is slow"
    answer: 1
    explanation: Expose meaningful operations, not raw data access. The rules then live in exactly one place.
  - type: output
    question: What does this print?
    code: |
      class Scores {
          private final int[] marks = {50, 60};
          int[] getMarks() { return marks; }
          int first() { return marks[0]; }
      }
      // in main:
      Scores s = new Scores();
      s.getMarks()[0] = 99;
      System.out.println(s.first());
    answer: "99"
    explanation: private protects the field name, and final stops it pointing to another array, but the getter hands out the array itself, so outside code can change its contents. Return marks.clone() to prevent this.
  - type: choice
    question: A `Meeting` class has `start` and `end` hours, and `end` must always be after `start`. Which design protects this rule best?
    options:
      - "Public fields, with a comment describing the rule"
      - "Separate setStart and setEnd methods without any checks"
      - "Private fields, a constructor that validates both, and a reschedule(start, end) method that validates both together"
      - "Private fields with getters only, and no validation in the constructor"
    answer: 2
    explanation: The rule involves two values, so they should be changed together by one method that checks them. The constructor must check it too, otherwise an invalid meeting can still be created.
exercise:
  prompt: >
    The `Temperature` class must never hold a value below absolute zero (-273.15). Make the field private and
    make `setCelsius` ignore invalid values. The program should then print `20.0`. Right now the invalid value
    gets stored.
  language: java
  starter: |
    class Temperature {
        double celsius = 20.0;

        void setCelsius(double value) {
            celsius = value;
        }

        double getCelsius() {
            return celsius;
        }
    }

    public class Main {
        public static void main(String[] args) {
            Temperature t = new Temperature();
            t.setCelsius(-300);
            System.out.println(t.getCelsius());
        }
    }
  expectedOutput: "20.0"
  hint: Add private before the field, and in setCelsius only assign when value >= -273.15.
  solution: |
    class Temperature {
        private double celsius = 20.0;

        void setCelsius(double value) {
            if (value >= -273.15) {
                celsius = value;
            }
        }

        double getCelsius() {
            return celsius;
        }
    }

    public class Main {
        public static void main(String[] args) {
            Temperature t = new Temperature();
            t.setCelsius(-300);
            System.out.println(t.getCelsius());
        }
    }
---

## Why it matters

Constructors make an object valid at birth. But if its fields are public, any line of code anywhere can break it a
second later: `account.balance = -1_000_000;`. In a project with 200 classes and five developers, you can no longer
know who changes what. **Encapsulation** means an object keeps its data private and only allows changes through
methods that enforce the rules. It is the first of the "four pillars of OOP" (with inheritance, polymorphism and
abstraction), a guaranteed interview topic, and the reason Spring entities, DTOs and domain classes look the way
they do.

## The simple explanation

Encapsulation = **hide the data, expose safe operations**.

1. Make fields `private` - only code inside the class can touch them.
2. Provide public methods that represent what the object can *do* (`deposit`, `withdraw`, `rename`), each one
   checking the rules.
3. Where outside code needs to read a value, add a **getter** (`getBalance()`). Add a **setter** only when changing
   that value directly really makes sense - and validate inside it.

Java has four access levels:

| Modifier | Same class | Same package | Subclass | Everywhere |
|---|---|---|---|---|
| `private` | yes | no | no | no |
| *(none)* package-private | yes | yes | no | no |
| `protected` | yes | yes | yes | no |
| `public` | yes | yes | yes | yes |

Rule of thumb: start with `private` for fields and make methods only as visible as necessary.

An **invariant** is a rule that must always be true for an object - "balance is never negative", "an email
contains `@`", "end date is not before start date". The constructor establishes the invariants; every public
method must preserve them. If the fields are private, you only have to check *this one class* to know the rule
holds everywhere.

**Getter/setter naming**: `getX()` / `setX(value)`, and `isX()` for booleans (`isActive()`). Frameworks such as
Jackson and Hibernate rely on these conventions.

**Immutability** is encapsulation taken to the end: `private final` fields, no setters, all values given in the
constructor. Immutable objects (like `String`, `LocalDate` or records) can never be broken after construction and
are safe to share. "Changing" one means creating a new object.

## Real-world analogy

An ATM is perfect encapsulation. The cash and your balance are locked inside (private fields). You cannot open the
machine and grab notes; you can only use the buttons it offers (public methods): *check balance*, *withdraw*,
*deposit*. Each button checks the rules - correct PIN, enough money, under the daily limit - before anything
changes. The bank can completely replace the machinery inside without changing the buttons, and customers notice
nothing. That last point is the hidden superpower: callers depend on the methods, not on the internal fields.

## Visual explanation

```text
             outside code
                  |
     deposit(500) | withdraw(200) | getBalance()        public "buttons"
  +---------------v---------------v--------------v--+
  | BankAccount                                     |
  |   checks: amount > 0? enough money? not frozen? |
  |  +-------------------------------------------+  |
  |  | private String owner                      |  |   locked inside
  |  | private double balance   (never < 0)      |  |
  |  +-------------------------------------------+  |
  +-------------------------------------------------+
   account.balance = -5;   --> compile error: balance has private access
```

## Code example

```java
class BankAccount {
    private final String accountNumber;
    private String owner;
    private double balance;
    private int transactionCount;

    BankAccount(String accountNumber, String owner) {
        this.accountNumber = accountNumber;
        setOwner(owner);              // reuse the validation
    }

    public String getAccountNumber() { return accountNumber; }
    public String getOwner() { return owner; }
    public double getBalance() { return balance; }
    public int getTransactionCount() { return transactionCount; }

    public void setOwner(String owner) {
        if (owner == null || owner.isBlank()) {
            throw new IllegalArgumentException("owner must not be blank");
        }
        this.owner = owner.strip();
    }

    public void deposit(double amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("deposit must be positive");
        }
        balance += amount;
        transactionCount++;
    }

    public boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance) {
            return false;             // refuse - the invariant balance >= 0 is protected
        }
        balance -= amount;
        transactionCount++;
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount("AC-1001", "  Rina Akter ");
        acc.deposit(3000);
        System.out.println("Withdraw 1000: " + acc.withdraw(1000));
        System.out.println("Withdraw 5000: " + acc.withdraw(5000));
        System.out.println(acc.getOwner() + " (" + acc.getAccountNumber() + ") balance "
                + acc.getBalance() + " after " + acc.getTransactionCount() + " transactions");

        try {
            acc.deposit(-50);
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        }
        // acc.balance = 1_000_000;   // does not compile: balance has private access
    }
}
```

## Step-by-step walkthrough

1. All four fields are `private`. `accountNumber` is also `final` - it can never change after construction, so it
   has a getter but no setter.
2. The constructor calls `setOwner`, so the "owner must not be blank" rule exists in exactly one place. It also
   strips the spaces: the owner becomes `Rina Akter`.
3. There is **no `setBalance`**. The only ways to change the balance are `deposit` and `withdraw`, which validate the
   amount and count the transaction. A raw setter would let callers skip both.
4. `withdraw(1000)` succeeds (balance 2000); `withdraw(5000)` returns `false` and changes nothing.
5. The getters let `main` read the state for display: `balance 2000.0 after 2 transactions`.
6. `deposit(-50)` throws `IllegalArgumentException`; the balance is untouched. The commented line shows what the
   compiler stops: direct field access from outside.

## Another worked example

A shop keeps gift card values in an object. Money bugs are expensive, so this class is **immutable**: nothing can
change a card value after it is created, and "spending" returns a new object.

```java
final class Money {
    private final long poisha;                        // store money as whole poisha, not double

    Money(long poisha) {
        if (poisha < 0) {
            throw new IllegalArgumentException("money cannot be negative");
        }
        this.poisha = poisha;
    }

    Money minus(Money other) {
        return new Money(poisha - other.poisha);      // the constructor re-checks the rule
    }

    String text() {
        return String.format("%d.%02d taka", poisha / 100, poisha % 100);
    }
}

public class Main {
    public static void main(String[] args) {
        Money card = new Money(50000);
        Money afterLunch = card.minus(new Money(12550));
        System.out.println("Original: " + card.text());
        System.out.println("Left: " + afterLunch.text());
        try {
            afterLunch.minus(new Money(100000));
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }
}
```

What is new here:

* There is no setter and no method that changes `poisha`. `minus` builds and returns a **new** `Money`.
* Because every new value goes through the constructor, the "never negative" rule is written only once.
* The internal representation (poisha as `long`) is hidden. Callers only see `text()`, so it can change later.
* The program prints `Original: 500.00 taka`, `Left: 374.50 taka` and `Refused: money cannot be negative`.

## Common mistakes

* **Private fields with public setters for everything.** That is just public fields with extra typing. Ask "what
  operations does this object support?" instead of generating a setter per field.
* **Setters without validation.** If `setAge(-5)` is accepted, the field might as well be public.
* **Returning internal mutable objects.** A getter that returns the internal `int[]` or `List` lets callers
  modify it behind your back. Return a copy or an unmodifiable view (`List.copyOf(items)`).
* **Bypassing your own validation in the constructor.** Assigning fields directly in the constructor but
  validating in setters means invalid objects can still be built. Validate in both, or call the setter.
* **Making everything public "for testing".** Test through the public behaviour instead.
* **Mutable objects where immutable would do.** Values like a money amount or a date range are safer as immutable
  classes or records.

## Try it yourself

Three short drills. Write each one in the Playground, run it, then compare with the expected result.

1. **Private counter.** Write a `Counter` with a `private int count`, a method `increment()` and a getter. Call
   `increment()` three times and print the count. *Expected:* `3`.
2. **Validating setter.** Write a `Player` whose private `health` starts at 100 and whose `setHealth` accepts only 0 to
   100. Call `setHealth(150)`, then `setHealth(40)`, and print the health. *Expected:* `40`.
3. **Safe copy.** Write a class with a private `int[] scores = {1, 2, 3}` and a getter that returns a copy. Change
   element 0 of the returned array, then print element 0 of a freshly returned one. *Expected:* `1`.

For each drill, try to access the field directly from `main` and read what the compiler says.

## Mini assignment

Write an encapsulated `Student` class with `private` fields `id` (final), `name` and an `int[] marks` of size 3.
Provide `setMark(int subject, int mark)` that accepts only subjects 0-2 and marks 0-100 (throw
`IllegalArgumentException` otherwise), `getAverage()`, and `getMarks()` that returns a **copy** of the array.
In `main`, prove the copy works: change the returned array and show that the student's average did not change.

## Summary

* Encapsulation: keep fields `private`, expose operations that enforce the rules.
* Access levels: `private` < package-private < `protected` < `public` - choose the smallest that works.
* Invariants are rules that must always hold; constructors establish them, public methods preserve them.
* Prefer meaningful operations (`deposit`) over raw setters (`setBalance`); validate every change.
* Immutable objects (`private final` fields, no setters) cannot be broken after construction.
* Next: inheritance - building new classes on top of existing ones.
