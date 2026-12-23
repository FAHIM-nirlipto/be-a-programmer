---
id: java-abstraction
title: Abstraction and Abstract Classes
module: java-abstraction
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [java-polymorphism]
objectives:
  - Explain abstraction as "show what, hide how".
  - Declare abstract classes and abstract methods, and implement them in concrete subclasses.
  - Use the template method pattern to fix the steps of an algorithm while letting subclasses fill in details.
  - Recognise sealed classes (Java 17+) as a way to restrict which classes may extend a type.
challenges: [java-abstraction-ch-payment-template]
quiz:
  - type: choice
    question: What happens if you write `new Shape()` where Shape is declared `abstract class Shape`?
    options:
      - "It creates a Shape with default values"
      - "Compile error - an abstract class cannot be instantiated"
      - "It throws an exception at runtime"
      - "It creates a random subclass"
    answer: 1
    explanation: Abstract classes are incomplete by design; you can only create objects of concrete subclasses.
  - type: choice
    question: A class extends an abstract class but does not implement one of its abstract methods. What must be true?
    options:
      - "Nothing, it compiles fine as a normal class"
      - "The class itself must also be declared abstract"
      - "The method is automatically implemented to return null"
      - "The class must be final"
    answer: 1
    explanation: A concrete class must implement every inherited abstract method. Otherwise it is still incomplete and must be abstract.
  - type: output
    question: What does this print?
    code: |
      abstract class Report {
          final void print() {
              System.out.print("[" + title() + "]");
          }
          abstract String title();
      }
      class SalesReport extends Report {
          String title() { return "Sales"; }
      }
      // in main:
      new SalesReport().print();
    answer: "[Sales]"
    explanation: print() is concrete and final in the parent; it calls the abstract title(), which is supplied by SalesReport at runtime.
  - type: choice
    question: Which can an abstract class have that an interface cannot?
    options:
      - "Methods with bodies"
      - "Instance fields holding per-object state and constructors"
      - "Static methods"
      - "Public methods"
    answer: 1
    explanation: Interfaces can have default and static methods with bodies, but no per-object state and no constructors. Abstract classes can have both.
  - type: output
    question: What does this print?
    code: |
      abstract class Animal {
          Animal() { System.out.print("A"); }
          abstract String sound();
          void speak() { System.out.print(sound()); }
      }
      class Dog extends Animal {
          Dog() { System.out.print("D"); }
          String sound() { return "Woof"; }
      }
      // in main:
      new Dog().speak();
    answer: "ADWoof"
    explanation: An abstract class cannot be instantiated, but its constructor still runs first whenever a subclass object is created - so "A", then "D". speak() then calls the abstract sound(), which Dog supplies.
  - type: choice
    question: In the template method pattern, why is the template method (such as `export()`) usually declared `final`?
    options:
      - "Because abstract classes may only contain final methods"
      - "So that subclasses can change the individual steps but cannot reorder or skip the fixed workflow"
      - "Because final methods run faster than abstract ones"
      - "So that the method can be called without creating an object"
    answer: 1
    explanation: The whole point of the pattern is that the workflow lives in one place. final stops a subclass from overriding the skeleton; it can only fill in the abstract steps and optional hooks.
exercise:
  prompt: >
    `Employee` is abstract with an abstract method `double monthlyPay()`. Implement the two concrete subclasses so
    the program prints `Rafi: 40000.0` (salaried, salary 40000) and `Mina: 24000.0` (hourly, 160 hours at 150).
    The starter does not compile because the subclasses do not implement the abstract method.
  language: java
  starter: |
    abstract class Employee {
        private final String name;

        Employee(String name) { this.name = name; }

        String getName() { return name; }

        abstract double monthlyPay();

        String payslip() {
            return name + ": " + monthlyPay();
        }
    }

    class SalariedEmployee extends Employee {
        private final double salary;
        SalariedEmployee(String name, double salary) { super(name); this.salary = salary; }
    }

    class HourlyEmployee extends Employee {
        private final int hours;
        private final double rate;
        HourlyEmployee(String name, int hours, double rate) { super(name); this.hours = hours; this.rate = rate; }
    }

    public class Main {
        public static void main(String[] args) {
            Employee[] staff = { new SalariedEmployee("Rafi", 40000), new HourlyEmployee("Mina", 160, 150) };
            for (Employee e : staff) {
                System.out.println(e.payslip());
            }
        }
    }
  expectedOutput: |
    Rafi: 40000.0
    Mina: 24000.0
  hint: Each subclass needs `@Override double monthlyPay() { ... }` - the salaried one returns salary, the hourly one returns hours * rate.
  solution: |
    abstract class Employee {
        private final String name;

        Employee(String name) { this.name = name; }

        String getName() { return name; }

        abstract double monthlyPay();

        String payslip() {
            return name + ": " + monthlyPay();
        }
    }

    class SalariedEmployee extends Employee {
        private final double salary;
        SalariedEmployee(String name, double salary) { super(name); this.salary = salary; }

        @Override
        double monthlyPay() { return salary; }
    }

    class HourlyEmployee extends Employee {
        private final int hours;
        private final double rate;
        HourlyEmployee(String name, int hours, double rate) { super(name); this.hours = hours; this.rate = rate; }

        @Override
        double monthlyPay() { return hours * rate; }
    }

    public class Main {
        public static void main(String[] args) {
            Employee[] staff = { new SalariedEmployee("Rafi", 40000), new HourlyEmployee("Mina", 160, 150) };
            for (Employee e : staff) {
                System.out.println(e.payslip());
            }
        }
    }
---

## Why it matters

In the polymorphism lesson, the base class `Payment` had a `fee()` that returned 0 and a `Shape` had an `area()`
returning 0. Those were fake answers: a generic "shape" has no area, and a generic payment does not exist. A new
developer could create `new Shape()` by accident and get silently wrong results. **Abstraction** lets you say
"every shape *must* be able to compute its area, but only concrete shapes know how" - and the compiler then forces
every subclass to provide it. Abstract base classes appear throughout real code bases and frameworks, often as the
**template method pattern**: the framework fixes the overall workflow, and you plug in the specific steps.

## The simple explanation

**Abstraction** means exposing *what* something does while hiding *how* it does it. You already use it: you call
`list.sort()` or `System.out.println()` without knowing their internals. In class design, Java gives you two tools
for it - abstract classes (this lesson) and interfaces (next lesson).

An **abstract class** is a class marked `abstract`:

* It **cannot be instantiated** - `new Shape()` is a compile error.
* It can declare **abstract methods**: a signature with no body, ending in `;`.
* It can also have normal fields, constructors and fully implemented methods.
* A **concrete** (non-abstract) subclass **must implement every abstract method**, or the compiler refuses.

```java norun
abstract class Shape {
    private final String name;
    Shape(String name) { this.name = name; }      // constructors are allowed

    abstract double area();                       // no body: subclasses decide

    String describe() {                           // normal method using the abstract one
        return name + " with area " + area();
    }
}

class Circle extends Shape {
    private final double r;
    Circle(double r) { super("Circle"); this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}
```

**Template method pattern.** A concrete (often `final`) method in the abstract class defines the fixed sequence of
steps, and calls abstract "hook" methods for the parts that vary. Subclasses cannot change the order, only the
steps. This keeps shared rules (validation, logging, auditing) in one place.

**When to use an abstract class:** when related classes share **state and code** (fields, constructors, helper
methods) *and* a common contract. If you only need a contract, an interface is usually better.

**Sealed classes (Java 17+).** Sometimes you want to say "a `Shape` is exactly a `Circle`, a `Square` or a
`Triangle` - nothing else". `sealed abstract class Shape permits Circle, Square, Triangle {}` restricts which
classes may extend it; each permitted subclass must be `final`, `sealed` or `non-sealed`. The compiler then knows
the full list, which pairs nicely with pattern matching in `switch` (Java 21). You will not need sealed types often
as a beginner, but you will see them in modern code.

## Real-world analogy

A job application form is an abstract class. The organisation fixes the structure - personal details, education,
experience, signature, always in that order - and some sections are already printed (the concrete methods). But the
"Statement of purpose" box is empty: every applicant *must* fill it in, and each one writes something different.
An empty, unsigned form is not an application; you cannot submit it (you cannot instantiate an abstract class).
Only a completed form - a concrete subclass - counts.

## Visual explanation

```text
            abstract class DataExporter
            +------------------------------------------+
            | final export()  <- template, fixed order |
            |    1. header()       (abstract)          |
            |    2. for each row: formatRow(row) (abs) |
            |    3. footer()       (concrete, default) |
            +------------------------------------------+
                     ^                     ^
                     |                     |
          CsvExporter                JsonExporter
          header(), formatRow()      header(), formatRow(), footer() override

   new DataExporter()  -> compile error (abstract)
```

## Code example

```java
abstract class DataExporter {
    private int rowsWritten;

    // Template method: the algorithm's skeleton cannot be changed by subclasses
    final String export(String[][] rows) {
        StringBuilder out = new StringBuilder();
        out.append(header());
        for (String[] row : rows) {
            out.append(formatRow(row));
            rowsWritten++;
        }
        out.append(footer());
        return out.toString();
    }

    abstract String header();
    abstract String formatRow(String[] row);

    String footer() {                       // hook with a default; may be overridden
        return "";
    }

    int getRowsWritten() { return rowsWritten; }
}

class CsvExporter extends DataExporter {
    @Override
    String header() { return "name,city\n"; }

    @Override
    String formatRow(String[] row) { return row[0] + "," + row[1] + "\n"; }
}

class JsonExporter extends DataExporter {
    private boolean first = true;

    @Override
    String header() { return "[\n"; }

    @Override
    String formatRow(String[] row) {
        String sep = first ? "" : ",\n";
        first = false;
        return sep + "  {\"name\": \"" + row[0] + "\", \"city\": \"" + row[1] + "\"}";
    }

    @Override
    String footer() { return "\n]\n"; }
}

public class Main {
    public static void main(String[] args) {
        String[][] people = { {"Rina", "Dhaka"}, {"Arif", "Sylhet"} };

        DataExporter[] exporters = { new CsvExporter(), new JsonExporter() };
        for (DataExporter ex : exporters) {
            System.out.print(ex.export(people));
            System.out.println("(" + ex.getRowsWritten() + " rows)");
        }
    }
}
```

## Step-by-step walkthrough

1. `DataExporter` is abstract: it owns shared state (`rowsWritten`) and the fixed workflow `export()`, but cannot
   format anything itself.
2. `export()` is `final`, so no subclass can reorder the steps or forget to count rows. It calls `header()`,
   `formatRow()` for each row, and `footer()`.
3. `header()` and `formatRow()` are abstract - every exporter is *forced* to supply them. `footer()` has a default
   (empty) body, so subclasses override it only if they need to.
4. `CsvExporter` implements the two required steps. `JsonExporter` implements them and also overrides `footer()`,
   using its own private field to place commas correctly.
5. In `main`, both exporters are used through the abstract type `DataExporter` - polymorphism again. The output is
   a CSV block and a JSON block, each followed by `(2 rows)`.
6. Adding an `XmlExporter` means writing one new subclass; the counting logic and step order come for free.

## Another worked example

The exporter showed a template method. This example shows the other everyday use of an abstract class: a family of
bank accounts that share **state and a constructor**, where one rule (the monthly fee) differs per account type.
It also shows that an abstract class may extend another abstract class without finishing the job.

```java
abstract class Account {
    private final String owner;
    protected double balance;

    Account(String owner, double balance) {          // runs for every subclass through super(...)
        this.owner = owner;
        this.balance = balance;
    }

    abstract double monthlyFee();                    // each account type decides

    void closeMonth() {                              // shared rule, written once
        double fee = monthlyFee();
        balance -= fee;
        System.out.println(owner + ": fee " + fee + ", balance " + balance);
    }
}

abstract class SavingsAccount extends Account {      // still abstract: monthlyFee() is not implemented here
    SavingsAccount(String owner, double balance) { super(owner, balance); }

    void addInterest() { balance += balance * 0.01; }
}

class StudentSavings extends SavingsAccount {
    StudentSavings(String owner, double balance) { super(owner, balance); }
    @Override double monthlyFee() { return 0; }
}

class PremiumSavings extends SavingsAccount {
    PremiumSavings(String owner, double balance) { super(owner, balance); }
    @Override double monthlyFee() { return balance >= 50000 ? 0 : 200; }
}

public class Main {
    public static void main(String[] args) {
        SavingsAccount[] accounts = { new StudentSavings("Tania", 8000), new PremiumSavings("Karim", 30000) };
        for (SavingsAccount a : accounts) {
            a.addInterest();
            a.closeMonth();
        }
    }
}
```

What is new here:

* **An abstract class has a real constructor.** You can never write `new Account(...)`, yet `Account`'s constructor
  runs for every concrete account, because each subclass constructor calls `super(owner, balance)`. That is how
  the shared fields get initialised in one place.
* **An abstract class can extend an abstract class.** `SavingsAccount` adds `addInterest()` but leaves
  `monthlyFee()` open, so it must stay `abstract`. Only the classes at the bottom of the tree are concrete.
* **An abstract method can use inherited state.** `PremiumSavings.monthlyFee()` reads the `protected` field
  `balance` to decide the fee - the parent does not need to know the rule, it just calls `monthlyFee()`.
* `closeMonth()` stores the fee in a local variable first. Calling `monthlyFee()` twice would be risky, because the
  balance changes between the two calls.
* The output is `Tania: fee 0.0, balance 8080.0` and `Karim: fee 200.0, balance 30100.0` (1% interest first, then
  the fee).

## Common mistakes

* **Trying to instantiate an abstract class.** Create a concrete subclass instead (or an anonymous class, which
  you will see later).
* **Giving an abstract method a body**, or forgetting `abstract` on a body-less method - both are compile errors.
* **Forgetting to implement an abstract method.** The error reads `Circle is not abstract and does not override
  abstract method area() in Shape`. Implement it, or mark the subclass abstract.
* **Making a class abstract "just in case".** If it has no abstract methods and should be usable on its own, keep
  it concrete.
* **Huge abstract base classes.** A parent full of unrelated helper methods couples every subclass to it. Keep
  abstract classes focused, and prefer interfaces for pure contracts.
* **Calling abstract methods from the constructor.** The subclass's fields are not initialised yet at that moment.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **A new shape.** Take the `Shape` and `Circle` classes from the simple explanation and add a concrete class
   `Square` (side 4). Print `new Square(4).describe()`. *Expected:* `Square with area 16.0`.
2. **Two discounts.** Write an abstract class `Discount` with an abstract method `double apply(double price)` and
   a concrete method `String label(double price)` that returns `price + " -> " + apply(price)`. Add
   `PercentDiscount` (computes `price - price * percent / 100`) and `FlatDiscount` (computes `price - amount`).
   Print the label of a 10 percent discount and of a flat 50 discount for the price 400. *Expected:*
   `400.0 -> 360.0` and `400.0 -> 350.0`.
3. **A third exporter.** Add a `TsvExporter` to the code example that separates the two columns with a tab
   (`"\t"`) instead of a comma, and put it into the `exporters` array. Do not touch `DataExporter`.
   *Expected:* three more lines - `name`/`city`, `Rina`/`Dhaka` and `Arif`/`Sylhet`, each pair separated by a tab -
   followed by `(2 rows)`.

If the compiler complains that a class "is not abstract and does not override abstract method", read the method
name in the message - it tells you exactly which step you still owe.

## Mini assignment

Build an abstract class `Game` with a `final void play()` template method that calls `start()`, then `takeTurn(int
turn)` for turns 1 to 3, then `end()`. Make `start`, `takeTurn` and `end` abstract. Write two concrete games, such as
`DiceGame` (each turn prints a fixed "rolled" value from an array) and `QuizGame` (each turn prints a question).
Play both from a `Game[]` array. Then try to remove one method implementation from a subclass and read the compiler
error carefully.

## Summary

* Abstraction = show what, hide how. Abstract classes and interfaces are Java's tools for it.
* An `abstract` class cannot be instantiated; it may contain abstract methods (no body), fields, constructors and
  concrete methods.
* Concrete subclasses must implement every abstract method.
* The template method pattern fixes the workflow in a `final` method and lets subclasses fill in steps.
* `sealed ... permits` (Java 17+) limits which classes may extend a type.
* Next: interfaces - pure contracts that a class can implement many of.
