---
id: fund-files
title: Working with Files
module: fund-files
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [fund-error-handling]
objectives:
  - Open text files for reading, writing and appending with the right mode.
  - Use the with statement so files are always closed.
  - Read a file all at once, line by line, and handle missing files.
  - Read and write simple CSV data with the csv module.
challenges: [fund-files-ch-line-stats]
projects: [fund-study-log]
quiz:
  - type: choice
    question: What does opening an existing file with mode "w" do?
    options: ["Adds to the end", "Erases its content first, then writes", "Opens it read-only", "Raises an error"]
    answer: 1
    explanation: '"w" truncates the file to zero length. Use "a" to append to the end instead.'
  - type: choice
    question: Why do we write `with open(...) as f:` instead of just `f = open(...)`?
    options:
      - "It is faster"
      - "with closes the file automatically, even if an error happens inside the block"
      - "open does not work without with"
      - "with makes the file read-only"
    answer: 1
    explanation: The with statement guarantees the file is closed and its data flushed to disk when the block ends.
  - type: output
    question: What does this print?
    code: |
      with open("demo.txt", "w") as f:
          f.write("one\n")
          f.write("two\n")
      with open("demo.txt") as f:
          lines = f.readlines()
      print(len(lines), lines[1].strip())
    answer: "2 two"
    explanation: Two lines were written, each ending with a newline. readlines returns a list of both lines.
  - type: choice
    question: Which exception does `open("missing.txt")` raise when the file does not exist?
    options: ["KeyError", "ValueError", "FileNotFoundError", "IndexError"]
    answer: 2
    explanation: Opening a missing file for reading raises FileNotFoundError.
  - type: output
    question: What does this print?
    code: |
      with open("log.txt", "w") as f:
          f.write("a\n")
      with open("log.txt", "a") as f:
          f.write("b\n")
      with open("log.txt") as f:
          print(f.read().split())
    answer: "['a', 'b']"
    explanation: The second open uses append mode, so "b" is added after "a" instead of replacing it.
  - type: output
    question: What does this print?
    code: |
      with open("answers.txt", "w") as f:
          f.write("yes\nno\nyes\n")
      count = 0
      with open("answers.txt") as f:
          for line in f:
              if line == "yes":
                  count += 1
      print(count)
    answer: "0"
    explanation: Every line read from the file still ends with a newline, so it is "yes\n", which is not equal to "yes". Compare line.strip() == "yes" and the count becomes 2.
  - type: choice
    question: A 2 GB log file must be searched for lines that contain the word ERROR. Which way of reading it is the best choice?
    options:
      - "content = f.read() and then search the string"
      - "lines = f.readlines() and then loop over the list"
      - "for line in f: and check each line as it arrives"
      - "Open the file in mode \"a\" so nothing can be lost"
    answer: 2
    explanation: read() and readlines() load the whole file into memory at once - 2 GB or more. Looping over the file object keeps only one line in memory at a time, so it works for a file of any size.
exercise:
  prompt: >
    The program saves three expenses to expenses.txt and should then read the file back and print the total. The
    reading part is wrong - it prints the raw text. Fix it so it prints `total 1350`.
  language: python
  starter: |
    expenses = [450, 700, 200]
    with open("expenses.txt", "w") as f:
        for amount in expenses:
            f.write(f"{amount}\n")

    with open("expenses.txt") as f:
        content = f.read()
    print("total", content)
  expectedOutput: "total 1350"
  hint: Loop over the file object line by line and add int(line) to a running total.
  solution: |
    expenses = [450, 700, 200]
    with open("expenses.txt", "w") as f:
        for amount in expenses:
            f.write(f"{amount}\n")

    total = 0
    with open("expenses.txt") as f:
        for line in f:
            total += int(line)
    print("total", total)
---

## Why it matters

Everything a program keeps in variables disappears the moment it stops. Save a to-do list in a list, close the
program, and the list is gone. **Files** let data outlive the program: settings, saved games, logs, exported
reports, the CSV your manager sends you every Monday. Even when you later store data in databases, you will still
read configuration files, write logs and import or export CSV and JSON every week. Doing it safely - not losing
data, not leaving files locked, not crashing on a missing file - is a basic professional skill.

## The simple explanation

`open(path, mode)` connects your program to a file and returns a **file object**. The mode says what you intend
to do:

| Mode | Meaning | If the file exists | If it does not |
|---|---|---|---|
| `"r"` (default) | read | read from the start | `FileNotFoundError` |
| `"w"` | write | **erased**, then written | created |
| `"a"` | append | add at the end | created |
| `"x"` | create | `FileExistsError` | created |

Always open files with a `with` block. When the block ends - normally or because of an error - Python closes the
file for you and makes sure everything you wrote is really saved:

```python
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Buy rice\n")
    f.write("Call Mum\n")

with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(line.strip())
```

Ways to read:

* `f.read()` - the whole file as one string.
* `for line in f:` - one line at a time (best for big files, uses little memory).
* `f.readlines()` - a list of all lines, each still ending with `"\n"`.

`write()` does **not** add a newline for you - include `"\n"` yourself. Passing `encoding="utf-8"` makes your
program behave the same on Windows, Linux and macOS and keeps Bangla or emoji text intact.

Paths like `"notes.txt"` are **relative**: they are resolved from the folder the program is running in (the
*current working directory*), not from the folder the script is stored in - a classic source of "file not found"
surprises.

## Real-world analogy

Opening a file is like borrowing a register from the school office. You ask for it in a specific way - to read
it, to start a fresh one (mode `"w"` throws the old pages away!), or to add new entries at the end (`"a"`). While
you hold it, others may have to wait. The `with` block is the rule "always return the register to the office
when you leave the room", applied automatically even if you leave in a hurry.

## Visual explanation

```text
  your program                   operating system                  disk
  +--------------+  open()     +------------------+              +------------+
  |  f = file    | ----------> |  file handle #3  | <----------> | notes.txt  |
  |  object      |  write()    |  buffer (memory) |   flush on   |            |
  |              | ----------> |  "Buy rice\n..." |   close()    |            |
  +--------------+  close()    +------------------+              +------------+

  with open(...) as f:      <- handle opened
      ...                   <- read / write
  # block ends              <- close() called for you, buffer written to disk
```

## Code example

```python
import csv

# 1. write a small CSV report
rows = [("name", "dept", "salary"),
        ("Nabila", "IT", 85000),
        ("Jamal", "HR", 52000),
        ("Priya", "IT", 91000)]
with open("staff.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerows(rows)

# 2. read it back as dictionaries
it_total = 0
with open("staff.csv", newline="", encoding="utf-8") as f:
    for record in csv.DictReader(f):
        print(record["name"], "-", record["dept"])
        if record["dept"] == "IT":
            it_total += int(record["salary"])
print("IT salaries:", it_total)

# 3. append to a log, then count its lines
for event in ["login", "upload", "logout"]:
    with open("app.log", "a", encoding="utf-8") as log:
        log.write(event + "\n")
with open("app.log", encoding="utf-8") as log:
    print("log lines:", len(log.readlines()))

# 4. a missing file is an expected problem - handle it
try:
    with open("settings.ini", encoding="utf-8") as f:
        print(f.read())
except FileNotFoundError:
    print("no settings file, using defaults")
```

## Step-by-step walkthrough

1. `csv.writer(f).writerows(rows)` turns each tuple into a comma-separated line and adds quotes if a value
   contains a comma. Writing CSV by hand with `",".join(...)` breaks on such values.
2. `newline=""` is what the `csv` module documentation asks for, so it can control line endings itself (otherwise
   Windows can end up with blank lines between rows).
3. `csv.DictReader` uses the header row as keys, so each record is a dictionary like
   `{"name": "Nabila", "dept": "IT", "salary": "85000"}`. Every value is a **string** - convert numbers yourself.
4. The log is opened in `"a"` mode three times; each run adds a line instead of replacing the file. Run the
   example twice and the count grows, which proves append mode keeps old data.
5. Opening a file that does not exist raises `FileNotFoundError`; catching it gives the program a sensible
   fallback instead of a crash.

Java's modern file API is similar in spirit; `try`-with-resources plays the role of `with`:

```java norun
Path path = Path.of("notes.txt");
Files.writeString(path, "Buy rice\nCall Mum\n");            // like mode "w"
List<String> lines = Files.readAllLines(path);               // like readlines()
try (BufferedReader in = Files.newBufferedReader(path)) {    // closed automatically
    String line;
    while ((line = in.readLine()) != null) System.out.println(line);
}
```

## Another worked example

Files that arrive from other people or other systems are rarely clean. Here a sales file has blank lines, a line
with a broken number and a line with a missing value. The program reads it **line by line**, adds up the sales per
city, writes a clean report to a second file and puts every line it could not understand into a third file - so
nothing is lost silently.

```python
# a messy input file, as it might arrive from another system
with open("sales_raw.txt", "w", encoding="utf-8") as f:
    f.write("Dhaka,1200\n\nChattogram,850\nKhulna,abc\nDhaka,300\n  \nSylhet\nChattogram,150\n")

totals = {}
problems = 0
with open("sales_raw.txt", encoding="utf-8") as src, \
     open("sales_errors.txt", "w", encoding="utf-8") as bad:
    for number, line in enumerate(src, start=1):
        line = line.strip()
        if not line:
            continue                          # skip blank lines
        try:
            city, amount = line.split(",")
            totals[city] = totals.get(city, 0) + int(amount)
        except ValueError:
            bad.write(f"line {number}: {line!r}\n")
            problems += 1

with open("sales_report.txt", "w", encoding="utf-8") as out:
    for city in sorted(totals):
        out.write(f"{city}: {totals[city]}\n")

with open("sales_report.txt", encoding="utf-8") as f:
    print(f.read(), end="")
print("problem lines:", problems)
with open("sales_errors.txt", encoding="utf-8") as f:
    print(f.read(), end="")
```

What is new here:

* **Two files in one `with`.** `with open(...) as src, open(...) as bad:` opens the input and the error file
  together and closes both when the block ends. The `\` at the end of the line only lets the statement continue on
  the next line.
* **Line numbers with `enumerate`.** `enumerate(src, start=1)` numbers the lines while reading them, so the error
  file can say exactly *where* the problem is - blank lines are counted too, which is why the bad lines are 4 and 7.
* **`strip()` before anything else.** It removes the `"\n"` and turns a line of spaces into an empty string, so
  `if not line: continue` skips both kinds of blank line.
* **One `try` for two kinds of bad line.** `"Sylhet".split(",")` gives one value where two are expected, and
  `int("abc")` cannot be converted - both raise `ValueError`, exactly as in the error-handling lesson. The bad line
  is written to `sales_errors.txt` and the loop carries on.
* The program prints `Chattogram: 1000`, `Dhaka: 1500`, `problem lines: 2`, `line 4: 'Khulna,abc'` and
  `line 7: 'Sylhet'`. `print(..., end="")` is used because the text read from the file already ends with a newline.

## Common mistakes

* **Using `"w"` when you meant `"a"`.** Mode `"w"` wipes the file the moment it is opened - even if you then write
  nothing. Double-check the mode before running code against real data.
* **Forgetting the newline.** `f.write("a"); f.write("b")` produces `ab` on one line.
* **Forgetting to strip.** Lines read from a file end with `"\n"`; `line == "yes"` is False for `"yes\n"`. Use
  `line.strip()` (or `rstrip("\n")`).
* **Not closing files.** Without `with`, data may stay in the buffer and never reach the disk if the program
  crashes. On Windows an open file can also block other programs.
* **Relative path confusion.** "It works in my IDE but not in the terminal" usually means the working directory
  differs. Print `os.getcwd()` to check, or build paths from `pathlib.Path(__file__).parent`.
* **Treating CSV numbers as numbers.** Everything read from a text file is a string until you convert it.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **Write, then read.** Write the numbers 1 to 5 to `numbers.txt`, one per line, using a loop. Then read the file
   line by line and print the sum. *Expected:* `15`.
2. **Write once, append three times.** Open `visits.txt` in mode `"w"` and write the line `start`. Then, in a loop
   that runs three times, open the same file in mode `"a"` and write the line `visit`. Finally read the file and
   print how many lines it has. *Expected:* `4`.
3. **Count words per line, and survive a missing file.** Write three lines to `poem.txt`: `the sun rises`,
   `birds sing in the morning` and `day begins`. Read it back and print the line number and the number of words of
   each line. Then try to open `missing.txt` and print `no such file` instead of crashing. *Expected:* `1: 3`,
   `2: 5`, `3: 2`, then `no such file`.

If a number is wrong, print each line with `repr(line)` - it shows the hidden `"\n"` and spaces that a normal
`print` does not let you see.

## Mini assignment

Build a tiny "habit tracker". Each run of the program appends today's habit result to `habits.csv` as
`date,habit,done` (use fixed sample values or a list of several days). Then the program reads the whole file
with `csv.DictReader` and prints, for each habit, how many days it was done. Make it survive a missing file on
the very first run, and check that running it twice adds rows instead of replacing them.

## Summary

* `open(path, mode)` with `"r"`, `"w"` (erases!), `"a"` (appends) or `"x"`; pass `encoding="utf-8"`.
* Always use `with open(...) as f:` so the file is closed even when errors happen.
* Read with `read()`, `for line in f` or `readlines()`; write with `write()` and add `"\n"` yourself.
* Use the `csv` module for CSV, and handle `FileNotFoundError` where a file may be missing.
* Next you will model real-world things as **objects**.
