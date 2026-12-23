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
  - type: output
    question: What does this print?
    code: |
      items = [1, 2, 3]
      items.append([4, 5])
      items.extend([6, 7])
      print(len(items), items[3])
    answer: "6 [4, 5]"
    explanation: "append adds the whole list [4, 5] as ONE item (index 3), extend adds 6 and 7 as two separate items: 3 + 1 + 2 = 6 items."
  - type: choice
    question: "A function does `def tidy(names): names.sort()` and you call `tidy(team)`. What does the caller see afterwards?"
    options:
      - "team is unchanged, because a function gets its own copy of the list"
      - "team is sorted, because the function received a reference to the same list object"
      - "team becomes None, because sort() returns None"
      - "A TypeError, because lists cannot be passed to functions"
    answer: 1
    explanation: Passing a list to a function passes a reference, not a copy. An in-place method such as sort() inside the function changes the caller's list. Pass team.copy() or use sorted() if the original must stay as it is.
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

## Another worked example

The shopping cart showed how a list grows and shrinks. This time the list is a week of temperature readings: we
**ask questions** about it (hottest day, averages, the coolest values), repair wrong data with slice assignment,
and use a second list as a stack - the "back button" of a browser.

```python
readings = [31, 29, 35, 28, 33, 36, 30]      # one temperature per day, Mon..Sun
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

hottest = max(readings)
print("hottest:", hottest, "on", days[readings.index(hottest)])

weekdays, weekend = readings[:5], readings[5:]
print("weekday avg:", sum(weekdays) / len(weekdays), "| weekend:", weekend)

# the three coolest values, without disturbing the original order
coolest = sorted(readings)[:3]
print("coolest three:", coolest, "| still first:", readings[0])

# fix one wrong value, then replace a whole slice in one go
readings[3] = 30
readings[5:] = [34, 34, 32]
print(readings, len(readings), readings.count(34))

# a list as a stack: the last item added is the first one removed
history = []
for page in ["home", "products", "cart"]:
    history.append(page)
left = history.pop()
print("left", left, "-> now on", history[-1], "| stack:", history)

# del removes by position; a slice with step -1 gives a reversed copy
del days[0]
print(days[::-1])
```

What is new here:

* **Two parallel lists.** `readings.index(hottest)` finds the position of the highest value and the same position
  in `days` gives its name: `hottest: 36 on Sat`. `readings[:5]` and `readings[5:]` split the week without
  overlapping, so the next line is `weekday avg: 31.2 | weekend: [36, 30]`.
* `sorted(readings)[:3]` sorts a **copy** and slices it. The original is untouched, which the output proves:
  `coolest three: [28, 29, 30] | still first: 31`.
* **Slice assignment** `readings[5:] = [34, 34, 32]` replaces two items with three, so the list *grows*:
  `[31, 29, 35, 30, 33, 34, 34, 32] 8 2`. A slice on the left of `=` may change the length; `readings[3] = 30`
  never does.
* `append` and `pop()` both work at the **end** of the list, which makes it a stack:
  `left cart -> now on products | stack: ['home', 'products']`.
* `del days[0]` removes by position without returning anything (use `pop` when you need the value). The last line
  prints `['Sun', 'Sat', 'Fri', 'Thu', 'Wed', 'Tue']`.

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

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Both ends.** For `nums = [4, 8, 15, 16, 23, 42]` print the first two and the last two items using two
   slices in one `print`. *Expected:* `[4, 8] [23, 42]`.
2. **Longest first.** Sort `["pear", "fig", "banana", "kiwi"]` by length, longest word first, without changing the
   original list. *Expected:* `['banana', 'pear', 'kiwi', 'fig']`.
3. **Rotate a copy.** Make a copy of `[1, 2, 3, 4, 5]` and move its first item to the end twice, using `pop(0)`
   and `append`. Print the copy and the original. *Expected:* `[3, 4, 5, 1, 2] [1, 2, 3, 4, 5]`.

If a result surprises you, print the list after every single change - most list bugs become obvious the moment
you see the list one step earlier.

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
