---
id: py-venv
title: Virtual Environments
module: py-venv
order: 1
difficulty: intermediate
minutes: 25
language: python
prerequisites: [py-modules]
objectives:
  - Explain the "dependency hell" problem that virtual environments solve.
  - Create, activate, use and delete a venv on Windows, macOS and Linux.
  - Check from code and from the shell which interpreter and environment are active.
  - Keep virtual environments out of Git and recreate them from a requirements file.
challenges: [py-venv-ch-wrong-pip, py-venv-ch-committed-venv]
quiz:
  - type: choice
    question: What does a virtual environment contain?
    options:
      - "A full copy of your operating system"
      - "Its own site-packages folder for installed libraries plus a link or copy of a Python interpreter"
      - "Only your source code"
      - "A Docker image"
    answer: 1
    explanation: A venv is a folder with a pyvenv.cfg, an interpreter entry point and an isolated site-packages directory.
  - type: choice
    question: Which command activates a venv named .venv in PowerShell on Windows?
    options:
      - "source .venv/bin/activate"
      - ".venv\\Scripts\\Activate.ps1"
      - "python activate .venv"
      - "pip activate"
    answer: 1
    explanation: Windows puts scripts in Scripts\. macOS/Linux use source .venv/bin/activate.
  - type: output
    question: Inside an active venv, what does this print?
    code: |
      import sys
      print(sys.prefix != sys.base_prefix)
    answer: "True"
    explanation: sys.prefix points at the venv folder; sys.base_prefix still points at the Python installation it was created from.
  - type: choice
    question: Should the .venv folder be committed to Git?
    options:
      - "Yes, so teammates do not need to install anything"
      - "No - it is machine-specific and large; commit requirements.txt or pyproject.toml and recreate it"
      - "Only on Windows"
      - "Only the Scripts folder"
    answer: 1
    explanation: A venv contains absolute paths and platform-specific binaries. Recreate it from the dependency list instead.
  - type: output
    question: What does this print?
    code: |
      line = "requests==2.32.0"
      name, version = line.split("==")
      print(name, version.split(".")[0])
    answer: "requests 2"
    explanation: Splitting on == separates the package name from the pinned version; the first part of the version is the major number.
  - type: choice
    question: You moved your project folder and now the old .venv behaves strangely. What is the right fix?
    options:
      - "Edit the paths inside its scripts by hand"
      - "Delete .venv, create it again and install from requirements.txt"
      - "Install all packages globally"
      - "Rename the folder to venv2"
    answer: 1
    explanation: A venv stores absolute paths and is meant to be disposable. Recreating it is quick and reliable.
exercise:
  prompt: >
    Complete `describe_env(prefix, base_prefix)` so it returns `virtual environment` when the two paths differ and
    `global interpreter` when they are the same, and `activate_command(os_name)` so it returns
    `.venv\Scripts\activate` for `nt` (Windows) and `source .venv/bin/activate` for anything else.
  language: python
  starter: |
    def describe_env(prefix, base_prefix):
        return "unknown"  # TODO


    def activate_command(os_name):
        return ""  # TODO


    print(describe_env("/home/rina/shop/.venv", "/usr"))
    print(describe_env("/usr", "/usr"))
    print(activate_command("nt"))
    print(activate_command("posix"))
  expectedOutput: |
    virtual environment
    global interpreter
    .venv\Scripts\activate
    source .venv/bin/activate
  hint: Compare the two strings with !=. Use a raw string r".venv\Scripts\activate" or escape the backslashes.
  solution: |
    def describe_env(prefix, base_prefix):
        if prefix != base_prefix:
            return "virtual environment"
        return "global interpreter"


    def activate_command(os_name):
        if os_name == "nt":
            return r".venv\Scripts\activate"
        return "source .venv/bin/activate"


    print(describe_env("/home/rina/shop/.venv", "/usr"))
    print(describe_env("/usr", "/usr"))
    print(activate_command("nt"))
    print(activate_command("posix"))
---

## Why it matters

Project A was written last year and needs `Django 4.2`. Project B, started today, needs `Django 5.2`. If both
install packages into the **one global Python**, installing B's version silently breaks A. Multiply that by fifty
packages and several projects and you get what developers call *dependency hell*: "it works on my machine" but not
on yours, and not on the server.

A **virtual environment** (venv) gives each project its own private set of installed packages. Every professional
Python project uses one - locally, in CI pipelines and inside Docker images. Many "my import does not work" problems
from beginners are really "I installed the package into a different Python than the one I am running".

## The simple explanation

* Python looks for third-party libraries in a folder called **site-packages**.
* A venv is a folder (by convention `.venv` inside your project) containing its own `site-packages` and a small
  `python` launcher linked to an existing Python installation.
* **Activating** a venv just puts its `bin` (or `Scripts` on Windows) folder first on your `PATH`, so typing
  `python` or `pip` runs the venv's copies.
* While it is active, `pip install` puts packages into that venv only. Deactivate, and you are back to the global
  Python.
* The venv is **disposable**: delete the folder and recreate it from your list of dependencies at any time.

## Real-world analogy

Think of separate toolboxes for separate jobs. The plumber's toolbox and the electrician's toolbox live in the same
van (your computer) and both use the same van engine (the base Python interpreter), but buying a new wrench for
plumbing does not change what is in the electrical box. When a job is done you can throw away a toolbox and pack a
fresh one from the shopping list (`requirements.txt`).

## Visual explanation

```text
 C:\Python313\python.exe   (base interpreter, global site-packages)
          ^
          | pyvenv.cfg: home = C:\Python313
          |
 my-shop\                      my-blog\
 +-- .venv\                    +-- .venv\
 |   +-- Scripts\python.exe    |   +-- Scripts\python.exe
 |   +-- Lib\site-packages\    |   +-- Lib\site-packages\
 |       +-- django 5.2        |       +-- django 4.2
 +-- requirements.txt          +-- requirements.txt
 +-- app.py                    +-- blog.py
```

## Code example

Create and use a venv (run these in a terminal, not in the Run box):

```bash norun
# macOS / Linux
python3 -m venv .venv              # create (once per project)
source .venv/bin/activate          # activate - your prompt now starts with (.venv)
python -m pip install --upgrade pip
python -m pip install requests
python -m pip freeze > requirements.txt
deactivate                         # back to the global interpreter
```

```powershell norun
# Windows PowerShell
py -m venv .venv
.venv\Scripts\Activate.ps1         # if blocked: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
python -m pip install requests
python -m pip freeze > requirements.txt
deactivate

# recreate on another machine
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Check from Python which environment you are in - this one runs anywhere:

```python
import sys
import sysconfig

in_venv = sys.prefix != sys.base_prefix
print("interpreter :", sys.executable)
print("in a venv?  :", in_venv)
print("prefix      :", sys.prefix)
print("base prefix :", sys.base_prefix)
print("packages go :", sysconfig.get_paths()["purelib"])
```

## Step-by-step walkthrough

1. `python -m venv .venv` runs the standard-library `venv` module and creates the `.venv` folder. Using
   `python -m ...` (instead of a bare `venv` or `pip` command) guarantees you use the module that belongs to that
   exact interpreter.
2. Activation changes your shell session only. Open a new terminal and you must activate again. You can also skip
   activation and call the interpreter directly: `.venv/bin/python app.py` or `.venv\Scripts\python app.py`.
3. `python -m pip install requests` downloads the package into `.venv`'s site-packages. The global Python does not
   see it.
4. `pip freeze > requirements.txt` writes the exact installed versions so a teammate can run
   `pip install -r requirements.txt` and get the same set. The next lesson covers this properly.
5. In the Python snippet, `sys.prefix` is the active environment's root and `sys.base_prefix` the base installation.
   They differ only inside a venv - a reliable test that scripts and tools use.
6. `sysconfig.get_paths()["purelib"]` shows the site-packages folder where `pip` will install packages right now.
7. Editors need to know about the venv too. In VS Code run **Python: Select Interpreter** and pick `.venv`, and new
   terminals will activate it automatically.

Alternatives you will meet: `virtualenv` (older, more features), `conda` (popular in data science, also manages
non-Python libraries), and `uv` / `poetry` / `pipenv`, which create and manage venvs for you. The concept is the same.

## Another worked example

A teammate says: "The app fails on my laptop." Before guessing, compare what the project **requires** with what is
**installed** in their environment. The two lists below have the `name==version` shape that `pip freeze` prints.

```python
required = """
django==5.2
requests==2.32.0
pillow==11.0.0
"""

installed = """
django==4.2
requests==2.32.0
colorama==0.4.6
"""


def parse(text):
    return dict(line.split("==") for line in text.split())


want, have = parse(required), parse(installed)

for name in sorted(want):
    if name not in have:
        print(f"MISSING  {name} {want[name]}")
    elif have[name] != want[name]:
        print(f"WRONG    {name} has {have[name]}, needs {want[name]}")
    else:
        print(f"OK       {name}")

print("extra:", sorted(set(have) - set(want)))
print("healthy:", want.items() <= have.items())
```

What is new here:

* **A requirements file is plain data** you can read and compare. `split("==")` makes a pair from each line and `dict`
  collects the pairs.
* **Three outcomes** are reported: `WRONG    django has 4.2, needs 5.2`, `MISSING  pillow 11.0.0` and
  `OK       requests`.
* **Set difference finds extras**: `extra: ['colorama']`. They are often leftovers from using one environment for two
  projects.
* **`items() <= items()`** asks "is every required pair installed?" and prints `healthy: False`.
* The fix is not to repair packages one by one: delete `.venv`, create it again and run
  `python -m pip install -r requirements.txt`.

## Common mistakes

* **Installing with one Python and running with another.** `pip install x` works but `python app.py` says
  `ModuleNotFoundError`. Always use `python -m pip`, and check `sys.executable`.
* **Forgetting to activate** in a new terminal, or activating a different project's venv.
* **Committing `.venv` to Git.** Add `.venv/` to `.gitignore`.
* **Moving or renaming the venv folder.** Scripts inside contain absolute paths; just delete and recreate it.
* **Using `sudo pip install`** on Linux/macOS. It changes the system Python that your OS tools depend on. Modern
  distributions block it with an "externally-managed-environment" error - the fix is a venv, not
  `--break-system-packages`.
* **PowerShell refusing to run `Activate.ps1`.** Allow local scripts for your user with
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or use `cmd` and `.venv\Scripts\activate.bat`.

## Try it yourself

Three short drills. Do the first two in a terminal on your own computer.

1. **Make one.** Create a folder, run `python -m venv .venv` in it and look inside. *Expected:* a `pyvenv.cfg` file
   and a `Scripts` (Windows) or `bin` (macOS/Linux) folder.
2. **Compare.** Run `python -c "import sys; print(sys.prefix != sys.base_prefix)"` before and after activating.
   *Expected:* `False`, then `True`.
3. **Think.** A script fails with `ModuleNotFoundError: No module named 'requests'` although you just ran
   `pip install requests`. Write two commands that show the cause. *Expected:* something like
   `python -c "import sys; print(sys.executable)"` and `python -m pip --version`, which shows the folder pip
   installs into.

When in doubt, type `python -m pip` instead of `pip`.

## Mini assignment

Create a folder `venv-practice`, make a venv inside it and activate it. Run the "which environment" snippet above
inside and outside the venv and compare the output. Install `requests` in the venv, write a one-line script that
imports it and prints `requests.__version__`, then deactivate and run the script again with the global Python to
see the `ModuleNotFoundError`. Finally delete `.venv`, recreate it from a `requirements.txt` and confirm the script
works again.

## Summary

* A venv is an isolated folder of installed packages tied to one base interpreter - one venv per project.
* Create with `python -m venv .venv`; activate with `source .venv/bin/activate` (macOS/Linux) or
  `.venv\Scripts\Activate.ps1` (Windows); leave with `deactivate`.
* `sys.prefix != sys.base_prefix` tells you that you are inside a venv; `sys.executable` tells you which Python runs.
* Never commit the venv; commit the dependency list and recreate the environment.
* Next: **pip** and managing those dependencies properly.
