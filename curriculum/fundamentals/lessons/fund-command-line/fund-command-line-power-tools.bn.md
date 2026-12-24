---
id: fund-command-line-power-tools
title: "Command Line-এর শক্তিশালী টুল: Search, Pipe, Permission আর Environment Variable"
objectives:
  - PowerShell আর bash-এ ফাইলের ভেতরে খোঁজা আর নাম দিয়ে ফাইল খুঁজে বের করা।
  - pipe দিয়ে command জোড়া দেওয়া আর আউটপুট ফাইলে পাঠানো (redirect)।
  - -rwxr-xr-- ধরনের Linux/macOS permission স্ট্রিং পড়া আর chmod দিয়ে বদলানো।
  - environment variable পড়া ও সেট করা, আর PATH কী করে তা ব্যাখ্যা করা।
quiz:
  - question: "`cat app.log | grep ERROR`-এ | (pipe) চিহ্নটি কী করে?"
    options:
      - "দুটো command একই সময়ে আলাদা ফাইলে চালায়"
      - "প্রথম command-এর আউটপুটকে দ্বিতীয়টির ইনপুট হিসেবে পাঠায়"
      - "আউটপুটটা grep নামের একটা ফাইলে সেভ করে"
      - "লাইনের বাকি অংশকে comment বানিয়ে দেয়"
    explanation: pipe এক command-এর আউটপুটকে পরেরটির ইনপুটের সাথে জুড়ে দেয়, যেন দুই মেশিনের মাঝে পানির পাইপ।
  - question: একটি ফাইলের permission দেখাচ্ছে -rw-r--r--। কে এতে WRITE করতে পারে?
    options: ["সবাই", "শুধু owner", "owner আর group", "কেউ না"]
    explanation: "তিনটি দল হলো owner (rw-), group (r--) আর others (r--)। শুধু owner-এর w আছে।"
  - question: এই Python প্রোগ্রামটি `grep -c ERROR` (মিলে যাওয়া লাইন গোনা)-এর অনুকরণ করে। এটা কী প্রিন্ট করে?
    explanation: মিলানোটা case-sensitive, -i ছাড়া grep-এর মতো, তাই "error lowercase" গোনা হয় না।
  - question: আপনি একটা টুল ইনস্টল করলেন, কিন্তু shell বলছে "command not found"। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "টুলের ফোল্ডারটি PATH environment variable-এ নেই"
      - "কিবোর্ড লেআউট ভুল"
      - "file system ভরে গেছে"
      - "টুলটা মুছে দুবার রিবুট করতে হবে"
    explanation: shell শুধু PATH-এ লেখা ফোল্ডারগুলোতেই প্রোগ্রাম খোঁজে। ফোল্ডারটা যোগ করুন (বা ইনস্টলের পর টার্মিনাল নতুন করে খুলুন), কাজ হবে।
  - question: "কোন লাইনটি log.txt ওভাররাইট না করে তার শেষে লেখা যোগ করে?"
    options: ['echo "done" > log.txt', 'echo "done" >> log.txt', 'echo "done" | log.txt', 'echo "done" < log.txt']
    explanation: "> ফাইলের আগের লেখা বদলে ফেলে; >> শেষে যোগ করে। bash আর PowerShell দুটোতেই এটা কাজ করে।"
  - question: এই Python প্রোগ্রামটি `sort | uniq -c`-এর অনুকরণ করে। এটা কী প্রিন্ট করে?
    explanation: Counter বারবার আসা আইটেম গোনে, আর sorted নামগুলো বর্ণানুক্রমে সাজায়, তাই karim আগে আসে।
  - question: "`app.py`-কে একই কোড দিয়ে আপনার ল্যাপটপে একটা ডেটাবেস আর সার্ভারে আরেকটা ব্যবহার করতে হবে। সাধারণ সমাধান কী?"
    options:
      - "কোডের দুটো কপি রাখা"
      - "ডেটাবেসের ঠিকানা একটা environment variable থেকে পড়া"
      - "প্রতিবার পরিবর্তনের পর সার্ভারে হাতে ফাইল এডিট করা"
      - "দুটো পাসওয়ার্ডই Git repository-তে রাখা"
    explanation: কোড একই থাকে, আর প্রতিটি মেশিন environment variable দিয়ে নিজের সেটিং জোগান দেয়।
exercise:
  prompt: >
    এই প্রোগ্রামটি `cat app.log | grep ERROR | sort | uniq` pipeline-এর অনুকরণ করে - প্রতিটি আলাদা ERROR লাইন একবার করে,
    বর্ণানুক্রমে প্রিন্ট করার কথা। এখন এটি সব লাইন প্রিন্ট করছে। ঠিক করুন, যাতে আউটপুট হয় হুবহু দুটি আলাদা error লাইন, সাজানো অবস্থায়।
  hint: শুধু ERROR দিয়ে শুরু হওয়া লাইন রাখুন (grep ধাপ), সেগুলোকে set বানান (uniq), তারপর sort করুন।
---

## কেন এটা গুরুত্বপূর্ণ

আগের লেসনে আপনি file system-এ ঘোরাফেরা শিখেছেন। আসল কাজে প্রশ্নগুলো আরও কঠিন: *এই 400টা log ফাইলের কোনগুলোতে "timeout" আছে?
আজ কতজন ইউজার সাইন আপ করল? সার্ভার আমার স্ক্রিপ্ট চালাতে পারছে না কেন? `python` এক উইন্ডোতে কাজ করে, আরেকটায় করে না কেন?*

উত্তরগুলো আসে চারটি ধারণা থেকে, যা প্রত্যেক ডেভেলপার প্রতিদিন ব্যবহার করেন: **searching**, **pipe ও redirection**,
**permission** আর **environment variable**। প্রথমবার Java, Python বা Node ইনস্টল করতে গিয়ে যেসব বিভ্রান্তিকর এররে পড়বেন,
সেগুলোর ব্যাখ্যাও এখানেই।

## সহজ ব্যাখ্যা

**Searching** দুই রকম: ফাইলের *ভেতরে* লেখা খোঁজা, আর *নাম দিয়ে* ফাইল খোঁজা।

**Pipe (`|`)** ছোট ছোট command-কে একটা শিকলে জোড়ে। প্রতিটি command একটা ছোট কাজ করে; pipe একটির আউটপুট পরেরটির ইনপুটে
পাঠায়। **Redirection** আউটপুট ফাইলে পাঠায়: `>` ওভাররাইট করে, `>>` শেষে যোগ করে।

**Permission** ঠিক করে কে একটা ফাইল **r**ead (পড়া), **w**rite (লেখা) বা e**x**ecute (চালানো) করতে পারবে। Linux আর macOS
এগুলো 10 ক্যারেক্টারের একটা স্ট্রিং দিয়ে দেখায়; Windows ব্যবহার করে access-control list, যা সাধারণত ফাইলের *Properties*
উইন্ডো বা `icacls` দিয়ে ম্যানেজ করা হয়।

**Environment variable** হলো নাম দেওয়া কিছু সেটিং, যা প্রতিটি process সেটা চালু করা shell থেকে উত্তরাধিকার সূত্রে পায়, যেমন
`PATH` (প্রোগ্রাম কোথায় খুঁজতে হবে), `HOME` / `USERPROFILE` (আপনার home ফোল্ডার) বা `JAVA_HOME`। প্রোগ্রাম এগুলো পড়ে
configuration পায় - ডেটাবেস পাসওয়ার্ডের মতো secret-ও, যা কখনো কোডে লেখা উচিত নয়।

## বাস্তব জীবনের উপমা

pipe হলো **কারখানার কনভেয়র বেল্ট**। প্রথম কর্মী বাক্স খোলেন (`cat`), দ্বিতীয়জন লাল নয় এমন সব ফেলে দেন (`grep red`),
তৃতীয়জন সাইজ অনুযায়ী সাজান (`sort`), আর শেষজন গোনেন (`wc -l`)। কারও জানার দরকার নেই অন্যরা আছেন কিনা - বেল্ট থেকে নেন,
আবার বেল্টে রাখেন।

Environment variable হলো ভাগাভাগি করে থাকা একটা বাসার **ফ্রিজের গায়ে লাগানো চিরকুট**: "Wi-Fi পাসওয়ার্ড হলো...",
"মঙ্গলবার ময়লা বাইরে রাখতে হবে"। যারা সেখানে থাকে (সেই shell থেকে চালু হওয়া প্রতিটি process) তারা পড়তে পারে, আর যে সন্তান
বাসা ছেড়ে যায় সে চিরকুটগুলোর একটা ফটোকপি সাথে নিয়ে যায়।

## ছবিতে ব্যাখ্যা

```text
 cat app.log  --->  grep ERROR  --->  sort  --->  uniq -c  --->  screen
 (all lines)       (only ERROR)     (in order)   (count repeats)

 Permission string on Linux/macOS:

   -  rwx  r-x  r--
   |   |    |    |
   |   |    |    +-- others : read only
   |   |    +------- group  : read + execute
   |   +------------ owner  : read + write + execute
   +---------------- type   : - file, d directory, l link

   as numbers: r=4 w=2 x=1  ->  rwx=7  r-x=5  r--=4  ->  chmod 754
```

## কোড উদাহরণ

### Searching

| কাজ | Windows PowerShell | Linux / macOS bash |
|---|---|---|
| একটা ফাইলের ভেতরে লেখা খোঁজা | `Select-String "ERROR" app.log` | `grep "ERROR" app.log` |
| বড়-ছোট হাতের অক্ষর উপেক্ষা | `Select-String "error" app.log` (ডিফল্টভাবেই case-insensitive) | `grep -i "error" app.log` |
| ফোল্ডারের সব ফাইলে খোঁজা | `Get-ChildItem -Recurse *.py \| Select-String "TODO"` | `grep -rn "TODO" --include="*.py" .` |
| নাম দিয়ে ফাইল খোঁজা | `Get-ChildItem -Recurse -Filter "*.log"` | `find . -name "*.log"` |
| লাইন গোনা | `(Get-Content app.log).Count` | `wc -l app.log` |
| প্রথম / শেষ লাইন | `Get-Content app.log -TotalCount 5` / `-Tail 5` | `head -n 5 app.log` / `tail -n 5 app.log` |
| বাড়তে থাকা log অনুসরণ | `Get-Content app.log -Wait -Tail 10` | `tail -f app.log` |

### Pipe আর redirection

```bash norun
# How many distinct IP addresses visited the site? (first column of the access log)
cut -d' ' -f1 access.log | sort | uniq | wc -l

# The 3 most common errors, saved into a report file
grep ERROR app.log | sort | uniq -c | sort -rn | head -n 3 > top-errors.txt
```

```powershell norun
# PowerShell pipes pass objects, not plain text, so you can ask for properties
Get-ChildItem -Recurse -Filter *.log | Sort-Object Length -Descending | Select-Object -First 3 Name, Length

# Save matching lines, then append a footer line
Select-String "ERROR" app.log | Out-File errors.txt
"--- end of report ---" >> errors.txt
```

### Permission

```bash norun
ls -l deploy.sh            # -rw-r--r--  1 rina staff  120 deploy.sh
./deploy.sh                # bash: ./deploy.sh: Permission denied
chmod +x deploy.sh         # add the execute bit
chmod 750 deploy.sh        # owner rwx, group r-x, others nothing
sudo chown www-data app/   # change the owner (needs admin rights)
```

Windows-এ ফাইল চলে তার extension দেখে (`.exe`, `.ps1`)। PowerShell *execution policy* দিয়ে স্ক্রিপ্ট আটকাতে পারে;
`Get-ExecutionPolicy` সেটা দেখায়, আর `icacls file.txt` access list দেখায়।

### Environment variable

| কাজ | Windows PowerShell | Linux / macOS bash |
|---|---|---|
| একটা পড়া | `$env:PATH` | `echo $PATH` |
| সবগুলোর তালিকা | `Get-ChildItem Env:` | `env` বা `printenv` |
| এই সেশনের জন্য সেট | `$env:APP_MODE = "dev"` | `export APP_MODE=dev` |
| স্থায়ীভাবে সেট | System settings, বা `[Environment]::SetEnvironmentVariable(...)` | `~/.bashrc` / `~/.zshrc`-এ `export ...` যোগ করুন |
| PATH-এ প্রোগ্রাম খোঁজা | `Get-Command python` | `which python` |

আপনার Python প্রোগ্রাম এগুলো পড়ে এভাবে:

```python
import os

mode = os.environ.get("APP_MODE", "production")   # default when not set
print("Running in", mode, "mode")

path_entries = os.environ.get("PATH", "").split(os.pathsep)
print("PATH lists", len(path_entries), "folders; the first is", path_entries[0])
```

## ধাপে ধাপে বিশ্লেষণ

1. `cut -d' ' -f1 access.log` প্রতিটি লাইনের স্পেস দিয়ে আলাদা করা প্রথম কলামটুকু (IP অ্যাড্রেস) রাখে।
2. `sort` একই রকম লাইনগুলো পাশাপাশি আনে - `uniq` শুধু *পাশাপাশি থাকা* ডুপ্লিকেট সরায়, তাই আগে sort করা জরুরি।
3. `uniq -c` পুনরাবৃত্তি এক করে সামনে সংখ্যা বসায়; `sort -rn` সেই সংখ্যাগুলো বড় থেকে ছোট সাজায়; `head -n 3` প্রথম তিনটা রাখে;
   `> top-errors.txt` ফলটা স্ক্রিনের বদলে ফাইলে লেখে।
4. PowerShell-এ pipe দিয়ে যায় **object**: `Sort-Object Length` টেক্সট কাটাকাটি না করেই ফাইলগুলোকে তাদের আসল সাইজ property দিয়ে
   সাজাতে পারে।
5. `./deploy.sh`-এ `Permission denied` মানে ফাইলটায় **x** bit নেই। `chmod +x` সেটা যোগ করে; `chmod 750` 4-2-1 সংখ্যা দিয়ে
   তিন দলেরটা একবারে সেট করে।
6. `os.environ.get("APP_MODE", "production")` একটা নিরাপদ default-সহ variable পড়ে। আগে `export APP_MODE=dev`
   (বা `$env:APP_MODE = "dev"`) চালান, আর **কোড না বদলেই** প্রোগ্রামের আচরণ বদলে যাবে। এভাবেই একই অ্যাপ আপনার ল্যাপটপে আর
   সার্ভারে আলাদাভাবে চলে।
7. `PATH` হলো ফোল্ডারের একটা লিস্ট, Linux/macOS-এ `:` আর Windows-এ `;` দিয়ে আলাদা করা (`os.pathsep`)। আপনি `python` টাইপ
   করলে shell ক্রমানুসারে প্রতিটি ফোল্ডার দেখে, আর প্রথম যেটা মেলে সেটা চালায়।

## আরেকটি উদাহরণ

একটা ওয়েব সার্ভারের access log-এ প্রতি রিকোয়েস্টের জন্য এক লাইন: IP অ্যাড্রেস, path আর স্ট্যাটাস কোড। ইউজাররা এররের অভিযোগ করছেন,
আর আপনাকে বের করতে হবে কোন পেজগুলো ফেইল করছে আর কে সবচেয়ে বেশি রিকোয়েস্ট পাঠাচ্ছে।

```bash norun
# Create a small practice log
printf '%s\n' \
  '10.0.0.1 /home 200' \
  '10.0.0.2 /login 500' \
  '10.0.0.1 /cart 200' \
  '10.0.0.3 /login 500' \
  '10.0.0.1 /login 200' \
  '10.0.0.2 /pay 500' > access.log

echo "Failed requests:"
grep -c ' 500$' access.log

echo "Failing pages:"
grep ' 500$' access.log | awk '{print $2}' | sort | uniq -c | sort -rn

echo "Busiest address:"
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -n 1
```

এখানে নতুন যা আছে:

* `printf '%s\n' ... > access.log` প্রতিটি argument-কে এক লাইনে লেখে - টেস্ট ডেটা বানানোর দ্রুত উপায়। লাইনের শেষের `\`
  command-টাকে পরের লাইনে টেনে নেয়।
* `' 500$'` একটা pattern: `$` মানে "লাইনের শেষ", তাই শুধু status কলামটাই মিলতে পারে।
* `awk '{print $2}'` প্রতিটি লাইনের দ্বিতীয় কলাম প্রিন্ট করে।
* একই `sort | uniq -c | sort -rn` শিকল দুটো আলাদা প্রশ্নের উত্তর দেয়।
* আউটপুটে দেখায় `3`টা ফেইল করা রিকোয়েস্ট, তারপর `2 /login` আর `1 /pay`, আর সবচেয়ে ব্যস্ত অ্যাড্রেস `3 10.0.0.1`
  (`uniq -c` প্রতিটি সংখ্যার আগে কিছু স্পেস দেয়)।

## সাধারণ ভুলগুলো

* **কিছু ইনস্টল করার পর "command not found"।** *নতুন* টার্মিনাল খুলুন (shell চালু হওয়ার সময় environment variable কপি হয়) আর
  দেখুন ইনস্টল ফোল্ডারটা `PATH`-এ আছে কিনা।
* **permission এরর "ঠিক করতে" `chmod 777`।** এটা সবাইকে পূর্ণ নিয়ন্ত্রণ দেয়। ন্যূনতমটুকু দিন: সাধারণত ফাইলে `644`, স্ক্রিপ্ট
  আর ফোল্ডারে `755`।
* **ভুল করে `>` দিয়ে ওভাররাইট।** `sort data.txt > data.txt` - `sort` পড়ার আগেই ফাইলটা খালি হয়ে যায়। নতুন ফাইলে লিখুন।
* **কোডে secret রাখা।** পাসওয়ার্ড আর API key থাকবে environment variable-এ (বা secret manager-এ), Git repository-তে কখনো নয়।
* **`export` চিরকাল থাকবে ভাবা।** এটা শুধু বর্তমান shell আর তার child-দের ওপর কাজ করে। shell profile-এ যোগ না করলে উইন্ডো
  বন্ধ করলেই চলে যায়।
* **search pattern-এ quotes ভুলে যাওয়া।** `grep error log*.txt` ঠিক আছে, কিন্তু `grep two words file` আসলে `words` আর `file`
  নামের ফাইলে `two` খোঁজে। একাধিক শব্দের pattern quotes-এ রাখুন।

## নিজে চেষ্টা করুন

উদাহরণের অনুশীলন log-টা বানান, আর প্রতিটি প্রশ্নের উত্তর এক লাইনের command দিয়ে দিন।

1. শুধু সফল রিকোয়েস্টগুলো (status `200`) প্রিন্ট করুন।
   *প্রত্যাশিত:* তিনটি লাইন, সবগুলো `10.0.0.1` থেকে।
2. আলাদা IP অ্যাড্রেস কয়টি, গুনুন।
   *প্রত্যাশিত:* `3`।
3. `/login` আছে এমন লাইনগুলো `login.log`-এ সেভ করুন, তারপর সেই ফাইলের লাইন গুনুন।
   *প্রত্যাশিত:* `3`।

লম্বা pipeline এক ধাপ এক ধাপ করে বানান, আর প্রতি ধাপের পর আউটপুট দেখুন।

## ছোট অ্যাসাইনমেন্ট

1. দশ লাইনের ভুয়া log মেসেজ দিয়ে একটা ফাইল বানান (কিছু `INFO`, কিছু `ERROR`, কিছু বারবার)।
2. bash-এ একটা **আর** PowerShell-এ একটা pipeline দিয়ে প্রতিটি আলাদা `ERROR` মেসেজ কতবার এসেছে, সেটাসহ প্রিন্ট করুন।
3. ফলটা `report.txt`-তে সেভ করুন, তারপর `>>` দিয়ে `checked by <your name>` লাইনটা যোগ করুন।
4. Linux/macOS-এ (বা WSL-এ) দুই লাইনের একটা স্ক্রিপ্ট `hello.sh` লিখুন, `./hello.sh` দিয়ে চালানোর চেষ্টা করুন, এররটা পড়ুন,
   তারপর `chmod` দিয়ে ঠিক করুন।
5. shell-এ `GREETING` নামে একটা environment variable সেট করুন, আর একটা Python প্রোগ্রাম লিখুন যেটা তা প্রিন্ট করে; না থাকলে
   একটা default মান দেখায়।

## সারসংক্ষেপ

* লেখা খুঁজতে `grep` / `Select-String`; ফাইল খুঁজতে `find` / `Get-ChildItem -Recurse -Filter`।
* `|` ছোট command জোড়ে; `>` ফাইল ওভাররাইট করে, `>>` শেষে যোগ করে। bash pipe দিয়ে টেক্সট পাঠায়, PowerShell পাঠায় object।
* Linux/macOS-এর permission হলো owner, group আর others-এর জন্য `rwx` (4-2-1); বদলান `chmod` দিয়ে, মালিক বদলান `chown` দিয়ে।
  যতটুকু দরকার ততটুকুই দিন।
* Environment variable process-গুলোকে কনফিগার করে; shell কোন প্রোগ্রাম খুঁজে পাবে তা ঠিক করে `PATH`।
* এরপর পরিচয় হবে editor আর IDE-র সাথে, যেখানে আপনার কোডিংয়ের বেশিরভাগ সময় কাটবে।
