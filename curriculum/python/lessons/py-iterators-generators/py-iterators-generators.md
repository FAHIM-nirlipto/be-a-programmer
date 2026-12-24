---
id: py-iterators-generators
title: Iterators and Generators
module: py-iterators-generators
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [py-oop-inheritance, py-comprehensions]
objectives:
  - Explain the iterator protocol (__iter__ and __next__) and what a for loop really does.
  - Write generator functions with yield and generator expressions.
  - Process large or endless data lazily, one item at a time.
  - Recognise that an iterator can be consumed only once.
challenges: [py-iterators-generators-ch-fibonacci-gen, py-iterators-generators-ch-predict-generator, py-iterators-generators-ch-exhausted-generator]
quiz:
  - type: output
    question: What does this print?
    code: |
      def count_up(n):
          for i in range(n):
              yield i * 10

      g = count_up(3)
      print(next(g))
      print(list(g))
    answer: |
      0
      [10, 20]
    explanation: next() takes the first value. list() then collects only what is left.
  - type: output
    question: What does this print?
    code: |
      squares = (x * x for x in [1, 2, 3])
      print(sum(squares))
      print(sum(squares))
    answer: |
      14
      0
    explanation: A generator expression is an iterator. The first sum consumed it, so the second sum sees nothing.
  - type: choice
    question: When does the code inside a generator function start running?
    options:
      - "As soon as you call the function"
      - "On the first next() call (for example, when a for loop asks for the first item)"
      - "When the module is imported"
      - "Only after the function returns"
    answer: 1
    explanation: Calling a generator function only creates the generator object. The body runs lazily up to each yield.
  - type: choice
    question: Why is `sum(x for x in big_file)` better than `sum([x for x in big_file])` for a 10 GB file?
    options:
      - "It is a different algorithm with a different answer"
      - "The generator produces one value at a time, so memory stays small; the list builds every value first"
      - "Lists cannot hold numbers from files"
      - "There is no difference"
    answer: 1
    explanation: Generators are lazy. The list comprehension materialises everything in memory before sum starts.
  - type: choice
    question: Which exception does next() raise when an iterator has no more items?
    options: ["IndexError", "StopIteration", "EOFError", "ValueError"]
    answer: 1
    explanation: for loops catch StopIteration for you; that is how they know to stop.
  - type: output
    question: What does this print?
    code: |
      def gen():
          print("A")
          yield 1
          print("B")
          yield 2

      g = gen()
      print("start")
      print(next(g))
    answer: |
      start
      A
      1
    explanation: Creating the generator runs nothing. The first next() runs up to the first yield, so B is not printed yet.
  - type: choice
    question: You need to loop over the results of a generator twice. What is the best approach for a small amount of data?
    options:
      - "Loop twice over the same generator"
      - "Store list(generator) once and loop over the list twice"
      - "Call len() on the generator first"
      - "Catch StopIteration and continue"
    answer: 1
    explanation: A generator is single-use. A list keeps the values; for huge data, create the generator again instead.
exercise:
  prompt: >
    Write a generator `read_numbers(lines)` that yields an `int` for every line that is a valid whole number and
    silently skips blank lines and lines that are not numbers. The program should print `[4, -2, 10]` and `12`.
  language: python
  starter: |
    def read_numbers(lines):
        return []  # TODO: make this a generator using yield


    data = ["4", "", "abc", "-2", "  10  "]
    print(list(read_numbers(data)))
    print(sum(read_numbers(data)))
  expectedOutput: |
    [4, -2, 10]
    12
  hint: Loop over lines, strip each one, try int() inside try/except ValueError and yield the result.
  solution: |
    def read_numbers(lines):
        for line in lines:
            line = line.strip()
            if not line:
                continue
            try:
                yield int(line)
            except ValueError:
                continue


    data = ["4", "", "abc", "-2", "  10  "]
    print(list(read_numbers(data)))
    print(sum(read_numbers(data)))
---

## Why it matters

Every `for` loop you have written used an **iterator** behind the scenes. Understanding that machinery lets you
build your own loopable objects and, more importantly, write **generators**: functions that produce values one by
one instead of building a huge list.

That matters in real jobs. Log files can be gigabytes, database cursors can return millions of rows, and an API can
be paginated forever. A generator processes such data with almost constant memory. Generators are also how Python
pipelines are built: read -> clean -> filter -> aggregate, each stage lazily feeding the next.

## The simple explanation

* An **iterable** is anything you can loop over: lists, strings, dicts, files, `range`. It has `__iter__`.
* An **iterator** is the object that actually hands out items, one per `next()` call. It remembers where it is.
  When nothing is left it raises `StopIteration`.
* `iter(iterable)` gets a fresh iterator. A `for` loop calls `iter()` once, then `next()` repeatedly until
  `StopIteration`.
* A **generator function** is a normal `def` that contains `yield`. Calling it does not run the body - it returns a
  **generator** (a kind of iterator). Each `next()` runs the body until the next `yield`, hands out that value and
  **pauses**, keeping all local variables.
* A **generator expression** is the lazy cousin of a list comprehension: `(x * x for x in nums)`.

The big rule: **an iterator is single-use.** Once consumed, it stays empty. A list can be looped many times.

## Real-world analogy

A list is a printed book: all pages exist at once, and you can reread it as often as you like. A generator is a
storyteller who makes up the next sentence only when you ask "and then?". She never needs paper for the whole
story, and the story can even be endless. But when she says "the end", asking again gets you nothing - you need to
start a new storytelling session (call the generator function again).

## Visual explanation

```text
 for x in numbers:            what Python actually does
     print(x)                 -------------------------
                              it = iter(numbers)
                              while True:
                                  try:
                                      x = next(it)
                                  except StopIteration:
                                      break
                                  print(x)

 generator life cycle:  created --next()--> runs to yield --pauses--> next() --> ... --> return --> StopIteration
```

## Code example

```python
# 1. The iterator protocol by hand
nums = [10, 20, 30]
it = iter(nums)
print(next(it), next(it), next(it))
try:
    next(it)
except StopIteration:
    print("no more items")


# 2. A class-based iterator
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        self.current -= 1
        return self.current + 1

print(list(Countdown(3)))


# 3. The same thing as a generator - much shorter
def countdown(start):
    while start > 0:
        yield start
        start -= 1

print(list(countdown(3)))


# 4. A lazy pipeline
log_lines = [
    "INFO user login",
    "ERROR disk full",
    "INFO page view",
    "ERROR timeout",
]

def errors(lines):
    for line in lines:
        if line.startswith("ERROR"):
            yield line.removeprefix("ERROR ").strip()

upper = (msg.upper() for msg in errors(log_lines))
for msg in upper:
    print(msg)


# 5. Endless generator + itertools
import itertools

def ids(prefix):
    n = 1
    while True:
        yield f"{prefix}-{n:03d}"
        n += 1

print(list(itertools.islice(ids("ORD"), 3)))
```

## Step-by-step walkthrough

1. `iter(nums)` returns a list iterator. Each `next(it)` returns the next element; the fourth call raises
   `StopIteration`.
2. `Countdown` implements the protocol manually: `__iter__` returns the iterator (itself) and `__next__` produces
   values or raises `StopIteration`. It works, but it is a lot of ceremony.
3. `countdown` does the same with `yield`. Python writes `__iter__`/`__next__` for you and remembers `start`
   between calls. When the function body ends, the generator raises `StopIteration` automatically.
4. `errors(log_lines)` is a generator that filters lines. `(msg.upper() for msg in ...)` wraps it in a generator
   expression. **Nothing runs** until the `for` loop asks for values; then each line flows through both stages one at
   a time. With a 10 GB log you could pass an open file object instead of a list and memory use would not grow.
5. `ids("ORD")` never ends - that is fine because `itertools.islice` takes only the first three values. Calling
   `list(ids("ORD"))` would run forever.
6. `yield from other_generator()` (not shown) delegates to another generator; it is handy for flattening nested
   structures.

## Another worked example

The first example filtered lines. Data from a paginated API has another shape: it arrives **page by page**, and you
want to treat it as one stream while fetching no more pages than you need. A fake `fetch` stands in for the server.

```python
from itertools import islice

PAGES = {1: ["a1", "a2", "a3"], 2: ["b1", "b2", "b3"], 3: ["c1"]}


def fetch(page):
    print(f"  fetching page {page}")
    return PAGES.get(page, [])


def all_items():
    page = 1
    while items := fetch(page):
        yield from items
        page += 1


print("first four:")
for item in islice(all_items(), 4):
    print(item)

print("search:")
print(next(x for x in all_items() if x.startswith("b")))

print("count:", sum(1 for _ in all_items()))
```

What is new here:

* **`yield from items`** hands out every element of a page one by one, so the caller never sees page boundaries.
* **Pages are fetched only on demand.** The message for page 1 appears before `a1`, and page 2 is requested only when
  the fourth item is needed. Page 3 is never fetched by the `islice` loop, which prints `a1`, `a2`, `a3`, `b1`.
* **`next(...)` stops at the first match.** The search fetches pages 1 and 2 and prints `b1`.
* **Every call to `all_items()` starts again** from page 1. The count walks all pages, including the empty page 4 that
  ends the loop, and prints `count: 7`.
* `while items := fetch(page):` assigns and tests in one step (the walrus operator, Python 3.8+).

## Common mistakes

* **Looping an exhausted iterator.** You compute `total = sum(gen)` and later `count = len(list(gen))` -> `0`. If you
  need the data twice, either call the generator function again or store a list.
* **Calling `len()` on a generator.** `TypeError: object of type 'generator' has no len()`. Generators do not know
  their length in advance.
* **Expecting the body to run when you call the function.** Validation inside a generator (`raise ValueError`) only
  fires at the first `next()`, which can surprise you far from the call site.
* **Mixing `return value` and `yield` expecting a result.** In a generator, `return x` just stops the iteration (the
  value is attached to `StopIteration`); a `for` loop never sees it.
* **Converting to a list "just to be safe".** `list(huge_generator)` throws away the memory benefit. Only
  materialise when you truly need random access or multiple passes.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **First generator.** Write `evens(limit)` that yields 0, 2, 4, ... below `limit` and print `list(evens(9))`.
   *Expected:* `[0, 2, 4, 6, 8]`.
2. **By hand.** Call `iter()` on `"ab"` and then `next()` three times, catching the last error and printing its class
   name. *Expected:* `a`, `b`, `StopIteration`.
3. **Pipeline.** Write an endless generator of square numbers 1, 4, 9, ... and print the first one that is greater
   than 50. *Expected:* `64`.

Add a `print` inside a generator body when you are unsure what runs and when - it makes the pauses visible.

## Mini assignment

Write a generator `chunks(items, size)` that yields lists of at most `size` items (`chunks([1,2,3,4,5], 2)` ->
`[1, 2]`, `[3, 4]`, `[5]`). Then write `running_total(numbers)` that yields the cumulative sum after each number.
Chain them: feed `running_total(range(1, 11))` into `chunks(..., 3)` and print each chunk. Finally, create the
pipeline once, loop over it twice, and write one sentence explaining why the second loop prints nothing.

## Summary

* Iterables give iterators via `iter()`; iterators give items via `next()` and signal the end with
  `StopIteration`. `for` loops do this for you.
* `yield` turns a function into a generator: lazy, paused between values, with its local state kept.
* Generator expressions `( ... for ... )` are lazy list comprehensions - ideal for `sum`, `any`, `max` and pipelines.
* Iterators are **single-use**; recreate them or store a list when you need several passes.
* Next: **decorators**, another feature built on functions being ordinary objects.
