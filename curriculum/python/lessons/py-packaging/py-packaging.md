---
id: py-packaging
title: Packaging with pyproject.toml
module: py-packaging
order: 1
difficulty: advanced
minutes: 40
language: python
prerequisites: [py-modules, py-pip, py-venv]
objectives:
  - Explain the difference between a module, an import package and a distribution package.
  - Write a pyproject.toml with [build-system] and [project] metadata, dependencies and optional dependencies.
  - Use the src layout, install in editable mode and expose a command-line entry point.
  - Build a wheel and sdist with python -m build and understand versioning before publishing.
challenges: [py-packaging-ch-pyproject-reading]
quiz:
  - type: choice
    question: Which file is the modern standard place for a project's metadata and build configuration?
    options: ["setup.cfg only", "pyproject.toml", "requirements.txt", "__init__.py"]
    answer: 1
    explanation: PEP 517/518/621 standardised pyproject.toml. setup.py/setup.cfg still work with setuptools but are no longer required.
  - type: choice
    question: What does `pip install -e .` do?
    options:
      - "Installs the latest version from PyPI"
      - "Installs the project in editable mode - code changes take effect without reinstalling"
      - "Exports the environment"
      - "Encrypts the package"
    answer: 1
    explanation: Editable installs point the environment at your source folder, ideal during development.
  - type: output
    question: What does this print?
    code: |
      import tomllib
      cfg = tomllib.loads('[project]\nname = "tidy"\nversion = "1.2.0"\ndependencies = ["rich>=13"]')
      print(cfg["project"]["name"], len(cfg["project"]["dependencies"]))
    answer: "tidy 1"
    explanation: tomllib (standard library since 3.11) parses TOML into dicts and lists.
  - type: choice
    question: What does `[project.scripts] tidy = "tidy.cli:main"` create?
    options:
      - "A test called tidy"
      - "A console command named tidy that calls the main function in the tidy.cli module"
      - "A dependency on a package called tidy"
      - "A documentation page"
    answer: 1
    explanation: Installers generate a small executable wrapper (tidy / tidy.exe) on PATH for each entry point.
  - type: choice
    question: Why do many projects use the src/ layout?
    options:
      - "It is required by PyPI"
      - "Tests then run against the installed package, not accidentally against the source folder on the path"
      - "It makes imports faster"
      - "It hides the code from users"
    answer: 1
    explanation: With src/, `import tidy` only works after installation, which catches packaging mistakes (missing files, wrong package names) early.
  - type: output
    question: Version numbers are not ordinary strings. What does this print?
    code: |
      versions = ["1.9.0", "1.10.0", "1.2.0"]
      print(max(versions))
      print(max(versions, key=lambda v: tuple(int(p) for p in v.split("."))))
    answer: |
      1.9.0
      1.10.0
    explanation: Compared as text, "1.9.0" beats "1.10.0" because the character "9" is greater than "1". Split into numbers, (1, 10, 0) is greater than (1, 9, 0) - which is how pip and PyPI order MAJOR.MINOR.PATCH versions.
  - type: choice
    question: "You installed your project with `pip install -e .` and then added a new command under `[project.scripts]`. Your code edits work immediately, but the new command is \"not found\". Why?"
    options:
      - "Editable installs never support console commands"
      - "Editable mode links the source code, but metadata such as entry points and dependencies is read only at install time - run pip install -e . again"
      - "The command only exists after publishing to PyPI"
      - "You must rename the function to main"
    answer: 1
    explanation: Edits to .py files are live because the environment points at src/. The wrapper executables and the dependency list are generated from pyproject.toml when pip installs, so a change to pyproject.toml needs a reinstall.
exercise:
  prompt: >
    Use `tomllib` to read the `pyproject` string. Print the project name and version as `name==version`, then each
    runtime dependency on its own line prefixed by `- `, then the console commands as `cmd -> target`.
  language: python
  starter: |
    import tomllib

    pyproject = """
    [build-system]
    requires = ["hatchling"]
    build-backend = "hatchling.build"

    [project]
    name = "tidyfiles"
    version = "0.3.1"
    requires-python = ">=3.12"
    dependencies = ["rich>=13", "typer>=0.12"]

    [project.optional-dependencies]
    dev = ["pytest>=8", "ruff"]

    [project.scripts]
    tidy = "tidyfiles.cli:app"
    """

    print(pyproject)
  expectedOutput: |
    tidyfiles==0.3.1
    - rich>=13
    - typer>=0.12
    tidy -> tidyfiles.cli:app
  hint: data = tomllib.loads(pyproject); then data["project"]["dependencies"] and data["project"]["scripts"].items().
  solution: |
    import tomllib

    pyproject = """
    [build-system]
    requires = ["hatchling"]
    build-backend = "hatchling.build"

    [project]
    name = "tidyfiles"
    version = "0.3.1"
    requires-python = ">=3.12"
    dependencies = ["rich>=13", "typer>=0.12"]

    [project.optional-dependencies]
    dev = ["pytest>=8", "ruff"]

    [project.scripts]
    tidy = "tidyfiles.cli:app"
    """

    data = tomllib.loads(pyproject)
    project = data["project"]
    print(f"{project['name']}=={project['version']}")
    for dep in project["dependencies"]:
        print(f"- {dep}")
    for cmd, target in project["scripts"].items():
        print(f"{cmd} -> {target}")
---

## Why it matters

So far your projects were folders of `.py` files that you run with `python main.py`. That stops working when:
a teammate needs to install your tool, another project wants to reuse your code, you want a real command such as
`tidy --help`, or you want to publish to PyPI. **Packaging** turns a folder of code into something `pip` can install,
with declared dependencies, a version number and entry points.

It also fixes the most common professional headache with imports: once a project is installed (even in editable
mode) `import mypackage` works the same in scripts, tests, notebooks and CI - no `sys.path` hacks.

## The simple explanation

Three words people mix up:

* **Module** - one `.py` file (`cli.py`).
* **Import package** - a folder of modules you import (`tidyfiles/` with `__init__.py`).
* **Distribution package** - the installable archive pip downloads (`tidyfiles-0.3.1-py3-none-any.whl`). This is
  what "package" means on PyPI.

`pyproject.toml` is the one configuration file that describes your distribution:

* `[build-system]` - which **build backend** turns your source into a wheel (`hatchling`, `setuptools`,
  `flit-core`, `pdm-backend`, `uv_build`...).
* `[project]` - name, version, description, Python version, dependencies, authors, license, entry points.
* `[tool.*]` - settings for other tools (ruff, pytest, mypy) in the same file.

A **wheel** (`.whl`) is a ready-to-install zip; an **sdist** (`.tar.gz`) is the source archive.

## Real-world analogy

Your code is a home-cooked meal. Running `python main.py` is eating it in your own kitchen. Packaging is turning it
into a sealed, labelled product for a supermarket shelf: the label (`[project]` metadata) lists the name, version and
ingredients (dependencies) and says which oven it needs (`requires-python`); the factory (`build backend`) seals it
into a standard container (wheel); and the instructions on the box (`[project.scripts]`) tell buyers exactly how to
heat it (`tidy` on the command line).

## Visual explanation

```text
 tidyfiles/                       python -m build
 +-- pyproject.toml   ----------> dist/tidyfiles-0.3.1-py3-none-any.whl  --pip install--> site-packages/tidyfiles/
 +-- README.md                    dist/tidyfiles-0.3.1.tar.gz                             Scripts/tidy(.exe)
 +-- src/
 |   +-- tidyfiles/
 |       +-- __init__.py
 |       +-- core.py
 |       +-- cli.py   (def app(): ...)
 +-- tests/
     +-- test_core.py
```

## Code example

A complete `pyproject.toml`:

```toml
[build-system]
requires = ["hatchling>=1.25"]
build-backend = "hatchling.build"

[project]
name = "tidyfiles"
version = "0.3.1"
description = "Sort a messy folder into tidy sub-folders by file type."
readme = "README.md"
requires-python = ">=3.12"
license = "MIT"
authors = [{ name = "Rina Akter", email = "rina@example.com" }]
dependencies = [
    "rich>=13",
]

[project.optional-dependencies]
dev = ["pytest>=8", "ruff", "mypy"]

[project.scripts]
tidy = "tidyfiles.cli:main"

[tool.pytest.ini_options]
testpaths = ["tests"]

[tool.ruff]
line-length = 100
```

The code the entry point calls:

```python norun
# src/tidyfiles/cli.py
import argparse
from tidyfiles.core import plan_moves


def main() -> None:
    parser = argparse.ArgumentParser(prog="tidy", description="Tidy a folder.")
    parser.add_argument("folder")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    for src, dst in plan_moves(args.folder):
        print(f"{src} -> {dst}" if args.dry_run else f"moved {src}")
```

Develop, test, build:

```bash norun
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"                     # editable install + dev extras
tidy --help                                           # the entry point now exists
python -m pytest
python -m pip install build
python -m build                                       # creates dist/*.whl and dist/*.tar.gz
python -m pip install dist/tidyfiles-0.3.1-py3-none-any.whl   # try it in a fresh venv
# publishing (optional): python -m pip install twine && twine upload --repository testpypi dist/*
```

Your package can read its own metadata at runtime:

```python
from importlib.metadata import version, PackageNotFoundError

try:
    print("tidyfiles", version("tidyfiles"))
except PackageNotFoundError:
    print("tidyfiles is not installed in this environment")
```

## Step-by-step walkthrough

1. `[build-system]` tells pip and `build` which backend to download into an isolated build environment. You do not
   install hatchling yourself.
2. `[project]` follows PEP 621, so the same keys work with every modern backend. `name` is the distribution name
   (what you `pip install`); the import name is the folder under `src/`. Keep them similar to avoid confusion.
3. `requires-python` stops pip from installing your package on Python versions you do not support.
4. `dependencies` lists runtime requirements with **ranges**, not exact pins - your package must coexist with other
   packages in users' environments. Pin exact versions in an application's lock file instead.
5. `[project.optional-dependencies]` defines extras: `pip install "tidyfiles[dev]"` adds test and lint tools.
6. `[project.scripts]` maps the command `tidy` to `tidyfiles.cli:main`. On install, pip creates a `tidy` executable
   in the venv's `bin`/`Scripts` folder.
7. `pip install -e ".[dev]"` installs in **editable** mode: the environment points at `src/`, so edits are live.
8. `python -m build` produces a wheel and an sdist in `dist/`. Installing the wheel into a fresh venv is the best test
   that you did not forget a file.
9. Version numbers follow `MAJOR.MINOR.PATCH`. Bump before every release; PyPI never lets you re-upload the same
   version.

## Another worked example

Before a release, teams run a small "pre-flight" script over `pyproject.toml`. This one inspects a different project
- one that uses the **setuptools** backend - and answers three release questions: what name will users type, are
the dependencies declared sensibly, and what is the next version number?

```python
import tomllib

PYPROJECT = """
[build-system]
requires = ["setuptools>=77"]
build-backend = "setuptools.build_meta"

[project]
name = "Invoice_Tools"
version = "1.4.9"
requires-python = ">=3.11"
dependencies = ["requests>=2.31,<3", "rich==13.7.1", "click"]
"""


def bump(version: str, part: str) -> str:
    major, minor, patch = (int(n) for n in version.split("."))
    if part == "major":
        return f"{major + 1}.0.0"
    if part == "minor":
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"


project = tomllib.loads(PYPROJECT)["project"]
pip_name = project["name"].lower().replace("_", "-")
print("pip name:", pip_name, "| import name:", pip_name.replace("-", "_"))

for dep in project["dependencies"]:
    if "==" in dep:
        print("WARNING exact pin:", dep)
    elif not any(op in dep for op in (">=", "<", "~=")):
        print("WARNING no version range:", dep)

for part in ("patch", "minor", "major"):
    print(f"{part:5} -> {bump(project['version'], part)}")
print("scripts:", project.get("scripts", "none - no console command will be created"))
```

What is new here:

* **Another backend, same `[project]` table.** Only the two `[build-system]` lines differ from the hatchling
  example - that is the point of the PEP 621 standard.
* **Name normalisation.** Package indexes treat `Invoice_Tools`, `invoice-tools` and `INVOICE.TOOLS` as the same
  project, so the script prints `pip name: invoice-tools | import name: invoice_tools`. A hyphen is fine for
  `pip install` but can never appear in an `import`, which is why the two names differ.
* **Dependency review.** `requests>=2.31,<3` is a healthy range. `rich==13.7.1` is an exact pin and `click` has no
  lower bound at all, so the script prints `WARNING exact pin: rich==13.7.1` and `WARNING no version range: click`.
* **Version bump rules.** PATCH is for bug fixes, MINOR for new backwards-compatible features (PATCH resets to 0),
  MAJOR for breaking changes (MINOR and PATCH reset). The output is `patch -> 1.4.10`, `minor -> 1.5.0`,
  `major -> 2.0.0` - note `1.4.10`, not `1.5.0`: each part is a number, not a digit.
* **A missing table is not an error.** There is no `[project.scripts]`, so `project.get("scripts", ...)` prints
  `scripts: none - no console command will be created` instead of raising `KeyError`.

## Common mistakes

* **Forgetting `[build-system]`** - pip falls back to legacy setuptools behaviour with confusing results.
* **Distribution name vs import name** mismatch: `pip install tidy-files` but `import tidyfiles`. Choose consciously
  and document it.
* **Testing without installing** while using a flat layout; tests import from the folder and pass, but the built
  wheel is missing modules. The `src/` layout plus an install catches this.
* **Pinning exact versions in a library's `dependencies`**, causing conflicts for every user.
* **Missing `__init__.py` or data files**, so the wheel installs but imports fail. Inspect the wheel (`unzip -l`)
  or install it in a fresh venv.
* **Publishing secrets or huge files** because they were inside the package folder. Check the sdist contents.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Ask the environment.** With `importlib.metadata.version`, print the installed version of `pip`, then try the
   name `no-such-package-xyz` and print `not installed` when `PackageNotFoundError` is raised. *Expected:* a line
   with a version number (for example `26.2.1` - yours may differ), then `not installed`.
2. **Count the extras.** Put a TOML string in a variable with `[project.optional-dependencies]` containing
   `dev = ["pytest>=8", "ruff"]` and `docs = ["mkdocs"]`. Parse it with `tomllib.loads` and print each extra with the
   number of packages in it. *Expected:* `dev: 2` and `docs: 1`.
3. **Sort versions correctly.** Sort `["2.0.0", "1.10.3", "1.9.12", "1.10.0"]` from oldest to newest. A plain
   `sorted()` gives the wrong order; use a `key` that turns each version into a tuple of integers.
   *Expected:* `['1.9.12', '1.10.0', '1.10.3', '2.0.0']`.

If a `tomllib` call fails with `TOMLDecodeError`, read the line number in the message - it is almost always a
missing quote or a missing closing bracket in the TOML text.

## Mini assignment

Package one of your earlier projects (for example the CLI task manager). Move the code into `src/<name>/`, write a
`pyproject.toml` with hatchling, a `requires-python`, one dependency and a `dev` extra, and add a console script.
Install it editable, run the command from any folder, run the tests, then build a wheel and install it in a
**second, fresh venv** to prove the package is complete. Print the version with `importlib.metadata.version`.

## Summary

* `pyproject.toml` holds `[build-system]` (the backend), `[project]` (metadata, dependencies, scripts) and `[tool.*]`.
* Use the `src/` layout, `pip install -e ".[dev]"` while developing, and `[project.scripts]` for commands.
* `python -m build` creates a wheel and sdist; test them in a clean venv before publishing.
* Libraries declare dependency ranges; applications pin with lock files.
* Next: keeping the code itself clean automatically with **ruff, black and mypy**.
