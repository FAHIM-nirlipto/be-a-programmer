---
id: py-design-patterns
title: Python Design Patterns
module: py-design-patterns
order: 1
difficulty: advanced
minutes: 40
language: python
prerequisites: [py-oop-inheritance, py-decorators, py-type-hints]
objectives:
  - Explain what a design pattern is and why many classic patterns are simpler in Python.
  - Implement Strategy with functions, Factory with a registry, and Observer with callbacks.
  - Use Adapter and dependency injection to keep code testable and loosely coupled.
  - Recognise when a pattern adds value and when it is over-engineering.
challenges: [py-design-patterns-ch-strategy]
quiz:
  - type: choice
    question: In Python, what is often the simplest implementation of the Strategy pattern?
    options:
      - "An abstract base class with one subclass per strategy"
      - "Passing a function (or picking one from a dict) as the behaviour to use"
      - "A global variable"
      - "A metaclass"
    answer: 1
    explanation: Functions are first-class objects, so 'pass the algorithm in' needs no class hierarchy.
  - type: output
    question: What does this print?
    code: |
      REGISTRY = {}

      def register(name):
          def deco(cls):
              REGISTRY[name] = cls
              return cls
          return deco

      @register("csv")
      class CsvExporter:
          def export(self): return "a,b"

      @register("json")
      class JsonExporter:
          def export(self): return '["a", "b"]'

      print(sorted(REGISTRY), REGISTRY["csv"]().export())
    answer: "['csv', 'json'] a,b"
    explanation: A decorator-based registry is a Pythonic Factory - new formats register themselves.
  - type: choice
    question: What problem does dependency injection solve?
    options:
      - "It makes code run faster"
      - "Objects receive their collaborators (database, clock, HTTP client) from outside, so they can be swapped - e.g. fakes in tests"
      - "It encrypts dependencies"
      - "It installs packages automatically"
    answer: 1
    explanation: A class that creates its own database connection internally cannot be tested without that database.
  - type: choice
    question: Why is a Python module often used instead of a Singleton class?
    options:
      - "Modules are faster"
      - "A module is imported once and cached in sys.modules, so its objects are naturally shared single instances"
      - "Singletons are illegal in Python"
      - "Modules cannot have state"
    answer: 1
    explanation: Module-level objects already behave like singletons - without the boilerplate. Prefer passing dependencies explicitly anyway.
  - type: output
    question: What does this print?
    code: |
      listeners = []
      listeners.append(lambda x: print("log", x))
      listeners.append(lambda x: print("mail", x * 2))

      for listener in listeners:
          listener(5)
    answer: |-
      log 5
      mail 10
    explanation: This is Observer in its smallest form. The callbacks run in the order they were added, each receiving the same value.
  - type: choice
    question: Your code must use a payment library whose method is charge_cents(amount), but the rest of the app calls pay(taka). Which pattern fits best?
    options:
      - "Singleton"
      - "Adapter"
      - "Observer"
      - "Iterator"
    answer: 1
    explanation: An adapter is a thin wrapper that offers pay(taka), converts the value and calls charge_cents. The rest of the application stays unchanged.
  - type: choice
    question: A program has exactly one pricing rule and no plan for a second one. What should you write?
    options:
      - "A plain function"
      - "A strategy dict with an abstract base class"
      - "A factory that creates the rule"
      - "A singleton pricing manager"
    answer: 0
    explanation: A pattern pays off when there is real variation to separate. With one rule it only adds code to read; refactor when the second case appears.
exercise:
  prompt: >
    Implement a tiny event bus (Observer). `subscribe(event, handler)` stores handlers; `publish(event, data)` calls
    every handler for that event in subscription order and returns how many were called. The program prints the
    expected lines.
  language: python
  starter: |
    class EventBus:
        def __init__(self):
            self.handlers = {}

        def subscribe(self, event, handler):
            pass  # TODO

        def publish(self, event, data):
            return 0  # TODO


    bus = EventBus()
    bus.subscribe("order_paid", lambda d: print("email receipt to", d["email"]))
    bus.subscribe("order_paid", lambda d: print("reduce stock for order", d["id"]))
    print(bus.publish("order_paid", {"id": 7, "email": "rina@example.com"}))
    print(bus.publish("order_cancelled", {"id": 8}))
  expectedOutput: |
    email receipt to rina@example.com
    reduce stock for order 7
    2
    0
  hint: Store lists in a dict - self.handlers.setdefault(event, []).append(handler). In publish, loop over self.handlers.get(event, []).
  solution: |
    class EventBus:
        def __init__(self):
            self.handlers = {}

        def subscribe(self, event, handler):
            self.handlers.setdefault(event, []).append(handler)

        def publish(self, event, data):
            handlers = self.handlers.get(event, [])
            for handler in handlers:
                handler(data)
            return len(handlers)


    bus = EventBus()
    bus.subscribe("order_paid", lambda d: print("email receipt to", d["email"]))
    bus.subscribe("order_paid", lambda d: print("reduce stock for order", d["id"]))
    print(bus.publish("order_paid", {"id": 7, "email": "rina@example.com"}))
    print(bus.publish("order_cancelled", {"id": 8}))
---

## Why it matters

Developers keep meeting the same design problems: "the discount rule depends on the customer type", "we need to
export to CSV today and Excel next month", "when an order is paid, five other things must happen", "this class talks
to a real payment API and I cannot test it". **Design patterns** are named, proven solutions to such recurring
problems. Knowing the names lets teams communicate quickly ("let's use a strategy here") and they come up in
interviews.

The catch: the classic pattern catalogue (the 1994 "Gang of Four" book) was written for C++ and Java. Python has
first-class functions, duck typing, decorators and modules, so many patterns shrink to a few lines - or disappear.
Writing Java-style patterns in Python is a common sign of over-engineering.

## The simple explanation

| Pattern | Problem | Pythonic shape |
|---|---|---|
| **Strategy** | swap an algorithm at runtime | pass a function, or pick one from a dict |
| **Factory** | create the right object from a name/config | a dict registry, often filled by a decorator |
| **Observer** | notify many listeners when something happens | a list of callbacks (event bus, signals) |
| **Adapter** | make an incompatible interface fit | a small wrapper class/function translating calls |
| **Dependency injection** | let callers provide collaborators | constructor/function parameters with defaults |
| **Singleton** | exactly one shared instance | a module-level object (modules are imported once) |
| **Decorator** | add behaviour around a function | `@decorator` (built into the language) |
| **Iterator** | traverse a collection | generators (built into the language) |

## Real-world analogy

Patterns are like standard building techniques. "Load-bearing wall", "cantilever", "open-plan kitchen" - each name
summarises a whole solution and its trade-offs, so architects discuss designs without redrawing every beam. But you
do not use a cantilever for a garden shed. Picking the simplest structure that solves the actual problem is part of
the skill.

## Code example

```python
from dataclasses import dataclass, field
from typing import Callable, Protocol


# ---- Strategy: pricing rules are plain functions -------------------------
def regular(total: float) -> float:
    return total

def member(total: float) -> float:
    return total * 0.9

def festival(total: float) -> float:
    return total - 100 if total >= 1000 else total

PRICING: dict[str, Callable[[float], float]] = {"regular": regular, "member": member, "festival": festival}


# ---- Factory with a self-registering registry -----------------------------
EXPORTERS: dict[str, type] = {}

def exporter(fmt: str):
    def register(cls):
        EXPORTERS[fmt] = cls
        return cls
    return register

@exporter("csv")
class CsvExporter:
    def export(self, rows: list[dict]) -> str:
        header = ",".join(rows[0])
        return "\n".join([header] + [",".join(str(v) for v in r.values()) for r in rows])

@exporter("text")
class TextExporter:
    def export(self, rows: list[dict]) -> str:
        return "\n".join(" | ".join(f"{k}={v}" for k, v in r.items()) for r in rows)

def make_exporter(fmt: str):
    try:
        return EXPORTERS[fmt]()
    except KeyError:
        raise ValueError(f"unknown format {fmt!r}; choose from {sorted(EXPORTERS)}") from None


# ---- Adapter: a third-party SMS API with a different interface -------------
class LegacySmsApi:                                   # imagine this comes from a vendor SDK
    def transmit(self, phone_number: str, text_body: str) -> int:
        print(f"[sms to {phone_number}] {text_body}")
        return 202

class Notifier(Protocol):
    def send(self, to: str, message: str) -> bool: ...

class SmsAdapter:                                     # makes LegacySmsApi look like a Notifier
    def __init__(self, api: LegacySmsApi):
        self.api = api
    def send(self, to: str, message: str) -> bool:
        return self.api.transmit(phone_number=to, text_body=message) == 202


# ---- Dependency injection: collaborators come from outside -----------------
@dataclass
class CheckoutService:
    notifier: Notifier
    pricing: Callable[[float], float] = regular
    sent: list[str] = field(default_factory=list)

    def checkout(self, customer: str, phone: str, total: float) -> float:
        final = round(self.pricing(total), 2)
        if self.notifier.send(phone, f"Thanks {customer}, you paid {final}"):
            self.sent.append(customer)
        return final


rows = [{"sku": "PEN", "qty": 2}, {"sku": "INK", "qty": 1}]
print(make_exporter("csv").export(rows))
print(make_exporter("text").export(rows))

service = CheckoutService(notifier=SmsAdapter(LegacySmsApi()), pricing=PRICING["festival"])
print(service.checkout("Rina", "+8801700000000", 1250))


class FakeNotifier:                                  # a test double - no real SMS sent
    def __init__(self):
        self.messages: list[tuple[str, str]] = []
    def send(self, to: str, message: str) -> bool:
        self.messages.append((to, message))
        return True

fake = FakeNotifier()
test_service = CheckoutService(notifier=fake, pricing=member)
assert test_service.checkout("Tamim", "123", 200) == 180.0
print("test passed:", fake.messages)
```

## Step-by-step walkthrough

1. **Strategy**: each pricing rule is an ordinary function with the same signature. `PRICING` maps names (from a
   config file, a database column, a CLI flag) to functions. Adding a rule is adding one function and one dict entry
   - no `if/elif` chain to edit.
2. **Factory**: `@exporter("csv")` registers the class under a name when the module is imported. `make_exporter`
   turns a string into an object and gives a helpful error for unknown names. Plugins can add formats without
   touching the factory.
3. **Adapter**: `LegacySmsApi.transmit(phone_number=..., text_body=...)` does not match the `send(to, message)`
   interface the rest of the code expects. `SmsAdapter` translates one call into the other. If the vendor changes,
   only the adapter changes.
4. `Notifier` is a `Protocol`: anything with a matching `send` method is accepted - duck typing that the type checker
   understands.
5. **Dependency injection**: `CheckoutService` does not create its notifier or choose its pricing; it receives them.
   Production code passes the SMS adapter and the festival rule.
6. The test passes a `FakeNotifier` that only records messages. No network, no SMS costs, fully deterministic - this
   is the practical pay-off of DI and the reason it matters more than any other pattern here.
7. **Observer** appears in the exercise: an event bus that calls every subscribed callback. Django signals and GUI
   event handlers are the same idea.

## Another worked example

The first example chose behaviour and built objects. Another frequent request is **undo**: every change must be
reversible. The **Command** pattern stores each action together with the way to reverse it. In Python a command can
be just a pair of functions.

```python
cart: dict[str, int] = {}
history: list[tuple] = []


def set_qty(item: str, qty: int) -> None:
    if qty:
        cart[item] = qty
    else:
        cart.pop(item, None)


def run(label: str, do, undo) -> None:
    do()
    history.append((label, undo))
    print(f"{label:12} {cart}")


def change(item: str, qty: int) -> None:
    before = cart.get(item, 0)              # remember the old value now
    run(f"{item} -> {qty}", lambda: set_qty(item, qty), lambda: set_qty(item, before))


def undo_last() -> None:
    if not history:
        print("nothing to undo")
        return
    label, undo = history.pop()
    undo()
    print(f"undo {label}: {cart}")


change("tea", 2)
change("rice", 1)
change("tea", 5)
undo_last()
undo_last()
undo_last()
undo_last()
```

What is new here:

* A **command** is an action saved as data: here a label and the function that reverses it.
* `before` is read when the command is created, and the `lambda` is a closure that keeps it. That is why undoing
  `tea -> 5` restores `2`.
* `history` is a **stack**: the last change is undone first. The same structure drives Ctrl+Z in an editor.
* The run prints `tea -> 2`, `rice -> 1` and `tea -> 5` with the growing cart, then `undo tea -> 5: {'tea': 2,
  'rice': 1}`, `undo rice -> 1: {'tea': 2}`, `undo tea -> 2: {}` and finally `nothing to undo`.

## Common mistakes

* **Patterns for their own sake** - an `AbstractPricingStrategyFactory` for two rules that never change. Start with a
  function; refactor to a pattern when a second or third variation actually appears.
* **Java-style getters/setters and class-only strategies** where a function or `@property` is enough.
* **Singleton classes with `__new__` tricks.** They create hidden global state and make testing hard. Use a module
  object, or better, pass the instance in.
* **Long `if/elif` chains on a type string** spread across the code - a sign a dict dispatch (Strategy/Factory)
  would help.
* **Observers with hidden side effects and unclear order.** Keep handlers small, document the order, and make sure
  one failing handler does not silently stop the others (or does, deliberately).

## Try it yourself

Three short drills. All of them run in the Playground.

1. **Strategy from a dict.** Put `add`, `multiply` and `max` behind the keys `"sum"`, `"product"` and `"max"` and
   apply each to `6` and `7`. *Expected:* `13`, `42`, `7`.
2. **A registry that registers itself.** Write a `@command("name")` decorator that stores functions in a dict, add
   `hello` and `bye`, and call one by name. *Expected:* the chosen function's message, and a clear message of your
   own for an unknown name.
3. **Inject a clock.** Write `greeting(now_hour)` where `now_hour` is a function returning the hour, so that it says
   `Good morning` before 12. Test it with `lambda: 9` and `lambda: 15`. *Expected:* `Good morning`, then
   `Good afternoon`.

For every pattern you use, say in one sentence which change it will make easier.

## Mini assignment

Build a mini "report" tool. Data rows come from a **source** (`CsvSource`, `ListSource` - both with a `rows()`
method, described by a Protocol). Output goes through a **factory** of exporters (`csv`, `text`, `markdown`).
Totals use a **strategy** chosen from a dict (`sum`, `average`, `max`). Inject everything into a `ReportService`.
Write two plain `assert`-based tests using a fake source, and explain in a comment which pattern each part uses and
what you would have written without it.

## Summary

* Design patterns name proven solutions; in Python many become simple functions, dicts and decorators.
* Strategy = pass/pick a function; Factory = registry dict; Observer = list of callbacks; Adapter = translating
  wrapper; Singleton = module object.
* Dependency injection (collaborators passed in) is the most valuable habit - it makes code testable with fakes.
* Use a pattern when it removes real duplication or coupling, not before.
* Next: making correct code fast - **performance and profiling**.
