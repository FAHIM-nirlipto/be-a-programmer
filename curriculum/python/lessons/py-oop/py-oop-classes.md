---
id: py-oop-classes
title: Classes, Objects and Dataclasses
module: py-oop
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [py-functions, py-dicts]
objectives:
  - Explain what a class and an object (instance) are, in plain words.
  - Write a class with __init__, instance attributes and methods that use self.
  - Tell instance attributes apart from class attributes.
  - Replace boilerplate classes with @dataclass, including defaults and field(default_factory=...).
challenges: [py-oop-ch-dataclass-inventory]
quiz:
  - type: choice
    question: What is `self` inside a method?
    options:
      - "A keyword that Python reserves for the class itself"
      - "The object (instance) the method was called on, passed automatically as the first argument"
      - "A global variable shared by all objects"
      - "The return value of __init__"
    answer: 1
    explanation: "account.deposit(50) is turned into Account.deposit(account, 50). The name self is only a convention, but always use it."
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
    explanation: Each object has its own value attribute, so clicking a does not change b.
  - type: choice
    question: "Why is `items: list = []` as a dataclass field rejected?"
    options:
      - "Lists are not allowed in dataclasses"
      - "A mutable default would be shared by every instance, so dataclasses raise ValueError and ask for field(default_factory=list)"
      - "Field names cannot be plural"
      - "It is accepted; only dicts are rejected"
    answer: 1
    explanation: "One shared list for all objects is a classic bug. field(default_factory=list) creates a fresh list per instance."
  - type: output
    question: What does this print?
    code: |
      from dataclasses import dataclass

      @dataclass
      class Point:
          x: int
          y: int = 0

      print(Point(3))
      print(Point(1, 2) == Point(1, 2))
    answer: |
      Point(x=3, y=0)
      True
    explanation: "@dataclass generates __init__, a readable __repr__ and an __eq__ that compares the fields."
  - type: choice
    question: "A class attribute `rate = 0.05` is defined in the class body. What happens after `acc.rate = 0.1` on one object?"
    options:
      - "Every object now has rate 0.1"
      - "Only acc gets its own instance attribute rate = 0.1; other objects still see the class value 0.05"
      - "It raises AttributeError"
      - "The class attribute is deleted"
    answer: 1
    explanation: Assigning through an instance creates an instance attribute that shadows the class attribute for that object only.
  - type: output
    question: What does this print?
    code: |
      class Team:
          members = []

          def add(self, name):
              self.members.append(name)

      a = Team()
      b = Team()
      a.add("Rina")
      print(b.members)
    answer: "['Rina']"
    explanation: members is one list stored on the class. append changes that shared list, so every instance sees it. Create the list in __init__ instead.
  - type: choice
    question: "`x = Dog(\"Rex\", 3)` and `y = x`. Then `y.age = 4`. What is `x.age`?"
    options:
      - "3, because y is a copy"
      - "4, because x and y are two names for the same object"
      - "An AttributeError"
      - "None"
    answer: 1
    explanation: Assignment never copies an object. Both names refer to one instance.
exercise:
  prompt: >
    Complete the `BankAccount` class. `deposit` must add to the balance and `withdraw` must subtract, but only if
    there is enough money - otherwise print `Insufficient funds` and leave the balance unchanged. The program
    should then print `Rina: 70`.
  language: python
  starter: |
    class BankAccount:
        def __init__(self, owner, balance=0):
            self.owner = owner
            self.balance = balance

        def deposit(self, amount):
            pass  # TODO

        def withdraw(self, amount):
            pass  # TODO

        def describe(self):
            return f"{self.owner}: {self.balance}"


    acc = BankAccount("Rina")
    acc.deposit(100)
    acc.withdraw(30)
    acc.withdraw(500)
    print(acc.describe())
  expectedOutput: |
    Insufficient funds
    Rina: 70
  hint: Use self.balance inside the methods. In withdraw, compare amount with self.balance before subtracting.
  solution: |
    class BankAccount:
        def __init__(self, owner, balance=0):
            self.owner = owner
            self.balance = balance

        def deposit(self, amount):
            self.balance += amount

        def withdraw(self, amount):
            if amount > self.balance:
                print("Insufficient funds")
                return
            self.balance -= amount

        def describe(self):
            return f"{self.owner}: {self.balance}"


    acc = BankAccount("Rina")
    acc.deposit(100)
    acc.withdraw(30)
    acc.withdraw(500)
    print(acc.describe())
---

## Why it matters

Up to now your programs have kept data in loose variables and dictionaries, and kept behaviour in separate
functions. That works for 50 lines. At 5,000 lines you start passing the same five dictionaries into twenty
functions, and nobody remembers which keys a "customer" dictionary is supposed to have.

**Classes** let you bundle data together with the functions that work on that data. Almost every Python library you
will use - `datetime`, `pathlib.Path`, Django models, `requests.Response` - is built from classes, so reading and
writing them is a core professional skill. **Dataclasses** (Python 3.7+) remove most of the typing work for the very
common case of "a class that mainly holds data".

## The simple explanation

* A **class** is a blueprint. It describes what data an object will hold and what it can do.
* An **object** (also called an **instance**) is one concrete thing built from that blueprint.
* **Attributes** are the data stored on an object (`acc.balance`).
* **Methods** are functions defined inside the class (`acc.deposit(50)`).
* `__init__` is the method Python calls automatically right after creating a new object. Its job is to set the
  starting attributes.
* `self` is the object the method is working on. Python passes it for you.

```python
class Dog:
    species = "Canis familiaris"      # class attribute: shared by all dogs

    def __init__(self, name, age):
        self.name = name              # instance attributes: one copy per dog
        self.age = age

    def birthday(self):
        self.age += 1
        return f"{self.name} is now {self.age}"

rex = Dog("Rex", 3)
print(rex.birthday())
print(rex.species)
```

## Real-world analogy

An architect draws one plan for a house: three rooms, one kitchen, a red door. The plan is the **class**. The
builder then builds twenty real houses from it - those are **objects**. Every house has its own furniture and its
own family inside (instance attributes), but they all follow the same plan. "Open the door" is a **method**: the
action is described once in the plan, but when you open a door you always open the door *of a particular house* -
that particular house is `self`.

## Visual explanation

```text
         class BankAccount  (blueprint)
         +-----------------------------+
         | __init__(self, owner, bal)  |
         | deposit(self, amount)       |
         | withdraw(self, amount)      |
         +-----------------------------+
               |                 |
     BankAccount("Rina")   BankAccount("Tamim", 500)
               v                 v
     +----------------+   +----------------+
     | owner="Rina"   |   | owner="Tamim"  |   each object has its
     | balance=0      |   | balance=500    |   own attribute values
     +----------------+   +----------------+

  acc.deposit(100)   ==   BankAccount.deposit(acc, 100)
```

## Code example

A hand-written class and the same idea as a dataclass:

```python
from dataclasses import dataclass, field


class Product:
    def __init__(self, name, price, qty=0):
        self.name = name
        self.price = price
        self.qty = qty

    def total_value(self):
        return self.price * self.qty

    def __repr__(self):
        return f"Product(name={self.name!r}, price={self.price}, qty={self.qty})"


@dataclass
class Item:
    name: str
    price: float
    qty: int = 0
    tags: list[str] = field(default_factory=list)

    def total_value(self) -> float:
        return self.price * self.qty


p = Product("Pen", 15, 10)
i = Item("Pen", 15, 10)
i.tags.append("stationery")

print(p, p.total_value())
print(i, i.total_value())
print(Item("Pen", 15, 10) == Item("Pen", 15, 10))   # dataclasses compare by fields


@dataclass(frozen=True)
class Money:
    amount: int
    currency: str = "BDT"

m = Money(500)
print(m)
try:
    m.amount = 1
except Exception as e:
    print(type(e).__name__)
```

## Step-by-step walkthrough

1. `class Product:` starts a class definition. Everything indented below belongs to it.
2. `def __init__(self, name, price, qty=0)` runs when you write `Product("Pen", 15, 10)`. Python creates an empty
   object, then calls `__init__` with that object as `self`. The assignments `self.name = name` store values on
   *that* object.
3. `total_value(self)` reads the object's own attributes. Calling `p.total_value()` passes `p` as `self`.
4. `__repr__` controls what `print(p)` shows. Without it you would see something like
   `<__main__.Product object at 0x7f...>`.
5. `@dataclass` reads the **type annotations** (`name: str`, `price: float` ...) and writes `__init__`,
   `__repr__` and `__eq__` for you. Fields with defaults must come after fields without defaults.
6. `tags: list[str] = field(default_factory=list)` gives every `Item` a *new* empty list. A plain `= []` is refused
   with `ValueError: mutable default ... is not allowed`.
7. `Item(...) == Item(...)` is `True` because the generated `__eq__` compares fields in order. Two `Product` objects
   with the same data are **not** equal, because a normal class compares identity by default.
8. `@dataclass(frozen=True)` makes instances read-only: assigning raises `FrozenInstanceError`. Frozen dataclasses
   are also hashable, so they can be dict keys and set members.

Note: annotations in a dataclass are **not enforced** at runtime. `Item("Pen", "cheap")` happily stores the
string. Type checkers such as mypy catch that - you will meet them in the Type Hints lesson.

## Another worked example

The first example had independent objects. Real programs also have objects that **hold other objects**, and a class
attribute that is useful on purpose: here every ticket gets the next number automatically.

```python
from dataclasses import dataclass, field


class Ticket:
    next_number = 1                      # class attribute: one counter for all tickets

    def __init__(self, title):
        self.number = Ticket.next_number
        Ticket.next_number += 1
        self.title = title
        self.done = False

    def close(self):
        self.done = True


@dataclass
class Board:
    name: str
    tickets: list = field(default_factory=list)

    def add(self, title):
        ticket = Ticket(title)
        self.tickets.append(ticket)
        return ticket

    def open_titles(self):
        return [t.title for t in self.tickets if not t.done]


web = Board("Web")
app = Board("App")
login = web.add("Fix login")
web.add("Add search")
crash = app.add("Crash on start")

login.close()
print(login.number, crash.number, Ticket.next_number)
print(web.open_titles(), app.open_titles())
print(web.tickets[0] is login, web.tickets[0].done)
```

What is new here:

* **A class attribute as a shared counter.** It is updated through the class name, `Ticket.next_number += 1`. Writing
  `self.next_number += 1` would create a separate attribute on one object. The first line is `1 3 4`.
* **Composition.** A `Board` *has* tickets and its methods create and search them.
* **Each board has its own list** thanks to `default_factory`, so the second line is
  `['Add search'] ['Crash on start']`.
* **Variables hold references.** `login` and `web.tickets[0]` are the same object, so closing one is visible through
  the other: `True True`.

## Common mistakes

* **Forgetting `self`.** `def deposit(amount):` inside a class fails with
  `TypeError: deposit() takes 1 positional argument but 2 were given` - the object was passed as the first
  argument and took the `amount` slot.
* **Writing `balance += amount` instead of `self.balance += amount`.** Without `self.` you are talking about a local
  variable, and Python raises `UnboundLocalError`.
* **Mutable class attributes.** `class Team: members = []` puts *one* list on the class that every team shares.
  Create per-object lists in `__init__` (or with `default_factory`).
* **Calling the class without parentheses.** `acc = BankAccount` stores the class itself, not a new object.
* **Using a class where a function is enough.** A class with only `__init__` and one method is often just a
  function in disguise. Use classes when you have state that several operations share.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **First class.** Write `Rectangle(width, height)` with a method `area()`. Print the area of `Rectangle(3, 4)`.
   *Expected:* `12`.
2. **State that changes.** Write `Light` with `is_on` starting as `False` and a method `toggle()`. Toggle one light
   three times and print `is_on`. *Expected:* `True`.
3. **Dataclass.** Define a dataclass `Song` with `title: str` and `seconds: int = 180`, make a list of two songs and
   print the total seconds after giving one of them `200`. *Expected:* `380`.

For every new class, first say which data it keeps and which questions it answers; write the code after that.

## Mini assignment

Model a library. Write a dataclass `Book` with `title`, `author`, `year` and `available: bool = True`. Write a normal
class `Library` that keeps a list of books in `__init__` and has methods `add(book)`, `borrow(title)` (marks the book
unavailable or prints that it is already out) and `available_titles()` (returns a sorted list). Create three books,
borrow one twice and print the available titles. Then try `Book("X", "Y", 2000) == Book("X", "Y", 2000)` and
explain the result.

## Summary

* A class is a blueprint; an object is one instance built from it with its own attribute values.
* `__init__` sets up a new object; methods receive the object as `self`.
* Class attributes are shared; instance attributes belong to one object.
* `@dataclass` writes `__init__`, `__repr__` and `__eq__` from annotated fields; use `field(default_factory=...)`
  for lists and dicts, and `frozen=True` for immutable values.
* Next you will reuse classes through **inheritance** and make them feel built-in with **dunder methods** and
  **properties**.
