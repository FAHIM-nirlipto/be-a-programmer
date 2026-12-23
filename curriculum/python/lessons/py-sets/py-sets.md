---
id: py-sets
title: Sets - Unique Values and Fast Membership
module: py-sets
order: 1
difficulty: beginner
minutes: 25
language: python
prerequisites: [py-tuples]
objectives:
  - Create sets and use them to remove duplicates.
  - Use union, intersection, difference and symmetric difference.
  - Explain why "x in a_set" is much faster than "x in a_list" for large collections.
  - Know the limits of sets - no order, no indexing, only hashable items.
challenges: [py-sets-ch-common-students]
quiz:
  - type: output
    question: What does this print?
    code: |
      tags = ["python", "web", "python", "api", "web"]
      print(len(set(tags)))
    answer: "3"
    explanation: A set keeps only unique values - python, web and api.
  - type: output
    question: What does this print?
    code: |
      a = {1, 2, 3, 4}
      b = {3, 4, 5}
      print(sorted(a & b), sorted(a - b), sorted(a ^ b))
    answer: "[3, 4] [1, 2] [1, 2, 5]"
    explanation: "& is intersection, - is difference (in a but not b), ^ is symmetric difference (in exactly one of them)."
  - type: choice
    question: How do you create an empty set?
    options: ["{}", "set()", "[]", "()"]
    answer: 1
    explanation: "{} creates an empty dict, for historical reasons. Use set()."
  - type: choice
    question: Why is checking membership in a set fast?
    options:
      - "Sets are always sorted, so Python uses binary search"
      - "Sets use hashing, so Python jumps almost directly to where the value would be stored"
      - "Sets can only hold small numbers"
      - "It is not faster than a list"
    answer: 1
    explanation: A set is a hash table. Lookup is O(1) on average, while a list must be scanned item by item (O(n)).
  - type: output
    question: What does this print?
    code: |
      s = {1, 2, 3}
      s.add(2)
      s.discard(7)
      s.update([3, 4, 4])
      print(len(s), 4 in s)
    answer: "4 True"
    explanation: "Adding 2 again changes nothing, discard(7) ignores a missing value, and update adds only the new value 4 (once). The set is {1, 2, 3, 4}."
  - type: choice
    question: You have a list of 1,000,000 customer ids and must check 50,000 incoming ids against it. What is the best approach?
    options:
      - "Use `id in id_list` for each of the 50,000 checks"
      - "Convert the list to a set once, before the loop, and use `id in id_set` inside the loop"
      - "Convert the list to a set inside the loop, for every check"
      - "Sort the list first, then use `id in id_list`"
    answer: 1
    explanation: Building the set costs one pass over the list; after that every check is a hash lookup. Checking the list directly scans up to a million items per check, and converting inside the loop repeats the expensive part 50,000 times. Sorting does not make `in` on a list any faster.
exercise:
  prompt: >
    Print the sorted list of skills that the job requires but the candidate does not have:
    `['docker', 'sql']`. The starter prints the wrong set operation.
  language: python
  starter: |
    required = {"python", "sql", "git", "docker"}
    candidate = {"python", "git", "excel"}
    print(sorted(required | candidate))
  expectedOutput: "['docker', 'sql']"
  hint: You want items in the first set that are not in the second. Which operator is "difference"?
  solution: |
    required = {"python", "sql", "git", "docker"}
    candidate = {"python", "git", "excel"}
    print(sorted(required - candidate))
---

## Why it matters

"How many *different* visitors came today?" "Which customers bought in both January and February?" "Has this
email already registered?" These questions are all about uniqueness and membership, and the **set** answers them in
one line - and quickly. Choosing a set instead of a list for membership checks can turn a script that runs for
minutes into one that finishes in a second, which is why interviewers love asking about it.

## The simple explanation

A **set** is an **unordered** collection of **unique**, **hashable** values.

```python norun
colors = {"red", "green", "blue"}
unique_ids = set([3, 1, 3, 2, 1])      # {1, 2, 3}
empty = set()                          # NOT {} - that is an empty dict
```

Adding the same value twice does nothing. There is no index - `colors[0]` raises `TypeError` - because sets have
no positions. When you need a predictable order, convert with `sorted(a_set)`.

Changing a set: `add(x)`, `update(iterable)`, `remove(x)` (raises `KeyError` if missing), `discard(x)` (silently
does nothing if missing), `pop()` (removes an arbitrary item), `clear()`.

**Set algebra**, with an operator and a method form for each:

| Operation | Operator | Method | Meaning |
|---|---|---|---|
| union | `a \| b` | `a.union(b)` | in a or b |
| intersection | `a & b` | `a.intersection(b)` | in both |
| difference | `a - b` | `a.difference(b)` | in a, not in b |
| symmetric difference | `a ^ b` | `a.symmetric_difference(b)` | in exactly one |
| subset | `a <= b` | `a.issubset(b)` | everything in a is in b |

The method forms accept any iterable (`a.union([1, 2])`); the operators need sets on both sides.

**Why fast?** A set stores each value at a position calculated from its **hash** (a number derived from the
value). To check `x in s`, Python computes the hash of `x` and looks in that one place - on average constant time,
no matter how big the set is. A list has to compare `x` with each item until it finds it. That is also why set
items must be hashable: numbers, strings and tuples of those are fine; lists and dicts are not.

`frozenset` is an immutable set, which can itself go inside a set or be a dict key.

## Real-world analogy

A guest list at a wedding gate is a set. Each name appears once, the order does not matter, and the guard does not
read the list top to bottom - the list is organised by surname, so the guard jumps straight to the right page. The
two families' guest lists can be merged (union), compared to find guests invited by both families (intersection),
or checked for guests only the bride's side invited (difference).

## Visual explanation

```text
        set A                 set B
     +-----------+       +-----------+
     |  1    2   |       |           |
     |       +---+-------+---+       |
     |       | 3   4     |   |   5   |
     |       +---+-------+---+       |
     +-----------+       +-----------+

   A | B = {1, 2, 3, 4, 5}      A & B = {3, 4}
   A - B = {1, 2}               A ^ B = {1, 2, 5}
```

## Code example

```python
visits = ["rina", "karim", "rina", "mitu", "karim", "rina"]
unique_visitors = set(visits)
print("unique visitors:", len(unique_visitors))

january = {"rina", "karim", "mitu", "sabbir"}
february = {"karim", "mitu", "tania"}

print("both months:   ", sorted(january & february))
print("either month:  ", sorted(january | february))
print("only january:  ", sorted(january - february))
print("only one month:", sorted(january ^ february))
print("feb subset of jan?", february <= january)

# membership: the main reason sets exist
banned = {"spam@x.com", "bot@y.com"}
for email in ["ana@z.com", "bot@y.com"]:
    status = "blocked" if email in banned else "ok"
    print(email, status)

# deduplicate while keeping first-seen order
seen = set()
ordered_unique = []
for name in visits:
    if name not in seen:
        seen.add(name)
        ordered_unique.append(name)
print(ordered_unique)

# discard vs remove
tags = {"python", "web"}
tags.discard("java")         # no error
tags.add("api")
print(sorted(tags))
```

## Step-by-step walkthrough

1. `set(visits)` throws away the repeated names; three unique visitors remain.
2. The four operators answer four business questions directly. `sorted(...)` turns each result into a list in a
   predictable order - printing a set directly can show the items in any order.
3. `february <= january` is `False` because `tania` did not visit in January.
4. `email in banned` is a hash lookup. With 10 million banned addresses it would still be instant; with a list it
   would scan up to 10 million strings for every check.
5. The "seen" pattern removes duplicates **while keeping the original order** - something `set()` alone cannot do
   because sets are unordered. (`list(dict.fromkeys(visits))` is a one-line alternative you will meet with dicts.)
6. `discard("java")` silently ignores the missing value, whereas `remove("java")` would raise `KeyError`.

## Another worked example

The first example compared two months of visitors. Here the same algebra answers a different everyday question -
"**what changed** between yesterday and today?" - and then we check permissions with subset tests, change a set in
place, and use a `frozenset` as a dictionary key.

```python
yesterday = ["tea", "rice", "oil", "salt", "tea"]
today = ["rice", "sugar", "oil", "milk", "sugar"]

old, new = set(yesterday), set(today)
print("added:    ", sorted(new - old))
print("removed:  ", sorted(old - new))
print("unchanged:", sorted(old & new))

# permission check: does the user have EVERY required permission?
required = {"read", "write"}
editor = {"read", "write", "comment"}
viewer = {"read", "comment"}
print(required <= editor, required <= viewer, sorted(required - viewer))

# isdisjoint: True when the two collections share nothing
allergies = {"peanut", "prawn"}
print(allergies.isdisjoint(["rice", "egg"]), allergies.isdisjoint(["prawn", "rice"]))

# update and &= change the set in place
all_items = set()
for day in (yesterday, today):
    all_items.update(day)
print(len(all_items), sorted(all_items))
all_items &= {"tea", "milk", "bread"}
print(sorted(all_items))

# frozenset: an immutable set can be a dict key - the order of the pair does not matter
distance = {frozenset(["Dhaka", "Sylhet"]): 245}
print(distance[frozenset(["Sylhet", "Dhaka"])])
```

What is new here:

* **Difference in both directions is a "diff".** `new - old` is what appeared, `old - new` is what disappeared,
  `old & new` is what stayed. The three lines print `['milk', 'sugar']`, `['salt', 'tea']` and `['oil', 'rice']`
  after their labels.
* `required <= editor` asks "is every required permission in the user's set?". It prints
  `True False ['write']` - and `required - viewer` tells you exactly *which* permission is missing.
* `isdisjoint` is the opposite question: "do they have **nothing** in common?". It is a method, so it accepts a
  plain list: `True False`.
* `update` adds many items at once and `&=` keeps only the items that are also on the right. Both change the set
  itself instead of creating a new one: `6 ['milk', 'oil', 'rice', 'salt', 'sugar', 'tea']`, then
  `['milk', 'tea']` (`bread` was never in the set, so it does not appear).
* A normal set is mutable and therefore cannot be a dict key; a `frozenset` can. Because sets have no order,
  `frozenset(["Sylhet", "Dhaka"])` equals `frozenset(["Dhaka", "Sylhet"])` and the lookup prints `245`.

## Common mistakes

* **`{}` for an empty set** - it is an empty dict. Use `set()`.
* **Expecting order.** Never rely on the order a set prints in; sort it when order matters.
* **Indexing a set.** `s[0]` raises `TypeError: 'set' object is not subscriptable`.
* **Putting lists into a set.** `{[1, 2]}` raises `TypeError: unhashable type: 'list'`. Convert to a tuple.
* **`set("hello")`** gives the *characters* `{'h', 'e', 'l', 'o'}`, not a set with one word. Use `{"hello"}`.
* **Losing data by deduplicating.** Converting to a set drops duplicates *and* the order; make sure neither matters.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Different letters.** Print how many *different* letters the word `"mississippi"` contains.
   *Expected:* `4`.
2. **In both lists.** Given `[1, 2, 3, 4, 5, 6]` and `[4, 5, 6, 7, 8]`, print the numbers that appear in both, as
   a sorted list. *Expected:* `[4, 5, 6]`.
3. **Any duplicates?** Without writing a loop, print `True` if a list contains a duplicate and `False` if it does
   not (hint: compare two lengths). Try it with `[3, 7, 1, 7]` and `[3, 7, 1]`. *Expected:* `True`, then `False`.

Always wrap a set in `sorted(...)` before you compare your output with an expected result - the order in which a
set prints is not something you control.

## Mini assignment

You have two lists of student IDs: those who submitted assignment 1 and those who submitted assignment 2 (include
some duplicates). Using sets, print: students who submitted both, students who submitted only the first, the total
number of distinct students, and whether everyone who did assignment 2 also did assignment 1. Then time
`99_999 in big_list` versus `99_999 in big_set` for 100,000 numbers using `time.perf_counter()` and note the
difference.

## Summary

* Sets hold unique, hashable values with no order and no indexes; `set()` creates an empty one.
* Use `|`, `&`, `-`, `^`, `<=` (or the method forms) for set algebra.
* Membership tests on sets are O(1) on average - prefer sets for "have I seen this?" checks.
* `discard` is the forgiving `remove`; sort a set when you need stable output.
