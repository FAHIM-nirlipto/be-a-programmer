---
id: py-code-quality
title: Code Quality - ruff, black and mypy
module: py-code-quality
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [py-type-hints, py-git, py-packaging]
objectives:
  - Explain what linters, formatters and type checkers do and why teams automate them.
  - Run ruff check, ruff format (or black) and mypy, and read their output.
  - Configure the tools in pyproject.toml and choose sensible rule sets.
  - Enforce the checks automatically with pre-commit hooks and CI.
challenges: [py-code-quality-ch-ruff-findings]
quiz:
  - type: choice
    question: What is the main difference between a formatter (black, ruff format) and a linter (ruff check)?
    options:
      - "There is none"
      - "A formatter only changes layout (spaces, line breaks, quotes); a linter finds likely bugs and bad practices"
      - "A linter runs your tests"
      - "A formatter checks types"
    answer: 1
    explanation: Formatters rewrite style deterministically. Linters report problems like unused imports, undefined names or mutable defaults.
  - type: output
    question: Ruff rule B006 warns about this code. What does it print?
    code: |
      def add(item, bucket=[]):
          bucket.append(item)
          return bucket

      add(1)
      print(add(2))
    answer: "[1, 2]"
    explanation: The default list is created once at definition time and shared between calls - the reason B006 exists.
  - type: choice
    question: What does `ruff check --fix` do?
    options:
      - "Deletes files with errors"
      - "Reports problems and automatically applies the fixes that are safe"
      - "Formats the code like black"
      - "Uploads the code for review"
    answer: 1
    explanation: Many rules (unused imports, import sorting, simple upgrades) have safe automatic fixes.
  - type: choice
    question: "mypy reports: Item \"None\" of \"str | None\" has no attribute \"upper\". What is the best fix?"
    options:
      - "Add # type: ignore to the line"
      - "Handle the None case (if value is None: ...) before calling .upper()"
      - "Delete the type hints"
      - "Turn mypy off"
    answer: 1
    explanation: The checker found a real bug path. Narrow the type with a check; ignore comments hide the problem.
  - type: choice
    question: Why run these tools in pre-commit hooks and CI rather than only on your machine?
    options:
      - "It is required by Python"
      - "Everyone gets the same checks automatically, so style debates and simple bugs never reach code review"
      - "It makes the code run faster"
      - "CI cannot run tests otherwise"
    answer: 1
    explanation: Automation makes quality consistent and frees reviewers to focus on design and logic.
  - type: output
    question: This script looks for imported names that are never used, like rule F401. What does it print?
    code: |
      import ast

      tree = ast.parse("import os\nimport sys\nprint(sys.path)")
      imported = {alias.name for node in ast.walk(tree) if isinstance(node, ast.Import) for alias in node.names}
      used = {node.id for node in ast.walk(tree) if isinstance(node, ast.Name)}
      print(sorted(imported - used))
    answer: "['os']"
    explanation: sys is used in sys.path, os is never read. The code is parsed but not run, which is what "static" analysis means.
  - type: choice
    question: You switch on a strict rule set in a large old project and get 3000 warnings. What is the most sensible plan?
    options:
      - "Add # noqa to all 3000 lines"
      - "Start with a small rule set for real bugs (such as F and B), fix those, then add more rules step by step"
      - "Remove the linter from the project"
      - "Fix everything in one giant commit before anyone else may merge"
    answer: 1
    explanation: A small set that everyone keeps clean is useful from the first day. A wall of ignored warnings teaches the team to ignore the tool.
exercise:
  prompt: >
    This code passes a quick glance but ruff would flag three problems: a mutable default argument (B006), a
    comparison to None with == (E711) and an unused import (F401). Fix them so the program prints the expected
    output.
  language: python
  starter: |
    import os


    def add_tag(tag, tags=[]):
        if tag == None:
            return tags
        tags.append(tag)
        return tags


    print(add_tag("python"))
    print(add_tag("sql"))
    print(add_tag(None))
  expectedOutput: |
    ['python']
    ['sql']
    []
  hint: Use tags=None as the default and create a new list inside the function when it is None. Compare with `is None`. Remove the import.
  solution: |
    def add_tag(tag, tags=None):
        if tags is None:
            tags = []
        if tag is None:
            return tags
        tags.append(tag)
        return tags


    print(add_tag("python"))
    print(add_tag("sql"))
    print(add_tag(None))
---

## Why it matters

Code is read far more often than it is written. In a team, inconsistent style turns every code review into a debate
about quotes and line breaks, and simple mistakes - an unused import, a variable that is never defined on one branch,
a mutable default argument - slip through because humans are bad at spotting them.

Professional Python teams hand these jobs to tools:

* a **formatter** makes all code look the same (no more style arguments),
* a **linter** catches bugs and bad practices statically,
* a **type checker** verifies your type hints.

Hiring managers notice: a portfolio repository with a configured linter, formatter, type checker and CI badge
signals someone ready to work in a team.

## The simple explanation

| Tool | Job | Command |
|---|---|---|
| **ruff** | very fast linter (replaces flake8, isort, pyupgrade and many plugins) **and** formatter | `ruff check .` / `ruff format .` |
| **black** | the original "uncompromising" formatter; ruff format produces almost identical output | `black .` |
| **mypy** | static type checker (pyright is an alternative) | `mypy src` |
| **pre-commit** | runs the tools automatically before each `git commit` | `pre-commit install` |

All tools read their settings from `pyproject.toml`, so the configuration lives with the code.

Ruff rules have codes: `F` (pyflakes - real errors such as undefined names), `E`/`W` (pycodestyle), `I` (import
sorting), `B` (bugbear - likely bugs), `UP` (pyupgrade - modern syntax), `SIM` (simplifications), and many more.

## Real-world analogy

A newspaper. The **formatter** is the layout department: every article gets the same font, column width and
heading style, no matter who wrote it. The **linter** is the copy editor who catches typos, repeated words and
factual slips. The **type checker** is the fact-checker who verifies that every quoted number matches its source.
Reporters still write the stories - but nobody wastes time arguing about fonts, and fewer errors reach readers.

## Code example

Messy but "working" code (`report.py`):

```python
import os, sys
import json
from typing import Optional

def total(items, discount = 0, seen = []):
    for i in items:
        seen.append(i)
    if discount == None:
        discount = 0
    l = [i["price"] for i in items]
    return sum(l)*(1-discount)

def find(items, name) -> Optional[dict]:
    for i in items:
        if i["name"] == name: return i

print(total([{"name": "pen", "price": 10}], 0.1))
```

What the tools say (abridged):

```text
$ ruff check report.py --select F,E,B,UP,I,E741
report.py:1:1:   E401  Multiple imports on one line
report.py:1:1:   I001  Import block is un-sorted or un-formatted
report.py:1:8:   F401  `os` imported but unused
report.py:1:12:  F401  `sys` imported but unused
report.py:2:8:   F401  `json` imported but unused
report.py:5:39:  B006  Do not use mutable data structures for parameter defaults
report.py:8:20:  E711  Comparison to `None` should be `cond is None`
report.py:10:5:  E741  Ambiguous variable name: `l`
report.py:13:26: UP045 Use `X | None` for type annotations
report.py:15:29: E701  Multiple statements on one line (colon)
Found 10 errors. [*] 6 fixable with the `--fix` option.

$ mypy report.py --strict
report.py:5: error: Function is missing a type annotation
report.py:13: error: Missing return statement
```

After `ruff check --fix`, `ruff format` and fixing the rest by hand:

```python
from typing import Any


def total(items: list[dict[str, Any]], discount: float = 0.0) -> float:
    prices: list[float] = [item["price"] for item in items]
    return sum(prices) * (1 - discount)


def find(items: list[dict[str, Any]], name: str) -> dict[str, Any] | None:
    for item in items:
        if item["name"] == name:
            return item
    return None


print(total([{"name": "pen", "price": 10}], 0.1))
print(find([{"name": "pen", "price": 10}], "ink"))
```

Configuration in `pyproject.toml` and the pre-commit setup:

```toml
[tool.ruff]
line-length = 100
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "W", "I", "B", "UP", "SIM"]

[tool.mypy]
python_version = "3.12"
strict = true
```

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.13.0
    hooks:
      - id: ruff-check
        args: [--fix]
      - id: ruff-format
  - repo: https://github.com/pre-commit/mirrors-mypy
    rev: v1.18.2
    hooks:
      - id: mypy
```

```bash norun
python -m pip install ruff mypy pre-commit
ruff check .            # lint
ruff check . --fix      # lint and auto-fix safe issues
ruff format .           # format (or: black .)
mypy src                # type-check
pre-commit install      # run the hooks on every git commit
pre-commit run --all-files
```

## Step-by-step walkthrough

1. `F401` unused imports, `I001` import order and `E401` (two imports on one line) are pure noise; `--fix` removes and
   sorts them. `E701` (an `if` and its body on one line) disappears when you run the formatter.
2. `B006` is a **real bug**: `seen=[]` is shared between calls, so the list grows forever. Bugbear rules are the most
   valuable for beginners.
3. `E711`: `== None` can be fooled by objects that override `__eq__`; `is None` is always correct.
4. `E741`: `l` looks like `1` and `I` in many fonts. Name things for what they hold: `prices`.
5. `UP045`: on Python 3.10+ write `dict | None` instead of `Optional[dict]`.
6. mypy's "Missing return statement" points out that `find` falls off the end and returns `None` implicitly. The fixed
   version returns `None` explicitly, matching its annotation.
7. The `[tool.ruff]` and `[tool.mypy]` tables keep settings in version control. Start with a modest rule set and add
   more over time; turning everything on at once in an old codebase produces thousands of warnings nobody reads.
8. pre-commit runs the same versions of the tools for everyone. Run the same commands in CI (for example a GitHub
   Actions job) so nothing unchecked is merged.

## Another worked example

A linter is not magic: it reads your code as a tree and looks for suspicious shapes, **without running it**. Python
exposes that tree through the standard `ast` module, so you can build a two-rule linter yourself and see what ruff
does on a much larger scale.

```python
import ast

SOURCE = '''
def add_tag(tag, tags=[]):
    if tag == None:
        return tags
    tags.append(tag)
    return tags
'''


def lint(source):
    findings = []
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.FunctionDef):
            for default in node.args.defaults:
                if isinstance(default, (ast.List, ast.Dict, ast.Set)):
                    findings.append((default.lineno, "B006 mutable default argument"))
        if isinstance(node, ast.Compare):
            for op, right in zip(node.ops, node.comparators):
                is_none = isinstance(right, ast.Constant) and right.value is None
                if isinstance(op, ast.Eq) and is_none:
                    findings.append((node.lineno, "E711 use 'is None'"))
    return sorted(findings)


for line, message in lint(SOURCE):
    print(f"line {line}: {message}")
print("findings:", len(lint(SOURCE)))
```

What is new here:

* `ast.parse` turns source text into a tree of nodes; `ast.walk` visits every one of them. `SOURCE` is never
  executed, so a linter can check code that would crash or delete files.
* Each rule is just a pattern: "a function whose default is a list, dict or set display" and "an `==` whose right
  side is `None`".
* Rules work on structure, not text, so a `== None` inside a comment or a string would not be reported.
* The output is `line 2: B006 mutable default argument`, `line 3: E711 use 'is None'` and `findings: 2`. (Line 1 of
  `SOURCE` is the empty line after the opening quotes.)

## Common mistakes

* **Fighting the formatter** - hand-aligning code that the next format run undoes. Accept the formatter's style.
* **Silencing instead of fixing**: sprinkling `# noqa` and `# type: ignore` everywhere. Use them rarely, with the
  specific code (`# noqa: E501`) and a reason.
* **Different tool versions** locally and in CI, giving "passes for me" results. Pin versions in pre-commit and dev
  dependencies.
* **Running black and ruff format together** with different line lengths - they fight. Pick one formatter.
* **Treating a clean lint as proof of correctness.** Tools catch classes of mistakes; tests prove behaviour.

## Try it yourself

Three short drills. Do the first in the Playground; the other two need ruff and mypy installed in a venv.

1. **Add a rule.** Extend `lint` to report a bare `except:` (an `ast.ExceptHandler` whose `type` is `None`) and test
   it on a short `try` block. *Expected:* one extra finding on the line of the `except:`.
2. **Let ruff fix.** Save a file containing only `import os` and run `ruff check file.py`, then again with `--fix`.
   *Expected:* first an `F401` finding, then `Found 1 error (1 fixed, 0 remaining).`
3. **Catch a type error.** Write `def double(n: int) -> int: return n * 2` followed by `double("a")` and run `mypy`.
   *Expected:* an error about argument 1 having type `str` where `int` is expected - although Python itself would
   run the line without complaint.

When a tool complains, read the rule code and look up why the rule exists before you change the code.

## Mini assignment

Take your largest exercise from this track. Add the `[tool.ruff]` and `[tool.mypy]` sections above to a
`pyproject.toml`, install the tools in a venv and run them. Record how many issues each tool finds, fix them
(auto-fix first, then by hand), and set up pre-commit. Make a commit that deliberately adds an unused import and watch
the hook stop or fix it. Finally add the three commands to a CI workflow file.

## Summary

* Formatters (ruff format / black) end style debates; linters (ruff check) catch likely bugs; type checkers (mypy)
  verify hints.
* Configure everything in `pyproject.toml`; start with rules like `E, F, W, I, B, UP`.
* Fix rather than silence; `--fix` handles the boring part.
* Automate with pre-commit and CI so every change is checked the same way.
* Next: proven solutions to recurring design problems - **design patterns** the Pythonic way.
