---
id: py-setup
title: Installing Python and Running Your Code
module: py-setup
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-intro]
objectives:
  - Install Python 3.12+ on Windows, macOS or Linux and verify the installation.
  - Explain what PATH is and fix the "python is not recognized" error.
  - Use the interactive REPL for quick experiments and run a .py script from a terminal.
  - Set up VS Code with the Python extension and select the right interpreter.
challenges: [py-setup-ch-predict-version-check, py-setup-ch-python-not-found]
quiz:
  - type: choice
    question: You typed `python --version` in a new Windows terminal and got "'python' is not recognized as an internal or external command". What is the most likely cause?
    options:
      - "Your code has a syntax error"
      - "The folder containing python.exe is not on the PATH environment variable"
      - "Python 3 cannot run on Windows"
      - "You need to restart the computer every time you run Python"
    answer: 1
    explanation: The shell looks for programs only in the folders listed in PATH. Re-run the installer with "Add python.exe to PATH" ticked, or use the py launcher.
  - type: choice
    question: What does the `>>>` prompt mean?
    options:
      - "You are inside the Python REPL and can type one statement at a time"
      - "The script finished with an error"
      - "You are in the Windows command prompt"
      - "Python is waiting for a file name"
    answer: 0
    explanation: ">>> is the interactive interpreter (REPL). Type exit() or press Ctrl+Z then Enter (Windows) / Ctrl+D (macOS/Linux) to leave."
  - type: output
    question: In the REPL you type `2 ** 10` and press Enter. What is shown?
    code: |
      >>> 2 ** 10
    answer: "1024"
    explanation: "In the REPL the value of an expression is echoed automatically; ** is the power operator."
  - type: choice
    question: On macOS and most Linux distributions, which command reliably starts Python 3?
    options: ["python2", "python3", "py -2", "pip"]
    answer: 1
    explanation: On many Unix systems `python` is missing or points to something else; `python3` is the safe choice. On Windows, `py` (the launcher) or `python` is used.
exercise:
  prompt: >
    Every developer's first script on a new machine checks the environment. Complete the program so it prints
    `Python 3 ready: True` - use `sys.version_info` to compare the running version with `(3, 12)`.
  language: python
  starter: |
    import sys

    print("Python 3 ready:", "unknown")
  expectedOutput: "Python 3 ready: True"
  hint: "sys.version_info >= (3, 12) is True when the interpreter is 3.12 or newer. Print that expression instead of \"unknown\"."
  solution: |
    import sys

    print("Python 3 ready:", sys.version_info >= (3, 12))
---

## Why it matters

Before you can write real programs, you need Python on your own computer and a comfortable way to run it. Most
beginner frustration in week one is not about code at all - it is "command not found", the wrong Python version, or
an editor that runs a different interpreter than the terminal. Ten minutes of careful setup saves hours of
confusion, and the same skills (PATH, terminals, interpreters) come back in every job you will ever have.

## The simple explanation

Three pieces work together:

1. **The interpreter** - the `python` program that runs your code. This track uses **Python 3.12 or newer**.
2. **A terminal** (also called shell or command line) - a text window where you type commands such as
   `python hello.py`. On Windows that is PowerShell or Windows Terminal, on macOS Terminal, on Linux your
   distribution's terminal.
3. **An editor** - where you write the code. We recommend **VS Code** with the official **Python** extension.

**PATH** is an environment variable: a list of folders the terminal searches when you type a command. If the folder
containing `python` is not on PATH, the terminal says it cannot find the command even though Python is installed.

### Installing

* **Windows:** download the installer from python.org, and on the first screen **tick "Add python.exe to PATH"**
  before clicking *Install Now*. The installer also installs the `py` launcher, so `py` works even if PATH is
  wrong. The Microsoft Store version and `winget install Python.Python.3.12` are fine alternatives.
* **macOS:** use the python.org installer or Homebrew (`brew install python@3.12`). Use the command `python3`; the
  old system Python, where present, is not for your projects.
* **Linux:** most distributions ship Python 3 already. Check with `python3 --version`. On Debian/Ubuntu install a
  missing one with `sudo apt install python3 python3-venv python3-pip`. Never uninstall the system Python - your
  operating system's own tools depend on it.

Verify:

```bash
python --version      # Windows (or: py --version)
python3 --version     # macOS / Linux
```

## Real-world analogy

Think of the interpreter as a musician, your script as sheet music, and the terminal as the stage manager who
calls musicians by name. PATH is the stage manager's contact list. If the musician is in the building but not in
the list, the stage manager says "nobody called python works here" - which is exactly what the terminal error
means. Fix the list, and the same command suddenly works.

## Visual explanation

```text
 you type:  python hello.py
               |
               v
 terminal looks through PATH folders, in order:
   C:\Windows\System32\              -> no python.exe
   C:\Users\you\AppData\Local\Programs\Python\Python312\  -> python.exe found!
               |
               v
 python.exe reads hello.py (from the CURRENT folder) and runs it
```

## Code example

Two ways to run code. The **REPL** (Read-Eval-Print Loop) is for quick experiments - start it by typing `python`
(or `python3`) with no file name:

```text
>>> 3 * 7
21
>>> name = "Rina"
>>> name.upper()
'RINA'
>>> exit()
```

For anything longer, save the code in a file and run it as a **script**. Create `check_env.py`:

```python
import sys
import platform

print("Python version:", platform.python_version())
print("Running on:", platform.system())
print("Interpreter path:", sys.executable != "")
print("New enough for this track:", sys.version_info >= (3, 12))
```

Then in a terminal, in the same folder:

```bash
cd path/to/your/folder
python check_env.py
```

## Step-by-step walkthrough

1. `import sys` and `import platform` load two modules from Python's **standard library** - code that ships with
   every Python installation. You will learn about imports in the Modules lesson.
2. `platform.python_version()` returns the version as text, for example `3.12.7`.
3. `platform.system()` returns `Windows`, `Darwin` (macOS) or `Linux`.
4. `sys.executable` is the full path of the interpreter that is running your script. When VS Code and your terminal
   disagree about which Python they use, printing this value settles the argument immediately.
5. `sys.version_info >= (3, 12)` compares the version as a tuple of numbers and prints `True` or `False`.
6. `cd` moves the terminal into your project folder. `python check_env.py` then finds the file **relative to the
   current folder** - the most common "No such file or directory" error is simply being in the wrong folder.

### VS Code setup

1. Install VS Code, then open the Extensions view and install **Python** (publisher: Microsoft). It brings Pylance
   for autocompletion and the debugger.
2. Use *File > Open Folder* to open your project folder, not a single file.
3. Press `Ctrl+Shift+P` (`Cmd+Shift+P` on macOS), run **Python: Select Interpreter** and choose 3.12 or newer.
4. Open a `.py` file and press the play button, or open the built-in terminal (`` Ctrl+` ``) and run
   `python file.py` yourself - knowing the manual way matters when the button misbehaves.

## Common mistakes

* **Not ticking "Add python.exe to PATH" on Windows.** Re-run the installer, choose *Modify*, enable the option, or
  just use `py file.py`.
* **The Microsoft Store stub.** On fresh Windows, typing `python` may open the Store instead. Install Python, or turn
  off the "App execution aliases" for python in Windows settings.
* **Typing Python code into the terminal.** `print("hi")` typed into PowerShell is a PowerShell error. Start the
  REPL first (`python`), or put the code in a file.
* **Typing terminal commands into the REPL.** `>>> python hello.py` raises a `SyntaxError`. Exit the REPL with
  `exit()` first.
* **Saving as `hello.py.txt`.** Windows may hide extensions. Turn on *File name extensions* in Explorer.
* **Naming your file after a module**, for example `random.py` or `json.py`. Your file then shadows the standard
  library module and imports break in confusing ways.

## Mini assignment

1. Install Python 3.12+ and confirm `python --version` (or `python3 --version`) in a **new** terminal.
2. Start the REPL and calculate how many seconds there are in a week. Exit cleanly.
3. Create a folder `python-practice`, open it in VS Code, select the interpreter, and create `check_env.py` from
   the example. Run it both with the play button and from the terminal. Do both runs print the same interpreter?
4. Write down, in your own words, what PATH is. You will need that sentence in interviews more often than you
   think.

## Summary

* Install Python 3.12+; on Windows tick **Add to PATH**, on macOS/Linux use `python3`.
* PATH is the list of folders the terminal searches for commands.
* Use the REPL (`>>>`) for experiments, scripts (`python file.py`) for real programs.
* In VS Code, open the folder, install the Python extension and select the interpreter.
* `sys.executable` and `sys.version_info` tell you exactly which Python is running.
