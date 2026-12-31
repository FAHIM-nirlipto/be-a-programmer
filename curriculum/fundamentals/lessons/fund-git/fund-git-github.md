---
id: fund-git-github
title: "GitHub Collaboration: Remotes, Pull Requests and Code Review"
module: fund-git
order: 3
difficulty: beginner
minutes: 45
language: bash
prerequisites: [fund-git-branches]
objectives:
  - Connect a local repository to GitHub and push and pull changes.
  - Follow the feature-branch and pull-request workflow used by real teams.
  - Give and receive code review, and use issues to plan work.
  - Write professional commit messages and a useful README.
  - Explain what continuous integration (CI) checks do on a pull request.
challenges: [fund-git-ch-which-command, fund-git-ch-from-branch-to-merge]
quiz:
  - type: choice
    question: What is `origin` in `git push origin main`?
    options:
      - "The first commit in the repository"
      - "The default name of the remote repository you cloned from or added"
      - "A special branch that GitHub creates"
      - "Your user name on GitHub"
    answer: 1
    explanation: A remote is a named URL of another copy of the repository. origin is just the conventional name for the main one.
  - type: choice
    question: "`git push` is rejected with \"Updates were rejected because the remote contains work that you do not have locally\". What should you do first?"
    options:
      - "git push --force"
      - "Delete the repository and clone it again"
      - "git pull (fetch + merge the remote work), resolve any conflicts, then push"
      - "Ask GitHub support"
    answer: 2
    explanation: Somebody pushed before you. Bring their commits in with pull, then push. Force-pushing would destroy their work.
  - type: choice
    question: What is a pull request (PR)?
    options:
      - "A command that downloads code"
      - "A request on GitHub to merge a branch, where teammates review, discuss and run automated checks before merging"
      - "An error message from Git"
      - "A way to delete a branch"
    answer: 1
    explanation: The PR is the conversation around a proposed change. The merge button is only pressed once review and checks pass.
  - type: output
    question: A CI check runs this tiny test script on every pull request. What does it print?
    code: |
      def add(a, b):
          return a + b

      tests = [(2, 3, 5), (-1, 1, 0), (10, 5, 16)]
      failed = [t for t in tests if add(t[0], t[1]) != t[2]]
      print("FAILED" if failed else "PASSED", len(failed))
    answer: FAILED 1
    explanation: 10 + 5 is 15, not 16, so one test fails. A red CI check like this blocks the PR until someone fixes the code or the wrong test.
  - type: choice
    question: Which commit message follows professional conventions best?
    options:
      - "Fixed bug."
      - "Fix crash when cart is empty at checkout"
      - "asdfgh"
      - "I changed some files in the checkout module because there was a problem"
    answer: 1
    explanation: Short (about 50 characters), imperative mood ("Fix", not "Fixed"), says what and where, no trailing period. Details go in the body.
  - type: output
    question: A protected branch needs one approval and a green CI. What does this print?
    code: |
      approvals = 1
      ci_passed = False
      if approvals >= 1 and ci_passed:
          print("merge")
      else:
          print("blocked")
    answer: blocked
    explanation: Both conditions must be true. The approval is there, but CI has failed.
  - type: choice
    question: What is the difference between `git fetch` and `git pull`?
    options:
      - "fetch uploads commits and pull downloads them"
      - "fetch only downloads the new commits; pull downloads them and also merges them into your branch"
      - "They are two names for exactly the same command"
      - "fetch deletes the remote branch"
    answer: 1
    explanation: fetch lets you look at the remote work first. pull is fetch followed by merge.
exercise:
  prompt: >
    Your team wants a small check for commit message subjects. A subject is GOOD when it starts with a capital
    letter, does not end with a full stop, and has at least 3 words. Complete `is_good` so the program prints
    the expected report.
  language: python
  starter: |
    def is_good(subject):
        return True

    messages = ["Add login form", "fixed stuff.", "Update README with setup steps", "wip"]
    for m in messages:
        print(("GOOD" if is_good(m) else "BAD") + ": " + m)
  expectedOutput: |
    GOOD: Add login form
    BAD: fixed stuff.
    GOOD: Update README with setup steps
    BAD: wip
  hint: Check subject[0].isupper(), subject.endswith("."), and len(subject.split()) - combine them with and.
  solution: |
    def is_good(subject):
        return (subject[:1].isupper()
                and not subject.endswith(".")
                and len(subject.split()) >= 3)

    messages = ["Add login form", "fixed stuff.", "Update README with setup steps", "wip"]
    for m in messages:
        print(("GOOD" if is_good(m) else "BAD") + ": " + m)
---

## Why it matters

Git on your laptop protects *your* history. **GitHub** (and similar services such as GitLab and Bitbucket) is where
a team's history meets. It is where code is reviewed, where bugs are reported, where automated tests run on every
change, and where employers look at your work. A recruiter who opens your GitHub profile sees your commit
messages, your READMEs and how you work with others - it is a living CV.

## The simple explanation

* **Remote** - another copy of the repository, usually on GitHub, with a name (`origin`) and a URL.
* **`git clone <url>`** - download a repository together with its full history and set `origin` automatically.
* **`git push`** - upload your new commits to the remote branch.
* **`git pull`** - download new commits from the remote and merge them into your branch (`git fetch` + merge).
  `git fetch` alone only downloads, without touching your files.
* **Pull request (PR)** - on GitHub, a proposal to merge one branch into another. Teammates read the diff, comment
  on lines, request changes or approve. (GitLab calls it a *merge request*.)
* **Code review** - reading someone else's change to catch bugs, share knowledge and keep the code consistent.
* **Issue** - a ticket for a bug, task or idea, with a number (`#42`) you can reference from commits and PRs.
* **README.md** - the front page of a repository: what the project is and how to run it.
* **CI (continuous integration)** - a robot (for example **GitHub Actions**) that builds the project and runs the
  tests on every push and pull request, showing a green tick or a red cross.

## Real-world analogy

A newspaper newsroom works the same way. Each journalist writes an article on their own laptop (a local branch).
They submit it to the editor (open a pull request). The editor and a fact-checker read it, leave comments in the
margin (code review), and an automatic spell-checker runs over it (CI). Only when everyone is satisfied does the
article go into tomorrow's paper (merge into `main`). The editor's to-do board of story ideas and corrections is
the list of issues.

## Visual explanation

```text
   Your laptop                                   GitHub
 +--------------------+     git push       +-------------------------+
 | feature/cart-total | -----------------> | origin/feature/cart-... |
 |   (local commits)  |                    |          |              |
 +--------------------+                    |   Pull Request #17      |
          ^                                |   - diff + comments     |
          |   git pull                     |   - review: approve     |
          +------------------------------- |   - CI: tests passed    |
                                           |          v  merge       |
                                           |       origin/main       |
                                           +-------------------------+

  Issue #12 "Cart total is wrong"  -->  branch  -->  PR "Fix cart total (closes #12)"  -->  merged, issue closed
```

## Code example

Putting an existing local project on GitHub (create an **empty** repository on github.com first, without a README):

```bash norun
git remote add origin https://github.com/rina-akter/todo-app.git
git remote -v                       # check the URL
git push -u origin main             # -u remembers the link, later just "git push"
```

The everyday team workflow:

```bash norun
git switch main
git pull                            # start from the newest main
git switch -c fix/cart-total        # one branch per issue
# ... edit, test ...
git add cart.py
git commit -m "Fix rounding of cart total" -m "Totals were rounded per item instead of once at the end. Closes #12."
git push -u origin fix/cart-total   # GitHub prints a link to open a pull request
# open the PR, request a reviewer, wait for CI, address comments with new commits, merge
git switch main
git pull                            # get the merged result
git branch -d fix/cart-total
```

A professional commit message:

```text
Fix rounding of cart total                <- subject: imperative, ~50 chars, no full stop

Totals were rounded for each item, so carts with many items
could be off by a few paisa. Round once, after summing.         <- body: why, wrapped at ~72 chars

Closes #12                                 <- links and closes the issue when merged
```

A minimal CI workflow for GitHub Actions, saved as `.github/workflows/tests.yml`:

```yaml norun
name: tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: python -m unittest discover
```

## Step-by-step walkthrough

1. `git remote add origin <url>` gives the GitHub URL a short name. `git remote -v` shows it. Authentication uses
   the browser sign-in of Git Credential Manager, a personal access token, or an SSH key - GitHub no longer accepts
   your account password for Git.
2. `git push -u origin main` uploads `main` and sets it as the *upstream*, so later `git push` and `git pull` need
   no arguments.
3. Every new piece of work starts with `git pull` on `main`, then a new branch named after the issue.
4. `git commit -m "subject" -m "body"` writes a subject and a body. `Closes #12` makes GitHub close issue 12 when
   the PR is merged.
5. Pushing the branch makes GitHub offer **Compare & pull request**. In the PR description explain *what* changed,
   *why*, and *how you tested it*; add screenshots for UI changes.
6. Reviewers comment on specific lines. You answer or push more commits to the same branch - the PR updates
   automatically. Keep PRs small (a few hundred lines at most) so they can be reviewed properly.
7. The CI workflow above runs on every push and PR: it checks out the code, installs Python 3.12 and runs the
   tests. Teams protect `main` so a PR cannot be merged while CI is red or without an approval.
8. After merging, pull `main` and delete the branch locally (GitHub can delete the remote branch for you).

**Good code-review manners.** As a reviewer: be specific and kind, explain *why* ("this loops over the list twice;
a set would make lookups O(1)"), separate must-fix from nice-to-have, and praise good ideas. As an author: don't
take comments personally, answer every one, and say thank you. Review is about the code, not the person.

**A useful README** answers: What is this? How do I install and run it? How do I run the tests? What does it look
like (a screenshot or example output)? Who made it and under which licence?

## Another worked example

Your team protects `main`: a pull request can be merged only when its rules are satisfied. This program imitates
those rules and explains why each pull request can or cannot be merged.

```python
pull_requests = [
    {"number": 17, "author": "rina", "approved_by": ["karim"], "ci": "passed", "conflicts": False},
    {"number": 18, "author": "karim", "approved_by": ["karim"], "ci": "passed", "conflicts": False},
    {"number": 19, "author": "mina", "approved_by": ["rina"], "ci": "failed", "conflicts": True},
]

def blockers(pr):
    problems = []
    others = [name for name in pr["approved_by"] if name != pr["author"]]
    if not others:
        problems.append("needs approval from a teammate")
    if pr["ci"] != "passed":
        problems.append("CI is not green")
    if pr["conflicts"]:
        problems.append("has merge conflicts")
    return problems

for pr in pull_requests:
    problems = blockers(pr)
    if problems:
        print(f"PR #{pr['number']} blocked: " + ", ".join(problems))
    else:
        print(f"PR #{pr['number']} can be merged")
```

What is new here:

* Approving your own pull request does not count, which is why the list `others` leaves the author out.
* A pull request can have **several** blockers at once, so the function collects all of them before reporting.
* Merge conflicts block a merge even when a review exists: update your branch from `main`, resolve them and push.
* The output is `PR #17 can be merged`, `PR #18 blocked: needs approval from a teammate` and
  `PR #19 blocked: CI is not green, has merge conflicts`.

## Common mistakes

* **`git push --force` on a shared branch** overwrites teammates' commits. If you truly must after a rebase of your
  own branch, use `git push --force-with-lease`, and never on `main`.
* **Working directly on `main`.** Always branch, even when working alone - it builds the habit and keeps `main`
  working.
* **Giant pull requests** that mix a feature, a refactor and formatting changes. Nobody can review 3,000 lines well.
* **Committing secrets** and pushing them. Bots scan GitHub for leaked keys within minutes. Rotate the key at once;
  deleting the commit is not enough.
* **Empty or default README.** A portfolio repo with no explanation looks abandoned.
* **Ignoring a red CI check** and asking someone to "just merge it". Read the log, reproduce locally, fix it.

## Try it yourself

Do these with a practice repository of your own on GitHub.

1. Run `git remote -v` inside your local project.
   *Expected:* two lines for `origin`, one marked `(fetch)` and one marked `(push)`.
2. Edit `README.md` on the GitHub website and commit there, then run `git fetch` followed by `git status`.
   *Expected:* Git says your branch is behind `origin/main` by 1 commit, and your file is not changed yet.
3. Now run `git pull` and open the file again.
   *Expected:* the change you made on the website is in your local file.

Run `git status` whenever you are unsure; it usually tells you the next command.

## Mini assignment

1. Create a GitHub account (if you have none) and an empty repository `git-practice`.
2. Push your local `git-practice` repo with `git remote add` and `git push -u origin main`.
3. Open an issue "Add a README" in the repository.
4. On a branch `docs/readme`, write a README with the five sections listed above, commit with a professional
   message that contains `Closes #1`, push, open a pull request, review your own diff on GitHub, and merge it.
   Check that the issue closed itself.
5. Bonus: add the CI workflow file with one small `unittest` test and watch the green tick appear on a PR.

## Summary

* A **remote** (usually `origin`) is another copy of the repo; `clone`, `push`, `pull` and `fetch` move commits.
* Team flow: pull `main` -> branch per issue -> small commits -> push -> pull request -> review + CI -> merge.
* Commit messages: short imperative subject, blank line, a body explaining *why*, issue references.
* Issues plan the work, READMEs explain the project, CI keeps `main` green.
* Next you will learn how browsers and servers talk to each other with **HTTP and JSON**.
