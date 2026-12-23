---
title: "Git চিট শিট"
summary: "প্রতি সপ্তাহে যে Git কমান্ডগুলো লাগে - সেটআপ, snapshot, branch, remote, undo - নিরাপদ ব্যবহারের টীকা সহ।"
---
# Git চিট শিট

প্রতিটি কমান্ড PowerShell, bash ও zsh-এ একইভাবে কাজ করে। `<angle brackets>`-এর ভেতরের শব্দগুলো placeholder।

## মনের ভেতরের মডেল

```text
 working folder  --git add-->  staging area  --git commit-->  local repository  --git push-->  remote (GitHub)
 (your edits)                  (next snapshot)                (history on disk)                (shared copy)
                 <--git restore--              <--git reset--                   <--git pull/fetch--
```

## একবারের সেটআপ

| কমান্ড | কী করে |
|---|---|
| `git config --global user.name "Rina Akter"` | আপনার প্রতিটি commit-এ যে নাম জমা হয় |
| `git config --global user.email "rina@example.com"` | প্রতিটি commit-এ যে email জমা হয় (আপনার GitHub account-এরটি দিন) |
| `git config --global init.defaultBranch main` | নতুন repository শুরু হয় `main`-এ |
| `git config --global core.autocrlf true` | শুধু Windows: line ending যুক্তিসংগতভাবে রূপান্তর করে (Linux/macOS-এ `input`) |
| `git config --list` | বর্তমানে কার্যকর সব setting দেখায় |

## Repository শুরু করা

| কমান্ড | কী করে |
|---|---|
| `git init` | বর্তমান ফোল্ডারকে Git repository বানায় (`.git/` তৈরি করে) |
| `git clone <url>` | পুরো history সহ একটি remote repository download করে |
| `git clone <url> <folder>` | ভিন্ন নামের ফোল্ডারে clone করে |

## প্রতিদিনের snapshot চক্র

| কমান্ড | কী করে |
|---|---|
| `git status` | কী বদলেছে, কী staged, আপনি কোন branch-এ আছেন। বারবার চালান |
| `git add <file>` | পরের commit-এর জন্য একটি ফাইল stage করে |
| `git add .` | বর্তমান ফোল্ডারের সব পরিবর্তন stage করে (আগে `git status` দেখুন) |
| `git add -p` | প্রতিটি পরিবর্তনে y/n জবাব দিয়ে টুকরো টুকরো করে stage করুন |
| `git commit -m "Add login form validation"` | একটি message সহ staged snapshot সংরক্ষণ করে |
| `git commit -am "..."` | সব *tracked* বদলানো ফাইল stage করে commit করে (নতুন ফাইল অন্তর্ভুক্ত হয় না) |
| `git diff` | যে পরিবর্তনগুলো এখনো stage করা হয়নি |
| `git diff --staged` | যে পরিবর্তনগুলো staged এবং commit হতে যাচ্ছে |

## History দেখা

| কমান্ড | কী করে |
|---|---|
| `git log` | বর্তমান branch-এর পুরো history (বের হতে `q` চাপুন) |
| `git log --oneline --graph --all` | সব branch-এর সংক্ষিপ্ত ছবি |
| `git log -p <file>` | আসল পরিবর্তন সহ একটি ফাইলের history |
| `git show <commit>` | একটি commit-এর message ও পরিবর্তন |
| `git blame <file>` | কোন commit প্রতিটি লাইন শেষবার বদলেছে |

## Branch

| কমান্ড | কী করে |
|---|---|
| `git branch` | local branch-এর তালিকা (`*` চিহ্ন বর্তমানটি দেখায়) |
| `git switch -c feature/login` | branch তৈরি করে সেখানে চলে যায় (পুরোনো রূপ: `git checkout -b`) |
| `git switch main` | বিদ্যমান একটি branch-এ যায় |
| `git merge feature/login` | ওই branch-টি **আপনি যে branch-এ আছেন** তাতে merge করে |
| `git rebase main` | আপনার branch-এর commit-গুলো সর্বশেষ `main`-এর ওপর আবার বসায় |
| `git branch -d feature/login` | merge হয়ে যাওয়া branch মুছে দেয় |
| `git branch -D feature/login` | merge না হওয়া branch জোর করে মোছে (এর নিজস্ব commit-গুলো খুঁজে পাওয়া কঠিন হয়ে যায়) |

## Remote ও GitHub

| কমান্ড | কী করে |
|---|---|
| `git remote -v` | remote-এর নাম ও URL দেখায় |
| `git remote add origin <url>` | local repo-কে একটি খালি GitHub repo-র সাথে যুক্ত করে |
| `git push -u origin main` | কোনো branch-এর প্রথম push; `-u` মনে রাখে এটি কোথায় যায় |
| `git push` | নতুন commit-গুলো remote-এ পাঠায় |
| `git fetch` | আপনার ফাইল না ছুঁয়ে remote-এর পরিবর্তন download করে |
| `git pull` | `fetch` + বর্তমান branch-এ merge (অথবা configure করা থাকলে rebase) |
| `git pull --rebase` | pull করে আপনার local commit-গুলো ওপরে আবার বসায়, merge commit এড়ায় |

## Undo (সবচেয়ে নিরাপদ থেকে সবচেয়ে বিপজ্জনক)

| পরিস্থিতি | কমান্ড |
|---|---|
| একটি ফাইলের unstaged পরিবর্তন ফেলে দেওয়া | `git restore <file>` |
| পরিবর্তন রেখে ফাইলটি unstage করা | `git restore --staged <file>` |
| **শেষ, push না করা** commit-এর message ঠিক করা বা ভুলে যাওয়া ফাইল যোগ করা | `git commit --amend` |
| push হয়ে যাওয়া commit বাতিল করা | `git revert <commit>` (নতুন একটি "উল্টো" commit যোগ করে - shared history-র জন্য নিরাপদ) |
| ফাইলের পরিবর্তন রেখে branch পেছনে সরানো | `git reset --soft HEAD~1` |
| শেষ commit **এবং** তার পরিবর্তন ফেলে দেওয়া | `git reset --hard HEAD~1` (কাজ ধ্বংস করে - নিশ্চিত হয়ে নিন) |
| অসমাপ্ত কাজ সাময়িকভাবে সরিয়ে রাখা | `git stash`, পরে `git stash pop` |
| ভুল reset-এর পরে "হারানো" commit খুঁজে পাওয়া | `git reflog` |

সাধারণ নিয়ম: অন্যরা ইতিমধ্যে pull করেছে এমন commit-এর history কখনো নতুন করে লিখবেন না (`amend`, `reset`, `rebase`,
`push --force`)। তার বদলে `git revert` ব্যবহার করুন।

## Merge conflict সমাধান

1. Git থেমে যায় এবং `git status`-এ conflict হওয়া ফাইলগুলোর তালিকা দেখায়।
2. প্রতিটি ফাইল খুলে marker-গুলো খুঁজুন:

   ```text
   <<<<<<< HEAD
   your version
   =======
   their version
   >>>>>>> feature/login
   ```

3. লেখাটি সম্পাদনা করে সঠিক চূড়ান্ত রূপে আনুন এবং তিনটি marker লাইনই মুছে দিন।
4. ঠিক করা প্রতিটি ফাইলের জন্য `git add <file>`, তারপর `git commit` (rebase চলাকালে `git rebase --continue`)।
5. মত বদলেছেন? `git merge --abort` বা `git rebase --abort` আগের অবস্থায় ফিরিয়ে দেয়।

## .gitignore-এর অপরিহার্য অংশ

```text
# dependencies and build output
node_modules/
target/
build/
__pycache__/
.venv/

# secrets and local settings
.env
*.log
.idea/
.vscode/
```

`.gitignore` শুধু সেসব ফাইলে প্রভাব ফেলে যেগুলো Git এখনো track করছে না। কোনো ফাইল আগেই commit হয়ে থাকলে
`git rm --cached <file>` চালিয়ে commit করুন, তাহলে ignore rule-টি কার্যকর হবে।

## ভালো commit message

* প্রথম লাইন: প্রায় 50-72 অক্ষরের মধ্যে আদেশসূচক (imperative) সারাংশ - `Fix total when cart is empty`, `fixed stuff`
  নয়।
* একটি ফাঁকা লাইন, তারপর স্পষ্ট না হলে পরিবর্তনটি **কেন** দরকার ছিল তা ব্যাখ্যা করা একটি body।
* প্রতি commit-এ একটি যৌক্তিক পরিবর্তন। অনেক দল `feat:`, `fix:`, `docs:`, `test:`-এর মতো prefix ব্যবহার করে
  (Conventional Commits)।
