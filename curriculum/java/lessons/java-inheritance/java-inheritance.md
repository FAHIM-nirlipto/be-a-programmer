---
id: java-inheritance
title: Inheritance - Building on Existing Classes
module: java-inheritance
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [java-encapsulation]
objectives:
  - Create a subclass with extends and explain what it inherits.
  - Call the parent constructor and parent methods with super.
  - Override methods correctly using @Override, and know what final and protected do.
  - Decide when inheritance fits ("is-a") and when composition ("has-a") is better.
challenges: [java-inheritance-ch-override-bug]
quiz:
  - type: output
    question: What does this print?
    code: |
      class Animal {
          String sound() { return "..."; }
      }
      class Dog extends Animal {
          @Override
          String sound() { return "Woof"; }
      }
      // in main:
      Animal a = new Dog();
      System.out.println(a.sound());
    answer: "Woof"
    explanation: The object is a Dog, so Dog's overriding version of sound() runs, even though the variable type is Animal.
  - type: output
    question: In what order are the lines printed?
    code: |
      class Base {
          Base() { System.out.println("Base"); }
      }
      class Child extends Base {
          Child() { System.out.println("Child"); }
      }
      // in main:
      new Child();
    answer: |
      Base
      Child
    explanation: Every constructor first calls its parent's constructor (implicitly super()), so the parent part is built first.
  - type: choice
    question: What is the main benefit of writing @Override above a method?
    options:
      - "It makes the method run faster"
      - "The compiler reports an error if the method does not actually override a parent method (e.g. a typo in the name)"
      - "It makes the method private"
      - "It is required, or overriding does not work"
    answer: 1
    explanation: Overriding works without the annotation, but @Override turns silent mistakes like toStirng() or a wrong parameter type into compile errors.
  - type: choice
    question: Which relationship is a good fit for inheritance?
    options:
      - "Car extends Engine (a car has an engine)"
      - "SavingsAccount extends BankAccount (a savings account is a bank account)"
      - "Order extends Customer (an order belongs to a customer)"
      - "Stack extends Logger (a stack sometimes logs)"
    answer: 1
    explanation: Use inheritance for a true is-a relationship. has-a relationships (car has an engine) should use composition - a field.
  - type: output
    question: What does this print?
    code: |
      class Vehicle {
          String info() { return "vehicle"; }
      }
      class Car extends Vehicle {
          @Override
          String info() { return "car > " + super.info(); }
      }
      class Taxi extends Car {
          @Override
          String info() { return "taxi > " + super.info(); }
      }
      // in main:
      System.out.println(new Taxi().info());
    answer: "taxi > car > vehicle"
    explanation: Each super.info() calls the version of the direct parent, so the text is built up level by level from Taxi to Vehicle.
  - type: choice
    question: A parent class marks a method `final`. What can a subclass do with it?
    options:
      - "Call it and inherit it, but not override it"
      - "Override it only with @Override"
      - "Neither call nor override it"
      - "Override it if the subclass is also final"
    answer: 0
    explanation: final blocks overriding only. The method is still inherited and can be called like any other method.
exercise:
  prompt: >
    `Manager` extends `Employee` and should earn the base salary plus a bonus. Override `monthlyPay()` in
    `Manager` so it returns `super.monthlyPay() + bonus`. The program should print `Employee: 50000.0` and
    `Manager: 65000.0`. Currently the manager is paid like everyone else.
  language: java
  starter: |
    class Employee {
        protected String name;
        protected double baseSalary;

        Employee(String name, double baseSalary) {
            this.name = name;
            this.baseSalary = baseSalary;
        }

        double monthlyPay() {
            return baseSalary;
        }
    }

    class Manager extends Employee {
        private double bonus;

        Manager(String name, double baseSalary, double bonus) {
            super(name, baseSalary);
            this.bonus = bonus;
        }
        // TODO: override monthlyPay()
    }

    public class Main {
        public static void main(String[] args) {
            Employee e = new Employee("Sadia", 50000);
            Employee m = new Manager("Imran", 50000, 15000);
            System.out.println("Employee: " + e.monthlyPay());
            System.out.println("Manager: " + m.monthlyPay());
        }
    }
  expectedOutput: |
    Employee: 50000.0
    Manager: 65000.0
  hint: Inside Manager write a method with exactly the same signature, double monthlyPay(), marked @Override. Reuse the parent's result with super.monthlyPay().
  solution: |
    class Employee {
        protected String name;
        protected double baseSalary;

        Employee(String name, double baseSalary) {
            this.name = name;
            this.baseSalary = baseSalary;
        }

        double monthlyPay() {
            return baseSalary;
        }
    }

    class Manager extends Employee {
        private double bonus;

        Manager(String name, double baseSalary, double bonus) {
            super(name, baseSalary);
            this.bonus = bonus;
        }

        @Override
        double monthlyPay() {
            return super.monthlyPay() + bonus;
        }
    }

    public class Main {
        public static void main(String[] args) {
            Employee e = new Employee("Sadia", 50000);
            Employee m = new Manager("Imran", 50000, 15000);
            System.out.println("Employee: " + e.monthlyPay());
            System.out.println("Manager: " + m.monthlyPay());
        }
    }
---

## Why it matters

A school system has students, teachers and office staff. All of them have a name, an ID, a phone number and an
address; each also has something special (a class roll, a subject, a department). Copying the shared fields and
methods into three classes means every fix must be made three times. **Inheritance** lets you put the shared part
in one parent class and let specialised classes *extend* it. You will meet inheritance everywhere in the Java
world: every class extends `Object`, exceptions form a big inheritance tree, and frameworks let you extend their
base classes. Knowing when *not* to use it is just as important - a classic senior-developer skill.

## The simple explanation

```java norun
class Person {                         // parent / superclass / base class
    protected String name;
    Person(String name) { this.name = name; }
    String describe() { return "Person " + name; }
}

class Student extends Person {         // child / subclass / derived class
    private int roll;
    Student(String name, int roll) {
        super(name);                   // run Person's constructor first
        this.roll = roll;
    }
    @Override
    String describe() {                // replace the parent's behaviour
        return "Student " + name + " (roll " + roll + ")";
    }
}
```

* **`extends`** makes `Student` a `Person`. It inherits all non-private fields and methods.
* **`super(...)`** calls the parent constructor; it must be the first line. If you do not write it, Java inserts
  `super()` automatically - which fails to compile if the parent has no no-arg constructor.
* **Overriding**: a subclass method with the *same name and parameter list* replaces the parent's version for
  objects of the subclass. Put **`@Override`** above it so the compiler checks you really override something.
* **`super.method()`** calls the parent's version from inside the override - useful to *extend* behaviour rather
  than replace it.
* **`protected`** members are visible to subclasses (and the same package); `private` members exist in the child
  object but the child's code cannot touch them directly - use the parent's methods.
* Java allows **single inheritance** of classes: a class has exactly one direct parent. (Interfaces, later, give
  you a way to share contracts with many types.)
* Every class ultimately extends **`java.lang.Object`**, which is why every object has `toString()`, `equals()` and
  `hashCode()`.
* **`final`** stops the chain: a `final class` cannot be extended (`String` is final), a `final` method cannot be
  overridden.

**Is-a vs has-a.** Inheritance is right only when "Child **is a** Parent" is true in every situation: a
`SavingsAccount` is a `BankAccount`. When something merely *has* or *uses* another thing - a `Car` has an `Engine`
- use **composition**: give the class a field of that type. "Prefer composition over inheritance" is a famous
design guideline because deep inheritance trees become fragile.

## Real-world analogy

Think of vehicle models. A car company designs a base platform - chassis, steering, brakes, dashboard. The sedan,
the hatchback and the SUV are each built *on top of* that platform: they inherit all of it and add or change a few
things (a bigger boot, a stronger suspension). When engineers improve the brakes on the platform, every model
gets better brakes. But you would never build a *trailer* on the car platform just because it also has wheels -
that is the wrong "is-a", and it is where inheritance goes bad.

## Visual explanation

```text
                 Object            toString(), equals(), hashCode()
                   ^
                   | extends
                 Person            name, describe()
                ^      ^
       extends  |      |  extends
          Student      Teacher     roll / subject
          describe()   describe()  <- @Override

 new Student("Ana", 7):
 +-----------------------------+
 | Object part                 |   built 1st
 | Person part:  name = "Ana"  |   built 2nd  (super(name))
 | Student part: roll = 7      |   built 3rd
 +-----------------------------+
```

## Code example

```java
class Account {
    private final String owner;
    protected double balance;

    Account(String owner, double balance) {
        this.owner = owner;
        this.balance = balance;
    }

    String getOwner() { return owner; }

    boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance) {
            return false;
        }
        balance -= amount;
        return true;
    }

    String summary() {
        return getOwner() + ": " + balance;
    }
}

class SavingsAccount extends Account {
    private final double interestRate;

    SavingsAccount(String owner, double balance, double interestRate) {
        super(owner, balance);
        this.interestRate = interestRate;
    }

    void addMonthlyInterest() {
        balance += balance * interestRate / 12;
    }

    @Override
    String summary() {
        return super.summary() + " (savings, " + (interestRate * 100) + "% p.a.)";
    }
}

class CheckingAccount extends Account {
    private final double overdraftLimit;

    CheckingAccount(String owner, double balance, double overdraftLimit) {
        super(owner, balance);
        this.overdraftLimit = overdraftLimit;
    }

    @Override
    boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance + overdraftLimit) {
            return false;
        }
        balance -= amount;
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        SavingsAccount s = new SavingsAccount("Rina", 12000, 0.06);
        CheckingAccount c = new CheckingAccount("Karim", 1000, 500);

        s.addMonthlyInterest();
        System.out.println(s.summary());
        System.out.println("Savings withdraw 20000: " + s.withdraw(20000));

        System.out.println("Checking withdraw 1400: " + c.withdraw(1400));
        System.out.println(c.summary());
        System.out.println("Is c an Account? " + (c instanceof Account));
    }
}
```

## Step-by-step walkthrough

1. `SavingsAccount` and `CheckingAccount` both extend `Account`, so they inherit `owner`, `balance`, `getOwner()`,
   `withdraw()` and `summary()` without repeating them.
2. Each subclass constructor first calls `super(owner, balance)` so the `Account` part is initialised by the class
   that owns those fields.
3. `addMonthlyInterest()` is new behaviour only savings accounts have. It can use `balance` directly because it is
   `protected`. `owner` is `private`, so subclasses use `getOwner()`.
4. `SavingsAccount.summary()` *extends* the parent's text using `super.summary()`: `Rina: 12060.0 (savings, 6.0%
   p.a.)`.
5. `CheckingAccount` *replaces* `withdraw` to allow an overdraft: 1400 is allowed because the limit is
   1000 + 500, leaving a balance of `-400.0`. The savings account keeps the strict parent rule and refuses 20000.
6. `c instanceof Account` is `true`: a checking account **is an** account.

## Another worked example

A library charges late fees. The receipt format must be the same for every item, but each kind of item has its own
daily fee. The parent fixes the format with a `final` method and lets subclasses change only the fee.

```java
class LibraryItem {
    private final String title;

    LibraryItem(String title) { this.title = title; }

    int feePerDay() { return 5; }

    final String receipt(int lateDays) {              // subclasses cannot change this
        return toString() + " late fee: " + (lateDays * feePerDay()) + " tk";
    }

    @Override
    public String toString() { return title; }        // replaces Object's version
}

class Dvd extends LibraryItem {
    Dvd(String title) { super(title); }

    @Override
    int feePerDay() { return 20; }
}

class NewReleaseDvd extends Dvd {                     // a third level
    NewReleaseDvd(String title) { super(title); }

    @Override
    int feePerDay() { return super.feePerDay() * 2; }

    @Override
    public String toString() { return super.toString() + " [new]"; }
}

public class Main {
    public static void main(String[] args) {
        LibraryItem[] items = { new LibraryItem("Java Book"), new Dvd("Matrix"), new NewReleaseDvd("Dune") };
        for (LibraryItem item : items) {
            System.out.println(item.receipt(3));
        }
    }
}
```

What is new here:

* `toString()` comes from `Object`. Overriding it changes what you see when the object is joined to a string.
* `receipt` is `final`, so no subclass can change the receipt format, but it still uses their `feePerDay()`.
* `NewReleaseDvd` builds on `Dvd`: `super.feePerDay()` returns 20, so its own fee is 40.
* The program prints `Java Book late fee: 15 tk`, `Matrix late fee: 60 tk` and `Dune [new] late fee: 120 tk`.

## Common mistakes

* **Overloading when you meant to override.** `boolean withdraw(int amount)` in the child does *not* override
  `withdraw(double)`; it adds a second method. `@Override` catches this at compile time.
* **Forgetting `super(...)`** when the parent has no no-arg constructor →
  `constructor Account in class Account cannot be applied to given types`.
* **Reducing visibility.** A `public` method cannot be overridden as `protected` or `private`.
* **Inheriting for code reuse only.** `Stack extends ArrayList` (a real JDK mistake with `java.util.Stack extends
  Vector`) exposes methods that break the stack's rules. If it is not a true "is-a", use composition.
* **Deep hierarchies.** Five levels of inheritance are hard to understand and change. Keep trees shallow.
* **Calling overridable methods from a constructor.** The child's override may run before the child's fields are
  initialised.

## Try it yourself

Three short drills. Write each one in the Playground, run it, then compare with the expected result.

1. **First subclass.** Write `Animal` with a method `eat()` that returns `"eating"`, and `Dog extends Animal` with no
   methods of its own. Print `new Dog().eat()`. *Expected:* `eating`.
2. **Parent constructor.** Write `Shape(String color)` and `Circle(String color, int radius)` that calls `super`. Print
   both values from a `Circle("red", 5)`. *Expected:* `red 5`.
3. **Extend, do not replace.** Write `Greeter` whose `greet()` returns `"Hello"`, and `PoliteGreeter` that overrides it
   to return the parent's text plus `", sir"`. *Expected:* `Hello, sir`.

Put `@Override` on every override and let the compiler check your spelling.

## Mini assignment

Model a small zoo: a `class Animal` with `name`, `age` and a method `String speak()` returning a generic text,
plus `String describe()` that uses `speak()`. Create `Dog`, `Cat` and `Cow` subclasses that override `speak()`,
and give `Dog` an extra method `fetch()`. Put one of each into an `Animal[]` array, loop over it and print
`describe()` for each. Then try to call `fetch()` through the `Animal` variable and read the compiler error -
the next lesson (polymorphism) explains exactly why it happens.

## Summary

* `class Child extends Parent` inherits the parent's non-private members; every class extends `Object`.
* Constructors run parent-first; call `super(...)` as the first statement when the parent needs arguments.
* Override with the same signature and mark it `@Override`; use `super.method()` to extend parent behaviour.
* `protected` shares with subclasses, `final` prevents extending/overriding, Java has single class inheritance.
* Use inheritance for true "is-a" relationships; prefer composition for "has-a".
* Next: polymorphism - treating different subclasses through one parent type.
