# Bangla translation and enrichment brief

Read this whole file before you touch any content. It is the contract for everyone (human or agent) who translates
Be A Programmer content into Bangla or enriches a lesson.

**Finished reference - open these first and copy their shape exactly:**

* `curriculum/fundamentals/lessons/fund-loops/fund-loops.md` (enriched English lesson)
* `curriculum/fundamentals/lessons/fund-loops/fund-loops.bn.md` (its Bangla overlay)
* `curriculum/fundamentals/challenges/fund-loops-ch-debug-index-error.yaml` and `.bn.yaml`

## 1. How translation works

Every content file may have a Bangla **overlay** next to it:

| English file | Overlay |
|---|---|
| `lessons/<module>/<id>.md` | `lessons/<module>/<id>.bn.md` |
| `challenges/<id>.yaml` | `challenges/<id>.bn.yaml` |
| `projects/<id>.yaml` | `projects/<id>.bn.yaml` |
| `<track>/track.yaml` | `<track>/track.bn.yaml` |
| `interview/<bank>.yaml` | `interview/<bank>.bn.yaml` |
| `resources/**/<id>.md` | `resources/**/<id>.bn.md` |
| `gamification.yaml` | `gamification.bn.yaml` |

An overlay contains **only the texts a learner reads**. Ids, code, tests, answers, expected output, difficulty,
minutes - everything that drives behaviour - always comes from the English file. Never copy those into an overlay
(the checker rejects any field that is not in the list below).

Translatable fields (everything else is forbidden in an overlay):

* **lesson front matter:** `title`, `objectives`, `quiz[]` → `question`, `options`, `explanation`;
  `exercise` → `prompt`, `hint`. The body below the front matter is the translated Markdown.
* **challenge:** `title`, `objective`, `instructions`, `hints`, `explanation`, `question`, `options`, `scenario`,
  `rootCause`, `hypotheses[]` → `text`, `why`.
* **project:** `title`, `summary`, `scenario`, `functional`, `nonFunctional`, `architecture`, `tasks`,
  `reviewChecklist`, `milestones[]` → `title`, `description`, `acceptance`; `api[]` → `description`.
* **track:** `title`, `tagline`, `description`, `outcomes`, `readiness`, `portfolio`, `stages[]` → `title`,
  `summary`, `modules[]` → `title`, `summary`.
* **interview bank:** `title`, `questions[]` → `question`, `answer`, `keyPoints`.
* **resource front matter:** `title`, `summary` (+ translated body).
* **gamification:** `levels[]` → `title`; `achievements[]` → `title`, `description`.

Alignment rules:

* Translate **every** translatable field that exists in the English file (the checker reports a missing one).
  Do not add a field the English file does not have (e.g. a hypothesis without `why` stays without `why`).
* A list of texts (`objectives`, `options`, `hints`, `keyPoints`, `acceptance`, ...) must have **exactly the same
  number of items in the same order** as the English list.
* A list of objects is matched **by `id`** when the English items have an `id` (stages, modules, milestones,
  interview questions, achievements) - repeat the `id` in the overlay item. Otherwise it is matched **by position**
  (quiz, hypotheses, api, levels): write one item per English item, in the same order. Quiz items carry only
  `question`, `explanation` and (choice questions) `options` - never `type`, `code` or `answer`.
* `options` keep their order - the correct answer index comes from English.
* If an English text is only code or a literal value (an option like `range(10, 0, -2)`), repeat it unchanged.

## 2. Bangla style

Write the way a good Bangladeshi senior developer explains things to a junior: clear, warm, standard written Bangla
(প্রমিত চলিত), addressing the learner as **আপনি**. Translate the meaning, not word by word - a sentence should read
as if it was written in Bangla. Do not shorten: every paragraph, bullet, table row and step of the English text
must be present.

* **Keep in English (Latin letters):** all code, keywords, identifiers, file names, commands, error messages,
  program output, library/product/company names, and technical terms that developers say in English:
  `variable`→ভেরিয়েবল is fine (common transliterations are welcome), but never invent a Bangla word for things
  like `commit`, `merge`, `endpoint`, `middleware`, `foreign key`, `hash`, `token`, `thread`, `pipeline`.
  When in doubt keep the English term in Latin letters.
* **Common transliterations to use consistently:** ভেরিয়েবল, ফাংশন, লুপ, লিস্ট, স্ট্রিং, অ্যারে, অবজেক্ট, ক্লাস, মেথড,
  ডেটা, ডেটাবেস, টেবিল, কুয়েরি, সার্ভার, ক্লায়েন্ট, ব্রাউজার, ফাইল, ফোল্ডার, প্রজেক্ট, টেস্ট, বাগ, ডিবাগ, কোড, প্রোগ্রাম,
  ইনপুট, আউটপুট, রান, প্রিন্ট, রিকোয়েস্ট, রেসপন্স, মডেল, লেসন, চ্যালেঞ্জ, কুইজ, ইন্টারভিউ.
* The first time an important English term appears in a lesson you may add a short Bangla gloss in brackets.
* **Code blocks are never translated.** Every fenced block with a language (```python, ```java, ```sql, ```bash,
  ```json ...) must be **byte-for-byte identical** to the English block, comments included, with the same info
  string (`python norun`, `sql dataset=shop` ...). Blocks without a language or with ```text (diagrams) may have
  their labels translated, but keep the drawing aligned and the same number of blocks in the same order.
* In **challenges, projects and interview answers** a ```text block is almost always literal program output, a
  log, command output or a required output format: keep it byte-for-byte unchanged. Translate labels inside a
  ```text block only when it is clearly a prose diagram in a lesson or resource.
* Options/list items that mix prose and code: translate the prose, keep the code or literal part unchanged.
  Pure literals (`"D, A, C, B, E"`, `git restore --staged notes.txt`) are repeated unchanged.
* Texts a program prints or expects, output-format placeholders (`days -> fee`, `no data`) and quoted UI/program
  strings ("Insufficient funds") stay in English.
* More terms that stay in Latin letters: bit, byte, binary, hex, port, permission, breakpoint, debugger, staging,
  sprint, retrospective, salt, encryption, encoding, compiler, interpreter, bytecode, framework, library, API,
  cache, deploy, container. Language names are transliterated where common: পাইথন, জাভা, জাভাস্ক্রিপ্ট; others
  (Django, Spring Boot, SQL, Solidity, React) stay in English. Currency "taka" is টাকা.
* A YAML value that contains an inner `"..."` or a backtick anywhere is safest fully double-quoted with `\"`
  escapes (or written as a `|` block).
* Inline code in backticks stays exactly as in English.
* Numbers stay as Latin digits (`3`, `61000`) in running text too, because they must match program output.
* Use `।` to end Bangla sentences. Keep Markdown structure identical: same headings (translated), same lists,
  tables, bold/italic, links.
* **Section headings** - use exactly these for the standard sections, in every lesson:

  | English | Bangla |
  |---|---|
  | Why it matters | কেন এটা গুরুত্বপূর্ণ |
  | The simple explanation | সহজ ব্যাখ্যা |
  | Real-world analogy | বাস্তব জীবনের উপমা |
  | Visual explanation | ছবিতে ব্যাখ্যা |
  | Code example | কোড উদাহরণ |
  | Step-by-step walkthrough | ধাপে ধাপে বিশ্লেষণ |
  | Another worked example | আরেকটি উদাহরণ |
  | Common mistakes | সাধারণ ভুলগুলো |
  | Try it yourself | নিজে চেষ্টা করুন |
  | Mini assignment | ছোট অ্যাসাইনমেন্ট |
  | Summary | সারসংক্ষেপ |

  Other headings: translate naturally. The number of `## ` headings must equal the English file.
* YAML: quote a value with `"` when it contains `: `, `#`, starts with a backtick, `[`, `{`, `*`, `&`, `!`, `|`,
  `>`, `'`, `"`, `%`, `@`, or `-` followed by a space. Use `|` blocks for multi-line Markdown texts and keep line
  length around 120 characters. Files are UTF-8 **without BOM**, LF line endings.

## 3. Enriching a lesson (English first, then Bangla)

Before translating a lesson, enrich the **English** file with exactly these three additions (skip an addition only
if the lesson already has that section):

1. **`## Another worked example`** - placed directly after `## Step-by-step walkthrough` (after any text that
   belongs to the walkthrough). A second, *different* realistic problem solved with the lesson's ideas: 2-3
   sentences of setup, one complete code block (15-35 lines), then a "What is new here:" bullet list (3-5 bullets)
   that explains the parts the first example did not show and states the exact output. It must teach something the
   first example did not (another pattern, an edge case, a combination with an earlier topic).
2. **`## Try it yourself`** - placed directly before `## Mini assignment`. An intro line, then **three** short
   numbered drills of rising difficulty, each with an *Expected:* result the learner can check, then one closing
   line of advice. No solutions.
3. **Two more quiz questions** appended to `quiz:` (so 7 or more in total). Prefer one `type: output` question (when
   the lesson has runnable code) and one `type: choice` question that tests understanding, not memory. Each needs a
   real `explanation`.

Rules for the new English content:

* Match the lesson's language, level and tone; no topic that is taught only in a later lesson.
* The code must be correct and its stated output must be real. **Run it** before you write the output down
  (python/java/node are on this PC; see section 5). Code blocks in `python`, `java` (with `class Main`),
  `javascript` and `sql dataset=...` are executed by the validator - a block that cannot run standalone (needs a
  framework, network, files, user interaction, a database that is not there) must be marked `norun`, like the
  other blocks of that lesson already are. Follow what the existing blocks in the same lesson do.
* For `type: output` quiz questions the `answer` must be the exact stdout of `code`; run it.
* For non-code lessons (career, theory, process) the worked example is a worked *scenario* (a realistic case walked
  through step by step, may use a ```text block) and the drills are short written/thinking tasks with a model
  result.
* Do not rewrite or remove existing content. Do not change ids, order, minutes, challenges, or the existing quiz
  questions. Add `minutes` + 10 is NOT wanted - leave `minutes` alone.
* Keep the existing required sections; `## Summary` stays last.

Then write/complete the Bangla overlay for the whole enriched lesson (all sections, all quiz questions, exercise).
The 11 `fund-*` lessons that already have a `.bn.md` only need: the two new sections translated, and `quiz` +
`exercise` added to their front matter - plus a read-through to fix anything unnatural.

## 4. Challenges, projects, interview banks, tracks, resources

Translation only - **do not change the English files** of these. Create the overlay with every translatable field.
Starter code, tests, solutions, `code`, `errorOutput`, `answer`, `dataset`, `readme`, `schema`, API methods/paths
are never in an overlay.

## 5. Checking your work (mandatory)

Run from `F:\be-a-programmer` (PowerShell; use `python`, not `python3`):

```powershell
python scripts\validate_translations.py --only <path-fragment>      # must print 0 error(s) for your files
python scripts\validate_curriculum.py --run --only <path-fragment>  # must print 0 error(s), 0 warning(s)
```

`--only` matches any part of the path with forward slashes, e.g. `--only java/lessons/java-intro` or
`--only fund-loops`. Run the checks per module while you work, not once at the end, and fix everything they
report. Other people are working on other modules at the same time: **only create or edit the files assigned to
you**, never run the validators without `--only`, never run Maven/npm, never use git, and do not start servers.

Write files with a tool that produces UTF-8 without BOM (the Write/Edit tools do). In PowerShell never use
`Set-Content`/`Out-File` for content files.

Before you finish, re-read one of your Bangla lessons from top to bottom as a learner would. If a sentence sounds
like a machine translation, rewrite it.
