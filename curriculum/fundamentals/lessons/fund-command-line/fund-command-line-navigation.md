---
id: fund-command-line-navigation
title: "Command Line Basics: Navigating and Managing Files"
module: fund-command-line
order: 1
difficulty: beginner
minutes: 35
language: bash
prerequisites: [fund-operating-systems]
objectives:
  - Open a terminal and read the prompt.
  - Move around the file system with pwd, ls / Get-ChildItem and cd.
  - Tell absolute paths from relative paths, including . and ..
  - Create, copy, move, rename and delete files and folders on Windows PowerShell and Linux/macOS bash.
challenges: [fund-command-line-ch-pipe-reading]
quiz:
  - type: choice
    question: You are in /home/rina/projects. Where are you after running `cd ..`?
    options: ["/home/rina/projects/..", "/home/rina", "/home", "/"]
    answer: 1
    explanation: .. means "the parent folder", one level up.
  - type: choice
    question: Which path is ABSOLUTE?
    options: ["docs/readme.md", "./app.py", "../notes.txt", "/var/log/syslog"]
    answer: 3
    explanation: An absolute path starts at the root (/ on Linux/macOS, a drive like C:\ on Windows). The others are relative to the current folder.
  - type: output
    question: "Python's pathlib follows the same rules as cd. What does this print?"
    code: |
      from pathlib import PurePosixPath
      here = PurePosixPath("/home/rina/projects")
      print(here.parent)
      print(here / "app" / "main.py")
    answer: |
      /home/rina
      /home/rina/projects/app/main.py
    explanation: parent is the same as cd .. and / joins a relative path onto the current one.
  - type: choice
    question: Which command deletes a folder AND everything inside it on Linux/macOS, without asking?
    options: ["rm folder", "rmdir folder", "rm -r folder", "del folder"]
    answer: 2
    explanation: "-r (recursive) makes rm go into the folder. Be careful: there is no recycle bin in the terminal."
  - type: choice
    question: "In PowerShell, which command is the equivalent of Linux `ls -a` (show hidden files too)?"
    options: ["Get-ChildItem -Force", "Get-Content", "Set-Location -Hidden", "dir /hidden"]
    answer: 0
    explanation: Get-ChildItem (alias ls or dir) lists items; -Force includes hidden and system items.
  - type: output
    question: This Python program uses the same path rules as the shell. What does it print?
    code: |
      import posixpath
      here = "/home/rina/projects/app"
      print(posixpath.normpath(posixpath.join(here, "../../notes.txt")))
    answer: "/home/rina/notes.txt"
    explanation: The first .. leaves app, the second leaves projects, and then notes.txt is looked up inside /home/rina.
  - type: choice
    question: "`report.txt` and `summary.txt` both exist. What happens when you run `mv report.txt summary.txt` in bash?"
    options:
      - "The two files are joined together"
      - "bash always asks you to confirm first"
      - "summary.txt is replaced by report.txt without any warning"
      - "Nothing, because the target already exists"
    answer: 2
    explanation: By default mv overwrites the target silently. Use mv -i when you want to be asked first.
---

## Why it matters

Graphical file explorers are friendly, but developers spend a large part of their day in a **terminal**: running
programs, installing packages, using Git, starting servers, connecting to remote Linux machines that have no screen
at all. Many tutorials, error messages and job tasks assume you can type `cd my-project` and `ls` without thinking.

The good news: you only need about fifteen commands to be comfortable, and they are almost the same idea on every
operating system. Once you know them, the terminal is faster than clicking - and it can be automated.

## The simple explanation

A **terminal** is a window where you type commands as text. The program inside it that reads and runs your
commands is called a **shell**:

* **Windows:** **PowerShell** (open "Terminal" or "PowerShell" from the Start menu).
* **Linux:** usually **bash** (open "Terminal").
* **macOS:** **zsh**, which behaves almost exactly like bash for everything in this lesson (open "Terminal").

The shell shows a **prompt** and waits:

```text
PS C:\Users\rina>          <- PowerShell: the folder you are in, then >
rina@laptop:~/projects$    <- bash: user@computer:folder$   (~ means your home folder)
```

Everything you do happens relative to your **current working directory** - the folder you are "standing in".

**Paths** describe where a file is:

* An **absolute path** starts from the very top: `/home/rina/notes.txt` or `C:\Users\rina\notes.txt`.
* A **relative path** starts from where you stand: `notes.txt`, `docs/notes.txt`.
* `.` means "this folder", `..` means "the parent folder", `~` means "my home folder" (works in both shells).

## Real-world analogy

Imagine walking through a large office building with a map. Your **current working directory** is the room you are
standing in. An **absolute path** is a full address - "Building A, floor 3, room 12" - that works from anywhere. A
**relative path** is a direction - "the room next door", "one floor up" (`..`). `cd` is walking, `ls` is looking
around the room, and `mkdir` is putting up a new wall to make a room.

## Visual explanation

```text
/  (root)                          C:\
+-- home                           +-- Users
|   +-- rina   <-- ~ (home)        |   +-- rina   <-- ~ (home)
|       +-- projects                       +-- projects
|           +-- app                             +-- app
|           |   +-- main.py                     |   +-- main.py
|           +-- notes.txt                       +-- notes.txt
+-- etc
+-- var

standing in projects:   app/main.py      -> relative path
                        ../              -> rina (one level up)
                        /home/rina/projects/notes.txt -> absolute path
```

## Code example

The same session in both shells, side by side. Read them row by row:

| Task | Windows PowerShell | Linux / macOS bash |
|---|---|---|
| Where am I? | `Get-Location` (alias `pwd`) | `pwd` |
| List files | `Get-ChildItem` (alias `ls`, `dir`) | `ls` / `ls -la` |
| Show hidden too | `Get-ChildItem -Force` | `ls -a` |
| Change folder | `Set-Location docs` (alias `cd`) | `cd docs` |
| Go up one level | `cd ..` | `cd ..` |
| Go home | `cd ~` | `cd` or `cd ~` |
| Make a folder | `New-Item -ItemType Directory app` (or `mkdir app`) | `mkdir app` / `mkdir -p a/b/c` |
| Make an empty file | `New-Item notes.txt` | `touch notes.txt` |
| Show a file | `Get-Content notes.txt` (alias `cat`) | `cat notes.txt` / `less notes.txt` |
| Copy | `Copy-Item a.txt b.txt` (alias `cp`) | `cp a.txt b.txt` |
| Copy a folder | `Copy-Item src dst -Recurse` | `cp -r src dst` |
| Move / rename | `Move-Item a.txt docs\` (alias `mv`) | `mv a.txt docs/` |
| Delete a file | `Remove-Item a.txt` (alias `rm`) | `rm a.txt` |
| Delete a folder | `Remove-Item app -Recurse` | `rm -r app` |
| Clear the screen | `Clear-Host` (alias `cls`, `clear`) | `clear` |

A first session in PowerShell:

```powershell norun
PS C:\Users\rina> mkdir practice
PS C:\Users\rina> cd practice
PS C:\Users\rina\practice> New-Item hello.txt
PS C:\Users\rina\practice> Set-Content hello.txt "my first file"
PS C:\Users\rina\practice> Get-Content hello.txt
my first file
PS C:\Users\rina\practice> Copy-Item hello.txt backup.txt
PS C:\Users\rina\practice> ls
PS C:\Users\rina\practice> cd ..
```

The same in bash:

```bash norun
rina@laptop:~$ mkdir practice
rina@laptop:~$ cd practice
rina@laptop:~/practice$ echo "my first file" > hello.txt
rina@laptop:~/practice$ cat hello.txt
my first file
rina@laptop:~/practice$ cp hello.txt backup.txt
rina@laptop:~/practice$ ls -l
rina@laptop:~/practice$ cd ..
```

Programs see the same file system. This Python snippet does the "where am I / what is here" part:

```python
from pathlib import Path

here = Path.cwd()                       # like pwd
print("I am in:", here.name or here)
print("Parent :", here.parent)          # like cd ..
count = sum(1 for _ in here.iterdir())  # like ls, but counting
print("Items here:", count)
```

## Step-by-step walkthrough

1. `mkdir practice` creates a new folder inside the current one. Nothing is printed when it works - in the terminal,
   **silence usually means success**.
2. `cd practice` moves you inside it; notice that the prompt changes to show the new folder.
3. `New-Item hello.txt` (PowerShell) or the `>` redirect (bash) creates the file. `Set-Content` / `echo ... >` writes
   text into it. Careful: `>` *replaces* the file's content; `>>` appends.
4. `Get-Content` / `cat` prints the file. For long files on Linux use `less` (press `q` to quit).
5. `Copy-Item` / `cp` copies; the original stays. `Move-Item` / `mv` moves, and is also how you **rename**:
   `mv old.txt new.txt`.
6. `ls -l` shows details: size, date and (on Linux/macOS) permissions, which you will learn in the next lesson.
7. `cd ..` goes back up to the parent folder.

Two habits that make you fast:

* **Tab completion.** Type `cd pra` and press **Tab** - the shell completes `practice`. Press it again to cycle.
* **History.** Press the **Up arrow** to bring back previous commands instead of retyping them.

Names with spaces need quotes: `cd "My Documents"`. Better still, avoid spaces in project folder names - use
`my-project`.

## Another worked example

Your downloads folder is a mess, and you want to sort it into `images` and `docs` without the mouse. You build a
practice folder first, so nothing real can be damaged.

```bash norun
mkdir -p tidy-demo/downloads tidy-demo/sorted/images tidy-demo/sorted/docs
cd tidy-demo/downloads
touch cat.jpg dog.jpg bill.pdf notes.pdf
ls                          # look before you move
mv *.jpg ../sorted/images/
mv *.pdf ../sorted/docs/
ls                          # now empty: prints nothing
cd ../sorted
ls images
ls docs
cp -r docs docs-backup      # copy the whole folder
ls
cd ../..
rm -r tidy-demo             # remove the practice folder
```

What is new here:

* `mkdir -p` creates several nested folders in one command, including the parents that do not exist yet.
* `*` is a **wildcard**: `*.jpg` means every name that ends in `.jpg`, so one `mv` moves many files.
* `../sorted/images/` is a relative path that goes up one level and then down another branch.
* Run `ls` before a wildcard `mv` or `rm`, so you know which files will match.
* The first `ls` shows `bill.pdf  cat.jpg  dog.jpg  notes.pdf`, the second shows nothing, `ls images` shows
  `cat.jpg  dog.jpg`, `ls docs` shows `bill.pdf  notes.pdf`, and the last `ls` shows `docs  docs-backup  images`.

## Common mistakes

* **Running a command in the wrong folder.** Before `rm` or `git init`, check where you are with `pwd`.
* **Deleting forever.** `rm` and `Remove-Item` skip the recycle bin. Double-check before using `-r` / `-Recurse`,
  and never copy-paste `rm -rf` commands you do not understand.
* **Mixing separators.** PowerShell accepts both `\` and `/`, but bash only understands `/`. Prefer `/` in scripts
  and docs.
* **Forgetting quotes around spaces.** `cd My Documents` is read as two arguments and fails.
* **Typing cmd.exe commands in bash.** `dir` and `del` are Windows commands; on Linux use `ls` and `rm`.
* **Thinking nothing happened.** No output does not mean failure; check with `ls`.

## Try it yourself

Work in a new practice folder, never in a folder with real files.

1. Create `drill/a/b` with one command, go into `b`, then return to `drill` with one command.
   *Expected:* `pwd` ends in `drill/a/b` first and in `drill` afterwards.
2. In `drill`, create `one.txt` and `two.txt`, then move both into `a` using a wildcard.
   *Expected:* `ls a` shows `b`, `one.txt` and `two.txt`.
3. From inside `drill/a/b`, show the content of a file in `drill/a` using a relative path, after writing `hello`
   into `one.txt`.
   *Expected:* `cat ../one.txt` prints `hello`.

Say the full path of where you are before every command that changes or deletes something.

## Mini assignment

In the terminal of your own computer, without using the mouse:

1. Create this structure inside your home folder: `bap-practice/notes/` and `bap-practice/code/`.
2. Create `bap-practice/notes/today.txt` containing one sentence about what you learned.
3. Copy it to `bap-practice/code/today-copy.txt`, then rename the copy to `summary.txt`.
4. List both folders to prove it worked, then delete the whole `bap-practice` folder with one command.
5. Do it once in PowerShell and once in bash (use WSL, Git Bash, a Mac or a Linux machine) if you can.

## Summary

* A terminal runs a **shell** (PowerShell, bash, zsh) that executes text commands in a current working directory.
* Absolute paths start at the root; relative paths start where you are. `.` is here, `..` is up, `~` is home.
* Core moves: `pwd`, `ls`, `cd`, `mkdir`, `cat`, `cp`, `mv`, `rm` - PowerShell has full names plus the same short
  aliases.
* Use Tab completion and the Up arrow; check `pwd` before destructive commands.
* Next: searching, pipes, permissions and environment variables.
