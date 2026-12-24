---
id: py-pip
title: pip and Dependency Management
module: py-pip
order: 1
difficulty: intermediate
minutes: 30
language: python
prerequisites: [py-venv]
objectives:
  - Install, upgrade, inspect and uninstall packages with python -m pip.
  - Read and write version specifiers such as ==, >=, ~= and ranges.
  - Keep a requirements.txt (direct dependencies) and understand pinned lock files.
  - Avoid common dependency problems - wrong interpreter, unpinned production installs, conflicting versions.
challenges: [py-pip-ch-parse-requirements]
quiz:
  - type: choice
    question: What does the specifier `requests~=2.32.0` allow?
    options:
      - "Exactly 2.32.0"
      - ">= 2.32.0 and < 2.33.0 (compatible patch releases)"
      - "Any version 2.x"
      - "Any version at all"
    answer: 1
    explanation: "~= is the compatible release operator: ~=2.32.0 means >=2.32.0, ==2.32.*."
  - type: choice
    question: Why is `python -m pip install x` recommended over `pip install x`?
    options:
      - "It is faster"
      - "It guarantees the package is installed for exactly the python interpreter you name"
      - "pip alone cannot install packages"
      - "It skips dependency resolution"
    answer: 1
    explanation: A bare pip on PATH may belong to another Python installation than the one you run.
  - type: output
    question: What does this print?
    code: |
      line = "Django>=5.2,<6.0  # web framework"
      print(line.split("#")[0].strip())
    answer: "Django>=5.2,<6.0"
    explanation: Everything after # is a comment in requirements files; strip removes the trailing spaces.
  - type: choice
    question: What does `pip freeze` output?
    options:
      - "Only the packages you installed by name"
      - "Every installed package in the environment, including indirect dependencies, pinned with =="
      - "Packages available on PyPI"
      - "Outdated packages only"
    answer: 1
    explanation: freeze lists everything installed (direct and transitive) with exact versions - useful as a lock file, noisy as a hand-edited list.
  - type: choice
    question: A library you publish should declare its dependencies how?
    options:
      - "Pinned exactly (==) so users get the same versions"
      - "With compatible ranges (e.g. >=2.31,<3) so it can coexist with other libraries"
      - "Without any versions"
      - "Only in a README"
    answer: 1
    explanation: Applications pin exact versions for reproducible deploys; libraries use ranges to avoid conflicts in their users' projects.
  - type: output
    question: What does this print?
    code: |
      print("2.9" > "2.31")
      print((2, 9) > (2, 31))
    answer: |-
      True
      False
    explanation: Strings are compared character by character, so "9" beats "3". Tuples of integers compare number by number, which is how versions must be compared.
  - type: choice
    question: After `pip uninstall requests`, what happens to packages such as urllib3 that were installed only because requests needed them?
    options:
      - "pip removes them together with requests"
      - "They stay installed until you remove them or recreate the environment"
      - "They are downgraded automatically"
      - "pip refuses to uninstall requests while they exist"
    answer: 1
    explanation: pip removes only the package you name. Recreating the venv from your requirements file is the cleanest way to drop leftovers.
exercise:
  prompt: >
    `pip freeze` output is in the string `frozen`. Print each package as `name -> version` sorted
    case-insensitively by name, skipping editable installs (lines starting with `-e`) and blank lines, then print
    `3 packages`.
  language: python
  starter: |
    frozen = """
    requests==2.32.3
    -e git+https://example.com/repo.git#egg=mytool
    certifi==2025.8.3
    Click==8.1.8
    """

    for line in frozen.splitlines():
        print(line)
  expectedOutput: |
    certifi -> 2025.8.3
    Click -> 8.1.8
    requests -> 2.32.3
    3 packages
  hint: "Collect (name, version) tuples from lines containing ==, then sort with key=lambda p: p[0].lower()."
  solution: |
    frozen = """
    requests==2.32.3
    -e git+https://example.com/repo.git#egg=mytool
    certifi==2025.8.3
    Click==8.1.8
    """

    packages = []
    for line in frozen.splitlines():
        line = line.strip()
        if not line or line.startswith("-e"):
            continue
        name, version = line.split("==")
        packages.append((name, version))

    for name, version in sorted(packages, key=lambda p: p[0].lower()):
        print(f"{name} -> {version}")
    print(f"{len(packages)} packages")
---

## Why it matters

Almost no real Python project uses only the standard library. A web API needs a framework, a data job needs
`pandas`, a CLI might use `click` or `rich`. These come from **PyPI** (the Python Package Index), and **pip** is the
tool that installs them.

Installing a package is easy. Managing them is the professional part: knowing exactly which versions your project
needs, making sure a teammate and the production server install the **same** versions, upgrading safely, and
reading the errors pip prints when two packages want incompatible versions of a third.

## The simple explanation

* **pip** downloads packages from PyPI and installs them into the active environment's site-packages.
* A package can depend on other packages; pip installs those too (**transitive dependencies**) and tries to find
  versions that satisfy everybody (**dependency resolution**).
* A **version specifier** says which versions are acceptable: `==2.32.3` (exactly), `>=2.31` (at least),
  `<3` (below), `!=2.30.0` (not that one), `~=2.32.0` (compatible: 2.32.x). Combine them with commas.
* **requirements.txt** is a plain text list of packages and specifiers, one per line, `#` for comments.
  `pip install -r requirements.txt` installs everything in it.
* Versions usually follow **semantic versioning**: `MAJOR.MINOR.PATCH`. A major bump may break your code; patch
  bumps should only fix bugs.

## Real-world analogy

A recipe card lists ingredients: "flour, at least 500 g", "butter, salted, brand X". pip is the shopper who reads
the card and buys everything - including the hidden ingredients of the store-bought pastry (transitive
dependencies). If the card just says "chocolate", two shoppers come back with different chocolate and the cake
tastes different. Pinning versions is writing "Brand Y dark chocolate 70%, 200 g" so every cook gets the same cake.

## Visual explanation

```text
 requirements.txt (what YOU need)        pip freeze (what is ACTUALLY installed)
 ------------------------------          -------------------------------------
 requests>=2.31,<3                       certifi==2025.8.3          <- pulled in by requests
 rich~=14.0                              charset-normalizer==3.4.3  <- pulled in by requests
                                         idna==3.10                 <- pulled in by requests
                                         markdown-it-py==4.0.0      <- pulled in by rich
                                         requests==2.32.5
                                         rich==14.1.0
                                         urllib3==2.5.0             <- pulled in by requests
```

## Code example

Everyday pip commands (run inside an activated venv):

```bash norun
python -m pip install requests                 # latest version
python -m pip install "requests==2.32.3"       # exact version (quote it: < and > are shell operators)
python -m pip install "django>=5.2,<6"         # a range
python -m pip install --upgrade requests       # upgrade
python -m pip uninstall requests               # remove (dependencies stay installed)
python -m pip list                             # installed packages
python -m pip list --outdated                  # what could be upgraded
python -m pip show requests                    # version, location, Requires / Required-by
python -m pip check                            # verify there are no broken requirements
python -m pip freeze > requirements-lock.txt   # exact snapshot of everything
python -m pip install -r requirements.txt      # install from a file
```

A typical small application keeps two files:

```text
# requirements.txt - direct dependencies, edited by humans
requests>=2.31,<3
rich~=14.0
python-dotenv==1.1.1     # pinned because 1.2 changed behaviour we rely on

# requirements-dev.txt - tools only developers and CI need
-r requirements.txt
pytest>=8
ruff
```

Python can inspect installed packages too - this runs anywhere:

```python
from importlib.metadata import version, PackageNotFoundError

for name in ["pip", "surely-not-installed-xyz"]:
    try:
        print(name, version(name))
    except PackageNotFoundError:
        print(name, "is not installed")
```

## Step-by-step walkthrough

1. `python -m pip install requests` resolves the newest version compatible with your Python, downloads a **wheel**
   (a pre-built `.whl` archive) and unpacks it into site-packages, then does the same for every dependency.
2. Quoting specifiers matters in shells: unquoted `pip install django>=5.2` makes the shell redirect output to a
   file named `=5.2`.
3. `pip show requests` lists `Requires:` (what it needs) and `Required-by:` (who needs it). Use it before
   uninstalling something.
4. `pip uninstall` does not remove dependencies that were pulled in automatically. Recreating the venv is the
   cleanest reset.
5. In `requirements.txt`, `-r other.txt` includes another file, so dev requirements can build on runtime ones.
6. `pip freeze` captures the *whole* environment with `==`. Treat that output as a **lock file** for deployments
   (reproducible), and the hand-written file as the list of what you actually chose.
7. `importlib.metadata.version()` reads installed package metadata at runtime - handy for `--version` flags.

Modern projects often declare dependencies in `pyproject.toml` instead (see the Packaging lesson), and tools like
**uv**, **pip-tools** (`pip-compile`) and **Poetry** generate lock files automatically. They all build on the same
ideas: direct dependencies with ranges, a lock file with exact pins.

## Another worked example

Before a release you want to check that the versions in a server's environment still satisfy the ranges your project
declares. This script does a simplified version of that check with plain Python (real tools use the `packaging`
library, which also understands pre-releases and `~=`).

```python
def as_tuple(text):
    return tuple(int(part) for part in text.split("."))


rules = {
    "requests": ("2.31", "3"),
    "rich": ("14.0", "15"),
    "urllib3": ("2.5", "3"),
}
installed = {"requests": "2.32.5", "rich": "13.9.4"}

problems = 0
for name, (minimum, below) in rules.items():
    found = installed.get(name)
    if found is None:
        status = "MISSING"
    elif as_tuple(minimum) <= as_tuple(found) < as_tuple(below):
        status = "ok"
    else:
        status = f"needs >={minimum},<{below}"
    if status != "ok":
        problems += 1
    print(f"{name:10} {found or '-':8} {status}")
print("problems:", problems)
```

What is new here:

* `as_tuple` turns `"2.32.5"` into `(2, 32, 5)`, so versions are compared as numbers. Comparing the raw strings would
  wrongly put `"2.9"` above `"2.31"`.
* A range is just two comparisons chained together: at least the minimum and strictly below the upper bound.
* `installed.get(name)` returns `None` for a package that is not there, which is a different problem from a wrong
  version.
* The output is three rows - `requests 2.32.5 ok`, `rich 13.9.4 needs >=14.0,<15` and `urllib3 - MISSING` (padded
  into columns) - followed by `problems: 2`.

## Common mistakes

* **`pip install` into the wrong interpreter.** Use `python -m pip` with the same `python` you run.
* **No versions at all in production.** `requests` today and `requests` in a year are different code. Pin or lock
  what you deploy.
* **Hand-editing a 60-line `pip freeze` output.** You lose track of what you chose versus what came along. Keep
  direct dependencies separately.
* **Ignoring resolver errors.** "ResolutionImpossible" or "x requires y<2 but you have y 2.1" means two packages
  disagree. Read which versions each one needs and pick compatible versions; do not use `--no-deps` to hide it.
* **Typosquatting.** `pip install reqeusts` could install a malicious look-alike package. Double-check names and
  prefer copying them from official docs.
* **Installing with `--user` or `sudo` instead of using a venv.**

## Try it yourself

Three short drills. Do the first one in a throwaway venv and the other two in the Playground.

1. **Who asked for it?** In a new venv run `python -m pip install requests` and then `python -m pip show urllib3`.
   *Expected:* the `Required-by:` line names `requests`.
2. **Sort versions correctly.** Sort `["1.10.0", "1.2.0", "1.9.3"]` from oldest to newest with `sorted` and a `key`
   function that builds a tuple of integers. *Expected:* `['1.2.0', '1.9.3', '1.10.0']`.
3. **Split requirement lines.** For `["requests==2.32.3", "rich>=14.0", "ruff"]` print the package name and the
   specifier of each line, using `-` when there is none. *Expected:* `requests ==2.32.3`, `rich >=14.0`, `ruff -`.

Predict the result before you run each drill - a wrong prediction shows you exactly which rule to reread.

## Mini assignment

In a fresh venv install `requests` and `rich`. Run `pip list`, `pip freeze` and `pip show requests` and write down
which packages you did not ask for and who requires them. Create a `requirements.txt` with only your two direct
dependencies using sensible ranges, plus a `requirements-dev.txt` that includes it and adds `pytest`. Delete the
venv, recreate it from `requirements-dev.txt` and run `pip check`.

## Summary

* Use `python -m pip` inside a venv; `install`, `uninstall`, `list`, `show`, `freeze` and `check` cover daily work.
* Specifiers: `==` exact, `>=`/`<` ranges, `~=` compatible release, combined with commas.
* Keep direct dependencies (ranges) separate from a lock file (exact pins of everything).
* Applications pin for reproducible deploys; libraries declare ranges.
* Next: **type hints**, which make large codebases - and the libraries you install - easier to use correctly.
