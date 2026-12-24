---
id: fund-command-line-power-tools
title: "Command Line Power Tools: Search, Pipes, Permissions and Environment Variables"
module: fund-command-line
order: 2
difficulty: beginner
minutes: 40
language: bash
prerequisites: [fund-command-line-navigation]
objectives:
  - Search inside files and find files by name in PowerShell and bash.
  - Chain commands with pipes and redirect output into files.
  - Read Linux/macOS permission strings such as -rwxr-xr-- and change them with chmod.
  - Read and set environment variables, and explain what PATH does.
challenges: [fund-command-line-ch-pipe-reading]
quiz:
  - type: choice
    question: "What does the | (pipe) symbol do in `cat app.log | grep ERROR`?"
    options:
      - "Runs both commands at the same time on different files"
      - "Sends the output of the first command as the input of the second"
      - "Saves the output into a file called grep"
      - "Comments out the rest of the line"
    answer: 1
    explanation: A pipe connects the output of one command to the input of the next, like a water pipe between two machines.
  - type: choice
    question: A file shows the permissions -rw-r--r--. Who may WRITE to it?
    options: ["Everyone", "Only the owner", "The owner and the group", "Nobody"]
    answer: 1
    explanation: "The three groups are owner (rw-), group (r--) and others (r--). Only the owner has w."
  - type: output
    question: This Python program imitates `grep -c ERROR` (count matching lines). What does it print?
    code: |
      lines = ["INFO start", "ERROR disk full", "INFO retry", "ERROR disk full", "error lowercase"]
      print(sum(1 for line in lines if "ERROR" in line))
    answer: "2"
    explanation: Matching is case-sensitive, like grep without -i, so "error lowercase" does not count.
  - type: choice
    question: You installed a tool but the shell says "command not found". What is the most likely cause?
    options:
      - "The tool's folder is not listed in the PATH environment variable"
      - "The keyboard layout is wrong"
      - "The file system is full"
      - "You need to delete the tool and reboot twice"
    answer: 0
    explanation: The shell only looks for programs in the folders listed in PATH. Add the folder (or reopen the terminal after installing) and it works.
  - type: choice
    question: "Which line appends text to log.txt instead of overwriting it?"
    options: ['echo "done" > log.txt', 'echo "done" >> log.txt', 'echo "done" | log.txt', 'echo "done" < log.txt']
    answer: 1
    explanation: "> replaces the file's content; >> adds to the end. This works in both bash and PowerShell."
  - type: output
    question: This Python program imitates `sort | uniq -c`. What does it print?
    code: |
      from collections import Counter
      for name, count in sorted(Counter(["rina", "karim", "rina"]).items()):
          print(count, name)
    answer: |
      1 karim
      2 rina
    explanation: Counter counts repeated items, and sorted puts the names in alphabetical order, so karim comes first.
  - type: choice
    question: "`app.py` must use one database on your laptop and another on the server, with the same code. What is the usual solution?"
    options:
      - "Keep two copies of the code"
      - "Read the database address from an environment variable"
      - "Edit the file by hand on the server after every change"
      - "Put both passwords in the Git repository"
    answer: 1
    explanation: The code stays the same, and each machine supplies its own settings through environment variables.
exercise:
  prompt: >
    This program imitates the pipeline `cat app.log | grep ERROR | sort | uniq` - it should print each distinct
    ERROR line once, in alphabetical order. Right now it prints every line. Fix it so the output is exactly the
    two distinct error lines, sorted.
  language: python
  starter: |
    log = [
        "INFO server started",
        "ERROR disk full",
        "INFO user login",
        "ERROR timeout on db",
        "ERROR disk full",
    ]
    for line in log:
        print(line)
  expectedOutput: |
    ERROR disk full
    ERROR timeout on db
  hint: Keep only lines that start with ERROR (the grep step), turn them into a set (uniq), then sort them.
  solution: |
    log = [
        "INFO server started",
        "ERROR disk full",
        "INFO user login",
        "ERROR timeout on db",
        "ERROR disk full",
    ]
    errors = [line for line in log if "ERROR" in line]
    for line in sorted(set(errors)):
        print(line)
---

## Why it matters

In the previous lesson you learned to walk around the file system. Real work asks harder questions: *Which of
these 400 log files mention "timeout"? How many users signed up today? Why can't the server run my script? Why
does `python` work in one window but not another?*

The answers come from four ideas that every developer uses daily: **searching**, **pipes and redirection**,
**permissions**, and **environment variables**. They also explain many confusing errors you will meet when you
install Java, Python or Node for the first time.

## The simple explanation

**Searching** comes in two flavours: finding text *inside* files, and finding files *by name*.

**Pipes (`|`)** connect small commands into a chain. Each command does one small job; the pipe feeds one command's
output into the next one's input. **Redirection** sends output into a file: `>` overwrites, `>>` appends.

**Permissions** decide who may **r**ead, **w**rite or e**x**ecute (run) a file. Linux and macOS show them as a
10-character string; Windows uses access-control lists you usually manage through the file's *Properties*
window or `icacls`.

**Environment variables** are named settings that every process inherits from the shell that started it, such as
`PATH` (where to look for programs), `HOME` / `USERPROFILE` (your home folder) or `JAVA_HOME`. Programs read them to
find configuration - including secrets such as database passwords, which should never be written into code.

## Real-world analogy

A pipe is a **factory conveyor belt**. The first worker unpacks boxes (`cat`), the second throws away everything
that is not red (`grep red`), the third lines them up by size (`sort`), and the last counts them (`wc -l`). No
worker needs to know the others exist - they just take from the belt and put back on it.

Environment variables are the **sticky notes on the fridge** of a shared house: "Wi-Fi password is...", "Bins go
out on Tuesday". Everyone who lives there (every process started from that shell) can read them, and a child who
moves out takes a photocopy of the notes with them.

## Visual explanation

```text
 cat app.log  --->  grep ERROR  --->  sort  --->  uniq -c  --->  screen
 (all lines)       (only ERROR)     (in order)   (count repeats)

 Permission string on Linux/macOS:

   -  rwx  r-x  r--
   |   |    |    |
   |   |    |    +-- others : read only
   |   |    +------- group  : read + execute
   |   +------------ owner  : read + write + execute
   +---------------- type   : - file, d directory, l link

   as numbers: r=4 w=2 x=1  ->  rwx=7  r-x=5  r--=4  ->  chmod 754
```

## Code example

### Searching

| Task | Windows PowerShell | Linux / macOS bash |
|---|---|---|
| Text inside one file | `Select-String "ERROR" app.log` | `grep "ERROR" app.log` |
| Ignore upper/lower case | `Select-String "error" app.log` (case-insensitive by default) | `grep -i "error" app.log` |
| Search all files in folders | `Get-ChildItem -Recurse *.py \| Select-String "TODO"` | `grep -rn "TODO" --include="*.py" .` |
| Find files by name | `Get-ChildItem -Recurse -Filter "*.log"` | `find . -name "*.log"` |
| Count lines | `(Get-Content app.log).Count` | `wc -l app.log` |
| First / last lines | `Get-Content app.log -TotalCount 5` / `-Tail 5` | `head -n 5 app.log` / `tail -n 5 app.log` |
| Follow a growing log | `Get-Content app.log -Wait -Tail 10` | `tail -f app.log` |

### Pipes and redirection

```bash norun
# How many distinct IP addresses visited the site? (first column of the access log)
cut -d' ' -f1 access.log | sort | uniq | wc -l

# The 3 most common errors, saved into a report file
grep ERROR app.log | sort | uniq -c | sort -rn | head -n 3 > top-errors.txt
```

```powershell norun
# PowerShell pipes pass objects, not plain text, so you can ask for properties
Get-ChildItem -Recurse -Filter *.log | Sort-Object Length -Descending | Select-Object -First 3 Name, Length

# Save matching lines, then append a footer line
Select-String "ERROR" app.log | Out-File errors.txt
"--- end of report ---" >> errors.txt
```

### Permissions

```bash norun
ls -l deploy.sh            # -rw-r--r--  1 rina staff  120 deploy.sh
./deploy.sh                # bash: ./deploy.sh: Permission denied
chmod +x deploy.sh         # add the execute bit
chmod 750 deploy.sh        # owner rwx, group r-x, others nothing
sudo chown www-data app/   # change the owner (needs admin rights)
```

On Windows, a file runs because of its extension (`.exe`, `.ps1`). PowerShell may block scripts with an *execution
policy*; `Get-ExecutionPolicy` shows it, and `icacls file.txt` shows the access list.

### Environment variables

| Task | Windows PowerShell | Linux / macOS bash |
|---|---|---|
| Read one | `$env:PATH` | `echo $PATH` |
| List all | `Get-ChildItem Env:` | `env` or `printenv` |
| Set for this session | `$env:APP_MODE = "dev"` | `export APP_MODE=dev` |
| Set permanently | System settings, or `[Environment]::SetEnvironmentVariable(...)` | add `export ...` to `~/.bashrc` / `~/.zshrc` |
| Find a program on PATH | `Get-Command python` | `which python` |

Your Python program reads them like this:

```python
import os

mode = os.environ.get("APP_MODE", "production")   # default when not set
print("Running in", mode, "mode")

path_entries = os.environ.get("PATH", "").split(os.pathsep)
print("PATH lists", len(path_entries), "folders; the first is", path_entries[0])
```

## Step-by-step walkthrough

1. `cut -d' ' -f1 access.log` keeps only the first space-separated column (the IP address) of every line.
2. `sort` puts identical lines next to each other - `uniq` only removes *neighbouring* duplicates, so sorting first
   is essential.
3. `uniq -c` collapses repeats and prefixes a count; `sort -rn` sorts those counts as numbers, largest first;
   `head -n 3` keeps the top three; `> top-errors.txt` writes the result into a file instead of the screen.
4. In PowerShell the pipe carries **objects**: `Sort-Object Length` can sort files by their real size property
   without you cutting text apart.
5. `Permission denied` on `./deploy.sh` means the file lacks the **x** bit. `chmod +x` adds it; `chmod 750` sets
   all three groups at once using the 4-2-1 numbers.
6. `os.environ.get("APP_MODE", "production")` reads a variable with a safe default. Run `export APP_MODE=dev`
   (or `$env:APP_MODE = "dev"`) first and the program changes behaviour **without editing the code**. That is how
   the same app runs differently on your laptop and on a server.
7. `PATH` is a list of folders separated by `:` on Linux/macOS and `;` on Windows (`os.pathsep`). When you type
   `python`, the shell checks each folder in order and runs the first match.

## Another worked example

A web server's access log has one line per request: the IP address, the path and the status code. Users report
errors, and you must find out which pages fail and who is calling the most.

```bash norun
# Create a small practice log
printf '%s\n' \
  '10.0.0.1 /home 200' \
  '10.0.0.2 /login 500' \
  '10.0.0.1 /cart 200' \
  '10.0.0.3 /login 500' \
  '10.0.0.1 /login 200' \
  '10.0.0.2 /pay 500' > access.log

echo "Failed requests:"
grep -c ' 500$' access.log

echo "Failing pages:"
grep ' 500$' access.log | awk '{print $2}' | sort | uniq -c | sort -rn

echo "Busiest address:"
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -n 1
```

What is new here:

* `printf '%s\n' ... > access.log` writes one line per argument, a quick way to make test data. A `\` at the end of
  a line continues the command on the next line.
* `' 500$'` is a pattern: `$` means "end of the line", so only the status column can match.
* `awk '{print $2}'` prints the second column of every line.
* The same `sort | uniq -c | sort -rn` chain answers two different questions.
* The output shows `3` failed requests, then `2 /login` and `1 /pay`, and the busiest address is `3 10.0.0.1`
  (`uniq -c` puts some spaces before each count).

## Common mistakes

* **"command not found" after installing something.** Open a *new* terminal (environment variables are copied when
  a shell starts) and check that the install folder is in `PATH`.
* **`chmod 777` to "fix" a permission error.** It gives everyone full control. Give the minimum: usually `644` for
  files and `755` for scripts and folders.
* **Overwriting with `>` by accident.** `sort data.txt > data.txt` empties the file before `sort` reads it. Write to
  a new file instead.
* **Putting secrets in code.** Passwords and API keys belong in environment variables (or a secret manager), never
  in a Git repository.
* **Expecting `export` to last forever.** It only affects the current shell and its children. Close the window and
  it is gone unless you add it to your shell profile.
* **Forgetting quotes in search patterns.** `grep error log*.txt` is fine, but `grep two words file` searches for
  `two` in files named `words` and `file`. Quote multi-word patterns.

## Try it yourself

Create the practice log from the worked example and answer each question with one command line.

1. Print only the successful requests (status `200`).
   *Expected:* three lines, all from `10.0.0.1`.
2. Count the distinct IP addresses.
   *Expected:* `3`.
3. Save the lines that mention `/login` into `login.log`, then count the lines in that file.
   *Expected:* `3`.

Build a long pipeline one step at a time, and look at the output after every step.

## Mini assignment

1. Create a file with ten lines of fake log messages (some `INFO`, some `ERROR`, some repeated).
2. Using one pipeline in bash **and** one in PowerShell, print each distinct `ERROR` message with how many times it
   appears.
3. Save the result into `report.txt`, then append the line `checked by <your name>` with `>>`.
4. On Linux/macOS (or WSL), write a two-line script `hello.sh`, try to run it with `./hello.sh`, read the error, and
   fix it with `chmod`.
5. Set an environment variable `GREETING` in your shell and write a Python program that prints it, with a default
   value when it is missing.

## Summary

* Search text with `grep` / `Select-String`; find files with `find` / `Get-ChildItem -Recurse -Filter`.
* `|` chains small commands; `>` overwrites a file, `>>` appends. Bash pipes text, PowerShell pipes objects.
* Linux/macOS permissions are `rwx` for owner, group and others (4-2-1); change them with `chmod`, owners with
  `chown`. Grant the least needed.
* Environment variables configure processes; `PATH` decides which programs the shell can find.
* Next you will meet the editors and IDEs where you will spend most of your coding time.
