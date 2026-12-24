---
id: py-dicts-patterns
title: Dictionary Patterns - Counting, Grouping and Sorting
module: py-dicts
order: 2
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-dicts]
objectives:
  - Count things with dict.get, collections.Counter and most_common().
  - Group records by a key with setdefault and collections.defaultdict.
  - Sort a dictionary's entries by value with sorted(..., key=...).
  - Invert and index data for fast lookups.
challenges: [py-dicts-ch-word-count, py-dicts-ch-group-by-dept]
quiz:
  - type: output
    question: What does this print?
    code: |
      counts = {}
      for ch in "banana":
          counts[ch] = counts.get(ch, 0) + 1
      print(counts)
    answer: "{'b': 1, 'a': 3, 'n': 2}"
    explanation: get(ch, 0) returns 0 the first time a letter is seen, so every letter can be counted without KeyError. Keys appear in first-seen order.
  - type: output
    question: What does this print?
    code: |
      from collections import Counter
      c = Counter(["red", "blue", "red", "green", "red", "blue"])
      print(c.most_common(2))
    answer: "[('red', 3), ('blue', 2)]"
    explanation: most_common(n) returns the n most frequent items as (item, count) pairs, highest first.
  - type: output
    question: What does this print?
    code: |
      from collections import defaultdict
      groups = defaultdict(list)
      for word in ["apple", "avocado", "banana"]:
          groups[word[0]].append(word)
      print(dict(groups))
    answer: "{'a': ['apple', 'avocado'], 'b': ['banana']}"
    explanation: defaultdict(list) creates an empty list the first time a missing key is accessed, so append always works.
  - type: choice
    question: Which expression returns the dict's keys sorted by value, largest first?
    options:
      - "sorted(d)"
      - "sorted(d, key=d.get, reverse=True)"
      - "d.sort(reverse=True)"
      - "sorted(d.values(), reverse=True)"
    answer: 1
    explanation: "Iterating a dict gives keys; key=d.get makes sorted compare them by their values. Dicts have no sort() method, and sorting values loses the keys."
  - type: output
    question: What does this print?
    code: |
      from collections import Counter
      stock = Counter({"tea": 2})
      stock.update(["tea", "milk"])
      print(stock["tea"], stock["milk"], stock["salt"])
    answer: "3 1 0"
    explanation: Counter.update adds to the existing counts, and a missing key reads as 0 without raising KeyError.
  - type: choice
    question: "`groups = defaultdict(list)` and then `if len(groups[\"x\"]) == 0: pass` runs. What is in groups?"
    options:
      - "Nothing - reading never changes a dictionary"
      - "The key \"x\" with an empty list, because indexing a missing key creates it"
      - "A KeyError was raised"
      - "The key \"x\" with the value None"
    answer: 1
    explanation: "Indexing a defaultdict calls the factory and stores the result. Use `\"x\" in groups` or groups.get(\"x\") when you only want to look."
exercise:
  prompt: >
    Count how many orders came from each city and print the dict:
    `{'Dhaka': 3, 'Sylhet': 1, 'Khulna': 2}`. The starter crashes with KeyError - fix it.
  language: python
  starter: |
    orders = ["Dhaka", "Sylhet", "Dhaka", "Khulna", "Dhaka", "Khulna"]
    counts = {}
    for city in orders:
        counts[city] += 1
    print(counts)
  expectedOutput: "{'Dhaka': 3, 'Sylhet': 1, 'Khulna': 2}"
  hint: The first time a city appears it is not in the dict yet. counts.get(city, 0) gives a safe starting value.
  solution: |
    orders = ["Dhaka", "Sylhet", "Dhaka", "Khulna", "Dhaka", "Khulna"]
    counts = {}
    for city in orders:
        counts[city] = counts.get(city, 0) + 1
    print(counts)
---

## Why it matters

A huge share of everyday programming is "summarise this data": how many orders per city, which products sell most,
all employees grouped by department, the top 5 error messages in a log file. These questions all reduce to two
dictionary patterns - **counting** and **grouping** - plus sorting the result. Once you know them, you can answer
questions in ten lines of Python that would otherwise need a spreadsheet and an afternoon. They are also standard
interview warm-ups ("count the words in a sentence", "group anagrams").

## The simple explanation

**Counting.** Start with an empty dict. For each item, add one to its count. The only problem is the first time
an item appears - there is no count yet. Three solutions, from manual to idiomatic:

1. `counts[item] = counts.get(item, 0) + 1` - `get` returns `0` for unseen items.
2. `collections.defaultdict(int)` - a dict that automatically creates `int()`, which is `0`, for missing keys, so
   `counts[item] += 1` just works.
3. `collections.Counter(items)` - a dict subclass built for counting. It counts an iterable in one call, returns
   `0` for missing keys, and has `most_common(n)`.

**Grouping.** Instead of a number per key, keep a **list** per key:

1. `groups.setdefault(key, []).append(item)` - `setdefault` returns the existing list, or inserts and returns the
   default `[]` the first time.
2. `defaultdict(list)` - `groups[key].append(item)` creates the list automatically.

**Sorting by value.** Dicts are not sorted, but you can sort their entries:
`sorted(counts.items(), key=lambda pair: pair[1], reverse=True)` gives `(key, value)` pairs, biggest value first.
`sorted(counts, key=counts.get)` gives just the keys, ordered by value.

**Indexing.** If you will look records up by some field many times, build a dict once:
`by_email = {user["email"]: user for user in users}`. Each lookup is then instant instead of a loop.

## Real-world analogy

Counting is a tally sheet at an election booth: each candidate gets a row the first time someone votes for them,
then a mark for each new vote. Grouping is a school office sorting admission forms into folders by class: if the
folder for "Class 7" does not exist yet, they create an empty folder first, then drop the form in. `defaultdict` is
an office assistant who silently creates the missing folder for you every time.

## Visual explanation

```text
 counting  ["tea", "coffee", "tea"]

   "tea"    -> counts = {"tea": 1}
   "coffee" -> counts = {"tea": 1, "coffee": 1}
   "tea"    -> counts = {"tea": 2, "coffee": 1}

 grouping  by department

   ("Rina", "IT")  -> {"IT": ["Rina"]}
   ("Karim","HR")  -> {"IT": ["Rina"], "HR": ["Karim"]}
   ("Mitu", "IT")  -> {"IT": ["Rina", "Mitu"], "HR": ["Karim"]}
```

## Code example

```python
from collections import Counter, defaultdict

text = "the cat and the dog and the bird"
words = text.split()

# 1. counting with get
counts = {}
for word in words:
    counts[word] = counts.get(word, 0) + 1
print(counts)

# 2. counting with Counter
counter = Counter(words)
print(counter.most_common(2))
print(counter["fish"])             # missing -> 0, no KeyError

# 3. grouping with defaultdict
employees = [("Rina", "IT", 52000), ("Karim", "HR", 41000),
             ("Mitu", "IT", 61000), ("Sabbir", "Sales", 38000)]
by_dept = defaultdict(list)
for name, dept, salary in employees:
    by_dept[dept].append(name)
print(dict(by_dept))

# 4. grouping with setdefault (plain dict)
salary_by_dept = {}
for name, dept, salary in employees:
    salary_by_dept.setdefault(dept, []).append(salary)
for dept, salaries in sorted(salary_by_dept.items()):
    print(f"{dept:<6} total={sum(salaries):>6} avg={sum(salaries) / len(salaries):,.0f}")

# 5. sorting by value
for word, n in sorted(counts.items(), key=lambda pair: (-pair[1], pair[0])):
    print(word, n)

# 6. index for fast lookup, and inverting a dict
users = [{"email": "rina@x.com", "name": "Rina"}, {"email": "karim@x.com", "name": "Karim"}]
by_email = {u["email"]: u for u in users}
print(by_email["karim@x.com"]["name"])

codes = {"BD": "Bangladesh", "IN": "India"}
names_to_codes = {name: code for code, name in codes.items()}
print(names_to_codes["India"])
```

## Step-by-step walkthrough

1. The `get` counter produces `{'the': 3, 'cat': 1, 'and': 2, 'dog': 1, 'bird': 1}` - keys in first-seen order.
2. `Counter(words)` does the same in one call. `most_common(2)` returns `[('the', 3), ('and', 2)]`.
   `counter["fish"]` is `0`, not an error.
3. `defaultdict(list)`: the first time `"IT"` is used, an empty list is created, and `append` adds `"Rina"`.
   Converting with `dict(...)` prints it as a normal dict: `{'IT': ['Rina', 'Mitu'], 'HR': ['Karim'], 'Sales':
   ['Sabbir']}`.
4. `setdefault(dept, [])` does the same with a plain dict. We then loop over `sorted(...items())` so the
   departments print alphabetically, with totals and averages formatted in columns.
5. The sort key `(-pair[1], pair[0])` sorts by count **descending** (negative numbers) and then alphabetically for
   ties - a very common requirement for "top N" reports with deterministic output.
6. `by_email` is a dict comprehension that indexes users by email. Inverting `codes` swaps keys and values; this
   only works safely when the values are unique.

## Another worked example

The first example counted words and grouped employees. A shop owner asks a harder question: "For each city, how much
money did each product bring in, and what is the best seller there?" That needs a dictionary **inside** a
dictionary, and several counters that can be added together.

```python
from collections import Counter, defaultdict

sales = [
    ("Dhaka", "Tea", 120), ("Sylhet", "Tea", 80), ("Dhaka", "Coffee", 300),
    ("Dhaka", "Tea", 60), ("Sylhet", "Coffee", 80), ("Khulna", "Tea", 50),
]

revenue = defaultdict(Counter)          # city -> Counter(product -> taka)
for city, product, amount in sales:
    revenue[city][product] += amount

for city, products in sorted(revenue.items()):
    best, taka = products.most_common(1)[0]
    print(f"{city}: best={best} ({taka}) total={sum(products.values())}")

overall = Counter()
for products in revenue.values():
    overall.update(products)            # update ADDS counts, it does not replace
print(overall.most_common())

print("Barishal" in revenue, revenue.get("Barishal"), len(revenue))
```

What is new here:

* **`defaultdict(Counter)` nests two dictionaries.** The first time a city appears, an empty `Counter` is created,
  so `revenue[city][product] += amount` needs no `if` at all.
* **A `Counter` can sum amounts, not only occurrences.** `+= amount` adds taka. The city lines are
  `Dhaka: best=Coffee (300) total=480`, `Khulna: best=Tea (50) total=50` and `Sylhet: best=Tea (80) total=160`.
* **Ties keep first-seen order.** Sylhet sold 80 of both products; `most_common(1)` returns `Tea` only because it was
  inserted first. If that matters, sort with a second key.
* **`update` on a `Counter` adds**, while `update` on a plain dict replaces. The overall line is
  `[('Coffee', 380), ('Tea', 310)]`.
* **`in` and `get` do not create keys** in a `defaultdict`, so the last line is `False None 3`.

## Common mistakes

* **`counts[key] += 1` on a plain dict** raises `KeyError` the first time. Use `get`, `defaultdict(int)` or
  `Counter`.
* **`defaultdict(list())`** - you must pass the *factory* `list`, not an instance. `defaultdict(list)`.
* **Reading a defaultdict creates keys.** Just looking at `groups["typo"]` inserts an empty list. Use `in` or
  `.get()` when you only want to check.
* **Non-deterministic ties.** Sorting only by count leaves ties in insertion order, which may differ between
  inputs. Add a secondary key.
* **Inverting a dict with duplicate values** silently loses entries - the last one wins.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Count letters.** Count the letters of `"mississippi"` with a plain dict and `get`. *Expected:*
   `{'m': 1, 'i': 4, 's': 4, 'p': 2}`.
2. **Group by length.** Group `["to", "be", "or", "not", "to", "see"]` into a dict from word length to the list of
   words. *Expected:* `{2: ['to', 'be', 'or', 'to'], 3: ['not', 'see']}`.
3. **Top two.** For `["b", "a", "c", "a", "b", "d"]`, print the two most frequent letters with their counts, breaking
   ties alphabetically (use a sort key, not `most_common`). *Expected:* `[('a', 2), ('b', 2)]`.

Before writing a loop, say out loud what the key is and what the value is - that one sentence usually decides which
pattern you need.

## Mini assignment

Given a list of sales records `(product, city, quantity)`, write a report that prints: total quantity per product
(using `Counter` with `+=` or `update`), the list of cities for each product (with `defaultdict(set)` so each city
appears once), and the top 3 products by quantity with ties broken alphabetically. Finally, build an index from
product name to its best-selling city.

## Summary

* Count with `d.get(k, 0) + 1`, `defaultdict(int)` or `Counter`; `Counter.most_common(n)` gives a top-N list.
* Group with `setdefault(k, []).append(x)` or `defaultdict(list)`.
* Sort entries with `sorted(d.items(), key=...)`; use a tuple key such as `(-count, name)` for ties.
* Build index dicts (`{item.id: item for item in items}`) to replace repeated searching with instant lookup.
