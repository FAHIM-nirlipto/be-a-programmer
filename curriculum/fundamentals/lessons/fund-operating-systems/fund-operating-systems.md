---
id: fund-operating-systems
title: Operating Systems, Windows and Linux
module: fund-operating-systems
order: 1
difficulty: beginner
minutes: 30
language: python
prerequisites: [fund-how-computers-work]
objectives:
  - Explain what an operating system does in plain words.
  - Describe processes, users and permissions and why they exist.
  - Name the differences between Windows, Linux and macOS that matter to a developer.
  - Ask your own program which operating system it is running on.
challenges: [fund-operating-systems-ch-permission-string, fund-operating-systems-ch-works-on-my-machine, fund-command-line-ch-pipe-reading]
quiz:
  - type: choice
    question: Which of these is the main job of an operating system?
    options:
      - "Writing your code for you"
      - "Sharing the hardware (CPU, memory, disk) safely between many programs and users"
      - "Making web pages look nice"
      - "Replacing the CPU when it is slow"
    answer: 1
    explanation: The OS is the manager that hands out CPU time, memory and disk access, and keeps programs from trampling each other.
  - type: choice
    question: You open the same text editor twice. How many processes are running for it (in the simple model)?
    options: ["Zero - only the program file exists", "One", "Two", "It depends on the size of the file"]
    answer: 2
    explanation: A program is the file on disk; a process is one running copy. Two windows started separately are two processes.
  - type: output
    question: "Windows uses \\ between folder names, Linux and macOS use /. What does this Python program print?"
    code: |
      parts = ["home", "rina", "notes.txt"]
      print("/" + "/".join(parts))
    answer: "/home/rina/notes.txt"
    explanation: join puts the separator between the parts, and we add the leading / for the root of a Linux path.
  - type: choice
    question: On Linux, which file name is a DIFFERENT file from Report.txt?
    options: ["Report.txt", "report.txt", "Both are the same file", "Linux does not allow capital letters"]
    answer: 1
    explanation: Linux file names are case-sensitive, so report.txt and Report.txt can live side by side. On Windows (and by default on macOS) they are treated as the same name.
  - type: choice
    question: What does the principle of "least privilege" mean for a user account?
    options:
      - "Every user should be an administrator so nothing is blocked"
      - "A user or program gets only the permissions it really needs"
      - "Only the cheapest computers should be used"
      - "Passwords should be short"
    answer: 1
    explanation: Giving fewer rights limits the damage when a program has a bug or an account is stolen.
  - type: output
    question: What does this print?
    code: |
      text = "one\r\ntwo\r\n"
      print(len(text), len(text.replace("\r\n", "\n")))
    answer: "10 8"
    explanation: Each CRLF line ending is two characters. Replacing it with LF removes one character per line, so 10 becomes 8.
  - type: choice
    question: One program crashes with a memory error, but your browser and editor keep working. Why?
    options:
      - "The CPU repairs the broken program"
      - "The operating system gives each process its own memory and keeps them separated"
      - "Programs never share a computer"
      - "The disk stores a copy of every program's memory"
    answer: 1
    explanation: Each process has its own protected memory, so one failing process cannot overwrite another.
---

## Why it matters

Every program you write runs *on top of* an operating system. When your Python script opens a file, prints a
line or waits for the keyboard, it is really asking the operating system to do that work. When something goes
wrong - "permission denied", "file not found", "port already in use", "command not found" - the message usually
comes from the operating system, not from your code.

Developers also switch between systems all the time. You may write code on a Windows laptop, push it to GitHub,
and watch it run on a Linux server in a data centre. Knowing what changes between those machines (paths, line
endings, case sensitivity, permissions) saves you hours of "but it works on my machine".

## The simple explanation

An **operating system (OS)** is the program that starts first when the computer boots and stays running until you
shut it down. It has three big jobs:

1. **Share the hardware.** Dozens of programs want the CPU, memory and disk at the same time. The OS decides who gets
   what, and switches between them so fast that everything seems to run at once.
2. **Give programs a simple way to use the hardware.** Your program says "open `notes.txt`"; the OS works out which
   disk blocks hold the file. These requests are called **system calls**.
3. **Keep things safe.** It separates users from each other and stops one program from reading another program's
   memory.

Key words you will hear:

| Term | Plain meaning |
|---|---|
| **Kernel** | The core of the OS that talks directly to the hardware. |
| **Process** | One running copy of a program, with its own memory and an ID number (PID). |
| **Thread** | A smaller path of work inside a process; one process can have several. |
| **File system** | How files and folders are organised on a disk. |
| **User / account** | Who is logged in; every file and process belongs to a user. |
| **Permission** | A rule saying who may read, write or run a file. |
| **Administrator / root** | The all-powerful account. Use it only when you must. |
| **Driver** | A small program that teaches the OS how to talk to one kind of device. |

The three operating systems you will meet:

* **Windows** - most office and home laptops. Developers use PowerShell or WSL (Windows Subsystem for Linux).
* **Linux** - free and open source. It runs most web servers, cloud machines, Docker containers and Android phones.
  It comes in "distributions" such as Ubuntu, Debian and Fedora.
* **macOS** - Apple's system. Under the hood it is Unix-like, so its terminal feels very close to Linux.

## Real-world analogy

Think of a busy restaurant kitchen. The **cooks** are programs, the **stoves, ovens and fridges** are the hardware,
and the **head chef** is the operating system. Cooks never fight over a stove: they ask the head chef, who decides
the order. The head chef also keeps the keys to the store room (permissions) - a new trainee can take vegetables but
cannot open the cash box. If one cook burns a dish, the head chef throws it away without shutting the whole
kitchen down. That is exactly what happens when one program crashes and the rest of your computer keeps working.

## Visual explanation

```text
  +--------------------------------------------------+
  |  Your programs: browser, VS Code, python app.py  |   user space
  +--------------------------------------------------+
            |  system calls: open, read, write, start process
            v
  +--------------------------------------------------+
  |  Operating system kernel                         |
  |  - process scheduler   - memory manager          |   kernel space
  |  - file system         - users & permissions     |
  |  - device drivers      - networking              |
  +--------------------------------------------------+
            |
            v
  +--------------------------------------------------+
  |  Hardware: CPU, RAM, SSD, network card, screen   |
  +--------------------------------------------------+
```

## Code example

Your program can ask the OS about itself. Python's standard library wraps those questions for you:

```python
import os
import platform
import sys

print("Operating system :", platform.system())     # Windows, Linux or Darwin (macOS)
print("Python version   :", sys.version.split()[0])
print("My process ID    :", os.getpid())          # the PID the OS gave this process
print("Path separator   :", repr(os.sep))         # '\\' on Windows, '/' elsewhere
print("Current folder   :", os.getcwd())

# Build a path the portable way instead of typing / or \ yourself
from pathlib import Path
report = Path("reports") / "2026" / "summary.txt"
print("Portable path    :", report)
```

Press **Run**. The exact values depend on the machine that runs the code - which is the whole point.

## Step-by-step walkthrough

1. `platform.system()` asks the OS for its name. macOS reports itself as `Darwin`, the name of its Unix core.
2. `os.getpid()` returns the **process ID**. Run the program twice and you will usually see two different numbers:
   each run is a new process.
3. `os.sep` is the character this OS puts between folder names. `repr` shows it with quotes so you can see it
   clearly (a backslash is shown doubled because it is an escape character in Python strings).
4. `os.getcwd()` prints the **current working directory** - the folder the process "stands in". Relative file names
   such as `notes.txt` are looked up from here.
5. `Path("reports") / "2026" / "summary.txt"` builds a path with the right separator for the current OS. Code that
   hard-codes `C:\\Users\\...` breaks on Linux; `pathlib` works everywhere.

### The differences that bite developers

| Topic | Windows | Linux / macOS |
|---|---|---|
| Path separator | `C:\Users\rina\notes.txt` | `/home/rina/notes.txt` |
| Root of the file system | one root per drive (`C:\`, `D:\`) | one single root `/` |
| Case sensitivity | `A.txt` = `a.txt` | Linux: different files; macOS: same by default |
| Line endings in text | CRLF (`\r\n`) | LF (`\n`) |
| Default shell | PowerShell | bash or zsh |
| Run a program | by extension (`.exe`) | by the "executable" permission bit |
| Admin account | Administrator (UAC prompt) | `root`, used through `sudo` |
| Install software | installer, `winget` | `apt`, `dnf`, `brew` (macOS) |

### Processes and users

Every process belongs to a **user**. When you run `python app.py`, the process has *your* rights: it can read your
files, but not another user's private folder. A web server in production usually runs as a special low-power user
(for example `www-data`), so a bug in the website cannot delete system files. This is the **principle of least
privilege**.

You can list processes with **Task Manager** on Windows, **Activity Monitor** on macOS, or from a terminal
(`Get-Process` in PowerShell, `ps aux` or `top` on Linux/macOS). You will practise that in the command-line module.

## Another worked example

A team shares a project between Windows laptops and a Linux server. Before uploading, a small script looks for two
classic cross-platform problems: file names that differ only in capital letters, and Windows line endings.

```python
files = ["app.py", "Utils.py", "utils.py", "run.sh", "README.md"]
run_sh = "#!/bin/bash\r\necho start\r\n"    # saved on Windows

# 1. Names that clash on a case-insensitive system
seen = {}
for name in files:
    key = name.lower()
    if key in seen:
        print("Name clash:", seen[key], "and", name)
    else:
        seen[key] = name

# 2. Windows line endings inside a shell script
crlf_count = run_sh.count("\r\n")
print("CRLF line endings:", crlf_count)

fixed = run_sh.replace("\r\n", "\n")
print("After the fix:", fixed.count("\r\n"))
print("First line now:", repr(fixed.splitlines(keepends=True)[0]))
```

What is new here:

* The script treats text and file names as **data** and checks them before the server ever sees them.
* `name.lower()` imitates a case-insensitive file system: two names with the same key would overwrite each other on
  Windows.
* `\r\n` is two characters. `repr` makes the hidden characters visible.
* The output is `Name clash: Utils.py and utils.py`, `CRLF line endings: 2`, `After the fix: 0` and
  `First line now: '#!/bin/bash\n'`.

## Common mistakes

* **Hard-coding paths.** `open("C:\\Users\\rina\\data.csv")` only works on one machine. Use relative paths or
  `pathlib.Path`.
* **Ignoring case.** Code that imports `Utils.py` as `utils` may work on Windows and fail on the Linux server.
  Always match the exact case.
* **Running everything as administrator / with `sudo`.** It hides permission problems until production, and one
  wrong command can damage the whole system. Use admin rights only for installing or configuring.
* **Confusing a program with a process.** Deleting `app.exe` does not stop a running copy; you must end the process.
* **Line-ending surprises.** A shell script saved with Windows CRLF line endings can fail on Linux with strange
  errors such as `bad interpreter`. Configure your editor (and Git) to use LF for such files.

## Try it yourself

Use your own computer and the programs above.

1. Add `"APP.py"` to the `files` list and run the worked example.
   *Expected:* one more line, `Name clash: app.py and APP.py`.
2. Run `whoami` in a terminal.
   *Expected:* your user name (on Windows it is shown as `computer\user`).
3. Run the lesson's first code example twice and compare the process IDs.
   *Expected:* every line is the same except, usually, `My process ID`.

When something behaves differently on another machine, check names, paths, line endings and permissions first.

## Mini assignment

1. Open your system's process viewer (Task Manager / Activity Monitor / `top`). Find the three processes using the
   most memory and write down their names.
2. Start a text editor twice and look for both processes in the list.
3. Run the code example above on your own computer. Write one sentence for each line of output explaining what it
   means.
4. Find out which user your account is (`whoami` works on all three systems) and whether it is an administrator.

## Summary

* The operating system shares the hardware between programs, offers them system calls, and enforces security.
* A **process** is a running copy of a program; every process belongs to a **user** with certain **permissions**.
* Windows, Linux and macOS differ in paths, case sensitivity, line endings, shells and admin accounts.
* Write portable code: use `pathlib`, match file-name case exactly, and do not run everything as admin.
* Next you will drive the operating system directly from the **command line**.
