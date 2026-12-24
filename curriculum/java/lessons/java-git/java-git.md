---
id: java-git
title: Git and GitHub for Java Projects
module: java-git
order: 1
difficulty: beginner
minutes: 40
language: java
prerequisites: [java-gradle]
objectives:
  - Explain commits, branches, remotes and pull requests in plain words.
  - Write a .gitignore for Maven/Gradle/IntelliJ projects and keep secrets out of Git.
  - Follow a feature-branch workflow from branch to pull request to merge.
  - Write clear commit messages and resolve a simple merge conflict.
challenges: [java-git-ch-merge-conflict, java-git-ch-leaked-password]
quiz:
  - type: choice
    question: Which of these should NOT be committed in a Java project?
    options: ["pom.xml", "src/main/java/com/shop/Order.java", "target/shop-1.0.jar", "mvnw"]
    answer: 2
    explanation: target/ (and build/) contain generated output that anyone can rebuild. Commit sources, build files and the wrapper.
  - type: choice
    question: You accidentally committed a database password and pushed it. What is the right first step?
    options:
      - "Delete the line in a new commit and forget it"
      - "Rotate (change) the password immediately, then remove it from the code and history"
      - "Make the repository private"
      - "Rename the file"
    answer: 1
    explanation: Once pushed, assume the secret is leaked - it is still in history and maybe in clones. Rotate it first, clean up second.
  - type: choice
    question: What does `git switch -c feature/login` do?
    options:
      - "Deletes the branch feature/login"
      - "Creates a new branch called feature/login and switches to it"
      - "Merges feature/login into main"
      - "Pushes the branch to GitHub"
    answer: 1
    explanation: switch -c (or the older checkout -b) creates and checks out a new branch starting from the current commit.
  - type: output
    question: "Using the exercise's matcher with the patterns target/, *.class, .idea/ and application-local.properties, what is printed for the path src/main/java/App.java?"
    code: |
      System.out.println(isIgnored("src/main/java/App.java") ? "IGNORED" : "TRACKED");
    answer: "TRACKED"
    explanation: No pattern matches - it is not in target/ or .idea/, does not end with .class and is not application-local.properties.
  - type: choice
    question: Which commit message is the most useful?
    options: ["fix", "changes", "Fix NPE in OrderService when customer has no address", "asdf"]
    answer: 2
    explanation: A good message says what changed and why, in the imperative mood, so the history explains itself.
  - type: output
    question: "A `.gitignore` directory pattern such as `build/` matches a folder of that name, not a file name that merely starts with it. What does this matcher print?"
    code: |
      import java.util.*;

      public class Main {
          static boolean inFolder(String path, String folder) {
              String[] parts = path.split("/");
              return Arrays.asList(parts).subList(0, parts.length - 1).contains(folder);
          }

          public static void main(String[] args) {
              System.out.println(inFolder("app/build/libs/app.jar", "build"));
              System.out.println(inFolder("app/build.gradle", "build"));
              System.out.println(inFolder("build", "build"));
          }
      }
    answer: |
      true
      false
      false
    explanation: Only the parts before the last one are folders. build.gradle is a file, and a path that is just build is treated as a file too, so only the first path is inside a build folder.
  - type: choice
    question: A commit that is already pushed to the shared main branch broke the application. What is the safest way to undo it?
    options:
      - "git reset --hard to the older commit, then git push --force"
      - "git revert <commit>, which adds a new commit that undoes the change"
      - "Delete the repository and clone it again"
      - "Edit .gitignore so the change is no longer tracked"
    answer: 1
    explanation: revert keeps the history that teammates already have and only adds to it. reset with a forced push removes commits others may have built on.
exercise:
  prompt: >
    Write a tiny `.gitignore` matcher. The ignore patterns are fixed: `target/`, `build/`, `*.class`, `.idea/`,
    `application-local.properties`. Each input line is a file path using `/`. Print `IGNORED` or `TRACKED` for each
    line. Rules: a pattern ending in `/` matches when any directory in the path has that name; `*.ext` matches when
    the file name ends with `.ext`; any other pattern matches when the file name is exactly equal to it.
  language: java
  input: "target/classes/App.class\nsrc/main/java/App.java\n.idea/workspace.xml\nsrc/main/resources/application-local.properties\nsrc/main/resources/application.properties\nlib/Helper.class\n"
  starter: |
    import java.util.*;

    public class Main {
        static final List<String> PATTERNS = List.of("target/", "build/", "*.class", ".idea/", "application-local.properties");

        static boolean isIgnored(String path) {
            return path.startsWith("target/");
        }

        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            while (in.hasNextLine()) {
                String path = in.nextLine().trim();
                if (!path.isEmpty()) System.out.println(isIgnored(path) ? "IGNORED" : "TRACKED");
            }
        }
    }
  expectedOutput: |
    IGNORED
    TRACKED
    IGNORED
    IGNORED
    TRACKED
    IGNORED
  hint: Split the path on "/". The last part is the file name; the other parts are directories. Loop over PATTERNS and handle the three kinds of pattern.
  solution: |
    import java.util.*;

    public class Main {
        static final List<String> PATTERNS = List.of("target/", "build/", "*.class", ".idea/", "application-local.properties");

        static boolean isIgnored(String path) {
            String[] parts = path.split("/");
            String fileName = parts[parts.length - 1];
            List<String> dirs = Arrays.asList(parts).subList(0, parts.length - 1);
            for (String p : PATTERNS) {
                if (p.endsWith("/")) {
                    if (dirs.contains(p.substring(0, p.length() - 1))) return true;
                } else if (p.startsWith("*.")) {
                    if (fileName.endsWith(p.substring(1))) return true;
                } else if (fileName.equals(p)) {
                    return true;
                }
            }
            return false;
        }

        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            while (in.hasNextLine()) {
                String path = in.nextLine().trim();
                if (!path.isEmpty()) System.out.println(isIgnored(path) ? "IGNORED" : "TRACKED");
            }
        }
    }
---

## Why it matters

Git is how every software team stores code, shares it and reviews it. Your portfolio lives on GitHub, recruiters
open it, and on day one of any job you will clone a repository, create a branch and open a pull request. Java
projects add their own traps: build folders full of `.class` files and jars, IDE settings that differ per
developer, and configuration files with database passwords. Knowing what to commit - and what never to commit - is
as important as knowing the commands.

## The simple explanation

* **Repository (repo)** - your project folder plus its full history (stored in the hidden `.git` folder).
* **Commit** - a saved snapshot of the files you *staged* (`git add`), with a message and an author.
* **Branch** - a movable label pointing to a line of commits. `main` is the shared, stable line; you do new work on
  a **feature branch** such as `feature/student-search`.
* **Remote** - a copy of the repo on a server, usually called `origin` (GitHub, GitLab, Bitbucket).
* **Push / pull** - send your commits to the remote / bring others' commits down.
* **Pull request (PR)** - a GitHub request to merge your branch into `main`, where teammates review the diff and CI
  runs the tests.
* **Merge conflict** - two branches changed the same lines; Git asks you to decide the final version.

**`.gitignore`** lists files Git should not track. For Java, that means build output (`target/`, `build/`,
`*.class`, `*.jar` you built), IDE files (`.idea/`, `*.iml`, `.vscode/`), OS junk (`.DS_Store`, `Thumbs.db`), logs,
and local configuration with secrets (`application-local.properties`, `.env`).

Secrets (passwords, API keys, JWT signing keys) belong in environment variables or a secret manager, never in Git.

## Real-world analogy

Git is a time machine plus a parallel-universe generator for your project folder. Each commit is a photo of the
folder you can always return to. A branch is a parallel universe where you try an idea without disturbing anyone.
A pull request is the meeting where the team looks at your universe and decides whether to merge it into the real
one. `.gitignore` is the list of things you never photograph: the mess on the kitchen counter (build output) and
the safe's combination (secrets).

## Visual explanation

```text
 main:        A---B-----------E (merge)
                   \         /
 feature/search:    C-------D
                    |       |
            git commit   git commit, git push, open PR -> review + CI -> merge

 working dir --git add--> staging area --git commit--> local repo --git push--> origin (GitHub)
```

## Code example

A `.gitignore` for a Maven or Gradle project edited with IntelliJ or VS Code:

```bash
# Build output
target/
build/
out/
*.class

# Gradle
.gradle/
!gradle/wrapper/gradle-wrapper.jar

# IDEs
.idea/
*.iml
.vscode/

# Logs and OS files
*.log
.DS_Store
Thumbs.db

# Local configuration and secrets
application-local.properties
application-local.yml
.env
```

A feature-branch workflow from start to finish:

```bash
git clone https://github.com/<you>/student-registry.git
cd student-registry
git switch -c feature/search-by-city          # new branch from main

# ... edit StudentService.java and StudentServiceTest.java ...
./mvnw test                                    # never push red tests
git status                                     # what changed?
git add src/main/java src/test/java
git commit -m "Add search by city to StudentService"
git push -u origin feature/search-by-city      # then open a Pull Request on GitHub

# after review, update your branch with the latest main
git switch main
git pull
git switch feature/search-by-city
git merge main                                 # or: git rebase main
```

When a merge conflict happens, Git marks the file:

```text
<<<<<<< HEAD
    return students.stream().filter(s -> s.city().equalsIgnoreCase(city)).toList();
=======
    return students.stream().filter(s -> s.city().equals(city)).sorted().toList();
>>>>>>> main
```

Edit it into the version you want, delete the markers, then `git add` the file and `git commit`.

## Step-by-step walkthrough

1. `target/` and `build/` cover all Maven and Gradle output; `*.class` catches stray compiled files anywhere.
2. `!gradle/wrapper/gradle-wrapper.jar` is an exception: the wrapper jar *must* be committed even though jars are
   usually build output.
3. `.idea/` and `*.iml` are personal IDE state; committing them causes endless noisy diffs between teammates.
4. `application-local.properties` holds your local database password. Commit an `application.properties` that reads
   secrets from environment variables (`spring.datasource.password=${DB_PASSWORD}`) instead.
5. `git switch -c` starts the feature branch; small, focused commits make the PR easy to review.
6. Running the tests before pushing keeps `main` green. CI (for example GitHub Actions running `./mvnw verify`) runs
   them again on the PR.
7. Updating your branch with `main` before merging surfaces conflicts on your machine, where you can run the tests.

## Another worked example

The first workflow went in a straight line. Real days get interrupted: you are halfway through
`feature/search-by-city` when production breaks, because a commit already on `main` changed the fee calculation.
You must park your unfinished work, undo the bad commit safely, and come back.

```bash
# halfway through the feature: StudentService.java is edited but not ready to commit
git stash push -u -m "search by city, half done"   # park all changes, -u includes new files

git switch main
git pull
git log --oneline -5                  # find the bad commit, say 9f3c2a1
git switch -c hotfix/late-fee
git revert --no-edit 9f3c2a1          # a NEW commit that undoes 9f3c2a1
./mvnw test                           # prove the fix before anyone sees it
git push -u origin hotfix/late-fee    # open a PR, get a review, merge

# back to the feature
git switch feature/search-by-city
git stash list                        # stash@{0}: On feature/search-by-city: search by city, half done
git stash pop                         # your edits return, the stash entry is removed

# once the hotfix is merged, bring it into the feature branch
git fetch origin
git merge origin/main
```

What is new here:

* `git stash` saves uncommitted changes and leaves a clean working folder, so you can switch branches without
  committing half-finished code.
* `git revert` does not remove history. It adds a commit named `Revert "..."` with the opposite change, so it is safe
  on a shared branch and the log shows what happened.
* The hotfix gets its own branch and pull request. Urgent does not mean untested or unreviewed.
* `git fetch` downloads the new commits without touching your files; `git merge origin/main` then adds them.
* Afterwards `git log --oneline` on `main` shows both the bad commit and, above it, the revert.

## Common mistakes

* **Committing build output or IDE folders.** If they are already tracked, adding them to `.gitignore` is not
  enough - run `git rm -r --cached target` once.
* **Committing secrets.** Rotate the secret immediately; history rewriting comes second. Tools like GitHub secret
  scanning will flag it anyway.
* **Huge "did stuff" commits.** One logical change per commit, with a message in the imperative mood ("Add",
  "Fix", "Refactor"). Many teams use Conventional Commits: `feat: add search by city`, `fix: handle empty name`.
* **Working directly on `main`.** Use branches and pull requests, even when you work alone - it builds the habit.
* **`git push --force` on shared branches.** It rewrites history others depend on. If you must, use
  `--force-with-lease` and only on your own branch.
* **Resolving conflicts without re-running tests.** A merge can compile and still be wrong.

## Try it yourself

Three short drills. Try them in a throw-away folder where you have run `git init`.

1. **First snapshot.** Create `notes.txt`, stage it and commit it. *Expected:* `git log --oneline` shows one line and
   `git status` says `nothing to commit, working tree clean`.
2. **Unstage without losing.** Edit `notes.txt`, run `git add notes.txt`, then take it out of the staging area.
   *Expected:* `git restore --staged notes.txt` leaves your edit in the file, and `git status` lists it under
   `Changes not staged for commit`.
3. **Make a conflict.** Create a branch, change line 1 of `notes.txt` and commit. Switch back, change the same line
   differently, commit, and merge the branch. *Expected:* Git reports `CONFLICT (content)` and the file contains
   the `<<<<<<<`, `=======` and `>>>>>>>` markers. Resolve it, `git add` and `git commit`.

Read `git status` after every command: it tells you the current state and usually the next command too.

## Mini assignment

Push one of your Java projects to GitHub properly: add the `.gitignore` above, make sure `target/` or `build/` is not
tracked (`git ls-files | findstr target` on Windows, `grep` on Linux/macOS), move any password into an environment
variable, and write a README with "How to run" and "How to test". Then create a branch, add a small feature with a
test, open a pull request to your own repository, review the diff yourself on GitHub, and merge it. Bonus: add a
GitHub Actions workflow that runs `./mvnw -B verify` on every push.

## Summary

* Commits are snapshots, branches are parallel lines of work, pull requests are reviewed merges.
* Ignore build output, IDE files, logs and local configuration; commit sources, build files and wrappers.
* Never commit secrets - and rotate them if you do.
* Small commits with clear messages, feature branches, green tests before pushing.
* Next: **JDBC**, how Java code talks to a relational database.
