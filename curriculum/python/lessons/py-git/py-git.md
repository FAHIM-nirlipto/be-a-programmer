---
id: py-git
title: Git for Python Projects
module: py-git
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [py-venv, py-pip]
objectives:
  - Initialise a repository for a Python project with a correct .gitignore.
  - Use the daily cycle - status, add, commit, log, diff - with meaningful commit messages.
  - Work on feature branches and merge them; recover from common mistakes.
  - Keep secrets, virtual environments and generated files out of history; know what pre-commit hooks do.
challenges: [py-git-ch-gitignore]
quiz:
  - type: choice
    question: Which of these belongs in a Python project's .gitignore?
    options:
      - "pyproject.toml"
      - ".venv/ and __pycache__/"
      - "tests/"
      - "README.md"
    answer: 1
    explanation: The venv and bytecode caches are generated and machine-specific. Project config, tests and docs must be committed.
  - type: choice
    question: You committed a file named .env containing an API key and pushed it. What is the right first action?
    options:
      - "Delete the file in a new commit - that removes it from GitHub"
      - "Revoke/rotate the key immediately, then remove the file and add .env to .gitignore"
      - "Make the repository private and continue"
      - "Rename the file"
    answer: 1
    explanation: Anything pushed is in the history and may already be copied. Rotating the secret is the only safe fix; history rewriting is secondary.
  - type: choice
    question: What does `git add -p` do?
    options:
      - "Adds every file including ignored ones"
      - "Lets you review and stage changes hunk by hunk"
      - "Pushes to the remote"
      - "Adds a new remote called p"
    answer: 1
    explanation: Interactive patch staging helps you make small, focused commits.
  - type: output
    question: A tiny script decides whether a path should be ignored. What does it print?
    code: |
      from fnmatch import fnmatch
      patterns = ["*.pyc", ".env", "build"]
      for path in ["app.pyc", "main.py", ".env"]:
          print(path, any(fnmatch(path, p) for p in patterns))
    answer: |
      app.pyc True
      main.py False
      .env True
    explanation: fnmatch uses shell-style wildcards, similar to (but simpler than) .gitignore patterns.
  - type: output
    question: This script reads lines in the format of `git status --short`. What does it print?
    code: |
      status = ["M  app.py", " M README.md", "?? notes.txt", "A  tests/test_app.py"]
      staged = [line[3:] for line in status if line[0] in "MA"]
      print(len(staged))
      print(staged)
    answer: |-
      2
      ['app.py', 'tests/test_app.py']
    explanation: The first column describes the staging area. README.md has a space there (changed but not staged) and notes.txt is untracked (??), so only two files would be committed.
  - type: choice
    question: A merge stops with `CONFLICT (content)` in settings.py. What should you do?
    options:
      - "Delete the .git folder and clone again"
      - "Edit the file to the intended result, remove the conflict markers, then git add it and git commit"
      - "Run git push --force to overwrite the other branch"
      - "Commit the file with the markers still inside and fix it later"
    answer: 1
    explanation: Git cannot choose between two changes to the same line. You decide the content, stage the resolved file and commit; git merge --abort returns you to the state before the merge.
  - type: choice
    question: A bad commit is already pushed to main and teammates have pulled it. Which command undoes it safely?
    options:
      - "git revert <commit-sha>"
      - "git commit --amend"
      - "git push --force after deleting the commit locally"
      - "git restore --staged ."
    answer: 0
    explanation: revert adds a new commit that reverses the bad one, so nobody's history is rewritten. amend and force push change commits others already have.
exercise:
  prompt: >
    Git commit messages are easier to scan when they follow a convention like `type: summary`. Finish
    `check_message` so it returns `ok` for messages whose first line starts with one of the allowed types followed by
    `: ` and is at most 50 characters, and otherwise returns `bad type` or `too long`. The program prints the four
    expected lines.
  language: python
  starter: |
    ALLOWED = ("feat", "fix", "docs", "test", "refactor", "chore")


    def check_message(message):
        return "ok"  # TODO


    print(check_message("feat: add CSV export to report command"))
    print(check_message("updated stuff"))
    print(check_message("fix: handle empty input file when the user passes a directory instead of a file"))
    print(check_message("docs: explain venv setup\n\nLonger body lines may be as long as they need to be."))
  expectedOutput: |
    ok
    bad type
    too long
    ok
  hint: 'Take the first line with message.splitlines()[0]. Check the prefix with any(first.startswith(t + ": ") for t in ALLOWED), then len(first) <= 50.'
  solution: |
    ALLOWED = ("feat", "fix", "docs", "test", "refactor", "chore")


    def check_message(message):
        first = message.splitlines()[0] if message else ""
        if not any(first.startswith(t + ": ") for t in ALLOWED):
            return "bad type"
        if len(first) > 50:
            return "too long"
        return "ok"


    print(check_message("feat: add CSV export to report command"))
    print(check_message("updated stuff"))
    print(check_message("fix: handle empty input file when the user passes a directory instead of a file"))
    print(check_message("docs: explain venv setup\n\nLonger body lines may be as long as they need to be."))
---

## Why it matters

Git is how every software team stores code, reviews changes and ships releases. Employers assume you can use it -
your portfolio *is* a set of Git repositories, and reviewers look at the commit history as well as the code.

Python projects have specific Git hygiene: virtual environments, `__pycache__` folders, `.pyc` files, test caches,
build artefacts and `.env` files full of secrets must **never** be committed, while `pyproject.toml`,
`requirements.txt` and tests must be. Getting this wrong produces bloated repositories, "works on my machine"
failures and, worst of all, leaked passwords.

## The simple explanation

* A **repository** is your project folder plus a hidden `.git` folder containing the complete history.
* A **commit** is a saved snapshot of the project with a message, an author and a date.
* The **staging area** is where you choose what goes into the next commit (`git add`).
* A **branch** is a movable label pointing at a line of commits. You work on a feature branch and **merge** it into
  `main` when it is ready - usually via a pull request on GitHub/GitLab.
* A **remote** (`origin`) is a copy of the repository on a server; you `push` your commits there and `pull` others'.
* `.gitignore` lists patterns of files Git should not track.

## Real-world analogy

Think of a video game with save points. Before the boss fight you save (commit). If it goes badly you reload instead
of starting over. A branch is a second save slot where you try a risky strategy without endangering your main
progress; if it works you keep it (merge), if not you delete the slot. `.gitignore` is the list of things the save
system should never record - like your settings for screen brightness, which belong to your machine, not the game.

## Visual explanation

```text
 working folder  --git add-->  staging area  --git commit-->  local history  --git push-->  origin (GitHub)
      ^                                                                                         |
      +------------------------------------- git pull ------------------------------------------+

 main:     A---B-----------E   (merge commit)
                \         /
 feature:        C-------D
```

## Code example

Start a Python project the professional way:

```bash norun
mkdir expense-tracker && cd expense-tracker
git init -b main
python -m venv .venv
```

A good `.gitignore` for Python (save it before your first commit):

```text
# virtual environments
.venv/
venv/
# bytecode and caches
__pycache__/
*.py[cod]
.pytest_cache/
.mypy_cache/
.ruff_cache/
.coverage
htmlcov/
# packaging output
build/
dist/
*.egg-info/
# secrets and local settings
.env
*.sqlite3
.vscode/
.idea/
```

The daily cycle:

```bash norun
git status                        # what changed?
git diff                          # exact line changes not yet staged
git add src/tracker.py tests/test_tracker.py
git add -p                        # stage hunk by hunk when a file has unrelated changes
git commit -m "feat: add monthly summary command"
git log --oneline --graph -10     # recent history

git switch -c fix/empty-file      # new branch for a bug fix
# ... edit, test, commit ...
git switch main
git merge fix/empty-file
git push -u origin main
```

Recovering from common mistakes:

```bash norun
git restore src/tracker.py        # throw away uncommitted edits in a file
git restore --staged .env         # un-stage something you added by accident
git commit --amend                # fix the message of the LAST commit (only if not pushed)
git revert <commit-sha>           # undo a pushed commit safely with a new commit
git rm --cached -r __pycache__    # stop tracking files that are now in .gitignore
```

## Step-by-step walkthrough

1. `git init -b main` creates the repository with `main` as the first branch.
2. Creating `.gitignore` **before** the first `git add .` prevents the venv (thousands of files) and caches from
   ever entering history. Patterns ending in `/` match folders; `*.py[cod]` matches `.pyc`, `.pyo` and `.pyd`.
3. `git status` and `git diff` are your safety check before every commit - read what you are about to save.
4. Stage specific files (or hunks with `-p`) so each commit does **one thing**. A commit called
   "fix bug and rename variables and update docs" is hard to review and impossible to revert cleanly.
5. Commit messages: a short summary line (about 50 characters, imperative mood: "add", "fix", not "added stuff"),
   optionally a blank line and a body explaining *why*. Many teams use Conventional Commits (`feat:`, `fix:`,
   `docs:` ...).
6. `git switch -c` creates a branch. Branch per feature or fix keeps `main` always working.
7. `git restore`, `--amend` and `git revert` fix the most common slip-ups. Never rewrite history that others
   already pulled - use `revert` there.
8. `git rm --cached` removes files from tracking without deleting them from your disk - needed when you add
   `.gitignore` too late.

**pre-commit hooks.** The `pre-commit` tool (installed with pip) runs checks such as ruff, black, trailing-whitespace
removal and secret detection automatically when you commit, configured in `.pre-commit-config.yaml`. You will set
it up in the Code Quality lesson.

## Another worked example

The first example merged a branch with no trouble. In a team, two branches sometimes change **the same line** and
Git cannot choose for you - a **merge conflict**. Here `main` changed the currency to `"BDT"` while the branch
`feat/europe` changed it to `"EUR"`.

```bash norun
git init -b main
echo 'CURRENCY = "USD"' > settings.py
git add settings.py
git commit -m "chore: add settings"

git switch -c feat/europe
echo 'CURRENCY = "EUR"' > settings.py
git commit -am "feat: use euro"

git switch main
echo 'CURRENCY = "BDT"' > settings.py
git commit -am "feat: use taka"

git merge feat/europe             # CONFLICT (content): Merge conflict in settings.py
git status --short                # UU settings.py
cat settings.py                   # shows the conflict markers

# decide what the line should be, then mark the conflict as resolved
echo 'CURRENCY = "BDT"' > settings.py
git add settings.py
git commit -m "merge: keep BDT as the currency"
git log --oneline --graph         # two lines of history joined again
```

What is new here:

* `git commit -am` stages and commits files Git **already tracks** in one step; brand-new files still need `git add`.
* A conflicted file contains markers: `<<<<<<< HEAD`, then your side (`CURRENCY = "BDT"`), then `=======`, the other
  side (`CURRENCY = "EUR"`) and `>>>>>>> feat/europe`. All three marker lines must be gone before you commit.
* `git merge` prints `CONFLICT (content): Merge conflict in settings.py` and `Automatic merge failed; fix conflicts
  and then commit the result.`; `git status --short` shows `UU settings.py`.
* `git merge --abort` is the safe exit: it restores the state from before the merge so you can think or ask a
  teammate. After a real resolution, run the tests before you commit.

## Common mistakes

* **Committing `.venv`, `__pycache__` or `.env`.** Add `.gitignore` first; if it is too late, `git rm --cached`.
* **Committing secrets.** Keep them in `.env` (ignored) and commit a `.env.example` with fake values. If a real secret
  is pushed, rotate it immediately.
* **Giant commits** with vague messages like "update" or "final version 2".
* **Working directly on `main`** for everything, so half-finished features block a release.
* **`git add .` without looking**, which picks up debug files, data dumps and editor folders.
* **Force-pushing** (`git push --force`) to a shared branch, deleting teammates' work.

## Try it yourself

Three short drills. Use a throwaway folder in your own terminal, never a project you care about.

1. **Ignore before you add.** Run `git init`, create `.env` and `main.py`, add a `.gitignore` containing `.env`, then
   run `git status --short`. *Expected:* `?? .gitignore` and `?? main.py`, with no line for `.env`.
2. **Unstage safely.** Commit those two files, change `main.py`, `git add` it, then run `git restore --staged main.py`.
   *Expected:* `git status --short` shows ` M main.py` (the M in the second column) and your edit is still in the file.
3. **Cause and solve a conflict.** Repeat the worked example with your own file and branch names. *Expected:*
   `git log --oneline --graph` shows the two lines of history splitting and then joining in a merge commit.

Run `git status` after every command until you can predict what it will say.

## Mini assignment

Create a repository for a tiny Python project: a venv, `main.py`, `tests/test_main.py`, `requirements.txt`, a
`.env` with a fake key, and the `.gitignore` above. Run `git status` and confirm the venv, caches and `.env` are not
listed. Make three focused commits with conventional messages, create a branch `feat/greeting`, change `main.py`
there, commit, merge back into `main`, and view the result with `git log --oneline --graph`. Finally create
`.env.example` and explain in the README how to configure the project.

## Summary

* Git stores snapshots (commits); you stage with `add`, save with `commit`, share with `push`/`pull`.
* A Python `.gitignore` excludes `.venv/`, `__pycache__/`, `*.pyc`, tool caches, build output and `.env`.
* Make small, focused commits with clear messages; use branches for features and fixes.
* Recover with `restore`, `--amend` (unpushed) and `revert` (pushed); rotate any leaked secret.
* Next stage - **Professional Python**, starting with SQL databases from Python.
