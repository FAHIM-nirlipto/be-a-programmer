---
id: java-classes-objects
title: Classes and Objects
module: java-classes-objects
order: 1
difficulty: beginner
minutes: 35
language: java
prerequisites: [java-stringbuilder]
objectives:
  - Explain the difference between a class (a blueprint) and an object (an instance).
  - Define fields and instance methods, create objects with new and call their methods.
  - Explain references, null and what happens when two variables point to the same object.
  - Override toString and recognise when a record (Java 16+) is a good fit.
challenges: [java-classes-objects-ch-rectangle, java-classes-objects-ch-debug-null-customer]
quiz:
  - type: choice
    question: Which statement best describes the relationship between a class and an object?
    options:
      - "They are two words for the same thing"
      - "A class is a blueprint; an object is a concrete thing built from it, with its own field values"
      - "An object is a blueprint; a class is built from it"
      - "A class can only ever produce one object"
    answer: 1
    explanation: One class (Car) can produce many objects (your car, my car), each with its own state.
  - type: output
    question: What does this print?
    code: |
      class Counter { int value; }
      // in main:
      Counter a = new Counter();
      Counter b = a;
      b.value = 5;
      System.out.println(a.value);
    answer: "5"
    explanation: b = a copies the reference, not the object. Both variables point to the same Counter, so a.value is 5.
  - type: choice
    question: What happens when you call a method on a variable that holds null?
    options:
      - "Nothing; the call is skipped"
      - "The method runs with default values"
      - "A NullPointerException is thrown at runtime"
      - "The compiler always refuses to compile it"
    answer: 2
    explanation: null means "no object". There is nothing to call the method on, so the JVM throws NullPointerException.
  - type: output
    question: What does this print?
    code: |
      record Point(int x, int y) {}
      // in main:
      Point p = new Point(3, 4);
      System.out.println(p.x() + p.y() + " " + p);
    answer: "7 Point[x=3, y=4]"
    explanation: A record generates accessor methods x() and y() and a readable toString. 3 + 4 = 7 is computed before the String is joined.
  - type: output
    question: What does this print?
    code: |
      class Box { int value; }

      public class Main {
          static void change(Box box) {
              box.value = 10;
              box = new Box();
              box.value = 99;
          }

          public static void main(String[] args) {
              Box b = new Box();
              change(b);
              System.out.println(b.value);
          }
      }
    answer: "10"
    explanation: The method receives a copy of the reference. It can change the shared object, but pointing its own parameter at a new Box does not affect b.
  - type: choice
    question: A class has the field `String city;` and you never assign it. What does a new object hold there?
    options: ['An empty String ""', "null", '"city"', "The code does not compile"]
    answer: 1
    explanation: Fields of reference types start as null. Calling a method on it, such as city.length(), throws NullPointerException.
exercise:
  prompt: >
    Add an instance method `double average()` to the `Student` class that returns the average of its three
    marks, then print `Mitu: 81.0` using the object's name and average. The starter prints the marks' sum.
  language: java
  starter: |
    class Student {
        String name;
        int m1, m2, m3;

        int total() {
            return m1 + m2 + m3;
        }
    }

    public class Main {
        public static void main(String[] args) {
            Student s = new Student();
            s.name = "Mitu";
            s.m1 = 75;
            s.m2 = 88;
            s.m3 = 80;
            System.out.println(s.name + ": " + s.total());
        }
    }
  expectedOutput: "Mitu: 81.0"
  hint: Inside the class, average() can call total() and divide by 3.0 to avoid integer division. Then print s.average().
  solution: |
    class Student {
        String name;
        int m1, m2, m3;

        int total() {
            return m1 + m2 + m3;
        }

        double average() {
            return total() / 3.0;
        }
    }

    public class Main {
        public static void main(String[] args) {
            Student s = new Student();
            s.name = "Mitu";
            s.m1 = 75;
            s.m2 = 88;
            s.m3 = 80;
            System.out.println(s.name + ": " + s.average());
        }
    }
---

## Why it matters

Up to now your data lived in loose variables and parallel arrays: `names[]`, `prices[]`, `stock[]`. Keeping them
in sync is fragile - sort one array and forget the others, and every product has the wrong price. Real systems
talk about *things*: a Student, an Order, a BankAccount, an Invoice. **Object-oriented programming (OOP)** lets you
bundle the data of a thing and the operations on it into one unit. Every Java framework you will use - Spring,
Hibernate, JUnit - is built on classes and objects, and an entity like `Customer` in a Spring Boot API is just a
class like the ones you write today.

## The simple explanation

A **class** is a blueprint that describes:

* **Fields** (also called attributes or *state*): the data each object holds - `name`, `balance`.
* **Methods** (*behaviour*): what an object can do - `deposit()`, `describe()`.

An **object** is one concrete *instance* created from the class with `new`. Each object has its own copy of the
fields.

```java norun
class Book {
    String title;          // fields
    int pages;

    boolean isLong() {     // instance method - uses this object's fields
        return pages > 300;
    }
}

Book b = new Book();       // create an object
b.title = "Clean Code";    // set its fields with the dot operator
b.pages = 464;
System.out.println(b.isLong());   // call a method on it -> true
```

Fields get default values (`0`, `false`, `null`) when the object is created. Instance methods have **no `static`**
- they always run *on* a particular object and can use its fields directly. Inside a method, the keyword `this`
refers to the current object.

**References.** A variable of a class type does not contain the object; it holds a **reference** - like an
address - to an object on the heap. Consequences:

* `Book x = b;` copies the address. `x` and `b` are two names for the same object.
* `x == b` asks "same object?"; for content comparison classes provide `equals` (you will meet it again later).
* A reference can be **`null`**, meaning "points to no object". Calling a method on `null` throws a
  **`NullPointerException`** - the most famous Java runtime error.

**`toString()`.** Printing an object calls its `toString()` method. Without your own version you get something
like `Book@1b6d3586`. Define it to get readable output (the `@Override` annotation is explained in the inheritance
module):

```java norun
@Override
public String toString() {
    return title + " (" + pages + " pages)";
}
```

**Records (Java 16+).** For classes that only *carry data*, Java offers a compact form:
`record Point(int x, int y) {}`. The compiler generates the fields (final), a constructor, accessor methods `x()`
and `y()`, `equals`, `hashCode` and `toString`. Records are immutable and perfect for values such as coordinates,
money amounts or API responses. Use a normal class when the object has changing state and real behaviour.

## Real-world analogy

A class is the architect's plan for a flat; objects are the actual flats built from it. Every flat built from the
same plan has the same rooms (fields) and the same features (methods), but each has its own furniture and its own
owner (field values). Painting the kitchen in flat 3B does not change flat 5A. A reference is the flat's
**address written on a piece of paper**: if you copy the address for a friend, you both have papers pointing to
the same flat - if your friend repaints it, you will see the new colour. `null` is a piece of paper with no
address on it; trying to visit it fails.

## Visual explanation

```text
  STACK (variables)                 HEAP (objects)
 +-------------------+          +-------------------------+
 | b   ref ----------+--------> | Book                    |
 | x   ref ----------+--------> |   title = "Clean Code"  |
 +-------------------+          |   pages = 464           |
 | c   ref -------+  |          +-------------------------+
 +----------------|--+          +-------------------------+
                  +-----------> | Book                    |
 | n   null (no arrow)          |   title = "Refactoring" |
                                |   pages = 448           |
                                +-------------------------+
  n.isLong()  -> NullPointerException
```

## Code example

```java
class BankAccount {
    String owner;
    double balance;

    void deposit(double amount) {
        balance += amount;
    }

    boolean withdraw(double amount) {
        if (amount > balance) {
            return false;
        }
        balance -= amount;
        return true;
    }

    @Override
    public String toString() {
        return owner + " has " + balance + " tk";
    }
}

record Point(int x, int y) {
    double distanceFromOrigin() {
        return Math.sqrt(x * x + y * y);
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount rina = new BankAccount();
        rina.owner = "Rina";
        rina.deposit(5000);

        BankAccount karim = new BankAccount();
        karim.owner = "Karim";
        karim.deposit(1200);

        System.out.println(rina);
        System.out.println(karim);
        System.out.println("Karim withdraws 2000: " + karim.withdraw(2000));

        BankAccount alias = rina;          // same object, second name
        alias.deposit(1000);
        System.out.println(rina);          // Rina sees the change
        System.out.println("Same object? " + (alias == rina));

        BankAccount nobody = null;
        if (nobody != null) {
            nobody.deposit(10);
        } else {
            System.out.println("No account - skipping deposit");
        }

        Point p = new Point(3, 4);
        System.out.println(p + " distance " + p.distanceFromOrigin());
        System.out.println("Equal points? " + p.equals(new Point(3, 4)));
    }
}
```

## Step-by-step walkthrough

1. `class BankAccount` declares two fields and three methods. It is not `public` because only one public class
   (`Main`) is allowed per file.
2. `new BankAccount()` creates an object on the heap with `owner = null` and `balance = 0.0`; `rina` holds a
   reference to it. `rina.deposit(5000)` runs `deposit` *on Rina's object*, so only her balance changes.
3. `karim` is a second, independent object. Printing either one calls our `toString()`.
4. `karim.withdraw(2000)` returns `false` because 2000 > 1200 - the method protects the object from going
   negative.
5. `alias = rina` copies the reference. Depositing through `alias` changes the single shared object, so printing
   `rina` shows 6000.0, and `alias == rina` is `true`.
6. Checking `nobody != null` before using it avoids a `NullPointerException`.
7. The record `Point` gets `x()`, `y()`, `toString()` and `equals()` for free, and may still declare its own
   methods. Two records with the same values are `equals`.

## Another worked example

The first example had separate accounts. A shop's stock list shows something new: many objects inside an array,
methods that receive objects, and the keyword `this`.

```java
class Product {
    String name;
    int stock;
    int price;

    void setUp(String name, int stock, int price) {
        this.name = name;            // this.name is the field, name is the parameter
        this.stock = stock;
        this.price = price;
    }

    int value() {
        return stock * price;
    }
}

public class Main {
    static Product mostValuable(Product[] products) {
        Product best = products[0];
        for (Product p : products) {
            if (p.value() > best.value()) {
                best = p;
            }
        }
        return best;
    }

    public static void main(String[] args) {
        Product[] shelf = new Product[3];      // three empty slots, all null
        System.out.println(shelf[0]);
        String[] names = {"Pen", "Bag", "Book"};
        int[] stocks = {100, 4, 15};
        int[] prices = {10, 900, 200};
        for (int i = 0; i < shelf.length; i++) {
            shelf[i] = new Product();
            shelf[i].setUp(names[i], stocks[i], prices[i]);
        }
        Product top = mostValuable(shelf);
        top.stock--;                           // changes the object inside the array
        System.out.println(top.name + " " + shelf[1].stock + " " + shelf[1].value());
    }
}
```

What is new here:

* **An array of objects starts full of `null`.** `new Product[3]` creates slots, not products, so the first line is
  `null`. Each slot needs its own `new Product()`.
* **`this`** separates a field from a parameter with the same name.
* **Objects as parameters and return values.** `mostValuable` returns a reference to one of the existing objects,
  not a copy. The values are 1000, 3600 and 3000, so the winner is the bag.
* **Changing through the returned reference** also changes `shelf[1]`: the second line is `Bag 3 2700`.

## Common mistakes

* **Forgetting `new`.** `BankAccount acc; acc.deposit(5);` does not compile for a local variable, and a field left
  unassigned is `null` → `NullPointerException`.
* **Thinking assignment copies an object.** `b = a` shares the object. Create a new object to copy.
* **Making everything `static`.** Static fields are shared by *all* objects. If every account suddenly has the
  same balance, you probably wrote `static double balance`.
* **Using `==` to compare objects' contents.** It compares references.
* **Long chains on possibly-null objects.** `order.getCustomer().getAddress().getCity()` crashes if any link is
  `null`. Check, or design so that the links are never null.
* **Public fields everywhere.** Anyone can set `balance = -1000`. The encapsulation lesson fixes this with
  `private` fields.

## Try it yourself

Three short drills. Write each one in the Playground and compare with the expected result.

1. **Circle.** Write a class `Circle` with a field `radius` and a method `area()`. Print the area for radius `2`
   with two decimals. *Expected:* `12.57`.
2. **Counter.** Write a class `Counter` with `increment()` and a field `count`. Make two counters, call the first
   one three times and the second once, and print both counts. *Expected:* `3 1`.
3. **Record.** Declare `record City(String name, int population) {}` and print `new City("Sylhet", 500000)`.
   *Expected:* `City[name=Sylhet, population=500000]`.

For drill 1, `Math.PI` and `printf` will help.

## Mini assignment

Model a tiny library: a class `Book` (title, author, `boolean borrowed`) with methods `borrow()` (returns `false`
if already borrowed), `giveBack()` and `toString()`. In `main`, create three books, borrow two, try to borrow one of
them again, return one, and print all three after each step. Then create a second variable that points to one of
the books, change it through that variable, and explain the output in a comment. Finally, write a `record
Author(String name, int birthYear)` and print one.

## Summary

* A class defines fields (state) and methods (behaviour); objects are instances created with `new`.
* Each object has its own field values; instance methods work on the object they are called on (`this`).
* Variables hold references: assignment shares the object, `==` compares references, `null` means no object.
* Override `toString()` for readable output; use records for simple, immutable data carriers (Java 16+).
* Next: constructors - creating objects that are valid from the very first moment.
