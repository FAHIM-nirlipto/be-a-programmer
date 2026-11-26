---
id: python-cheatsheet
title: Python Cheat Sheet
category: cheatsheet
tracks: [python, fundamentals]
languages: [python]
summary: One-page reference for Python 3.12+ basics - syntax, types, collections, strings, comprehensions, functions, modules, exceptions, files, JSON and CSV.
---

# Python Cheat Sheet (Python 3.12+)

## Running Python

```bash
python --version            # Windows (or: py --version)
python3 --version           # macOS / Linux
python                      # start the REPL (>>>), leave with exit()
python script.py            # run a script from the current folder
python -m venv .venv        # create a virtual environment
```

## Syntax basics

```python norun
# comment
"""docstring - first statement of a module, function or class"""
if total > 100:             # headers end with :
    print("big order")      # blocks are indented 4 spaces
name = input("Name: ")      # input() ALWAYS returns str
print("a", "b", sep="-", end="!\n")
```

Naming: `snake_case` variables/functions, `PascalCase` classes, `UPPER_CASE` constants.

## Types and conversion

| Type | Example | Convert |
|---|---|---|
| `int` | `42`, `1_000_000` (no size limit) | `int("42")` |
| `float` | `3.14`, `1e-3` | `float("2.5")` |
| `str` | `"hi"`, `'hi'`, `"""multi"""` | `str(99)` |
| `bool` | `True`, `False` | `bool(x)` |
| `None` | `None` | check with `x is None` |

Falsy values: `0`, `0.0`, `""`, `[]`, `()`, `{}`, `set()`, `None`, `False`. Everything else is truthy.

## Operators

```python norun
7 / 2    # 3.5   true division (always float)
7 // 2   # 3     floor division  (-7 // 2 == -4)
7 % 2    # 1     remainder
2 ** 10  # 1024  power
divmod(7, 2)          # (3, 1)
0 <= x < 10           # chained comparison
a and b, a or b, not a  # short-circuit; `name or "Guest"` gives a default
x in items            # membership
x is None             # identity - only for None/True/False
count += 1            # no ++ in Python
```

## Conditions

```python norun
if score >= 80:
    grade = "A"
elif score >= 60:
    grade = "B"
else:
    grade = "C"

label = "even" if n % 2 == 0 else "odd"

match command.split():            # Python 3.10+
    case ["add", item]:
        ...
    case ["quit"] | ["exit"]:
        ...
    case [first, *rest] if first.isdigit():
        ...
    case _:
        ...
```

## Loops

```python norun
for i in range(1, 11, 2): ...          # 1 3 5 7 9 (stop excluded)
for i, item in enumerate(items, start=1): ...
for name, mark in zip(names, marks): ...  # stops at the shortest
while balance > 0: ...
break / continue
for x in data:
    if bad(x):
        break
else:
    print("no break happened")
```

## Lists

```python norun
nums = [3, 1, 2]
nums[0], nums[-1], nums[1:3], nums[::-1]
nums.append(4); nums.extend([5, 6]); nums.insert(0, 9)
nums.pop(); nums.pop(0); nums.remove(3)
nums.sort(reverse=True)              # in place, returns None
sorted(words, key=str.lower)         # new list
len(nums), sum(nums), min(nums), max(nums)
copy = nums.copy()                   # b = a does NOT copy
```

## Tuples

```python norun
point = (3, 4); single = (5,)        # the comma makes the tuple
x, y = point
first, *rest = [1, 2, 3]             # rest == [2, 3]
a, b = b, a                          # swap
from typing import NamedTuple
class City(NamedTuple):
    name: str
    population: int
```

## Sets

```python norun
s = {1, 2, 3}; empty = set()         # {} is an empty DICT
s.add(4); s.discard(9); s.remove(1)  # remove raises KeyError if missing
a | b, a & b, a - b, a ^ b, a <= b   # union, intersection, difference, sym. diff, subset
x in s                               # O(1) average lookup
```

## Dictionaries

```python norun
d = {"tea": 50, "milk": 80}
d["tea"]                  # KeyError if missing
d.get("salt", 0)          # default instead of error
d["sugar"] = 30           # add / replace
d.pop("milk", None); del d["tea"]
"tea" in d                # checks KEYS
for key, value in d.items(): ...
merged = defaults | overrides        # 3.9+, right side wins
d.setdefault(key, []).append(item)   # grouping

from collections import Counter, defaultdict
Counter(words).most_common(3)
groups = defaultdict(list); groups[k].append(v)
sorted(d.items(), key=lambda kv: (-kv[1], kv[0]))  # by value desc, then key
```

## Strings

```python norun
s.strip(), s.lower(), s.upper(), s.title(), s.casefold()
s.split(","), ", ".join(parts), s.splitlines()
s.replace("a", "b"), s.find("x") (-1 if absent), s.count("x")
s.startswith(("http", "https")), s.endswith(".csv")
s.isdigit(), s.isalpha(), s.isalnum()
s.removeprefix("pre_"), s.removesuffix(".txt")
s[::-1]                                    # reversed
f"{name:<10}|{qty:>4}|{price:>8.2f}"       # align + decimals
f"{1234567:,}", f"{0.256:.1%}", f"{7:03d}", f"{x=}"
r"C:\new\folder"                           # raw string
```

## Comprehensions

```python norun
[x * x for x in nums if x > 0]             # filter
["pass" if m >= 40 else "fail" for m in marks]  # transform
{name: len(name) for name in names}        # dict
{e.lower() for e in emails}                # set
sum(x * x for x in nums)                   # generator - lazy
[v for row in matrix for v in row]         # flatten (outer loop first)
```

## Functions

```python norun
def greet(name: str, greeting: str = "Hello", *, punct: str = "!") -> str:
    """Return a greeting."""
    return f"{greeting}, {name}{punct}"

def log(*args, **kwargs): ...              # args: tuple, kwargs: dict
func(*my_list, **my_dict)                  # unpack at the call site

def add(item, items=None):                 # NEVER items=[]
    if items is None:
        items = []
    items.append(item)
    return items
```

Scope lookup order: **L**ocal -> **E**nclosing -> **G**lobal -> **B**uilt-in. Assignment makes a name local
(`nonlocal` / `global` change that - use sparingly).

## Modules

```python norun
import math
from pathlib import Path
import datetime as dt

if __name__ == "__main__":                 # runs only when executed directly
    main()
```

* `ModuleNotFoundError` - the module name does not match a file/package or is not installed.
* `ImportError: cannot import name` - module found, name missing (or circular import).
* Never name your files `random.py`, `json.py`, `csv.py`... they shadow the standard library.

## Exceptions

```python norun
try:
    value = int(text)
except ValueError as e:
    print("bad number:", e)
except (KeyError, IndexError):
    ...
else:
    print("no error")
finally:
    print("always runs")

raise ValueError("amount must be positive")
class InsufficientFunds(Exception): ...
raise ConfigError("bad config") from err   # keep the original cause
```

Read tracebacks **bottom-up**: last line = type + message, the line above = where.

## Files and pathlib

```python norun
from pathlib import Path
p = Path("data") / "notes.txt"
p.parent.mkdir(parents=True, exist_ok=True)
p.write_text("hello\n", encoding="utf-8")
text = p.read_text(encoding="utf-8")
with open(p, "a", encoding="utf-8") as f:  # r read, w ERASE+write, a append, x create-only
    f.write("more\n")
with open(p, encoding="utf-8") as f:
    for line in f:                         # line by line, keeps "\n"
        print(line.rstrip("\n"))
p.exists(), p.name, p.stem, p.suffix, sorted(Path(".").glob("*.csv"))
```

## JSON and CSV

```python norun
import json, csv
json.dumps(obj, indent=2, sort_keys=True)  # -> str      json.loads(text) -> obj
json.dump(obj, f); json.load(f)            # files
# True/False -> true/false, None -> null, tuple -> list, keys -> str

with open("sales.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):          # every value is a str!
        qty = int(row["qty"])

with open("out.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=["name", "qty"])
    w.writeheader()
    w.writerow({"name": "tea", "qty": 3})
```

## Most common beginner errors

| Error | Usual cause |
|---|---|
| `SyntaxError: expected ':'` | missing colon after `if`/`for`/`def` |
| `IndentationError` | mixed or inconsistent indentation |
| `NameError` | typo, wrong case, or used before assignment |
| `TypeError: can only concatenate str` | `"Age: " + 21` - use an f-string |
| `ValueError: invalid literal for int()` | converting non-numeric text |
| `IndexError: list index out of range` | empty list or off-by-one |
| `KeyError` | missing dict key - use `get()` |
| `AttributeError: 'NoneType' ...` | using the result of a function that returned `None` (e.g. `list.sort()`) |
| `UnboundLocalError` | assigning to a global name inside a function |
