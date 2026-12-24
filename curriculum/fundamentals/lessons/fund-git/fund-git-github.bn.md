---
id: fund-git-github
title: "GitHub-এ দলগত কাজ: Remote, Pull Request আর Code Review"
objectives:
  - একটি local repository-কে GitHub-এর সাথে যুক্ত করে পরিবর্তন push আর pull করা।
  - বাস্তব টিম যে feature branch আর pull request workflow ব্যবহার করে, তা অনুসরণ করা।
  - code review দেওয়া ও নেওয়া, আর issue দিয়ে কাজের পরিকল্পনা করা।
  - পেশাদার commit message আর কাজের README লেখা।
  - pull request-এ continuous integration (CI) check কী করে, তা ব্যাখ্যা করা।
quiz:
  - question: "`git push origin main`-এ `origin` কী?"
    options:
      - "repository-র প্রথম commit"
      - "যে remote repository থেকে clone করেছেন বা যেটা যোগ করেছেন, তার ডিফল্ট নাম"
      - "GitHub-এর তৈরি একটা বিশেষ branch"
      - "GitHub-এ আপনার user name"
    explanation: remote হলো repository-র আরেকটি কপির নাম দেওয়া URL। origin হলো প্রধানটির প্রচলিত নাম মাত্র।
  - question: "`git push` বাতিল হলো এই বলে: \"Updates were rejected because the remote contains work that you do not have locally\"। প্রথমে কী করবেন?"
    options:
      - "git push --force"
      - "repository মুছে আবার clone করা"
      - "git pull (remote-এর কাজ fetch + merge), conflict থাকলে সমাধান, তারপর push"
      - "GitHub support-কে জিজ্ঞেস করা"
    explanation: আপনার আগে কেউ push করেছেন। pull দিয়ে তাঁর commit নিয়ে আসুন, তারপর push করুন। force push করলে তাঁর কাজ নষ্ট হতো।
  - question: pull request (PR) কী?
    options:
      - "কোড ডাউনলোড করার command"
      - "GitHub-এ একটা branch merge করার অনুরোধ, যেখানে merge-এর আগে সহকর্মীরা review ও আলোচনা করেন আর স্বয়ংক্রিয় check চলে"
      - "Git থেকে আসা একটা এরর মেসেজ"
      - "branch মোছার একটা উপায়"
    explanation: PR হলো প্রস্তাবিত পরিবর্তনকে ঘিরে কথোপকথন। review আর check পাস হলে তবেই merge বাটন চাপা হয়।
  - question: প্রতিটি pull request-এ একটা CI check এই ছোট্ট টেস্ট স্ক্রিপ্ট চালায়। এটা কী প্রিন্ট করে?
    explanation: 10 + 5 হলো 15, 16 নয়, তাই একটা টেস্ট ফেইল করে। এমন লাল CI check, কোড বা ভুল টেস্টটা ঠিক না হওয়া পর্যন্ত PR আটকে রাখে।
  - question: কোন commit message পেশাদার রীতি সবচেয়ে ভালোভাবে মানে?
    options:
      - "Fixed bug."
      - "Fix crash when cart is empty at checkout"
      - "asdfgh"
      - "I changed some files in the checkout module because there was a problem"
    explanation: ছোট (প্রায় 50 ক্যারেক্টার), imperative ভঙ্গি ("Fixed" নয়, "Fix"), কী আর কোথায় তা বলে, শেষে full stop নেই। বিস্তারিত যায় body-তে।
  - question: একটা protected branch-এর জন্য একটা approval আর সবুজ CI লাগে। এটা কী প্রিন্ট করে?
    explanation: দুটো শর্তই সত্য হতে হবে। approval আছে, কিন্তু CI ফেইল করেছে।
  - question: "`git fetch` আর `git pull`-এর পার্থক্য কী?"
    options:
      - "fetch commit আপলোড করে আর pull ডাউনলোড করে"
      - "fetch শুধু নতুন commit ডাউনলোড করে; pull ডাউনলোড করে আপনার branch-এ merge-ও করে"
      - "দুটো হুবহু একই command-এর দুই নাম"
      - "fetch remote branch মুছে দেয়"
    explanation: fetch দিয়ে আগে remote-এর কাজ দেখে নেওয়া যায়। pull হলো fetch-এর পর merge।
exercise:
  prompt: >
    আপনার টিম commit message-এর subject-এর জন্য একটা ছোট check চায়। subject GOOD হবে যদি সেটা বড় হাতের অক্ষর দিয়ে শুরু হয়,
    শেষে full stop না থাকে, আর কমপক্ষে 3টি শব্দ থাকে। `is_good` সম্পূর্ণ করুন, যাতে প্রোগ্রাম প্রত্যাশিত রিপোর্টটা প্রিন্ট করে।
  hint: subject[0].isupper(), subject.endswith(".") আর len(subject.split()) যাচাই করুন - and দিয়ে জুড়ে দিন।
---

## কেন এটা গুরুত্বপূর্ণ

আপনার ল্যাপটপের Git রক্ষা করে *আপনার* history। **GitHub** (আর GitLab, Bitbucket-এর মতো সার্ভিস) হলো যেখানে পুরো টিমের history
মিলিত হয়। এখানেই কোড review হয়, বাগ রিপোর্ট হয়, প্রতিটি পরিবর্তনে স্বয়ংক্রিয় টেস্ট চলে, আর নিয়োগদাতারা আপনার কাজ দেখেন। যে
recruiter আপনার GitHub profile খোলেন, তিনি আপনার commit message, README আর অন্যদের সাথে কাজের ধরন দেখেন - এটা একটা জীবন্ত CV।

## সহজ ব্যাখ্যা

* **Remote** - repository-র আরেকটি কপি, সাধারণত GitHub-এ, যার একটা নাম (`origin`) আর URL থাকে।
* **`git clone <url>`** - পুরো history-সহ একটা repository ডাউনলোড করে আর `origin` আপনাআপনি সেট করে দেয়।
* **`git push`** - আপনার নতুন commit-গুলো remote branch-এ আপলোড করে।
* **`git pull`** - remote থেকে নতুন commit ডাউনলোড করে আপনার branch-এ merge করে (`git fetch` + merge)। শুধু `git fetch`
  ডাউনলোড করে, আপনার ফাইলে হাত দেয় না।
* **Pull request (PR)** - GitHub-এ এক branch-কে আরেকটিতে merge করার প্রস্তাব। সহকর্মীরা diff পড়েন, লাইনে মন্তব্য করেন, পরিবর্তন
  চান বা approve করেন। (GitLab এটাকে বলে *merge request*।)
* **Code review** - অন্যের পরিবর্তন পড়া, যাতে বাগ ধরা পড়ে, জ্ঞান ভাগ হয় আর কোড সামঞ্জস্যপূর্ণ থাকে।
* **Issue** - বাগ, টাস্ক বা আইডিয়ার একটা টিকেট, যার নম্বর (`#42`) commit আর PR থেকে উল্লেখ করা যায়।
* **README.md** - repository-র প্রথম পাতা: প্রজেক্টটা কী আর কীভাবে চালাতে হয়।
* **CI (continuous integration)** - একটা রোবট (যেমন **GitHub Actions**), যা প্রতিটি push আর pull request-এ প্রজেক্ট build করে
  টেস্ট চালায় এবং সবুজ টিক বা লাল ক্রস দেখায়।

## বাস্তব জীবনের উপমা

খবরের কাগজের নিউজরুম একইভাবে কাজ করে। প্রত্যেক সাংবাদিক নিজের ল্যাপটপে প্রতিবেদন লেখেন (local branch)। তারপর সম্পাদকের কাছে
জমা দেন (pull request খোলা)। সম্পাদক আর একজন fact-checker সেটা পড়ে মার্জিনে মন্তব্য লেখেন (code review), আর একটা স্বয়ংক্রিয়
বানান পরীক্ষক সেটার ওপর চলে (CI)। সবাই সন্তুষ্ট হলে তবেই প্রতিবেদনটা আগামীকালের কাগজে যায় (`main`-এ merge)। গল্পের আইডিয়া আর
সংশোধনীর যে to-do বোর্ড সম্পাদকের আছে, সেটাই issue-র তালিকা।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

আগে থেকে থাকা একটা local প্রজেক্ট GitHub-এ তোলা (আগে github.com-এ README ছাড়া একটা **খালি** repository বানান):

```bash norun
git remote add origin https://github.com/rina-akter/todo-app.git
git remote -v                       # check the URL
git push -u origin main             # -u remembers the link, later just "git push"
```

টিমের প্রতিদিনের workflow:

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

একটা পেশাদার commit message:

```text
Fix rounding of cart total                <- subject: imperative, ~50 chars, no full stop

Totals were rounded for each item, so carts with many items
could be off by a few paisa. Round once, after summing.         <- body: why, wrapped at ~72 chars

Closes #12                                 <- links and closes the issue when merged
```

GitHub Actions-এর একটা ন্যূনতম CI workflow, `.github/workflows/tests.yml` নামে সেভ করা:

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

## ধাপে ধাপে বিশ্লেষণ

1. `git remote add origin <url>` GitHub URL-টাকে একটা ছোট নাম দেয়। `git remote -v` সেটা দেখায়। authentication হয় Git
   Credential Manager-এর ব্রাউজার sign-in, personal access token বা SSH key দিয়ে - GitHub আর Git-এর জন্য অ্যাকাউন্ট পাসওয়ার্ড
   গ্রহণ করে না।
2. `git push -u origin main` `main` আপলোড করে আর সেটাকে *upstream* হিসেবে সেট করে, তাই পরে `git push` আর `git pull`-এ কোনো
   argument লাগে না।
3. প্রতিটি নতুন কাজ শুরু হয় `main`-এ `git pull` দিয়ে, তারপর issue-র নামে একটা নতুন branch।
4. `git commit -m "subject" -m "body"` একটা subject আর একটা body লেখে। `Closes #12` থাকলে PR merge হওয়ার সময় GitHub 12 নম্বর
   issue বন্ধ করে দেয়।
5. branch push করলে GitHub **Compare & pull request** দেখায়। PR-এর বর্ণনায় লিখুন *কী* বদলাল, *কেন*, আর *কীভাবে টেস্ট করলেন*;
   UI পরিবর্তন হলে screenshot দিন।
6. reviewer-রা নির্দিষ্ট লাইনে মন্তব্য করেন। আপনি উত্তর দেন বা একই branch-এ আরও commit push করেন - PR আপনাআপনি আপডেট হয়।
   PR ছোট রাখুন (বড়জোর কয়েকশো লাইন), যাতে ঠিকমতো review করা যায়।
7. ওপরের CI workflow প্রতিটি push আর PR-এ চলে: কোড checkout করে, Python 3.12 ইনস্টল করে, টেস্ট চালায়। টিমগুলো `main`-কে
   protect করে, যাতে CI লাল থাকলে বা approval না থাকলে PR merge করা না যায়।
8. merge-এর পর `main` pull করুন আর local branch মুছে দিন (remote branch GitHub আপনার হয়ে মুছে দিতে পারে)।

**ভালো code review-এর আদব।** reviewer হিসেবে: নির্দিষ্ট আর সদয় হোন, *কেন* তা বুঝিয়ে বলুন ("এটা লিস্টের ওপর দুবার loop চালায়;
একটা set হলে lookup O(1) হতো"), অবশ্যই-ঠিক-করতে-হবে আর করলে-ভালো আলাদা করুন, আর ভালো আইডিয়ার প্রশংসা করুন। author হিসেবে:
মন্তব্য ব্যক্তিগতভাবে নেবেন না, প্রতিটির উত্তর দিন, আর ধন্যবাদ জানান। review কোড নিয়ে, মানুষ নিয়ে নয়।

**কাজের README** এই প্রশ্নগুলোর উত্তর দেয়: এটা কী? কীভাবে ইনস্টল করে চালাব? টেস্ট কীভাবে চালাব? দেখতে কেমন (একটা screenshot
বা উদাহরণ আউটপুট)? কে বানিয়েছে আর কোন licence-এ?

## আরেকটি উদাহরণ

আপনার টিম `main` protect করে রেখেছে: নিয়মগুলো পূরণ হলে তবেই pull request merge করা যায়। এই প্রোগ্রামটা সেই নিয়মগুলোর অনুকরণ
করে আর বলে দেয় প্রতিটি pull request কেন merge করা যাবে বা যাবে না।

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

এখানে নতুন যা আছে:

* নিজের pull request নিজে approve করলে তা গোনা হয় না, তাই `others` লিস্টে author-কে বাদ দেওয়া হয়।
* একটা pull request-এ একসাথে **কয়েকটা** বাধা থাকতে পারে, তাই ফাংশন রিপোর্ট করার আগে সবগুলো জড়ো করে।
* review থাকলেও merge conflict merge আটকে দেয়: `main` থেকে আপনার branch আপডেট করুন, conflict সমাধান করে push করুন।
* আউটপুট হলো `PR #17 can be merged`, `PR #18 blocked: needs approval from a teammate` আর
  `PR #19 blocked: CI is not green, has merge conflicts`।

## সাধারণ ভুলগুলো

* shared branch-এ **`git push --force`** সহকর্মীদের commit ওভাররাইট করে দেয়। নিজের branch rebase করার পর সত্যিই দরকার হলে
  `git push --force-with-lease` ব্যবহার করুন, আর `main`-এ কখনো নয়।
* **সরাসরি `main`-এ কাজ করা।** একা কাজ করলেও সবসময় branch করুন - অভ্যাস তৈরি হয় আর `main` সচল থাকে।
* **বিশাল pull request**, যাতে feature, refactor আর formatting সব মেশানো। 3,000 লাইন কেউ ঠিকমতো review করতে পারেন না।
* **secret commit করে push করা।** bot-রা কয়েক মিনিটের মধ্যে GitHub-এ ফাঁস হওয়া key খুঁজে ফেলে। সাথে সাথে key বদলান (rotate);
  commit মুছে ফেলা যথেষ্ট নয়।
* **খালি বা ডিফল্ট README।** ব্যাখ্যা ছাড়া portfolio repo পরিত্যক্ত দেখায়।
* **লাল CI check উপেক্ষা করে** কাউকে "একটু merge করে দাও" বলা। log পড়ুন, নিজের মেশিনে ঘটিয়ে দেখুন, ঠিক করুন।

## নিজে চেষ্টা করুন

GitHub-এ আপনার নিজের একটা অনুশীলন repository দিয়ে এগুলো করুন।

1. local প্রজেক্টের ভেতরে `git remote -v` চালান।
   *প্রত্যাশিত:* `origin`-এর দুটি লাইন, একটিতে `(fetch)` আর অন্যটিতে `(push)`।
2. GitHub ওয়েবসাইটে `README.md` এডিট করে সেখানেই commit করুন, তারপর `git fetch` আর `git status` চালান।
   *প্রত্যাশিত:* Git বলবে আপনার branch `origin/main`-এর চেয়ে 1 commit পিছিয়ে, আর আপনার ফাইল এখনো বদলায়নি।
3. এবার `git pull` চালিয়ে ফাইলটা আবার খুলুন।
   *প্রত্যাশিত:* ওয়েবসাইটে করা পরিবর্তনটা আপনার local ফাইলে এসে গেছে।

অনিশ্চিত হলেই `git status` চালান; সাধারণত এটাই পরের command বলে দেয়।

## ছোট অ্যাসাইনমেন্ট

1. একটা GitHub অ্যাকাউন্ট (না থাকলে) আর `git-practice` নামে একটা খালি repository বানান।
2. `git remote add` আর `git push -u origin main` দিয়ে আপনার local `git-practice` repo push করুন।
3. repository-তে "Add a README" নামে একটা issue খুলুন।
4. `docs/readme` branch-এ ওপরের পাঁচটি অংশসহ একটা README লিখুন, `Closes #1` আছে এমন পেশাদার message দিয়ে commit করুন, push করুন,
   pull request খুলুন, GitHub-এ নিজের diff review করে merge করুন। issue-টা আপনাআপনি বন্ধ হলো কিনা দেখুন।
5. বোনাস: ছোট একটা `unittest` টেস্টসহ CI workflow ফাইলটা যোগ করুন, আর PR-এ সবুজ টিক আসতে দেখুন।

## সারসংক্ষেপ

* **remote** (সাধারণত `origin`) হলো repo-র আরেকটি কপি; `clone`, `push`, `pull` আর `fetch` commit আনা-নেওয়া করে।
* টিমের ধারা: `main` pull -> প্রতি issue-তে একটা branch -> ছোট ছোট commit -> push -> pull request -> review + CI -> merge।
* Commit message: ছোট imperative subject, একটা খালি লাইন, *কেন* তা বোঝানো body, issue-র উল্লেখ।
* issue কাজের পরিকল্পনা করে, README প্রজেক্ট বোঝায়, CI `main`-কে সবুজ রাখে।
* এরপর শিখবেন ব্রাউজার আর সার্ভার কীভাবে **HTTP আর JSON** দিয়ে কথা বলে।
