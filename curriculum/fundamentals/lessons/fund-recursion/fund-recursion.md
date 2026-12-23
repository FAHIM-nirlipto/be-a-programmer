---
id: fund-recursion
title: Recursion
module: fund-recursion
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [fund-oop]
objectives:
  - Explain recursion as a function that solves a problem by calling itself on a smaller version of it.
  - Identify the base case and the recursive case of a recursive function.
  - Trace recursive calls on the call stack, including the order of the returns.
  - Recognise when recursion is a good fit and when a loop is better.
challenges: [fund-recursion-ch-power, fund-recursion-ch-predict-calls]
quiz:
  - type: choice
    question: What is the base case of a recursive function?
    options:
      - "The first line of the function"
      - "The case that is answered directly, without another recursive call"
      - "The largest possible input"
      - "The call made from the main program"
    answer: 1
    explanation: The base case stops the recursion. Without it the function would call itself forever.
  - type: output
    question: What does this print?
    code: |
      def total(n):
          if n == 0:
              return 0
          return n + total(n - 1)

      print(total(4))
    answer: "10"
    explanation: total(4) = 4 + 3 + 2 + 1 + total(0) = 10.
  - type: output
    question: What does this print?
    code: |
      def show(n):
          if n == 0:
              return
          show(n - 1)
          print(n)

      show(3)
    answer: |
      1
      2
      3
    explanation: The print happens AFTER the recursive call returns, so the deepest call (n=1) prints first.
  - type: choice
    question: What happens when a recursive function has no reachable base case?
    options:
      - "It returns None"
      - "It runs forever silently"
      - "Python raises RecursionError when the call stack gets too deep"
      - "Python converts it to a loop"
    answer: 2
    explanation: Every call adds a frame to the call stack. Python stops at about 1000 frames with RecursionError.
  - type: output
    question: What does this print?
    code: |
      def count_digits(n):
          if n < 10:
              return 1
          return 1 + count_digits(n // 10)

      print(count_digits(40731))
    answer: "5"
    explanation: Each call removes the last digit until a single digit is left, adding 1 per level.
  - type: output
    question: What does this print?
    code: |
      def mystery(n):
          if n == 0:
              return ""
          return mystery(n // 2) + str(n % 2)

      print(mystery(6))
    answer: "110"
    explanation: The calls go mystery(6) -> mystery(3) -> mystery(1) -> mystery(0), which returns "". On the way back each level adds its remainder on the right - "" + "1", then "1" + "1", then "11" + "0". The function writes 6 in binary.
  - type: choice
    question: Which of these tasks is the best fit for recursion?
    options:
      - "Adding up a flat list of 1,000,000 numbers"
      - "Printing the numbers from 1 to 100"
      - "Counting all files in a folder whose sub-folders can be nested to any depth"
      - "Reading a text file line by line"
    answer: 2
    explanation: A folder that contains folders is a nested, tree-shaped structure - the same problem repeats one level down, to a depth you do not know in advance. The other three are flat sequences, where a loop is simpler and cannot hit the recursion depth limit.
exercise:
  prompt: >
    Write the recursive function `reverse(text)` that returns the text reversed WITHOUT using slicing with a step
    or reversed(). Idea - the reverse of a text is the reverse of everything after the first character, followed
    by the first character. The reverse of an empty string is an empty string. The program prints
    `reverse("python")` and then `reverse("") + "done"`, so the expected output is `nohtyp` followed by `done`.
  language: python
  starter: |
    def reverse(text):
        # TODO: base case for the empty string, then the recursive case
        return text


    print(reverse("python"))
    print(reverse("") + "done")
  expectedOutput: |
    nohtyp
    done
  hint: "Base case - if text == \"\": return \"\". Recursive case - return reverse(text[1:]) + text[0]."
  solution: |
    def reverse(text):
        if text == "":
            return ""
        return reverse(text[1:]) + text[0]


    print(reverse("python"))
    print(reverse("") + "done")
---

## Why it matters

Some problems are naturally made of smaller copies of themselves. A folder contains files and *other folders*,
which contain files and other folders. A web page's HTML element contains elements that contain elements. A
company org chart has managers whose reports have reports. A family tree, a menu with sub-menus, a JSON document
with nested objects - all of these are **recursive structures**, and the cleanest way to process them is a
**recursive function**: a function that calls itself. Recursion also powers famous algorithms you will meet next,
such as merge sort and binary search, and it is a favourite interview topic because it tests whether you really
understand the call stack.

## The simple explanation

A recursive function solves a problem by:

1. **Base case** - answering the smallest version of the problem directly, without recursion.
2. **Recursive case** - reducing the problem to a *smaller* version of itself, calling itself on it, and using
   that answer to build its own.

The factorial of n (written n!) is `n × (n-1) × ... × 1`. Notice that `5! = 5 × 4!`:

```python
def factorial(n):
    if n <= 1:                      # base case
        return 1
    return n * factorial(n - 1)     # recursive case: a smaller problem

print(factorial(5))
```

Every recursive call must move **towards** the base case (here `n` shrinks by 1 each time). If it does not, the
calls never end, the call stack fills up and Python stops with `RecursionError: maximum recursion depth
exceeded` (the default limit is about 1000 nested calls).

## Real-world analogy

You are in a long queue at a cinema and want to know your position, but you cannot see the front. You ask the
person ahead: "what is your position?" They do not know either, so they ask the person ahead of them, and so on.
The person at the very front knows the answer without asking anyone - "I am number 1" (the base case). That answer
travels back down the queue, each person adding 1 before passing it on, until it reaches you. Nobody did anything
complicated; each person solved a slightly smaller version of the same question.

## Visual explanation

How `factorial(4)` uses the call stack - calls go **down** (pushing frames), answers come back **up** (popping):

```text
 factorial(4)                                      returns 4 * 6 = 24   <- final answer
   |  needs factorial(3)                                 ^
   v                                                     |
   factorial(3)                                    returns 3 * 2 = 6
     |  needs factorial(2)                               ^
     v                                                   |
     factorial(2)                                  returns 2 * 1 = 2
       |  needs factorial(1)                             ^
       v                                                 |
       factorial(1)  -> base case, returns 1 ------------+

 call stack at the deepest point (top = running now):
   +-----------------+
   | factorial(n=1)  |  <- base case
   | factorial(n=2)  |  waiting for the result of factorial(1)
   | factorial(n=3)  |  waiting
   | factorial(n=4)  |  waiting
   | <module>        |  waiting to print
   +-----------------+
```

Each frame has its **own** `n`. Four functions named `factorial` are "open" at once, each paused at the line where
it called the next one.

## Code example

```python
def sum_list(items):
    if not items:                       # base case: empty list
        return 0
    return items[0] + sum_list(items[1:])

def countdown(n):
    if n == 0:
        print("liftoff")
        return
    print(n)
    countdown(n - 1)

def total_size(folder):
    """folder is a dict: files map to sizes, sub-folders map to dicts."""
    size = 0
    for name, content in folder.items():
        if isinstance(content, dict):   # a sub-folder: same problem, smaller
            size += total_size(content)
        else:
            size += content
    return size

def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(sum_list([4, 8, 15, 16, 23, 42]))
countdown(3)
project = {
    "README.md": 2,
    "src": {"main.py": 10, "utils": {"io.py": 4, "math.py": 6}},
    "tests": {"test_main.py": 5},
}
print("total size:", total_size(project))
print([fib(i) for i in range(10)])
```

## Step-by-step walkthrough

1. `sum_list` says: the sum of a list is its first item plus the sum of the rest. The empty list is the base case
   with sum 0. Each call receives a shorter list, so the recursion must end.
2. `countdown` prints **before** recursing, so the numbers appear in the order of the calls: 3, 2, 1, liftoff.
   Moving the `print` after the recursive call would reverse the order - try it.
3. `total_size` is where recursion shines. The folder can be nested to any depth, and we do not know how deep in
   advance. A loop handles one level; the recursive call handles "the same problem one level down".
   2 + 10 + 4 + 6 + 5 = 27.
4. `fib` has two recursive calls per level. It is correct, but it recomputes the same values again and again:
   `fib(30)` makes over a million calls. You will measure this in the complexity lesson; the fix is to remember
   results (*memoisation*, e.g. `functools.cache`) or use a loop.

The same factorial in Java - recursion works identically, only the syntax differs:

```java norun
static long factorial(int n) {
    if (n <= 1) return 1;            // base case
    return n * factorial(n - 1);     // recursive case
}
// too deep a recursion in Java throws java.lang.StackOverflowError
```

## Another worked example

A company org chart is a tree: every person has a team, and every team member may have a team of their own. Three
questions about it need three slightly different recursive functions - print the chart with indentation, count
everybody, and find the chain of managers above one person.

```python
org = {"name": "Farida", "team": [
    {"name": "Imran", "team": [
        {"name": "Nusrat", "team": []},
        {"name": "Tareq", "team": [{"name": "Mitu", "team": []}]}]},
    {"name": "Shila", "team": []}]}

def show(person, level=0):
    print("  " * level + person["name"])
    for member in person["team"]:
        show(member, level + 1)            # one level deeper

def headcount(person):
    count = 1                              # this person
    for member in person["team"]:
        count += headcount(member)
    return count

def path_to(person, target):
    if person["name"] == target:           # found: answer directly
        return [person["name"]]
    for member in person["team"]:
        below = path_to(member, target)
        if below:                          # found somewhere below - stop searching
            return [person["name"]] + below
    return []                              # not in this branch

show(org)
print("headcount:", headcount(org))
print(" -> ".join(path_to(org, "Mitu")))
print(path_to(org, "Rubel"))
```

What is new here:

* **Passing information down.** `show` carries a `level` parameter that grows by 1 on every recursive call. Each
  frame has its own `level`, so the indentation is right without any global counter. It prints `Farida`, then
  `Imran` indented by two spaces, `Nusrat` and `Tareq` by four, `Mitu` by six, and finally `Shila` by two.
* **A base case without an `if`.** `show` and `headcount` have no explicit base case. A person with an empty team
  makes the `for` loop run zero times, so no further call is made - the empty list *is* the base case.
* **Building the answer on the way back.** `headcount` returns 1 for a person with no team; every manager adds up
  the answers of the team. The output is `headcount: 6`.
* **Stopping early.** `path_to` returns as soon as one branch reports success, and each level puts its own name in
  front of the answer from below: `Farida -> Imran -> Tareq -> Mitu`. The branch of `Nusrat` returned `[]`, which
  counts as False, so the loop simply went on to `Tareq`.
* **A clear "not found".** When nobody matches, every branch returns an empty list and the last line prints `[]`.

## Common mistakes

* **Missing base case.** Without it the function never stops: `RecursionError`. Write the base case **first**.
* **Not shrinking the problem.** `return n * factorial(n)` calls itself with the same value forever. Every call must
  get closer to the base case.
* **Forgetting to return the recursive result.** `factorial(n - 1)` on its own line computes the answer and throws
  it away; the function then returns `None`. Write `return n * factorial(n - 1)`.
* **A base case that negative input skips.** `if n == 0` never triggers for `factorial(-1)`. Use `n <= 1`, or
  reject negative input with `ValueError`.
* **Using recursion for long simple sequences.** Summing a list of 100,000 items recursively exceeds Python's depth
  limit. A loop (or `sum()`) is the right tool for flat data; recursion is for nested, tree-shaped data.
* **Exponential duplicate work.** Two recursive calls on overlapping sub-problems (like naive `fib`) explode in
  time. Cache results or rewrite iteratively.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Sum of digits.** Write a recursive `sum_digits(n)`: a number below 10 is its own answer, otherwise the answer
   is the last digit (`n % 10`) plus `sum_digits(n // 10)`. *Expected:* `sum_digits(40731)` gives `15`.
2. **Count an item.** Write a recursive `count_item(items, target)` that returns how many times `target` appears in
   a list, without using a loop or `.count()`. The empty list is the base case. *Expected:*
   `count_item([3, 1, 3, 3, 2], 3)` gives `3`.
3. **How deep is the nesting?** Write `depth(items)` that returns how many levels of lists are nested inside each
   other. A list without any list inside has depth 1. *Expected:* `depth([1, [2, [3, 4]], 5])` gives `3` and
   `depth([1, 2])` gives `1`.

For each drill say the base case out loud before you write any code. If you cannot name it, the function is not
ready to be written yet.

## Mini assignment

Write three recursive functions and test each on at least four inputs, including the smallest one:

1. `count_down_up(n)` that prints `n, n-1, ..., 1, 1, 2, ..., n` (hint: print before **and** after the recursive
   call).
2. `flatten(items)` that turns a nested list like `[1, [2, [3, 4]], 5]` into `[1, 2, 3, 4, 5]`.
3. `is_palindrome(text)` that compares the first and last characters and recurses on the middle.

For one of them, draw the call stack on paper at its deepest point, as in the diagram above.

## Summary

* A recursive function calls itself on a smaller version of the problem.
* It needs a **base case** that answers directly and a **recursive case** that moves towards it.
* Each call gets its own frame on the call stack; results flow back as the frames return.
* Recursion fits nested, tree-shaped data; loops fit long flat sequences. Watch for `RecursionError` and repeated work.
* Next you will build classic **data structures**: stack, queue, linked list and hash map.
