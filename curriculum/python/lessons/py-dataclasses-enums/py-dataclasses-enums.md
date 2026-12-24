---
id: py-dataclasses-enums
title: Dataclasses and Enums - Data That Explains Itself
module: py-dataclasses-enums
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [py-oop-classes]
objectives:
  - Validate and complete data in __post_init__ and refuse bad objects early.
  - Control a dataclass with frozen, order, kw_only and field(), and copy it with replace.
  - Replace loose strings and numbers with an Enum, and look members up by value or by name.
  - Convert between dataclasses with enums and plain dictionaries for JSON.
challenges: [py-dataclasses-enums-ch-order-status, py-dataclasses-enums-ch-predict-copies]
quiz:
  - type: output
    question: What does this print?
    code: |
      from enum import Enum

      class Size(Enum):
          SMALL = "S"
          LARGE = "L"

      print(Size("L").name, Size["SMALL"].value, Size.SMALL == "S")
    answer: "LARGE S False"
    explanation: Round brackets look up by value, square brackets by name. A member of a plain Enum is never equal to its raw value.
  - type: choice
    question: "What is the main advantage of `status == Status.PAID` over `status == \"paid\"`?"
    options:
      - "It runs much faster"
      - "A typing mistake such as Status.PIAD fails immediately with AttributeError, while \"piad\" is silently never equal"
      - "Strings cannot be compared with =="
      - "Enums need less memory than any string"
    answer: 1
    explanation: Misspelled strings give a wrong answer without an error. Misspelled member names stop the program at the right line.
  - type: output
    question: What does this print?
    code: |
      from dataclasses import dataclass, replace

      @dataclass(frozen=True)
      class Price:
          amount: int
          currency: str = "BDT"

      a = Price(100)
      b = replace(a, amount=120)
      print(a.amount, b, a == Price(100, "BDT"))
    answer: "100 Price(amount=120, currency='BDT') True"
    explanation: replace builds a new object and leaves the old one unchanged. Two dataclass objects with equal fields are equal.
  - type: choice
    question: When does `__post_init__` run?
    options:
      - "Before __init__, to prepare the arguments"
      - "Only when you call it yourself"
      - "At the end of the generated __init__, when all fields have their values"
      - "Every time a field changes"
    answer: 2
    explanation: That is why it is the right place for checks and calculated fields. It does not run again when you assign to a field later.
  - type: output
    question: What does this print?
    code: |
      from dataclasses import dataclass, field

      @dataclass(order=True)
      class Task:
          priority: int
          title: str = field(compare=False)

      tasks = [Task(2, "Write report"), Task(1, "Call bank"), Task(2, "Answer mail")]
      print([t.title for t in sorted(tasks)], Task(1, "A") == Task(1, "B"))
    answer: "['Call bank', 'Write report', 'Answer mail'] True"
    explanation: "Only priority is compared. Equal priorities keep their original order, and compare=False also removes the title from ==."
  - type: choice
    question: "`json.dumps(asdict(order))` raises `TypeError: Object of type Status is not JSON serializable`. What is the best fix?"
    options:
      - "Write json.dumps(str(order))"
      - "Remove the enum and go back to strings everywhere"
      - "Put the member's value into the dictionary, for example data[\"status\"] = order.status.value"
      - "Mark the dataclass as frozen"
    answer: 2
    explanation: asdict copies the member as it is. Convert at the edge of the program - .value on the way out, Status(text) on the way in - and keep the enum inside.
  - type: choice
    question: Which data is a poor fit for an Enum?
    options:
      - "The days of the week"
      - "The names of the shop's products, which staff add every day"
      - "The states of a support ticket"
      - "The payment methods that the code handles"
    answer: 1
    explanation: An enum is a fixed list written in the code. Data that users add or change belongs in a file or a database.
exercise:
  prompt: >
    A discount above 100 percent makes no sense, but the class accepts it. Add a `__post_init__` that raises
    `ValueError` with the message `percent must be 0-100` when the value is outside 0 to 100. Leave the lines below the
    class unchanged.
  language: python
  starter: |
    from dataclasses import dataclass

    @dataclass(frozen=True)
    class Discount:
        code: str
        percent: int

    for percent in (100, 150):
        try:
            print(Discount("EID", percent))
        except ValueError as e:
            print("refused:", e)
  expectedOutput: |
    Discount(code='EID', percent=100)
    refused: percent must be 0-100
  hint: "`__post_init__(self)` can read self.percent. In Python you may write 0 <= x <= 100."
  solution: |
    from dataclasses import dataclass

    @dataclass(frozen=True)
    class Discount:
        code: str
        percent: int

        def __post_init__(self):
            if not 0 <= self.percent <= 100:
                raise ValueError("percent must be 0-100")

    for percent in (100, 150):
        try:
            print(Discount("EID", percent))
        except ValueError as e:
            print("refused:", e)
---

## Why it matters

Look at this line: `create("R-7", 2, True, "pd")`. What is `2`? What is `True`? Is `"pd"` paid or pending? Code like this
works on the day it is written, and three months later nobody dares to change it. Two small tools from the standard
library solve most of the problem. A **dataclass** gives a record a name, named fields and rules. An **Enum** gives a
name to every allowed choice. You already know simple dataclasses from the OOP lesson. Here you use them as people do in
professional code: with validation, safe copies and clean conversion to JSON.

## The simple explanation

**Enum: a fixed list of names.** You write a class that inherits from `Enum`, with one line for each choice:

```python
from enum import Enum

class Status(Enum):
    PENDING = "pending"
    PAID = "paid"
    SHIPPED = "shipped"

s = Status.PAID
print(s.name, s.value, s is Status("paid"), Status["PAID"] is s)
print([member.value for member in Status])
```

Each member exists only once, so you may compare with `is` or `==`. `Status("paid")` finds a member by its **value** and
raises `ValueError` for an unknown one. `Status["PAID"]` finds it by its **name**. A loop over the class gives all
members in order.

**Dataclass: switches worth knowing.**

| Write | Effect |
|---|---|
| `@dataclass(frozen=True)` | fields cannot be assigned after creation |
| `@dataclass(order=True)` | `<`, `>` and `sorted` work, comparing the fields from top to bottom |
| `@dataclass(kw_only=True)` | every argument must be written with its name |
| `field(default_factory=list)` | a new list for every object |
| `field(compare=False)`, `field(repr=False)` | leave this field out of comparisons, or out of the printed form |
| `field(init=False)` | not an argument; you set it yourself |

**`__post_init__`** runs at the end of the generated `__init__`. Check the values there, and calculate fields that depend
on others. Two functions complete the set: `replace(obj, field=new)` makes a changed copy, and `asdict(obj)` makes a
dictionary.

## Real-world analogy

An Enum is the row of tick boxes on an official form: single, married, widowed. Nobody can write "it's complicated"
into a tick box. A dataclass is the form itself, with a printed label on every line. And `__post_init__` is the clerk
at the window who looks at the form before it gets a stamp: "the date of birth is missing, please fill it in". A
mistake costs one minute at the window. Found a year later in the archive, it costs a week.

## Visual explanation

```text
 outside (text, JSON)            inside (your program)             outside again

 {"id": "R-7",                   Order(                            {"id": "R-7",
  "status": "paid",   --------->    id="R-7",          --------->   "status": "paid",
  "total": 450}       Status(..)    status=Status.PAID,  .value     "total": 450}
                      __post_init__ total=450)           asdict
                          |
                          +--> bad value? ValueError HERE, not three functions later
```

## Code example

A courier company moves parcels through fixed states. The rules live next to the data.

```python
from dataclasses import dataclass, field, replace
from enum import Enum


class State(Enum):
    BOOKED = "booked"
    ON_THE_WAY = "on the way"
    DELIVERED = "delivered"
    RETURNED = "returned"

    def is_final(self):
        return self in (State.DELIVERED, State.RETURNED)


NEXT = {
    State.BOOKED: {State.ON_THE_WAY},
    State.ON_THE_WAY: {State.DELIVERED, State.RETURNED},
}


@dataclass(frozen=True, kw_only=True)
class Parcel:
    code: str
    weight: float
    state: State = State.BOOKED
    fee: int = field(init=False)

    def __post_init__(self):
        if self.weight <= 0:
            raise ValueError(f"weight must be positive, got {self.weight}")
        object.__setattr__(self, "fee", 60 if self.weight <= 1 else 60 + round((self.weight - 1) * 20))

    def move_to(self, new_state):
        if new_state not in NEXT.get(self.state, set()):
            raise ValueError(f"{self.state.value} -> {new_state.value} is not allowed")
        return replace(self, state=new_state)


p = Parcel(code="DHK-19", weight=2.5)
print(p)
q = p.move_to(State.ON_THE_WAY).move_to(State.DELIVERED)
print(p.state.name, q.state.name, q.state.is_final())

for attempt in (lambda: q.move_to(State.BOOKED), lambda: Parcel(code="X", weight=0)):
    try:
        attempt()
    except ValueError as e:
        print("refused:", e)
```

## Step-by-step walkthrough

1. An Enum is a class, so it can have methods. `is_final` keeps the question "is this parcel finished?" in one place.
2. `NEXT` maps each state to the states that may follow. Members are hashable, so they work as dict keys and in sets.
   Final states have no entry, and `NEXT.get(..., set())` turns that into "nothing is allowed".
3. `kw_only=True` forces `Parcel(code="DHK-19", weight=2.5)`. The call explains itself, and swapped arguments are
   impossible. It also allows fields without a default to stand after fields with one.
4. `fee` has `field(init=False)`: the caller cannot pass it in. `__post_init__` calculates it: 60 taka plus 1.5 extra
   kilograms at 20 taka is `90`.
5. The class is frozen, so even `__post_init__` may not write `self.fee = ...`. `object.__setattr__` is the accepted way
   around this, for this place only. If you find it ugly, use a property for calculated values instead.
6. `move_to` does not change the parcel. `replace` builds a new one, and `__post_init__` runs again and checks it. That is
   why `p` is still `BOOKED` while `q` is `DELIVERED`.
7. The two bad attempts end with `refused: delivered -> booked is not allowed` and
   `refused: weight must be positive, got 0`. The `lambda` only delays each call until we are inside the `try`.

## Another worked example

The next step is the border between the program and the outside world. We read tickets from JSON, sort them by urgency
and write them back.

```python
import json
from dataclasses import asdict, dataclass, field
from enum import Enum, IntEnum


class Priority(IntEnum):
    HIGH = 1
    NORMAL = 2
    LOW = 3


class Topic(Enum):
    BILLING = "billing"
    TECHNICAL = "technical"


@dataclass(order=True)
class Ticket:
    priority: Priority
    number: int
    topic: Topic = field(compare=False)
    tags: list[str] = field(default_factory=list, compare=False, repr=False)


def from_dict(d):
    return Ticket(Priority[d["priority"]], d["number"], Topic(d["topic"]), d.get("tags", []))


def to_dict(t):
    return asdict(t) | {"priority": t.priority.name, "topic": t.topic.value}


text = """[{"number": 7, "priority": "NORMAL", "topic": "billing"},
           {"number": 9, "priority": "HIGH", "topic": "technical", "tags": ["login"]},
           {"number": 4, "priority": "NORMAL", "topic": "refund"}]"""

tickets = []
for d in json.loads(text):
    try:
        tickets.append(from_dict(d))
    except ValueError as e:
        print("ticket", d["number"], "skipped:", e)

for t in sorted(tickets):
    print(t.priority.name, t.number, json.dumps(to_dict(t)))
print(Priority.HIGH < Priority.LOW)
```

What is new here:

* `IntEnum` members are also numbers, so `<` and sorting work. A plain `Enum` has no order; `<` would raise `TypeError`.
  Use `IntEnum` only when the order means something.
* `order=True` compares `priority` first and then `number`. `compare=False` keeps topic and tags out of it.
* `Priority[...]` reads by name and `Topic(...)` by value, whichever the JSON contains. The unknown topic stops at the
  border: `ticket 4 skipped: 'refund' is not a valid Topic`.
* `asdict(t) | {...}` takes all fields and overwrites the two that JSON should show as text. The first ticket printed is
  number 9, with `"priority": "HIGH", "number": 9, "topic": "technical", "tags": ["login"]`.

## Common mistakes

* **Comparing a member with its value.** `Status.PAID == "paid"` is `False` for a plain `Enum`. Convert the text with
  `Status(text)` first. (`StrEnum`, since Python 3.11, has members that are strings.)
* **Forgetting the brackets difference.** `Status("PAID")` raises `ValueError` if the value is `"paid"`. Round brackets
  mean value, square brackets mean name.
* **Believing that annotations check types.** `weight: float` accepts the text `"heavy"`. What matters must be checked in
  `__post_init__`.
* **Believing that frozen is deep.** A frozen object cannot get a new list, but the list inside it can still grow. Use a
  tuple when the contents must not change.
* **Two members with the same value.** The second becomes an alias of the first and disappears from the loop. Put
  `@unique` from the `enum` module above the class to forbid this.
* **An enum for data that changes.** Product names or cities belong in a table, not in the code.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Traffic light.** Write an Enum `Light` with `RED = 30`, `YELLOW = 5` and `GREEN = 40` (seconds). Print the length of
   one full cycle by looping over the class. *Expected:* `75`.
2. **Safe lookup.** Write `parse(text)` that returns the matching member of `Status` from this lesson, or `None` for an
   unknown value, ignoring upper case and spaces. Try `" Paid "` and `"lost"`. *Expected:* `Status.PAID None`.
3. **Sorted players.** Write an ordered dataclass `Player` with `points` and `name`. Sort `(30, "Mim")`, `(45, "Rafi")` and
   `(30, "Anik")` in descending order and print the names. *Expected:* `['Rafi', 'Mim', 'Anik']`.

If drill 3 gives `Rafi, Anik, Mim`, think about what `reverse=True` does with names when the points are equal.

## Mini assignment

Model a small clinic. Write an Enum `Visit` with the states booked, waiting, with doctor, done and missed, and a table of
allowed steps. Write a frozen dataclass `Appointment` with patient, phone, a time and a state. Check in
`__post_init__` that the name is not empty and that the time has a time zone. Add `move_to` as in the parcel example,
load three appointments from JSON (one of them with an unknown state), and print one line for each and one clear message
for the bad one.

## Summary

* An Enum names every allowed choice; typing mistakes fail at once instead of comparing unequal.
* `Status("paid")` looks up by value, `Status["PAID"]` by name, and a loop gives all members.
* `__post_init__` checks and completes a dataclass, so an invalid object never exists.
* `frozen=True` with `replace` gives safe copies; `order`, `kw_only` and `field()` adjust the rest.
* Convert at the border: text to enum on the way in, `.value` or `.name` on the way out.
* Next: **iterators and generators**, the mechanism behind the loops you just used.
