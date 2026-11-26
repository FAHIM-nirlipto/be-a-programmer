# Git basics: commits, branches and merges

Git is a distributed version control system. Every developer has a full copy of the
repository history on their own machine, so most operations (viewing history, creating
branches, committing) work offline and are very fast.

## Commits

A commit is a snapshot of your project at a point in time. Before committing you add
changes to the staging area with `git add`. The staging area lets you choose exactly which
changes go into the next commit, so one commit can describe one logical change.
Write commit messages in the imperative mood, for example "Add login form validation",
and keep the first line under about fifty characters.

## Branches

A branch is just a movable pointer to a commit. Creating a branch is cheap, so teams create
a feature branch for every piece of work: `git switch -c feature/search`. When the work is
finished the branch is merged back into the main branch, usually through a pull request
that teammates review.

## Merging and conflicts

When two branches change the same lines of the same file, Git cannot decide which version
to keep and reports a merge conflict. Git marks the conflicting region with `<<<<<<<`,
`=======` and `>>>>>>>` markers. You resolve the conflict by editing the file to the
correct final content, removing the markers, then running `git add` and `git commit`.
Pulling the main branch into your feature branch often keeps conflicts small.

## Undoing things

`git restore <file>` throws away uncommitted changes in a file. `git revert <commit>` creates a
new commit that undoes an earlier one, which is safe on shared branches because it does not
rewrite history. `git reset --hard` rewrites history and should not be used on branches
other people have already pulled.
