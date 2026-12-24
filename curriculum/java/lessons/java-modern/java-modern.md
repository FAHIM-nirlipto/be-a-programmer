---
id: java-modern
title: Records, Sealed Types and Pattern Matching
module: java-modern
order: 1
difficulty: advanced
minutes: 55
language: java
prerequisites: [java-gc]
objectives:
  - Protect the data in a record with a compact constructor and a defensive copy.
  - Describe a closed set of alternatives with a sealed interface and records.
  - Branch with a pattern-matching switch, record patterns and guards, and let the compiler find missing cases.
  - Decide when these tools fit and when an ordinary class or an overridden method is the better choice.
challenges: [java-modern-ch-wallet-statement, java-modern-ch-predict-patterns]
quiz:
  - type: choice
    question: A switch expression handles every type of a sealed interface and has no default. A colleague adds a new record to the sealed interface. What happens?
    options:
      - "The switch returns null for the new type"
      - "The compiler reports that the switch does not cover all possible values, so the place cannot be forgotten"
      - "The new record is treated like the first case"
      - "Nothing until a customer uses the new type"
    answer: 1
    explanation: A switch expression must be exhaustive. Without default the compiler compares the cases with the permitted types, so adding a type turns every unfinished switch into a compile error.
  - type: output
    question: What does this print?
    code: |
      record Money(int taka) {
          Money {
              if (taka < 0) throw new IllegalArgumentException("negative");
          }
          Money plus(Money other) { return new Money(taka + other.taka); }
      }
      Money a = new Money(100);
      a.plus(new Money(50));
      System.out.println(a.taka());
    answer: "100"
    explanation: plus returns a new record and does not change a. The result was thrown away, so a still holds 100. Write a = a.plus(...) to keep it.
  - type: choice
    question: "What is still possible with `record Team(String name, List<String> members) {}` although records are immutable?"
    options:
      - "Assigning a new list to the members field"
      - "Calling a generated setName method"
      - "Adding a name to the list that members() returns, if that list is mutable"
      - "Extending Team with a subclass"
    answer: 2
    explanation: The field is final, but the list it points to is an ordinary object. A record is only as deeply immutable as its components. List.copyOf in the compact constructor closes the gap.
  - type: output
    question: What does this print?
    code: |
      Object value = "Dhaka";
      String text = switch (value) {
          case String s when s.length() > 10 -> "long text";
          case String s -> "text of " + s.length();
          case Integer i -> "number";
          default -> "something else";
      };
      System.out.println(text);
    answer: "text of 5"
    explanation: The first case matches the type, but its guard is false for a text of five characters, so the switch goes on. The second case has no guard and matches.
  - type: choice
    question: "The compiler rejects `case Payment p -> ...; case Cash c -> ...;` with the message that a label is dominated. Why?"
    options:
      - "Cash must be written in capital letters"
      - "Every Cash is also a Payment, so the second case could never be reached; put the specific case first"
      - "A switch may contain only one pattern"
      - "Records cannot be used in a switch"
    answer: 1
    explanation: Cases are tried from top to bottom. A general pattern above a specific one would swallow everything, and the compiler does not allow dead cases.
  - type: output
    question: What does this print?
    code: |
      record Point(int x, int y) {}
      record Line(Point from, Point to) {}
      Object shape = new Line(new Point(1, 2), new Point(4, 6));
      if (shape instanceof Line(Point(int x1, var y1), Point p2)) {
          System.out.println(p2.x() - x1);
      }
    answer: "3"
    explanation: The nested record pattern takes the Line apart. x1 is 1 and p2 is the whole second point with x 4, so 4 - 1 = 3.
  - type: choice
    question: You publish a library, and its users should be able to add their own payment types. Which design fits?
    options:
      - "A sealed interface, and every user sends you a pull request"
      - "A record with a String field called type"
      - "An ordinary interface with a method that each payment type implements"
      - "A switch over Object with a default that returns 0"
    answer: 2
    explanation: Sealed types are for a set of alternatives that you control completely. When unknown code must be able to add types, use a normal interface and let each type bring its own behaviour.
exercise:
  prompt: >
    An online shop describes the state of an order with a sealed interface. Yesterday a colleague added `Returned`, and
    since then customers read "unknown" for returned orders: the `default` hides the missing case from the compiler.
    Remove the `default` and handle every state explicitly. For a returned order print the refund, for example
    `returned, refund 450 taka`.
  language: java
  starter: |
    import java.util.List;

    public class Main {
        sealed interface OrderState permits Placed, Shipped, Delivered, Returned {}
        record Placed() implements OrderState {}
        record Shipped(String courier) implements OrderState {}
        record Delivered(int daysNeeded) implements OrderState {}
        record Returned(int refundTaka) implements OrderState {}

        static String describe(OrderState state) {
            return switch (state) {
                case Placed p -> "we are packing your order";
                case Shipped(String courier) -> "on the way with " + courier;
                default -> "unknown";
            };
        }

        public static void main(String[] args) {
            List<OrderState> states = List.of(new Placed(), new Shipped("Doel Courier"),
                    new Delivered(3), new Returned(450));
            for (OrderState state : states) {
                System.out.println(describe(state));
            }
        }
    }
  expectedOutput: |
    we are packing your order
    on the way with Doel Courier
    delivered after 3 days
    returned, refund 450 taka
  hint: "Delete the default line and compile: the compiler tells you that something is missing. Then add a record pattern such as case Delivered(int days) for each missing state."
  solution: |
    import java.util.List;

    public class Main {
        sealed interface OrderState permits Placed, Shipped, Delivered, Returned {}
        record Placed() implements OrderState {}
        record Shipped(String courier) implements OrderState {}
        record Delivered(int daysNeeded) implements OrderState {}
        record Returned(int refundTaka) implements OrderState {}

        static String describe(OrderState state) {
            return switch (state) {
                case Placed p -> "we are packing your order";
                case Shipped(String courier) -> "on the way with " + courier;
                case Delivered(int days) -> "delivered after " + days + " days";
                case Returned(int refund) -> "returned, refund " + refund + " taka";
            };
        }

        public static void main(String[] args) {
            List<OrderState> states = List.of(new Placed(), new Shipped("Doel Courier"),
                    new Delivered(3), new Returned(450));
            for (OrderState state : states) {
                System.out.println(describe(state));
            }
        }
    }
---

## Why it matters

A payment is cash **or** card **or** mobile wallet. An import either succeeds **or** fails with a reason. Business
software is full of such "one of these" facts, and older Java had no good way to write them. People used a class with a
`type` string and ten fields, of which seven were `null`, followed by a chain of `if` statements that somebody forgot to
extend. You have already met records and `instanceof` patterns one by one. This lesson puts them together with sealed types
and the modern `switch`, so that wrong combinations cannot be created and a forgotten case does not compile. The bug moves
from the customer's evening to your editor.

## The simple explanation

Three features share the work:

| Feature | Final since | Its job |
|---|---|---|
| **Record** | Java 16 | *What belongs together?* An immutable bundle of values |
| **Sealed type** | Java 17 | *Which alternatives exist?* A closed list of allowed implementations |
| **Pattern matching for `switch`** and **record patterns** | Java 21 | *What do we do in each case?* Test the type and take the values out in one step |

**Records with rules.** A **compact constructor** has no parameter list. It runs before the fields are set, so it can
check and clean the incoming values. If a component is a list, make a copy with `List.copyOf(...)`; otherwise the caller
keeps a reference and can change "immutable" data later.

**Sealed interfaces.** `sealed interface Payment permits Cash, Card, Wallet {}` says that a payment is exactly one of
these three. The permitted types must directly implement the interface and be `final`, `sealed` or `non-sealed` - records
are `final` anyway. If all of them stand in the same source file, you may leave out `permits`.

**Pattern matching in `switch`.**

* `case Cash c ->` tests the type and gives you a variable `c`.
* `case Card(int taka, String bank) ->` is a **record pattern**: it takes the record apart. Patterns may be nested, and
  `var` lets the compiler find the type.
* `case Card c when c.taka() > 10_000 ->` adds a **guard**. The case applies only if the condition is true as well.
* The cases are tried from top to bottom, so the specific one stands above the general one.
* The switch must be **exhaustive**. With a sealed type and no `default`, the compiler checks this for you.
* `null` still causes a `NullPointerException` unless you write `case null ->`.

This style is sometimes called **data-oriented programming**: simple, immutable data on one side, functions that work
with it on the other.

## Real-world analogy

Think of the counter of a post office. There are exactly three official forms: letter, parcel, money order. Nobody may
invent a fourth - that is the **sealed** type. Each form has its own printed boxes; a money order has an amount, a letter
has none, and nobody has to leave seven boxes empty. That is a **record**, and the clerk who refuses a form with a negative
amount is the **compact constructor**. Behind the counter hangs a list: "letter: stamp it; parcel over 20 kg: back door;
other parcels: weigh them; money order: count twice." That is the **switch** with patterns and a guard. When head office
introduces a new form, an instruction list without a line for it is noticed on the same day, not when the first customer is
standing there.

## Visual explanation

```text
 BEFORE: one class for everything            AFTER: a closed set of exact shapes

 class Payment {                             sealed interface Payment
   String type;     "CASH" / "cash" / ?          |
   int taka;                                     +-- record Cash(int taka)
   String bank;     null for cash                +-- record Card(int taka, String bank)
   String provider; null for cash and card       +-- record Wallet(int taka, String provider)
   String phone;    null for ...
 }                                            nothing else can exist, no field is unused

 How the switch reads a value:

   Card(12000, "Shimul")
      |
      v
   case Cash(...)                        type does not match -> next
   case Card(int t, var b) when t > 10000   type matches, 12000 > 10000 -> THIS ONE
   case Card(...)                        not looked at any more
   case Wallet(...)
```

## Code example

A shop calculates what it must pay for each kind of payment. The fees are invented for this example.

```java
import java.util.List;

public class Main {
    sealed interface Payment permits Cash, Card, Wallet {}

    record Cash(int taka) implements Payment {}

    record Card(int taka, String bank) implements Payment {}

    record Wallet(int taka, String provider) implements Payment {
        Wallet {                                         // compact constructor
            if (taka <= 0) {
                throw new IllegalArgumentException("amount must be positive: " + taka);
            }
            provider = provider.trim().toUpperCase();    // clean the value before it is stored
        }
    }

    record Receipt(String customer, List<Payment> payments) {
        Receipt {
            payments = List.copyOf(payments);            // defensive copy, unmodifiable
        }
    }

    static int feeTaka(Payment payment) {
        return switch (payment) {
            case Cash c -> 0;
            case Card(int taka, var bank) when taka > 10_000 -> taka / 100;
            case Card(int taka, var bank) -> 50;
            case Wallet w -> w.taka() * 2 / 100;
        };
    }

    public static void main(String[] args) {
        Receipt receipt = new Receipt("Nusrat", List.of(
                new Cash(500), new Card(12_000, "Shimul"), new Card(900, "Kadam"), new Wallet(1500, " paykori ")));

        for (Payment payment : receipt.payments()) {
            System.out.println(payment + " -> fee " + feeTaka(payment));
        }
        int total = receipt.payments().stream().mapToInt(Main::feeTaka).sum();
        System.out.println("total fee: " + total);

        try {
            new Wallet(0, "paykori");
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }
    }
}
```

## Step-by-step walkthrough

1. `Payment` has no methods. Its only message is "I am one of these three". The compiler knows the complete list.
2. Each record has exactly the values that its kind of payment needs. A `Cash` with a bank cannot be written, so nobody
   has to check for it.
3. In the compact constructor of `Wallet` you assign to the **parameter** `provider`, not to `this.provider`. The fields
   are set automatically at the end. That is why the output shows `Wallet[taka=1500, provider=PAYKORI]`.
4. `Receipt` copies the list. Whoever created the list can no longer change the receipt, and
   `receipt.payments().add(...)` throws an `UnsupportedOperationException`.
5. In `feeTaka` the first `Card` case has a guard. 12,000 is above the limit, so the fee is 120. The card with 900 fails
   the guard and reaches the second `Card` case with 50. If you swap the two, the compiler complains: the general case
   dominates the specific one.
6. There is no `default`. Add `record Voucher(int taka) implements Payment {}` to the `permits` list and the program no
   longer compiles until `feeTaka` has an answer for it. This is the main benefit of the whole construction.
7. The four fees are 0, 120, 50 and 30, so the output continues with `total fee: 200` and ends with
   `rejected: amount must be positive: 0`.

## Another worked example

A method can also use a sealed type as its **result**. The import of a price list either delivers a product or a reason.
Both are normal outcomes here, so the caller gets a value and is forced to look at both, instead of finding out about an
exception later.

```java
import java.util.List;

public class Main {
    record Category(String name, boolean taxFree) {}
    record Product(String name, Category category, int taka) {}

    sealed interface ParseResult {}
    record Parsed(Product product) implements ParseResult {}
    record Rejected(String line, String reason) implements ParseResult {}

    static ParseResult parse(String line) {
        String[] parts = line.split(";");
        if (parts.length != 3) return new Rejected(line, "expected 3 parts, got " + parts.length);
        try {
            Category category = new Category(parts[1], parts[1].equals("book"));
            return new Parsed(new Product(parts[0], category, Integer.parseInt(parts[2])));
        } catch (NumberFormatException e) {
            return new Rejected(line, "price is not a number");
        }
    }

    static String report(ParseResult result) {
        return switch (result) {
            case Parsed(Product(var name, Category(var c, boolean taxFree), int taka)) when taxFree
                    -> name + ": " + taka + " (no tax)";
            case Parsed(Product(var name, var category, int taka))
                    -> name + ": " + (taka + taka * 15 / 100) + " with tax";
            case Rejected(var line, var reason) -> "SKIPPED '" + line + "': " + reason;
        };
    }

    public static void main(String[] args) {
        for (String line : List.of("Pen;office;20", "Java Atlas;book;600", "Lamp;home", "Chair;home;cheap")) {
            System.out.println(report(parse(line)));
        }
    }
}
```

What is new here:

* `permits` is missing because all implementations stand in the same file. The compiler collects them itself.
* The first case is a **nested** record pattern. It goes through `Parsed` and `Product` into `Category` and reads
  `taxFree` without a chain of getter calls.
* The output is `Pen: 23 with tax`, `Java Atlas: 600 (no tax)`, `SKIPPED 'Lamp;home': expected 3 parts, got 2` and
  `SKIPPED 'Chair;home;cheap': price is not a number`.
* Use this for **expected** outcomes that the caller must handle. For broken programs and a lost database connection,
  exceptions remain the right tool.
* Every component needs a name or `var`, even if you do not use it, as with `c` and `category` here. The underscore for
  unused variables is a preview feature in Java 21 and became final in Java 22.

## Common mistakes

* **Adding `default` out of habit.** It silences exactly the compiler message you wanted. With a sealed type, list the
  cases.
* **Forgetting the copy.** `record Team(List<String> members)` with a mutable list can change from outside, even while it is
  a key in a `HashMap`. Use `List.copyOf`, and remember that it rejects `null` elements.
* **Writing `this.taka = taka` in a compact constructor.** It does not compile. Change the parameter; the fields follow.
* **Putting secrets into a record.** The generated `toString` prints every component. A password lands in the log. Override
  `toString` or do not store it there.
* **Sealing everything.** If other teams must add types, an ordinary interface with a method is right. As a rule of thumb:
  fixed types and many operations → sealed plus `switch`; fixed operations and many types → an overridden method.
* **Expecting an extended `switch` to accept `null`.** Without `case null` it throws a `NullPointerException`, even if a
  `default` exists.
* **Using records for objects with a life of their own.** An account whose balance changes over the years is an ordinary
  class with encapsulated state.

## Try it yourself

Three drills based on the first example.

1. **See the compiler help you.** Add `Voucher(int taka)` as a fourth payment type without touching `feeTaka`. *Expected:*
   a compile error with the text `the switch expression does not cover all possible input values`.
2. **Prove the leak.** Remove `List.copyOf` from `Receipt`, pass a `new ArrayList<>(...)` with one payment, add a second one
   to your own list afterwards and print `receipt.payments().size()`. *Expected:* `2` without the copy, `1` with it.
3. **Take it apart.** Write `static String bankOf(Payment p)` that returns the bank of a card and `-` for everything else.
   *Expected:* `Shimul` for the second payment, `-` for the cash payment. Here a `default` is justified: every other type
   really is meant.

After each drill ask yourself: which mistake can no longer be made?

## Mini assignment

Model the notifications of a clinic. A notification is an SMS (phone, text), an e-mail (address, subject, text) or a phone
call by an employee (phone, reason).

1. Write a sealed interface with three records. Check in compact constructors that an SMS has at most 160 characters and
   that an e-mail address contains `@`.
2. Write `costInPaisa(Notification n)` with a `switch` without `default`. Long e-mails cost nothing extra, a call costs more
   when its reason starts with `URGENT`; use a guard.
3. Write `summary(List<Notification> list)` that groups the notifications by type with a stream and counts them.
4. Add a fourth type, a push message. Note how many places the compiler shows you - and whether there is a place it did
   **not** show, because you had used `default` or `instanceof` there.

## Summary

* Records bundle values; compact constructors check and clean them; `List.copyOf` protects collections.
* A sealed interface lists all alternatives, so impossible combinations cannot be written.
* A pattern-matching `switch` tests the type, takes records apart and refines cases with `when`.
* Without `default` the compiler finds every place that a new type affects - do not switch this help off.
* Use overridden methods or ordinary classes when types must stay open or objects change over time.
* This completes Advanced Java. Next: tooling, starting with systematic debugging in Java.
