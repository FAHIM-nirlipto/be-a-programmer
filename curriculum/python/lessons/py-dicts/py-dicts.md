---
id: py-dicts
title: Dictionaries - Key-Value Data
module: py-dicts
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-sets]
objectives:
  - Create dictionaries and read values safely with [] and get().
  - Add, update and delete entries; merge dicts with update() and the | operator.
  - Loop over keys, values and items().
  - Know which values can be keys and that dicts keep insertion order.
challenges: [py-dicts-ch-predict-get]
quiz:
  - type: output
    question: What does this print?
    code: |
      stock = {"apple": 5, "mango": 0}
      print(stock.get("banana"), stock.get("banana", 0), stock["mango"])
    answer: "None 0 0"
    explanation: get returns None (or the given default) for a missing key instead of raising KeyError.
  - type: choice
    question: What does `prices["kiwi"]` do when the key "kiwi" does not exist?
    options: ["Returns None", "Returns 0", "Raises KeyError", "Adds kiwi with value None"]
    answer: 2
    explanation: Square-bracket lookup of a missing key raises KeyError. Use get() or `in` when the key may be missing.
  - type: output
    question: What does this print?
    code: |
      a = {"x": 1, "y": 2}
      b = {"y": 20, "z": 30}
      print(a | b)
    answer: "{'x': 1, 'y': 20, 'z': 30}"
    explanation: "| (Python 3.9+) merges two dicts into a new one; for duplicate keys the right-hand side wins."
  - type: output
    question: What does this print?
    code: |
      ages = {"Rina": 21, "Karim": 25}
      for name, age in ages.items():
          print(f"{name}={age}", end=" ")
    answer: "Rina=21 Karim=25"
    explanation: items() yields (key, value) pairs in insertion order, which dicts have guaranteed since Python 3.7.
  - type: choice
    question: Which of these cannot be a dictionary key?
    options: ["42", "\"email\"", "(3, 4)", "[3, 4]"]
    answer: 3
    explanation: Keys must be hashable. Lists are mutable and therefore unhashable.
  - type: output
    question: What does this print?
    code: |
      d = {"a": 1}
      d["b"] = 2
      d["a"] = 10
      d.pop("c", None)
      print(d, len(d))
    answer: "{'a': 10, 'b': 2} 2"
    explanation: "Assigning to the existing key a replaces its value but keeps its original position; b is added at the end. pop with a default does nothing for the missing key c, so two entries remain."
  - type: choice
    question: "Why does `user.get(\"address\", {}).get(\"city\", \"unknown\")` pass `{}` as the first default?"
    options:
      - "Because get() requires a default argument"
      - "So that the second .get() is called on an empty dict instead of None when there is no address"
      - "To add an empty address to the user dict"
      - "Because {} is faster than None"
    answer: 1
    explanation: "Without the default, a missing address gives None, and None.get(...) raises AttributeError. With {} the chain keeps working and the second get returns \"unknown\". get() never changes the dict."
exercise:
  prompt: >
    Increase the price of "tea" by 10 and add a new product "coffee" costing 120, then print the dict:
    `{'tea': 60, 'biscuit': 30, 'coffee': 120}`.
  language: python
  starter: |
    prices = {"tea": 50, "biscuit": 30}
    prices["tea"] + 10
    prices.get("coffee", 120)
    print(prices)
  expectedOutput: "{'tea': 60, 'biscuit': 30, 'coffee': 120}"
  hint: "Reading a value does not change the dict. You need assignments: prices[key] = new_value."
  solution: |
    prices = {"tea": 50, "biscuit": 30}
    prices["tea"] += 10
    prices["coffee"] = 120
    print(prices)
---

## Why it matters

A list answers "what is item number 3?". Real programs more often ask "what is the price of *tea*?", "which user
has the email *rina@example.com*?", "how many orders did *Sylhet* get?". A **dictionary** answers questions by
**name** instead of by position, in constant time. Dicts are everywhere in Python: JSON from an API becomes a dict,
configuration is a dict, Django passes context to templates as a dict, and Python itself stores each object's
attributes in one. Fluency with dicts is a core professional skill.

## The simple explanation

A dict maps **keys** to **values**:

```python norun
student = {"name": "Rina", "roll": 17, "marks": [78, 91]}
```

* Keys are unique and must be **hashable** (strings, numbers, tuples of those). Values can be anything.
* Since Python 3.7, dicts **remember insertion order**.

**Reading:**

* `student["name"]` returns the value, or raises `KeyError` if the key is missing.
* `student.get("email")` returns `None` when missing; `student.get("email", "n/a")` returns your default.
* `"email" in student` checks whether a **key** exists.

**Writing:**

* `student["email"] = "rina@x.com"` adds or replaces.
* `del student["roll"]` deletes (KeyError if missing); `student.pop("roll", None)` deletes and returns the value,
  with a default for a missing key.
* `student.update({"city": "Dhaka"})` merges another dict into this one; `merged = a | b` creates a **new** merged
  dict (Python 3.9+), and `a |= b` updates in place.

**Looping:**

* `for key in d:` loops over keys.
* `d.values()` gives the values, `d.items()` gives `(key, value)` pairs - unpack them in the loop header.

`len(d)` counts entries. A **dict comprehension** builds a dict in one expression -
`{name: len(name) for name in names}` - you will practise that in the comprehensions lesson.

## Real-world analogy

A dictionary is a phone's contact list. You never ask for "contact number 213"; you type a name and get the
number. Each name appears once (adding a second "Rina" replaces the first unless you change the name). Looking a
name up is instant even with thousands of contacts, because the phone does not read every contact - it jumps to the
right place. A contact whose name you type but which does not exist gives "no results" - that is `get()` returning
`None` - or an angry error if you insist (`KeyError` from `[]`).

## Visual explanation

```text
  prices = {"tea": 50, "biscuit": 30, "coffee": 120}

     key            value
   +-----------+---------+
   | "tea"     |   50    |   prices["tea"]      -> 50
   | "biscuit" |   30    |   prices.get("cake") -> None
   | "coffee"  |  120    |   "coffee" in prices -> True
   +-----------+---------+
   keys: unique + hashable      values: anything
```

## Code example

```python
product = {"sku": "TEA-01", "name": "Green tea", "price": 180, "tags": ["drink", "hot"]}

print(product["name"])
print(product.get("discount", 0))
print("price" in product, "discount" in product)

product["price"] = 165            # update
product["stock"] = 40             # add
removed = product.pop("tags")     # delete and keep the value
print("removed tags:", removed)

for key, value in product.items():
    print(f"{key:>6}: {value}")

print(list(product.keys()))
print(sum(v for v in product.values() if isinstance(v, int)))

defaults = {"currency": "BDT", "stock": 0}
full = defaults | product          # product's values win
print(full["currency"], full["stock"])

# nested dicts: JSON-like data
user = {"name": "Karim", "address": {"city": "Sylhet", "zip": "3100"}}
print(user["address"]["city"])
print(user.get("phone", {}).get("mobile", "no phone"))
```

## Step-by-step walkthrough

1. `product["name"]` reads by key. `product.get("discount", 0)` gives `0` because the key is missing.
2. `"price" in product` checks keys only - never values.
3. Assigning to an existing key replaces the value; assigning to a new key adds an entry at the end.
4. `pop("tags")` removes the entry and returns `['drink', 'hot']`.
5. `items()` yields pairs; `{key:>6}` right-aligns keys in a 6-wide column, producing a neat table in insertion
   order: sku, name, price, stock.
6. `sum(v for v in product.values() if isinstance(v, int))` adds the integer values: `165 + 40 = 205`.
7. `defaults | product` builds a new dict where keys from the right side override the left, so `stock` is `40`
   and `currency` comes from the defaults. This "defaults merged with overrides" pattern is very common in
   configuration code.
8. Nested dicts are read with chained brackets. Chained `get` calls with `{}` defaults read optional nested data
   without crashing.

## Another worked example

The first example edited one product record. A dict is just as often a **table of running numbers** that many
small events update. Here a shop's stock is changed by deliveries and sales, sold-out products are removed
safely, and the result is reported in sorted order.

```python
stock = {"tea": 12, "rice": 0, "oil": 5}
deliveries = [("rice", 20), ("sugar", 15), ("tea", 8)]
sales = [("tea", 5), ("oil", 5), ("milk", 1)]

for item, qty in deliveries:
    if item in stock:
        stock[item] += qty
    else:
        stock[item] = qty            # first time we see this product

for item, qty in sales:
    if stock.get(item, 0) >= qty:
        stock[item] -= qty
    else:
        print("cannot sell", qty, item)

# remove sold-out products: loop over a COPY of the keys
for item in list(stock):
    if stock[item] == 0:
        del stock[item]
print(stock)

for item in sorted(stock):
    print(f"{item:<6}{stock[item]:>3}")
lowest = min(stock, key=stock.get)
print("reorder first:", lowest, "| total units:", sum(stock.values()))

# dict() from pairs, and |= to apply overrides in place
settings = dict([("theme", "light"), ("page_size", 20)])
settings |= {"theme": "dark", "lang": "bn"}
print(settings, len(settings))
```

What is new here:

* **Update-or-insert.** `stock[item] += qty` only works for a key that already exists, so the `in` check decides
  between updating and creating. `sugar` is new and is added at the end.
* `stock.get(item, 0) >= qty` treats an unknown product as "zero in stock", so `milk` does not raise `KeyError`;
  the program prints `cannot sell 1 milk` instead.
* **Deleting while looping.** `for item in list(stock)` walks over a copy of the keys, so `del stock[item]` is
  safe. `oil` dropped to 0 and is removed: `{'tea': 15, 'rice': 20, 'sugar': 15}`.
* `sorted(stock)` gives the keys alphabetically - the dict itself stays in insertion order. The table prints
  `rice   20`, `sugar  15`, `tea    15`.
* `min(stock, key=stock.get)` returns the **key** with the smallest value. `tea` and `sugar` both have 15, and
  the first one in the dict wins: `reorder first: tea | total units: 50`.
* `dict(list_of_pairs)` builds a dict from `(key, value)` tuples, and `|=` merges into the existing dict:
  `{'theme': 'dark', 'page_size': 20, 'lang': 'bn'} 3`. The replaced key `theme` keeps its first position.

## Common mistakes

* **`KeyError` from `d[key]`** when the key might be missing. Use `get`, `in`, or the patterns in the next lesson.
* **Checking values with `in`.** `"Rina" in student` checks keys; use `"Rina" in student.values()`.
* **Changing the size of a dict while looping over it** raises `RuntimeError: dictionary changed size during
  iteration`. Loop over `list(d)` or build a new dict.
* **Mutable keys.** `{[1, 2]: "x"}` raises `TypeError: unhashable type: 'list'`.
* **`{}` is an empty dict**, not an empty set.
* **Confusing `update` and `|`.** `a.update(b)` returns `None` and changes `a`; `a | b` returns a new dict.

```python norun
scores = {"a": 1, "b": 0}
for k in scores:
    if scores[k] == 0:
        del scores[k]      # RuntimeError: dictionary changed size during iteration
```

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Safe lookup.** Create `capitals = {"Japan": "Tokyo", "Nepal": "Kathmandu"}` and print the capital of
   `"Japan"` and of `"Mars"` in one `print`, using `"unknown"` when the country is missing.
   *Expected:* `Tokyo unknown`.
2. **Filter while looping.** For `prices = {"tea": 50, "biscuit": 30, "coffee": 120}` loop over `items()` and
   print the name and price of every product that costs more than 40. *Expected:* two lines, `tea 50` and
   `coffee 120`.
3. **Merge without damage.** Combine `defaults = {"lang": "en", "theme": "light"}` with
   `user = {"theme": "dark"}` into a new dict in which the user's values win, and check that neither original
   changed. *Expected:* `{'lang': 'en', 'theme': 'dark'}`.

When a lookup fails, print `list(d.keys())` first - most `KeyError`s are a spelling or upper/lower-case
difference that you can see immediately.

## Mini assignment

Model a tiny phone book: a dict from name to phone number with four entries. Write code that adds a contact,
changes a number, deletes a contact with `pop(..., None)` (try a name that does not exist too), and prints all
contacts sorted by name with `for name in sorted(book):`. Then represent one contact as a nested dict with `phone`,
`email` and `address` (itself a dict) and print the city safely even when the address is missing.

## Summary

* Dicts map unique, hashable keys to any values and keep insertion order.
* `d[k]` raises `KeyError` for missing keys; `d.get(k, default)` does not; `k in d` checks keys.
* Add or replace with `d[k] = v`; delete with `del` or `pop(k, default)`; merge with `update`, `|` or `|=`.
* Loop with `.items()` and unpack `key, value`.
* Next: counting and grouping patterns with `get`, `setdefault`, `defaultdict` and `Counter`.
