---
id: py-type-hints
title: Type Hints
module: py-type-hints
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [py-oop-classes, py-functions]
objectives:
  - Annotate variables, parameters and return values with built-in and generic types.
  - Use X | None, unions, list[...], dict[...], tuple[...] and Callable correctly.
  - Describe data shapes with dataclasses, TypedDict and Protocol.
  - Explain that hints are not enforced at runtime and run a static checker such as mypy.
challenges: [py-type-hints-ch-refactor-dataclass]
quiz:
  - type: choice
    question: 'What happens when you call `def double(n: int) -> int` with `double("ab")`?'
    options:
      - "TypeError at runtime because of the annotation"
      - "It returns 'abab' - Python does not enforce hints; a type checker like mypy would report the error"
      - "SyntaxError"
      - "The string is converted to int automatically"
    answer: 1
    explanation: Annotations are metadata. Only tools (mypy, pyright, your editor) check them.
  - type: choice
    question: Which annotation fits a function that returns a user or nothing when not found?
    options: ["-> User", "-> User | None", "-> None", "-> list[User]"]
    answer: 1
    explanation: X | None (Python 3.10+, or Optional[X] earlier) says "an X or None". Callers must handle None.
  - type: output
    question: What does this print?
    code: |
      def total(prices: list[float]) -> float:
          return sum(prices)

      print(total.__annotations__["return"].__name__)
      print(total([1, 2]))
    answer: |
      float
      3
    explanation: Annotations are stored in __annotations__. sum of ints is the int 3 - the hint did not convert anything.
  - type: choice
    question: When is a Protocol the right tool?
    options:
      - "When you want to force classes to inherit from a base class"
      - "When any object with certain methods should be accepted, without inheritance (static duck typing)"
      - "To validate JSON at runtime"
      - "To make a class immutable"
    answer: 1
    explanation: A Protocol describes required methods/attributes; any class that has them matches structurally.
  - type: choice
    question: "Which is the modern way (3.9+) to annotate a dict from names to lists of scores?"
    options: ["Dict[str, List[int]] only", "dict[str, list[int]]", "dict(str, list)", "{str: [int]}"]
    answer: 1
    explanation: Since 3.9 the built-in types are generic. typing.Dict/List still work but are deprecated aliases.
exercise:
  prompt: >
    Add type hints and finish `parse_scores`: it takes lines like `"Rina:90"` and returns a `dict[str, int]`,
    skipping lines without a colon. `best` returns the `(name, score)` tuple with the highest score, or `None` for
    an empty dict. The program prints `{'Rina': 90, 'Tamim': 75}`, `('Rina', 90)` and `None`.
  language: python
  starter: |
    def parse_scores(lines):
        return {}  # TODO


    def best(scores):
        pass  # TODO


    data = ["Rina:90", "broken line", "Tamim:75"]
    scores = parse_scores(data)
    print(scores)
    print(best(scores))
    print(best({}))
  expectedOutput: |
    {'Rina': 90, 'Tamim': 75}
    ('Rina', 90)
    None
  hint: "Signature: def best(scores: dict[str, int]) -> tuple[str, int] | None. Use max(scores.items(), key=lambda kv: kv[1])."
  solution: |
    def parse_scores(lines: list[str]) -> dict[str, int]:
        scores: dict[str, int] = {}
        for line in lines:
            if ":" not in line:
                continue
            name, score = line.split(":", 1)
            scores[name.strip()] = int(score)
        return scores


    def best(scores: dict[str, int]) -> tuple[str, int] | None:
        if not scores:
            return None
        return max(scores.items(), key=lambda kv: kv[1])


    data = ["Rina:90", "broken line", "Tamim:75"]
    scores = parse_scores(data)
    print(scores)
    print(best(scores))
    print(best({}))
---

## Why it matters

Open a function you did not write: `def process(data, cfg, flag=None):`. What is `data` - a list, a dict, a
DataFrame? What does it return? Without types you read the whole body, or you guess and find out in production.

**Type hints** (Python 3.5+, much nicer since 3.10) write the answer into the signature:
`def process(data: list[Order], cfg: Config, flag: bool = False) -> Report:`. Editors use them for autocomplete and
inline errors, **static type checkers** such as mypy and pyright find bugs before you run anything, and frameworks
such as FastAPI, Pydantic, dataclasses and Typer use them to generate validation and documentation. Most
professional Python codebases now require them on public functions.

## The simple explanation

A type hint is a label after a colon (parameters and variables) or after `->` (return value):

```python
def greet(name: str, times: int = 1) -> str:
    return ", ".join([f"Hello {name}"] * times)

count: int = 0
print(greet("Rina", 2))
```

* Hints are **not checked when the program runs**. They are notes for humans and tools.
* Built-in types are written as-is: `int`, `float`, `str`, `bool`, `bytes`, `None`.
* Containers say what they contain: `list[int]`, `dict[str, float]`, `set[str]`,
  `tuple[int, int]` (exactly two ints), `tuple[str, ...]` (any number of strings).
* `A | B` means "A or B" (Python 3.10+). `str | None` means "maybe missing".
* `Callable[[int, int], int]` is "a function taking two ints and returning an int".
* Your own classes are types too: `def pay(invoice: Invoice) -> Receipt:`.

## Real-world analogy

Electrical plugs are shaped so that a 220 V appliance does not fit a 110 V socket. The shape is a type hint: it
tells you, before you plug anything in, whether it fits. Python's plugs are made of soft rubber - you *can* force
the wrong one in at runtime - but a type checker is the electrician who walks through the building before opening
day and flags every mismatched plug.

## Code example

```python
from dataclasses import dataclass
from typing import Callable, Protocol, TypedDict


@dataclass
class Order:
    id: int
    customer: str
    amount: float
    coupon: str | None = None


class OrderJSON(TypedDict):          # shape of a plain dict, e.g. parsed JSON
    id: int
    customer: str
    amount: float


class Notifier(Protocol):            # anything with a send(str) -> None method fits
    def send(self, message: str) -> None: ...


class ConsoleNotifier:               # note: does NOT inherit from Notifier
    def send(self, message: str) -> None:
        print("NOTIFY:", message)


def from_json(raw: OrderJSON) -> Order:
    return Order(raw["id"], raw["customer"], raw["amount"])


def total(orders: list[Order], rule: Callable[[Order], float] = lambda o: o.amount) -> float:
    return sum(rule(o) for o in orders)


def find(orders: list[Order], order_id: int) -> Order | None:
    for o in orders:
        if o.id == order_id:
            return o
    return None


def report(orders: list[Order], notifier: Notifier) -> None:
    notifier.send(f"{len(orders)} orders, total {total(orders):.2f}")


orders = [from_json({"id": 1, "customer": "Rina", "amount": 120.0}),
          Order(2, "Tamim", 80.5, coupon="EID10")]

found = find(orders, 3)
if found is not None:                # narrowing: after this check the checker knows found is an Order
    print(found.customer)
else:
    print("order 3 not found")

print(total(orders, rule=lambda o: o.amount * 0.9 if o.coupon else o.amount))
report(orders, ConsoleNotifier())
```

Run a static checker in your project (it reads the code without executing it):

```bash norun
python -m pip install mypy
mypy src/                      # or: mypy --strict app.py
```

## Step-by-step walkthrough

1. `Order` is a dataclass, so its annotations double as field definitions. `coupon: str | None = None` makes the
   optional field explicit.
2. `OrderJSON` is a `TypedDict`: it describes a **dict** with known keys. Nothing changes at runtime - it is still a
   normal dict - but mypy will complain about `raw["amout"]` (typo) or a string amount.
3. `Notifier` is a `Protocol`. `ConsoleNotifier` never mentions it, yet it is accepted by `report` because it has a
   matching `send` method. This is duck typing that a checker can verify.
4. `total` takes an optional `rule` parameter typed as `Callable[[Order], float]`, so passing a function with the
   wrong signature is flagged.
5. `find` returns `Order | None`. If you wrote `find(orders, 3).customer`, mypy would say *Item "None" of
   "Order | None" has no attribute "customer"* - exactly the bug that crashes with `AttributeError` at runtime.
   The `if found is not None:` check **narrows** the type.
6. Run `mypy` on a file and it reports problems with line numbers; it never runs your code. Add it to CI so the
   checks happen on every pull request.

Useful extras you will meet: `Any` (opt out of checking - use sparingly), `Literal["asc", "desc"]` (only these
values), `Final` (do not reassign), `TypeVar` / the 3.12 syntax `def first[T](items: list[T]) -> T:` for generic
functions, and `from __future__ import annotations` in older codebases to allow forward references.

## Common mistakes

* **Believing hints validate input.** `int` in a signature does not convert `"5"` to `5`. Validate external data
  (JSON, forms, CSV) explicitly or with a library such as Pydantic.
* **Lying hints.** A function annotated `-> int` that sometimes returns `None` is worse than no hint. Use
  `int | None` and make callers handle it.
* **Overusing `Any`.** Every `Any` switches the checker off for that value and everything derived from it.
* **Mutable default with a hint** - `def f(items: list[str] = [])` is still the shared-default bug. Use
  `items: list[str] | None = None`.
* **Using `list` as a variable name** and then `list[int]` in a hint - you shadowed the built-in.
* **Annotating everything inside small functions.** Local variables are usually inferred; annotate signatures,
  class attributes and empty containers (`names: list[str] = []`).

## Mini assignment

Take a script you wrote earlier in this track (for example the inventory challenge) and add complete hints to every
function signature and dataclass. Introduce one deliberate bug - pass a `str` where an `int` is expected - install
mypy in a venv and run `mypy --strict yourfile.py`. Read each message, fix them all, and note which ones would have
crashed at runtime and which were only style issues.

## Summary

* Hints document types in signatures: `def f(x: int) -> str:`; they are not enforced at runtime.
* Use built-in generics (`list[int]`, `dict[str, float]`), `X | None` for optional values and `Callable` for
  functions.
* Dataclasses, `TypedDict` and `Protocol` describe objects, dict shapes and duck-typed interfaces.
* Static checkers (mypy, pyright) and editors turn hints into early bug reports - run them in CI.
* Next: **logging**, the professional replacement for scattered `print` calls.
