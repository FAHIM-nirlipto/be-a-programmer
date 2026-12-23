---
title: পাইথন ইনস্টল করা এবং আপনার কোড রান করা
objectives:
  - Windows, macOS বা Linux-এ Python 3.12+ ইনস্টল করা এবং ইনস্টলেশন ঠিক হয়েছে কি না যাচাই করা।
  - PATH কী তা ব্যাখ্যা করা এবং "python is not recognized" error ঠিক করা।
  - দ্রুত পরীক্ষা-নিরীক্ষার জন্য interactive REPL ব্যবহার করা এবং terminal থেকে একটি .py স্ক্রিপ্ট রান করা।
  - Python extension সহ VS Code সেটআপ করা এবং সঠিক interpreter বেছে নেওয়া।
quiz:
  - question: আপনি Windows-এর একটি নতুন terminal-এ `python --version` টাইপ করলেন এবং পেলেন "'python' is not recognized as an internal or external command"। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "আপনার কোডে একটি syntax error আছে"
      - "python.exe যে ফোল্ডারে আছে সেটি PATH environment variable-এ নেই"
      - "Python 3 Windows-এ চলে না"
      - "প্রতিবার পাইথন রান করার আগে কম্পিউটার restart করতে হয়"
    explanation: shell প্রোগ্রাম খোঁজে শুধু PATH-এ লেখা ফোল্ডারগুলোতে। "Add python.exe to PATH" টিক দিয়ে installer আবার চালান, অথবা py launcher ব্যবহার করুন।
  - question: "`>>>` prompt-এর মানে কী?"
    options:
      - "আপনি Python REPL-এর ভেতরে আছেন এবং একবারে একটি করে স্টেটমেন্ট টাইপ করতে পারেন"
      - "স্ক্রিপ্টটি একটি error দিয়ে শেষ হয়েছে"
      - "আপনি Windows command prompt-এ আছেন"
      - "পাইথন একটি ফাইলের নামের জন্য অপেক্ষা করছে"
    explanation: ">>> হলো interactive interpreter (REPL)। বের হতে exit() টাইপ করুন অথবা Ctrl+Z চেপে Enter দিন (Windows) / Ctrl+D চাপুন (macOS/Linux)।"
  - question: REPL-এ আপনি `2 ** 10` টাইপ করে Enter চাপলেন। কী দেখাবে?
    explanation: "REPL-এ কোনো expression এর মান নিজে থেকেই দেখানো হয়; ** হলো power (ঘাত) অপারেটর।"
  - question: macOS এবং বেশিরভাগ Linux distribution-এ কোন কমান্ডটি নির্ভরযোগ্যভাবে Python 3 চালু করে?
    options: ["python2", "python3", "py -2", "pip"]
    explanation: অনেক Unix সিস্টেমে `python` থাকেই না অথবা অন্য কিছুর দিকে নির্দেশ করে; `python3` হলো নিরাপদ পছন্দ। Windows-এ `py` (launcher) অথবা `python` ব্যবহার হয়।
  - question: ভার্সন নম্বর তুলনা করা হয় সংখ্যার tuple হিসেবে, টেক্সট হিসেবে নয়। এটি কী প্রিন্ট করে?
    explanation: tuple তুলনা হয় সংখ্যা ধরে ধরে, তাই 12 >= 9 থেকে আসে True। টেক্সট তুলনা হয় অক্ষর ধরে ধরে, আর "1" আসে "9" এর আগে, তাই স্ট্রিং তুলনা ভুল করে বলে 3.12 পুরোনো। এ কারণেই স্ক্রিপ্টে ভার্সনের টেক্সট নয়, sys.version_info ব্যবহার করা হয়।
  - question: "`python --version` কাজ করে, কিন্তু `python report.py` উত্তর দেয় \"can't open file ... [Errno 2] No such file or directory\"। সবচেয়ে সম্ভাব্য কারণ কী?"
    options:
      - "python.exe যে ফোল্ডারে আছে সেটি PATH-এ নেই"
      - "terminal-এর বর্তমান ফোল্ডারটি সেই ফোল্ডার নয় যেখানে report.py সেভ করা আছে"
      - "report.py-তে একটি syntax error আছে"
      - "স্ক্রিপ্ট শুধু VS Code থেকেই চালু করা যায়"
    explanation: পাইথন নিজে ঠিকই পাওয়া গেছে (অর্থাৎ PATH ঠিক আছে) - পাওয়া যায়নি স্ক্রিপ্টটি। ফোল্ডার ছাড়া শুধু ফাইলের নাম দিলে সেটি খোঁজা হয় terminal-এর বর্তমান ফোল্ডারে, তাই cd দিয়ে সঠিক ফোল্ডারে যান অথবা পুরো path দিন।
exercise:
  prompt: >
    নতুন মেশিনে প্রত্যেক ডেভেলপারের প্রথম স্ক্রিপ্টটি environment যাচাই করে। প্রোগ্রামটি এমনভাবে সম্পূর্ণ করুন যাতে এটি
    `Python 3 ready: True` প্রিন্ট করে - চলমান ভার্সনকে `(3, 12)` এর সাথে তুলনা করতে `sys.version_info` ব্যবহার করুন।
  hint: "interpreter 3.12 বা তার নতুন হলে sys.version_info >= (3, 12) হয় True। \"unknown\" এর বদলে ওই expression-টি প্রিন্ট করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

সত্যিকারের প্রোগ্রাম লেখার আগে আপনার নিজের কম্পিউটারে পাইথন থাকা চাই, আর সেটি চালানোর একটি স্বচ্ছন্দ উপায়ও চাই। প্রথম
সপ্তাহে নতুনদের বেশিরভাগ হতাশার সাথে কোডের কোনো সম্পর্কই থাকে না - সমস্যা হয় "command not found", ভুল পাইথন ভার্সন,
অথবা এমন একটি editor যা terminal-এর চেয়ে ভিন্ন একটি interpreter চালায়। দশ মিনিট যত্ন নিয়ে সেটআপ করলে ঘণ্টার পর ঘণ্টার
বিভ্রান্তি থেকে বাঁচা যায়, আর এই একই দক্ষতাগুলো (PATH, terminal, interpreter) আপনার প্রতিটি চাকরিতেই বারবার ফিরে আসবে।

## সহজ ব্যাখ্যা

তিনটি জিনিস একসাথে কাজ করে:

1. **Interpreter** - `python` নামের প্রোগ্রামটি, যা আপনার কোড চালায়। এই ট্র্যাকে **Python 3.12 বা তার নতুন ভার্সন**
   ব্যবহার করা হয়।
2. **Terminal** (shell বা command line নামেও পরিচিত) - একটি টেক্সট উইন্ডো যেখানে আপনি `python hello.py` এর মতো কমান্ড
   টাইপ করেন। Windows-এ এটি PowerShell বা Windows Terminal, macOS-এ Terminal, আর Linux-এ আপনার distribution এর
   terminal।
3. **Editor** - যেখানে আপনি কোড লেখেন। আমরা অফিসিয়াল **Python** extension সহ **VS Code** ব্যবহারের পরামর্শ দিই।

**PATH** একটি environment variable: ফোল্ডারের একটি তালিকা, কোনো কমান্ড টাইপ করলে terminal যেগুলোতে খোঁজ করে।
`python` যে ফোল্ডারে আছে সেটি PATH-এ না থাকলে, পাইথন ইনস্টল থাকা সত্ত্বেও terminal বলে সে কমান্ডটি খুঁজে পাচ্ছে না।

### ইনস্টল করা

* **Windows:** python.org থেকে installer ডাউনলোড করুন, এবং *Install Now* ক্লিক করার আগে প্রথম স্ক্রিনেই
  **"Add python.exe to PATH" টিক দিন**। installer-টি `py` launcher-ও ইনস্টল করে, তাই PATH ভুল থাকলেও `py` কাজ করে।
  Microsoft Store এর ভার্সন এবং `winget install Python.Python.3.12`-ও ভালো বিকল্প।
* **macOS:** python.org এর installer অথবা Homebrew (`brew install python@3.12`) ব্যবহার করুন। কমান্ড হিসেবে `python3`
  ব্যবহার করুন; সিস্টেমের পুরোনো পাইথন, যেখানে আছে, আপনার প্রজেক্টের জন্য নয়।
* **Linux:** বেশিরভাগ distribution-এ Python 3 আগে থেকেই থাকে। `python3 --version` দিয়ে দেখে নিন। Debian/Ubuntu-তে না
  থাকলে `sudo apt install python3 python3-venv python3-pip` দিয়ে ইনস্টল করুন। সিস্টেমের পাইথন কখনো uninstall করবেন
  না - আপনার অপারেটিং সিস্টেমের নিজস্ব টুলগুলো এর উপর নির্ভর করে।

যাচাই করুন:

```bash
python --version      # Windows (or: py --version)
python3 --version     # macOS / Linux
```

## বাস্তব জীবনের উপমা

interpreter-কে ভাবুন একজন বাদক হিসেবে, আপনার স্ক্রিপ্টকে স্বরলিপি হিসেবে, আর terminal-কে মঞ্চ ব্যবস্থাপক হিসেবে, যিনি
বাদকদের নাম ধরে ডাকেন। PATH হলো মঞ্চ ব্যবস্থাপকের যোগাযোগের তালিকা। বাদক ভবনের ভেতরেই আছেন কিন্তু তালিকায় তাঁর নাম
নেই - তখন মঞ্চ ব্যবস্থাপক বলেন "python নামে এখানে কেউ কাজ করে না" - terminal-এর error-টির মানে ঠিক এটাই। তালিকাটি ঠিক
করে দিন, দেখবেন সেই একই কমান্ড হঠাৎ কাজ করতে শুরু করেছে।

## ছবিতে ব্যাখ্যা

```text
 you type:  python hello.py
               |
               v
 terminal looks through PATH folders, in order:
   C:\Windows\System32\              -> no python.exe
   C:\Users\you\AppData\Local\Programs\Python\Python312\  -> python.exe found!
               |
               v
 python.exe reads hello.py (from the CURRENT folder) and runs it
```

## কোড উদাহরণ

কোড রান করার দুটি উপায় আছে। **REPL** (Read-Eval-Print Loop) দ্রুত পরীক্ষা-নিরীক্ষার জন্য - কোনো ফাইলের নাম ছাড়া শুধু
`python` (অথবা `python3`) টাইপ করে এটি চালু করুন:

```text
>>> 3 * 7
21
>>> name = "Rina"
>>> name.upper()
'RINA'
>>> exit()
```

এর চেয়ে লম্বা যেকোনো কিছুর জন্য কোডটি একটি ফাইলে সেভ করুন এবং **স্ক্রিপ্ট** হিসেবে রান করুন। `check_env.py` তৈরি করুন:

```python
import sys
import platform

print("Python version:", platform.python_version())
print("Running on:", platform.system())
print("Interpreter path:", sys.executable != "")
print("New enough for this track:", sys.version_info >= (3, 12))
```

তারপর একটি terminal-এ, একই ফোল্ডারে থেকে:

```bash
cd path/to/your/folder
python check_env.py
```

## ধাপে ধাপে বিশ্লেষণ

1. `import sys` এবং `import platform` পাইথনের **standard library** থেকে দুটি module লোড করে - এমন কোড যা প্রতিটি
   পাইথন ইনস্টলেশনের সাথেই আসে। import সম্পর্কে আপনি Modules লেসনে শিখবেন।
2. `platform.python_version()` ভার্সনটি টেক্সট হিসেবে ফেরত দেয়, যেমন `3.12.7`।
3. `platform.system()` ফেরত দেয় `Windows`, `Darwin` (macOS) অথবা `Linux`।
4. `sys.executable` হলো সেই interpreter এর পুরো path, যেটি আপনার স্ক্রিপ্ট চালাচ্ছে। VS Code আর আপনার terminal কে কোন
   পাইথন ব্যবহার করছে তা নিয়ে গরমিল দেখা দিলে, এই মানটি প্রিন্ট করলেই বিষয়টির সাথে সাথে মীমাংসা হয়ে যায়।
5. `sys.version_info >= (3, 12)` ভার্সনকে সংখ্যার tuple হিসেবে তুলনা করে এবং `True` অথবা `False` প্রিন্ট করে।
6. `cd` terminal-কে আপনার প্রজেক্ট ফোল্ডারে নিয়ে যায়। এরপর `python check_env.py` ফাইলটি খোঁজে **বর্তমান ফোল্ডারের
   সাপেক্ষে** - সবচেয়ে বেশি দেখা "No such file or directory" error এর কারণ আসলে শুধুই ভুল ফোল্ডারে থাকা।

### VS Code সেটআপ

1. VS Code ইনস্টল করুন, তারপর Extensions view খুলে **Python** (publisher: Microsoft) ইনস্টল করুন। এর সাথে আসে
   autocompletion এর জন্য Pylance এবং debugger।
2. *File > Open Folder* ব্যবহার করে আপনার প্রজেক্ট ফোল্ডারটি খুলুন, শুধু একটি ফাইল নয়।
3. `Ctrl+Shift+P` (macOS-এ `Cmd+Shift+P`) চাপুন, **Python: Select Interpreter** চালান এবং 3.12 বা তার নতুন ভার্সন বেছে
   নিন।
4. একটি `.py` ফাইল খুলে play বাটন চাপুন, অথবা built-in terminal (`` Ctrl+` ``) খুলে নিজেই `python file.py` চালান -
   বাটনটি যখন গোলমাল করে, তখন হাতে চালানোর উপায়টি জানা থাকা কাজে লাগে।

## আরেকটি উদাহরণ

`check_env.py` উত্তর দিয়েছিল "আমার কাছে কোন পাইথন আছে?" প্রশ্নের। সেটআপের দ্বিতীয় চিরচেনা সমস্যাটি হলো "পাইথন কাজ করছে,
কিন্তু আমার ফাইল খুঁজে পাচ্ছে না" - অথবা মনে হয় terminal আর VS Code যেন আলাদা দুই জগতে বাস করে। `where_am_i.py` নামের
এই ছোট ডায়াগনস্টিক স্ক্রিপ্টটি এমন তিনটি তথ্য প্রিন্ট করে যা দিয়ে এ ধরনের প্রায় সব সমস্যার সমাধান হয়ে যায়: কোন interpreter
চলছে, terminal কোন ফোল্ডারে দাঁড়িয়ে আছে, আর PATH-এ কী কী আছে।

```python
import os
import sys

# 1) Which interpreter is really running this file?
print("Interpreter:", sys.executable)
print("Version OK:", sys.version_info >= (3, 12))

# 2) In which folder is the terminal "standing" right now?
print("Current folder:", os.getcwd())

# 3) Is the file I want to run in this folder?
print("hello.py found here:", os.path.exists("hello.py"))

# 4) How many folders does the terminal search for commands?
folders = os.environ["PATH"].split(os.pathsep)
print("Folders on PATH:", len(folders))
print("First one:", folders[0])
```

একটি Windows মেশিনে আউটপুট দেখতে এরকম হয় (আপনার path আর সংখ্যাগুলো আলাদা হবে - আসল কথাটা সেটাই):

```text
Interpreter: C:\Python312\python.exe
Version OK: True
Current folder: C:\Users\you\python-practice
hello.py found here: False
Folders on PATH: 25
First one: C:\Python312\Scripts\
```

এখানে নতুন যা আছে:

* `os` হলো standard library এর আরেকটি module। `os.getcwd()` ফেরত দেয় **current working directory** - আপনি যখন পাইথন
  চালু করেছিলেন তখন terminal যে ফোল্ডারে ছিল। যে ফাইলের নামের সামনে কোনো ফোল্ডার লেখা নেই, তার প্রতিটিকেই সেখানে খোঁজা
  হয়।
* `os.path.exists("hello.py")` ক্র্যাশ না করেই `True` অথবা `False` উত্তর দেয়। `False` আর সাথে `Current folder` লাইনটি
  দেখলেই সাথে সাথে বোঝা যায় যে আপনাকে `cd` দিয়ে অন্য কোথাও যেতে হবে (অথবা ফাইলটির নাম অন্য কিছু, যেমন
  `hello.py.txt`)।
* `os.environ["PATH"]` হলো PATH variable-টি, একটি লম্বা টেক্সট হিসেবে। `os.pathsep` হলো সেই অক্ষর যা এর ভেতরের
  ফোল্ডারগুলোকে আলাদা করে - Windows-এ `;`, macOS ও Linux-এ `:` - তাই `.split(os.pathsep)` টেক্সটটিকে ফোল্ডারের একটি
  লিস্টে পরিণত করে, আর `len(...)` সেগুলো গুনে দেয়।
* `folders[0]` হলো **প্রথম** ফোল্ডার, যেখানে terminal সবার আগে খোঁজে। দুটি পাইথন ভার্সন ইনস্টল থাকলে, যার ফোল্ডার PATH-এ
  আগে আসে সেটিই জেতে।
* সঠিকভাবে সেটআপ করা প্রতিটি মেশিনে মাত্র দুটি লাইন একই থাকে: `Version OK: True`, এবং বর্তমান ফোল্ডারে ওই ফাইলটি তৈরি
  না করা পর্যন্ত `hello.py found here: False`।

## সাধারণ ভুলগুলো

* **Windows-এ "Add python.exe to PATH" টিক না দেওয়া।** installer আবার চালান, *Modify* বেছে নিন, অপশনটি চালু করুন,
  অথবা সোজা `py file.py` ব্যবহার করুন।
* **Microsoft Store এর stub।** একদম নতুন Windows-এ `python` টাইপ করলে তার বদলে Store খুলে যেতে পারে। পাইথন ইনস্টল করুন,
  অথবা Windows settings থেকে python এর "App execution aliases" বন্ধ করে দিন।
* **terminal-এ পাইথন কোড টাইপ করা।** PowerShell-এ `print("hi")` টাইপ করলে সেটি একটি PowerShell error। আগে REPL চালু
  করুন (`python`), অথবা কোডটি একটি ফাইলে রাখুন।
* **REPL-এ terminal এর কমান্ড টাইপ করা।** `>>> python hello.py` একটি `SyntaxError` দেয়। আগে `exit()` দিয়ে REPL থেকে
  বের হোন।
* **`hello.py.txt` নামে সেভ করা।** Windows ফাইলের extension লুকিয়ে রাখতে পারে। Explorer-এ *File name extensions* চালু
  করুন।
* **কোনো module এর নামে নিজের ফাইলের নাম রাখা**, যেমন `random.py` বা `json.py`। তখন আপনার ফাইলটি standard library এর
  module-টিকে আড়াল করে ফেলে (shadow করে) এবং import গুলো বিভ্রান্তিকরভাবে ভেঙে পড়ে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। এগুলো আপনার নিজের মেশিনের সত্যিকারের terminal-এ করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **REPL যখন ক্যালকুলেটর।** REPL চালু করুন, `24 * 60` দিয়ে হিসাব করুন এক দিনে কত মিনিট, তারপর `exit()` দিয়ে বের হোন।
   *প্রত্যাশিত:* `1440`, আর `exit()` এর পরে terminal-এর স্বাভাবিক prompt ফিরে আসবে।
2. **সঠিক ফোল্ডার, ভুল ফোল্ডার।** `hello.py` তৈরি করুন যার ভেতরে থাকবে `print("Hello from a script")`, এবং
   `python hello.py` দিয়ে রান করুন। তারপর `cd ..` টাইপ করে হুবহু একই কমান্ড আবার চালান। *প্রত্যাশিত:* প্রথমবার প্রিন্ট হবে
   `Hello from a script`; দ্বিতীয়বার ব্যর্থ হবে `can't open file ... [Errno 2] No such file or directory` দিয়ে।
3. **interpreter একটি, না দুটি?** একটি স্ক্রিপ্টে `import sys` এবং `print(sys.executable)` লিখুন। একবার terminal থেকে
   আর একবার VS Code এর play বাটন দিয়ে রান করুন। *প্রত্যাশিত:* দুবারই একই path। path আলাদা হলে
   **Python: Select Interpreter** চালিয়ে terminal যেটি প্রিন্ট করেছে সেটি বেছে নিন।

সেটআপের কোনো সমস্যা দেখা দিলে প্রথমেই নতুন করে ইনস্টল করতে যাবেন না। উপরের উদাহরণের তিনটি প্রশ্ন করুন - কোন interpreter,
কোন ফোল্ডার, PATH-এ কী আছে - সাধারণত এক মিনিটের মধ্যেই উত্তর চোখে পড়ে যায়।

## ছোট অ্যাসাইনমেন্ট

1. Python 3.12+ ইনস্টল করুন এবং একটি **নতুন** terminal-এ `python --version` (অথবা `python3 --version`) দিয়ে নিশ্চিত
   হোন।
2. REPL চালু করে হিসাব করুন এক সপ্তাহে কত সেকেন্ড। ঠিকভাবে বের হোন।
3. `python-practice` নামে একটি ফোল্ডার তৈরি করুন, সেটি VS Code-এ খুলুন, interpreter বেছে নিন, এবং উদাহরণ থেকে
   `check_env.py` তৈরি করুন। play বাটন দিয়ে এবং terminal থেকে - দুভাবেই রান করুন। দুবারই কি একই interpreter প্রিন্ট হয়?
4. নিজের ভাষায় লিখে রাখুন PATH কী। ইন্টারভিউতে এই বাক্যটি আপনার ভাবনার চেয়েও বেশিবার কাজে লাগবে।

## সারসংক্ষেপ

* Python 3.12+ ইনস্টল করুন; Windows-এ **Add to PATH** টিক দিন, macOS/Linux-এ `python3` ব্যবহার করুন।
* PATH হলো ফোল্ডারের সেই তালিকা, যেখানে terminal কমান্ড খোঁজে।
* পরীক্ষা-নিরীক্ষার জন্য REPL (`>>>`), আর সত্যিকারের প্রোগ্রামের জন্য স্ক্রিপ্ট (`python file.py`) ব্যবহার করুন।
* VS Code-এ ফোল্ডারটি খুলুন, Python extension ইনস্টল করুন এবং interpreter বেছে নিন।
* `sys.executable` এবং `sys.version_info` আপনাকে নিখুঁতভাবে বলে দেয় কোন পাইথনটি চলছে।
