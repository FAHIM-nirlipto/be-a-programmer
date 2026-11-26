---
id: git-cheatsheet
title: Git Cheat Sheet
category: cheatsheet
tracks: [fundamentals, java, python, django, full-stack, qa-automation, machine-learning, ai-engineering]
languages: [bash]
summary: The Git commands you use every week - setup, snapshots, branches, remotes, undo - with safe-use notes.
---
# Git Cheat Sheet

Every command works the same in PowerShell, bash and zsh. Words in `<angle brackets>` are placeholders.

## The mental model

```text
 working folder  --git add-->  staging area  --git commit-->  local repository  --git push-->  remote (GitHub)
 (your edits)                  (next snapshot)                (history on disk)                (shared copy)
                 <--git restore--              <--git reset--                   <--git pull/fetch--
```

## One-time setup

| Command | What it does |
|---|---|
| `git config --global user.name "Rina Akter"` | Name stored in every commit you make |
| `git config --global user.email "rina@example.com"` | Email stored in every commit (use the one on your GitHub account) |
| `git config --global init.defaultBranch main` | New repositories start on `main` |
| `git config --global core.autocrlf true` | Windows only: convert line endings sensibly (`input` on Linux/macOS) |
| `git config --list` | Show all settings currently in effect |

## Start a repository

| Command | What it does |
|---|---|
| `git init` | Turn the current folder into a Git repository (creates `.git/`) |
| `git clone <url>` | Download a remote repository with its whole history |
| `git clone <url> <folder>` | Clone into a folder with a different name |

## Daily snapshot loop

| Command | What it does |
|---|---|
| `git status` | What changed, what is staged, which branch you are on. Run it constantly |
| `git add <file>` | Stage one file for the next commit |
| `git add .` | Stage every change in the current folder (check `git status` first) |
| `git add -p` | Stage piece by piece, answering y/n for each change |
| `git commit -m "Add login form validation"` | Save the staged snapshot with a message |
| `git commit -am "..."` | Stage all *tracked* modified files and commit (new files are not included) |
| `git diff` | Changes not yet staged |
| `git diff --staged` | Changes staged and about to be committed |

## Looking at history

| Command | What it does |
|---|---|
| `git log` | Full history of the current branch (press `q` to quit) |
| `git log --oneline --graph --all` | Compact picture of every branch |
| `git log -p <file>` | History of one file with the actual changes |
| `git show <commit>` | One commit's message and changes |
| `git blame <file>` | Which commit last changed each line |

## Branches

| Command | What it does |
|---|---|
| `git branch` | List local branches (`*` marks the current one) |
| `git switch -c feature/login` | Create a branch and move to it (older form: `git checkout -b`) |
| `git switch main` | Move to an existing branch |
| `git merge feature/login` | Merge that branch **into the branch you are on** |
| `git rebase main` | Replay your branch's commits on top of the latest `main` |
| `git branch -d feature/login` | Delete a branch that has been merged |
| `git branch -D feature/login` | Force-delete an unmerged branch (its unique commits become hard to find) |

## Remotes and GitHub

| Command | What it does |
|---|---|
| `git remote -v` | Show remote names and URLs |
| `git remote add origin <url>` | Connect a local repo to an empty GitHub repo |
| `git push -u origin main` | First push of a branch; `-u` remembers where it goes |
| `git push` | Send new commits to the remote |
| `git fetch` | Download remote changes without touching your files |
| `git pull` | `fetch` + merge (or rebase, if configured) into your current branch |
| `git pull --rebase` | Pull and replay your local commits on top, avoiding merge commits |

## Undo (from safest to most dangerous)

| Situation | Command |
|---|---|
| Throw away unstaged edits to one file | `git restore <file>` |
| Unstage a file but keep the edits | `git restore --staged <file>` |
| Fix the message or add a forgotten file to the **last, unpushed** commit | `git commit --amend` |
| Undo a commit that is already pushed | `git revert <commit>` (adds a new "opposite" commit - safe for shared history) |
| Move the branch back but keep changes in files | `git reset --soft HEAD~1` |
| Throw away the last commit **and** its changes | `git reset --hard HEAD~1` (destroys work - be sure) |
| Park unfinished work temporarily | `git stash`, later `git stash pop` |
| Find a "lost" commit after a bad reset | `git reflog` |

Rule of thumb: never rewrite history (`amend`, `reset`, `rebase`, `push --force`) on commits other people
have already pulled. Use `git revert` instead.

## Resolving a merge conflict

1. Git stops and lists conflicted files in `git status`.
2. Open each file and find the markers:

   ```text
   <<<<<<< HEAD
   your version
   =======
   their version
   >>>>>>> feature/login
   ```

3. Edit the text to the correct final version and delete all three marker lines.
4. `git add <file>` for each fixed file, then `git commit` (or `git rebase --continue` during a rebase).
5. Changed your mind? `git merge --abort` or `git rebase --abort` returns to the state before.

## .gitignore essentials

```text
# dependencies and build output
node_modules/
target/
build/
__pycache__/
.venv/

# secrets and local settings
.env
*.log
.idea/
.vscode/
```

`.gitignore` only affects files Git is not tracking yet. If a file is already committed, run
`git rm --cached <file>` and commit, then the ignore rule takes effect.

## Good commit messages

* First line: an imperative summary under about 50-72 characters - `Fix total when cart is empty`, not
  `fixed stuff`.
* Blank line, then a body explaining **why** the change was needed, if it is not obvious.
* One logical change per commit. Many teams use prefixes such as `feat:`, `fix:`, `docs:`, `test:`
  (Conventional Commits).
