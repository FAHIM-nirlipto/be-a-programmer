---
id: py-modules
title: Modules and Packages - Splitting Code Across Files
module: py-modules
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-comprehensions]
objectives:
  - Import standard-library modules in the different styles (import x, from x import y, as).
  - Split your own code into modules and packages and import between them.
  - Explain what if __name__ == "__main__" does and why scripts use it.
  - Diagnose ModuleNotFoundError, ImportError and circular imports.
challenges: [py-modules-ch-main-guard, py-modules-ch-inventory-restock, py-modules-ch-debug-import]
quiz:
  - type: choice
    question: You have a file text_utils.py next to main.py. Which line in main.py imports its slugify function?
    options:
      - "import text_utils.py"
      - "from text_utils import slugify"
      - "from text-utils import slugify"
      - "include text_utils"
    answer: 1
    explanation: The module name is the file name without .py. Hyphens are not allowed in module names you import.
  - type: choice
    question: What is the value of __name__ inside a module that was imported by another file?
    options: ["\"__main__\"", "The module's own name, for example \"text_utils\"", "None", "\"import\""]
    answer: 1
    explanation: __name__ is "__main__" only in the file you ran directly. In an imported module it is the module's name.
  - type: output
    question: What does this print?
    code: |
      import math as m
      from statistics import mean
      print(m.sqrt(49), mean([2, 4, 9]))
    answer: "7.0 5"
    explanation: sqrt always returns a float. mean of integers that divide evenly returns an int (15 / 3 = 5).
  - type: choice
    question: Which error do you get from `from math import squareroot`?
    options: ["ModuleNotFoundError", "ImportError: cannot import name 'squareroot'", "NameError", "SyntaxError"]
    answer: 1
    explanation: The module math exists, so it is not ModuleNotFoundError - but it has no name squareroot, so the import itself fails with ImportError.
  - type: output
    question: What does this print?
    code: |
      import math
      from math import floor as down
      print(down(7.9), math.ceil(7.1), down is math.floor)
    answer: "7 8 True"
    explanation: as gives the same function object a second name, so down and math.floor are identical.
  - type: choice
    question: A module prints "loading" at its top level. Two different files in your running program both import it. How many times is "loading" printed?
    options:
      - "Twice, once per importing file"
      - "Once, because the module is cached in sys.modules after the first import"
      - "Never, because imports are silent"
      - "Once per function you use from it"
    answer: 1
    explanation: The first import executes the file and stores the module object; every later import gets that same object.
exercise:
  prompt: >
    Use the standard library instead of hand-written code: print the square root of 2 rounded to 3 decimals and
    today's weekday name for the fixed date 2026-11-19, separated by a space: `1.414 Thursday`.
  language: python
  starter: |
    root = 2 ** 0.5
    print(root, "day?")
  expectedOutput: "1.414 Thursday"
  hint: "math.sqrt and round(x, 3) for the number; datetime.date(2026, 11, 19).strftime(\"%A\") for the weekday name."
  solution: |
    import math
    from datetime import date

    root = round(math.sqrt(2), 3)
    print(root, date(2026, 11, 19).strftime("%A"))
---

## Why it matters

A single 2,000-line file is painful: hard to navigate, impossible to reuse, and a source of merge conflicts when
several people work on it. Real projects split code into **modules** (files) and **packages** (folders of
modules), each with one clear responsibility. Python's huge **standard library** and the 500,000+ packages on PyPI
are also used through the same `import` mechanism. Understanding imports - and the errors they produce - is
essential the moment your project has more than one file.

## The simple explanation

A **module** is simply a `.py` file. Its name is the file name without `.py`. Anything defined at the top level of
that file - functions, classes, constants - can be imported by other files.

Import styles:

```python norun
import math                       # use as math.sqrt(2)
import datetime as dt             # alias: dt.date.today()
from pathlib import Path          # import one name: Path("notes.txt")
from statistics import mean, median
```

Prefer `import module` or `from module import name`. Avoid `from module import *` - it dumps unknown names into
your file and hides where things come from.

A **package** is a folder of modules, usually with an `__init__.py` file:

```text
shop/
    main.py
    shop/
        __init__.py
        pricing.py      -> from shop.pricing import add_vat
        inventory.py    -> from shop import inventory
```

**Where does Python look?** In order: the folder of the script you ran, then folders from the `PYTHONPATH`
environment variable, then the standard library and installed packages (`site-packages`). You can see the list in
`sys.path`.

**`__name__`**: every module has this variable. When you run a file directly, its `__name__` is `"__main__"`; when it
is imported, `__name__` is the module's name. So this guard means "only run this when the file is executed as a
script, not when it is imported":

```python norun
def main():
    ...

if __name__ == "__main__":
    main()
```

**A module runs only once.** The first `import` executes the file and caches the module object in `sys.modules`;
later imports reuse it.

## Real-world analogy

Think of a restaurant kitchen. Instead of one chef doing everything, there is a pastry station, a grill station and
a salad station (modules). The head chef (main.py) calls on them: "grill, give me two steaks". A package is a whole
department, such as "desserts", with several stations inside. The standard library is the restaurant's built-in
equipment, and PyPI packages are specialised machines you can buy. The `__main__` guard is a station's own
practice routine that runs only when the station is tested alone, not during dinner service.

## Visual explanation

```text
  project/
  |-- main.py              import pricing          ->  looks in project/ first
  |-- pricing.py           def add_vat(p): ...
  `-- utils/
      |-- __init__.py
      `-- text.py          from utils.text import slugify

  python main.py
      __name__ in main.py     == "__main__"
      __name__ in pricing.py  == "pricing"
```

## Code example

Standard-library modules work in any single file, so this example runs as is:

```python
import math
import random
from collections import Counter
from datetime import date, timedelta
from pathlib import Path
import json as js


def main() -> None:
    print("pi to 4 places:", round(math.pi, 4))
    print("ceil / floor:", math.ceil(4.2), math.floor(4.8))

    random.seed(42)                       # reproducible "random" numbers
    print("dice:", [random.randint(1, 6) for _ in range(5)])

    deadline = date(2026, 11, 19) + timedelta(days=10)
    print("deadline:", deadline.isoformat())

    print(Counter("mississippi").most_common(1))
    print("this file is called:", Path(__file__).name)
    print(js.dumps({"module": __name__}))


if __name__ == "__main__":
    main()
```

A two-file project looks like this (in the playground, use the multi-file challenges to try it):

```python norun
# pricing.py
VAT_RATE = 0.15

def add_vat(price: float) -> float:
    return round(price * (1 + VAT_RATE), 2)

if __name__ == "__main__":
    # quick self-test, runs only with: python pricing.py
    assert add_vat(100) == 115.0
    print("pricing OK")
```

```python norun
# main.py
from pricing import add_vat, VAT_RATE

print(f"VAT {VAT_RATE:.0%}:", add_vat(200))
```

## Step-by-step walkthrough

1. `import math` makes the module object `math` available; you call `math.ceil(...)` through it. The prefix tells
   readers exactly where the function lives.
2. `random.seed(42)` fixes the generator's starting point, so the "random" dice are the same on every run - useful
   for tests and examples.
3. `from datetime import date, timedelta` imports two names directly, so you can write `date(...)` without a prefix.
4. `import json as js` creates an alias. Common aliases (`import numpy as np`) are conventions - follow them, but
   do not invent obscure ones.
5. `__file__` is the path of the current module; `Path(__file__).name` gives just the file name.
6. Because the file is run directly, `__name__` is `"__main__"`, the guard is true, and `main()` runs.
7. In the two-file project, running `python main.py` imports `pricing`, which executes `pricing.py` once. Its guard
   is false there (`__name__ == "pricing"`), so the self-test does not run. Running `python pricing.py` directly
   runs the self-test instead.

## Another worked example

The first example used standard-library modules that already exist on disk. To see what an import really does, this
program **builds a module object by hand**, registers it in `sys.modules` and then imports it, all in one file. It
also shows what `import` caches.

```python
import sys
import types

source = """
print("running body of", __name__)
RATE = 0.15

def add_vat(price):
    return round(price * (1 + RATE), 2)
"""

module = types.ModuleType("pricing")
sys.modules["pricing"] = module        # register it before running its code
exec(source, module.__dict__)          # this is roughly what import does with a file

import pricing
from pricing import add_vat, RATE
import pricing as again

print(add_vat(200), again is pricing)

pricing.RATE = 0.05
print(add_vat(200), RATE)
print([name for name in dir(pricing) if not name.startswith("_")])
```

What is new here:

* **The body runs once.** `running body of pricing` is printed a single time although there are three `import`
  statements: each one finds `"pricing"` in `sys.modules` and reuses the object.
* **A module is an object with a namespace.** Its top-level names live in `module.__dict__`, which is why `dir` lists
  `['RATE', 'add_vat']`.
* **`as` only gives a second name** to the same object, so the next line is `230.0 True`.
* **`from m import name` copies a reference at import time.** Changing `pricing.RATE` changes what `add_vat` uses,
  because the function reads the module's global, but your local `RATE` still holds the old value. The line is
  `210.0 0.15`.
* This trick with `exec` is only for learning. In real code, write a `.py` file and import it.

## Common mistakes

* **`ModuleNotFoundError: No module named 'textutils'`** - the name does not match any file (typo, wrong folder, or
  running from a different directory), or a third-party package is not installed in *this* interpreter.
* **`ImportError: cannot import name 'x' from 'y'`** - the module was found but does not define that name (typo,
  renamed function), or a **circular import** is in progress.
* **Circular imports.** `a.py` imports `b`, and `b.py` imports `a` at the top. While `a` is half-loaded, `b` asks
  for a name that does not exist yet. Fix it by moving the shared code into a third module, or importing inside the
  function that needs it.
* **Shadowing the standard library.** A file called `random.py` or `json.py` in your project replaces the real
  module, giving errors like `AttributeError: module 'random' has no attribute 'randint'`.
* **Top-level code with side effects.** Code outside functions runs on import. Put script behaviour under the
  `__main__` guard.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Two styles.** Print the circumference of a circle of radius 5 rounded to 2 decimals, once with `import math`
   and once with `from math import pi`. *Expected:* `31.42` twice.
2. **Date arithmetic.** Using `from datetime import date`, print how many days are between 2026-01-01 and
   2026-03-01. *Expected:* `59`.
3. **Read the error.** Inside `try`, run `from math import cube`, catch `ImportError` and print the class name of the
   exception. Then do the same for `import nothing_here`. *Expected:* `ImportError` and then `ModuleNotFoundError`.

Never name your practice file after a module you import, such as `math.py` or `random.py`.

## Mini assignment

Create a folder `converter/` with `units.py` (functions `km_to_miles`, `kg_to_lb`, each with a `__main__` self-test)
and `main.py` that imports them and prints a small conversion table. Run both files directly and note which code
runs each time. Then break it on purpose: rename the import to a wrong module name, then a wrong function name, and
compare `ModuleNotFoundError` with `ImportError`. Finally, add `from main import something` to `units.py` and observe
the circular import error.

## Summary

* A module is a `.py` file; a package is a folder of modules (usually with `__init__.py`).
* Use `import m`, `from m import name` and `as` aliases; avoid `import *`.
* Python searches the script's folder first, then `PYTHONPATH`, then the standard library and site-packages.
* `if __name__ == "__main__":` runs code only when the file is executed directly.
* `ModuleNotFoundError` = module not found; `ImportError` = name not found or circular import.
