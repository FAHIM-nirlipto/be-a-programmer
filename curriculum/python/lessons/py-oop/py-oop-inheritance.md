---
id: py-oop-inheritance
title: Inheritance, Dunder Methods and Properties
module: py-oop
order: 2
difficulty: intermediate
minutes: 40
language: python
prerequisites: [py-oop-classes]
objectives:
  - Build a subclass that reuses and extends a parent class with super().
  - Override methods and explain how Python finds the method to run (the MRO).
  - Implement dunder methods such as __repr__, __str__, __eq__, __add__ and __len__.
  - Use @property to compute values and validate assignments without changing the public API.
challenges: [py-oop-ch-vector-dunder]
quiz:
  - type: output
    question: What does this print?
    code: |
      class Animal:
          def speak(self):
              return "..."
          def intro(self):
              return "I say " + self.speak()

      class Cat(Animal):
          def speak(self):
              return "meow"

      print(Cat().intro())
    answer: "I say meow"
    explanation: intro is inherited, but self is a Cat, so self.speak() finds Cat.speak first.
  - type: choice
    question: What does super().__init__(name) do inside a subclass __init__?
    options:
      - "Creates a second, separate parent object"
      - "Runs the parent class's __init__ on the same object so the parent's attributes get set"
      - "Deletes the parent class"
      - "Makes the subclass abstract"
    answer: 1
    explanation: There is only one object. super() lets the parent's setup code run on it.
  - type: choice
    question: Which method does print(obj) use first?
    options: ["__repr__", "__str__", "__print__", "__format__ only"]
    answer: 1
    explanation: print calls str(obj), which uses __str__. If __str__ is missing, it falls back to __repr__.
  - type: output
    question: What does this print?
    code: |
      class Temp:
          def __init__(self, c):
              self.c = c
          @property
          def f(self):
              return self.c * 9 / 5 + 32

      t = Temp(100)
      t.c = 0
      print(t.f)
    answer: "32.0"
    explanation: A property is computed every time it is read, so it reflects the new value of c.
  - type: choice
    question: "You defined __eq__ on a class but not __hash__. What happens with set([obj])?"
    options:
      - "Works as before"
      - "TypeError: unhashable type - defining __eq__ sets __hash__ to None"
      - "Python generates a hash from all attributes"
      - "SyntaxError"
    answer: 1
    explanation: Equal objects must have equal hashes, so Python removes the default hash. Define __hash__ too (or use a frozen dataclass).
  - type: output
    question: What does this print?
    code: |
      class A:
          def who(self):
              return "A"

      class B(A):
          def who(self):
              return "B+" + super().who()

      class C(B):
          pass

      print(C().who())
    answer: "B+A"
    explanation: C has no who, so Python finds B.who on the MRO. Inside it, super() continues to A.who.
  - type: choice
    question: Which design fits "a Library has many Books"?
    options:
      - "class Library(Book)"
      - "class Book(Library)"
      - "A Library object that keeps a list of Book objects"
      - "One class with both names"
    answer: 2
    explanation: "\"Has a\" is composition. Inheritance is for \"is a\" relationships, and a library is not a kind of book."
exercise:
  prompt: >
    `Rectangle.area` should be a read-only **property**, and setting `width` to a negative number should raise
    `ValueError`. Fix the class so the program prints `12`, then `20`, then `width must be >= 0`.
  language: python
  starter: |
    class Rectangle:
        def __init__(self, width, height):
            self.width = width
            self.height = height

        def area(self):
            return self.width * self.height


    r = Rectangle(3, 4)
    print(r.area)
    r.width = 5
    print(r.area)
    try:
        r.width = -1
    except ValueError as e:
        print(e)
  expectedOutput: |
    12
    20
    width must be >= 0
  hint: Decorate area with @property. For width, store the value in self._width and add a @width.setter that validates.
  solution: |
    class Rectangle:
        def __init__(self, width, height):
            self.width = width
            self.height = height

        @property
        def width(self):
            return self._width

        @width.setter
        def width(self, value):
            if value < 0:
                raise ValueError("width must be >= 0")
            self._width = value

        @property
        def area(self):
            return self.width * self.height


    r = Rectangle(3, 4)
    print(r.area)
    r.width = 5
    print(r.area)
    try:
        r.width = -1
    except ValueError as e:
        print(e)
---

## Why it matters

Real systems have families of similar things: a `SavingsAccount` and a `CurrentAccount` are both accounts; an
`EmailNotifier` and an `SmsNotifier` both send notifications. **Inheritance** lets you write the shared part once.

**Dunder methods** ("double underscore", like `__len__`) are how Python's built-in syntax talks to your objects.
`len(x)`, `a + b`, `a == b`, `print(x)` and `for item in x` all call dunder methods behind the scenes. Implement them
and your classes feel as natural as lists and strings. **Properties** let you add validation or computed values later
without breaking code that already uses `obj.attribute`.

## The simple explanation

* **Inheritance**: `class Child(Parent):` means "a Child is a kind of Parent". The child gets every method of the
  parent and can add new ones or **override** existing ones.
* **super()** gives you access to the parent's version of a method, typically `super().__init__(...)`.
* **Dunder methods** are special names Python calls for you:

| You write | Python calls |
|---|---|
| `repr(x)` / shown in the REPL | `x.__repr__()` |
| `str(x)` / `print(x)` | `x.__str__()` |
| `a == b` | `a.__eq__(b)` |
| `a + b` | `a.__add__(b)` |
| `len(x)` | `x.__len__()` |
| `x[i]` | `x.__getitem__(i)` |
| `item in x` | `x.__contains__(item)` |

* A **property** is a method that is read like an attribute: `rect.area` instead of `rect.area()`. A **setter**
  runs code when someone assigns to it.

## Real-world analogy

A car company designs a base model: engine, four wheels, steering. The sports version *inherits* all of that,
*overrides* the engine with a stronger one and *adds* a spoiler. Nobody redesigns the wheels.

Dunder methods are like standard plugs. A lamp, a kettle and a phone charger are completely different devices, but
because they all have the same plug, the wall socket works with each of them. `len()` is the socket; `__len__` is
the plug your class provides.

## Code example

```python
class Account:
    def __init__(self, owner: str, balance: float = 0):
        self.owner = owner
        self._balance = balance          # leading underscore: "internal, please use the property"

    @property
    def balance(self) -> float:          # read-only from outside
        return self._balance

    def deposit(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("amount must be positive")
        self._balance += amount

    def monthly_fee(self) -> float:
        return 50

    def __repr__(self) -> str:
        return f"{type(self).__name__}({self.owner!r}, {self._balance})"


class SavingsAccount(Account):
    def __init__(self, owner: str, balance: float = 0, rate: float = 0.04):
        super().__init__(owner, balance)   # let the parent set owner and _balance
        self.rate = rate

    def monthly_fee(self) -> float:        # override
        return 0

    def add_interest(self) -> None:        # new behaviour
        self._balance += self._balance * self.rate


class Portfolio:
    def __init__(self, *accounts: Account):
        self.accounts = list(accounts)

    def __len__(self) -> int:
        return len(self.accounts)

    def __iter__(self):
        return iter(self.accounts)

    def __add__(self, other: "Portfolio") -> "Portfolio":
        return Portfolio(*self.accounts, *other.accounts)


a = Account("Rina", 1000)
s = SavingsAccount("Tamim", 2000)
s.add_interest()
print(a, s)
print([acc.monthly_fee() for acc in (a, s)])
print(isinstance(s, Account), issubclass(SavingsAccount, Account))

p = Portfolio(a) + Portfolio(s)
print(len(p), [acc.owner for acc in p])
print(SavingsAccount.__mro__)
try:
    a.balance = 5
except AttributeError as e:
    print("AttributeError:", e)
```

## Step-by-step walkthrough

1. `Account.__init__` stores the balance as `_balance`. The underscore is a convention meaning "internal"; Python
   does not hide it, but other developers will leave it alone.
2. `@property def balance` makes `a.balance` work like an attribute, but because there is no setter, `a.balance = 5`
   raises `AttributeError`. The balance can only change through `deposit`, which validates the amount.
3. `class SavingsAccount(Account)` inherits `deposit`, `balance` and `__repr__`.
4. `super().__init__(owner, balance)` runs the parent's setup on the *same* object, then the child adds `rate`. If
   you forget this call, `_balance` is never created and the first `deposit` fails with `AttributeError`.
5. `monthly_fee` is **overridden**. When you call `s.monthly_fee()`, Python looks in `SavingsAccount` first and
   finds it there. The search order is the **MRO** (method resolution order) printed near the end:
   `SavingsAccount -> Account -> object`.
6. `__repr__` uses `type(self).__name__`, so the same code prints `Account(...)` or `SavingsAccount(...)`.
7. `Portfolio` defines `__len__`, `__iter__` and `__add__`, so `len(p)`, `for acc in p` and `p1 + p2` all work.
   `__add__` returns a **new** object instead of changing either side - the same rule numbers and strings follow.
8. `isinstance(s, Account)` is `True`: a savings account *is an* account. Prefer `isinstance` over comparing
   `type(x) == ...`, because it respects inheritance.

## Another worked example

The first example extended a concrete class. Another common design is a base class that fixes the **steps** of a job
and lets each subclass fill in one of them. It also needs objects that can be compared and sorted.

```python
class Notifier:
    def __init__(self, user: str):
        self.user = user

    def send(self, text: str) -> str:          # the shared steps
        return f"{self.channel()} to {self.user}: {self.format(text)}"

    def channel(self) -> str:
        raise NotImplementedError("subclasses must name a channel")

    def format(self, text: str) -> str:
        return text

    def __eq__(self, other):
        if not isinstance(other, Notifier):
            return NotImplemented
        return (type(self), self.user) == (type(other), other.user)

    def __hash__(self):
        return hash((type(self), self.user))

    def __lt__(self, other):
        return self.user < other.user


class Email(Notifier):
    def channel(self) -> str:
        return "email"


class Sms(Notifier):
    def channel(self) -> str:
        return "sms"

    def format(self, text: str) -> str:
        return super().format(text)[:10]       # reuse, then shorten


queue = [Sms("tamim"), Email("rina"), Email("rina")]
for n in sorted(set(queue)):
    print(n.send("Your order has shipped"))
print(Email("rina") == Sms("rina"), Email("rina") == "rina")
```

What is new here:

* **One method in the parent calls methods the children override.** `send` is written once. `Sms` changes only
  `channel` and `format`.
* **`NotImplementedError` marks a step a subclass must supply.** Creating a plain `Notifier` works, but calling
  `send` on it fails with that message.
* **`__eq__` with `__hash__`** lets `set` remove the duplicate `Email("rina")`, and **`__lt__`** lets `sorted` order
  the rest by user: `email to rina: Your order has shipped`, then `sms to tamim: Your order`.
* **Different classes are not equal here**, and comparing with a string gives `False` because both sides answer
  "not implemented". The last line is `False False`.

## Common mistakes

* **Inheritance for code reuse only.** If "B is a kind of A" sounds wrong, use **composition** instead (B *has an*
  A as an attribute). A `Car` should *have* an `Engine`, not inherit from it.
* **Forgetting `super().__init__()`** in the child, so parent attributes are missing.
* **Returning something odd from `__eq__`.** Return `NotImplemented` (not `False`) when the other object is of an
  unrelated type, so Python can try the other side's `__eq__`.
* **Defining `__eq__` and then putting objects in a set.** Python sets `__hash__ = None`; add a `__hash__` based on
  the same fields, or use `@dataclass(frozen=True)`.
* **A property that does heavy work** (network calls, big loops). Readers expect `obj.x` to be cheap; use a method
  with a verb name such as `load_report()` instead.
* **Deep inheritance trees.** More than two or three levels make code hard to follow. Python favours small classes,
  composition and duck typing.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Override.** Write `Bird` with `move()` returning `flies`, and `Penguin(Bird)` returning `swims`. Loop over one of
   each and print the results. *Expected:* `flies` and `swims`.
2. **Dunder.** Write `Playlist` that keeps a list of titles and supports `len(p)` and `"Intro" in p`. *Expected:* for
   `["Intro", "Outro"]` the output is `2 True`.
3. **Property.** Write `Person(first, last)` with a read-only property `full_name`. Change `first` from `"Ana"` to
   `"Mina"` and print `full_name` again. *Expected:* `Ana Roy` and then `Mina Roy`.

Before you inherit, say the sentence "a child is a parent" aloud. If it sounds wrong, use an attribute instead.

## Mini assignment

Create a base class `Shape` with a method `area()` that raises `NotImplementedError` and a `__repr__` that shows the
class name and area rounded to 2 decimals. Write `Circle(r)` and `Square(side)` subclasses. Give `Square` a property
`side` that refuses negative values. Implement `__lt__` on `Shape` (compare by area) so `sorted(shapes)` works,
then print a sorted list of five shapes.

## Summary

* `class Child(Parent)` inherits behaviour; override methods to specialise and call `super()` to reuse the parent's
  version.
* Python finds methods by walking the MRO from the object's class upwards.
* Dunder methods connect your class to built-in syntax: `__repr__`, `__str__`, `__eq__`, `__add__`, `__len__`,
  `__iter__`, `__getitem__` and more.
* `@property` turns a method into a computed or validated attribute; add `@name.setter` to control assignment.
* Prefer composition and shallow hierarchies. Next: how `for` loops really work - **iterators and generators**.
