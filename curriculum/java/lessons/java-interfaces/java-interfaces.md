---
id: java-interfaces
title: Interfaces - Contracts Between Classes
module: java-interfaces
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [java-abstraction]
objectives:
  - Declare an interface and implement it in one or more classes.
  - Let one class implement several interfaces and program against interface types.
  - Use default and static methods in interfaces (Java 8+) correctly.
  - Choose between an interface and an abstract class, and recognise functional interfaces.
challenges: [java-interfaces-ch-read-default-method]
quiz:
  - type: choice
    question: Which declaration is legal in Java?
    options:
      - "class Duck extends Animal, Bird {}"
      - "class Duck implements Swimmer, Flyer {}"
      - "interface Swimmer implements Movable {}"
      - "class Duck implements Animal extends Bird {}"
    answer: 1
    explanation: A class may implement any number of interfaces but extend only one class. An interface extends other interfaces (it does not implement them), and extends must come before implements.
  - type: output
    question: What does this print?
    code: |
      interface Greeter {
          String name();
          default String greet() { return "Hello, " + name() + "!"; }
      }
      class Bot implements Greeter {
          public String name() { return "Robo"; }
      }
      // in main:
      Greeter g = new Bot();
      System.out.println(g.greet());
    answer: "Hello, Robo!"
    explanation: Bot inherits the default method greet(), which calls the abstract name() implemented by Bot.
  - type: choice
    question: Why must the implementing method be declared `public` in the class?
    options:
      - "Because interface methods are implicitly public, and an implementation cannot reduce visibility"
      - "Because all methods in Java must be public"
      - "Because the class is in a different file"
      - "It does not need to be public"
    answer: 0
    explanation: Abstract interface methods are implicitly public. Writing the implementation without public makes it package-private, which is weaker access - a compile error.
  - type: choice
    question: Which is a functional interface?
    options:
      - "An interface with exactly one abstract method, such as Comparator or Runnable"
      - "Any interface with at least one default method"
      - "An interface that has no methods"
      - "An abstract class with a single constructor"
    answer: 0
    explanation: A functional interface has exactly one abstract method (default and static methods do not count), so it can be implemented with a lambda.
  - type: output
    question: What does this print?
    code: |
      interface Shape {
          double area();
          default String info() { return "area=" + area(); }
      }
      class Sq implements Shape {
          public double area() { return 4.0; }
          public String info() { return "square " + Shape.super.info(); }
      }
      // in main:
      Shape s = new Sq();
      System.out.println(s.info());
    answer: "square area=4.0"
    explanation: Sq overrides the default method, so its version runs even though the variable type is Shape. Inside it, Shape.super.info() calls the interface's default, which uses Sq's area().
  - type: choice
    question: "`OrderService` must send a confirmation. There is an `EmailNotifier`, an `SmsNotifier` and, in tests, a fake that sends nothing. All three implement `Notifier`. Which field should `OrderService` declare?"
    options:
      - "private final EmailNotifier notifier;"
      - "private final Notifier notifier;"
      - "One field for each of the three classes"
      - "private final Object notifier;"
    answer: 1
    explanation: Depending on the interface lets any implementation be passed in - email in production, SMS for another customer, the fake in tests - without changing OrderService. Object would compile, but then send() could not be called without a cast.
exercise:
  prompt: >
    Make `Rectangle` implement the `Measurable` interface so the program prints `Total: 30.0` (a square of 3 has
    area 9 plus a rectangle 3 x 7 = 21). The starter does not compile because Rectangle does not implement the
    interface.
  language: java
  starter: |
    interface Measurable {
        double area();
    }

    class Square implements Measurable {
        private final double side;
        Square(double side) { this.side = side; }
        public double area() { return side * side; }
    }

    class Rectangle {
        private final double w, h;
        Rectangle(double w, double h) { this.w = w; this.h = h; }
    }

    public class Main {
        public static void main(String[] args) {
            Measurable[] items = { new Square(3), new Rectangle(3, 7) };
            double total = 0;
            for (Measurable m : items) {
                total += m.area();
            }
            System.out.println("Total: " + total);
        }
    }
  expectedOutput: "Total: 30.0"
  hint: Write `class Rectangle implements Measurable` and add `public double area()` returning w * h. Do not forget public.
  solution: |
    interface Measurable {
        double area();
    }

    class Square implements Measurable {
        private final double side;
        Square(double side) { this.side = side; }
        public double area() { return side * side; }
    }

    class Rectangle implements Measurable {
        private final double w, h;
        Rectangle(double w, double h) { this.w = w; this.h = h; }
        @Override
        public double area() { return w * h; }
    }

    public class Main {
        public static void main(String[] args) {
            Measurable[] items = { new Square(3), new Rectangle(3, 7) };
            double total = 0;
            for (Measurable m : items) {
                total += m.area();
            }
            System.out.println("Total: " + total);
        }
    }
---

## Why it matters

Open almost any professional Java code base and you will see `List<Order> orders = new ArrayList<>();`,
`OrderRepository`, `PaymentGateway`, `Comparator`, `Runnable`. These are **interfaces**. They let one part of the
system depend on *what* another part can do, not on *which class* does it. That is why you can swap an
`ArrayList` for a `LinkedList` in one line, why Spring can hand your service a real database repository in
production and a fake one in tests, and why sorting works for any class that can be compared. Interfaces are
probably the single most important design tool in Java.

## The simple explanation

An **interface** is a named **contract**: a list of methods a class promises to provide.

```java norun
interface Notifier {
    void send(String to, String message);   // implicitly public and abstract
}

class EmailNotifier implements Notifier {
    @Override
    public void send(String to, String message) {
        System.out.println("Email to " + to + ": " + message);
    }
}
```

* A class uses **`implements`** and must provide **public** implementations of all abstract methods.
* A class can implement **many interfaces**: `class Duck implements Swimmer, Flyer`. (It can still extend only one
  class.)
* An interface is a **type**: `Notifier n = new EmailNotifier();` - code that uses `n` works with *any*
  implementation. This is polymorphism through interfaces.
* Interfaces have **no instance fields and no constructors**. Any variables declared in them are constants
  (`public static final`).
* An interface can **extend** other interfaces: `interface SmartNotifier extends Notifier { ... }`.

**Default methods (Java 8+)** have a body and are inherited by every implementing class, which may override them.
They let an interface offer convenience behaviour built on its abstract methods, and let library authors add
methods to old interfaces without breaking existing implementations. **Static methods** in interfaces are helpers
called on the interface name: `Comparator.naturalOrder()`. Java 9+ also allows `private` helper methods inside
interfaces.

**Functional interfaces** have exactly **one** abstract method (`Runnable`, `Comparator<T>`, `Predicate<T>`).
They can be implemented with a short **lambda**: `Comparator<String> byLength = (a, b) -> a.length() - b.length();`.
Lambdas get a full module later; for now just recognise the idea.

**Interface vs abstract class:**

| | Interface | Abstract class |
|---|---|---|
| A class can have | many | one |
| Instance fields (state) | no (constants only) | yes |
| Constructors | no | yes |
| Methods with bodies | `default`, `static`, `private` | any |
| Best for | a capability/contract shared by unrelated classes | a family of closely related classes sharing code |

Modern advice: **start with an interface**; add an abstract class only when implementations share real state and
code.

## Real-world analogy

A wall socket is an interface. The socket defines the contract - the shape of the pins and the voltage. Any device
that follows the contract (a phone charger, a fan, a laptop adapter) can plug in, and the power company never needs
to know which device it is. A single device can satisfy several contracts at once: a laptop has a power plug, a USB
port and an HDMI port. And because the contract is fixed, you can replace your old fan with a completely different
brand without rewiring the house.

## Visual explanation

```text
      <<interface>>              <<interface>>
        Payable                    Refundable
     pay(amount)                refund(amount)
     default receipt()
          ^      ^                    ^
          |      +-------------+      |
          |                    |      |
     CashPayment          CardPayment (implements Payable, Refundable)

  Payable p = new CardPayment();      // code depends on the contract only
  p.pay(500);   p.receipt();
  if (p instanceof Refundable r) r.refund(100);
```

## Code example

```java
interface Payable {
    String pay(double amount);

    default String receipt(double amount) {           // shared behaviour built on pay()
        return "RECEIPT | " + pay(amount);
    }

    static Payable cash() {                            // static factory helper
        return amount -> "cash " + amount;             // lambda: Payable has one abstract method
    }
}

interface Refundable {
    String refund(double amount);
}

class CardPayment implements Payable, Refundable {
    private final String last4;

    CardPayment(String last4) { this.last4 = last4; }

    @Override
    public String pay(double amount) {
        return "card ****" + last4 + " charged " + amount;
    }

    @Override
    public String refund(double amount) {
        return "card ****" + last4 + " refunded " + amount;
    }
}

class Checkout {
    private final Payable method;                      // depends on the interface only

    Checkout(Payable method) { this.method = method; }

    String complete(double total) {
        return method.receipt(total);
    }
}

public class Main {
    public static void main(String[] args) {
        Payable card = new CardPayment("4821");
        Payable cash = Payable.cash();

        System.out.println(new Checkout(card).complete(1500));
        System.out.println(new Checkout(cash).complete(320));

        if (card instanceof Refundable r) {
            System.out.println(r.refund(200));
        }
        System.out.println("cash refundable? " + (cash instanceof Refundable));
    }
}
```

## Step-by-step walkthrough

1. `Payable` declares one abstract method `pay`, a default method `receipt` that *uses* `pay`, and a static
   factory `cash()`.
2. `CardPayment` implements **two** interfaces and provides `public` versions of both abstract methods. It inherits
   `receipt` for free.
3. `Payable.cash()` returns a lambda. Because `Payable` has exactly one abstract method, the lambda
   `amount -> "cash " + amount` *is* the implementation of `pay`.
4. `Checkout` only knows the `Payable` contract. It works with the card, the cash lambda, or any future payment type
   - this is called **programming to an interface**, and it is how dependency injection in Spring works.
5. `complete(1500)` calls the default `receipt`, which calls the card's `pay`:
   `RECEIPT | card ****4821 charged 1500.0`.
6. Only the card is `Refundable`; pattern matching with `instanceof` calls `refund` safely, and the cash payment
   reports `false`.

## Another worked example

An invoice in an accounting app must be both printable and exportable. Both interfaces offer a default method with the
same name, so the class has to settle the conflict itself.

```java
interface Printable {
    String title();

    default String describe() { return "Printable " + title(); }
}

interface Exportable {
    String toCsv();

    default String describe() { return "CSV " + toCsv(); }
}

interface Document extends Printable, Exportable {    // an interface can extend many interfaces
    String COMPANY = "Acme Ltd";                      // implicitly public static final

    @Override
    default String describe() {                       // resolve the clash once
        return Printable.super.describe() + " | " + Exportable.super.describe();
    }
}

class Invoice implements Document {
    private final int number;
    private final int amount;

    Invoice(int number, int amount) {
        this.number = number;
        this.amount = amount;
    }

    @Override
    public String title() { return "Invoice #" + number; }

    @Override
    public String toCsv() { return number + "," + amount; }
}

public class Main {
    public static void main(String[] args) {
        Document doc = new Invoice(7, 4500);
        System.out.println(Document.COMPANY);
        System.out.println(doc.describe());
        Exportable export = doc;
        System.out.println(export.toCsv());
    }
}
```

What is new here:

* `Document extends Printable, Exportable` combines two contracts into one. `Invoice` implements only `Document` but
  must still provide `title()` and `toCsv()`.
* Two inherited defaults with the same signature are a compile error until one type overrides the method.
  `Printable.super.describe()` picks a specific parent's version.
* `COMPANY` is a constant, used through the interface name.
* The program prints `Acme Ltd`, `Printable Invoice #7 | CSV 7,4500` and `7,4500`.

## Common mistakes

* **Forgetting `public` on the implementation** → `attempting to assign weaker access privileges; was public`.
* **Not implementing every abstract method** → `CardPayment is not abstract and does not override abstract method
  refund(double)`.
* **Trying to add state to an interface.** Fields in interfaces are constants. Keep state in the classes.
* **Declaring variables with the class type everywhere.** `ArrayList<String> list = new ArrayList<>()` ties code to
  one implementation; `List<String> list = ...` keeps it flexible.
* **Two defaults with the same signature.** If a class implements two interfaces that both provide `default
  String describe()`, it must override `describe()` and can pick one with `Payable.super.describe()`.
* **Interfaces for everything.** An interface with exactly one implementation and no realistic second one (or no
  test double) can be unnecessary ceremony.

## Try it yourself

Three short drills. Write each one in the Playground, run it, then compare with the expected result.

1. **First contract.** Declare `interface Speaker { String speak(); }`, implement it in `Robot` returning `"beep"`, and
   call it through a `Speaker` variable. *Expected:* `beep`.
2. **Default method.** Add `default String shout() { return speak().toUpperCase() + "!"; }` to `Speaker` and print
   `shout()` for the robot without changing `Robot`. *Expected:* `BEEP!`.
3. **Two contracts.** Make `Phone` implement both `Speaker` and a new `interface Chargeable { int battery(); }`. Return
   `"ring"` and `80` and print them on one line. *Expected:* `ring 80`.

If the compiler mentions "weaker access privileges", you forgot `public`.

## Mini assignment

Design a tiny plugin system for a text editor: an interface `TextFilter` with `String apply(String text)` and a
default method `TextFilter then(TextFilter next)` that returns a filter applying `this` first and `next` second
(hint: return a lambda). Implement `UpperCaseFilter`, `TrimFilter` and `CensorFilter` (replaces a bad word with
`***`). Chain them with `then` and apply the chain to `"  this darn code works  "`. Then write one more filter as a
lambda directly in `main`.

## Summary

* An interface is a contract; classes `implements` it and must provide public implementations.
* A class can implement many interfaces but extend one class; interfaces have no instance state or constructors.
* `default` methods add shared behaviour, `static` methods add helpers; functional interfaces have one abstract
  method and work with lambdas.
* Program to interfaces (`List`, `Payable`) to keep code flexible and testable.
* Prefer interfaces for contracts; use abstract classes when implementations share state and code.
* Next: exceptions - how Java reports and handles things that go wrong.
