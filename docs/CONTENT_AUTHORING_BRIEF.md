# Content Authoring Brief (for human and AI contributors)

You are writing curriculum for **Be A Programmer**, a local, offline-first developer academy. Learners range
from "never wrote code" to "preparing for a first job". Read these first:

1. `docs/CURRICULUM_ARCHITECTURE.md` - the file formats (the contract). Follow it exactly.
2. `curriculum/java/lessons/java-variables/java-variables.md` - the **quality bar** for a lesson.
3. `curriculum/java/challenges/java-variables-ch-*.yaml` - the quality bar for challenges.
4. The `track.yaml` of your track - module ids are fixed; do not edit `track.yaml` files.

## Non-negotiable rules

* **Real teaching, not placeholders.** Every lesson: 700-1600 words of body, all eight required `##` sections,
  at least one real code example, a 3-6 question quiz (mix `choice` and `output`), and an `exercise` and/or
  `challenges`. No filler sentences, no "Lorem", no "TODO: write later", no copy-pasted paragraphs between lessons.
* **Technically accurate and current.** Java 21, Spring Boot 3.5, Python 3.12+, Django 5.2/6.x, DRF 3.16,
  SQLite 3, Node 20+. If something differs between versions, say so.
* **Original wording only.** Never copy text from books, official docs, blogs or courses.
* **Beginner first, professional second.** Plain words and an analogy first, then the real terminology.
* **Everything runnable must really run.** Programs read stdin and write stdout. Java runnable programs are a
  single `public class Main` (other top-level non-public classes in the same file are fine). Mark snippets that are
  intentionally broken, partial, need a framework (Spring, Django, pandas...), or need files/network with
  `norun` in the info string: ```` ```java norun ````. SQL examples that should run use
  ```` ```sql dataset=school ```` (datasets: `school`, `shop`, `hr` in `datasets/sql/` - read the schema first).
* **Hidden tests must be meaningful** - edge cases (empty input, negative numbers, large values, duplicates), not
  copies of the public tests.
* **Hints are progressive**: hint 1 nudges the thinking, hint 2 narrows it down, hint 3 almost gives it away.
  Never put the full solution in a hint.
* Use ids exactly as specified: lesson id = file name; lesson lives in `lessons/<module-id>/`; challenge ids start
  with the module id followed by `-ch-` (e.g. `java-loops-ch-fizzbuzz`).
* Files are UTF-8 **without BOM**. Use the Write tool to create files. YAML strings that contain `: `, `#`, quotes
  or start with special characters must be quoted or use a `|` block.
* Stay inside the folders you were assigned. Do not edit other tracks, the backend or the frontend.

## Verify before you finish

Shell note: the Bash tool is broken on this machine - use **PowerShell**. Put the JDK on PATH first:

```powershell
$env:PATH = "$env:USERPROFILE\tools\jdk-21.0.13+9\bin;$env:PATH"
cd F:\be-a-programmer
python scripts/validate_curriculum.py --run --only curriculum/<your-track>/
```

The validator executes every exercise solution, every challenge solution against every test (and checks the
starter does NOT already pass), every predict-output answer, and every runnable example. **Finish only when your
files produce 0 errors**, and fix every warning about failing examples (or mark the snippet `norun` if it is
intentionally not runnable). Warnings about lessons owned by other writers not existing yet are fine.

## Report

When done, reply with: the list of files you created, lesson/challenge counts, the final validator summary line,
and anything you could not finish (be honest - unfinished modules are shown as "Planned" in the app, which is
fine; fake content is not).
