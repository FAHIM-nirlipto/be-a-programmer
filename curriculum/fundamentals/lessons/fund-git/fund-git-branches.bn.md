---
title: "Git branch: merge, rebase ও conflict"
objectives:
  - branch কী এবং টিমগুলো কেন feature branch-এ কাজ করে তা ব্যাখ্যা করা।
  - branch তৈরি করা, এক branch থেকে আরেকটিতে যাওয়া, তালিকা দেখা এবং মুছে ফেলা।
  - একটি branch merge করা এবং fast-forward merge ও merge commit-এর পার্থক্য চিনতে পারা।
  - rebase কী করে এবং কখন এটি ব্যবহার করা নিরাপদ তা বর্ণনা করা।
  - merge conflict ঠান্ডা মাথায়, ধাপে ধাপে সমাধান করা।
quiz:
  - question: কোন কমান্ড feature/login নামে একটি নতুন branch তৈরি করে এবং সাথে সাথে সেটিতে চলেও যায়?
    options: ["git branch feature/login", "git switch -c feature/login", "git merge feature/login", "git checkout main"]
    explanation: git switch -c এক ধাপেই তৈরি করে এবং সেখানে চলে যায় (এর পুরোনো রূপ git checkout -b)। শুধু git branch কেবল তৈরিই করে।
  - question: Git কখন fast-forward merge করে?
    options:
      - "যখন দুটো branch-এই নতুন commit থাকে"
      - "যখন feature branch শুরু হওয়ার পর থেকে target branch-এ কোনো নতুন commit আসেনি, ফলে Git শুধু pointer-টি সামনে সরিয়ে দিলেই পারে"
      - "যখনই কোনো conflict হয়"
      - "শুধু GitHub-এ"
    explanation: main যদি না নড়ে থাকে, তাহলে feature-এর commit-গুলো আগে থেকেই তার সোজা ধারাবাহিকতা; Git শুধু main-কে সবচেয়ে নতুন commit-এ সরিয়ে দেয়।
  - question: "এই পাইথন ফাংশনটি অনুকরণ করে three-way merge-এ Git প্রতিটি লাইনের ব্যাপারে কীভাবে সিদ্ধান্ত নেয়। এটি কী প্রিন্ট করে?"
    explanation: প্রথম কলে শুধু "theirs" লাইনটি বদলেছে, তাই Git সেটিই নেয়। দ্বিতীয় কলে দুই পক্ষই একই লাইন ভিন্নভাবে বদলেছে - Git অনুমান করতে পারে না, তাই conflict জানায়।
  - question: "conflict হওয়া একটি ফাইলে <<<<<<< HEAD এবং ======= এর মাঝখানে কী থাকে?"
    options:
      - "যে branch-টি আপনি merge করে আনছেন তার সংস্করণ"
      - "আপনার বর্তমান branch-এর সংস্করণ"
      - "মূল common ancestor"
      - "Git আপনার জন্য যে কমেন্ট লিখে দিয়েছে"
    explanation: HEAD হলো আপনার বর্তমান branch, তাই তার সংস্করণটি আগে আসে; যে branch আসছে তার সংস্করণ থাকে ======= এর পর থেকে >>>>>>> পর্যন্ত।
  - question: শিক্ষানবিশ হিসেবে rebase নিয়ে কোন নিয়মটি মেনে চলা সবচেয়ে নিরাপদ?
    options:
      - "প্রতিদিন সকালে main rebase করে force-push করা"
      - "শুধু নিজের সেই commit-গুলোই rebase করা যেগুলো এখনো অন্যদের সাথে শেয়ার করেননি"
      - "কখনো merge ব্যবহার না করা, সবসময় rebase করা"
      - "rebase আপনার commit মুছে ফেলে, তাই কখনো ব্যবহার না করা"
    explanation: rebase commit-গুলোকে নতুন commit হিসেবে আবার লেখে। আপনার ব্যক্তিগত branch-এ এতে ক্ষতি নেই, কিন্তু যে branch অন্যরা ইতিমধ্যে pull করেছে সেখানে এটি বিভ্রান্তিকর ও বিপজ্জনক।
  - question: "প্রতিটি অক্ষর একটি commit। এই পাইথন প্রোগ্রামটি যাচাই করে feature-কে main-এ merge করা fast-forward হতে পারে কি না। এটি কী প্রিন্ট করে?"
    explanation: "feature শুরু হয় ঠিক main-এর commit-গুলো (A, B) দিয়ে এবং শুধু C ও D যোগ করে, অর্থাৎ main নিজে থেকে নড়েনি। Git শুধু main লেবেলটিকে সামনে D পর্যন্ত সরিয়ে দিলেই পারে: main-এ এখন 4টি commit এবং সবচেয়ে নতুনটি D।"
  - question: "আপনি main-এ আছেন এবং `git merge feature/search` চালালেন। দুটো branch-এই নতুন commit আছে এবং কোনো conflict নেই। এরপর কী বদলেছে?"
    options:
      - "feature/search-এ এখন main-এর commit-গুলোও আছে"
      - "main-এ দুই parent-ওয়ালা একটি নতুন merge commit এসেছে; feature/search আগের সেই commit-এই নির্দেশ করছে"
      - "দুটো branch লেবেলই মুছে গিয়ে একটি নতুন branch হয়েছে"
      - "feature/search-এর commit-গুলো নতুন hash নিয়ে main-এর উপরে কপি হয়েছে"
    explanation: merge শুধু সেই branch-টিকেই সরায় যার উপর আপনি দাঁড়িয়ে আছেন। main পায় merge commit; feature/search যেমন ছিল তেমনই থাকে, যতক্ষণ না আপনি সেটি মুছে ফেলেন বা main-কে সেটিতে merge করেন। নতুন hash দিয়ে commit কপি করা rebase-এর কাজ, merge-এর নয়।
---

## কেন এটা গুরুত্বপূর্ণ

একটি টিমে একই দিনে পাঁচজন একই প্রজেক্ট বদলাতে পারেন: একজন একটি বাগ ঠিক করছেন, একজন login পেজ বানাচ্ছেন, আরেকজন
নতুন একটি library নিয়ে পরীক্ষা-নিরীক্ষা করছেন। সবাই যদি ইতিহাসের একটিমাত্র লাইনে সরাসরি commit করতেন, তাহলে আধাআধি
শেষ হওয়া কাজ প্রতিনিয়ত বাকি সবার কোড ভেঙে দিত।

**Branch**-এর কল্যাণে প্রতিটি কাজ প্রস্তুত না হওয়া পর্যন্ত ইতিহাসের নিজস্ব লাইনে থাকতে পারে। তারপর সেটি আবার **merge**
করা হয়। প্রতিটি পেশাদার টিম এভাবেই কাজ করে, আর merge করার সময় conflict হওয়া প্রতি সপ্তাহের স্বাভাবিক ঘটনা, কোনো
বিপর্যয় নয়। ঠান্ডা মাথায় একটি conflict মেটাতে জানা - এটাই বোঝায় যে ডেভেলপারটি টিমে কাজ করেছেন।

## সহজ ব্যাখ্যা

* **Branch** হলো একটি commit-এর দিকে নির্দেশ করা সরানো-যায়-এমন একটি লেবেল। `main` হলো ডিফল্ট branch, যেখানে স্থিতিশীল
  কোড থাকে।
* কোনো branch-এ commit করলে তার লেবেলটি নতুন commit-এ এগিয়ে যায়। অন্য branch-গুলো যেখানে ছিল সেখানেই থাকে।
* **HEAD** মানে "আপনি এই মুহূর্তে যেখানে আছেন" - সাধারণত যে branch-এ আপনি switch করেছেন।
* **Merge করা** মানে একটি branch-এর commit-গুলো আরেকটিতে নিয়ে আসা।
  * **Fast-forward:** `main` যদি না নড়ে থাকে, Git শুধু `main` লেবেলটি সামনে সরিয়ে দেয়। কোনো নতুন commit হয় না।
  * **Merge commit (three-way merge):** দুটো branch-ই এগিয়ে থাকলে Git সেগুলোকে একত্র করে এবং দুই parent-ওয়ালা একটি
    commit রেকর্ড করে।
* **Rebase করা** মানে আপনার branch-এর commit-গুলো নিয়ে সবচেয়ে নতুন `main`-এর উপরে আবার চালানো (replay), যেন আপনি
  কাজটি আরও পরে শুরু করেছিলেন। ফলাফল একটি সোজা, পরিপাটি ইতিহাস - কিন্তু replay হওয়া commit-গুলো নতুন hash সহ *নতুন*
  commit।
* **Conflict** হয় যখন দুটো branch একই লাইনগুলো ভিন্নভাবে বদলায়। Git থেমে যায় এবং আপনাকে বেছে নিতে বলে।

## বাস্তব জীবনের উপমা

ধরুন একদল মানুষ একটি শেয়ার করা ডকুমেন্টে রান্নার বই লিখছেন। সবাই একসাথে মূল কপিতে টাইপ না করে প্রত্যেক লেখক বর্তমান
বইটির একটি **ফটোকপি** করে নেন (একটি branch) এবং নিজের অধ্যায় নিয়ে কাজ করেন। একটি অধ্যায় শেষ হলে সম্পাদক সেটি মূল কপিতে
মিলিয়ে নেন (merge)। দুজন লেখক যদি একই রেসিপির একই বাক্য ভিন্নভাবে লিখে থাকেন, সম্পাদক নিজে থেকে একটি বেছে নিতে পারেন
না - তিনি দুটো সংস্করণ পাশাপাশি রেখে লেখকদের জিজ্ঞেস করেন কোনটি ঠিক (একটি conflict)। আর rebase হলো এমন, যেন একজন
লেখক আজকের মূল কপি থেকে নতুন করে ফটোকপি নিয়ে তার উপর নিজের পরিবর্তনগুলো বসাচ্ছেন, যাতে সেগুলো সবচেয়ে নতুন লেখার সাথে
মিলে যায়।

## ছবিতে ব্যাখ্যা

```text
 Before:                       C---D   feature/login
                              /
                   A---B---E          main

 Merge (git switch main; git merge feature/login):

                              C---D
                             /     \
                   A---B---E--------M   main   (M = merge commit, two parents)

 Rebase instead (git switch feature/login; git rebase main):

                   A---B---E---C'---D'   feature/login   (C', D' are NEW copies)
                                         then merging into main is a fast-forward

 A conflict inside a file looks like this:

   <<<<<<< HEAD
   price = 100        <- your current branch (main)
   =======
   price = 120        <- the branch being merged in
   >>>>>>> feature/pricing
```

## কোড উদাহরণ

branch নিয়ে কাজের একটি সম্পূর্ণ workflow:

```bash norun
git switch main
git switch -c feature/greeting        # create + switch (older: git checkout -b)
echo "print('Welcome!')" >> app.py
git add app.py
git commit -m "Add welcome message"

git branch                            # list branches; * marks the current one
git switch main
git merge feature/greeting            # Fast-forward (main had no new commits)
git branch -d feature/greeting        # delete the merged branch label
git log --oneline --graph --all       # draw the history as a graph
```

ইচ্ছা করে একটি conflict তৈরি করা এবং সেটি সমাধান করা:

```bash norun
git switch -c feature/pricing
# edit price.txt: change "price = 80" to "price = 120", then commit
git commit -am "Raise price to 120"

git switch main
# edit price.txt: change "price = 80" to "price = 100", then commit
git commit -am "Raise price to 100"

git merge feature/pricing
# CONFLICT (content): Merge conflict in price.txt
# Automatic merge failed; fix conflicts and then commit the result.

git status                            # both modified: price.txt
# open price.txt, keep the right value, delete the <<<<<<< ======= >>>>>>> lines
git add price.txt
git commit                            # finishes the merge (or: git merge --abort to cancel)
```

three-way merge-এ Git লাইন ধরে ধরে যে সিদ্ধান্ত নেয়, সেটি পাইথনে লিখলে এমন দাঁড়ায়:

```python
def merge_line(base, ours, theirs):
    """Git compares each side with the common ancestor (base)."""
    if ours == theirs:
        return ours                 # both made the same change (or no change)
    if ours == base:
        return theirs               # only they changed it -> take theirs
    if theirs == base:
        return ours                 # only we changed it -> keep ours
    return f"CONFLICT: ours={ours!r} theirs={theirs!r}"


base   = ["title = Shop", "price = 80",  "currency = BDT"]
main   = ["title = Shop", "price = 100", "currency = BDT"]
branch = ["title = My Shop", "price = 120", "currency = BDT"]

for b, o, t in zip(base, main, branch):
    print(merge_line(b, o, t))
```

## ধাপে ধাপে বিশ্লেষণ

1. `git switch -c feature/greeting` বর্তমান commit-এ একটি লেবেল তৈরি করে এবং HEAD-কে সেখানে নিয়ে যায়। branch-এর নাম
   দিন কাজ অনুযায়ী: `feature/...`, `fix/...`, `docs/...`।
2. এখন করা commit-গুলো শুধু `feature/greeting`-কে সরায়; `main` যেখানে ছিল সেখানেই থাকে।
3. `main`-এ থাকা অবস্থায় `git merge feature/greeting`: `main`-এ কোনো নতুন commit ছিল না বলে Git fast-forward করে।
   আপনি merge করেন সেই branch-এর **ভেতরে**, যার উপর আপনি দাঁড়িয়ে আছেন।
4. `git branch -d` শুধু লেবেলটি মোছে; commit-গুলো `main`-এর ভেতরে নিরাপদ থাকে। branch-টি এখনো merge না হয়ে থাকলে Git
   `-d` দিয়ে মুছতে অস্বীকার করে (`-D` শুধু তখনই ব্যবহার করুন যখন সত্যিই কাজটি ফেলে দিতে চান)।
5. conflict-এর উদাহরণে দুটো branch-ই একই base থেকে `price.txt`-এর *একই লাইন* বদলেছে। Git যতটুকু পারে merge করে এবং ওই
   লাইনে এসে থেমে যায়।
6. `git status` conflict হওয়া ফাইলগুলোর তালিকা দেয়। প্রতিটি খুলুন, marker-গুলো খুঁজে বের করুন, চূড়ান্ত কনটেন্ট ঠিক করুন
   (এক পক্ষের, অন্য পক্ষের, অথবা দুটোর মিশ্রণ), এবং **তিনটি marker লাইনই মুছে ফেলুন**।
7. `git add` ফাইলটিকে resolved হিসেবে চিহ্নিত করে; `git commit` merge সম্পূর্ণ করে। এখনো প্রস্তুত নন? `git merge --abort`
   সবকিছু merge-এর আগের অবস্থায় ফিরিয়ে দেয়।
8. পাইথন মডেলে title শুধু branch-এ বদলেছে, তাই সেটি স্বয়ংক্রিয়ভাবে নেওয়া হয়; price দুই পক্ষেই বদলেছে, তাই সেটি একটি
   conflict; আর currency একেবারেই বদলায়নি।
9. Rebase: `git switch feature/x`, তারপর `git rebase main` আপনার commit-গুলো সবচেয়ে নতুন `main`-এর উপরে replay করে।
   conflict একইভাবে সমাধান করতে হয়, তারপর `git add` + `git rebase --continue` (অথবা `git rebase --abort`)।

**Merge নাকি rebase?** merge সত্যিকারের ইতিহাস ধরে রাখে এবং সবসময় নিরাপদ। rebase আরও পরিচ্ছন্ন একটি লাইন দেয়, কিন্তু
commit নতুন করে লেখে। টিমগুলোর একটি প্রচলিত নিয়ম: *নিজের অপ্রকাশিত branch-কে হালনাগাদ করতে সেটি main-এর উপর rebase
করুন; main-এ আনতে merge করুন (সাধারণত pull request-এর মাধ্যমে); আর `main`-কে কখনোই rebase করবেন না।*

## আরেকটি উদাহরণ

প্রথম workflow-তে দেখেছি একটি fast-forward আর একটি conflict। টিমে সবচেয়ে বেশি যে merge হয় সেটি এ দুটোর কোনোটিই নয়:
দুটো branch-ই এগিয়েছে, কিন্তু তারা **ভিন্ন ভিন্ন ফাইলে** হাত দিয়েছে, তাই Git নিজে থেকেই সেগুলো মিলিয়ে দেয়। এখানে Rina
`feature/search`-এর মাঝপথে আছেন, এমন সময় লাইভ সাইটের একটি বানান ভুল এখনই ঠিক করতে হবে - এমন বাধার মুখে প্রত্যেক
ডেভেলপারই পড়েন।

```bash norun
git switch -c feature/search
# edit app.py - the search is only half done, not ready to commit
git stash                             # Saved working directory and index state WIP on feature/search
git switch main

git switch -c fix/readme-typo         # the urgent fix gets its own small branch
# edit README.md: "# Shpo" -> "# Shop"
git commit -am "Fix typo in README title"
git switch main
git merge fix/readme-typo             # Fast-forward
git branch -d fix/readme-typo         # Deleted branch fix/readme-typo (was d578528).

git switch feature/search
git stash pop                         # the half-done edit of app.py is back
# finish the search in app.py
git commit -am "Add product search"

git switch main
git branch -d feature/search          # error: the branch 'feature/search' is not fully merged
git merge feature/search              # Merge made by the 'ort' strategy.
git log --oneline --graph
# *   e92da70 Merge branch 'feature/search'
# |\
# | * 4799369 Add product search
# * | d578528 Fix typo in README title
# |/
# * 086174a Create shop app
git branch -d feature/search          # now it works: Deleted branch feature/search (was 4799369).
```

এখানে নতুন যা আছে:

* **`git stash` অসমাপ্ত কাজ সরিয়ে রাখে**, ফলে working directory পরিষ্কার হয় এবং আপনি নিরাপদে branch বদলাতে পারেন।
  পরে যে branch-এ কাজ চালিয়ে যেতে চান সেখানে `git stash pop` সেটি ফিরিয়ে আনে। "half done" নামে কোনো commit করার
  দরকার পড়ে না।
* **conflict ছাড়া একটি three-way merge।** fix-এর পর `main`-এ এমন একটি commit ছিল যা `feature/search`-এ নেই, তাই
  fast-forward সম্ভব ছিল না। এক পক্ষ বদলেছে শুধু `README.md`, অন্য পক্ষ শুধু `app.py`, তাই Git দুটোই স্বয়ংক্রিয়ভাবে
  merge করে `e92da70` merge commit-টি তৈরি করেছে - `Merge made by the 'ort' strategy.` লাইনটি আপনাকে সে কথাই জানায়।
* **graph পড়া।** `|\` হলো যেখানে ইতিহাস দুই ভাগ হয়েছে, `|/` হলো যেখানে দুটো লাইন একই commit থেকে শুরু হয়েছিল। উপরের
  merge commit-টির দুটি parent: `d578528` (`main`-এর fix) এবং `4799369` (feature)।
* **`git branch -d` একটি নিরাপত্তা জাল।** merge-এর আগে এটি `not fully merged` বলে অস্বীকার করেছিল, কারণ লেবেলটি মুছলে
  search-এর commit-টি চোখের আড়ালে চলে যেত। merge-এর পর একই কমান্ড সফল হয়।
* ছোট, স্বল্পায়ু branch-এর কারণেই ব্যাপারটি এত নির্ঝঞ্ঝাট হয়েছে: fix-টি বেঁচে ছিল দুই মিনিট এবং একটি ফাইলেই হাত দিয়েছিল,
  তাই কোনো কিছুর সাথে তার ধাক্কা লাগার সুযোগই ছিল না।

## সাধারণ ভুলগুলো

* **ভুল branch-এ commit করা।** commit করার আগে prompt অথবা `git branch` দেখে নিন। ভুল করে `main`-এ commit করে ফেললে
  এবং push না করে থাকলে সেখানেই একটি branch তৈরি করুন (`git switch -c fix/x`) এবং পরে একজন সহকর্মীর সাহায্য নিয়ে
  `main` reset করুন।
* **ফাইলে conflict marker রেখে দেওয়া।** যে কোডে `<<<<<<<` আছে তা compile-ও হবে না, রানও হবে না। commit করার আগে
  `<<<<<<<` সার্চ করে দেখুন।
* **জিজ্ঞেস না করেই অন্যের কাজ মুছে দিয়ে conflict মেটানো।** তাদের পরিবর্তনটি না বুঝলে তাদের সাথে কথা বলুন।
* **শেয়ার করা branch rebase করে** তারপর force-push করা - আপনার সহকর্মীদের ইতিহাস তখন আর আপনার সাথে মেলে না।
* **দীর্ঘজীবী branch।** তিন সপ্তাহ বেঁচে থাকা একটি branch-এ বিশাল বিশাল conflict জমা হয়। ছোট ছোট অংশ ঘন ঘন merge
  করুন।
* **uncommitted পরিবর্তন নিয়ে branch বদলানো।** Git হয় অস্বীকার করবে, নয়তো পরিবর্তনগুলো সাথে নিয়ে যাবে। আগে commit
  করুন, অথবা `git stash` দিয়ে সাময়িকভাবে সরিয়ে রাখুন (ফিরিয়ে আনতে `git stash pop`)।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। ফেলে দেওয়া যায় এমন একটি repository ব্যবহার করুন, যার `main`-এ অন্তত একটি commit আছে।

1. **ইচ্ছা করে fast-forward।** `feature/a` তৈরি করুন, সেখানে একটি commit করুন, `main`-এ ফিরে গিয়ে merge করুন।
   *প্রত্যাশিত:* আউটপুটে `Fast-forward` শব্দটি থাকে, আর `git log --oneline --graph` একটি সোজা লাইন দেখায় - কোনো
   merge commit ছাড়া।
2. **জোর করে একটি merge commit।** `feature/b` তৈরি করে `b.txt`-তে একটি পরিবর্তন commit করুন। `main`-এ গিয়ে *অন্য*
   একটি ফাইলে পরিবর্তন commit করুন, তারপর `feature/b` merge করুন। *প্রত্যাশিত:* কোনো conflict নেই, আউটপুট বলে
   `Merge made by the 'ort' strategy.`, আর graph-এ দুই parent-ওয়ালা একটি commit দেখা যায়।
3. **conflict আগে থেকে অনুমান করুন।** এই লেসনের পাইথন `merge_line` ফাংশন ধরে কাগজে বের করুন - base
   `["a = 1", "b = 2", "c = 3"]`, ours `["a = 1", "b = 5", "c = 4"]` এবং theirs
   `["a = 9", "b = 5", "c = 7"]` হলে merge কী দেয়। *প্রত্যাশিত:* `a = 9`, `b = 5`, এবং শুধু তৃতীয় লাইনে একটি conflict।

প্রতিটি merge-এর আগে মুখে বলে নিন আপনি কোন branch-এর উপর দাঁড়িয়ে আছেন আর কোনটি নিয়ে আসছেন - branch নিয়ে বেশিরভাগ
দুর্ঘটনা আসলে উল্টো দিকে করা একটি merge ছাড়া আর কিছু নয়।

## ছোট অ্যাসাইনমেন্ট

1. আপনার `git-practice` repo-তে `price = 80` লেখা একটি `price.txt` তৈরি করুন এবং `main`-এ commit করুন।
2. `feature/pricing` তৈরি করুন, price বদলে `120` করুন, commit করুন। `main`-এ গিয়ে সেটি বদলে `100` করুন, commit করুন।
3. `feature/pricing`-কে `main`-এ merge করুন, conflict-টি পড়ুন, সেটি `price = 110` দিয়ে সমাধান করুন এবং merge শেষ
   করুন।
4. `git log --oneline --graph --all` চালান এবং একই ছবি কাগজে আঁকুন, merge commit-টি লেবেল করে দিন।
5. বোনাস: একটি নতুন branch নিয়ে আবার করুন এবং merge-এর বদলে `git rebase main` ব্যবহার করুন; graph দুটো তুলনা করুন।

## সারসংক্ষেপ

* branch হলো একটি commit-এর উপর সরানো-যায়-এমন লেবেল; HEAD হলো আপনি যেখানে আছেন। তৈরি করুন `git switch -c` দিয়ে,
  তালিকা দেখুন `git branch` দিয়ে।
* যে branch-এ আছেন তার ভেতরে merge করুন: target না নড়ে থাকলে fast-forward, দুটোই এগিয়ে থাকলে একটি merge commit।
* rebase সোজা ইতিহাসের জন্য আপনার commit-গুলো নতুন base-এর উপর replay করে - শুধু সেই commit-এ, যা আপনি শেয়ার করেননি।
* conflict মানে দুই পক্ষই একই লাইন বদলেছে; ফাইলটি এডিট করুন, marker সরান, `git add` করুন, তারপর commit করুন অথবা
  continue করুন।
* এরপর আপনি remote ও pull request ব্যবহার করে **GitHub**-এ একটি টিমের সাথে আপনার branch-গুলো শেয়ার করবেন।
