---
title: পাইথন প্রজেক্টের জন্য Git
objectives:
  - সঠিক .gitignore সহ একটি পাইথন প্রজেক্টের repository শুরু করা।
  - প্রতিদিনের চক্র - status, add, commit, log, diff - অর্থবহ commit message সহ ব্যবহার করা।
  - feature branch এ কাজ করে merge করা; সাধারণ ভুল থেকে উদ্ধার পাওয়া।
  - secret, virtual environment ও generated ফাইল history এর বাইরে রাখা; pre-commit hook কী করে তা জানা।
quiz:
  - question: নিচের কোনটি একটি পাইথন প্রজেক্টের .gitignore এ থাকা উচিত?
    options:
      - "pyproject.toml"
      - ".venv/ এবং __pycache__/"
      - "tests/"
      - "README.md"
    explanation: venv আর bytecode cache হলো generated এবং মেশিন-নির্দিষ্ট। প্রজেক্টের config, টেস্ট ও ডকুমেন্টেশন অবশ্যই commit করতে হবে।
  - question: আপনি API key থাকা .env নামের একটি ফাইল commit করে push করেছেন। সঠিক প্রথম পদক্ষেপ কী?
    options:
      - নতুন একটি commit এ ফাইলটি মুছে দিন - তাতেই GitHub থেকে সরে যাবে
      - সাথে সাথে key টি revoke/rotate করুন, তারপর ফাইলটি সরিয়ে .env কে .gitignore এ যোগ করুন
      - repository টি private করে কাজ চালিয়ে যান
      - ফাইলটির নাম বদলে দিন
    explanation: যা push হয়েছে তা history তে আছে এবং হয়তো ইতিমধ্যে কপি হয়ে গেছে। secret rotate করাই একমাত্র নিরাপদ সমাধান; history rewrite করা গৌণ বিষয়।
  - question: "`git add -p` কী করে?"
    options:
      - ignore করা ফাইলসহ সব ফাইল যোগ করে
      - hunk ধরে ধরে পরিবর্তন দেখে stage করতে দেয়
      - remote এ push করে
      - p নামে একটি নতুন remote যোগ করে
    explanation: interactive patch staging ছোট ও একক উদ্দেশ্যের commit বানাতে সাহায্য করে।
  - question: ছোট একটি স্ক্রিপ্ট ঠিক করে কোন path ignore হবে। এটি কী প্রিন্ট করে?
    explanation: fnmatch shell ধরনের wildcard ব্যবহার করে, যা .gitignore pattern এর মতো (তবে আরও সরল)।
  - question: এই স্ক্রিপ্টটি `git status --short` এর আউটপুট ফরম্যাটের লাইন পড়ে। এটি কী প্রিন্ট করে?
    explanation: প্রথম কলামটি staging area বোঝায়। README.md এর সেখানে ফাঁকা (বদলেছে কিন্তু stage হয়নি) এবং notes.txt untracked (??), তাই মাত্র দুটি ফাইল commit হবে।
  - question: "settings.py তে `CONFLICT (content)` দেখিয়ে একটি merge থেমে গেল। আপনার কী করা উচিত?"
    options:
      - .git ফোল্ডার মুছে আবার clone করা
      - ফাইলটি কাঙ্ক্ষিত ফলাফল অনুযায়ী সম্পাদনা করে conflict marker গুলো সরানো, তারপর git add ও git commit করা
      - অন্য branch কে overwrite করতে git push --force চালানো
      - marker সহই ফাইলটি commit করে পরে ঠিক করা
    explanation: একই লাইনের দুটি পরিবর্তনের মধ্যে Git নিজে বেছে নিতে পারে না। বিষয়বস্তু আপনি ঠিক করেন, সমাধান করা ফাইল stage করে commit করেন; git merge --abort আপনাকে merge এর আগের অবস্থায় ফিরিয়ে নেয়।
  - question: একটি খারাপ commit ইতিমধ্যে main এ push হয়ে গেছে এবং সহকর্মীরা সেটি pull করেছেন। কোন কমান্ডটি নিরাপদে তা বাতিল করে?
    options:
      - "git revert <commit-sha>"
      - "git commit --amend"
      - local থেকে commit টি মুছে git push --force
      - "git restore --staged ."
    explanation: revert খারাপ commit টিকে উল্টে দেয় এমন একটি নতুন commit যোগ করে, তাই কারো history rewrite হয় না। amend আর force push অন্যদের হাতে থাকা commit বদলে দেয়।
exercise:
  prompt: >
    `type: summary` এর মতো একটি convention মেনে চললে Git commit message চোখ বুলিয়ে পড়া সহজ হয়। `check_message`
    ফাংশনটি শেষ করুন যাতে যে message এর প্রথম লাইন অনুমোদিত কোনো type ও তারপর `: ` দিয়ে শুরু হয় এবং সর্বোচ্চ 50
    অক্ষরের, তার জন্য `ok` ফেরত দেয়, নাহলে `bad type` বা `too long` ফেরত দেয়। প্রোগ্রামটি প্রত্যাশিত চারটি লাইন
    প্রিন্ট করে।
  hint: 'message.splitlines()[0] দিয়ে প্রথম লাইন নিন। any(first.startswith(t + ": ") for t in ALLOWED) দিয়ে prefix যাচাই করুন, তারপর len(first) <= 50।'
---

## কেন এটা গুরুত্বপূর্ণ

প্রতিটি সফটওয়্যার টিম Git দিয়েই কোড সংরক্ষণ করে, পরিবর্তন review করে এবং release পাঠায়। নিয়োগকর্তারা ধরেই নেন আপনি
এটি ব্যবহার করতে জানেন - আপনার portfolio আসলে একগুচ্ছ Git repository, আর reviewer রা কোডের পাশাপাশি commit history ও
দেখেন।

পাইথন প্রজেক্টের Git পরিচ্ছন্নতার কিছু নির্দিষ্ট নিয়ম আছে: virtual environment, `__pycache__` ফোল্ডার, `.pyc` ফাইল,
টেস্ট cache, build artefact আর secret ভরা `.env` ফাইল **কখনোই** commit করা যাবে না, অথচ `pyproject.toml`,
`requirements.txt` আর টেস্ট অবশ্যই করতে হবে। এতে ভুল করলে জন্ম নেয় ফুলে-ফেঁপে ওঠা repository, "আমার মেশিনে তো চলে"
ধরনের সমস্যা, আর সবচেয়ে খারাপ - ফাঁস হয়ে যাওয়া password।

## সহজ ব্যাখ্যা

* **Repository** হলো আপনার প্রজেক্ট ফোল্ডার এবং সম্পূর্ণ history রাখা একটি লুকানো `.git` ফোল্ডার।
* **Commit** হলো message, author ও তারিখসহ প্রজেক্টের সংরক্ষিত একটি snapshot।
* **Staging area** তে আপনি বেছে নেন পরের commit এ কী যাবে (`git add`)।
* **Branch** হলো commit এর একটি ধারার দিকে নির্দেশ করা চলনশীল label। আপনি একটি feature branch এ কাজ করেন এবং তৈরি হলে
  সেটি `main` এ **merge** করেন - সাধারণত GitHub/GitLab এ একটি pull request এর মাধ্যমে।
* **Remote** (`origin`) হলো সার্ভারে থাকা repository এর একটি কপি; আপনি সেখানে commit `push` করেন এবং অন্যদেরগুলো
  `pull` করেন।
* `.gitignore` সেই সব ফাইলের pattern তালিকা করে যেগুলো Git track করবে না।

## বাস্তব জীবনের উপমা

save point ওয়ালা একটি ভিডিও গেমের কথা ভাবুন। boss fight এর আগে আপনি save করেন (commit)। খারাপ হলে শুরু থেকে না খেলে
reload করেন। branch হলো দ্বিতীয় একটি save slot, যেখানে মূল অগ্রগতি ঝুঁকিতে না ফেলে ঝুঁকিপূর্ণ কৌশল পরীক্ষা করেন; কাজ
করলে রাখেন (merge), না করলে slot টি মুছে দেন। `.gitignore` হলো সেই জিনিসের তালিকা যা save ব্যবস্থা কখনো রেকর্ড করবে
না - যেমন আপনার screen brightness এর setting, যা গেমের নয়, আপনার মেশিনের।

## ছবিতে ব্যাখ্যা

```text
 working folder  --git add-->  staging area  --git commit-->  local history  --git push-->  origin (GitHub)
      ^                                                                                         |
      +------------------------------------- git pull ------------------------------------------+

 main:     A---B-----------E   (merge commit)
                \         /
 feature:        C-------D
```

## কোড উদাহরণ

পেশাদারভাবে একটি পাইথন প্রজেক্ট শুরু করুন:

```bash norun
mkdir expense-tracker && cd expense-tracker
git init -b main
python -m venv .venv
```

পাইথনের জন্য একটি ভালো `.gitignore` (প্রথম commit এর আগে এটি save করুন):

```text
# virtual environments
.venv/
venv/
# bytecode ও cache
__pycache__/
*.py[cod]
.pytest_cache/
.mypy_cache/
.ruff_cache/
.coverage
htmlcov/
# packaging এর আউটপুট
build/
dist/
*.egg-info/
# secret ও local setting
.env
*.sqlite3
.vscode/
.idea/
```

প্রতিদিনের চক্র:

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

সাধারণ ভুল থেকে উদ্ধার:

```bash norun
git restore src/tracker.py        # throw away uncommitted edits in a file
git restore --staged .env         # un-stage something you added by accident
git commit --amend                # fix the message of the LAST commit (only if not pushed)
git revert <commit-sha>           # undo a pushed commit safely with a new commit
git rm --cached -r __pycache__    # stop tracking files that are now in .gitignore
```

## ধাপে ধাপে বিশ্লেষণ

1. `git init -b main` প্রথম branch হিসেবে `main` সহ repository তৈরি করে।
2. প্রথম `git add .` এর **আগে** `.gitignore` তৈরি করলে venv (হাজার হাজার ফাইল) আর cache কখনো history তে ঢোকে না। `/`
   দিয়ে শেষ হওয়া pattern ফোল্ডারের সাথে মেলে; `*.py[cod]` মেলে `.pyc`, `.pyo` ও `.pyd` এর সাথে।
3. প্রতিটি commit এর আগে `git status` আর `git diff` আপনার নিরাপত্তা যাচাই - কী সংরক্ষণ করতে যাচ্ছেন তা পড়ে নিন।
4. নির্দিষ্ট ফাইল (বা `-p` দিয়ে hunk) stage করুন যাতে প্রতিটি commit **একটি কাজই** করে। "fix bug and rename variables
   and update docs" নামের commit review করা কঠিন এবং পরিষ্কারভাবে revert করা অসম্ভব।
5. Commit message: ছোট একটি সারসংক্ষেপ লাইন (প্রায় 50 অক্ষর, imperative mood: "add", "fix", "added stuff" নয়),
   প্রয়োজনে একটি ফাঁকা লাইন এবং *কেন* তা ব্যাখ্যা করা body। অনেক টিম Conventional Commits ব্যবহার করে (`feat:`,
   `fix:`, `docs:` ...)।
6. `git switch -c` একটি branch তৈরি করে। প্রতি feature বা fix এর জন্য আলাদা branch রাখলে `main` সবসময় সচল থাকে।
7. `git restore`, `--amend` আর `git revert` সবচেয়ে সাধারণ ভুলগুলো ঠিক করে। যে history অন্যরা pull করে ফেলেছে তা কখনো
   rewrite করবেন না - সেখানে `revert` ব্যবহার করুন।
8. `git rm --cached` ডিস্ক থেকে না মুছে ফাইলকে tracking থেকে সরায় - `.gitignore` দেরিতে যোগ করলে এটি দরকার হয়।

**pre-commit hook।** `pre-commit` টুলটি (pip দিয়ে ইনস্টল করা হয়) commit করার সময় ruff, black, বাড়তি trailing
whitespace অপসারণ ও secret শনাক্তকরণের মতো যাচাই স্বয়ংক্রিয়ভাবে চালায়, যা `.pre-commit-config.yaml` এ configure করা
থাকে। Code Quality লেসনে আপনি এটি সেট আপ করবেন।

## আরেকটি উদাহরণ

প্রথম উদাহরণে branch টি নির্বিঘ্নে merge হয়েছিল। টিমে অনেক সময় দুটি branch **একই লাইন** বদলায় আর Git আপনার হয়ে বেছে
নিতে পারে না - একে বলে **merge conflict**। এখানে `main` মুদ্রা বদলে করেছে `"BDT"`, আর `feat/europe` branch করেছে
`"EUR"`।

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

এখানে নতুন যা আছে:

* `git commit -am` Git **ইতিমধ্যে track করে** এমন ফাইলগুলো এক ধাপেই stage ও commit করে; একেবারে নতুন ফাইলের জন্য এখনো
  `git add` লাগে।
* conflict হওয়া ফাইলে marker থাকে: `<<<<<<< HEAD`, তারপর আপনার দিক (`CURRENCY = "BDT"`), তারপর `=======`, অন্য দিক
  (`CURRENCY = "EUR"`) এবং `>>>>>>> feat/europe`। commit করার আগে তিনটি marker লাইনই সরাতে হবে।
* `git merge` প্রিন্ট করে `CONFLICT (content): Merge conflict in settings.py` এবং `Automatic merge failed; fix
  conflicts and then commit the result.`; `git status --short` দেখায় `UU settings.py`।
* `git merge --abort` হলো নিরাপদ বের হওয়ার পথ: merge এর আগের অবস্থা ফিরিয়ে দেয়, যাতে আপনি ভাবতে বা সহকর্মীকে
  জিজ্ঞেস করতে পারেন। আসল সমাধানের পর commit করার আগে টেস্ট চালান।

## সাধারণ ভুলগুলো

* **`.venv`, `__pycache__` বা `.env` commit করা।** আগে `.gitignore` যোগ করুন; দেরি হয়ে গেলে `git rm --cached`।
* **secret commit করা।** সেগুলো `.env` এ রাখুন (ignore করা) এবং নকল মানসহ একটি `.env.example` commit করুন। আসল secret
  push হয়ে গেলে সাথে সাথে rotate করুন।
* "update" বা "final version 2" এর মতো অস্পষ্ট message সহ **বিশাল commit**।
* সবকিছুর জন্য **সরাসরি `main` এ কাজ করা**, ফলে অর্ধেক-বানানো feature release আটকে দেয়।
* **না দেখে `git add .`** করা, যা debug ফাইল, ডেটা dump আর editor ফোল্ডার তুলে নেয়।
* শেয়ার করা branch এ **force push** (`git push --force`) করে সহকর্মীদের কাজ মুছে ফেলা।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। নিজের টার্মিনালে একটি পরীক্ষামূলক ফোল্ডার ব্যবহার করুন, যে প্রজেক্টের যত্ন নেন সেখানে নয়।

1. **add করার আগে ignore।** `git init` চালান, `.env` ও `main.py` তৈরি করুন, `.env` লেখা একটি `.gitignore` যোগ করুন,
   তারপর `git status --short` চালান। *প্রত্যাশিত:* `?? .gitignore` ও `?? main.py`, `.env` এর কোনো লাইন নেই।
2. **নিরাপদে unstage।** ওই দুটি ফাইল commit করুন, `main.py` বদলান, `git add` করুন, তারপর
   `git restore --staged main.py` চালান। *প্রত্যাশিত:* `git status --short` দেখায় ` M main.py` (দ্বিতীয় কলামে M) এবং
   আপনার পরিবর্তনটি ফাইলে রয়ে গেছে।
3. **conflict ঘটান ও সমাধান করুন।** নিজের ফাইল ও branch নাম দিয়ে উপরের উদাহরণটি আবার করুন। *প্রত্যাশিত:*
   `git log --oneline --graph` এ history এর দুটি ধারা আলাদা হয়ে পরে একটি merge commit এ মিলিত হতে দেখা যায়।

প্রতিটি কমান্ডের পর `git status` চালান, যতক্ষণ না আগে থেকেই বলতে পারেন এটি কী দেখাবে।

## ছোট অ্যাসাইনমেন্ট

ছোট একটি পাইথন প্রজেক্টের repository বানান: একটি venv, `main.py`, `tests/test_main.py`, `requirements.txt`, নকল key
সহ একটি `.env`, এবং উপরের `.gitignore`। `git status` চালিয়ে নিশ্চিত করুন venv, cache ও `.env` তালিকায় নেই।
conventional message সহ তিনটি একক উদ্দেশ্যের commit করুন, `feat/greeting` নামে একটি branch বানান, সেখানে `main.py`
বদলে commit করুন, `main` এ merge করুন এবং `git log --oneline --graph` দিয়ে ফলাফল দেখুন। শেষে `.env.example` তৈরি করুন
এবং প্রজেক্টটি কীভাবে configure করতে হয় তা README তে লিখুন।

## সারসংক্ষেপ

* Git snapshot (commit) সংরক্ষণ করে; `add` দিয়ে stage, `commit` দিয়ে save, `push`/`pull` দিয়ে শেয়ার করেন।
* পাইথনের `.gitignore` বাদ দেয় `.venv/`, `__pycache__/`, `*.pyc`, টুলের cache, build আউটপুট ও `.env`।
* স্পষ্ট message সহ ছোট, একক উদ্দেশ্যের commit করুন; feature ও fix এর জন্য branch ব্যবহার করুন।
* উদ্ধার পান `restore`, `--amend` (push না করা) ও `revert` (push করা) দিয়ে; ফাঁস হওয়া যেকোনো secret rotate করুন।
* পরের ধাপ - **Professional Python**, শুরু হবে পাইথন থেকে SQL ডেটাবেস ব্যবহার দিয়ে।
