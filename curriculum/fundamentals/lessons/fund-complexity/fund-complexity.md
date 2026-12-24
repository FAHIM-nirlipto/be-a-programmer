---
id: fund-complexity
title: Complexity Analysis (Big-O)
module: fund-complexity
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [fund-algorithms-search-sort]
objectives:
  - Explain what Big-O notation measures and why constants are ignored.
  - Recognise O(1), O(log n), O(n), O(n log n) and O(n^2) in code.
  - Estimate the time and space complexity of loops, nested loops and common Python operations.
  - Improve a slow algorithm by choosing a better data structure.
challenges: [fund-complexity-ch-refactor-duplicates, fund-complexity-ch-read-code]
quiz:
  - type: choice
    question: "What is the time complexity of this code? `for a in items:` then inside it `for b in items:` then `print(a, b)`"
    options: ["O(1)", "O(n)", "O(n log n)", "O(n^2)"]
    answer: 3
    explanation: For each of the n items the inner loop runs n times - n x n operations.
  - type: choice
    question: Checking `x in my_set` for a set of n items takes, on average...
    options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"]
    answer: 0
    explanation: Sets are hash tables, so membership tests jump straight to a bucket.
  - type: choice
    question: Why is O(2n + 10) simplified to O(n)?
    options:
      - "Because 2n + 10 is always smaller than n"
      - "Big-O describes how the cost grows as n gets large; constant factors and smaller terms stop mattering"
      - "Because Python ignores numbers"
      - "It is a mistake - it should be O(2n)"
    answer: 1
    explanation: Doubling n doubles both 2n + 10 and n (roughly). Big-O captures that growth rate, not the exact count.
  - type: output
    question: What does this print?
    code: |
      n = 64
      count = 0
      while n > 1:
          n = n // 2
          count += 1
      print(count)
    answer: "6"
    explanation: Halving 64 reaches 1 after 6 steps (64, 32, 16, 8, 4, 2, 1) - logarithmic growth, log2(64) = 6.
  - type: choice
    question: An O(n^2) algorithm takes 1 second for 10,000 items. Roughly how long for 100,000 items?
    options: ["2 seconds", "10 seconds", "100 seconds", "1,000 seconds"]
    answer: 2
    explanation: 10 times more data means 10 squared = 100 times more work.
  - type: output
    question: What does this print?
    code: |
      n = 10
      steps = 0
      for i in range(n):
          steps += 1
      for i in range(n):
          for j in range(n):
              steps += 1
      print(steps)
    answer: "110"
    explanation: The first loop does n = 10 steps and the nested loops n x n = 100. As n grows the n^2 part dominates, so the whole code is O(n^2).
  - type: choice
    question: A loop over n orders checks `if order.customer_id in blocked_ids`, where blocked_ids is a list of m ids. How do you make it faster?
    options:
      - "Rename the variables"
      - "Convert blocked_ids to a set once before the loop"
      - "Convert blocked_ids to a set inside the loop on every round"
      - "Sort the orders"
    answer: 1
    explanation: Building the set once costs O(m) and every check is then O(1) on average, so the total becomes O(n + m) instead of O(n x m).
exercise:
  prompt: >
    The function `has_pair_with_sum` checks whether any two different numbers in the list add up to target. It is
    correct but O(n^2) - the `steps` counter shows it makes 499,500 checks for 1,000 numbers. Rewrite it in O(n)
    using a set of the numbers seen so far, counting ONE step per number you look at. The program must print
    `True`, `False` and `steps 1000`.
  language: python
  starter: |
    steps = 0

    def has_pair_with_sum(numbers, target):
        global steps
        for i in range(len(numbers)):
            for j in range(i + 1, len(numbers)):
                steps += 1
                if numbers[i] + numbers[j] == target:
                    return True
        return False


    print(has_pair_with_sum([3, 9, 4, 7], 11))
    steps = 0
    print(has_pair_with_sum(list(range(1000)), -1))   # worst case - no pair exists
    print("steps", steps)
  expectedOutput: |
    True
    False
    steps 1000
  hint: For each number x, the partner you need is target - x. Check whether that partner is already in a set (one step), then add x to the set.
  solution: |
    steps = 0

    def has_pair_with_sum(numbers, target):
        global steps
        seen = set()
        for x in numbers:
            steps += 1
            if target - x in seen:
                return True
            seen.add(x)
        return False


    print(has_pair_with_sum([3, 9, 4, 7], 11))
    steps = 0
    print(has_pair_with_sum(list(range(1000)), -1))   # worst case - no pair exists
    print("steps", steps)
---

## Why it matters

Two programs can give the same correct answer and still differ by hours. A search that feels instant with 100
test records can freeze when the real database holds 10 million. **Complexity analysis** is how developers
predict that *before* it happens: it describes how the work an algorithm does **grows** as the input grows.
Big-O is the shared vocabulary - in code reviews ("this loop makes it O(n²)"), in library docs ("lookup is
O(1)"), and in nearly every technical interview. You do not need heavy maths; you need to recognise a handful of
patterns in code.

## The simple explanation

**Big-O notation** describes the growth of an algorithm's cost - usually the number of basic steps (time) or the
extra memory (space) - as a function of the input size `n`, in the **worst case**, ignoring constant factors.

The common classes, from fast to slow:

| Big-O | Name | Typical code | 1,000 items | 1,000,000 items |
|---|---|---|---|---|
| O(1) | constant | `d[key]`, `items[5]`, `x in a_set` | 1 | 1 |
| O(log n) | logarithmic | binary search, halving loops | ~10 | ~20 |
| O(n) | linear | one loop over the data, `x in a_list` | 1,000 | 1,000,000 |
| O(n log n) | linearithmic | `sorted()`, merge sort | ~10,000 | ~20,000,000 |
| O(n²) | quadratic | a loop inside a loop over the same data | 1,000,000 | 1,000,000,000,000 |
| O(2ⁿ) | exponential | naive recursive Fibonacci | astronomical | never finishes |

Rules of thumb for reading code:

* **Sequential steps add**, and you keep the biggest: a loop (O(n)) followed by a sort (O(n log n)) is
  O(n log n).
* **Nested loops multiply**: a loop over n containing a loop over n is O(n²); over n and m is O(n·m).
* **Drop constants**: two separate passes over the data are O(2n) = O(n).
* **Halving** the problem each step gives O(log n).
* **Hidden loops count**: `x in a_list`, `list.index`, `list.remove`, `list.insert(0, x)`, slicing and `sorted()`
  all loop internally.

**Space complexity** is the same idea for memory: building a set of all n items costs O(n) extra space; a
couple of counters cost O(1). Often you trade one for the other - spending O(n) memory on a set to turn an O(n²)
algorithm into O(n).

## Real-world analogy

You need to find a friend's phone number. Checking a sorted phone book by opening it in the middle is O(log n):
twice as many names means just one more step. Reading every name from the top is O(n): twice as many names, twice
the time. Comparing every guest at a wedding with every other guest to find people with the same birthday is
O(n²): twice as many guests, **four** times the work. Asking each guest to stand under a sign for their birthday
month and day - a hash map - is O(n): each guest walks once.

## Visual explanation

How the number of steps grows as n grows:

```text
 steps
   ^
   |                                               O(n^2)
   |                                            .
   |                                         .
   |                                      .
   |                                   .                    O(n log n)
   |                               .                  ..--''
   |                           .             ..--''
   |                       .        ..--''                  O(n)
   |                  .    ..--'' __..---''''
   |             . ..--''__..--''
   |        ..-''_..--''         _____________________________ O(log n)
   |   ..-'_.-'  _____.....-----'
   |..-'_.--''''
   |=================================================== O(1)
   +----------------------------------------------------------> n (input size)

   n         O(log n)   O(n)        O(n log n)     O(n^2)
   10           3          10            33            100
   1,000       10       1,000        10,000      1,000,000
   1,000,000   20   1,000,000    20,000,000   1,000,000,000,000
```

At a few million simple steps per second in pure Python, the O(n²) column for a million items would take days.

## Code example

```python
import time

def contains_duplicate_slow(items):          # O(n^2) time, O(1) extra space
    for i in range(len(items)):
        for j in range(i + 1, len(items)):
            if items[i] == items[j]:
                return True
    return False

def contains_duplicate_fast(items):          # O(n) time, O(n) extra space
    seen = set()
    for x in items:
        if x in seen:
            return True
        seen.add(x)
    return False

data = list(range(3000))                     # no duplicates: the worst case

start = time.perf_counter()
contains_duplicate_slow(data)
slow = time.perf_counter() - start

start = time.perf_counter()
contains_duplicate_fast(data)
fast = time.perf_counter() - start

print("same answer:", contains_duplicate_slow(data) == contains_duplicate_fast(data))
print("fast version is quicker:", fast < slow)

steps = 0
n = 1_000_000
while n > 1:                                 # halving loop: O(log n)
    n //= 2
    steps += 1
print("halving steps for a million:", steps)
```

## Step-by-step walkthrough

1. `contains_duplicate_slow` compares every pair: for 3,000 items that is about 4.5 million comparisons
   (n(n-1)/2). Dropping the constant ½ gives O(n²).
2. `contains_duplicate_fast` visits each item once. `x in seen` and `seen.add(x)` are O(1) on average, so the whole
   function is O(n) - about 3,000 steps. The price is memory: the set can grow to n items.
3. `time.perf_counter()` measures elapsed time. We only print whether the fast version won, not the exact numbers,
   because timings differ between machines - but on any machine the gap widens dramatically as `data` grows. Try
   `range(10_000)`: the slow version gets about 11 times slower, the fast one about 3 times.
4. The halving loop needs only 19 steps for a million (2¹⁹ ≈ 524,288; 2²⁰ ≈ 1,048,576). That is the power of
   O(log n), and the reason binary search and balanced trees exist.

The same reasoning applies in every language. In Java:

```java norun
List<Integer> list = new ArrayList<>(...);   // list.contains(x) is O(n)
Set<Integer> set = new HashSet<>(list);      // set.contains(x)  is O(1) on average
Collections.sort(list);                      // O(n log n)
```

## Another worked example

A shop manager asks for total sales between two days again and again. Adding the days each time is slow when there
are many questions. A **prefix sum** list does the adding once, then answers each question with one subtraction.

```python
sales = list(range(1, 1001))                  # sales of day 1 .. day 1000
queries = [(1, 1000), (200, 900), (500, 600)]

# slow: add the days again for every question
slow_steps = 0
for start, end in queries:
    total = 0
    for day in range(start, end + 1):
        total += sales[day - 1]
        slow_steps += 1
    print("slow:", total)

# fast: prefix[i] is the total of the first i days
prefix = [0]
for amount in sales:
    prefix.append(prefix[-1] + amount)

for start, end in queries:
    print("fast:", prefix[end] - prefix[start - 1])

print("slow steps:", slow_steps)
print("fast steps:", len(sales), "to build, then 1 per question")
```

What is new here:

* This is a **preprocessing** trade-off: O(n) time and O(n) extra memory once, then O(1) per question instead of O(n).
* With q questions the slow way costs O(n·q) and the fast way O(n + q). The difference hardly matters for 3
  questions and matters enormously for 100,000.
* Both ways give the same totals: `500500`, `385550` and `55550`.
* The slow loop counts `slow steps: 1802` for just three questions. Database indexes and caches follow the same idea:
  prepare once so that reading is cheap.

## Common mistakes

* **Ignoring hidden loops.** `if x in big_list:` inside a loop is a nested loop in disguise - O(n²).
* **Counting lines instead of growth.** A 3-line function can be O(n²); a 50-line function can be O(1).
* **Keeping constants and small terms.** Say O(n), not O(3n + 7). Keep different inputs separate, though:
  O(n + m) or O(n·m).
* **Optimising too early.** For 50 items, O(n²) is fine. Measure first, and optimise the part that actually grows.
* **Forgetting space.** Caching or building a set speeds things up but costs memory; for huge data that matters.
* **Assuming average equals worst case.** Hash lookups are O(1) on average but can degrade with many collisions;
  quicksort is O(n log n) on average but O(n²) in the worst case.

## Try it yourself

Three short drills.

1. **Name the class.** Give the Big-O of reading `items[0]`, of `sum(items)` and of a loop inside a loop over
   `items`. *Expected:* O(1), O(n), O(n²).
2. **Count pairs.** Write two nested loops that count the pairs `i < j` for `n = 100`. *Expected:* `4950`.
3. **Count halvings.** Halve `1024` with `//` until it becomes 1 and count the steps. *Expected:* `10`.

Guess the growth first, then check it by multiplying `n` by 10 and seeing how the counter changes.

## Mini assignment

For each snippet, write down its Big-O **before** running anything, then add a step counter to check yourself
with n = 10, 100 and 1,000:

1. A loop that prints every item, followed by a separate loop that prints every item again.
2. A loop over `i` from 0 to n, with an inner loop over `j` from 0 to `i`.
3. A loop where `i` starts at 1 and doubles (`i *= 2`) until it reaches n.
4. Sorting a list and then doing a binary search for 100 different values.

Finally, take any program you wrote in an earlier module, find its slowest part and describe its complexity in
one sentence, as you would in a code review.

## Summary

* Big-O describes how cost **grows** with input size, worst case, ignoring constants.
* O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ).
* Sequential steps add (keep the largest), nested loops multiply, halving gives log n.
* Built-in operations have costs too: `in` on a list is O(n), on a set or dict O(1).
* Choosing the right data structure is the most common way to turn a slow algorithm into a fast one.
