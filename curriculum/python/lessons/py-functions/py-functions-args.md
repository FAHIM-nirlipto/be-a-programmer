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
  - type: output
    question: What does this print?
    code: |
      def describe(name, *tags, sep="/"):
          return name + ":" + sep.join(tags)

      parts = ["new", "sale"]
      print(describe("shirt", *parts, sep="+"))
    answer: "shirt:new+sale"
    explanation: "*parts spreads the list into two positional arguments, so the call is describe(\"shirt\", \"new\", \"sale\", sep=\"+\"). name takes \"shirt\", *tags collects (\"new\", \"sale\"), and sep is passed by keyword and replaces the default \"/\"."
  - type: choice
    question: "At module level there is `total = 0`. A function is defined as `def add(n): total += n` and then `add(5)` is called. What happens?"
    options:
      - "The global total becomes 5"
      - "UnboundLocalError - the assignment makes total local to add, and it is read before it has a value"
      - "NameError - functions cannot see global variables at all"
      - "Nothing happens and the function returns None"
    answer: 1
    explanation: "total += n is an assignment, so Python treats total as a local variable for the whole function. The += must first read that local, which has no value yet. Functions CAN read globals; the clean fix is to pass the value in and return the new one: total = add(total, 5)."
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

## Another worked example

The first example showed each feature on its own. Here they work together in a small invoice calculator: one
function with a default and a keyword-only option, a second one that accepts any number of order lines and
**forwards** each line to the first, and a third that shows what a local name does to a global of the same name.

```python
TAX = 0.05                                # global: the functions below may read it


def line_total(price, qty=1, *, discount=0.0):
    return price * qty * (1 - discount)


def invoice(customer, *lines, currency="BDT", **notes):
    subtotal = sum(line_total(*line) for line in lines)
    total = subtotal * (1 + TAX)
    text = f"{customer}: {total:.2f} {currency}"
    for key, value in notes.items():
        text += f" [{key}={value}]"
    return text


def with_vat(amount):
    TAX = 0.15                            # a NEW local name: hides the global in here only
    return round(amount * (1 + TAX), 2)


print(line_total(250))
print(line_total(250, 4, discount=0.1))
print(invoice("Rina", (100, 2), (50,)))
print(invoice("Karim", (80, 5), currency="USD", gift=True, door="B2"))

order = {"currency": "EUR", "note": "fragile"}
print(invoice("Mitu", (40, 3), **order))
print(with_vat(100), TAX)
```

What is new here:

* **A default and a keyword-only parameter in one signature.** `line_total(250)` uses `qty=1` and `discount=0.0`
  and prints `250.0`. In `line_total(250, 4, discount=0.1)` the discount must be named, so nobody can confuse it
  with the quantity; it prints `900.0`.
* **Forwarding with `*`.** Each order line is a tuple such as `(100, 2)` or `(50,)`. `line_total(*line)` spreads it
  into positional arguments, so a one-item line simply falls back on the default `qty`. Rina's invoice is
  (200 + 50) x 1.05 and prints `Rina: 262.50 BDT`.
* **`**notes` collects whatever is left.** In Karim's call `currency` has its own parameter, so only `gift` and
  `door` land in `notes`, in the order they were written: `Karim: 420.00 USD [gift=True] [door=B2]`.
* **`**order` is split the same way.** The key `currency` matches a real parameter, the unknown key `note` goes
  into `notes`: `Mitu: 126.00 EUR [note=fragile]`.
* **Reading a global versus assigning the same name.** `invoice` only *reads* `TAX`, so it finds the global one
  (the G in LEGB). `with_vat` *assigns* `TAX`, which creates a separate local variable for that call. The last line
  prints `115.0 0.05` - the global was never changed.

## Common mistakes

* **Mutable defaults** (`[]`, `{}`, `set()`) - use `None` and create the object inside.
* **Positional after keyword.** `book(city="Dhaka", 2)` is a `SyntaxError`.
* **Passing the same argument twice.** `power(2, base=3)` raises `TypeError: got multiple values for argument 'base'`.
* **`UnboundLocalError`.** Reading a global and then assigning to the same name in the function makes it local for
  the *whole* function, so the earlier read fails. Pass the value in as a parameter instead.
* **Overusing `global`.** Functions that change globals are hard to test and reason about. Return a new value.
* **Swallowing typos with `**kwargs`.** A function that accepts `**kwargs` and ignores unknown keys hides misspelled
  argument names. Only accept `**kwargs` when you really forward them.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **A default value.** Write `greet(name, greeting="Hi")` that returns a text such as `Hi, Ana`. Print
   `greet("Ana")` and `greet("Bo", greeting="Welcome")`. *Expected:* `Hi, Ana` and `Welcome, Bo`.
2. **Any number of arguments.** Write `average(*nums)` that returns the mean of its arguments, and `0` when it is
   called with no arguments at all (do not divide by zero). *Expected:* `average(4, 8, 9)` gives `7.0` and
   `average()` gives `0`.
3. **Everything together.** Write `build_url(host, *paths, secure=True, **params)`. It starts with `https://` (or
   `http://` when `secure=False`), adds `/` plus each path, and - only if there are params - a `?` followed by
   `key=value` pairs joined with `&`. *Expected:* `build_url("shop.test", "items", "42", page=2, sort="price")` gives
   `https://shop.test/items/42?page=2&sort=price`, and `build_url("shop.test", secure=False)` gives
   `http://shop.test`.

When a call fails with a `TypeError`, read the message slowly: it names the exact parameter that is missing, given
twice or unexpected - and that tells you which rule of this lesson you broke.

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
