---
id: fund-git-basics
title: "Git Basics: Saving Your Work in Snapshots"
module: fund-git
order: 1
difficulty: beginner
minutes: 40
language: bash
prerequisites: [fund-command-line-navigation]
objectives:
  - Explain what version control is and why every team uses it.
  - Describe the three areas of Git - working directory, staging area and repository.
  - Use git init, status, add, commit, log and diff in a real project.
  - Keep junk and secrets out of the repository with a .gitignore file.
challenges: [fund-git-ch-which-command]
quiz:
  - type: choice
    question: You changed app.py. Which command moves that change into the staging area?
    options: ["git commit app.py", "git add app.py", "git stage --now", "git push app.py"]
    answer: 1
    explanation: git add puts the current version of the file into the staging area; git commit then saves everything staged as one snapshot.
  - type: choice
    question: What does `git status` do?
    options:
      - "Uploads your work to GitHub"
      - "Shows which files are modified, staged or untracked - it changes nothing"
      - "Deletes untracked files"
      - "Creates a new commit"
    answer: 1
    explanation: status is read-only. Run it often - it also suggests the next command you probably want.
  - type: output
    question: "git diff marks removed lines with - and added lines with +. This Python program uses the same idea. What does it print?"
    code: |
      old = ["print('Hello')", "print('Bye')"]
      new = ["print('Hello')", "print('See you')"]
      for a, b in zip(old, new):
          if a != b:
              print("-" + a)
              print("+" + b)
    answer: |
      -print('Bye')
      +print('See you')
    explanation: Only the second line differs, so only it is shown as one removal and one addition - exactly how git diff reports a changed line.
  - type: choice
    question: Which line in a .gitignore file stops every .log file from being committed?
    options: ["ignore .log", "*.log", "!*.log", "/log/*.txt"]
    answer: 1
    explanation: "* matches any name, so *.log matches every file ending in .log. A leading ! would re-include files instead."
  - type: choice
    question: Which is the most professional commit message?
    options: ["stuff", "fixed it!!!", "Add email validation to the signup form", "changes 2"]
    answer: 2
    explanation: A good message says what the commit does, in the imperative mood, so a teammate understands it from the log alone.
  - type: output
    question: "A .gitignore decides which files Git offers to track. This Python program imitates one that ignores .log and .pyc files. What does it print?"
    code: |
      ignored = [".log", ".pyc"]
      files = ["app.py", "debug.log", "notes.txt", "app.pyc", "server.log"]
      kept = 0
      for name in files:
          skip = False
          for ending in ignored:
              if name.endswith(ending):
                  skip = True
          if not skip:
              print("track", name)
              kept += 1
      print(kept, "of", len(files))
    answer: |
      track app.py
      track notes.txt
      2 of 5
    explanation: "debug.log and server.log end in .log, app.pyc ends in .pyc, so all three are skipped. Note that app.py is kept - .py is not the same ending as .pyc. Only app.py and notes.txt remain."
  - type: choice
    question: You run `git add app.py`, then change app.py again, then run `git commit -m "Update app"` without another add. Which version of app.py is in the commit?
    options:
      - "The newest version, because commit always saves the file as it is on disk"
      - "The version as it was when you ran git add - the later edit stays uncommitted in the working directory"
      - "Neither - Git refuses to commit a file that changed after staging"
      - "Both versions, as two separate commits"
    answer: 1
    explanation: git add copies the file's content at that moment into the staging area, and commit saves only what is staged. The later edit is still shown as modified by git status until you add and commit it too.
---

## Why it matters

Without version control, projects end up with folders like `final`, `final2`, `final-really-final` and
`final-fixed-USE-THIS`. Nobody knows which one is current, what changed between them, or how to get back
yesterday's working version after a bad edit.

**Git** solves this. It records snapshots of your project, lets you see exactly what changed and when, and makes it
possible for many people to work on the same code without overwriting each other. Every software company uses it,
almost every job advert lists it, and your portfolio on GitHub is built on it. It is the single most important tool
in this stage.

## The simple explanation

**Version control** means keeping the full history of your files. **Git** is the version-control system almost
everyone uses. It is free, runs locally on your computer and does not need the internet. (**GitHub** is a website
that hosts Git repositories online - that is the third lesson of this module.)

Core words:

* **Repository (repo)** - a project folder whose history Git tracks. The history lives in a hidden `.git` folder.
* **Commit** - one saved snapshot of the project, with a message, an author, a date and a unique ID (a *hash* such
  as `3f9a2c1`).
* **Working directory** - the files as you see and edit them right now.
* **Staging area (index)** - a waiting room where you put the changes you want in the *next* commit.
* **Tracked / untracked** - whether Git is already watching a file.

The basic rhythm of a developer's day is: **edit -> `git add` -> `git commit`**, over and over, in small steps.

## Real-world analogy

Think of a photographer preparing a group photo. The **working directory** is the whole room, with people moving
around. The **staging area** is the spot in front of the camera: the photographer calls people over one by one
("you and you, come here" - `git add`). When everyone who should be in the picture is in place, *click* - that is
`git commit`. The photo goes into the **album** (the repository) with a caption (the commit message) and the date.
You can always open the album and look at any old photo, and people who were not called over are simply not in
that picture.

## Visual explanation

```text
   Working directory        Staging area             Repository (.git)
   (your files)             (next snapshot)          (history of snapshots)

   edit app.py  ---------->  git add app.py  ------>  git commit -m "..."
                                                           |
        ^                                                  v
        |                                       a1b2c3 "Add login form"
        +------ git restore app.py  <---------  9f8e7d "Create project"
               (throw away unsaved edits)

   git status  -> what is modified / staged / untracked
   git diff    -> working directory vs staging area
   git diff --staged -> staging area vs last commit
   git log     -> list of commits
```

## Code example

Set your identity once per computer (the same on Windows, macOS and Linux):

```bash norun
git config --global user.name "Rina Akter"
git config --global user.email "rina@example.com"
git config --global init.defaultBranch main
```

A complete first session:

```bash norun
mkdir todo-app && cd todo-app
git init                                   # Initialized empty Git repository in .../todo-app/.git/

echo "print('Hello, Git')" > app.py
git status                                 # Untracked files: app.py
git add app.py
git status                                 # Changes to be committed: new file: app.py
git commit -m "Create app with greeting"   # [main (root-commit) 3f9a2c1] Create app with greeting

echo "print('Bye')" >> app.py
git diff                                   # shows +print('Bye')
git add app.py
git commit -m "Add goodbye message"

git log --oneline                          # 7c41d0e Add goodbye message
                                           # 3f9a2c1 Create app with greeting
```

A `.gitignore` file in the project root lists things Git should never track:

```text
# Python
__pycache__/
*.pyc
.venv/

# Java / build output
target/
*.class

# Editors and OS junk
.idea/
.vscode/
.DS_Store

# Secrets - never commit these
.env
*.log
```

Git compares files line by line. Python's `difflib` uses the same idea, so you can see what a diff really is:

```python
import difflib

before = ["def greet():", "    print('Hello')", ""]
after = ["def greet(name):", "    print('Hello', name)", ""]

for line in difflib.unified_diff(before, after, "app.py (old)", "app.py (new)", lineterm=""):
    print(line)
```

## Step-by-step walkthrough

1. `git config --global ...` stores your name and email; they are written into every commit you make. Use the same
   email as your GitHub account later.
2. `git init` turns the current folder into a repository by creating the hidden `.git` folder. Run it **once per
   project**, in the project's root folder - never in your home folder.
3. The first `git status` lists `app.py` as **untracked**: Git sees it but is not watching it yet.
4. `git add app.py` stages the file. `git add .` stages every change in the current folder - convenient, but check
   `git status` first so you do not add junk.
5. `git commit -m "..."` saves the staged snapshot. The output shows the branch, the short hash and your message.
6. After editing again, `git diff` shows the unstaged changes: lines starting with `+` were added, `-` removed. After
   `git add`, use `git diff --staged` to see what is about to be committed.
7. `git log --oneline` lists the history, newest first, one commit per line. Plain `git log` shows author and date
   too; press `q` to leave it.
8. `.gitignore` patterns: `*.log` matches any file ending in `.log`, a trailing `/` matches a folder, `#` starts a
   comment. Ignoring only affects **untracked** files - if you already committed a file, run
   `git rm --cached file` to stop tracking it.
9. In the Python example, `unified_diff` prints `---`/`+++` headers, an `@@` line telling which lines changed, and the
   `-`/`+` lines - the same format Git prints.

Other everyday helpers: `git restore app.py` throws away unstaged edits to a file (careful, they are gone);
`git restore --staged app.py` takes a file back out of the staging area but keeps your edits.

## Another worked example

The first session was a straight line: edit, add, commit. A real afternoon is messier. Rina has edited `app.py`,
written a new `README.md`, and her program has left a `debug.log` behind. She wants **two** clean commits (one for
the code, one for the documentation), no log file in the history - and she makes a typo in a commit message.

```bash norun
git add .                                  # stages everything - including the junk
git status -s                              # A  README.md
                                           # M  app.py
                                           # A  debug.log

git restore --staged debug.log             # take the log file out of the staging area again
echo "*.log" > .gitignore                  # and make sure it can never come back
git restore --staged README.md             # the README belongs to the second commit
git status -s                              # M  app.py
                                           # ?? .gitignore
                                           # ?? README.md

git diff --staged --stat                   # app.py | 1 +
git commit -m "Print the version number"   # commit 1: only the code change

git add README.md .gitignore
git commit -m "Add READNE and ignore log files"            # oops - READNE
git commit --amend -m "Add README and ignore log files"    # replace the LAST commit's message

git log --oneline                          # 2f37444 Add README and ignore log files
                                           # 6374ec9 Print the version number
                                           # 2591fa9 Create app with greeting
git status                                 # nothing to commit, working tree clean
```

What is new here:

* **`git status -s`** is the short form of status. The first column is the staging area, the second the working
  directory: `A` = new file staged, `M` = modified, `??` = untracked. After the `.gitignore` is written,
  `debug.log` disappears from the list completely.
* **The staging area lets you split one editing session into several commits.** Everything was edited at the same
  time, but `git restore --staged` moved two files back out, so the first commit contains only `app.py`. Nothing
  is lost - un-staging never touches the content of a file.
* **`git diff --staged --stat`** is a one-line check of what is about to be committed (`app.py | 1 +` = one file,
  one added line). Look at it before every commit.
* **`git commit --amend`** replaces the most recent commit, here just to fix its message. The hash changes because
  it is technically a new commit - so only amend a commit that you have **not** shared with anyone yet.
* The final history has three small commits that each say one thing, and `git status` reports
  `nothing to commit, working tree clean` even though `debug.log` is still in the folder.

## Common mistakes

* **Running `git init` in the wrong folder** (for example your whole user folder). Check `pwd` first. If it happened,
  delete that `.git` folder.
* **Committing secrets.** A password committed once stays in the history even if you delete the file later. Add
  `.env` to `.gitignore` *before* the first commit, and change any leaked password immediately.
* **Huge commits with vague messages** like `update` or `wip`. Commit one logical change at a time with a message
  that completes the sentence "If applied, this commit will ...".
* **Forgetting to stage.** `git commit` only saves what is staged. If `git status` still shows modified files after
  committing, you forgot `git add`.
* **Committing generated files** (`__pycache__`, `target/`, `node_modules/`). They make diffs noisy and the repo
  huge. Ignore them.
* **Panicking at the editor.** `git commit` without `-m` opens an editor (often Vim). Type the message, then press
  `Esc`, type `:wq` and Enter. Or always use `-m`.

## Try it yourself

Three short drills. Do them in a throw-away folder (for example `git-drills`) in a real terminal.

1. **Read the three states.** Run `git init`, create `a.txt` and `b.txt`, then run `git add a.txt` and
   `git status -s`. *Expected:* two lines - `A  a.txt` (staged) and `?? b.txt` (untracked).
2. **Stage, then edit again.** Commit both files. Now add a line to `a.txt`, run `git add a.txt`, add a *second*
   line to `a.txt` and run `git status -s`. *Expected:* `MM a.txt` - the first line is staged, the second is not.
   `git diff --staged` shows only the first line, `git diff` shows only the second.
3. **Ignore after the fact.** Create `secret.env`, commit it by mistake, then add `*.env` to `.gitignore`, run
   `git rm --cached secret.env` and commit. *Expected:* `secret.env` is still on your disk, `git status` is clean,
   and editing `secret.env` no longer shows up in `git status`.

Run `git status` before and after every command while you practise - watching the output change is the fastest
way to build a correct picture of the three areas.

## Mini assignment

1. Install Git (`git --version` should print a version) and configure your name and email.
2. Create a folder `git-practice`, run `git init`, and add a `.gitignore` that ignores `*.log` and `.env`.
3. Create `notes.txt`, a `debug.log` and a `.env` file. Run `git status` and confirm only `notes.txt` and
   `.gitignore` are offered.
4. Make **four** small commits, each changing `notes.txt` a little, with clear messages.
5. Use `git log --oneline` and `git diff HEAD~1` (compare with one commit ago) to explain your history to a friend.

## Summary

* Git records snapshots called **commits**; a folder with history is a **repository**.
* Changes flow from the **working directory** to the **staging area** (`git add`) to the **repository**
  (`git commit`).
* `git status`, `git diff` and `git log` let you see where you are - they never change anything.
* `.gitignore` keeps build output, editor files and secrets out of history.
* Next you will work on several ideas in parallel with **branches**, and merge them back together.
