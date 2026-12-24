---
id: java-constructors
title: Constructors - Valid Objects from Day One
module: java-constructors
order: 1
difficulty: beginner
minutes: 30
language: java
prerequisites: [java-classes-objects]
objectives:
  - Write constructors that initialise every field an object needs.
  - Use this to distinguish fields from parameters with the same name.
  - Overload constructors and chain them with this(...).
  - Validate arguments in a constructor so invalid objects can never exist.
challenges: [java-constructors-ch-predict-constructor-chain]
quiz:
  - type: choice
    question: When does Java give your class a no-argument "default" constructor automatically?
    options:
      - "Always"
      - "Only when you write no constructor at all"
      - "Only when all fields are public"
      - "Never - you must always write one"
    answer: 1
    explanation: The compiler adds an invisible no-arg constructor only if the class declares no constructors. As soon as you write any constructor, it is gone.
  - type: output
    question: What does this print?
    code: |
      class Item {
          String name;
          Item(String name) {
              name = name;
          }
      }
      // in main:
      System.out.println(new Item("pen").name);
    answer: "null"
    explanation: Without this., both names refer to the PARAMETER, so the field is never set and keeps its default null. Write this.name = name;
  - type: output
    question: What does this print?
    code: |
      class Box {
          int w, h;
          Box() { this(1, 1); System.out.print("A"); }
          Box(int w, int h) { this.w = w; this.h = h; System.out.print("B"); }
      }
      // in main:
      new Box();
    answer: "BA"
    explanation: Box() first delegates to Box(1, 1), which prints B, then control returns and A is printed.
  - type: choice
    question: Where must a call to this(...) appear inside a constructor?
    options: ["Anywhere", "As the very first statement", "As the last statement", "Only inside an if"]
    answer: 1
    explanation: this(...) (and super(...)) must be the first statement of a constructor - the object must be initialised by the other constructor before anything else happens.
  - type: output
    question: What does this print?
    code: |
      class Counter {
          int value = 5;
          Counter() { value += 10; }
          Counter(int extra) { this(); value += extra; }
      }
      // in main:
      System.out.println(new Counter(2).value);
    answer: "17"
    explanation: The field initialiser sets 5, then Counter() adds 10, and finally the rest of Counter(int) adds 2. The initialiser runs only once, not once per constructor in the chain.
  - type: choice
    question: A class declares only `User(String email)` and that constructor rejects a blank email. What is the result of `new User()`?
    options:
      - "A User with a null email"
      - "A compile error, because no no-argument constructor exists"
      - "An IllegalArgumentException at runtime"
      - "A User with an empty email"
    answer: 1
    explanation: Writing any constructor removes the free default one, so the compiler rejects the call before the program can run. That is exactly how a class forces callers to supply the data.
exercise:
  prompt: >
    Give `Product` a constructor `Product(String name, double price)` that sets both fields, and a second
    constructor `Product(String name)` that chains to it with a default price of 100. `main` already uses both;
    it should print `Pen costs 25.0` and `Notebook costs 100.0`. Fix the class so the program compiles and prints
    that.
  language: java
  starter: |
    class Product {
        String name;
        double price;
        // TODO: add the two constructors
    }

    public class Main {
        public static void main(String[] args) {
            Product a = new Product("Pen", 25);
            Product b = new Product("Notebook");
            System.out.println(a.name + " costs " + a.price);
            System.out.println(b.name + " costs " + b.price);
        }
    }
  expectedOutput: |
    Pen costs 25.0
    Notebook costs 100.0
  hint: In the two-parameter constructor use this.name = name; and this.price = price;. The one-parameter constructor's only line is this(name, 100);
  solution: |
    class Product {
        String name;
        double price;

        Product(String name, double price) {
            this.name = name;
            this.price = price;
        }

        Product(String name) {
            this(name, 100);
        }
    }

    public class Main {
        public static void main(String[] args) {
            Product a = new Product("Pen", 25);
            Product b = new Product("Notebook");
            System.out.println(a.name + " costs " + a.price);
            System.out.println(b.name + " costs " + b.price);
        }
    }
---

## Why it matters

In the last lesson you created objects and then filled their fields one by one:
`acc = new BankAccount(); acc.owner = "Rina";`. Forget one line and you have an account with no owner - an object in
an invalid state that may crash much later, far away from the mistake. **Constructors** solve this: they run
exactly once, at the moment of creation, and can insist on getting everything the object needs. In professional
code - and in frameworks like Spring, which injects dependencies through constructors - the constructor is the
gatekeeper that guarantees every object starts life valid.

## The simple explanation

A **constructor** is a special method that runs when you write `new`. It:

* has **exactly the same name as the class**,
* has **no return type** (not even `void`),
* usually assigns the fields from its parameters.

```java norun
class Student {
    String name;
    int year;

    Student(String name, int year) {   // constructor
        this.name = name;              // this.name = the field, name = the parameter
        this.year = year;
    }
}

Student s = new Student("Nadia", 2);   // arguments go straight to the constructor
```

**`this`** means "the object being built (or used) right now". When a parameter has the same name as a field, the
parameter *shadows* the field; `this.name` explicitly picks the field.

**Default constructor.** If you write no constructor at all, Java adds an invisible one with no parameters that
does nothing. The moment you write *any* constructor, that free one disappears - `new Student()` then fails to
compile unless you write a no-arg constructor yourself.

**Overloading constructors.** A class can have several constructors with different parameter lists, giving callers
convenient options. To avoid repeating code, one constructor can call another with **`this(...)`** - which must be
the **first statement**:

```java norun
Student(String name) {
    this(name, 1);       // delegate: a new student starts in year 1
}
```

**Validation.** Because every object passes through a constructor, it is the perfect place to reject bad data. Throw
an `IllegalArgumentException` (exceptions are covered in detail later) and the object is never created:

```java norun
if (year < 1 || year > 4) {
    throw new IllegalArgumentException("year must be 1-4, got " + year);
}
```

**Initialisation order** when you call `new`: memory is allocated and fields get defaults (`0`, `null`...), field
initialisers like `int count = 10;` run, then the constructor body runs.

## Real-world analogy

A constructor is the registration desk at a hospital. You cannot just wander into a ward: the desk asks for your
name, age and reason for visiting, checks that the information makes sense, prints your wristband and only then
lets you in. Every patient inside therefore has a valid wristband. Overloaded constructors are different desks -
an emergency desk that only needs your name (and fills in "unknown" for the rest) and a regular desk that asks
for everything - but both end up using the same wristband printer (`this(...)`).

## Visual explanation

```text
 new Account("Rina", 500)
        |
        v
 1. allocate object, fields = defaults     owner=null  balance=0.0  id=0
 2. run field initialisers                 currency="BDT"
 3. constructor Account(String, double)
        |-- validate arguments  (throw -> object never exists)
        |-- this.owner = owner
        |-- this.balance = balance
 4. reference returned to caller  --->  acc
```

## Code example

```java
class Account {
    String owner;
    double balance;
    String currency = "BDT";          // field initialiser
    final int id;                     // final: must be set exactly once, in the constructor

    static int nextId = 1;            // shared by all accounts

    Account(String owner, double openingBalance) {
        if (owner == null || owner.isBlank()) {
            throw new IllegalArgumentException("owner is required");
        }
        if (openingBalance < 0) {
            throw new IllegalArgumentException("opening balance cannot be negative");
        }
        this.owner = owner;
        this.balance = openingBalance;
        this.id = nextId++;
    }

    Account(String owner) {
        this(owner, 0);               // reuse the main constructor
    }

    @Override
    public String toString() {
        return "#" + id + " " + owner + ": " + balance + " " + currency;
    }
}

public class Main {
    public static void main(String[] args) {
        Account a = new Account("Rina", 2500);
        Account b = new Account("Karim");
        System.out.println(a);
        System.out.println(b);

        try {
            Account bad = new Account("Sumi", -100);
            System.out.println(bad);
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}
```

## Step-by-step walkthrough

1. `new Account("Rina", 2500)` allocates the object (`owner = null`, `balance = 0.0`), runs the field initialiser
   (`currency = "BDT"`), then the two-parameter constructor.
2. The constructor validates first. Only when the data is valid does it assign the fields. `this.id = nextId++`
   gives the object id 1 and moves the shared counter to 2.
3. `id` is `final`: the compiler checks that every constructor assigns it exactly once and that nobody can change
   it later.
4. `new Account("Karim")` calls the one-parameter constructor, whose first statement `this(owner, 0)` jumps into
   the main constructor - the validation and id logic live in one place only. Karim gets id 2.
5. `new Account("Sumi", -100)` fails validation and throws. The object is never handed out; the `try/catch`
   (covered in the exceptions module) prints `Rejected: opening balance cannot be negative`.

## Another worked example

A food delivery app lets a customer press "order again": the new order must start with the same items and address as
an old one, but changing it must not change the old order. A **copy constructor** - a constructor that takes another
object of the same class - does this cleanly.

```java
class Order {
    String address;
    String[] items;
    int tip;

    Order(String address, String[] items, int tip) {
        if (items == null || items.length == 0) {
            throw new IllegalArgumentException("an order needs at least one item");
        }
        this.address = address;
        this.items = items.clone();                   // keep our own copy of the array
        this.tip = tip;
    }

    Order(Order other) {                              // copy constructor
        this(other.address, other.items, 0);          // same address and items, no tip yet
    }
}

public class Main {
    public static void main(String[] args) {
        Order first = new Order("Mirpur 10", new String[] {"biryani", "borhani"}, 30);
        Order again = new Order(first);
        again.items[0] = "tehari";

        System.out.println(first.items[0] + " tip=" + first.tip);
        System.out.println(again.items[0] + " tip=" + again.tip + " to " + again.address);
    }
}
```

What is new here:

* A constructor parameter can have the class's own type. `Order(Order other)` reads the fields of an existing object.
* The copy constructor chains with `this(...)`, so the "at least one item" rule also protects copied orders.
* `items.clone()` creates a new array. Without it both orders would share one array, and editing `again` would also
  edit `first`.
* The program prints `biryani tip=30` and then `tehari tip=0 to Mirpur 10`.

## Common mistakes

* **Adding a return type.** `void Account(String owner) { ... }` is a *method* named Account, not a constructor.
  Your fields silently stay at their defaults.
* **`name = name;` without `this`.** The parameter is assigned to itself; the field stays `null`.
* **Losing the default constructor.** After you add `Account(String owner)`, `new Account()` stops compiling.
  Add an explicit no-arg constructor only if it makes sense for the object to exist without data.
* **`this(...)` not first.** Any statement before it is a compile error.
* **Copy-pasted constructor bodies.** If two constructors repeat the same assignments, chain them with `this(...)`.
* **Doing heavy work in a constructor.** Opening network connections or reading big files in a constructor makes
  objects slow and hard to test. Keep constructors about *initialising state*.

## Try it yourself

Three short drills. Write each one in the Playground, run it, then compare with the expected result.

1. **Book label.** Write a `Book` class with fields `title` and `pages`, set by a constructor. Create
   `new Book("Java Basics", 250)` and print both fields on one line. *Expected:* `Java Basics (250 pages)`.
2. **Chained defaults.** Write a `Coffee` class with a constructor `Coffee(String size, int sugar)` and a no-argument
   constructor that chains to it with `"medium"` and `1`. Print `new Coffee()`'s fields. *Expected:* `medium 1`.
3. **Guard the door.** Write a `Person` class whose constructor rejects an age below 0 with an
   `IllegalArgumentException` saying `bad age: -1`. Create one inside `try/catch` and print the message.
   *Expected:* `bad age: -1`.

If a field prints as `null` or `0`, check for a missing `this.` first.

## Mini assignment

Write a class `Rectangle` with `width` and `height` (both `double`, both `final`). Provide three constructors: one
taking both sides, one taking a single side (a square, chained with `this(...)`), and a no-arg constructor that
makes a 1 × 1 square. Reject zero or negative sides with an `IllegalArgumentException`. Add `area()`,
`perimeter()` and `toString()`. In `main`, create one rectangle with each constructor and print them, then try
`new Rectangle(-2, 3)` inside a `try/catch` and print the error message.

## Summary

* A constructor has the class's name, no return type, and runs once when `new` creates the object.
* Use `this.field = parameter` when names clash; `this` is the current object.
* Java supplies a no-arg constructor only when you write none.
* Overload constructors for convenience and chain them with `this(...)` as the first statement.
* Validate in the constructor so invalid objects can never exist; `final` fields must be assigned there.
* Next: encapsulation - keeping fields private so objects stay valid *after* construction too.
