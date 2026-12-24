---
id: java-polymorphism
title: Polymorphism - One Interface, Many Behaviours
module: java-polymorphism
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [java-inheritance]
objectives:
  - Explain runtime polymorphism (dynamic dispatch) and compile-time polymorphism (overloading).
  - Use a parent-type variable, array or parameter to work with many subclasses.
  - Distinguish the declared (static) type from the actual (runtime) type of an object.
  - Downcast safely with instanceof pattern matching (Java 16+).
challenges: [java-polymorphism-ch-shape-areas]
quiz:
  - type: output
    question: What does this print?
    code: |
      class Shape { String name() { return "shape"; } }
      class Circle extends Shape { @Override String name() { return "circle"; } }
      class Square extends Shape { @Override String name() { return "square"; } }
      // in main:
      Shape[] shapes = { new Circle(), new Square(), new Shape() };
      for (Shape s : shapes) System.out.print(s.name() + " ");
    answer: "circle square shape"
    explanation: Each call is dispatched to the method of the object's ACTUAL class, decided at runtime.
  - type: choice
    question: '`Animal a = new Dog();` - Dog has an extra method fetch(). Why does `a.fetch()` not compile?'
    options:
      - "Because Dog objects cannot fetch"
      - "Because the compiler only allows methods of the declared type Animal; it does not know a holds a Dog"
      - "Because fetch() is private"
      - "Because polymorphism only works with interfaces"
    answer: 1
    explanation: The compiler checks calls against the declared (static) type. At runtime the object is a Dog, but you must cast (safely) to call Dog-only methods.
  - type: choice
    question: Which kind of polymorphism is method OVERLOADING?
    options: ["Runtime polymorphism", "Compile-time (static) polymorphism", "It is not polymorphism at all", "Generic polymorphism"]
    answer: 1
    explanation: The compiler picks the overload from the argument types at compile time. Overriding is resolved at runtime.
  - type: output
    question: What does this print?
    code: |
      Object o = "hello";
      if (o instanceof String s && s.length() > 3) {
          System.out.println(s.toUpperCase());
      } else {
          System.out.println("no");
      }
    answer: "HELLO"
    explanation: Pattern matching for instanceof (Java 16+) tests the type and binds the variable s in one step, already cast to String.
  - type: output
    question: What does this print?
    code: |
      class A {
          String who() { return "A"; }
          String hello() { return "I am " + who(); }
      }
      class B extends A {
          @Override String who() { return "B"; }
      }
      // in main:
      A obj = new B();
      System.out.println(obj.hello());
    answer: "I am B"
    explanation: hello() is inherited from A, but the call to who() inside it is dispatched on the actual object, which is a B.
  - type: choice
    question: "There are two overloads, `print(Object o)` and `print(String s)`. What runs for `Object x = \"hi\"; print(x);`?"
    options:
      - "print(String s), because the object is a String"
      - "print(Object o), because overloads are chosen from the declared type"
      - "Both, one after the other"
      - "Neither - it is a compile error"
    answer: 1
    explanation: Overload selection happens at compile time and the compiler only sees the declared type Object. Only overridden instance methods are chosen by the actual object.
exercise:
  prompt: >
    Write a static method `double totalArea(Shape[] shapes)` that adds up `area()` of every shape without
    checking their types, and print the total with two decimals. For the given shapes the output is
    `Total area: 34.00`. The starter only counts the first shape.
  language: java
  starter: |
    class Shape {
        double area() { return 0; }
    }

    class Rect extends Shape {
        private final double w, h;
        Rect(double w, double h) { this.w = w; this.h = h; }
        @Override double area() { return w * h; }
    }

    class Triangle extends Shape {
        private final double base, height;
        Triangle(double base, double height) { this.base = base; this.height = height; }
        @Override double area() { return base * height / 2; }
    }

    public class Main {
        static double totalArea(Shape[] shapes) {
            return shapes[0].area();
        }

        public static void main(String[] args) {
            Shape[] shapes = { new Rect(4, 5), new Triangle(6, 3), new Rect(1, 5) };
            System.out.printf("Total area: %.2f%n", totalArea(shapes));
        }
    }
  expectedOutput: "Total area: 34.00"
  hint: "Loop over the array with for (Shape s : shapes) and add s.area() to a running total. Do not use instanceof - dynamic dispatch picks the right area()."
  solution: |
    class Shape {
        double area() { return 0; }
    }

    class Rect extends Shape {
        private final double w, h;
        Rect(double w, double h) { this.w = w; this.h = h; }
        @Override double area() { return w * h; }
    }

    class Triangle extends Shape {
        private final double base, height;
        Triangle(double base, double height) { this.base = base; this.height = height; }
        @Override double area() { return base * height / 2; }
    }

    public class Main {
        static double totalArea(Shape[] shapes) {
            double total = 0;
            for (Shape s : shapes) {
                total += s.area();
            }
            return total;
        }

        public static void main(String[] args) {
            Shape[] shapes = { new Rect(4, 5), new Triangle(6, 3), new Rect(1, 5) };
            System.out.printf("Total area: %.2f%n", totalArea(shapes));
        }
    }
---

## Why it matters

A payment service supports bKash, card and bank transfer. A naive version is full of
`if (type.equals("card")) ... else if (type.equals("bkash")) ...` - and every new payment method means editing that
chain in ten places. With **polymorphism** the service simply calls `payment.pay(amount)`, and each payment type
knows how to do its own job. Adding Nagad means adding one class, not editing old code. That idea - code that
works with a general type while specific objects supply the behaviour - is at the heart of frameworks such as
Spring (which injects "some implementation" of an interface), of the Collections API (`List` vs `ArrayList`), and
of most design patterns.

## The simple explanation

*Poly-morph* means "many forms". In Java it means: **one variable of a parent type can refer to objects of many
subclasses, and a method call on it runs the version that belongs to the actual object.**

```java norun
Animal a = new Dog();     // upcasting: a Dog IS an Animal, always allowed
a.speak();                // runs Dog's speak()  -> "Woof"
a = new Cat();
a.speak();                // same line of code, now runs Cat's speak() -> "Meow"
```

Two types matter for every variable:

* The **declared (static) type** - `Animal`. The *compiler* uses it to decide which methods you may call.
* The **actual (runtime) type** - `Dog`, then `Cat`. The *JVM* uses it to decide which overridden version runs.
  This is called **dynamic dispatch** or late binding.

So `a.speak()` compiles because `Animal` has `speak()`, and runs `Dog.speak()` because the object is a `Dog`. But
`a.fetch()` does not compile if only `Dog` has `fetch()` - the compiler only knows "some Animal".

**Two flavours of polymorphism:**

| Kind | Mechanism | Decided |
|---|---|---|
| Compile-time (static) | method **overloading** - same name, different parameters | by the compiler |
| Runtime (dynamic) | method **overriding** + parent-type references | by the JVM while running |

**Downcasting.** Occasionally you do need the specific type. Casting down (`(Dog) a`) is allowed by the compiler but
throws `ClassCastException` at runtime if the object is not really a `Dog`. Check first with `instanceof`. Since
Java 16 **pattern matching** does both in one step:

```java norun
if (a instanceof Dog d) {   // test + cast + new variable d
    d.fetch();
}
```

If you write many `instanceof` checks, that is usually a sign the behaviour should be an overridden method instead.
(Java 21 also supports pattern matching in `switch`, useful with sealed hierarchies - you will meet it later.)

## Real-world analogy

A universal TV remote has a **Power** button. Press it while pointing at a Samsung TV, an LG TV or a projector, and
each device turns on in its own way - different internal circuits, same button. The remote (your code) only knows
the general contract "devices have a power button" (the parent type). The device itself (the actual object)
decides what pressing it means. If you want to use the projector's *keystone* feature, the general remote cannot
do it - you first have to check that you are pointing at a projector (instanceof) and use its specific controls.

## Visual explanation

```text
 Payment p = <some object>;   p.pay(500);

 declared type:  Payment  ---- compiler: "does Payment have pay(double)?"  yes -> compiles
                    |
 actual object:     +--> CardPayment   --> CardPayment.pay()    "charged card"
 (decided at        +--> BkashPayment  --> BkashPayment.pay()   "sent bKash request"
  runtime)          +--> CashPayment   --> Payment.pay()        (not overridden -> parent version)
```

## Code example

```java
class Payment {
    protected final double amount;

    Payment(double amount) { this.amount = amount; }

    double fee() { return 0; }

    String pay() {
        return "Paid " + amount + " (fee " + fee() + ")";
    }
}

class CardPayment extends Payment {
    CardPayment(double amount) { super(amount); }

    @Override
    double fee() { return amount * 0.02; }
}

class BkashPayment extends Payment {
    private final String phone;

    BkashPayment(double amount, String phone) {
        super(amount);
        this.phone = phone;
    }

    @Override
    double fee() { return amount * 0.0185; }

    @Override
    String pay() {
        return "bKash " + phone + ": " + super.pay();
    }

    String phone() { return phone; }
}

public class Main {

    static double totalFees(Payment[] payments) {
        double total = 0;
        for (Payment p : payments) {
            total += p.fee();                  // dynamic dispatch
        }
        return total;
    }

    static String label(int count) { return count + " payments"; }           // overload 1
    static String label(String name) { return "Payment batch " + name; }    // overload 2

    public static void main(String[] args) {
        Payment[] batch = {
            new CardPayment(1000),
            new BkashPayment(2000, "017xxxxxxxx"),
            new Payment(500)                   // cash: base behaviour
        };

        for (Payment p : batch) {
            System.out.println(p.pay());
        }
        System.out.printf("Total fees: %.2f%n", totalFees(batch));

        System.out.println(label(batch.length));
        System.out.println(label("Nov-19"));

        for (Payment p : batch) {
            if (p instanceof BkashPayment b) {
                System.out.println("SMS receipt to " + b.phone());
            }
        }
    }
}
```

## Step-by-step walkthrough

1. The array's declared element type is `Payment`, but it holds three different actual types - legal because each
   subclass **is a** `Payment` (upcasting is automatic).
2. In the first loop, `p.pay()` on the `CardPayment` runs the inherited `Payment.pay()`, which calls `fee()` -
   and *that* call is dispatched to `CardPayment.fee()` (20.0). Overridden methods are chosen by the actual object
   even when called from inside the parent class.
3. For the `BkashPayment`, its own `pay()` override runs and adds the phone number, reusing the parent text via
   `super.pay()`; its fee is 37.0.
4. The plain `Payment` uses the base `fee()` of 0.
5. `totalFees` never checks types, yet sums 20 + 37 + 0 = `57.00`. Adding a new payment subclass needs no change
   here - this is the payoff.
6. `label(3)` and `label("Nov-19")` are overloads - the compiler picks one by argument type (compile-time
   polymorphism).
7. The last loop uses `instanceof` pattern matching to call a method only bKash payments have.

## Another worked example

An online shop has different customer types with different discounts. This example also shows the trap where
overloading and overriding meet.

```java
class Customer {
    int discount(int total) { return 0; }
}

class Member extends Customer {
    @Override
    int discount(int total) { return total / 20; }    // 5 percent
}

class Vip extends Member {
    @Override
    int discount(int total) { return total / 10; }    // 10 percent
}

public class Main {
    static String greet(Customer c) { return "Welcome"; }
    static String greet(Vip v) { return "Welcome back, VIP"; }

    static int payable(Customer c, int total) {       // works for every customer type
        return total - c.discount(total);
    }

    public static void main(String[] args) {
        Customer someone = new Vip();                 // declared Customer, actually Vip
        Vip vip = new Vip();

        System.out.println(payable(new Customer(), 2000));
        System.out.println(payable(new Member(), 2000));
        System.out.println(payable(someone, 2000));
        System.out.println(greet(someone));
        System.out.println(greet(vip));
    }
}
```

What is new here:

* A method **parameter** of the parent type accepts any subclass, so `payable` never needs to change.
* `someone.discount(total)` is overridden behaviour: the actual object (`Vip`) decides, giving 10 percent.
* `greet(someone)` is overloading: the compiler sees the declared type `Customer`, so it picks the general greeting
  even though the object is a `Vip`.
* The program prints `2000`, `1900`, `1800`, `Welcome` and `Welcome back, VIP`, one per line.

## Common mistakes

* **Expecting fields to be polymorphic.** Only *methods* are dispatched dynamically. If a subclass declares a field
  with the same name as a parent field, it *hides* it - confusing; avoid it.
* **Static methods are not overridden.** A static method with the same signature in a subclass hides the parent's;
  which one runs depends on the declared type. Polymorphism needs instance methods.
* **Unsafe downcasts.** `(BkashPayment) p` throws `ClassCastException` for a card payment. Use `instanceof`
  pattern matching.
* **Type-checking chains.** `if (p instanceof Card) ... else if (p instanceof Bkash) ...` everywhere defeats the
  purpose. Move the behaviour into an overridden method.
* **Confusing overloading and overriding.** Overloading = same name, different parameters, same class, compile time.
  Overriding = same signature, subclass, runtime.

## Try it yourself

Three short drills. Write each one in the Playground, run it, then compare with the expected result.

1. **Two voices.** Make `Animal` with `sound()` and subclasses `Cat` and `Cow` that return `Meow` and `Moo`. Put both in
   an `Animal[]` and print each sound. *Expected:* `Meow` then `Moo`.
2. **Total salary.** Make `Worker` with `pay()` returning 100 and `Lead` overriding it to return 150. Write
   `static int total(Worker[] team)` and call it with one of each. *Expected:* `250`.
3. **Safe cast.** Put a `Cat` and a `Cow` in an `Animal[]`. Give only `Cow` a method `milk()` returning `"milk"`, and
   print it using `instanceof` pattern matching. *Expected:* `milk`, printed once.

Before running, say out loud which version of each method will run - then check.

## Mini assignment

Create a `Notification` parent class with a method `String send(String message)` and subclasses `EmailNotification`,
`SmsNotification` (which truncates messages longer than 20 characters) and `PushNotification`. Write
`static void broadcast(Notification[] channels, String message)` that sends the message through every channel
without any `instanceof`. Then add a fourth channel class and confirm that `broadcast` needs no changes. Finally,
add one place where a channel-specific feature is needed and use `instanceof` pattern matching for it.

## Summary

* Polymorphism: one parent-type reference, many actual object types, each with its own behaviour.
* The compiler checks calls against the **declared** type; the JVM runs the version of the **actual** type.
* Overriding = runtime polymorphism; overloading = compile-time polymorphism.
* Upcasting is automatic; downcast only after an `instanceof` check - use pattern matching (`instanceof Dog d`).
* Code that depends on the parent type is open to new subclasses without modification.
* Next: abstraction - parent classes that are deliberately incomplete.
