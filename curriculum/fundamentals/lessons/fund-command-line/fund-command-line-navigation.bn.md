---
id: fund-command-line-navigation
title: "Command Line-এর প্রাথমিক পাঠ: ফাইলের ভেতর চলাফেরা আর ম্যানেজ করা"
objectives:
  - টার্মিনাল খুলে prompt পড়তে পারা।
  - pwd, ls / Get-ChildItem আর cd দিয়ে file system-এ ঘোরাফেরা করতে পারা।
  - absolute path আর relative path আলাদা করতে পারা, . আর ..-সহ।
  - Windows PowerShell আর Linux/macOS bash-এ ফাইল ও ফোল্ডার তৈরি, কপি, সরানো, নাম বদল আর মুছতে পারা।
quiz:
  - question: আপনি /home/rina/projects-এ আছেন। `cd ..` চালানোর পর আপনি কোথায়?
    options: ["/home/rina/projects/..", "/home/rina", "/home", "/"]
    explanation: .. মানে "parent ফোল্ডার", অর্থাৎ এক ধাপ ওপরে।
  - question: কোন path-টি ABSOLUTE?
    options: ["docs/readme.md", "./app.py", "../notes.txt", "/var/log/syslog"]
    explanation: absolute path শুরু হয় root থেকে (Linux/macOS-এ /, Windows-এ C:\-এর মতো ড্রাইভ)। বাকিগুলো বর্তমান ফোল্ডার থেকে relative।
  - question: "Python-এর pathlib cd-র মতোই নিয়ম মানে। এটা কী প্রিন্ট করে?"
    explanation: parent মানে cd ..-র মতোই, আর / একটি relative path-কে বর্তমান path-এর সাথে জোড়ে।
  - question: কোন command Linux/macOS-এ কোনো প্রশ্ন না করে একটা ফোল্ডার আর তার ভেতরের সবকিছু মুছে দেয়?
    options: ["rm folder", "rmdir folder", "rm -r folder", "del folder"]
    explanation: "-r (recursive) থাকলে rm ফোল্ডারের ভেতরে ঢোকে। সাবধান: টার্মিনালে কোনো recycle bin নেই।"
  - question: "PowerShell-এ Linux-এর `ls -a` (hidden ফাইলও দেখায়)-এর সমতুল্য command কোনটি?"
    options: ["Get-ChildItem -Force", "Get-Content", "Set-Location -Hidden", "dir /hidden"]
    explanation: Get-ChildItem (alias ls বা dir) আইটেমের তালিকা দেখায়; -Force দিলে hidden আর system আইটেমও আসে।
  - question: এই Python প্রোগ্রামটা shell-এর মতোই path-এর নিয়ম ব্যবহার করে। এটা কী প্রিন্ট করে?
    explanation: প্রথম .. app থেকে বের হয়, দ্বিতীয়টা projects থেকে, তারপর /home/rina-র ভেতরে notes.txt খোঁজা হয়।
  - question: "`report.txt` আর `summary.txt` দুটোই আছে। bash-এ `mv report.txt summary.txt` চালালে কী হয়?"
    options:
      - "ফাইল দুটো জোড়া লেগে যায়"
      - "bash সবসময় আগে নিশ্চিত হতে চায়"
      - "কোনো সতর্কতা ছাড়াই report.txt দিয়ে summary.txt বদলে যায়"
      - "কিছুই হয় না, কারণ target আগে থেকেই আছে"
    explanation: ডিফল্টভাবে mv চুপচাপ target ওভাররাইট করে। আগে জিজ্ঞেস করাতে চাইলে mv -i ব্যবহার করুন।
---

## কেন এটা গুরুত্বপূর্ণ

গ্রাফিক্যাল ফাইল এক্সপ্লোরার ব্যবহার করা সহজ, কিন্তু ডেভেলপাররা দিনের বড় একটা অংশ কাটান **টার্মিনালে**: প্রোগ্রাম চালানো,
package ইনস্টল করা, Git ব্যবহার, সার্ভার চালু করা, আর এমন দূরের Linux মেশিনে সংযোগ করা যার কোনো স্ক্রিনই নেই। অনেক
টিউটোরিয়াল, এরর মেসেজ আর চাকরির কাজ ধরেই নেয় যে আপনি না ভেবেই `cd my-project` আর `ls` টাইপ করতে পারেন।

ভালো খবর হলো: স্বচ্ছন্দ হতে মাত্র পনেরোটার মতো command লাগে, আর সব অপারেটিং সিস্টেমে ধারণাটা প্রায় একই। একবার শিখে ফেললে
টার্মিনাল ক্লিক করার চেয়ে দ্রুত - আর এটাকে automate-ও করা যায়।

## সহজ ব্যাখ্যা

**টার্মিনাল** হলো একটা উইন্ডো, যেখানে আপনি টেক্সট আকারে command টাইপ করেন। এর ভেতরের যে প্রোগ্রাম আপনার command পড়ে আর
চালায়, তাকে বলে **shell**:

* **Windows:** **PowerShell** (Start মেনু থেকে "Terminal" বা "PowerShell" খুলুন)।
* **Linux:** সাধারণত **bash** ("Terminal" খুলুন)।
* **macOS:** **zsh**, যা এই লেসনের সব কিছুতে প্রায় হুবহু bash-এর মতোই আচরণ করে ("Terminal" খুলুন)।

shell একটা **prompt** দেখিয়ে অপেক্ষা করে:

```text
PS C:\Users\rina>          <- PowerShell: the folder you are in, then >
rina@laptop:~/projects$    <- bash: user@computer:folder$   (~ means your home folder)
```

আপনি যা-ই করেন, তা ঘটে আপনার **current working directory**-র সাপেক্ষে - যে ফোল্ডারে আপনি "দাঁড়িয়ে আছেন"।

একটা ফাইল কোথায় আছে, তা বলে **path**:

* **absolute path** একেবারে ওপর থেকে শুরু হয়: `/home/rina/notes.txt` বা `C:\Users\rina\notes.txt`।
* **relative path** শুরু হয় আপনি যেখানে দাঁড়িয়ে আছেন সেখান থেকে: `notes.txt`, `docs/notes.txt`।
* `.` মানে "এই ফোল্ডার", `..` মানে "parent ফোল্ডার", `~` মানে "আমার home ফোল্ডার" (দুই shell-এই কাজ করে)।

## বাস্তব জীবনের উপমা

হাতে একটা ম্যাপ নিয়ে বিশাল একটা অফিস বিল্ডিংয়ে হাঁটছেন, ভাবুন। আপনার **current working directory** হলো যে ঘরে আপনি দাঁড়িয়ে।
**absolute path** হলো পূর্ণ ঠিকানা - "বিল্ডিং A, তলা 3, রুম 12" - যা যেকোনো জায়গা থেকে কাজ করে। **relative path** হলো দিকনির্দেশ -
"পাশের রুম", "এক তলা ওপরে" (`..`)। `cd` হলো হাঁটা, `ls` হলো ঘরের চারদিকে তাকানো, আর `mkdir` হলো নতুন দেয়াল তুলে একটা ঘর বানানো।

## ছবিতে ব্যাখ্যা

```text
/  (root)                          C:\
+-- home                           +-- Users
|   +-- rina   <-- ~ (home)        |   +-- rina   <-- ~ (home)
|       +-- projects                       +-- projects
|           +-- app                             +-- app
|           |   +-- main.py                     |   +-- main.py
|           +-- notes.txt                       +-- notes.txt
+-- etc
+-- var

standing in projects:   app/main.py      -> relative path
                        ../              -> rina (one level up)
                        /home/rina/projects/notes.txt -> absolute path
```

## কোড উদাহরণ

একই সেশন দুই shell-এ, পাশাপাশি। সারি ধরে ধরে পড়ুন:

| কাজ | Windows PowerShell | Linux / macOS bash |
|---|---|---|
| আমি কোথায়? | `Get-Location` (alias `pwd`) | `pwd` |
| ফাইলের তালিকা | `Get-ChildItem` (alias `ls`, `dir`) | `ls` / `ls -la` |
| hidden-ও দেখানো | `Get-ChildItem -Force` | `ls -a` |
| ফোল্ডার বদলানো | `Set-Location docs` (alias `cd`) | `cd docs` |
| এক ধাপ ওপরে যাওয়া | `cd ..` | `cd ..` |
| home-এ যাওয়া | `cd ~` | `cd` বা `cd ~` |
| ফোল্ডার বানানো | `New-Item -ItemType Directory app` (বা `mkdir app`) | `mkdir app` / `mkdir -p a/b/c` |
| খালি ফাইল বানানো | `New-Item notes.txt` | `touch notes.txt` |
| ফাইল দেখা | `Get-Content notes.txt` (alias `cat`) | `cat notes.txt` / `less notes.txt` |
| কপি | `Copy-Item a.txt b.txt` (alias `cp`) | `cp a.txt b.txt` |
| ফোল্ডার কপি | `Copy-Item src dst -Recurse` | `cp -r src dst` |
| সরানো / নাম বদলানো | `Move-Item a.txt docs\` (alias `mv`) | `mv a.txt docs/` |
| ফাইল মোছা | `Remove-Item a.txt` (alias `rm`) | `rm a.txt` |
| ফোল্ডার মোছা | `Remove-Item app -Recurse` | `rm -r app` |
| স্ক্রিন পরিষ্কার | `Clear-Host` (alias `cls`, `clear`) | `clear` |

PowerShell-এ প্রথম একটা সেশন:

```powershell norun
PS C:\Users\rina> mkdir practice
PS C:\Users\rina> cd practice
PS C:\Users\rina\practice> New-Item hello.txt
PS C:\Users\rina\practice> Set-Content hello.txt "my first file"
PS C:\Users\rina\practice> Get-Content hello.txt
my first file
PS C:\Users\rina\practice> Copy-Item hello.txt backup.txt
PS C:\Users\rina\practice> ls
PS C:\Users\rina\practice> cd ..
```

একই কাজ bash-এ:

```bash norun
rina@laptop:~$ mkdir practice
rina@laptop:~$ cd practice
rina@laptop:~/practice$ echo "my first file" > hello.txt
rina@laptop:~/practice$ cat hello.txt
my first file
rina@laptop:~/practice$ cp hello.txt backup.txt
rina@laptop:~/practice$ ls -l
rina@laptop:~/practice$ cd ..
```

প্রোগ্রামগুলোও একই file system দেখে। এই Python snippet "আমি কোথায় / এখানে কী আছে" অংশটা করে:

```python
from pathlib import Path

here = Path.cwd()                       # like pwd
print("I am in:", here.name or here)
print("Parent :", here.parent)          # like cd ..
count = sum(1 for _ in here.iterdir())  # like ls, but counting
print("Items here:", count)
```

## ধাপে ধাপে বিশ্লেষণ

1. `mkdir practice` বর্তমান ফোল্ডারের ভেতরে একটা নতুন ফোল্ডার বানায়। কাজ হলে কিছুই প্রিন্ট হয় না - টার্মিনালে
   **নীরবতা মানে সাধারণত সফল**।
2. `cd practice` আপনাকে তার ভেতরে নিয়ে যায়; লক্ষ করুন prompt বদলে নতুন ফোল্ডারটা দেখায়।
3. `New-Item hello.txt` (PowerShell) বা `>` redirect (bash) ফাইলটা তৈরি করে। `Set-Content` / `echo ... >` তাতে লেখা ঢোকায়।
   সাবধান: `>` ফাইলের আগের লেখা *বদলে ফেলে*; `>>` শেষে যোগ করে।
4. `Get-Content` / `cat` ফাইলটা প্রিন্ট করে। Linux-এ লম্বা ফাইলের জন্য `less` ব্যবহার করুন (বের হতে `q` চাপুন)।
5. `Copy-Item` / `cp` কপি করে; আসলটা থেকে যায়। `Move-Item` / `mv` সরায়, আর **নাম বদলানোর** উপায়ও এটাই: `mv old.txt new.txt`।
6. `ls -l` বিস্তারিত দেখায়: সাইজ, তারিখ আর (Linux/macOS-এ) permission, যা পরের লেসনে শিখবেন।
7. `cd ..` আবার parent ফোল্ডারে ফিরিয়ে আনে।

যে দুটি অভ্যাস আপনাকে দ্রুত করবে:

* **Tab completion।** `cd pra` টাইপ করে **Tab** চাপুন - shell `practice` পুরো করে দেবে। আবার চাপলে অন্য মিলগুলো ঘুরে দেখায়।
* **History।** আগের command আবার টাইপ না করে **Up arrow** চেপে ফিরিয়ে আনুন।

নামে স্পেস থাকলে quotes লাগে: `cd "My Documents"`। আরও ভালো হলো প্রজেক্ট ফোল্ডারের নামে স্পেস না রাখা - লিখুন `my-project`।

## আরেকটি উদাহরণ

আপনার downloads ফোল্ডার অগোছালো, আর আপনি মাউস ছাড়াই সেটাকে `images` আর `docs`-এ ভাগ করতে চান। আগে একটা অনুশীলন ফোল্ডার
বানিয়ে নেন, যাতে আসল কিছুর ক্ষতি না হয়।

```bash norun
mkdir -p tidy-demo/downloads tidy-demo/sorted/images tidy-demo/sorted/docs
cd tidy-demo/downloads
touch cat.jpg dog.jpg bill.pdf notes.pdf
ls                          # look before you move
mv *.jpg ../sorted/images/
mv *.pdf ../sorted/docs/
ls                          # now empty: prints nothing
cd ../sorted
ls images
ls docs
cp -r docs docs-backup      # copy the whole folder
ls
cd ../..
rm -r tidy-demo             # remove the practice folder
```

এখানে নতুন যা আছে:

* `mkdir -p` এক command-এ কয়েকটা nested ফোল্ডার বানায়, যে parent-গুলো এখনো নেই সেগুলোসহ।
* `*` হলো **wildcard**: `*.jpg` মানে `.jpg` দিয়ে শেষ হওয়া সব নাম, তাই একটা `mv` অনেক ফাইল সরায়।
* `../sorted/images/` একটা relative path, যা এক ধাপ ওপরে উঠে অন্য শাখায় নেমে যায়।
* wildcard দিয়ে `mv` বা `rm` করার আগে `ls` চালান, যাতে জানেন কোন কোন ফাইল মিলবে।
* প্রথম `ls` দেখায় `bill.pdf  cat.jpg  dog.jpg  notes.pdf`, দ্বিতীয়টা কিছুই দেখায় না, `ls images` দেখায়
  `cat.jpg  dog.jpg`, `ls docs` দেখায় `bill.pdf  notes.pdf`, আর শেষের `ls` দেখায় `docs  docs-backup  images`।

## সাধারণ ভুলগুলো

* **ভুল ফোল্ডারে command চালানো।** `rm` বা `git init`-এর আগে `pwd` দিয়ে দেখে নিন আপনি কোথায়।
* **চিরতরে মুছে ফেলা।** `rm` আর `Remove-Item` recycle bin-এ পাঠায় না। `-r` / `-Recurse` ব্যবহারের আগে দুবার যাচাই করুন, আর যে
  `rm -rf` command বোঝেন না তা কখনো কপি-পেস্ট করবেন না।
* **separator মিশিয়ে ফেলা।** PowerShell `\` আর `/` দুটোই নেয়, কিন্তু bash বোঝে শুধু `/`। স্ক্রিপ্ট আর ডকুমেন্টে `/` ব্যবহার করুন।
* **স্পেসওয়ালা নামে quotes ভুলে যাওয়া।** `cd My Documents` দুটো argument হিসেবে পড়া হয় আর ব্যর্থ হয়।
* **bash-এ cmd.exe-র command টাইপ করা।** `dir` আর `del` Windows-এর command; Linux-এ `ls` আর `rm` ব্যবহার করুন।
* **কিছু হয়নি ভাবা।** আউটপুট না আসা মানে ব্যর্থতা নয়; `ls` দিয়ে যাচাই করুন।

## নিজে চেষ্টা করুন

নতুন একটা অনুশীলন ফোল্ডারে কাজ করুন, আসল ফাইল আছে এমন ফোল্ডারে কখনো নয়।

1. এক command-এ `drill/a/b` বানান, `b`-তে ঢুকুন, তারপর এক command-এ `drill`-এ ফিরে আসুন।
   *প্রত্যাশিত:* প্রথমে `pwd`-র শেষে থাকে `drill/a/b`, পরে `drill`।
2. `drill`-এ `one.txt` আর `two.txt` বানান, তারপর wildcard দিয়ে দুটোই `a`-তে সরান।
   *প্রত্যাশিত:* `ls a` দেখায় `b`, `one.txt` আর `two.txt`।
3. `one.txt`-তে `hello` লেখার পর `drill/a/b`-র ভেতর থেকে relative path দিয়ে `drill/a`-র সেই ফাইলের লেখা দেখান।
   *প্রত্যাশিত:* `cat ../one.txt` প্রিন্ট করে `hello`।

কিছু বদলায় বা মোছে এমন প্রতিটি command-এর আগে আপনি কোথায় আছেন, তার পূর্ণ path মুখে বলে নিন।

## ছোট অ্যাসাইনমেন্ট

নিজের কম্পিউটারের টার্মিনালে, মাউস ব্যবহার না করে:

1. home ফোল্ডারের ভেতরে এই কাঠামোটা বানান: `bap-practice/notes/` আর `bap-practice/code/`।
2. `bap-practice/notes/today.txt` বানান, তাতে আজ যা শিখলেন সে নিয়ে একটা বাক্য রাখুন।
3. ফাইলটা `bap-practice/code/today-copy.txt`-এ কপি করুন, তারপর কপির নাম বদলে `summary.txt` করুন।
4. কাজ হয়েছে প্রমাণ করতে দুই ফোল্ডারের তালিকা দেখান, তারপর এক command-এ পুরো `bap-practice` ফোল্ডার মুছে দিন।
5. পারলে একবার PowerShell-এ আর একবার bash-এ করুন (WSL, Git Bash, Mac বা Linux মেশিন ব্যবহার করুন)।

## সারসংক্ষেপ

* টার্মিনাল একটা **shell** (PowerShell, bash, zsh) চালায়, যা current working directory-তে টেক্সট command এক্সিকিউট করে।
* absolute path শুরু হয় root থেকে; relative path আপনি যেখানে আছেন সেখান থেকে। `.` হলো এখানে, `..` ওপরে, `~` home।
* মূল চালগুলো: `pwd`, `ls`, `cd`, `mkdir`, `cat`, `cp`, `mv`, `rm` - PowerShell-এ পুরো নামের পাশাপাশি একই ছোট alias আছে।
* Tab completion আর Up arrow ব্যবহার করুন; ধ্বংসাত্মক command-এর আগে `pwd` দেখে নিন।
* এরপর: খোঁজা, pipe, permission আর environment variable।
