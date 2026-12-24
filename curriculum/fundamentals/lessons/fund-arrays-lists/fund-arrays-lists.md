---
id: fund-arrays-lists
title: Arrays and Lists
module: fund-arrays-lists
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [fund-functions]
objectives:
  - Create lists and read items by positive and negative index.
  - Add, remove, change and sort items with list methods.
  - Take slices of a list and loop over it.
  - Explain how a Python list compares with a fixed-size array in Java.
challenges: [fund-arrays-lists-ch-second-largest]
quiz:
  - type: output
    question: What does this print?
    code: |
      colors = ["red", "green", "blue"]
      print(colors[1], colors[-1])
    answer: "green blue"
    explanation: Index 1 is the second item. Index -1 is always the last item.
  - type: output
    question: What does this print?
    code: |
      nums = [5, 3, 8]
      nums.append(1)
      nums.sort()
      print(nums)
    answer: "[1, 3, 5, 8]"
    explanation: append adds 1 at the end, then sort arranges the list in place from smallest to largest.
  - type: choice
    question: A list has 4 items. Which index raises IndexError?
    options: ["0", "3", "-4", "4"]
    answer: 3
    explanation: Valid indexes are 0..3 and -1..-4. Index 4 is one past the end.
  - type: output
    question: What does this print?
    code: |
      letters = ["a", "b", "c", "d", "e"]
      print(letters[1:4])
    answer: "['b', 'c', 'd']"
    explanation: A slice includes the start index and stops before the end index.
  - type: output
    question: What does this print?
    code: |
      a = [1, 2]
      b = a
      b.append(3)
      print(a)
    answer: "[1, 2, 3]"
    explanation: b = a does not copy the list - both names refer to the same list object.
  - type: output
    question: What does this print?
    code: |
      items = [1, 2, 3, 4, 5]
      copy = items[:]
      copy.pop(0)
      print(items[-2:], copy[:2])
    answer: "[4, 5] [2, 3]"
    explanation: items[:] makes a separate copy, so pop(0) removes 1 only from copy. The last two of items are 4 and 5; the first two of copy are 2 and 3.
  - type: choice
    question: You need the numbers in order for one report, but the original order must stay. What should you use?
    options:
      - "numbers.sort()"
      - "sorted(numbers)"
      - "numbers = numbers.sort()"
      - "numbers.reverse()"
    answer: 1
    explanation: sorted() returns a new sorted list and leaves numbers as it was. sort() and reverse() change the original list.
exercise:
  prompt: >
    The program reads a line of whole numbers. Print three lines - the smallest number, the largest number and the
    list sorted from largest to smallest. For `4 9 1 7` the output must be `1`, `9` and `[9, 7, 4, 1]`.
  language: python
  input: "4 9 1 7\n"
  starter: |
    numbers = [int(x) for x in input().split()]
    # TODO: print the smallest, the largest, then the list sorted in descending order
    print(numbers)
  expectedOutput: |
    1
    9
    [9, 7, 4, 1]
  hint: min(), max() and sorted(numbers, reverse=True) do all the work.
  solution: |
    numbers = [int(x) for x in input().split()]
    print(min(numbers))
    print(max(numbers))
    print(sorted(numbers, reverse=True))
---

## Why it matters

One variable holds one value. But real data comes in groups: the songs in a playlist, the products in a cart,
the readings from a sensor every minute, the rows a database query returned. You cannot create a variable for
each of ten thousand temperatures. A **list** (in many other languages an **array**) stores any number of values
under one name, in order, and lets you loop over them, sort them and look up any one by its position. Lists are
the first and most used data structure in almost every program.

## The simple explanation

A list is an ordered sequence of values, written in square brackets:

```python
prices = [120, 45, 300, 45]
names = ["Asha", "Ben", "Chen"]
empty = []
mixed = [1, "two", 3.0, True]      # allowed, but usually a sign of messy design
print(len(prices), len(names), len(empty))
```

Each item has an **index** - its position, **starting from 0**. `prices[0]` is the first item and
`prices[len(prices) - 1]` the last. Python also allows **negative indexes** counted from the end: `prices[-1]` is
the last item, `prices[-2]` the one before it.

Lists are **mutable** - you can change them after creating them:

| Operation | Example | Effect |
|---|---|---|
| change an item | `prices[1] = 50` | replace by index |
| add at the end | `prices.append(99)` | grows by one |
| insert | `prices.insert(0, 10)` | add at a position, others shift right |
| remove by value | `prices.remove(45)` | removes the **first** 45 |
| remove by index | `prices.pop()` / `prices.pop(0)` | removes and returns the item |
| search | `45 in prices`, `prices.index(45)` | True/False, first position |
| sort | `prices.sort()` / `sorted(prices)` | in place / new sorted list |

A **slice** `items[start:stop]` makes a new list from `start` up to, but not including, `stop`. Either end may be
left out: `items[:3]` is the first three, `items[-2:]` the last two, `items[:]` a full copy.

## Real-world analogy

A list is a row of numbered lockers at a train station. The lockers are numbered from 0 (programmers' station),
each holds one item, and you can open any locker directly if you know its number - you do not need to open the
lockers before it. A Python list is a station that can build more lockers at the end whenever needed. A Java
array is a station built with a fixed number of lockers - to get more, you build a new station and move
everything over.

## Visual explanation

```text
  fruits = ["mango", "lychee", "guava", "jackfruit", "banana"]

  positive index:     0          1          2           3            4
                  +--------+---------+---------+-------------+----------+
                  | mango  | lychee  | guava   | jackfruit   | banana   |
                  +--------+---------+---------+-------------+----------+
  negative index:    -5         -4         -3          -2           -1

  fruits[1:4]  ->  ["lychee", "guava", "jackfruit"]     (stop index 4 is NOT included)
  fruits[5]    ->  IndexError: list index out of range  (last index is len - 1 = 4)
```

## Code example

```python
cart = ["rice", "lentils", "oil"]
cart.append("salt")
cart.insert(1, "eggs")
print(cart)

cart[2] = "red lentils"
removed = cart.pop()            # removes the last item and returns it
print("removed:", removed)
print("first two:", cart[:2], "last:", cart[-1])
print("has oil?", "oil" in cart, "position:", cart.index("oil"))

scores = [72, 95, 58, 95, 81]
print("count of 95:", scores.count(95))
print("sorted copy:", sorted(scores))
print("original:", scores)
scores.sort(reverse=True)
print("sorted in place:", scores)
print("top three:", scores[:3])

total = 0
for i in range(len(scores)):
    total += scores[i]
print("average:", total / len(scores))

squares = [n * n for n in range(1, 6)]     # list comprehension
print(squares)
```

## Step-by-step walkthrough

1. `append` adds `"salt"` at the end; `insert(1, "eggs")` puts eggs at index 1 and shifts the rest right, giving
   `['rice', 'eggs', 'lentils', 'oil', 'salt']`.
2. `cart[2] = "red lentils"` replaces the item at index 2.
3. `pop()` without an argument removes and returns the last item, `"salt"`.
4. `cart[:2]` is a new list with indexes 0 and 1; `cart[-1]` is the last item.
5. `in` checks membership and `index` returns the first position of a value (it raises `ValueError` if the value
   is missing, so check with `in` first).
6. `sorted(scores)` returns a **new** list and leaves `scores` unchanged; `scores.sort()` changes the list itself
   and returns `None`.
7. The `range(len(scores))` loop shows indexing by position; `for s in scores` would be simpler when you do not
   need the index.
8. `[n * n for n in range(1, 6)]` is a **list comprehension**: a compact way to build a list from a loop.

In Java a plain **array** has a fixed length chosen when it is created; the growable version is `ArrayList`:

```java norun
int[] scores = {72, 95, 58};          // fixed size 3
scores[0] = 75;                       // indexes start at 0 here too
System.out.println(scores.length);    // 3

List<String> cart = new ArrayList<>(); // growable, like a Python list
cart.add("rice");
cart.add(0, "eggs");
System.out.println(cart.get(cart.size() - 1));   // no negative indexes in Java
```

## Another worked example

A list can hold other lists. That gives you a **grid**, such as the seats of a small bus or cinema: the outer list
holds rows and each row holds seats. Here `.` means free and `X` means booked.

```python
seats = [["."] * 4 for _ in range(3)]      # 3 rows, 4 seats in each

def book(row, col):
    if seats[row][col] == "X":
        return False
    seats[row][col] = "X"
    return True

print(book(0, 1))
print(book(2, 3))
print(book(0, 1))

for number, row in enumerate(seats, start=1):
    print(number, " ".join(row))

free = 0
for row in seats:
    free += row.count(".")
print("free seats:", free)
```

What is new here:

* `seats[row][col]` uses two indexes: the first picks a row (a list), the second picks a seat inside that row.
* `[["."] * 4 for _ in range(3)]` creates **three separate** rows. Writing `[["."] * 4] * 3` would repeat the same row
  object three times, and booking one seat would seem to book it in every row. `_` is a name for a value you do not
  use.
* The three calls print `True`, `True` and `False`, because the last one asks for a seat that is already booked.
* The grid prints as `1 . X . .`, `2 . . . .` and `3 . . . X`, followed by `free seats: 10`. `" ".join(row)` glues the
  seats of a row into one text with spaces between them.

## Common mistakes

* **Off-by-one indexes.** The last index is `len(items) - 1`. `items[len(items)]` raises
  `IndexError: list index out of range`.
* **Expecting `sort()` to return the list.** `nums = nums.sort()` sets `nums` to `None`. Either call
  `nums.sort()` on its own line or use `nums = sorted(nums)`.
* **Copying by assignment.** `b = a` gives the same list two names; changing `b` changes `a`. Copy with
  `b = a.copy()` or `b = a[:]`.
* **Removing while looping.** `for x in items: if x < 0: items.remove(x)` skips elements. Build a new list:
  `items = [x for x in items if x >= 0]`.
* **Calling `max()` or `min()` on an empty list** raises `ValueError`. Check `if items:` first.
* **`remove` only removes the first match.** To remove every `45`, use a comprehension.

## Try it yourself

Three short drills.

1. **Ends of a list.** For `n = [10, 20, 30, 40, 50]` print the first item, the last item and the middle three.
   *Expected:* `10`, `50`, `[20, 30, 40]`.
2. **Only the even ones.** From `[3, 8, 11, 4, 9, 10]` build a new list with the even numbers, sorted.
   *Expected:* `[4, 8, 10]`.
3. **Rotate.** Move the first two items of `["a", "b", "c", "d", "e"]` to the end using slices.
   *Expected:* `['c', 'd', 'e', 'a', 'b']`.

Print the list after every change while you are learning - it shows exactly what each method did.

## Mini assignment

Write a "playlist manager". Start with a list of five song titles. Then, in order: add a song at the end, insert
one at the top, remove a song by name, move the last song to the front (hint: `pop()` then `insert(0, ...)`), and
print the playlist with numbers starting at 1 using `enumerate`. Finally, print the songs in alphabetical order
**without** changing the original playlist, and prove the original is unchanged by printing it again.

## Summary

* A list stores many values in order: `items = [a, b, c]`; `len(items)` counts them.
* Indexes start at 0; negative indexes count from the end; the last valid index is `len - 1`.
* `append`, `insert`, `pop`, `remove`, `sort` change the list; `sorted()` and slices create new lists.
* Assignment does not copy a list - use `.copy()`.
* Next you will look closely at a special sequence of characters: **strings**.
