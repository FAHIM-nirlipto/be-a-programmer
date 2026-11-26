---
id: py-lists
title: Lists - Ordered, Changeable Collections
module: py-lists
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-functions]
objectives:
  - Create lists, read items by index (including negative indexes) and slice them.
  - Add, remove and change items with append, extend, insert, pop, remove and slice assignment.
  - Sort lists with sorted() and list.sort(), including key= and reverse=.
  - Explain references vs copies and avoid aliasing bugs.
challenges: [py-lists-ch-second-largest, py-lists-ch-remove-while-iterating]
quiz:
  - type: output
    question: What does this print?
    code: |
      nums = [10, 20, 30, 40, 50]
      print(nums[-1], nums[1:3], nums[::2])
    answer: "50 [20, 30] [10, 30, 50]"
    explanation: "-1 is the last item. A slice [1:3] includes index 1 and excludes 3. [::2] takes every second item."
  - type: output
    question: What does this print?
    code: |
      a = [1, 2, 3]
      b = a
      b.append(4)
      print(a)
    answer: "[1, 2, 3, 4]"
    explanation: b = a does not copy the list - both names refer to the same list object.
  - type: output
    question: What does this print?
    code: |
      nums = [3, 1, 2]
      result = nums.sort()
      print(result, nums)
    answer: "None [1, 2, 3]"
    explanation: list.sort() sorts in place and returns None. Use sorted(nums) when you want a new sorted list.
  - type: choice
    question: What is the difference between append and extend?
    options:
      - "There is none"
      - "append adds one object (even a whole list) as a single item; extend adds each item of an iterable"
      - "extend adds to the front, append to the back"
      - "append only works with numbers"
    answer: 1
    explanation: "[1].append([2, 3]) gives [1, [2, 3]], while [1].extend([2, 3]) gives [1, 2, 3]."
exercise:
  prompt: >
    Print the three most expensive prices from the list, highest first, as `[999, 450, 300]`. The starter prints
    the three cheapest.
  language: python
  starter: |
    prices = [120, 450, 999, 45, 300, 80]
    print(sorted(prices)[:3])
  expectedOutput: "[999, 450, 300]"
  hint: sorted() accepts reverse=True. Then slice the first three.
  solution: |
    prices = [120, 450, 999, 45, 300, 80]
    print(sorted(prices, reverse=True)[:3])
---

## Why it matters

Real data almost always comes in groups: the products in a cart, the rows of a report, the messages in a chat. The
**list** is Python's workhorse for "many things in order". You will use lists in nearly every program you write -
reading lines from a file, collecting search results, building API responses. Lists are easy to start with, but a
couple of behaviours (in-place methods returning `None`, shared references) cause bugs that even experienced
developers trip over.

## The simple explanation

A list is an **ordered**, **changeable** (mutable) sequence of values, written in square brackets:

```python norun
cities = ["Dhaka", "Sylhet", "Khulna"]
mixed = [1, "two", 3.0, True, None]     # allowed, but usually a list holds one kind of thing
empty = []
```

**Indexing** reads one item. Indexes start at `0`; negative indexes count from the end, so `-1` is the last item.
Reading an index that does not exist raises `IndexError`.

**Slicing** `items[start:stop:step]` returns a *new* list. `start` is included, `stop` excluded, and each part can
be left out: `items[:3]` is the first three, `items[-2:]` the last two, `items[::-1]` a reversed copy.

**Changing a list** (all of these modify the list in place):

| Method | Effect |
|---|---|
| `append(x)` | add `x` at the end |
| `extend(iterable)` | add every item of `iterable` at the end |
| `insert(i, x)` | insert `x` before index `i` |
| `pop()` / `pop(i)` | remove and **return** the last item / item at `i` |
| `remove(x)` | remove the first item equal to `x` (`ValueError` if missing) |
| `items[i] = x` | replace one item |
| `sort()` / `reverse()` | reorder in place, return `None` |

Useful functions: `len(items)`, `sum`, `min`, `max`, `sorted(items, key=..., reverse=...)` (returns a **new** list),
`x in items`, `items.index(x)`, `items.count(x)`.

**References.** A variable holds a reference to the list. `b = a` makes two names for one list. To get an
independent (shallow) copy use `a.copy()`, `list(a)` or `a[:]`.

## Real-world analogy

A list is a numbered queue of people at a bank counter. Everybody has a position (index); the first person is at
position 0 because that is how far they are from the front. People can join at the end (`append`), push in
(`insert`), be served and leave (`pop(0)`), or leave the queue because they changed their mind (`remove`).

Aliasing is two security guards watching the same queue through two cameras: if one guard sees someone leave, the
other guard's screen shows it too - it is the same queue, not two queues.

## Visual explanation

```text
 index:     0        1         2         3
         +--------+--------+---------+--------+
 cities  | "Dhaka"|"Sylhet"|"Khulna" |"Barisal"|
         +--------+--------+---------+--------+
 negative:  -4       -3        -2        -1

 cities[1:3]  -> ["Sylhet", "Khulna"]       (stop index 3 not included)

 a = [1, 2]        b = a           c = a.copy()
 a ---+
      +--> [1, 2]  <--- b          c ---> [1, 2]   (separate list)
```

## Code example

```python
cart = ["rice", "lentils"]
cart.append("oil")
cart.extend(["salt", "sugar"])
cart.insert(0, "tea")
print(cart)

last = cart.pop()
cart.remove("salt")
print(f"removed {last!r}, now {len(cart)} items: {cart}")

print("first two:", cart[:2], "| last:", cart[-1])
print("has oil?", "oil" in cart)

# sorting
marks = [72, 95, 61, 88]
print(sorted(marks), marks)          # new list, original unchanged
marks.sort(reverse=True)             # in place
print(marks)

words = ["banana", "Kiwi", "apple", "fig"]
print(sorted(words))                  # uppercase sorts before lowercase
print(sorted(words, key=str.lower))   # case-insensitive
print(sorted(words, key=len))         # by length

# references vs copies
original = [1, 2, 3]
alias = original
copy = original.copy()
alias.append(99)
print(original, copy)

# list of lists
grid = [[0] * 3 for _ in range(2)]
grid[0][1] = 5
print(grid)
```

## Step-by-step walkthrough

1. `append` adds one item, `extend` adds two, `insert(0, ...)` puts `"tea"` at the front, giving
   `['tea', 'rice', 'lentils', 'oil', 'salt', 'sugar']`.
2. `pop()` removes and returns `'sugar'`; `remove("salt")` deletes the first matching item. `{last!r}` shows the
   value with quotes (its `repr`).
3. Slicing `cart[:2]` gives a new list of the first two items; `cart[-1]` is the last one.
4. `sorted(marks)` returns a new sorted list and leaves `marks` alone; `marks.sort(reverse=True)` changes `marks`
   itself.
5. Default string sorting compares character codes, so `"Kiwi"` (capital K) comes before `"apple"`.
   `key=str.lower` sorts by the lower-cased version; `key=len` sorts by length and keeps the original order for ties
   (Python's sort is **stable**).
6. `alias` and `original` are the same list, so both show `99`; `copy` is independent.
7. `[[0] * 3 for _ in range(2)]` builds two *separate* inner lists. (The tempting `[[0] * 3] * 2` would create two
   references to *one* inner list, and setting `grid[0][1]` would change both rows.)

## Common mistakes

* **`x = items.sort()`** - `x` is `None`. Use `sorted(items)` if you need the result.
* **Off-by-one in slices.** `items[1:3]` has two items, not three.
* **`IndexError` on empty lists.** Check `if items:` before `items[0]` or `items[-1]`.
* **Unintended aliasing**, including passing a list into a function that modifies it. Copy if you must keep the
  original.
* **`[[0] * 3] * 2`** creates rows that share one list.
* **Removing while iterating** skips items. Build a new list instead:
  `kept = [x for x in items if x >= 0]`.

```python norun
row = [0] * 3
grid = [row] * 2
grid[0][0] = 1
print(grid)   # [[1, 0, 0], [1, 0, 0]] - both rows changed!
```

## Mini assignment

Build a tiny to-do manager in `todo.py` using one list: add five tasks, mark one as done by removing it, move the
most urgent task to the front with `insert(0, items.pop(i))`, print the list numbered with `enumerate`, and print the
three tasks with the shortest names using `sorted(..., key=len)`. Finally, make a copy, clear the copy with
`.clear()`, and prove the original is unchanged.

## Summary

* Lists are ordered and mutable; index from `0`, or from the end with negative indexes.
* Slices `[start:stop:step]` return new lists; `stop` is excluded.
* `append`, `extend`, `insert`, `pop`, `remove`, `sort` change the list in place (`sort` returns `None`).
* `sorted(..., key=..., reverse=...)` returns a new list and is stable.
* Assignment copies the reference, not the list - use `.copy()` for an independent list.
