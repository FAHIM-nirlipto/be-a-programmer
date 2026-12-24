---
title: "Virtual Environment"
objectives:
  - "Virtual environment যে \"dependency hell\" সমস্যা সমাধান করে তা ব্যাখ্যা করা।"
  - "Windows, macOS ও Linux-এ venv তৈরি, activate, ব্যবহার ও মুছে ফেলা।"
  - "কোড থেকে এবং shell থেকে কোন interpreter ও environment সক্রিয় তা যাচাই করা।"
  - "Virtual environment-কে Git-এর বাইরে রাখা এবং requirements ফাইল থেকে আবার তৈরি করা।"
quiz:
  - question: একটি virtual environment-এ কী থাকে?
    options:
      - "আপনার অপারেটিং সিস্টেমের পূর্ণ কপি"
      - "ইনস্টল করা লাইব্রেরির জন্য নিজস্ব site-packages ফোল্ডার এবং একটি Python interpreter-এর link বা কপি"
      - "কেবল আপনার সোর্স কোড"
      - "একটি Docker image"
    explanation: "venv হলো একটি ফোল্ডার, যাতে আছে pyvenv.cfg, interpreter-এর entry point ও বিচ্ছিন্ন site-packages ডিরেক্টরি।"
  - question: Windows-এর PowerShell-এ .venv নামের venv কোন command দিয়ে activate হয়?
    options:
      - "source .venv/bin/activate"
      - ".venv\\Scripts\\Activate.ps1"
      - "python activate .venv"
      - "pip activate"
    explanation: "Windows script রাখে Scripts\\ ফোল্ডারে। macOS/Linux ব্যবহার করে source .venv/bin/activate।"
  - question: সক্রিয় venv-এর ভেতরে এটি কী প্রিন্ট করে?
    explanation: "sys.prefix venv ফোল্ডারকে নির্দেশ করে; sys.base_prefix এখনো সেই Python ইনস্টলেশনকে নির্দেশ করে যা থেকে venv বানানো।"
  - question: .venv ফোল্ডারটি কি Git-এ commit করা উচিত?
    options:
      - "হ্যাঁ, যাতে সহকর্মীদের কিছু ইনস্টল করতে না হয়"
      - "না - এটি মেশিন-নির্ভর ও বড়; requirements.txt বা pyproject.toml commit করুন এবং venv আবার তৈরি করুন"
      - "কেবল Windows-এ"
      - "কেবল Scripts ফোল্ডারটি"
    explanation: "venv-এ absolute path ও platform-নির্ভর binary থাকে। বরং dependency তালিকা থেকে আবার তৈরি করুন।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "== দিয়ে ভাগ করলে package-এর নাম ও pin করা ভার্সন আলাদা হয়; ভার্সনের প্রথম অংশ হলো major number।"
  - question: প্রজেক্টের ফোল্ডার সরিয়েছেন, এখন পুরোনো .venv অদ্ভুত আচরণ করছে। সঠিক সমাধান কী?
    options:
      - "তার script-গুলোর ভেতরের path হাতে ঠিক করা"
      - ".venv মুছে আবার তৈরি করে requirements.txt থেকে ইনস্টল করা"
      - "সব package global-ভাবে ইনস্টল করা"
      - "ফোল্ডারটির নাম venv2 করা"
    explanation: "venv absolute path জমা রাখে এবং এটি ফেলে দেওয়ার মতো করেই বানানো। আবার তৈরি করা দ্রুত ও নির্ভরযোগ্য।"
exercise:
  prompt: >
    `describe_env(prefix, base_prefix)` সম্পূর্ণ করুন যাতে দুটি path আলাদা হলে `virtual environment` এবং একই হলে
    `global interpreter` রিটার্ন করে, আর `activate_command(os_name)` যাতে `nt` (Windows)-এর জন্য `.venv\Scripts\activate`
    এবং অন্য যেকোনো কিছুর জন্য `source .venv/bin/activate` রিটার্ন করে।
  hint: "দুটি স্ট্রিং != দিয়ে তুলনা করুন। raw string r\".venv\\Scripts\\activate\" ব্যবহার করুন অথবা backslash escape করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রজেক্ট A লেখা হয়েছিল গত বছর, তার দরকার `Django 4.2`। আজ শুরু করা প্রজেক্ট B-র দরকার `Django 5.2`। দুটোই যদি **একটিমাত্র
global Python**-এ package ইনস্টল করে, তাহলে B-র ভার্সন ইনস্টল করা নীরবে A-কে ভেঙে দেয়। এটিকে পঞ্চাশটি package আর কয়েকটি
প্রজেক্ট দিয়ে গুণ করুন, পাবেন সেই জিনিস যাকে developer-রা বলেন *dependency hell*: "আমার মেশিনে তো চলে" কিন্তু আপনার মেশিনে
নয়, সার্ভারেও নয়।

**Virtual environment** (venv) প্রতিটি প্রজেক্টকে ইনস্টল করা package-এর নিজস্ব আলাদা সেট দেয়। প্রতিটি পেশাদার Python প্রজেক্ট
এটি ব্যবহার করে - লোকাল মেশিনে, CI pipeline-এ এবং Docker image-এর ভেতরে। নতুনদের অনেক "আমার import কাজ করে না" সমস্যা আসলে
"আমি যে Python চালাচ্ছি তার বদলে অন্য একটিতে package ইনস্টল করেছি"।

## সহজ ব্যাখ্যা

* Python third-party লাইব্রেরি খোঁজে **site-packages** নামের একটি ফোল্ডারে।
* venv হলো একটি ফোল্ডার (রীতি অনুযায়ী প্রজেক্টের ভেতরে `.venv`), যাতে আছে নিজস্ব `site-packages` এবং আগে থেকে থাকা একটি Python
  ইনস্টলেশনের সাথে যুক্ত ছোট `python` launcher।
* venv **activate** করা মানে কেবল তার `bin` (Windows-এ `Scripts`) ফোল্ডারটি আপনার `PATH`-এর সবার আগে বসানো, যাতে `python` বা
  `pip` টাইপ করলে venv-এর কপিটি চলে।
* এটি সক্রিয় থাকা অবস্থায় `pip install` কেবল ওই venv-এ package রাখে। Deactivate করলে আবার global Python-এ ফিরে যান।
* venv **ফেলে দেওয়ার যোগ্য**: যেকোনো সময় ফোল্ডারটি মুছে dependency তালিকা থেকে আবার তৈরি করুন।

## বাস্তব জীবনের উপমা

আলাদা কাজের জন্য আলাদা টুলবক্সের কথা ভাবুন। প্লাম্বারের টুলবক্স আর ইলেকট্রিশিয়ানের টুলবক্স একই ভ্যানে (আপনার কম্পিউটার) থাকে
এবং দুজনেই একই ভ্যানের ইঞ্জিন (base Python interpreter) ব্যবহার করে, কিন্তু প্লাম্বিংয়ের জন্য নতুন রেঞ্চ কিনলে ইলেকট্রিক বক্সের
ভেতরের কিছু বদলায় না। কাজ শেষ হলে একটি টুলবক্স ফেলে দিয়ে কেনাকাটার তালিকা (`requirements.txt`) থেকে নতুন একটি গুছিয়ে নিতে
পারেন।

## ছবিতে ব্যাখ্যা

```text
 C:\Python313\python.exe   (base interpreter, global site-packages)
          ^
          | pyvenv.cfg: home = C:\Python313
          |
 my-shop\                      my-blog\
 +-- .venv\                    +-- .venv\
 |   +-- Scripts\python.exe    |   +-- Scripts\python.exe
 |   +-- Lib\site-packages\    |   +-- Lib\site-packages\
 |       +-- django 5.2        |       +-- django 4.2
 +-- requirements.txt          +-- requirements.txt
 +-- app.py                    +-- blog.py
```

## কোড উদাহরণ

একটি venv তৈরি করে ব্যবহার করুন (এগুলো terminal-এ চালান, Run বক্সে নয়):

```bash norun
# macOS / Linux
python3 -m venv .venv              # create (once per project)
source .venv/bin/activate          # activate - your prompt now starts with (.venv)
python -m pip install --upgrade pip
python -m pip install requests
python -m pip freeze > requirements.txt
deactivate                         # back to the global interpreter
```

```powershell norun
# Windows PowerShell
py -m venv .venv
.venv\Scripts\Activate.ps1         # if blocked: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
python -m pip install requests
python -m pip freeze > requirements.txt
deactivate

# recreate on another machine
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

আপনি কোন environment-এ আছেন তা Python থেকে যাচাই করুন - এটি যেকোনো জায়গায় চলে:

```python
import sys
import sysconfig

in_venv = sys.prefix != sys.base_prefix
print("interpreter :", sys.executable)
print("in a venv?  :", in_venv)
print("prefix      :", sys.prefix)
print("base prefix :", sys.base_prefix)
print("packages go :", sysconfig.get_paths()["purelib"])
```

## ধাপে ধাপে বিশ্লেষণ

1. `python -m venv .venv` standard library-র `venv` module চালিয়ে `.venv` ফোল্ডারটি তৈরি করে। (একা `venv` বা `pip` command-এর বদলে)
   `python -m ...` ব্যবহার করলে নিশ্চিত হওয়া যায় যে ঠিক ওই interpreter-এর module-টিই চলছে।
2. Activation কেবল আপনার shell session বদলায়। নতুন terminal খুললে আবার activate করতে হবে। Activation বাদ দিয়ে সরাসরি
   interpreter-ও কল করা যায়: `.venv/bin/python app.py` অথবা `.venv\Scripts\python app.py`।
3. `python -m pip install requests` package-টি `.venv`-এর site-packages-এ নামায়। global Python তা দেখে না।
4. `pip freeze > requirements.txt` ইনস্টল করা হুবহু ভার্সনগুলো লেখে, যাতে একজন সহকর্মী `pip install -r requirements.txt`
   চালিয়ে একই সেট পান। পরের লেসনে এটি ভালোভাবে শেখানো হবে।
5. Python snippet-টিতে `sys.prefix` হলো সক্রিয় environment-এর root আর `sys.base_prefix` হলো base ইনস্টলেশন। কেবল venv-এর ভেতরেই
   এ দুটি আলাদা হয় - script ও টুলগুলো এই নির্ভরযোগ্য পরীক্ষাটিই ব্যবহার করে।
6. `sysconfig.get_paths()["purelib"]` দেখায় সেই site-packages ফোল্ডার, যেখানে `pip` এই মুহূর্তে package ইনস্টল করবে।
7. Editor-কেও venv চেনাতে হয়। VS Code-এ **Python: Select Interpreter** চালিয়ে `.venv` বেছে নিন, তাহলে নতুন terminal
   আপনাআপনি সেটি activate করবে।

যে বিকল্পগুলো চোখে পড়বে: `virtualenv` (পুরোনো, বেশি feature), `conda` (data science-এ জনপ্রিয়, Python-বহির্ভূত লাইব্রেরিও সামলায়),
এবং `uv` / `poetry` / `pipenv`, যা আপনার হয়ে venv তৈরি ও পরিচালনা করে। ধারণাটি একই।

## আরেকটি উদাহরণ

একজন সহকর্মী বললেন: "আমার ল্যাপটপে অ্যাপটি চলছে না।" অনুমান করার আগে প্রজেক্ট কী **চায়** আর তাঁর environment-এ কী **ইনস্টল
করা** আছে তা মিলিয়ে দেখুন। নিচের দুটি তালিকা `pip freeze`-এর প্রিন্ট করা `name==version` আকারের।

```python
required = """
django==5.2
requests==2.32.0
pillow==11.0.0
"""

installed = """
django==4.2
requests==2.32.0
colorama==0.4.6
"""


def parse(text):
    return dict(line.split("==") for line in text.split())


want, have = parse(required), parse(installed)

for name in sorted(want):
    if name not in have:
        print(f"MISSING  {name} {want[name]}")
    elif have[name] != want[name]:
        print(f"WRONG    {name} has {have[name]}, needs {want[name]}")
    else:
        print(f"OK       {name}")

print("extra:", sorted(set(have) - set(want)))
print("healthy:", want.items() <= have.items())
```

এখানে নতুন যা আছে:

* **Requirements ফাইল সাধারণ ডেটা**, যা পড়ে তুলনা করা যায়। `split("==")` প্রতিটি লাইন থেকে একটি জোড়া বানায় আর `dict` সেগুলো
  জড়ো করে।
* **তিন ধরনের ফলাফল** জানানো হয়: `WRONG    django has 4.2, needs 5.2`, `MISSING  pillow 11.0.0` এবং `OK       requests`।
* **Set difference বাড়তিগুলো খুঁজে দেয়**: `extra: ['colorama']`। একটি environment দুটি প্রজেক্টে ব্যবহার করলে প্রায়ই এমন
  উচ্ছিষ্ট থেকে যায়।
* **`items() <= items()`** জিজ্ঞেস করে "চাওয়া প্রতিটি জোড়া কি ইনস্টল আছে?" এবং প্রিন্ট করে `healthy: False`।
* সমাধান হলো package একটি একটি করে মেরামত করা নয়: `.venv` মুছে আবার তৈরি করুন এবং
  `python -m pip install -r requirements.txt` চালান।

## সাধারণ ভুলগুলো

* **এক Python দিয়ে ইনস্টল করে আরেকটি দিয়ে চালানো।** `pip install x` সফল হয় কিন্তু `python app.py` বলে
  `ModuleNotFoundError`। সবসময় `python -m pip` ব্যবহার করুন এবং `sys.executable` যাচাই করুন।
* নতুন terminal-এ **activate করতে ভুলে যাওয়া**, বা অন্য প্রজেক্টের venv activate করা।
* **`.venv` Git-এ commit করা।** `.gitignore`-এ `.venv/` যোগ করুন।
* **venv ফোল্ডার সরানো বা নাম বদলানো।** ভেতরের script-গুলোতে absolute path থাকে; মুছে আবার তৈরি করুন।
* Linux/macOS-এ **`sudo pip install` ব্যবহার করা।** এটি সেই system Python বদলে দেয় যার উপর আপনার OS-এর টুল নির্ভর করে। আধুনিক
  distribution "externally-managed-environment" এরর দিয়ে এটি আটকায় - সমাধান venv, `--break-system-packages` নয়।
* **PowerShell-এ `Activate.ps1` চালাতে না দেওয়া।** আপনার user-এর জন্য local script অনুমোদন করুন
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` দিয়ে, অথবা `cmd`-এ `.venv\Scripts\activate.bat` ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটি নিজের কম্পিউটারের terminal-এ করুন।

1. **একটি বানান।** একটি ফোল্ডার বানিয়ে তাতে `python -m venv .venv` চালান এবং ভেতরে দেখুন। *প্রত্যাশিত:* একটি `pyvenv.cfg` ফাইল
   এবং একটি `Scripts` (Windows) বা `bin` (macOS/Linux) ফোল্ডার।
2. **তুলনা।** Activate করার আগে ও পরে `python -c "import sys; print(sys.prefix != sys.base_prefix)"` চালান।
   *প্রত্যাশিত:* আগে `False`, পরে `True`।
3. **ভাবুন।** এইমাত্র `pip install requests` চালানো সত্ত্বেও একটি script
   `ModuleNotFoundError: No module named 'requests'` দিয়ে ব্যর্থ হলো। কারণটি দেখায় এমন দুটি command লিখুন। *প্রত্যাশিত:*
   `python -c "import sys; print(sys.executable)"` এবং `python -m pip --version` এর মতো কিছু, যা দেখায় pip কোন ফোল্ডারে ইনস্টল করে।

সন্দেহ থাকলে `pip`-এর বদলে `python -m pip` লিখুন।

## ছোট অ্যাসাইনমেন্ট

`venv-practice` নামে একটি ফোল্ডার বানান, ভেতরে একটি venv তৈরি করে activate করুন। উপরের "কোন environment" snippet-টি venv-এর
ভেতরে ও বাইরে চালিয়ে আউটপুট তুলনা করুন। venv-এ `requests` ইনস্টল করুন, এমন এক লাইনের script লিখুন যা সেটি import করে
`requests.__version__` প্রিন্ট করে, তারপর deactivate করে global Python দিয়ে আবার চালিয়ে `ModuleNotFoundError` দেখুন। সবশেষে
`.venv` মুছুন, `requirements.txt` থেকে আবার তৈরি করুন এবং নিশ্চিত হোন script-টি আবার কাজ করে।

## সারসংক্ষেপ

* venv হলো একটি base interpreter-এর সাথে বাঁধা ইনস্টল করা package-এর বিচ্ছিন্ন ফোল্ডার - প্রতি প্রজেক্টে একটি venv।
* `python -m venv .venv` দিয়ে তৈরি করুন; `source .venv/bin/activate` (macOS/Linux) বা `.venv\Scripts\Activate.ps1` (Windows) দিয়ে
  activate করুন; `deactivate` দিয়ে বেরিয়ে আসুন।
* `sys.prefix != sys.base_prefix` জানায় আপনি venv-এর ভেতরে আছেন; `sys.executable` জানায় কোন Python চলছে।
* venv কখনো commit করবেন না; dependency তালিকা commit করুন এবং environment আবার তৈরি করুন।
* এরপর: **pip** এবং এই dependency-গুলো ঠিকভাবে পরিচালনা করা।
