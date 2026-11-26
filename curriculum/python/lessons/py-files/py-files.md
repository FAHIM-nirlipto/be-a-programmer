---
id: py-files
title: Working with Files and pathlib
module: py-files
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [py-exceptions]
objectives:
  - Read and write text files safely with open() inside a with block and an explicit encoding.
  - Choose the right file mode - r, w, a, x - and know what each does to existing data.
  - Use pathlib.Path to build paths, check existence, list folders and read or write whole files.
  - Process large files line by line and handle FileNotFoundError.
challenges: [py-files-ch-notes-report]
quiz:
  - type: choice
    question: What does opening an existing file with mode "w" do?
    options:
      - "Adds new text at the end"
      - "Erases the existing content immediately, then writes"
      - "Raises an error because the file exists"
      - "Opens it read-only"
    answer: 1
    explanation: "\"w\" truncates the file. Use \"a\" to append, or \"x\" to fail if the file already exists."
  - type: output
    question: What does this print?
    code: |
      from pathlib import Path
      p = Path("reports") / "2026" / "sales.csv"
      print(p.name, p.suffix, p.stem)
    answer: "sales.csv .csv sales"
    explanation: The / operator joins path parts. name is the last part, suffix the extension, stem the name without extension.
  - type: choice
    question: Why do we open files with `with open(...) as f:`?
    options:
      - "It makes reading faster"
      - "The file is closed automatically when the block ends, even if an exception happens"
      - "It is required to read binary files"
      - "It creates a backup of the file"
    answer: 1
    explanation: The with statement uses the file as a context manager, guaranteeing that close() is called.
  - type: output
    question: What does this print?
    code: |
      from pathlib import Path
      Path("demo.txt").write_text("a\nb\nc\n", encoding="utf-8")
      with open("demo.txt", encoding="utf-8") as f:
          lines = [line.rstrip("\n") for line in f]
      print(lines)
    answer: "['a', 'b', 'c']"
    explanation: Iterating a file yields lines including the newline character; rstrip("\n") removes it.
exercise:
  prompt: >
    Write the three tasks to `tasks.txt` (one per line), then read the file back and print the number of lines in
    the form `3 tasks saved`. The starter writes everything on one line.
  language: python
  starter: |
    from pathlib import Path

    tasks = ["buy milk", "call mum", "learn pathlib"]
    path = Path("tasks.txt")
    path.write_text("".join(tasks), encoding="utf-8")
    count = len(path.read_text(encoding="utf-8").splitlines())
    print(f"{count} tasks saved")
  expectedOutput: "3 tasks saved"
  hint: Join the tasks with a newline character "\n" so that each task ends up on its own line.
  solution: |
    from pathlib import Path

    tasks = ["buy milk", "call mum", "learn pathlib"]
    path = Path("tasks.txt")
    path.write_text("\n".join(tasks) + "\n", encoding="utf-8")
    count = len(path.read_text(encoding="utf-8").splitlines())
    print(f"{count} tasks saved")
---

## Why it matters

Variables disappear when a program ends. Files are how programs remember things between runs and exchange data with
other programs and people: logs, configuration, reports, exports, uploaded documents. A large part of automation
work - "rename these photos", "combine these 40 reports", "find every error in last night's logs" - is file handling.
Doing it carelessly loses data (opening a file in the wrong mode erases it) or breaks on other machines (hard-coded
Windows paths, wrong text encoding).

## The simple explanation

**Opening a file** gives you a file object:

```python norun
with open("notes.txt", "r", encoding="utf-8") as f:
    content = f.read()
```

* The `with` block **closes the file automatically** when it ends - even after an error. Always use it.
* Always pass `encoding="utf-8"` for text. Without it, Python uses the operating system's default, which differs
  between Windows and Linux and breaks non-English text.

**Modes:**

| Mode | Meaning | If the file exists | If it does not |
|---|---|---|---|
| `"r"` (default) | read text | read from start | `FileNotFoundError` |
| `"w"` | write text | **erased first** | created |
| `"a"` | append text | write at the end | created |
| `"x"` | exclusive create | `FileExistsError` | created |
| add `"b"` | binary (`"rb"`, `"wb"`) | for images, PDFs, zips | |

**Reading:** `f.read()` returns everything as one string; `for line in f:` reads one line at a time (memory-friendly
for huge files); each line keeps its `"\n"`, so use `line.rstrip("\n")` or `line.strip()`.

**Writing:** `f.write(text)` writes exactly what you give it - add `"\n"` yourself. `print(..., file=f)` is a
convenient alternative that adds the newline.

**pathlib** is the modern way to handle paths (Python 3.4+, the default choice today):

* `Path("data") / "2026" / "sales.csv"` joins parts with the right separator for the operating system.
* `p.exists()`, `p.is_file()`, `p.is_dir()`, `p.name`, `p.stem`, `p.suffix`, `p.parent`.
* `p.read_text(encoding="utf-8")` and `p.write_text(text, encoding="utf-8")` read or write a whole file in one call.
* `p.mkdir(parents=True, exist_ok=True)` creates folders; `p.iterdir()` lists a folder; `p.glob("*.csv")` finds
  files by pattern; `p.unlink()` deletes a file.

Relative paths are resolved against the **current working directory** - the folder the program was started from,
not necessarily the folder the script lives in. `Path.cwd()` shows it.

## Real-world analogy

A file is a notebook in a library. `open(..., "r")` borrows it to read; `"a"` borrows it to add notes on the next
empty page; `"w"` is borrowing it and tearing out all the pages before writing - useful for a fresh copy,
catastrophic by accident. The `with` block is the library's rule that every borrowed notebook goes back on the
shelf when you leave the room, even if you leave in a hurry. `pathlib` is the library catalogue that knows where
every shelf is, on any branch, whatever the local numbering system.

## Visual explanation

```text
  working directory: /home/rina/project
  |
  |-- main.py
  `-- data/
      |-- notes.txt        Path("data") / "notes.txt"
      `-- archive/         Path("data/archive").mkdir(parents=True, exist_ok=True)

  with open(path, "a", encoding="utf-8") as f:
      f.write("new line\n")      <- file is open
                                 <- block ends -> file closed automatically
```

## Code example

The program below creates its own files in the current folder, so it can run anywhere:

```python
from pathlib import Path

folder = Path("diary")
folder.mkdir(exist_ok=True)

entry = folder / "2026-11-19.txt"
entry.write_text("Learned about files.\n", encoding="utf-8")

with open(entry, "a", encoding="utf-8") as f:
    f.write("Practised pathlib.\n")
    print("Wrote with print() too.", file=f)

print(entry.read_text(encoding="utf-8"), end="")

with open(entry, encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        print(f"{number}: {line.rstrip()}")

(folder / "2026-11-20.txt").write_text("Learned JSON.\n", encoding="utf-8")
for path in sorted(folder.glob("*.txt")):
    print(path.name, path.stat().st_size, "bytes")

missing = folder / "2020-01-01.txt"
try:
    missing.read_text(encoding="utf-8")
except FileNotFoundError:
    print("No entry for", missing.stem)

print("exists?", entry.exists(), "| suffix:", entry.suffix, "| parent:", entry.parent.name)
```

## Step-by-step walkthrough

1. `folder.mkdir(exist_ok=True)` creates the `diary` folder, and does not complain if it is already there.
2. `folder / "2026-11-19.txt"` builds a `Path`. On Windows it prints with `\`, on Linux with `/` - you never need to
   care.
3. `write_text` creates (or overwrites) the file with one line.
4. Opening with `"a"` appends two more lines. `print(..., file=f)` writes to the file instead of the screen.
5. `read_text` returns the whole content; `end=""` avoids a double blank line because the content already ends in a
   newline.
6. Iterating over the file object yields one line at a time; `enumerate(f, start=1)` gives line numbers.
7. `folder.glob("*.txt")` finds both diary files; `sorted` makes the order predictable; `stat().st_size` is the size
   in bytes.
8. Reading a non-existent file raises `FileNotFoundError`, which we handle with a friendly message.
9. Path properties: `exists()`, `suffix` (`.txt`) and `parent` (the `diary` folder).

## Common mistakes

* **Opening with `"w"` when you meant `"a"`.** The old content is gone instantly. Use `"x"` when you must never
  overwrite.
* **Forgetting `encoding="utf-8"`.** Works on your machine, fails on a colleague's with `UnicodeDecodeError`.
* **Forgetting newlines.** `f.write("a")` followed by `f.write("b")` writes `ab`.
* **Not closing files** (no `with`). Data may not be flushed to disk, and Windows keeps the file locked.
* **Building paths with `+` and hard-coded `\`.** Use `Path` and `/`.
* **Assuming the working directory is the script's folder.** Use `Path(__file__).parent / "data.txt"` for files
  that live next to the script.
* **`f.read()` on a 5 GB log file.** Iterate line by line instead.

## Mini assignment

Write `log_tool.py` that creates a `logs/app.log` file containing ten lines of fake log messages with levels
`INFO`, `WARNING` and `ERROR`. Then read the file line by line, count how many lines each level has, write only the
`ERROR` lines to `logs/errors.log`, and print a summary. Run it twice: what happens to `app.log` with `"w"`, and what
would happen with `"a"`? Make the program refuse to overwrite `errors.log` by using mode `"x"` and handling
`FileExistsError`.

## Summary

* Use `with open(path, mode, encoding="utf-8") as f:` - the file closes automatically.
* `"r"` reads, `"w"` erases then writes, `"a"` appends, `"x"` creates only; add `"b"` for binary data.
* Iterate a file object to process big files line by line; strip the trailing newline.
* `pathlib.Path` joins paths with `/`, inspects them, and reads or writes whole files with `read_text`/`write_text`.
* Relative paths depend on the current working directory; handle `FileNotFoundError` gracefully.
