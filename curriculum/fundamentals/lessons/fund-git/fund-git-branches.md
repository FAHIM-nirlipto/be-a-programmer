---
id: fund-git-branches
title: "Git Branches: Merge, Rebase and Conflicts"
module: fund-git
order: 2
difficulty: beginner
minutes: 45
language: bash
prerequisites: [fund-git-basics]
objectives:
  - Explain what a branch is and why teams work on feature branches.
  - Create, switch, list and delete branches.
  - Merge a branch and tell a fast-forward merge from a merge commit.
  - Describe what rebase does and when it is safe to use.
  - Resolve a merge conflict calmly, step by step.
challenges: [fund-git-ch-which-command]
quiz:
  - type: choice
    question: Which command creates a new branch called feature/login AND switches to it?
    options: ["git branch feature/login", "git switch -c feature/login", "git merge feature/login", "git checkout main"]
    answer: 1
    explanation: git switch -c creates and switches in one step (the older equivalent is git checkout -b). git branch alone only creates it.
  - type: choice
    question: When does Git perform a fast-forward merge?
    options:
      - "When both branches have new commits"
      - "When the target branch has no new commits since the feature branch started, so Git can simply move the pointer forward"
      - "Whenever there is a conflict"
      - "Only on GitHub"
    answer: 1
    explanation: If main has not moved, the feature commits are already a straight continuation of it; Git just moves main to the newest commit.
  - type: output
    question: "This Python function mimics how Git decides each line in a three-way merge. What does it print?"
    code: |
      def merge_line(base, ours, theirs):
          if ours == theirs:
              return ours
          if ours == base:
              return theirs
          if theirs == base:
              return ours
          return "CONFLICT"

      print(merge_line("red", "red", "blue"))
      print(merge_line("red", "green", "blue"))
    answer: |
      blue
      CONFLICT
    explanation: In the first call only "theirs" changed the line, so Git takes it. In the second call both sides changed the same line differently - Git cannot guess, so it reports a conflict.
  - type: choice
    question: "In a conflicted file, what is between <<<<<<< HEAD and =======?"
    options:
      - "The version from the branch you are merging in"
      - "The version from your current branch"
      - "The original common ancestor"
      - "A comment Git wrote for you"
    answer: 1
    explanation: HEAD is your current branch, so its version comes first; the incoming branch's version follows after ======= up to >>>>>>>.
  - type: choice
    question: Which rule about rebase is the safest to follow as a beginner?
    options:
      - "Rebase main every morning and force-push it"
      - "Only rebase your own commits that you have not shared with others yet"
      - "Never use merge, always rebase"
      - "Rebase deletes your commits, so never use it"
    answer: 1
    explanation: Rebase rewrites commits into new ones. That is harmless on your private branch but confusing and dangerous on a branch other people already pulled.
  - type: output
    question: "Each letter is a commit. This Python program checks whether merging feature into main can be a fast-forward. What does it print?"
    code: |
      main = ["A", "B"]
      feature = main + ["C", "D"]

      if feature[:len(main)] == main:
          main = feature
          print("fast-forward")
      else:
          print("merge commit needed")
      print(len(main), main[-1])
    answer: |
      fast-forward
      4 D
    explanation: "feature starts with exactly the commits of main (A, B) and only adds C and D, so main did not move on its own. Git can simply slide the main label forward to D: main now has 4 commits and its newest one is D."
  - type: choice
    question: You are on main and run `git merge feature/search`. Both branches have new commits and there is no conflict. What has changed afterwards?
    options:
      - "feature/search now also contains the commits from main"
      - "main has a new merge commit with two parents; feature/search still points at the same commit as before"
      - "Both branch labels are deleted and replaced by one new branch"
      - "The commits of feature/search are copied with new hashes on top of main"
    answer: 1
    explanation: A merge only moves the branch you are standing on. main gets the merge commit; feature/search is untouched until you delete it or merge main into it. Copying commits with new hashes is what rebase does, not merge.
---

## Why it matters

In a team, five people may be changing the same project on the same day: one fixes a bug, one builds a login page,
one experiments with a new library. If all of them committed straight onto one line of history, half-finished work
would constantly break everybody else's code.

**Branches** let each piece of work live on its own line of history until it is ready. Then it is **merged** back.
This is how every professional team works, and conflicts during merging are a normal weekly event, not a disaster.
Knowing how to resolve one calmly is a sign of a developer who has worked in a team.

## The simple explanation

* A **branch** is a movable label pointing at a commit. `main` is the default branch with the stable code.
* When you commit on a branch, its label moves forward to the new commit. Other branches stay where they are.
* **HEAD** means "where you are right now" - usually the branch you have switched to.
* **Merging** brings the commits of one branch into another.
  * **Fast-forward:** if `main` did not move, Git just slides the `main` label forward. No new commit.
  * **Merge commit (three-way merge):** if both branches moved, Git combines them and records a commit with two
    parents.
* **Rebasing** takes your branch's commits and replays them on top of the newest `main`, as if you had started your
  work later. The result is a straight, tidy history - but the replayed commits are *new* commits with new hashes.
* A **conflict** happens when both branches changed the same lines in different ways. Git stops and asks you to
  choose.

## Real-world analogy

Imagine a group writing a cookbook in a shared document. Instead of everyone typing into the master copy at once,
each writer makes a **photocopy** of the current book (a branch) and works on their own chapter. When a chapter is
finished, the editor folds it back into the master copy (merge). If two writers both rewrote the same sentence of
the same recipe differently, the editor cannot just pick one - she puts both versions side by side and asks the
writers which is right (a conflict). Rebasing is like a writer re-doing their photocopy from today's master copy so
that their changes apply to the newest text.

## Visual explanation

```text
 Before:                       C---D   feature/login
                              /
                   A---B---E          main

 Merge (git switch main; git merge feature/login):

                              C---D
                             /     \
                   A---B---E--------M   main   (M = merge commit, two parents)

 Rebase instead (git switch feature/login; git rebase main):

                   A---B---E---C'---D'   feature/login   (C', D' are NEW copies)
                                         then merging into main is a fast-forward

 A conflict inside a file looks like this:

   <<<<<<< HEAD
   price = 100        <- your current branch (main)
   =======
   price = 120        <- the branch being merged in
   >>>>>>> feature/pricing
```

## Code example

A full branch workflow:

```bash norun
git switch main
git switch -c feature/greeting        # create + switch (older: git checkout -b)
echo "print('Welcome!')" >> app.py
git add app.py
git commit -m "Add welcome message"

git branch                            # list branches; * marks the current one
git switch main
git merge feature/greeting            # Fast-forward (main had no new commits)
git branch -d feature/greeting        # delete the merged branch label
git log --oneline --graph --all       # draw the history as a graph
```

Creating and resolving a conflict on purpose:

```bash norun
git switch -c feature/pricing
# edit price.txt: change "price = 80" to "price = 120", then commit
git commit -am "Raise price to 120"

git switch main
# edit price.txt: change "price = 80" to "price = 100", then commit
git commit -am "Raise price to 100"

git merge feature/pricing
# CONFLICT (content): Merge conflict in price.txt
# Automatic merge failed; fix conflicts and then commit the result.

git status                            # both modified: price.txt
# open price.txt, keep the right value, delete the <<<<<<< ======= >>>>>>> lines
git add price.txt
git commit                            # finishes the merge (or: git merge --abort to cancel)
```

Here is the line-by-line decision Git makes in a three-way merge, written in Python:

```python
def merge_line(base, ours, theirs):
    """Git compares each side with the common ancestor (base)."""
    if ours == theirs:
        return ours                 # both made the same change (or no change)
    if ours == base:
        return theirs               # only they changed it -> take theirs
    if theirs == base:
        return ours                 # only we changed it -> keep ours
    return f"CONFLICT: ours={ours!r} theirs={theirs!r}"


base   = ["title = Shop", "price = 80",  "currency = BDT"]
main   = ["title = Shop", "price = 100", "currency = BDT"]
branch = ["title = My Shop", "price = 120", "currency = BDT"]

for b, o, t in zip(base, main, branch):
    print(merge_line(b, o, t))
```

## Step-by-step walkthrough

1. `git switch -c feature/greeting` creates a label at the current commit and moves HEAD to it. Name branches after
   the work: `feature/...`, `fix/...`, `docs/...`.
2. Commits made now move only `feature/greeting`; `main` stays put.
3. `git merge feature/greeting` while on `main`: because `main` had no new commits, Git fast-forwards. You merge
   **into** the branch you are standing on.
4. `git branch -d` deletes the label only; the commits are safe inside `main`. Git refuses with `-d` if the branch
   is not merged yet (use `-D` only when you really want to throw the work away).
5. In the conflict example, both branches changed the *same line* of `price.txt` from the same base. Git merges
   everything it can and stops on that line.
6. `git status` lists the conflicted files. Open each one, find the markers, decide the final content (one side,
   the other, or a mix), and **delete all three marker lines**.
7. `git add` marks the file as resolved; `git commit` completes the merge. Not ready? `git merge --abort` returns
   everything to how it was before the merge.
8. In the Python model, the title changed only on the branch, so it is taken automatically; the price changed on
   both sides, so it is a conflict; the currency did not change at all.
9. Rebase: `git switch feature/x` then `git rebase main` replays your commits on top of the newest `main`.
   Conflicts are resolved the same way, then `git add` + `git rebase --continue` (or `git rebase --abort`).

**Merge or rebase?** Merging keeps the true history and is always safe. Rebasing gives a cleaner line but rewrites
commits. A common team rule: *rebase your own unpublished branch onto main to update it; merge (usually via a pull
request) to bring it into main; never rebase `main` itself.*

## Another worked example

The first workflow showed a fast-forward and a conflict. The most common merge in a team is neither: both branches
moved, but they touched **different files**, so Git combines them by itself. Here Rina is halfway through
`feature/search` when a typo on the live site must be fixed immediately - an interruption every developer meets.

```bash norun
git switch -c feature/search
# edit app.py - the search is only half done, not ready to commit
git stash                             # Saved working directory and index state WIP on feature/search
git switch main

git switch -c fix/readme-typo         # the urgent fix gets its own small branch
# edit README.md: "# Shpo" -> "# Shop"
git commit -am "Fix typo in README title"
git switch main
git merge fix/readme-typo             # Fast-forward
git branch -d fix/readme-typo         # Deleted branch fix/readme-typo (was d578528).

git switch feature/search
git stash pop                         # the half-done edit of app.py is back
# finish the search in app.py
git commit -am "Add product search"

git switch main
git branch -d feature/search          # error: the branch 'feature/search' is not fully merged
git merge feature/search              # Merge made by the 'ort' strategy.
git log --oneline --graph
# *   e92da70 Merge branch 'feature/search'
# |\
# | * 4799369 Add product search
# * | d578528 Fix typo in README title
# |/
# * 086174a Create shop app
git branch -d feature/search          # now it works: Deleted branch feature/search (was 4799369).
```

What is new here:

* **`git stash` parks unfinished work** so the working directory is clean and you can switch branches safely.
  `git stash pop` brings it back later, on the branch where you want to continue. No "half done" commit is needed.
* **A three-way merge without a conflict.** After the fix, `main` had a commit that `feature/search` did not have,
  so a fast-forward was impossible. One side changed only `README.md`, the other only `app.py`, so Git merged both
  automatically and created the merge commit `e92da70` - the line `Merge made by the 'ort' strategy.` tells you so.
* **Reading the graph.** `|\` is where the history splits, `|/` is where the two lines started from the same
  commit. The merge commit at the top has two parents: `d578528` (the fix on `main`) and `4799369` (the feature).
* **`git branch -d` is a safety net.** Before the merge it refused with `not fully merged`, because deleting the
  label would have hidden the search commit. After the merge the same command succeeds.
* Small, short-lived branches made this painless: the fix lived for two minutes and touched one file, so it could
  not collide with anything.

## Common mistakes

* **Committing to the wrong branch.** Look at the prompt or `git branch` before committing. If you committed on
  `main` by accident and have not pushed, create a branch there (`git switch -c fix/x`) and reset `main` later with
  help from a teammate.
* **Leaving conflict markers in the file.** Code with `<<<<<<<` in it will not compile or run. Search for `<<<<<<<`
  before committing.
* **Resolving by deleting the other person's work** without asking. If you do not understand their change, talk to
  them.
* **Rebasing shared branches** and then force-pushing - your teammates' history no longer matches yours.
* **Long-lived branches.** A branch that lives three weeks collects huge conflicts. Merge small pieces often.
* **Switching branches with uncommitted changes.** Git may refuse or carry the changes along. Commit first, or use
  `git stash` to park them temporarily (`git stash pop` to bring them back).

## Try it yourself

Three short drills. Use a throw-away repository with at least one commit on `main`.

1. **Fast-forward on purpose.** Create `feature/a`, make one commit there, switch back to `main` and merge.
   *Expected:* the output contains the word `Fast-forward`, and `git log --oneline --graph` is one straight line
   with no merge commit.
2. **Force a merge commit.** Create `feature/b` and commit a change to `b.txt`. Switch to `main` and commit a
   change to a *different* file, then merge `feature/b`. *Expected:* no conflict, the output says
   `Merge made by the 'ort' strategy.`, and the graph shows a commit with two parents.
3. **Predict the conflict.** With the Python `merge_line` function from this lesson, work out on paper what a
   merge gives for base `["a = 1", "b = 2", "c = 3"]`, ours `["a = 1", "b = 5", "c = 4"]` and theirs
   `["a = 9", "b = 5", "c = 7"]`. *Expected:* `a = 9`, `b = 5`, and a conflict on the third line only.

Before every merge, say out loud which branch you are standing on and which one you are bringing in - most branch
accidents are simply a merge in the wrong direction.

## Mini assignment

1. In your `git-practice` repo create `price.txt` containing `price = 80` and commit it on `main`.
2. Create `feature/pricing`, change the price to `120`, commit. Switch to `main`, change it to `100`, commit.
3. Merge `feature/pricing` into `main`, read the conflict, resolve it to `price = 110`, and finish the merge.
4. Run `git log --oneline --graph --all` and draw the same picture on paper, labelling the merge commit.
5. Bonus: repeat with a new branch and use `git rebase main` instead of merging; compare the graphs.

## Summary

* A branch is a movable label on a commit; HEAD is where you are. Create with `git switch -c`, list with
  `git branch`.
* Merge into the branch you are on: fast-forward when the target did not move, a merge commit when both moved.
* Rebase replays your commits on a new base for a straight history - only on commits you have not shared.
* A conflict means both sides changed the same lines; edit the file, remove the markers, `git add`, then commit or
  continue.
* Next you will share your branches with a team on **GitHub** using remotes and pull requests.
