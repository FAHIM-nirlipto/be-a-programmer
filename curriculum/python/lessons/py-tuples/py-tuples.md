---
id: py-tuples
title: Tuples and Unpacking
module: py-tuples
order: 1
difficulty: beginner
minutes: 25
language: python
prerequisites: [py-lists]
objectives:
  - Create tuples, including the one-item tuple, and explain why they are immutable.
  - Unpack tuples into variables, including star-unpacking with *rest.
  - Choose between a list and a tuple for a given piece of data.
  - Use tuples as dictionary keys and named tuples for readable records.
challenges: [py-tuples-ch-predict-unpacking, py-tuples-ch-stats-tuple]
quiz:
  - type: output
    question: What does this print?
    code: |
      t = (5)
      u = (5,)
      print(type(t).__name__, type(u).__name__)
    answer: "int tuple"
    explanation: Parentheses alone are just grouping. The comma makes a tuple, so a one-item tuple needs a trailing comma.
  - type: output
    question: What does this print?
    code: |
      first, *middle, last = [1, 2, 3, 4, 5]
      print(first, middle, last)
    answer: "1 [2, 3, 4] 5"
    explanation: The starred name collects everything that is not assigned to the other names, always as a list.
  - type: choice
    question: What happens when you run `point = (1, 2)` and then `point[0] = 10`?
    options:
      - "point becomes (10, 2)"
      - "A TypeError is raised because tuples are immutable"
      - "A new item is appended"
      - "Nothing happens"
    answer: 1
    explanation: "Tuples cannot be changed after creation: TypeError: 'tuple' object does not support item assignment."
  - type: choice
    question: Which of these can be used as a dictionary key?
    options: ["[1, 2]", "(1, 2)", "{1, 2}", "{\"a\": 1}"]
    answer: 1
    explanation: Dict keys must be hashable. A tuple of immutable values is hashable; lists, sets and dicts are not.
  - type: output
    question: What does this print?
    code: |
      a, (b, c), *d = 1, (2, 3), 4, 5
      print(a + b + c, d)
    answer: "6 [4, 5]"
    explanation: "The left side mirrors the shape of the data: a takes 1, the inner pair is unpacked into b = 2 and c = 3, and the starred name collects the rest as the list [4, 5]."
  - type: choice
    question: "After `t = ([1, 2], 3)`, what does `t[0].append(9)` do?"
    options:
      - "Raises TypeError, because a tuple is immutable"
      - "Works - t is now ([1, 2, 9], 3), because the tuple still holds the same list and that list is mutable"
      - "Creates a new tuple and leaves t unchanged"
      - "Raises AttributeError, because tuples have no append"
    answer: 1
    explanation: Immutable means the tuple's slots cannot point to different objects. It does not freeze the objects inside. append is called on the list, not on the tuple, so it succeeds - and that is also why such a tuple is not hashable.
exercise:
  prompt: >
    The function should return the name and the total of an order as a tuple, and the caller should unpack it
    to print `Rina: 450`. Fix the call site.
  language: python
  starter: |
    def order_summary():
        name = "Rina"
        items = [150, 200, 100]
        return name, sum(items)


    summary = order_summary()
    print(f"{summary}: {summary}")
  expectedOutput: "Rina: 450"
  hint: Unpack the returned pair into two names on the left of the =.
  solution: |
    def order_summary():
        name = "Rina"
        items = [150, 200, 100]
        return name, sum(items)


    name, total = order_summary()
    print(f"{name}: {total}")
---

## Why it matters

Tuples look like lists with round brackets, and beginners often wonder why they exist. They exist because
**some data should not change**: a GPS coordinate, an RGB colour, the result of a function that returns two
values, a row from a database. Making such data immutable prevents accidental modification, lets you use it as a
dictionary key, and communicates intent: "this is one record with a fixed shape". And tuple **unpacking** is one of
the features that makes Python code short and readable - you have already used it in `for i, x in enumerate(...)`.

## The simple explanation

A **tuple** is an ordered, **immutable** sequence.

```python norun
point = (23.81, 90.41)        # latitude, longitude
rgb = 255, 128, 0             # parentheses are optional - the commas make the tuple
single = ("only",)            # one-item tuple needs a trailing comma
empty = ()
```

You can index, slice, loop, use `len`, `in`, `count` and `index` - everything that reads. You cannot append, remove
or assign items.

**Unpacking** assigns each item to a name in one statement:

```python norun
lat, lon = point
name, *scores = ["Rina", 80, 92, 75]   # scores == [80, 92, 75]
```

The number of names must match the number of items, unless one name has a `*`, which gathers the rest into a list.
Use `_` for values you do not care about: `_, lon = point`.

**List or tuple?** A rule of thumb: a **list** is a collection of *similar things* whose count can change (all the
orders today). A **tuple** is a *record* where each position means something different and the shape is fixed
(one order's `(id, customer, total)`).

**Hashable.** Because tuples of immutable values cannot change, Python can compute a stable hash for them, so they
can be dictionary keys and set members: `distances[("Dhaka", "Sylhet")] = 245`.

**Named tuples** give positions names: `from collections import namedtuple` or, with type hints,
`typing.NamedTuple`. You get `p.lat` instead of `p[0]` while keeping a lightweight immutable record.

## Real-world analogy

A list is a shopping basket: you keep adding and removing items. A tuple is a printed receipt: it lists the items
in a fixed order and nobody is allowed to edit it after printing - if something changes you print a new receipt.
Because a receipt never changes, the shop can safely file it by its contents (use it as a key).

## Visual explanation

```text
  record = ("ORD-17", "Rina", 450)
             index 0   index 1  index 2
             order id  customer total      <- each position has its own meaning

  order_id, customer, total = record       <- unpacking: names line up with positions

  head, *tail = (1, 2, 3, 4)
  head = 1      tail = [2, 3, 4]          <- star collects the rest (as a list)
```

## Code example

```python
from typing import NamedTuple


def min_max_avg(values):
    """Return (minimum, maximum, average) as one tuple."""
    return min(values), max(values), sum(values) / len(values)


low, high, avg = min_max_avg([72, 95, 61, 88])
print(f"low={low} high={high} avg={avg:.1f}")

# swapping uses a tuple behind the scenes
a, b = 1, 2
a, b = b, a
print(a, b)

# star-unpacking
command, *arguments = "copy report.txt backup/".split()
print(command, arguments)

# tuples as dictionary keys
distances = {("Dhaka", "Sylhet"): 245, ("Dhaka", "Khulna"): 270}
print(distances[("Dhaka", "Sylhet")])

# looping over a list of tuples
orders = [("ORD-1", "Rina", 450), ("ORD-2", "Karim", 1200)]
for order_id, customer, total in orders:
    print(f"{order_id}: {customer} paid {total}")


class City(NamedTuple):
    name: str
    population_m: float


dhaka = City("Dhaka", 10.3)
print(dhaka.name, dhaka.population_m, dhaka)

try:
    dhaka.population_m = 11
except AttributeError as error:
    print("cannot change:", error)
```

## Step-by-step walkthrough

1. `min_max_avg` returns three values; Python packs them into a tuple. The caller unpacks them into three names.
2. `a, b = b, a` builds the tuple `(2, 1)` on the right, then unpacks it into `a` and `b`.
3. `"copy report.txt backup/".split()` produces a three-item list. `command, *arguments` puts the first item into
   `command` and the remaining two into the list `arguments`.
4. The `distances` dict uses `(from, to)` tuples as keys - you could not do that with lists.
5. In the loop, each tuple is unpacked directly in the `for` header: three names for three positions.
6. `City` is a typed named tuple. It prints as `City(name='Dhaka', population_m=10.3)` and its fields are read-only,
   so the assignment raises `AttributeError`, which we catch and print.

## Another worked example

The first example used tuples to return and carry records. This one shows three more things tuples are quietly
good at: **comparing** (which gives you multi-level sorting for free), **nested unpacking**, and the classic
`namedtuple` with its "changed copy" method.

```python
from collections import namedtuple

# divmod returns a tuple - unpack it straight away
hours, minutes = divmod(135, 60)
print(f"{hours}h {minutes}m")

# tuples compare position by position: first items, then second items, ...
print((2026, 11, 19) < (2026, 12, 1), max((3, "c"), (3, "z")))
results = [("Mitu", 91), ("Rina", 78), ("Karim", 91), ("Sabbir", 52)]
ranked = sorted(results, key=lambda r: (-r[1], r[0]))
print(ranked)

# nested unpacking: the shape on the left mirrors the shape of the data
trips = [("Dhaka", (23.81, 90.41)), ("Sylhet", (24.89, 91.87))]
for city, (lat, lon) in trips:
    print(f"{city:<7} lat={lat} lon={lon}")

# enumerate hands out (position, item) tuples; _ ignores what you do not need
for position, (name, _) in enumerate(ranked, start=1):
    print(position, name)

# namedtuple, the classic spelling; _replace builds a changed COPY
Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
moved = p._replace(x=10)
print(p, moved, p.x + p.y)
```

What is new here:

* Built-in functions return tuples too: `divmod(135, 60)` gives `(2, 15)`, unpacked at once to print `2h 15m`.
* **Tuples compare item by item**, like words in a dictionary. The years are equal, so the months decide:
  `(2026, 11, 19) < (2026, 12, 1)` is `True`, and `max((3, "c"), (3, "z"))` is `(3, 'z')`. The line prints
  `True (3, 'z')`.
* A **tuple as a sort key** sorts on several levels at once. `(-r[1], r[0])` means "highest marks first, then
  name A-Z", so the two students with 91 come out in a fixed order:
  `[('Karim', 91), ('Mitu', 91), ('Rina', 78), ('Sabbir', 52)]`.
* **Nested unpacking** `for city, (lat, lon) in trips` opens the inner tuple in the same step and prints
  `Dhaka   lat=23.81 lon=90.41` and `Sylhet  lat=24.89 lon=91.87`. The `enumerate` loop combines it with `_` and
  prints `1 Karim`, `2 Mitu`, `3 Rina`, `4 Sabbir`.
* A named tuple is still immutable. `p._replace(x=10)` does not change `p`; it returns a new tuple, so the last
  line is `Point(x=3, y=4) Point(x=10, y=4) 7`.

## Common mistakes

* **The missing comma.** `("only")` is just a string. Write `("only",)`.
* **Wrong number of names.** `a, b = (1, 2, 3)` raises `ValueError: too many values to unpack (expected 2)`.
* **Thinking a tuple's contents are frozen deeply.** `t = ([1], 2)` cannot get new items, but the list inside it can
  still be appended to. Such a tuple is also not hashable.
* **Using tuples for growing collections.** If you keep doing `t = t + (x,)`, you want a list.
* **Unreadable positions.** `record[3]` means nothing to the reader. Unpack into names or use a `NamedTuple`.

```python norun
a, b = (1, 2, 3)   # ValueError: too many values to unpack (expected 2)
```

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Swap.** Start with `x, y = "left", "right"`, swap the two values in one line without a third variable, and
   print them. *Expected:* `right left`.
2. **First and last.** Unpack `"a b c d e".split()` so that you keep only the first and the last item and ignore
   everything in between with `*_`. Print both. *Expected:* `a e`.
3. **Split the bill.** Write `split_bill(total, people)` that returns a tuple `(share, leftover)` of whole taka
   (hint: `divmod`). Unpack the result of `split_bill(1000, 3)` into two names and print them.
   *Expected:* `333 1`.

If unpacking fails with `ValueError`, print the value you are unpacking and count its items - the number of
names on the left must match exactly, unless one of them has a star.

## Mini assignment

Represent five students as `(name, roll, marks)` tuples in a list. Loop over them with unpacking to print a
table. Sort them by marks using `sorted(students, key=lambda s: s[2], reverse=True)`, then convert the definition
to a `NamedTuple` called `Student` and change the key to `lambda s: s.marks`. Which version is easier to read? Also
store the exam room for some `(building, floor)` pairs in a dict keyed by tuples.

## Summary

* Tuples are ordered and immutable; the comma creates them, so `(x,)` is a one-item tuple.
* Unpacking assigns positions to names; `*rest` gathers the leftovers into a list.
* Use lists for changing collections of similar things, tuples for fixed-shape records.
* Tuples of immutable values are hashable, so they can be dict keys and set members.
* `NamedTuple` gives tuple fields readable names.
