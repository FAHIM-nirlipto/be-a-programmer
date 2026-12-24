---
id: fund-algorithms-search-sort
title: Searching and Sorting Algorithms
module: fund-algorithms-search-sort
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [fund-data-structures]
objectives:
  - Implement linear search and binary search and explain when each applies.
  - Trace binary search step by step on a sorted list.
  - Implement a simple sort (insertion sort) and describe how merge sort works.
  - Use Python's sorted() and list.sort() with key and reverse in real code.
challenges: [fund-algorithms-search-sort-ch-binary-search-bug]
quiz:
  - type: choice
    question: What must be true about a list before you can use binary search on it?
    options: ["It must contain only ints", "It must be sorted", "It must have an even length", "It must have no duplicates"]
    answer: 1
    explanation: Binary search throws away half of the list based on a comparison, which only works if the list is sorted.
  - type: choice
    question: At most how many comparisons does binary search need for a sorted list of 1,000,000 items?
    options: ["About 20", "About 1,000", "About 500,000", "1,000,000"]
    answer: 0
    explanation: Each step halves the range. 2 to the power 20 is just over a million, so about 20 steps.
  - type: output
    question: What does this print?
    code: |
      words = ["kiwi", "fig", "banana", "apple"]
      print(sorted(words, key=len))
    answer: "['fig', 'kiwi', 'apple', 'banana']"
    explanation: key=len sorts by length - fig (3), kiwi (4), apple (5), banana (6) - not alphabetically.
  - type: output
    question: What does this print?
    code: |
      nums = [5, 2, 9, 1]
      result = nums.sort()
      print(result, nums)
    answer: "None [1, 2, 5, 9]"
    explanation: list.sort() sorts in place and returns None; sorted(nums) would return a new list.
  - type: choice
    question: Which sorting algorithm does Python's built-in sort use, and what is its worst-case complexity?
    options: ["Bubble sort, O(n^2)", "Timsort, O(n log n)", "Quicksort, O(n^2)", "Binary sort, O(log n)"]
    answer: 1
    explanation: Python uses Timsort (Python 3.11+ uses its Powersort merge policy), a stable O(n log n) merge/insertion hybrid.
  - type: output
    question: What does this print?
    code: |
      items = [1, 3, 5, 7, 9, 11, 13]
      low, high = 0, len(items) - 1
      steps = 0
      while low <= high:
          mid = (low + high) // 2
          steps += 1
          if items[mid] == 11:
              break
          if items[mid] < 11:
              low = mid + 1
          else:
              high = mid - 1
      print(steps)
    answer: "2"
    explanation: The first mid is index 3 (value 7), which is too small, so low becomes 4. The next mid is index 5 (value 11), found in the second step.
  - type: choice
    question: A list of orders is already in date order. You sort it by customer name with sorted(). What order do one customer's orders have afterwards?
    options:
      - "Random"
      - "Still date order, because Python's sort is stable"
      - "Reverse date order"
      - "Ordered by amount"
    answer: 1
    explanation: A stable sort keeps the original relative order of items with equal keys, so each customer's orders stay oldest to newest.
exercise:
  prompt: >
    Complete `linear_search(items, target)` so it returns the index of the first occurrence of target, or -1 if it
    is not there. The program prints `2`, `-1` and `0`.
  language: python
  starter: |
    def linear_search(items, target):
        # TODO: check every item in order
        return -1


    data = [8, 3, 5, 3]
    print(linear_search(data, 5))
    print(linear_search(data, 7))
    print(linear_search(data, 8))
  expectedOutput: |
    2
    -1
    0
  hint: Loop with for i in range(len(items)) and return i as soon as items[i] == target. Return -1 only after the loop.
  solution: |
    def linear_search(items, target):
        for i in range(len(items)):
            if items[i] == target:
                return i
        return -1


    data = [8, 3, 5, 3]
    print(linear_search(data, 5))
    print(linear_search(data, 7))
    print(linear_search(data, 8))
---

## Why it matters

Searching and sorting are the two jobs computers do more than almost anything else. Every time you search your
contacts, filter products by price, see the "top 10" of anything or find a record in a database, a search or sort
algorithm runs. In daily work you will mostly call the built-in `sorted()` or let the database `ORDER BY` - but
knowing *how* these algorithms work tells you **why** a sorted list can be searched in 20 steps instead of a
million, why sorting is worth paying for, and how to reason about speed. These algorithms are also the classic
material of technical interviews.

## The simple explanation

**Linear search** checks items one by one from the start until it finds the target or runs out. It works on
any list, sorted or not. For n items it may need n comparisons: **O(n)**.

**Binary search** works only on a **sorted** list. Look at the middle item:

* if it is the target - done;
* if the target is smaller - it can only be in the left half, so throw away the right half;
* if the target is larger - throw away the left half.

Each step halves the remaining range, so a million items need about 20 steps: **O(log n)**.

**Sorting** puts items in order. Simple algorithms such as **bubble sort** (repeatedly swap neighbours that are
out of order) and **insertion sort** (take each item and slide it left into its place, like sorting playing cards
in your hand) are easy to understand but take **O(n²)** time. Professional algorithms - **merge sort** (split the
list in halves, sort each half recursively, merge the two sorted halves) and Python's **Timsort** - take
**O(n log n)**. In real code use `sorted(items)` (returns a new list) or `items.sort()` (sorts in place); both
accept `key=` and `reverse=True`, and both are **stable** - equal items keep their original order.

## Real-world analogy

Looking for a word in a novel with no index is linear search: you read page after page. Looking up a word in a
**dictionary** is binary search: you open somewhere in the middle, see that "mango" comes after "lemon", and
ignore the entire first half. You can do that only because the dictionary is sorted - which is why publishers
spend the effort to sort it once, so millions of readers save time on every lookup.

## Visual explanation

Binary search for `target = 23` in a sorted list of 10 items:

```text
 index:   0   1   2   3   4   5   6   7   8   9
 value:   2   5   8  12  16  23  38  56  72  91

 step 1:  low=0                 high=9          mid=(0+9)//2=4   value 16 < 23  -> low = mid+1 = 5
          [ 2   5   8  12  16  23  38  56  72  91 ]
                              ^mid
 step 2:  low=5     high=9      mid=(5+9)//2=7   value 56 > 23  -> high = mid-1 = 6
                                [ 23  38  56  72  91 ]
                                          ^mid
 step 3:  low=5  high=6         mid=(5+6)//2=5   value 23 == 23 -> found at index 5
                                [ 23  38 ]
                                   ^mid

 3 comparisons instead of 6 with linear search. If low ever becomes greater than high, the target is not there.
```

Insertion sort on `[5, 2, 4, 1]` - the left part is always sorted:

```text
 [5 | 2 4 1]   take 2, slide left past 5      -> [2 5 | 4 1]
 [2 5 | 4 1]   take 4, slide left past 5      -> [2 4 5 | 1]
 [2 4 5 | 1]   take 1, slide past 5, 4, 2     -> [1 2 4 5]
```

## Code example

```python
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

def insertion_sort(items):
    result = list(items)                 # do not modify the caller's list
    for i in range(1, len(result)):
        current = result[i]
        j = i - 1
        while j >= 0 and result[j] > current:
            result[j + 1] = result[j]    # shift the bigger item right
            j -= 1
        result[j + 1] = current
    return result

def merge_sort(items):
    if len(items) <= 1:
        return items
    mid = len(items) // 2
    left, right = merge_sort(items[:mid]), merge_sort(items[mid:])
    merged, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i]); i += 1
        else:
            merged.append(right[j]); j += 1
    return merged + left[i:] + right[j:]

data = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
print(binary_search(data, 23), binary_search(data, 7))
print(insertion_sort([5, 2, 4, 1, 3]))
print(merge_sort([38, 27, 43, 3, 9, 82, 10]))

students = [("Rina", 88), ("Tom", 72), ("Ali", 88), ("Mei", 95)]
by_score = sorted(students, key=lambda s: s[1], reverse=True)
print(by_score)
print(sorted(students, key=lambda s: (-s[1], s[0])))
```

## Step-by-step walkthrough

1. `binary_search` keeps two indexes, `low` and `high`, that mark the part of the list still worth searching. The
   loop runs while that part is non-empty (`low <= high` - the `=` matters when one item is left).
2. After comparing with `items[mid]`, it moves `low` or `high` **past** `mid`, so the range always shrinks. Writing
   `low = mid` instead can loop forever.
3. `insertion_sort` copies the list, then for each item shifts larger items one place right and drops the item
   into the gap. On an already-sorted list the inner loop never runs - O(n) - which is why Timsort uses insertion
   sort on small runs.
4. `merge_sort` is recursive: lists of length 0 or 1 are already sorted (base case); otherwise sort both halves and
   merge them by repeatedly taking the smaller front item.
5. `sorted(..., key=lambda s: s[1], reverse=True)` sorts the tuples by score, highest first. Because the sort is
   stable, Rina stays before Ali (both 88) as in the original list.
6. `key=lambda s: (-s[1], s[0])` sorts by score descending, then name ascending - a common way to break ties.

Java's standard library offers the same tools:

```java norun
int[] data = {2, 5, 8, 12, 16, 23};
int index = Arrays.binarySearch(data, 23);           // requires a sorted array
List<String> names = new ArrayList<>(List.of("Tom", "Ali", "Rina"));
Collections.sort(names);                              // stable merge sort (TimSort) for objects
names.sort(Comparator.comparing(String::length).reversed());
```

## Another worked example

Plain binary search returns *some* position of the target. Real questions are often different: "where does the group
of 50s **start**, and how many are there?" A small change to the loop answers both, even when there are many
duplicates.

```python
def first_at_least(items, target):
    low, high = 0, len(items)            # high is one past the end here
    while low < high:
        mid = (low + high) // 2
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid                   # mid may be the answer, keep it
    return low

def count_of(items, target):
    start = first_at_least(items, target)
    end = first_at_least(items, target + 1)
    return end - start

marks = [35, 40, 50, 50, 50, 62, 78]
print("first 50 at index:", first_at_least(marks, 50))
print("number of 50s:", count_of(marks, 50))
print("number of 55s:", count_of(marks, 55))
print("students with 60 or more:", len(marks) - first_at_least(marks, 60))
```

What is new here:

* The loop does not stop at a match. It narrows until `low` is the first position whose value is **not smaller** than
  the target.
* This version uses a different, equally valid convention: `high = len(items)`, `while low < high` and `high = mid`.
  It is safe because all three belong together - do not mix them with the earlier version.
* Counting is two searches: the start of `50` and the start of `51`. It takes O(log n) even if there are a million
  50s. The `+ 1` trick assumes whole numbers.
* The output is `first 50 at index: 2`, `number of 50s: 3`, `number of 55s: 0` and `students with 60 or more: 2`.
  Python's `bisect.bisect_left` does the same job as `first_at_least`.

## Common mistakes

* **Binary search on unsorted data.** It returns wrong answers without any error. Sort first, or use linear search.
* **Off-by-one boundaries.** `while low < high` misses the last remaining candidate; `high = len(items)` reads one
  past the end. Pick one convention (`high = len - 1`, `low <= high`) and stick to it.
* **Not moving past `mid`.** `low = mid` can make the range stop shrinking - an infinite loop.
* **`items = items.sort()`.** `sort()` returns `None`; your list is gone.
* **Writing your own sort for production code.** Built-in sorts are faster, stable and tested. Write them yourself
  to learn, then use `sorted()`.
* **Sorting repeatedly inside a loop.** Sort once, then search many times.

## Try it yourself

Three short drills.

1. **Trace by hand.** Binary search for `72` in `[2, 5, 8, 12, 16, 23, 38, 56, 72, 91]` and list the `mid` indexes
   you visit. *Expected:* `4`, `7`, `8`.
2. **Sort by two keys.** Sort `["pear", "fig", "apple", "date"]` by length, and alphabetically when lengths are equal.
   *Expected:* `['fig', 'date', 'pear', 'apple']`.
3. **Count the swaps.** Bubble sort `[3, 2, 1]` and count how many swaps happen. *Expected:* `3`.

When a search misbehaves, test it on lists of size 0, 1 and 2 first - boundary bugs show up there.

## Mini assignment

Generate a sorted list `list(range(0, 2_000_000, 2))` (all even numbers below two million). Write a function that
counts how many comparisons linear search and binary search need to find `1_999_998`, `1_000_000` and `7` (which
is not there), and print a small comparison table. Then implement bubble sort, sort `[9, 4, 7, 1, 8]` with it,
and print the list after every outer pass so you can watch the largest values "bubble" to the end.

## Summary

* Linear search: any list, O(n). Binary search: sorted lists only, halves the range each step, O(log n).
* Simple sorts (bubble, insertion) are O(n²); merge sort and Timsort are O(n log n).
* Use `sorted()` / `list.sort()` with `key=` and `reverse=True` in real code; both are stable.
* Watch the boundaries: `low <= high`, `low = mid + 1`, `high = mid - 1`.
* Next you will learn to describe and compare algorithm speed with **Big-O notation**.
