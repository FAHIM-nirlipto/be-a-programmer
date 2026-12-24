---
id: py-comprehensions
title: Comprehensions - Lists, Dicts, Sets and Generators in One Line
module: py-comprehensions
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [py-strings]
objectives:
  - Rewrite "build a new list in a loop" code as a list comprehension.
  - Filter with an if clause and transform with a conditional expression.
  - Write dict and set comprehensions and generator expressions.
  - Recognise when a comprehension hurts readability and a loop is better.
challenges: [py-comprehensions-ch-refactor-loop, py-comprehensions-ch-predict]
quiz:
  - type: output
    question: What does this print?
    code: |
      print([n * n for n in range(6) if n % 2 == 0])
    answer: "[0, 4, 16]"
    explanation: The if clause keeps 0, 2 and 4; each kept value is squared.
  - type: output
    question: What does this print?
    code: |
      print(["even" if n % 2 == 0 else "odd" for n in [1, 2, 3]])
    answer: "['odd', 'even', 'odd']"
    explanation: "An if/else BEFORE the for is a conditional expression that transforms every item; nothing is filtered."
  - type: output
    question: What does this print?
    code: |
      words = ["hi", "hello", "hey"]
      print({w: len(w) for w in words if w.startswith("he")})
    answer: "{'hello': 5, 'hey': 3}"
    explanation: A dict comprehension builds key-value pairs; the if clause filters out "hi".
  - type: output
    question: What does this print?
    code: |
      print([(x, y) for x in range(2) for y in "ab"])
    answer: "[(0, 'a'), (0, 'b'), (1, 'a'), (1, 'b')]"
    explanation: Multiple for clauses nest in the order they are written - the first for is the outer loop.
  - type: choice
    question: Why does `sum(x * x for x in range(1_000_000))` use very little memory?
    options:
      - "Python caches the result"
      - "It is a generator expression - values are produced one at a time and never stored in a list"
      - "range is a list"
      - "sum is written in C"
    answer: 1
    explanation: Without square brackets, the expression is a lazy generator. sum consumes the values one by one.
  - type: output
    question: What does this print?
    code: |
      gen = (n * 2 for n in range(3))
      print(sum(gen), list(gen))
    answer: "6 []"
    explanation: sum consumes the generator completely, so nothing is left for list.
  - type: choice
    question: Which line is the best way to print every name in a list?
    options:
      - "[print(n) for n in names]"
      - "for n in names: print(n)"
      - "(print(n) for n in names)"
      - "{print(n) for n in names}"
    answer: 1
    explanation: "Printing is a side effect, so use a plain loop. The bracket and brace forms build a useless collection of None, and the generator form prints nothing because it is never consumed."
exercise:
  prompt: >
    Using a single list comprehension, build the list of prices including 15% VAT, rounded to 2 decimals, but only
    for items that cost more than 100. Print it: `[138.0, 575.0, 1380.0]`.
  language: python
  starter: |
    prices = [80, 120, 500, 45, 1200]
    with_vat = []
    print(with_vat)
  expectedOutput: "[138.0, 575.0, 1380.0]"
  hint: "Shape: [round(expression, 2) for p in prices if condition]"
  solution: |
    prices = [80, 120, 500, 45, 1200]
    with_vat = [round(p * 1.15, 2) for p in prices if p > 100]
    print(with_vat)
---

## Why it matters

One pattern appears in almost every program: "start with an empty list, loop over some data, maybe skip some
items, transform the rest, append". Python has a dedicated syntax for it - the **comprehension** - that turns four
lines into one clear expression. Comprehensions are so central to idiomatic Python that reviewers will ask you to
use them, and you will read them constantly in other people's code. Knowing their limits matters just as much:
a clever three-level comprehension nobody can read is worse than a plain loop.

## The simple explanation

The loop version:

```python norun
squares = []
for n in numbers:
    if n > 0:
        squares.append(n * n)
```

The comprehension version, read almost like English - "n times n, for each n in numbers, if n is positive":

```python norun
squares = [n * n for n in numbers if n > 0]
```

General shape: `[expression for item in iterable if condition]`. The `if` part is optional and **filters**.

To **transform** every item differently based on a condition, put a conditional expression in the *expression*
part: `["pass" if m >= 40 else "fail" for m in marks]`. Rule of thumb: **`if` after `for` filters, `if/else`
before `for` chooses.**

Other kinds:

* **Dict comprehension**: `{key_expr: value_expr for item in iterable}`.
* **Set comprehension**: `{expr for item in iterable}` - unique results.
* **Generator expression**: `(expr for item in iterable)` - lazy, produces one value at a time and stores nothing.
  When it is the only argument of a function you can drop the extra brackets: `sum(x * x for x in data)`.

Several `for` clauses nest left to right: `[(r, c) for r in rows for c in cols]` is a loop inside a loop.

## Real-world analogy

A comprehension is a single, precise instruction to an assistant: "Bring me the price tags of all items above 100
taka, with VAT added." The loop version is micromanaging: "Take an empty tray. Pick the first item. Is it above 100?
Yes? Calculate VAT, write a tag, put it on the tray. Now pick the second item..." Both produce the same tray; one is
easier to say and to check.

## Visual explanation

```text
  result = [  n * n      for n in numbers     if n > 0  ]
              |              |                  |
              |              |                  +-- 3. keep only items passing the filter
              |              +--------------------- 1. take each item
              +------------------------------------ 2. build the new value (for kept items)

  [ ... ]  -> list        { k: v ... } -> dict
  { ... }  -> set         ( ... )      -> lazy generator
```

## Code example

```python
marks = {"Rina": 78, "Karim": 35, "Mitu": 91, "Sabbir": 52}

passed = [name for name, mark in marks.items() if mark >= 40]
print(passed)

labels = [f"{name}: {'pass' if mark >= 40 else 'fail'}" for name, mark in marks.items()]
print(labels)

curved = {name: min(mark + 5, 100) for name, mark in marks.items()}
print(curved)

emails = ["Rina@x.com", "rina@x.com", "karim@y.com"]
unique_domains = {e.split("@")[1] for e in emails}
unique_emails = {e.lower() for e in emails}
print(sorted(unique_domains), len(unique_emails))

total = sum(mark for mark in marks.values())
best = max(marks, key=marks.get)
print(total, best)
print(any(mark < 40 for mark in marks.values()), all(m > 30 for m in marks.values()))

matrix = [[1, 2, 3], [4, 5, 6]]
flat = [value for row in matrix for value in row]
transposed = [[row[i] for row in matrix] for i in range(3)]
print(flat, transposed)

words = "the quick brown fox".split()
lengths = dict(zip(words, (len(w) for w in words)))
print(lengths)
```

## Step-by-step walkthrough

1. `passed` loops over `(name, mark)` pairs and keeps names with `mark >= 40`: `['Rina', 'Mitu', 'Sabbir']`.
2. `labels` keeps every student and chooses the word with a conditional expression inside the f-string.
3. `curved` is a dict comprehension that adds 5 marks, capped at 100 with `min`.
4. The set comprehensions remove duplicates: two domains, and two unique emails after lower-casing.
5. `sum(... for ...)` uses a generator expression - no intermediate list is built. `max(marks, key=marks.get)` finds
   the key with the largest value (`Mitu`).
6. `any` stops at the first `True`, `all` at the first `False` - both accept generators, which makes them efficient.
7. `flat` reads "for each row, for each value in that row" - the same order as nested loops. `transposed` is a
   comprehension inside a comprehension, turning rows into columns: `[[1, 4], [2, 5], [3, 6]]`.
8. `dict(zip(keys, values))` is a handy alternative when you already have two parallel sequences.

## Another worked example

The first example worked on simple values. A teacher now has **nested** data: every student has a list of marks,
some marks are missing (`None`), and we need averages, a ranking and the full list of subjects.

```python
students = [
    {"name": "Rina", "marks": {"math": 82, "english": 74}},
    {"name": "Karim", "marks": {"math": 35, "english": None}},
    {"name": "Mitu", "marks": {"math": 91, "english": 88, "ict": 95}},
]

# drop missing marks inside every student
clean = {s["name"]: [m for m in s["marks"].values() if m is not None] for s in students}
print(clean)

averages = {name: round(sum(ms) / len(ms), 1) for name, ms in clean.items() if ms}
ranking = sorted(averages, key=averages.get, reverse=True)
print([f"{pos}. {name} {averages[name]}" for pos, name in enumerate(ranking, start=1)])

subjects = sorted({subject for s in students for subject in s["marks"]})
print(subjects)

first_fail = next((n for n, ms in clean.items() if any(m < 40 for m in ms)), "nobody")
print(first_fail)
```

What is new here:

* **A comprehension inside a dict comprehension** cleans each student's marks. `is not None` keeps a real mark of
  `0`, which `if m` would wrongly drop. The first line is `{'Rina': [82, 74], 'Karim': [35], 'Mitu': [91, 88, 95]}`.
* **The filter `if ms` protects against division by zero** for a student with no marks at all.
* **`enumerate` inside a comprehension** adds positions: `['1. Mitu 91.3', '2. Rina 78.0', '3. Karim 35.0']`.
* **A set comprehension with two `for` clauses** collects every subject once: `['english', 'ict', 'math']`.
* **`next(generator, default)`** returns the first match and stops searching, or the default when there is none. The
  last line is `Karim`.

## Common mistakes

* **Using a comprehension for side effects.** `[print(x) for x in items]` builds a useless list of `None`s. Use a
  normal `for` loop when you are not building a collection.
* **Putting `else` in the filter position.** `[x for x in xs if x > 0 else 0]` is a `SyntaxError`. Move the
  conditional to the front: `[x if x > 0 else 0 for x in xs]`.
* **Too much in one line.** More than two `for` clauses or a long condition? Write a loop or a helper function.
* **Expecting `(x for x in data)` to be a tuple.** It is a generator, and it can be consumed only once.
* **Forgetting that a list comprehension builds the whole list in memory.** For huge inputs passed straight to
  `sum`, `max`, `any` or `"".join`, use a generator expression.

```python norun
gen = (n for n in range(3))
print(list(gen))   # [0, 1, 2]
print(list(gen))   # [] - the generator is already exhausted
```

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Filter.** From `[3, 10, 7, 22, 5]` build the list of even numbers, each divided by 2 with `//`. *Expected:*
   `[5, 11]`.
2. **Choose.** Turn `[-2, 0, 5]` into the labels `neg`, `zero` or `pos` with one comprehension. *Expected:*
   `['neg', 'zero', 'pos']`.
3. **Invert.** From `{"a": 1, "b": 2, "c": 1}` build a dict from each value to the sorted list of its keys, using a
   dict comprehension over a set of the values. *Expected:* `{1: ['a', 'c'], 2: ['b']}`.

If a comprehension takes you more than one breath to read aloud, write the loop first and convert it afterwards.

## Mini assignment

Given a list of product dicts with `name`, `price` and `category`, write comprehensions to: (1) list the names of
products under 500, (2) build a dict from name to price with 10% discount, (3) build the set of categories,
(4) compute the total stock value with a generator expression, (5) check with `any` whether something costs more
than 10,000. Then write one comprehension you think is *too* clever, and rewrite it as a loop with a comment
explaining why the loop is clearer.

## Summary

* `[expr for x in iterable if cond]` replaces the empty-list-plus-append loop.
* `if` after `for` filters; `a if cond else b` before `for` transforms.
* `{k: v for ...}` builds dicts, `{x for ...}` sets, `(x for ...)` lazy generators.
* Pass generators straight to `sum`, `max`, `any`, `all`, `join` to save memory.
* Choose readability: use a loop for side effects or complex logic.
