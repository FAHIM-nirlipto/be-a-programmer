---
title: জাভা প্রজেক্টের জন্য Git ও GitHub
objectives:
  - commit, branch, remote ও pull request সহজ ভাষায় ব্যাখ্যা করা।
  - Maven/Gradle/IntelliJ প্রজেক্টের জন্য .gitignore লেখা এবং secret-গুলো Git-এর বাইরে রাখা।
  - branch থেকে pull request হয়ে merge পর্যন্ত feature-branch workflow অনুসরণ করা।
  - পরিষ্কার commit message লেখা এবং একটি সাধারণ merge conflict মেটানো।
quiz:
  - question: জাভা প্রজেক্টে এগুলোর কোনটি commit করা উচিত নয়?
    options: ["pom.xml", "src/main/java/com/shop/Order.java", "target/shop-1.0.jar", "mvnw"]
    explanation: target/ (এবং build/) এ থাকে generate হওয়া আউটপুট, যা যে কেউ আবার build করতে পারে। source, build ফাইল আর wrapper commit করুন।
  - question: আপনি ভুল করে একটি ডেটাবেস password commit করে push করেছেন। সঠিক প্রথম পদক্ষেপ কী?
    options:
      - "নতুন একটি commit-এ লাইনটি মুছে ভুলে যাওয়া"
      - "সাথে সাথে password বদলানো (rotate), তারপর কোড ও history থেকে সরানো"
      - "repository private করে দেওয়া"
      - "ফাইলের নাম বদলানো"
    explanation: একবার push হলে ধরে নিন secret ফাঁস হয়ে গেছে - এটি এখনো history-তে এবং হয়তো কারও clone-এ আছে। আগে rotate, পরে পরিষ্কার।
  - question: "`git switch -c feature/login` কী করে?"
    options:
      - "feature/login branch মুছে ফেলে"
      - "feature/login নামে একটি নতুন branch বানায় এবং তাতে চলে যায়"
      - "feature/login-কে main-এ merge করে"
      - "branch-টি GitHub-এ push করে"
    explanation: switch -c (বা পুরনো checkout -b) বর্তমান commit থেকে নতুন একটি branch বানিয়ে সেটিতে checkout করে।
  - question: "target/, *.class, .idea/ ও application-local.properties প্যাটার্ন দিয়ে exercise-এর matcher src/main/java/App.java পাথের জন্য কী প্রিন্ট করে?"
    explanation: কোনো প্যাটার্ন মেলে না - এটি target/ বা .idea/ এর ভেতরে নেই, .class দিয়ে শেষ হয় না এবং application-local.properties-ও নয়।
  - question: কোন commit message সবচেয়ে কাজের?
    options: ["fix", "changes", "Fix NPE in OrderService when customer has no address", "asdf"]
    explanation: ভালো message বলে কী বদলাল এবং কেন, imperative mood-এ, যাতে history নিজেই নিজেকে ব্যাখ্যা করে।
  - question: "`build/` এর মতো `.gitignore` directory প্যাটার্ন ওই নামের ফোল্ডারের সাথে মেলে, শুধু ওই অক্ষরগুলো দিয়ে শুরু হওয়া ফাইলের নামের সাথে নয়। এই matcher কী প্রিন্ট করে?"
    explanation: শেষ অংশটি বাদে বাকি অংশগুলোই ফোল্ডার। build.gradle একটি ফাইল, আর শুধু build লেখা পাথটিকেও ফাইল ধরা হয়, তাই শুধু প্রথম পাথটি build ফোল্ডারের ভেতরে।
  - question: ভাগ করা main branch-এ ইতিমধ্যে push হওয়া একটি commit অ্যাপ্লিকেশন ভেঙে দিয়েছে। এটি undo করার সবচেয়ে নিরাপদ উপায় কী?
    options:
      - "পুরনো commit-এ git reset --hard করে git push --force"
      - "git revert <commit>, যা পরিবর্তনটি উল্টে দেওয়া একটি নতুন commit যোগ করে"
      - "repository মুছে আবার clone করা"
      - ".gitignore এডিট করা যাতে পরিবর্তনটি আর track না হয়"
    explanation: revert সহকর্মীদের কাছে আগে থেকে থাকা history অক্ষত রেখে শুধু তাতে যোগ করে। forced push সহ reset এমন commit সরিয়ে দেয় যার উপর অন্যরা হয়তো কাজ করেছে।
exercise:
  prompt: >
    একটি ছোট্ট `.gitignore` matcher লিখুন। ignore প্যাটার্নগুলো নির্দিষ্ট: `target/`, `build/`, `*.class`, `.idea/`,
    `application-local.properties`। ইনপুটের প্রতিটি লাইন `/` ব্যবহার করা একটি ফাইল পাথ। প্রতিটি লাইনের জন্য `IGNORED`
    বা `TRACKED` প্রিন্ট করুন। নিয়ম: `/` দিয়ে শেষ হওয়া প্যাটার্ন মেলে যখন পাথের কোনো directory-র নাম সেটি; `*.ext`
    মেলে যখন ফাইলের নাম `.ext` দিয়ে শেষ হয়; অন্য যেকোনো প্যাটার্ন মেলে যখন ফাইলের নাম হুবহু সেটির সমান।
  hint: পাথটি "/" দিয়ে split করুন। শেষ অংশটি ফাইলের নাম; বাকিগুলো directory। PATTERNS-এর উপর লুপ চালিয়ে তিন ধরনের প্যাটার্ন সামলান।
---

## কেন এটা গুরুত্বপূর্ণ

প্রতিটি সফটওয়্যার টিম Git দিয়েই কোড রাখে, ভাগাভাগি করে এবং review করে। আপনার পোর্টফোলিও থাকে GitHub-এ, recruiter-রা তা
খুলে দেখেন, আর যেকোনো চাকরির প্রথম দিনেই আপনি একটি repository clone করবেন, branch বানাবেন এবং pull request খুলবেন।
জাভা প্রজেক্টে নিজস্ব কিছু ফাঁদও আছে: `.class` ফাইল আর jar-এ ভরা build ফোল্ডার, ডেভেলপারভেদে ভিন্ন IDE setting, আর
ডেটাবেস password সহ configuration ফাইল। কী commit করবেন - আর কী কখনোই করবেন না - তা জানা কমান্ড জানার মতোই
গুরুত্বপূর্ণ।

## সহজ ব্যাখ্যা

* **Repository (repo)** - আপনার প্রজেক্ট ফোল্ডার এবং তার পুরো history (লুকানো `.git` ফোল্ডারে রাখা)।
* **Commit** - আপনার *stage* করা (`git add`) ফাইলগুলোর একটি সংরক্ষিত snapshot, সাথে একটি message ও author।
* **Branch** - commit-এর একটি ধারার দিকে নির্দেশ করা সরানো-যায় এমন label। `main` হলো ভাগ করা, স্থিতিশীল ধারা; নতুন
  কাজ করবেন `feature/student-search`-এর মতো একটি **feature branch**-এ।
* **Remote** - কোনো server-এ থাকা repo-র কপি, সাধারণত নাম `origin` (GitHub, GitLab, Bitbucket)।
* **Push / pull** - আপনার commit remote-এ পাঠানো / অন্যদের commit নামিয়ে আনা।
* **Pull request (PR)** - আপনার branch `main`-এ merge করার GitHub অনুরোধ, যেখানে সহকর্মীরা diff review করেন আর CI
  টেস্ট চালায়।
* **Merge conflict** - দুটি branch একই লাইন বদলেছে; Git আপনাকে চূড়ান্ত রূপ ঠিক করতে বলে।

**`.gitignore`** সেই ফাইলগুলোর তালিকা যেগুলো Git track করবে না। জাভার ক্ষেত্রে তা হলো build আউটপুট (`target/`,
`build/`, `*.class`, আপনার build করা `*.jar`), IDE ফাইল (`.idea/`, `*.iml`, `.vscode/`), OS-এর আবর্জনা (`.DS_Store`,
`Thumbs.db`), log, আর secret সহ লোকাল configuration (`application-local.properties`, `.env`)।

Secret (password, API key, JWT signing key) থাকবে environment variable বা secret manager-এ, কখনোই Git-এ নয়।

## বাস্তব জীবনের উপমা

Git আপনার প্রজেক্ট ফোল্ডারের জন্য একটি টাইম মেশিন, সাথে সমান্তরাল মহাবিশ্ব বানানোর যন্ত্র। প্রতিটি commit ফোল্ডারের
একটি ছবি, যেখানে আপনি যেকোনো সময় ফিরতে পারেন। branch হলো একটি সমান্তরাল মহাবিশ্ব, যেখানে কাউকে বিরক্ত না করে একটি
ধারণা পরখ করেন। pull request হলো সেই মিটিং, যেখানে টিম আপনার মহাবিশ্বটি দেখে ঠিক করে আসলটির সাথে মেশাবে কি না।
`.gitignore` হলো যেসব জিনিসের ছবি কখনো তুলবেন না তার তালিকা: রান্নাঘরের কাউন্টারের জঞ্জাল (build আউটপুট) আর সিন্দুকের
গোপন নম্বর (secret)।

## ছবিতে ব্যাখ্যা

```text
 main:        A---B-----------E (merge)
                   \         /
 feature/search:    C-------D
                    |       |
            git commit   git commit, git push, PR খোলা -> review + CI -> merge

 working dir --git add--> staging area --git commit--> local repo --git push--> origin (GitHub)
```

## কোড উদাহরণ

IntelliJ বা VS Code দিয়ে এডিট করা Maven বা Gradle প্রজেক্টের একটি `.gitignore`:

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

শুরু থেকে শেষ পর্যন্ত একটি feature-branch workflow:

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

merge conflict হলে Git ফাইলটিতে চিহ্ন দেয়:

```text
<<<<<<< HEAD
    return students.stream().filter(s -> s.city().equalsIgnoreCase(city)).toList();
=======
    return students.stream().filter(s -> s.city().equals(city)).sorted().toList();
>>>>>>> main
```

ফাইলটি এডিট করে আপনি যে রূপ চান তা বানান, marker গুলো মুছুন, তারপর `git add` করে `git commit` করুন।

## ধাপে ধাপে বিশ্লেষণ

1. `target/` আর `build/` Maven ও Gradle-এর সব আউটপুট কভার করে; `*.class` যেখানে-সেখানে পড়ে থাকা compile করা ফাইল ধরে।
2. `!gradle/wrapper/gradle-wrapper.jar` একটি ব্যতিক্রম: jar সাধারণত build আউটপুট হলেও wrapper jar *অবশ্যই* commit করতে
   হবে।
3. `.idea/` আর `*.iml` ব্যক্তিগত IDE state; এগুলো commit করলে সহকর্মীদের মধ্যে অন্তহীন অপ্রয়োজনীয় diff তৈরি হয়।
4. `application-local.properties`-এ থাকে আপনার লোকাল ডেটাবেস password। এর বদলে এমন একটি `application.properties`
   commit করুন যা environment variable থেকে secret পড়ে (`spring.datasource.password=${DB_PASSWORD}`)।
5. `git switch -c` feature branch শুরু করে; ছোট, নির্দিষ্ট লক্ষ্যের commit PR review সহজ করে।
6. push করার আগে টেস্ট চালালে `main` সবুজ থাকে। CI (যেমন `./mvnw verify` চালানো GitHub Actions) PR-এ আবার সেগুলো চালায়।
7. merge-এর আগে `main` দিয়ে নিজের branch হালনাগাদ করলে conflict আপনার মেশিনেই ধরা পড়ে, যেখানে আপনি টেস্ট চালাতে পারেন।

## আরেকটি উদাহরণ

প্রথম workflow-টি সোজা পথে চলেছিল। বাস্তবের দিনে মাঝখানে বাধা আসে: আপনি `feature/search-by-city`-র মাঝপথে, তখন
production ভেঙে গেল, কারণ `main`-এ থাকা একটি commit fee-র হিসাব বদলে দিয়েছিল। আপনাকে অসমাপ্ত কাজ সরিয়ে রাখতে হবে,
খারাপ commit-টি নিরাপদে undo করতে হবে, তারপর ফিরে আসতে হবে।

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

এখানে নতুন যা আছে:

* `git stash` commit না করা পরিবর্তনগুলো তুলে রাখে এবং working folder পরিষ্কার করে দেয়, ফলে আধা-শেষ কোড commit না করেই
  branch বদলানো যায়।
* `git revert` history মোছে না। এটি উল্টো পরিবর্তন সহ `Revert "..."` নামের একটি commit যোগ করে, তাই ভাগ করা branch-এ
  এটি নিরাপদ এবং log-এ দেখা যায় কী ঘটেছিল।
* hotfix পায় নিজের branch ও pull request। জরুরি মানে টেস্ট বা review ছাড়া নয়।
* `git fetch` আপনার ফাইল না ছুঁয়ে নতুন commit ডাউনলোড করে; তারপর `git merge origin/main` সেগুলো যোগ করে।
* এরপর `main`-এ `git log --oneline` খারাপ commit আর তার উপরে revert, দুটোই দেখায়।

## সাধারণ ভুলগুলো

* **build আউটপুট বা IDE ফোল্ডার commit করা।** আগে থেকেই track হয়ে থাকলে `.gitignore` এ যোগ করাই যথেষ্ট নয় - একবার
  `git rm -r --cached target` চালান।
* **Secret commit করা।** সাথে সাথে secret rotate করুন; history নতুন করে লেখা তার পরের কাজ। GitHub secret scanning-এর
  মতো টুল এমনিতেই এটি ধরবে।
* **বিশাল "did stuff" commit।** প্রতি commit-এ একটি যৌক্তিক পরিবর্তন, imperative mood-এ message সহ ("Add", "Fix",
  "Refactor")। অনেক টিম Conventional Commits ব্যবহার করে: `feat: add search by city`, `fix: handle empty name`।
* **সরাসরি `main`-এ কাজ করা।** একা কাজ করলেও branch ও pull request ব্যবহার করুন - অভ্যাস গড়ে ওঠে।
* **ভাগ করা branch-এ `git push --force`।** এটি এমন history নতুন করে লেখে যার উপর অন্যরা নির্ভর করে। করতেই হলে
  `--force-with-lease` ব্যবহার করুন, এবং শুধু নিজের branch-এ।
* **টেস্ট আবার না চালিয়ে conflict মেটানো।** merge compile হলেও ভুল থাকতে পারে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। `git init` করা একটি ফেলে-দেওয়ার মতো ফোল্ডারে চেষ্টা করুন।

1. **প্রথম snapshot।** `notes.txt` বানান, stage করে commit করুন। *প্রত্যাশিত:* `git log --oneline` একটি লাইন দেখায় এবং
   `git status` বলে `nothing to commit, working tree clean`।
2. **না হারিয়ে unstage করুন।** `notes.txt` এডিট করুন, `git add notes.txt` চালান, তারপর staging area থেকে সরিয়ে নিন।
   *প্রত্যাশিত:* `git restore --staged notes.txt` আপনার পরিবর্তন ফাইলেই রেখে দেয়, আর `git status` সেটিকে
   `Changes not staged for commit` এর নিচে দেখায়।
3. **একটি conflict বানান।** একটি branch বানিয়ে `notes.txt` এর প্রথম লাইন বদলে commit করুন। আগের branch-এ ফিরে একই লাইন
   অন্যভাবে বদলে commit করুন, তারপর branch-টি merge করুন। *প্রত্যাশিত:* Git `CONFLICT (content)` জানায় এবং ফাইলে
   `<<<<<<<`, `=======` ও `>>>>>>>` marker থাকে। conflict মিটিয়ে `git add` ও `git commit` করুন।

প্রতিটি কমান্ডের পর `git status` পড়ুন: এটি বর্তমান অবস্থা এবং সাধারণত পরের কমান্ডটিও বলে দেয়।

## ছোট অ্যাসাইনমেন্ট

আপনার একটি জাভা প্রজেক্ট ঠিকভাবে GitHub-এ push করুন: উপরের `.gitignore` যোগ করুন, `target/` বা `build/` track হচ্ছে না
তা নিশ্চিত করুন (Windows-এ `git ls-files | findstr target`, Linux/macOS-এ `grep`), যেকোনো password একটি environment
variable-এ সরান, আর "How to run" ও "How to test" সহ একটি README লিখুন। তারপর একটি branch বানান, টেস্টসহ একটি ছোট feature
যোগ করুন, নিজের repository-তে pull request খুলুন, GitHub-এ নিজেই diff review করে merge করুন। বোনাস: প্রতিটি push-এ
`./mvnw -B verify` চালানো একটি GitHub Actions workflow যোগ করুন।

## সারসংক্ষেপ

* commit হলো snapshot, branch হলো কাজের সমান্তরাল ধারা, pull request হলো review করা merge।
* build আউটপুট, IDE ফাইল, log ও লোকাল configuration ignore করুন; source, build ফাইল ও wrapper commit করুন।
* কখনো secret commit করবেন না - করে ফেললে rotate করুন।
* পরিষ্কার message সহ ছোট commit, feature branch, আর push-এর আগে সবুজ টেস্ট।
* এরপর: **JDBC**, জাভা কোড কীভাবে relational ডেটাবেসের সাথে কথা বলে।
