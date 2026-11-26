---
id: fund-oop
title: Object-Oriented Programming
module: fund-oop
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [fund-files]
objectives:
  - Explain classes and objects with a real-world comparison.
  - Write a class with __init__, attributes and methods.
  - Protect an object's data (encapsulation) by changing it only through methods.
  - Reuse and extend a class with inheritance and method overriding.
challenges: [fund-oop-ch-bank-account]
quiz:
  - type: choice
    question: What is the relationship between a class and an object?
    options:
      - "They are the same thing"
      - "A class is a blueprint; an object is one concrete thing built from it"
      - "An object is a blueprint for classes"
      - "A class is a kind of variable"
    answer: 1
    explanation: Class Car describes what every car has and can do; my_car = Car("red") is one particular car.
  - type: output
    question: What does this print?
    code: |
      class Counter:
          def __init__(self):
              self.value = 0

          def click(self):
              self.value += 1

      a = Counter()
      b = Counter()
      a.click()
      a.click()
      b.click()
      print(a.value, b.value)
    answer: "2 1"
    explanation: Each object has its own copy of value. a was clicked twice, b once.
  - type: choice
    question: What is self inside a method?
    options:
      - "A reserved keyword for the class name"
      - "The object the method was called on"
      - "The parent class"
      - "A global variable"
    answer: 1
    explanation: In a.click(), Python passes a as self, so self.value means a's value.
  - type: output
    question: What does this print?
    code: |
      class Animal:
          def speak(self):
              return "..."

      class Dog(Animal):
          def speak(self):
              return "Woof"

      class Fish(Animal):
          pass

      print(Dog().speak(), Fish().speak())
    answer: "Woof ..."
    explanation: Dog overrides speak. Fish has no speak of its own, so it inherits Animal's version.
  - type: choice
    question: Why should code call account.deposit(500) instead of writing account.balance += 500 directly?
    options:
      - "Direct assignment is a syntax error"
      - "The method can enforce rules (no negative deposits, logging) in one place"
      - "Methods are faster"
      - "There is no reason"
    answer: 1
    explanation: Encapsulation keeps the rules next to the data, so no caller can bypass them by accident.
exercise:
  prompt: >
    Complete the Rectangle class - add the methods `area()` and `perimeter()` and make `__str__` return
    `Rectangle 3x4`. The program must print `Rectangle 3x4`, `12` and `14`.
  language: python
  starter: |
    class Rectangle:
        def __init__(self, width, height):
            self.width = width
            self.height = height

        # TODO: add area(), perimeter() and __str__()


    r = Rectangle(3, 4)
    print(r)
    print(r.area() if hasattr(r, "area") else "no area")
    print(r.perimeter() if hasattr(r, "perimeter") else "no perimeter")
  expectedOutput: |
    Rectangle 3x4
    12
    14
  hint: "Every method takes self first: def area(self): return self.width * self.height. __str__ must return a string such as f\"Rectangle {self.width}x{self.height}\"."
  solution: |
    class Rectangle:
        def __init__(self, width, height):
            self.width = width
            self.height = height

        def area(self):
            return self.width * self.height

        def perimeter(self):
            return 2 * (self.width + self.height)

        def __str__(self):
            return f"Rectangle {self.width}x{self.height}"


    r = Rectangle(3, 4)
    print(r)
    print(r.area() if hasattr(r, "area") else "no area")
    print(r.perimeter() if hasattr(r, "perimeter") else "no perimeter")
---

## Why it matters

So far data and the functions that work on it have lived separately: a dictionary for a student here, a function
that calculates their average there. In a large program - a banking system, a game, an online shop - that
separation becomes chaos: hundreds of functions, each expecting dictionaries with exactly the right keys, and
nothing stopping someone from setting a balance to `-1000000`. **Object-oriented programming (OOP)** bundles the
data and the behaviour that belongs to it into one unit, an **object**, and lets that object protect its own rules.
Java, C#, Kotlin, Python, JavaScript frameworks, Spring and Django all build on this idea, so understanding it is
the gateway to every professional stack.

## The simple explanation

* A **class** is a blueprint. It describes what data each object of that kind holds (**attributes**) and what it
  can do (**methods**).
* An **object** (an *instance*) is one concrete thing created from the class, with its own attribute values.

```python
class Student:
    def __init__(self, name, marks):
        self.name = name            # attribute
        self.marks = list(marks)    # attribute

    def average(self):              # method
        return sum(self.marks) / len(self.marks)

    def add_mark(self, mark):
        if not 0 <= mark <= 100:
            raise ValueError("mark must be between 0 and 100")
        self.marks.append(mark)

rina = Student("Rina", [80, 90])
tom = Student("Tom", [55])
rina.add_mark(70)
print(rina.name, rina.average(), tom.average())
```

* `__init__` is the **constructor**: Python calls it automatically when you write `Student(...)`, to set up the new
  object's attributes.
* `self` is the object the method is working on. `rina.average()` is translated to `Student.average(rina)`, so
  inside the method `self` is `rina`. Every method lists `self` as its first parameter.
* `self.name = name` stores the value **on the object**, so every student remembers their own name.

Four ideas usually come with OOP:

1. **Encapsulation** - keep data and the rules for changing it together; change data through methods.
2. **Abstraction** - callers use `rina.average()` without knowing how it is calculated.
3. **Inheritance** - a new class can extend an existing one and reuse its code.
4. **Polymorphism** - different classes can offer the same method name, and the right version runs for each.

## Real-world analogy

An architect's house plan is a **class**: it says every house of this design has three bedrooms, a door and a
light switch in the hall. The actual houses built on Elm Street are **objects**: same design, but house #12 is
painted blue and has the lights on, while house #14 is yellow with the lights off. Pressing the light switch (a
method) in house #12 does not turn on the lights in #14. And you do not rewire the house by poking cables in the
wall - you use the switch, which is encapsulation.

## Visual explanation

```text
          class Student  (blueprint)
     +---------------------------------+
     | attributes:  name, marks        |
     | methods:     average(),         |
     |              add_mark(mark)     |
     +---------------------------------+
            |  Student("Rina", ...)        |  Student("Tom", ...)
            v                              v
   +----------------------+     +----------------------+
   | rina  (object)       |     | tom   (object)       |
   |  name  = "Rina"      |     |  name  = "Tom"       |
   |  marks = [80,90,70]  |     |  marks = [55]        |
   +----------------------+     +----------------------+

   inheritance:      Account
                     /      \
          SavingsAccount   CurrentAccount     (each "is an" Account, and adds or changes behaviour)
```

## Code example

```python
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self._balance = balance          # leading underscore = "internal, use the methods"

    @property
    def balance(self):                   # read-only view of the balance
        return self._balance

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("deposit must be positive")
        self._balance += amount

    def withdraw(self, amount):
        if amount > self._balance:
            raise ValueError("insufficient funds")
        self._balance -= amount

    def __str__(self):
        return f"{self.owner}: {self._balance}"


class SavingsAccount(Account):           # inherits everything from Account
    def __init__(self, owner, balance=0, rate=0.05):
        super().__init__(owner, balance) # reuse the parent's setup
        self.rate = rate

    def add_interest(self):
        self.deposit(self.balance * self.rate)

    def withdraw(self, amount):          # override: savings allow max 2000 per withdrawal
        if amount > 2000:
            raise ValueError("limit is 2000 per withdrawal")
        super().withdraw(amount)


accounts = [Account("Rafi", 500), SavingsAccount("Lina", 10000)]
for acc in accounts:
    acc.deposit(1000)
    try:
        acc.withdraw(3000)
    except ValueError as e:
        print(acc.owner, "->", e)
    print(acc)

accounts[1].add_interest()
print(accounts[1].balance)
```

## Step-by-step walkthrough

1. `Account("Rafi", 500)` calls `__init__`, which stores the owner and the starting balance on the new object.
2. `_balance` starts with an underscore, a Python convention meaning "do not touch this from outside". The
   `@property` named `balance` lets callers *read* the value like an attribute but not assign to it.
3. `deposit` and `withdraw` enforce the rules. Because every change goes through them, a negative deposit or an
   overdraft is impossible no matter who writes the calling code.
4. `class SavingsAccount(Account)` inherits all of Account's methods. `super().__init__(...)` runs the parent's
   constructor so we do not duplicate it.
5. `SavingsAccount` **overrides** `withdraw` to add a limit, then calls `super().withdraw` for the normal checks.
6. The loop calls `acc.withdraw(3000)` on both objects. Rafi (1500) fails with *insufficient funds*; Lina fails with
   the savings *limit* - the same call, different behaviour depending on the object. That is **polymorphism**.
7. `__str__` controls what `print(acc)` shows. `add_interest` adds 5% of 11000, so the final balance is `11550.0`.

The same class in Java, where encapsulation is enforced by the compiler with `private`:

```java norun
public class Account {
    private final String owner;
    private double balance;                 // nobody outside can touch this

    public Account(String owner, double balance) {   // constructor
        this.owner = owner;
        this.balance = balance;
    }
    public double getBalance() { return balance; }
    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("deposit must be positive");
        balance += amount;
    }
}
class SavingsAccount extends Account { /* ... */ }
```

## Common mistakes

* **Forgetting `self`.** `def area():` inside a class causes `TypeError: area() takes 0 positional arguments but 1
  was given` when called, because Python always passes the object.
* **Forgetting `self.` when using attributes.** Writing `width` instead of `self.width` inside a method looks for
  a local variable and raises `NameError`.
* **Calling the class instead of creating an object.** `Student.average()` without an object fails; create one
  first: `s = Student(...)`, then `s.average()`.
* **Class attributes used as per-object data.** A list defined directly in the class body (not in `__init__`) is
  shared by all objects. Initialise per-object data in `__init__`.
* **Inheritance for everything.** Use inheritance only for a real "is a" relationship (a savings account *is an*
  account). For "has a" (a car *has an* engine), store one object inside another - *composition*.
* **Bypassing the methods.** `acc._balance = -50` works in Python because privacy is a convention, not a lock.
  Respect the underscore.

## Mini assignment

Design a small "library" model. Write a `Book` class (title, author, `is_borrowed`) with `borrow()` and
`give_back()` methods that refuse invalid actions (borrowing a borrowed book raises an exception). Write a
`Library` class that **has** a list of books and offers `add_book`, `find_by_author` and `available_books`.
Create a library with four books, borrow two, try to borrow one of them again, and print the available titles.
Then add an `EBook` subclass that can never be "borrowed out" (unlimited copies) by overriding `borrow`.

## Summary

* A class is a blueprint; objects are instances with their own attribute values.
* `__init__` sets up a new object; `self` is the object a method works on.
* Encapsulation: change data only through methods that enforce the rules.
* Inheritance (`class Child(Parent)`) reuses code; overriding plus `super()` changes or extends behaviour.
* Next you will see functions that call themselves: **recursion**.
