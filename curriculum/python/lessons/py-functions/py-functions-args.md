---
id: py-functions-args
title: Function Arguments and Scope - Defaults, *args, **kwargs
module: py-functions
order: 2
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-functions]
objectives:
  - Call functions with positional and keyword arguments and give parameters default values.
  - Accept a variable number of arguments with *args and **kwargs, and unpack arguments with * and **.
  - Force keyword-only arguments for clearer APIs.
  - Explain local and global scope (the LEGB rule) and avoid the mutable default argument trap.
challenges: [py-functions-ch-kwargs-reading, py-functions-ch-debug-mutable-default]
quiz:
  - type: output
    question: What does this print?
    code: |
      def power(base, exp=2):
          return base ** exp

      print(power(3), power(2, exp=5))
    answer: "9 32"
    explanation: exp defaults to 2 when it is not passed. In the second call it is passed by keyword.
  - type: output
    question: What does this print?
    code: |
      def total(*nums):
          return sum(nums)

      print(total(), total(1, 2, 3))
    answer: "0 6"
    explanation: "*nums collects all positional arguments into a tuple - an empty tuple when there are none."
  - type: output
    question: What does this print?
    code: |
      def add(item, items=[]):
          items.append(item)
          return items

      add("a")
      print(add("b"))
    answer: "['a', 'b']"
    explanation: The default list is created once, when def runs, and is shared by every call that does not pass items. Use items=None instead.
  - type: output
    question: What does this print?
    code: |
      count = 10

      def bump():
          count = 1
          return count

      bump()
      print(count)
    answer: "10"
    explanation: Assigning inside a function creates a new local variable. The global count is untouched.
  - type: choice
    question: Given `def connect(host, *, timeout=5):`, which call is valid?
    options:
      - "connect(\"db\", 10)"
      - "connect(\"db\", timeout=10)"
      - "connect(timeout=10)"
      - "connect()"
    answer: 1
    explanation: "Parameters after a bare * are keyword-only, so timeout must be passed by name. host is required."
exercise:
  prompt: >
    Complete `make_greeting` so that `greeting` defaults to `"Hello"` and `punctuation` is a keyword-only argument
    defaulting to `"!"`. The calls below must print `Hello, Rina!` and `Welcome, Karim?`.
  language: python
  starter: |
    def make_greeting(name, greeting, punctuation):
        return f"{greeting}, {name}{punctuation}"


    print(make_greeting("Rina"))
    print(make_greeting("Karim", "Welcome", punctuation="?"))
  expectedOutput: |
    Hello, Rina!
    Welcome, Karim?
  hint: "Default values are written param=value. A bare * in the parameter list makes everything after it keyword-only."
  solution: |
    def make_greeting(name, greeting="Hello", *, punctuation="!"):
        return f"{greeting}, {name}{punctuation}"


    print(make_greeting("Rina"))
    print(make_greeting("Karim", "Welcome", punctuation="?"))
---

## Why it matters

Look at real Python code and you will see calls like `sorted(names, key=len, reverse=True)` or
`print(*items, sep=", ")`. Libraries depend heavily on **default values** and **keyword arguments** to stay easy to
call, and frameworks such as Django pass data around with `**kwargs`. You also need to understand **scope** - which
variables a function can see and change - because scope bugs produce wrong results without any error message. And
one particular trap, the mutable default argument, is a classic interview question and a classic production bug.

## The simple explanation

**Positional vs keyword arguments.** `book("Dhaka", 2)` matches arguments to parameters by position.
`book(city="Dhaka", nights=2)` matches by name, so order no longer matters and the call documents itself.
Positional arguments must come before keyword arguments in a call.

**Default values.** `def book(city, nights=1):` makes `nights` optional. Parameters with defaults must come after
those without.

**`*args`** collects any extra positional arguments into a **tuple**. **`**kwargs`** collects extra keyword
arguments into a **dict**. The names `args` and `kwargs` are only a convention; the stars do the work.

**Unpacking at the call site** is the mirror image: `func(*my_list)` spreads a list into positional arguments, and
`func(**my_dict)` spreads a dict into keyword arguments.

**Keyword-only parameters.** Everything after a bare `*` (or after `*args`) must be passed by name:
`def export(data, *, overwrite=False)`. That stops callers writing the mysterious `export(data, True)`.

**Scope** is the region where a name is visible. Python looks names up in the **LEGB** order: **L**ocal (inside the
current function), **E**nclosing (outer functions), **G**lobal (module level), **B**uilt-in (`len`, `print`...).
Assigning to a name inside a function makes it local to that function, unless you declare `global name` - which you
should rarely do. Prefer passing values in and returning results out.

**Mutable default trap.** Default values are evaluated **once**, when `def` runs - not on every call. A default
list or dict is therefore shared between calls. The fix is the `None` sentinel:

```python norun
def add(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items
```

## Real-world analogy

Ordering coffee: "One coffee" works because the shop has defaults (medium size, normal milk). "One coffee,
size=large, milk=oat" uses keyword arguments - you name only what differs. `*args` is the shop accepting "and also
these extra pastries..." in any number; `**kwargs` is a form with "other requests: ______".

The mutable default trap is a shop with **one shared paper cup** as the default: if you don't bring your own cup,
you get *the* cup - the one the previous customer already half filled.

## Visual explanation

```text
 def report(title, *values, sep=", ", **options):
              |        |        |          |
              |        |        |          +-- extra keyword args -> dict
              |        |        +------------- keyword-only (after *values)
              |        +---------------------- extra positional args -> tuple
              +------------------------------- required positional

 report("Sales", 10, 20, 30, sep=" | ", color="red", bold=True)
   title  = "Sales"
   values = (10, 20, 30)
   sep    = " | "
   options = {"color": "red", "bold": True}
```

## Code example

```python
def report(title, *values, sep=", ", **options):
    text = sep.join(str(v) for v in values)
    if options.get("upper"):
        title = title.upper()
    return f"{title}: {text}"


print(report("Sales", 10, 20, 30))
print(report("Sales", 10, 20, sep=" | ", upper=True))

scores = [7, 8, 9]
settings = {"sep": "-", "upper": False}
print(report("Scores", *scores, **settings))


def make_counter():
    count = 0                 # enclosing scope for increment

    def increment():
        nonlocal count        # rebind the enclosing variable
        count += 1
        return count

    return increment


counter = make_counter()
counter()
counter()
print("counter:", counter())


def append_bad(item, items=[]):
    items.append(item)
    return items


def append_good(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items


append_bad(1)
print("bad:", append_bad(2))
append_good(1)
print("good:", append_good(2))
```

## Step-by-step walkthrough

1. `report("Sales", 10, 20, 30)` - `title` gets `"Sales"`, the remaining positional values go into the tuple
   `values`, `sep` keeps its default, and `options` is an empty dict. Output: `Sales: 10, 20, 30`.
2. The second call passes `sep` by name (it must - it comes after `*values`) and `upper=True` lands in `options`.
   Output: `SALES: 10 | 20`.
3. `report("Scores", *scores, **settings)` unpacks the list into positional arguments and the dict into keyword
   arguments. It is identical to `report("Scores", 7, 8, 9, sep="-", upper=False)` and prints `Scores: 7-8-9`.
4. `make_counter` returns an inner function. The inner function remembers the enclosing `count` (this is called a
   **closure**). `nonlocal` lets it rebind that variable; without it, `count += 1` would raise
   `UnboundLocalError`. After three calls it prints `counter: 3`.
5. `append_bad(1)` then `append_bad(2)` prints `bad: [1, 2]` - the same default list was reused.
6. `append_good` creates a fresh list on every call that omits `items`, so it prints `good: [2]`.

## Common mistakes

* **Mutable defaults** (`[]`, `{}`, `set()`) - use `None` and create the object inside.
* **Positional after keyword.** `book(city="Dhaka", 2)` is a `SyntaxError`.
* **Passing the same argument twice.** `power(2, base=3)` raises `TypeError: got multiple values for argument 'base'`.
* **`UnboundLocalError`.** Reading a global and then assigning to the same name in the function makes it local for
  the *whole* function, so the earlier read fails. Pass the value in as a parameter instead.
* **Overusing `global`.** Functions that change globals are hard to test and reason about. Return a new value.
* **Swallowing typos with `**kwargs`.** A function that accepts `**kwargs` and ignores unknown keys hides misspelled
  argument names. Only accept `**kwargs` when you really forward them.

## Mini assignment

Write `def format_price(amount, currency="BDT", *, decimals=2, symbol_first=False)` that returns strings such as
`1,250.00 BDT` or `$ 9.5` depending on the arguments. Call it at least four different ways, including once with a
dict unpacked via `**`. Then write `def log(*messages, level="INFO")` that prints all messages joined by spaces
after `[LEVEL]`. Finally, reproduce the mutable default bug on purpose, print the result of three calls, and fix it.

## Summary

* Keyword arguments make calls readable; defaults make parameters optional.
* `*args` gathers positional extras into a tuple, `**kwargs` gathers keyword extras into a dict; `*` and `**` also
  unpack at the call site.
* A bare `*` makes the following parameters keyword-only.
* Names are resolved Local -> Enclosing -> Global -> Built-in; assignment creates a local name.
* Never use a mutable object as a default value - use `None` and create it inside.
