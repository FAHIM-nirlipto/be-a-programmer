---
title: "Git-এর মূল বিষয়: snapshot আকারে কাজ সংরক্ষণ"
objectives:
  - version control কী এবং প্রতিটি টিম কেন এটি ব্যবহার করে তা ব্যাখ্যা করা।
  - Git-এর তিনটি এলাকা বর্ণনা করা - working directory, staging area এবং repository।
  - বাস্তব প্রজেক্টে git init, status, add, commit, log ও diff ব্যবহার করা।
  - একটি .gitignore ফাইল দিয়ে আবর্জনা ও গোপন তথ্য repository-র বাইরে রাখা।
quiz:
  - question: আপনি app.py বদলেছেন। কোন কমান্ড সেই পরিবর্তনকে staging area-তে নিয়ে যায়?
    options: ["git commit app.py", "git add app.py", "git stage --now", "git push app.py"]
    explanation: git add ফাইলের বর্তমান সংস্করণটি staging area-তে রাখে; এরপর git commit stage করা সবকিছু একটি snapshot হিসেবে সেভ করে।
  - question: "`git status` কী করে?"
    options:
      - "আপনার কাজ GitHub-এ আপলোড করে"
      - "কোন ফাইলগুলো modified, staged বা untracked তা দেখায় - কিছুই বদলায় না"
      - "untracked ফাইলগুলো মুছে ফেলে"
      - "একটি নতুন commit তৈরি করে"
    explanation: status শুধু পড়ে, কিছু বদলায় না। এটি বারবার চালান - পরের যে কমান্ডটি আপনার সম্ভবত দরকার, সেটিও এটি সাজেস্ট করে।
  - question: "git diff মুছে ফেলা লাইনকে - দিয়ে এবং যোগ হওয়া লাইনকে + দিয়ে চিহ্নিত করে। এই পাইথন প্রোগ্রামটি একই ধারণা ব্যবহার করে। এটি কী প্রিন্ট করে?"
    explanation: শুধু দ্বিতীয় লাইনটি আলাদা, তাই শুধু সেটিই একটি বাদ পড়া ও একটি যোগ হওয়া লাইন হিসেবে দেখানো হয় - git diff একটি বদলে যাওয়া লাইনকে ঠিক এভাবেই দেখায়।
  - question: .gitignore ফাইলের কোন লাইনটি প্রতিটি .log ফাইলকে commit হওয়া থেকে আটকায়?
    options: ["ignore .log", "*.log", "!*.log", "/log/*.txt"]
    explanation: "* যেকোনো নামের সাথে মেলে, তাই *.log মেলে .log দিয়ে শেষ হওয়া প্রতিটি ফাইলের সাথে। শুরুতে ! থাকলে উল্টো ফাইলগুলোকে আবার অন্তর্ভুক্ত করা হতো।"
  - question: কোনটি সবচেয়ে পেশাদার commit message?
    options: ["stuff", "fixed it!!!", "Add email validation to the signup form", "changes 2"]
    explanation: ভালো message বলে দেয় commit-টি কী করে - imperative mood-এ, যাতে একজন সহকর্মী শুধু log দেখেই তা বুঝে নিতে পারেন।
  - question: "একটি .gitignore ঠিক করে দেয় Git কোন ফাইলগুলো track করার প্রস্তাব দেবে। এই পাইথন প্রোগ্রামটি এমন একটি .gitignore-এর অনুকরণ করে যা .log ও .pyc ফাইল উপেক্ষা করে। এটি কী প্রিন্ট করে?"
    explanation: "debug.log ও server.log শেষ হয় .log দিয়ে, app.pyc শেষ হয় .pyc দিয়ে, তাই তিনটিই বাদ পড়ে। লক্ষ করুন, app.py কিন্তু থেকে যায় - .py আর .pyc একই ending নয়। শেষ পর্যন্ত থাকে শুধু app.py ও notes.txt।"
  - question: "আপনি `git add app.py` চালালেন, তারপর app.py আবার বদলালেন, তারপর আর কোনো add ছাড়াই `git commit -m \"Update app\"` চালালেন। commit-এ app.py-র কোন সংস্করণটি থাকে?"
    options:
      - "সবচেয়ে নতুন সংস্করণটি, কারণ commit সবসময় ডিস্কে ফাইল যেমন আছে তেমনই সেভ করে"
      - "git add চালানোর সময় ফাইলটি যেমন ছিল সেই সংস্করণ - পরের এডিটটি working directory-তে uncommitted অবস্থায় থেকে যায়"
      - "কোনোটিই নয় - stage করার পর বদলে যাওয়া ফাইল Git commit করতে দেয় না"
      - "দুটো সংস্করণই, দুটি আলাদা commit হিসেবে"
    explanation: git add ওই মুহূর্তে ফাইলের কনটেন্ট staging area-তে কপি করে নেয়, আর commit শুধু stage করা অংশটুকুই সেভ করে। পরের এডিটটিও add ও commit না করা পর্যন্ত git status সেটিকে modified হিসেবেই দেখায়।
---

## কেন এটা গুরুত্বপূর্ণ

version control না থাকলে প্রজেক্টে জমতে থাকে `final`, `final2`, `final-really-final` আর `final-fixed-USE-THIS`
নামের ফোল্ডার। কোনটি সর্বশেষ, দুটোর মধ্যে কী বদলেছে, কিংবা একটি বাজে এডিটের পর গতকালের চালু সংস্করণটি কীভাবে ফিরে
পাওয়া যাবে - কেউই জানে না।

**Git** এই সমস্যার সমাধান করে। এটি আপনার প্রজেক্টের snapshot রেকর্ড করে রাখে, ঠিক কী বদলেছে এবং কখন বদলেছে তা দেখায়,
এবং অনেকজন মানুষকে একে অপরের কাজ মুছে না ফেলে একই কোডে কাজ করার সুযোগ দেয়। প্রতিটি সফটওয়্যার কোম্পানি এটি ব্যবহার
করে, প্রায় প্রতিটি চাকরির বিজ্ঞাপনে এর নাম থাকে, আর GitHub-এ আপনার পোর্টফোলিও এর উপরেই দাঁড়িয়ে আছে। এই ধাপের সবচেয়ে
গুরুত্বপূর্ণ টুল এটিই।

## সহজ ব্যাখ্যা

**Version control** মানে আপনার ফাইলগুলোর পুরো ইতিহাস ধরে রাখা। **Git** হলো সেই version-control সিস্টেম যা প্রায় সবাই
ব্যবহার করে। এটি ফ্রি, আপনার কম্পিউটারেই লোকালি চলে এবং এর জন্য ইন্টারনেট লাগে না। (**GitHub** একটি ওয়েবসাইট যা
Git repository অনলাইনে হোস্ট করে - সেটি এই মডিউলের তৃতীয় লেসন।)

মূল শব্দগুলো:

* **Repository (repo)** - একটি প্রজেক্ট ফোল্ডার যার ইতিহাস Git track করে। ইতিহাসটি থাকে লুকানো একটি `.git` ফোল্ডারে।
* **Commit** - প্রজেক্টের সেভ করা একটি snapshot; সাথে থাকে একটি message, একজন author, একটি তারিখ এবং একটি অনন্য ID
  (একটি *hash*, যেমন `3f9a2c1`)।
* **Working directory** - ফাইলগুলো এই মুহূর্তে আপনি যেভাবে দেখছেন ও এডিট করছেন।
* **Staging area (index)** - একটি অপেক্ষাকক্ষ, যেখানে আপনি সেই পরিবর্তনগুলো রাখেন যেগুলো *পরের* commit-এ চান।
* **Tracked / untracked** - Git ফাইলটির উপর আগে থেকেই নজর রাখছে কি না।

একজন ডেভেলপারের দিনের মূল ছন্দ হলো: **এডিট -> `git add` -> `git commit`** - বারবার, ছোট ছোট ধাপে।

## বাস্তব জীবনের উপমা

একজন ফটোগ্রাফারের কথা ভাবুন, যিনি একটি গ্রুপ ছবি তোলার প্রস্তুতি নিচ্ছেন। **working directory** হলো পুরো ঘরটি, যেখানে
লোকজন চলাফেরা করছে। **staging area** হলো ক্যামেরার সামনের জায়গাটুকু: ফটোগ্রাফার একজন একজন করে ডাকেন ("আপনি আর আপনি,
এদিকে আসুন" - `git add`)। ছবিতে যাদের থাকার কথা তারা সবাই জায়গামতো দাঁড়ালে, *ক্লিক* - এটাই `git commit`। ছবিটি চলে যায়
**অ্যালবামে** (repository), সাথে একটি ক্যাপশন (commit message) আর তারিখ। আপনি যেকোনো সময় অ্যালবাম খুলে পুরোনো
যেকোনো ছবি দেখতে পারেন, আর যাদের ডাকা হয়নি তারা ওই ছবিতে থাকেই না।

## ছবিতে ব্যাখ্যা

```text
   Working directory        Staging area             Repository (.git)
   (your files)             (next snapshot)          (history of snapshots)

   edit app.py  ---------->  git add app.py  ------>  git commit -m "..."
                                                           |
        ^                                                  v
        |                                       a1b2c3 "Add login form"
        +------ git restore app.py  <---------  9f8e7d "Create project"
               (throw away unsaved edits)

   git status  -> what is modified / staged / untracked
   git diff    -> working directory vs staging area
   git diff --staged -> staging area vs last commit
   git log     -> list of commits
```

## কোড উদাহরণ

প্রতিটি কম্পিউটারে একবার নিজের পরিচয় সেট করে নিন (Windows, macOS ও Linux-এ একই নিয়ম):

```bash norun
git config --global user.name "Rina Akter"
git config --global user.email "rina@example.com"
git config --global init.defaultBranch main
```

একটি সম্পূর্ণ প্রথম সেশন:

```bash norun
mkdir todo-app && cd todo-app
git init                                   # Initialized empty Git repository in .../todo-app/.git/

echo "print('Hello, Git')" > app.py
git status                                 # Untracked files: app.py
git add app.py
git status                                 # Changes to be committed: new file: app.py
git commit -m "Create app with greeting"   # [main (root-commit) 3f9a2c1] Create app with greeting

echo "print('Bye')" >> app.py
git diff                                   # shows +print('Bye')
git add app.py
git commit -m "Add goodbye message"

git log --oneline                          # 7c41d0e Add goodbye message
                                           # 3f9a2c1 Create app with greeting
```

প্রজেক্টের root-এ রাখা একটি `.gitignore` ফাইলে লেখা থাকে কোন জিনিসগুলো Git কখনোই track করবে না:

```text
# Python
__pycache__/
*.pyc
.venv/

# Java / build output
target/
*.class

# Editors and OS junk
.idea/
.vscode/
.DS_Store

# Secrets - never commit these
.env
*.log
```

Git ফাইল তুলনা করে লাইন ধরে ধরে। পাইথনের `difflib` একই ধারণা ব্যবহার করে, তাই এটি দিয়ে আপনি দেখে নিতে পারেন diff
আসলে কী জিনিস:

```python
import difflib

before = ["def greet():", "    print('Hello')", ""]
after = ["def greet(name):", "    print('Hello', name)", ""]

for line in difflib.unified_diff(before, after, "app.py (old)", "app.py (new)", lineterm=""):
    print(line)
```

## ধাপে ধাপে বিশ্লেষণ

1. `git config --global ...` আপনার নাম ও ইমেইল সংরক্ষণ করে; আপনার করা প্রতিটি commit-এ এগুলো লেখা থাকে। পরে আপনার
   GitHub অ্যাকাউন্টের ইমেইলটিই এখানে ব্যবহার করুন।
2. `git init` লুকানো `.git` ফোল্ডার তৈরি করে বর্তমান ফোল্ডারটিকে একটি repository বানিয়ে দেয়। এটি চালান **প্রতি
   প্রজেক্টে একবার**, প্রজেক্টের root ফোল্ডারে - কখনোই আপনার home ফোল্ডারে নয়।
3. প্রথম `git status` `app.py`-কে **untracked** হিসেবে দেখায়: Git ফাইলটি দেখতে পাচ্ছে, কিন্তু এখনো এর উপর নজর রাখছে না।
4. `git add app.py` ফাইলটি stage করে। `git add .` বর্তমান ফোল্ডারের প্রতিটি পরিবর্তন stage করে - সুবিধাজনক, তবে আগে
   `git status` দেখে নিন যাতে আবর্জনা যোগ না হয়ে যায়।
5. `git commit -m "..."` stage করা snapshot-টি সেভ করে। আউটপুটে দেখা যায় branch, ছোট hash এবং আপনার message।
6. আবার এডিট করার পর `git diff` unstaged পরিবর্তনগুলো দেখায়: `+` দিয়ে শুরু হওয়া লাইন যোগ হয়েছে, `-` দিয়ে শুরু হওয়া
   লাইন বাদ গেছে। `git add`-এর পরে কী commit হতে যাচ্ছে তা দেখতে `git diff --staged` ব্যবহার করুন।
7. `git log --oneline` ইতিহাস দেখায় - সবচেয়ে নতুনটি আগে, প্রতি লাইনে একটি commit। শুধু `git log` লিখলে author ও তারিখও
   দেখা যায়; বেরিয়ে আসতে `q` চাপুন।
8. `.gitignore` প্যাটার্ন: `*.log` মেলে `.log` দিয়ে শেষ হওয়া যেকোনো ফাইলের সাথে, শেষে `/` থাকলে মেলে ফোল্ডারের সাথে,
   আর `#` দিয়ে কমেন্ট শুরু হয়। ignore শুধু **untracked** ফাইলের উপর কাজ করে - কোনো ফাইল আগেই commit করে ফেললে সেটির
   tracking বন্ধ করতে `git rm --cached file` চালান।
9. পাইথন উদাহরণে `unified_diff` প্রিন্ট করে `---`/`+++` হেডার, কোন লাইনগুলো বদলেছে তা জানানো একটি `@@` লাইন, এবং
   `-`/`+` লাইনগুলো - ঠিক যে ফরম্যাটে Git প্রিন্ট করে।

প্রতিদিনের আরও কিছু সহায়ক কমান্ড: `git restore app.py` একটি ফাইলের unstaged এডিটগুলো ফেলে দেয় (সাবধান, ওগুলো আর
ফিরে আসবে না); `git restore --staged app.py` একটি ফাইলকে staging area থেকে বের করে আনে, কিন্তু আপনার এডিটগুলো রেখে
দেয়।

## আরেকটি উদাহরণ

প্রথম সেশনটি ছিল সোজা একটি পথ: এডিট, add, commit। বাস্তবের একটি বিকেল এত গোছানো হয় না। Rina `app.py` এডিট করেছেন,
নতুন একটি `README.md` লিখেছেন, আর তার প্রোগ্রাম একটি `debug.log` ফেলে রেখে গেছে। তিনি চান **দুটি** পরিচ্ছন্ন commit
(একটি কোডের জন্য, একটি ডকুমেন্টেশনের জন্য), ইতিহাসে কোনো log ফাইল নয় - আর এর মধ্যেই একটি commit message-এ তার বানান
ভুল হয়ে যায়।

```bash norun
git add .                                  # stages everything - including the junk
git status -s                              # A  README.md
                                           # M  app.py
                                           # A  debug.log

git restore --staged debug.log             # take the log file out of the staging area again
echo "*.log" > .gitignore                  # and make sure it can never come back
git restore --staged README.md             # the README belongs to the second commit
git status -s                              # M  app.py
                                           # ?? .gitignore
                                           # ?? README.md

git diff --staged --stat                   # app.py | 1 +
git commit -m "Print the version number"   # commit 1: only the code change

git add README.md .gitignore
git commit -m "Add READNE and ignore log files"            # oops - READNE
git commit --amend -m "Add README and ignore log files"    # replace the LAST commit's message

git log --oneline                          # 2f37444 Add README and ignore log files
                                           # 6374ec9 Print the version number
                                           # 2591fa9 Create app with greeting
git status                                 # nothing to commit, working tree clean
```

এখানে নতুন যা আছে:

* **`git status -s`** হলো status-এর সংক্ষিপ্ত রূপ। প্রথম কলামটি staging area, দ্বিতীয়টি working directory:
  `A` = নতুন ফাইল stage করা হয়েছে, `M` = modified, `??` = untracked। `.gitignore` লেখার পর `debug.log` তালিকা থেকে
  পুরোপুরি উধাও হয়ে যায়।
* **staging area-র কল্যাণে একটি এডিটিং সেশনকে কয়েকটি commit-এ ভাগ করা যায়।** সবকিছু একই সময়ে এডিট করা হয়েছিল, কিন্তু
  `git restore --staged` দুটি ফাইলকে আবার বের করে এনেছে, তাই প্রথম commit-এ আছে শুধু `app.py`। কিছুই হারায়নি -
  un-stage করলে ফাইলের কনটেন্টে কখনো হাত পড়ে না।
* **`git diff --staged --stat`** এক লাইনে দেখিয়ে দেয় কী commit হতে যাচ্ছে (`app.py | 1 +` = একটি ফাইল, একটি যোগ হওয়া
  লাইন)। প্রতিটি commit-এর আগে এটি দেখে নিন।
* **`git commit --amend`** সবচেয়ে সাম্প্রতিক commit-টিকে বদলে দেয়, এখানে শুধু তার message ঠিক করার জন্য। hash বদলে যায়,
  কারণ কারিগরি দিক থেকে এটি একটি নতুন commit - তাই শুধু সেই commit-ই amend করুন যা আপনি এখনো কারও সাথে শেয়ার
  **করেননি**।
* চূড়ান্ত ইতিহাসে আছে তিনটি ছোট commit, যার প্রতিটি একটি করে কথা বলে, আর `debug.log` ফোল্ডারে থেকে গেলেও `git status`
  জানায় `nothing to commit, working tree clean`।

## সাধারণ ভুলগুলো

* **ভুল ফোল্ডারে `git init` চালানো** (যেমন আপনার পুরো user ফোল্ডারে)। আগে `pwd` দিয়ে দেখে নিন। এমনটা ঘটে গেলে ওই
  `.git` ফোল্ডারটি মুছে ফেলুন।
* **গোপন তথ্য commit করা।** একবার commit করা পাসওয়ার্ড পরে ফাইল মুছে ফেললেও ইতিহাসে থেকে যায়। প্রথম commit-এর *আগেই*
  `.gitignore`-এ `.env` যোগ করুন, আর কোনো পাসওয়ার্ড ফাঁস হয়ে গেলে সাথে সাথে সেটি বদলে ফেলুন।
* **`update` বা `wip`-এর মতো অস্পষ্ট message সহ বিশাল commit।** একবারে একটি যৌক্তিক পরিবর্তন commit করুন, এমন একটি
  message দিয়ে যা "If applied, this commit will ..." বাক্যটি সম্পূর্ণ করে।
* **stage করতে ভুলে যাওয়া।** `git commit` শুধু stage করা অংশটুকুই সেভ করে। commit করার পরও যদি `git status` modified
  ফাইল দেখায়, তাহলে আপনি `git add` করতে ভুলে গেছেন।
* **তৈরি হওয়া (generated) ফাইল commit করা** (`__pycache__`, `target/`, `node_modules/`)। এগুলো diff-কে অগোছালো আর
  repo-কে বিশাল করে তোলে। এগুলো ignore করুন।
* **এডিটর দেখে ঘাবড়ে যাওয়া।** `-m` ছাড়া `git commit` একটি এডিটর খোলে (প্রায়ই Vim)। message টাইপ করুন, তারপর `Esc`
  চাপুন, `:wq` টাইপ করে Enter দিন। অথবা সবসময় `-m` ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। ফেলে দেওয়া যায় এমন একটি ফোল্ডারে (যেমন `git-drills`), সত্যিকারের terminal-এ এগুলো করুন।

1. **তিনটি অবস্থা পড়ুন।** `git init` চালান, `a.txt` ও `b.txt` তৈরি করুন, তারপর `git add a.txt` এবং
   `git status -s` চালান। *প্রত্যাশিত:* দুটি লাইন - `A  a.txt` (staged) এবং `?? b.txt` (untracked)।
2. **stage করার পর আবার এডিট।** দুটো ফাইলই commit করুন। এবার `a.txt`-তে একটি লাইন যোগ করুন, `git add a.txt` চালান,
   `a.txt`-তে *দ্বিতীয়* আরেকটি লাইন যোগ করুন এবং `git status -s` চালান। *প্রত্যাশিত:* `MM a.txt` - প্রথম লাইনটি
   staged, দ্বিতীয়টি নয়। `git diff --staged` শুধু প্রথম লাইনটি দেখায়, `git diff` দেখায় শুধু দ্বিতীয়টি।
3. **ঘটনার পরে ignore করা।** `secret.env` তৈরি করে ভুল করে commit করুন, তারপর `.gitignore`-এ `*.env` যোগ করুন,
   `git rm --cached secret.env` চালান এবং commit করুন। *প্রত্যাশিত:* `secret.env` তখনও আপনার ডিস্কে আছে,
   `git status` পরিষ্কার, এবং `secret.env` এডিট করলে তা আর `git status`-এ দেখা যায় না।

অনুশীলনের সময় প্রতিটি কমান্ডের আগে ও পরে `git status` চালান - আউটপুট কীভাবে বদলাচ্ছে তা দেখাই তিনটি এলাকার সঠিক
ছবি মাথায় গেঁথে নেওয়ার সবচেয়ে দ্রুত উপায়।

## ছোট অ্যাসাইনমেন্ট

1. Git ইনস্টল করুন (`git --version` একটি ভার্সন প্রিন্ট করার কথা) এবং আপনার নাম ও ইমেইল কনফিগার করুন।
2. `git-practice` নামে একটি ফোল্ডার তৈরি করুন, `git init` চালান, এবং এমন একটি `.gitignore` যোগ করুন যা `*.log` ও
   `.env` ignore করে।
3. `notes.txt`, একটি `debug.log` এবং একটি `.env` ফাইল তৈরি করুন। `git status` চালিয়ে নিশ্চিত হোন যে শুধু `notes.txt`
   ও `.gitignore`-ই দেখানো হচ্ছে।
4. **চারটি** ছোট commit করুন, প্রতিটিতে `notes.txt` একটু করে বদলান, সাথে স্পষ্ট message দিন।
5. `git log --oneline` এবং `git diff HEAD~1` (এক commit আগের সাথে তুলনা) ব্যবহার করে একজন বন্ধুকে আপনার ইতিহাস
   বুঝিয়ে বলুন।

## সারসংক্ষেপ

* Git **commit** নামের snapshot রেকর্ড করে; ইতিহাস সহ একটি ফোল্ডারই হলো **repository**।
* পরিবর্তন যায় **working directory** থেকে **staging area**-তে (`git add`), সেখান থেকে **repository**-তে
  (`git commit`)।
* `git status`, `git diff` ও `git log` দেখায় আপনি কোথায় আছেন - এরা কখনো কিছু বদলায় না।
* `.gitignore` build output, এডিটরের ফাইল এবং গোপন তথ্যকে ইতিহাসের বাইরে রাখে।
* এরপর আপনি **branch** দিয়ে একসাথে কয়েকটি আইডিয়া নিয়ে পাশাপাশি কাজ করবেন এবং সেগুলো আবার merge করবেন।
