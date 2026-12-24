---
id: py-performance
title: Performance and Profiling
module: py-performance
order: 1
difficulty: advanced
minutes: 40
language: python
prerequisites: [py-iterators-generators, py-decorators, py-sets]
objectives:
  - Follow the rule "measure first" and avoid premature optimisation.
  - Time small snippets with timeit and find hot spots in a program with cProfile and pstats.
  - Choose data structures by their Big-O cost - list vs set vs dict, deque, heapq.
  - Apply common speed-ups - caching, generators, built-ins, joining strings - and know when to reach for other tools.
challenges: [py-performance-ch-faster-membership]
quiz:
  - type: choice
    question: What is the average time complexity of `x in some_set`?
    options: ["O(n)", "O(1)", "O(log n)", "O(n log n)"]
    answer: 1
    explanation: Sets and dict keys are hash tables, so membership is constant time on average. `x in some_list` is O(n).
  - type: choice
    question: What is the first step when a program is "too slow"?
    options:
      - "Rewrite it in another language"
      - "Measure - profile it to find where the time actually goes"
      - "Replace every list with a set"
      - "Add more threads"
    answer: 1
    explanation: Intuition about bottlenecks is often wrong. Profile, fix the hot spot, measure again.
  - type: output
    question: What does this print?
    code: |
      from functools import lru_cache

      @lru_cache(maxsize=None)
      def square(n):
          return n * n

      for n in [3, 4, 3, 3]:
          square(n)
      info = square.cache_info()
      print(info.hits, info.misses)
    answer: "2 2"
    explanation: The first 3 and 4 are misses (computed), the two later calls with 3 are cache hits.
  - type: choice
    question: Why is `"".join(parts)` preferred to `s += part` in a big loop?
    options:
      - "It is shorter"
      - "Strings are immutable, so repeated += may copy the growing string again and again; join builds the result once"
      - "+= is deprecated"
      - "join works with numbers"
    answer: 1
    explanation: CPython sometimes optimises +=, but join is reliably linear and is the idiomatic way.
  - type: choice
    question: Which tool shows how many times each function was called and how long it took in total?
    options: ["timeit", "cProfile", "pdb", "logging"]
    answer: 1
    explanation: cProfile records calls and cumulative times per function; pstats sorts and prints the report.
  - type: output
    question: What does this print?
    code: |
      from collections import deque

      recent = deque(maxlen=3)
      for n in [1, 2, 3, 4, 5]:
          recent.append(n)
      print(list(recent), sum(recent))
    answer: "[3, 4, 5] 12"
    explanation: A deque with maxlen drops the oldest item automatically, so memory stays fixed however long the input is.
  - type: choice
    question: A function takes 0.1 s for 1,000 items and about 10 s for 10,000 items. What does that suggest?
    options:
      - "The algorithm is O(1)"
      - "The algorithm is roughly O(n^2), because 10 times the input takes about 100 times as long"
      - "The computer is too slow"
      - "The algorithm is O(log n)"
    answer: 1
    explanation: Comparing run time at two input sizes is a quick check of growth. Linear code would take about 1 s for the larger input.
exercise:
  prompt: >
    `common_ids` is called with large lists in production. Rewrite it with sets so it runs in linear time. It must
    return the IDs present in **both** lists, without duplicates, sorted ascending. The program prints `[3, 5, 8]`,
    `3` and `[]`.
  language: python
  starter: |
    def common_ids(a, b):
        result = []
        # TODO: use sets instead of nested loops
        return result


    orders = [5, 3, 8, 3, 1, 9]
    payments = [8, 2, 3, 5, 5, 7]
    found = common_ids(orders, payments)
    print(found)
    print(len(found))
    print(common_ids([1, 2], []))
  expectedOutput: |
    [3, 5, 8]
    3
    []
  hint: set(a) & set(b) gives the intersection; wrap it in sorted() to get a list.
  solution: |
    def common_ids(a, b):
        return sorted(set(a) & set(b))


    orders = [5, 3, 8, 3, 1, 9]
    payments = [8, 2, 3, 5, 5, 7]
    found = common_ids(orders, payments)
    print(found)
    print(len(found))
    print(common_ids([1, 2], []))
---

## Why it matters

Most code is fast enough. But sooner or later a report takes 40 minutes instead of 4, an API endpoint times out, or a
cloud bill doubles. The difference between a guess ("Python is slow, let's rewrite it") and a professional fix
("this one function is O(n^2) because of a list lookup; with a set the job takes 9 seconds") is **measurement** plus
knowing the cost of Python's data structures.

Donald Knuth's famous warning still applies: *premature optimisation is the root of all evil*. Write clear code first,
measure, then optimise the few places that matter - and keep the tests green while you do it.

## The simple explanation

* **Measure first.** Use `timeit` for micro-benchmarks of small snippets and `cProfile` for whole programs.
* **Big-O** describes how the work grows with input size *n*: O(1) constant, O(log n), O(n) linear, O(n log n)
  (sorting), O(n^2) (nested loops over the same data). For big *n*, a better Big-O beats any micro-optimisation.
* **Know your data structures:**

| Operation | list | set / dict |
|---|---|---|
| `x in container` | O(n) | O(1) average |
| append / add | O(1) amortised | O(1) average |
| get by index / key | O(1) | O(1) average |
| insert/remove at front | O(n) - use `collections.deque` | - |
| smallest item repeatedly | O(n) each time - use `heapq` | - |

* **Common wins:** sets/dicts for lookups, caching repeated work (`functools.cache`/`lru_cache`), generators instead
  of giant lists, built-ins (`sum`, `sorted`, `max`, comprehensions) instead of manual loops, `"".join` for strings,
  doing work once outside a loop instead of every iteration.

## Real-world analogy

A slow restaurant does not hire five more chefs before checking where orders get stuck. The manager watches a busy
evening with a stopwatch (profiling) and finds that every waiter walks to the basement to fetch napkins (an O(n)
lookup inside a loop). Putting napkins at each table (a set/dict) fixes it for free. Hiring chefs (faster hardware,
rewriting in C) would have cost a lot and changed nothing.

## Code example

```python
import cProfile
import io
import pstats
import timeit
from functools import lru_cache

# 1. timeit: list vs set membership (numbers vary per machine - compare the ratio)
setup = "data_list = list(range(10_000)); data_set = set(data_list)"
t_list = timeit.timeit("9_999 in data_list", setup=setup, number=2_000)
t_set = timeit.timeit("9_999 in data_set", setup=setup, number=2_000)
print(f"list: {t_list:.4f}s  set: {t_set:.6f}s  -> set is ~{t_list / t_set:.0f}x faster here")


# 2. A slow program with a hidden O(n^2) part
def slow_unique_emails(emails):
    seen = []
    for e in emails:
        if e.lower() not in seen:        # O(n) lookup inside a loop -> O(n^2)
            seen.append(e.lower())
    return seen

def fast_unique_emails(emails):
    seen = set()
    result = []
    for e in emails:
        key = e.lower()
        if key not in seen:              # O(1) average
            seen.add(key)
            result.append(key)
    return result

emails = [f"user{i % 3000}@example.com" for i in range(6000)]
assert slow_unique_emails(emails) == fast_unique_emails(emails)   # same result first!

# 3. cProfile + pstats: where does the time go?
profiler = cProfile.Profile()
profiler.enable()
slow_unique_emails(emails)
fast_unique_emails(emails)
profiler.disable()

out = io.StringIO()
stats = pstats.Stats(profiler, stream=out).sort_stats("cumulative")
stats.print_stats("unique_emails")       # only rows matching this text
print(out.getvalue()[:900])


# 4. Caching repeated work
@lru_cache(maxsize=None)
def paths(rows: int, cols: int) -> int:
    if rows == 1 or cols == 1:
        return 1
    return paths(rows - 1, cols) + paths(rows, cols - 1)

print(paths(18, 18), paths.cache_info())

# 5. Memory: a generator never builds the full list
total = sum(n * n for n in range(1_000_000))
print(total)
```

From the command line you can profile any script without changing it:

```bash norun
python -m timeit -s "s = set(range(10000))" "9999 in s"
python -m cProfile -s cumulative report.py          # sort by cumulative time
python -m cProfile -o profile.out report.py         # save, then inspect:
python -c "import pstats; pstats.Stats('profile.out').sort_stats('tottime').print_stats(15)"
```

## Step-by-step walkthrough

1. `timeit.timeit(stmt, setup=..., number=...)` runs the statement many times and returns the total seconds.
   Absolute numbers depend on the machine; the **ratio** is what you learn from. On most machines the set lookup is
   hundreds of times faster for 10,000 items.
2. `slow_unique_emails` looks innocent, but `not in seen` scans the whole list each time - the work grows with the
   square of the input. `fast_unique_emails` keeps a set for lookups and a list to preserve order.
3. **Before optimising, prove both versions give the same result** - the `assert`. Faster wrong code is worthless.
4. `cProfile.Profile()` records every function call. `pstats.Stats(...).sort_stats("cumulative")` sorts by time
   including sub-calls; `"tottime"` sorts by time inside the function itself. The columns are `ncalls`, `tottime`,
   `percall`, `cumtime` - look for the functions at the top.
5. `lru_cache` turns the exponential `paths` recursion into one computation per `(rows, cols)` pair.
   `cache_info()` shows hits and misses. Only cache **pure** functions (same input -> same output, no side effects).
6. `sum(n * n for n in range(...))` uses a generator: memory stays tiny even for a million values, and the built-in
   `sum` loop runs in C.
7. When pure-Python improvements are not enough, the next tools are vectorised libraries (NumPy, pandas, Polars),
   `multiprocessing` / `concurrent.futures.ProcessPoolExecutor` for CPU-bound work, asyncio for I/O-bound waiting,
   or compiled extensions (Cython, Rust via PyO3). Python 3.13+ also offers a free-threaded build
   (officially supported since 3.14) and an experimental JIT.

## Another worked example

The first example compared lookups. Server logs raise two other classic needs: "who are the busiest users?" and
"warn me when the last few requests contain too many errors". The right data structures solve both in **one pass**,
without keeping the whole log in memory.

```python
import heapq
from collections import Counter, deque


def log_lines(n):
    for i in range(n):
        user = f"user{(i * i) % 7}"
        status = 500 if 40 <= i < 44 or i % 25 == 0 else 200
        yield user, status          # a generator: one line at a time


hits = Counter()
window = deque(maxlen=5)            # only the last 5 statuses
first_alert = None

for number, (user, status) in enumerate(log_lines(1000)):
    hits[user] += 1
    window.append(status)
    if first_alert is None and window.count(500) >= 3:
        first_alert = number

top = heapq.nlargest(2, hits.items(), key=lambda pair: pair[1])
print("total:", sum(hits.values()))
print("top:", top)
print("first alert at line", first_alert)
```

What is new here:

* `log_lines` is a generator, so a thousand or a billion lines use the same small amount of memory.
* `Counter` is a dict made for counting: each update is O(1), and there is no `if key in dict` to write.
* `deque(maxlen=5)` is a **sliding window**. The oldest status falls out automatically; counting inside five items is
  a constant cost per line.
* `heapq.nlargest(2, ...)` finds the two biggest without sorting everything. The output is `total: 1000`,
  `top: [('user4', 286), ('user2', 286)]` and `first alert at line 42`.

## Common mistakes

* **Optimising without measuring** - spending a day on code that takes 1% of the runtime.
* **Benchmarking once** with tiny inputs. Use realistic sizes and repeat (`timeit` does this).
* **Breaking correctness.** Keep tests, compare outputs before and after.
* **Hidden O(n) operations in loops**: `x in list`, `list.remove`, `list.pop(0)`, `list.index`, string `+=`,
  re-reading a file or re-compiling a regex every iteration.
* **Caching impure functions** or unbounded caches that grow forever in a long-running server.
* **Micro-tricks that hurt readability** for 2% gains. Prefer algorithmic improvements.

## Try it yourself

Three short drills. All of them run in the Playground; your timings will differ from other machines.

1. **Count once.** Use `Counter` to find the two most common words in `"tea rice tea dal tea rice"`. *Expected:*
   `[('tea', 3), ('rice', 2)]`.
2. **See the growth.** Time `slow_unique_emails` from the example with 2,000 and then 4,000 different e-mail
   addresses. *Expected:* doubling the input makes it take roughly four times as long.
3. **Cache a recursion.** Write `fib(n)` recursively, call `fib(80)` with `@lru_cache(maxsize=None)` and print
   `cache_info()`. *Expected:* `23416728348467685`, returned instantly, with `misses=81`.

Write your prediction of the time before you measure - that is how intuition about cost gets trained.

## Mini assignment

Write a script that generates 200,000 fake log lines (`user<id> <action>`), then reports the 10 most active users.
Implement it first the naive way (lists, `list.count` inside a loop), measure it with `time.perf_counter`, and profile
it with `python -m cProfile -s cumulative`. Rewrite using a dict or `collections.Counter`, confirm the output is
identical, and measure again. Write down the speed-up and which line was responsible.

## Summary

* Measure first: `timeit` for snippets, `cProfile` + `pstats` for programs; optimise only the hot spots.
* Big-O matters most: sets/dicts give O(1) lookups, lists O(n); use `deque` and `heapq` for queues and priorities.
* Cache pure functions with `functools.cache`/`lru_cache`, stream with generators, prefer built-ins and `join`.
* Verify results are unchanged after every optimisation.
* You have finished the Professional Python stage - now build the projects to put it all together.
