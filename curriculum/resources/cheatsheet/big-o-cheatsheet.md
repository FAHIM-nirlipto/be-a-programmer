---
id: big-o-cheatsheet
title: Big-O Cheat Sheet
category: cheatsheet
tracks: [fundamentals, python, java, full-stack, machine-learning]
languages: [python, java]
summary: Complexity classes, the cost of common Python and Java collection operations, sorting and searching costs, and a quick method for estimating any snippet.
---
# Big-O Cheat Sheet

Big-O describes how the work (time) or memory (space) of an algorithm **grows** as the input size `n` grows, in
the worst case, ignoring constant factors. Use it to compare approaches - not to predict exact milliseconds.

## Complexity classes at a glance

| Big-O | Name | n = 10 | n = 1,000 | n = 1,000,000 | Typical example |
|---|---|---|---|---|---|
| O(1) | constant | 1 | 1 | 1 | dict lookup, list index, push/pop on a stack |
| O(log n) | logarithmic | 3 | 10 | 20 | binary search, balanced tree lookup |
| O(n) | linear | 10 | 1,000 | 1,000,000 | one pass over a list, `x in list` |
| O(n log n) | linearithmic | 33 | 10,000 | 20,000,000 | good sorting (Timsort, merge sort) |
| O(n²) | quadratic | 100 | 1,000,000 | 10¹² | nested loops over the same data, bubble sort |
| O(2ⁿ) | exponential | 1,024 | 10³⁰¹ | - | naive recursive Fibonacci, all subsets |
| O(n!) | factorial | 3,628,800 | - | - | all orderings (brute-force travelling salesman) |

```text
 fast  O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n) < O(n!)  slow

 rough feasibility in pure Python (about 10 million simple steps per second):
   n <= 10..20         anything, even O(2^n)
   n <= 3,000          O(n^2) is OK
   n <= 1,000,000      need O(n) or O(n log n)
   n >  100,000,000    need O(log n) / O(1) per query, or streaming
```

## How to estimate a snippet

| Pattern | Cost |
|---|---|
| Statements in sequence | **add** them, keep the largest term |
| Loop over n items with O(1) body | O(n) |
| Loop inside a loop (both over n) | O(n²) - **multiply** |
| Loop over n, inner loop over m | O(n·m) |
| Variable halves (or doubles) every step | O(log n) |
| Loop over n with a halving loop inside | O(n log n) |
| Recursion with 2 calls per level on n-1 | O(2ⁿ) |
| Recursion that halves n with one call | O(log n); with two calls + O(n) merge work: O(n log n) |

Rules: drop constants (O(3n) → O(n)), drop smaller terms (O(n² + n) → O(n²)), keep independent inputs
separate (O(n + m), O(n·m)), and **count hidden loops** inside built-in calls.

## Python collection costs (average case)

| Operation | `list` | `dict` | `set` | `collections.deque` |
|---|---|---|---|---|
| Index `x[i]` | O(1) | - | - | O(n) (O(1) at either end) |
| Lookup by key `d[k]` | - | O(1) | - | - |
| Membership `x in c` | **O(n)** | O(1) | O(1) | O(n) |
| Append at end | O(1)* | O(1) insert | O(1) add | O(1) |
| Pop from end | O(1) | - | - | O(1) |
| Insert / pop at front | **O(n)** | - | - | O(1) `appendleft` / `popleft` |
| Insert / delete in middle | O(n) | O(1) delete by key | O(1) remove | O(n) |
| `len(c)` | O(1) | O(1) | O(1) | O(1) |
| Iterate all | O(n) | O(n) | O(n) | O(n) |
| Copy / slice of k items | O(n) / O(k) | O(n) | O(n) | O(n) |
| `min` / `max` / `sum` | O(n) | O(n) | O(n) | O(n) |
| Sort | O(n log n) | - | - | - |

\* amortised: occasionally the list grows its storage (O(n)), but averaged over many appends each is O(1).

Strings: `s + t` creates a new string, O(len(s) + len(t)); building text with `+=` in a loop can be O(n²) -
collect pieces in a list and use `"".join(parts)`, which is O(n). `sub in s` is O(len(s)) in typical cases.

Other handy ones: `heapq.heappush` / `heappop` O(log n); `bisect.bisect_left` on a sorted list O(log n) (but
`bisect.insort` is O(n) because of the insert); `collections.Counter(items)` O(n).

## Java equivalents

| Python | Java | Notes |
|---|---|---|
| `list` | `ArrayList` | `get(i)` O(1), `add` amortised O(1), `add(0, x)` / `remove(0)` O(n), `contains` O(n) |
| `deque` | `ArrayDeque` | O(1) at both ends; use it for stacks and queues |
| - | `LinkedList` | O(1) at the ends, O(n) `get(i)`; rarely faster than `ArrayList` in practice |
| `dict` | `HashMap` | `get` / `put` / `containsKey` O(1) average |
| `set` | `HashSet` | `add` / `contains` / `remove` O(1) average |
| sorted dict | `TreeMap` / `TreeSet` | O(log n) per operation, keys kept in order |
| `heapq` | `PriorityQueue` | `offer` / `poll` O(log n), `peek` O(1) |
| `sorted(x)` | `Collections.sort` / `Arrays.sort` | O(n log n); objects use stable TimSort, primitives use dual-pivot quicksort |

## Searching and sorting

| Algorithm | Best | Average | Worst | Extra space | Stable | Notes |
|---|---|---|---|---|---|---|
| Linear search | O(1) | O(n) | O(n) | O(1) | - | any list |
| Binary search | O(1) | O(log n) | O(log n) | O(1) | - | sorted data only |
| Bubble sort | O(n) | O(n²) | O(n²) | O(1) | yes | teaching only |
| Selection sort | O(n²) | O(n²) | O(n²) | O(1) | no | few swaps |
| Insertion sort | O(n) | O(n²) | O(n²) | O(1) | yes | great for small or nearly sorted data |
| Merge sort | O(n log n) | O(n log n) | O(n log n) | O(n) | yes | predictable |
| Quicksort | O(n log n) | O(n log n) | O(n²) | O(log n) | no | fast in practice; bad pivots hurt |
| Heap sort | O(n log n) | O(n log n) | O(n log n) | O(1) | no | in place |
| Timsort (Python, Java objects) | O(n) | O(n log n) | O(n log n) | O(n) | yes | what `sorted()` uses |

No comparison-based sort can beat O(n log n) in the worst case. Counting sort / radix sort can be O(n + k) for
small integer keys.

## Space complexity reminders

* Extra variables and counters: O(1).
* Building a new list, set or dict of the input: O(n).
* Recursion uses a stack frame per active call: depth d costs O(d) memory - recursive binary search O(log n),
  naive recursive sum of a list O(n) (and Python stops at roughly 1000 frames).
* A 2-D table of n × n: O(n²) - a 10,000 × 10,000 table of Python ints is several gigabytes.

## Classic speed-ups

| Slow pattern | Faster pattern | From → to |
|---|---|---|
| `if x in big_list` inside a loop | build `big_set = set(big_list)` once | O(n·m) → O(n + m) |
| compare every pair to find duplicates | one pass with a `seen` set | O(n²) → O(n) |
| sort inside a loop | sort once before the loop | O(k · n log n) → O(n log n + k) |
| `list.pop(0)` as a queue | `deque.popleft()` | O(n) → O(1) per pop |
| repeated linear search in sorted data | `bisect` / binary search | O(n) → O(log n) per query |
| naive recursion with overlapping calls | `functools.cache` (memoisation) or a loop | O(2ⁿ) → O(n) |
| `s += piece` in a loop | `"".join(pieces)` | O(n²) → O(n) |
