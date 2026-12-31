# Curriculum Architecture

All educational content lives in version-controlled files under `curriculum/` and `datasets/`.
The backend loads it at startup (`CurriculumLoader`) and serves it through the API. **No lesson, challenge or
project is hard-coded in a UI component** — add a file, restart (or press *Reload curriculum* on the Admin page) and
it appears everywhere.

```text
curriculum/
├── <track-id>/                     one folder per career track
│   ├── track.yaml                  roadmap: stages → modules (the skill tree)
│   ├── lessons/<module-id>/<lesson-id>.md        lesson (English)
│   ├── lessons/<module-id>/<lesson-id>.bn.md     optional Bangla translation
│   ├── challenges/<challenge-id>.yaml            challenges, debugging missions, SQL tasks
│   └── projects/<project-id>.yaml                project briefs with milestones
├── interview/<bank-id>.yaml        interview question banks
└── resources/<category>/<id>.md    cheat sheets, glossary, guides
datasets/sql/<dataset>.sql          SQLite datasets used by SQL challenges and the playground
```

Validate everything with:

```bash
python scripts/validate_curriculum.py            # structure + references
python scripts/validate_curriculum.py --run      # also executes every reference solution against its tests
```

The backend test suite runs the same structural checks (`CurriculumLoaderTest`).

---

## 1. Tracks (`track.yaml`)

```yaml
id: java                       # == folder name
title: Java Developer
tagline: From your first class to production Spring Boot services.
icon: coffee                   # lucide icon name (frontend maps a known set)
color: "#f97316"
order: 2
description: >
  Markdown paragraph shown on the roadmap page.
prerequisites: [fundamentals]  # other track ids that should come first (advice, not a lock)
languages: [java, sql]
estimatedHours: 450            # honest estimate for an average learner
outcomes:                      # "after this track you can ..."
  - Build and test a layered Spring Boot REST API backed by a relational database.
readiness:                     # professional readiness criteria
  - You can explain the JVM, heap vs stack and garbage collection in plain words.
portfolio:                     # portfolio requirements
  - A public repository with a Spring Boot API, tests, README and Docker setup.
interview: java                # id of curriculum/interview/<id>.yaml (optional)
stages:
  - id: java-core
    title: Java Core
    summary: Syntax, control flow and the object model.
    modules:
      - id: java-intro          # globally unique; also the SKILL id
        title: Java Introduction
        summary: What Java is, where it runs and why companies use it.
```

Module order in the file **is** the learning order. A module with no lessons is shown as *Planned* —
the coverage report (`docs/CURRICULUM_COVERAGE.md`, `GET /api/curriculum/coverage`) is computed, never hand-edited.

## 2. Lessons (`lessons/<module-id>/<lesson-id>.md`)

Markdown with YAML front matter.

```markdown
---
id: java-variables               # globally unique, kebab-case, prefixed with the track id
title: Variables and Data Types
module: java-variables           # module id from track.yaml
order: 1                         # position inside the module
difficulty: beginner             # beginner | intermediate | advanced
minutes: 25                      # realistic reading + practice time
language: java                   # default language of ```code blocks``` (java|python|sql|javascript|text|bash|...)
prerequisites: [java-hello-world]
objectives:                      # "What you will learn" (3-5 items)
  - Declare variables with the right type.
challenges: [java-ch-swap-values] # optional challenge ids to practise next
projects: []                     # optional project ids
quiz:                            # knowledge check, 3-6 questions, graded on the SERVER
  - type: choice
    question: Which type stores 3.75?
    options: ["int", "double", "boolean", "char"]
    answer: 1                    # zero-based index - never sent to the browser
    explanation: double holds numbers with a fractional part.
  - type: output                 # predict-the-output question
    question: What does this print?
    code: |
      int x = 7 / 2;
      System.out.println(x);
    answer: "3"
    explanation: Integer division drops the fractional part.
exercise:                        # interactive exercise, checked by really running the code
  prompt: Change the program so it prints your age next year.
  language: java
  starter: |
    public class Main {
        public static void main(String[] args) {
            int age = 20;
            System.out.println(age);
        }
    }
  expectedOutput: "21"
  hint: Add 1 before printing.
  solution: |
    ...
---

## Why it matters
## The simple explanation
## Real-world analogy
## Code example
## Step-by-step walkthrough
## Common mistakes
## Mini assignment
## Summary
```

Rules:

* **All eight `##` sections above are required, in that order.** You may add extra `##`/`###` sections
  (e.g. `## Visual explanation`, `## Going further`) between them.
* "What you will learn" = `objectives`; "Interactive exercise" = `exercise`; "Knowledge quiz" = `quiz`;
  "Practice challenge" = `challenges`; "Next lesson" is computed from module order. Do **not** write these as
  body sections.
* Visual explanations are ASCII diagrams in ```` ```text ```` blocks (they render in every theme and offline).
* Code blocks whose info string is `java`, `python`, `sql` or `javascript` get a **Run** button.
  Java snippets that should run must be a complete `public class Main` program. SQL snippets run against the
  dataset named in the info string: ```` ```sql dataset=school ````.
* `exercise` is optional only for pure-concept lessons (track `fundamentals` stage 0/1). Every lesson must have
  a `quiz` with at least 3 questions **and** at least one of `exercise` / `challenges`.
* Programs read input from **stdin** and write to **stdout**. No network, no files outside the working directory.
* Java: JDK 21, class `Main`. Python: 3.12+ standard library only (except ML lessons, which say so).
  JavaScript: Node 20+. SQL: SQLite 3 dialect.
* Write for a complete beginner first, then introduce professional terms. Original text only — never copy books,
  docs or paid courses.

### Bangla translation (`<lesson-id>.bn.md`)

Same front matter keys are optional; only `title`, `objectives` and the body are read. Code stays in its original
language. If a translation is missing, the English lesson is shown with a "not yet translated" note.

## 3. Challenges (`challenges/<challenge-id>.yaml`)

```yaml
id: java-ch-fizzbuzz
title: FizzBuzz, the honest way
module: java-loops               # the skill this challenge proves
type: write-code
difficulty: easy                 # easy | medium | hard
minutes: 15
objective: Combine loops and conditions to classify numbers.
lessons: [java-loops]            # related lessons
language: java
instructions: |
  Markdown task description. Say exactly what input arrives on stdin and what must be printed.
starter: |
  public class Main { ... }
hints:                           # progressive; revealed one at a time, at least 2
  - Think about the order of your if-statements.
  - A number divisible by both 3 and 5 is divisible by 15.
tests:                           # at least 3, at least 1 hidden
  - name: small range
    input: "5\n"
    expected: "1\n2\nFizz\n4\nBuzz"
  - name: big range
    input: "15\n"
    expected: "..."
    hidden: true                 # hidden tests NEVER leave the server
checks:                          # optional static checks on the submitted source (regex)
  mustContain: ["for\\s*\\("]
  mustNotContain: ["System\\.exit"]
explanation: |
  Why the reference solution works (shown after solving or after revealing the solution).
solution: |
  public class Main { ... }
```

| `type` | What the learner does | Required extra keys | Grading |
|---|---|---|---|
| `write-code` | solve a problem | `language starter tests solution` | run tests |
| `find-bug` | fix broken code | same as write-code (starter = buggy code) | run tests |
| `complete-code` | fill the `// TODO` gaps | same | run tests |
| `refactor` | improve ugly but working code | same + usually `checks` | run tests + checks |
| `build-feature` | implement a feature in a small codebase | same; `starter` may be multi-file, see below | run tests |
| `debugging-mission` | investigate and fix | same + `scenario errorOutput hypotheses rootCause` | run tests |
| `sql` | write a query | `language: sql`, `dataset`, `starter`, `solution`, optional `ordered: true` | result set compared with the solution's result set |
| `predict-output` | predict printed output | `language code answer` | normalised text compare |
| `multiple-choice` | answer a concept question | `question options answer` | index compare |
| `arrange-steps` | put shuffled steps in the right order | `question options answer`: `options` are the steps as displayed (shuffled), `answer` is a **string** with the option indexes in correct order, e.g. `"2,0,3,1"`. Exactly one order may be right. | position compare, partial score |
| `code-reading` | explain unfamiliar code | `language code question options answer` | index compare |

Debugging missions add:

```yaml
scenario: |
  The story: who reported what, and what they expected.
errorOutput: |
  Exception in thread "main" java.lang.NullPointerException ...
hypotheses:                       # the learner picks the most likely root cause before editing
  - text: The list was never initialised.
    correct: true
  - text: The JVM ran out of memory.
    correct: false
    why: An OutOfMemoryError looks different - read the exception name.
rootCause: |
  Root-cause write-up revealed after the fix passes.
```

Multi-file starters (Java/Python projects): use `files` instead of `starter`:

```yaml
files:
  - name: Main.java
    content: |
      ...
  - name: Account.java
    content: |
      ...
solutionFiles: [ ...same shape... ]
```

Output comparison normalises `\r\n` to `\n`, strips trailing spaces on each line and trailing blank lines.

## 4. Projects (`projects/<project-id>.yaml`)

```yaml
id: java-student-management-api
title: Student Management REST API
track: java
level: intermediate              # beginner | elementary | intermediate | advanced | professional
hours: 20
summary: One paragraph.
scenario: |
  A real-world story: the client, their problem.
functional: [ "Create, list, update and delete students", ... ]
nonFunctional: [ "Input validation with clear error messages", ... ]
architecture: |
  Markdown + ```text diagram.
schema: |
  CREATE TABLE ...
api:
  - { method: GET, path: /api/students, description: Paged list of students }
tasks: [ "Generate the project with Spring Initializr", ... ]
milestones:
  - id: m1
    title: Design the data model
    description: ...
    acceptance: [ "Entity diagram committed to docs/", ... ]
implementations:
  - stack: Java + Spring Boot
    path: starter-projects/java-springboot/student-management   # folder in this repo
    run: |
      cd starter-projects/java-springboot/student-management
      mvn spring-boot:run
readme: |
  README template in Markdown.
reviewChecklist: [ "All tests pass with mvn test", ... ]
```

Milestones are self-assessed (the learner ticks every acceptance item); the UI labels them as such.

## 5. Interview banks (`interview/<id>.yaml`)

```yaml
id: java
title: Java Developer Interview
track: java
questions:
  - id: java-iq-1
    type: concept              # concept | technical | coding | sql | debugging | system-design | behavioral
    difficulty: easy
    question: What is the difference between == and equals() for Strings?
    keyPoints: ["== compares references", "equals compares content", "string pool"]
    answer: |
      Model answer in Markdown.
    challenge: java-ch-palindrome   # optional: coding questions point at a runnable challenge
```

## 6. Resources (`resources/<category>/<id>.md`)

```markdown
---
id: git-cheatsheet
title: Git Cheat Sheet
category: cheatsheet     # cheatsheet | command-reference | debugging-guide | glossary | project-guide |
                         # interview-notes | api-example | sql-example | architecture | setup-guide
tracks: [fundamentals, java, python]
languages: [bash]
summary: One-line description used in search results.
---
Markdown body.
```

## 7. SQL datasets (`datasets/sql/<name>.sql`)

Plain SQLite DDL + INSERTs, small (< 200 rows per table), realistic, fully original. Every SQL execution starts from
a fresh in-memory copy, so learners can `DELETE` freely.
