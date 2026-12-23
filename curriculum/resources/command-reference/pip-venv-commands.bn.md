---
title: pip ও venv কমান্ড রেফারেন্স
summary: Windows ও macOS/Linux-এ virtual environment তৈরি এবং pip দিয়ে package ব্যবস্থাপনার সব দৈনন্দিন কমান্ড, প্রতিটি কোন ভুল ঠেকায় তা সহ।
---
# pip ও venv কমান্ড রেফারেন্স

*কী* চান তা জানেন - "একটি পরিষ্কার environment বানাতে", "production-এ যা আছে হুবহু তাই ইনস্টল করতে",
"পাইথন আমার package খুঁজে পাচ্ছে না কেন?" - কিন্তু ঠিক কমান্ডটি দরকার, তখন এই পাতাটি ব্যবহার করুন। সবকিছুতে `python -m ...`
ব্যবহার করা হয়েছে, যাতে কমান্ডটি সবসময় সেই interpreter-এরই হয় যেটি আপনি আসলে চালাচ্ছেন।

> Windows-এ `py` হলো Python launcher (`py -3.13 -m venv .venv` দিয়ে ভার্সন বেছে নেওয়া যায়)। macOS/Linux-এ venv চালু
> না হওয়া পর্যন্ত `python3` ব্যবহার করুন; চালু venv-এর ভেতরে সব জায়গায় সাধারণ `python`-ই সঠিক।

## তৈরি, activate, বের হওয়া, মুছে ফেলা

| কাজ | Windows (PowerShell) | macOS / Linux (bash/zsh) |
|---|---|---|
| `.venv`-এ venv তৈরি | `py -m venv .venv` | `python3 -m venv .venv` |
| নির্দিষ্ট Python দিয়ে তৈরি | `py -3.12 -m venv .venv` | `python3.12 -m venv .venv` |
| Activate | `.venv\Scripts\Activate.ps1` | `source .venv/bin/activate` |
| Activate (cmd.exe) | `.venv\Scripts\activate.bat` | - |
| activate না করে চালানো | `.venv\Scripts\python app.py` | `.venv/bin/python app.py` |
| venv থেকে বের হওয়া | `deactivate` | `deactivate` |
| venv মুছে ফেলা | `Remove-Item -Recurse -Force .venv` | `rm -rf .venv` |

PowerShell যদি `Activate.ps1` চালাতে না চায় ("running scripts is disabled"), তবে একবার নিজের script-গুলোর অনুমতি দিন:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## আমি কি সঠিক environment-এ আছি?

```bash
python -c "import sys; print(sys.executable)"        # which interpreter runs
python -c "import sys; print(sys.prefix != sys.base_prefix)"   # True inside a venv
python -m pip --version                              # shows the pip AND the site-packages path it uses
```

`where python` (Windows) বা `which python` (macOS/Linux) আপনার PATH-এ থাকা প্রার্থীগুলোর তালিকা দেখায়।

## ইনস্টল ও অপসারণ

| কাজ | Command |
|---|---|
| সর্বশেষ ভার্সন ইনস্টল | `python -m pip install requests` |
| নির্দিষ্ট ভার্সন | `python -m pip install "requests==2.32.3"` |
| ভার্সনের range | `python -m pip install "django>=5.2,<6"` |
| Compatible release (2.32.x) | `python -m pip install "requests~=2.32.0"` |
| extras সহ | `python -m pip install "psycopg[binary]"` |
| কোনো package upgrade | `python -m pip install --upgrade requests` |
| pip নিজেকে upgrade | `python -m pip install --upgrade pip` |
| Uninstall | `python -m pip uninstall requests` (নিশ্চিতকরণের প্রশ্ন এড়াতে `-y` দিন) |
| requirements ফাইল থেকে | `python -m pip install -r requirements.txt` |
| নিজের প্রজেক্ট, editable | `python -m pip install -e .` |
| নিজের প্রজেক্ট, dev extras সহ | `python -m pip install -e ".[dev]"` |
| local wheel থেকে | `python -m pip install dist/mytool-0.1.0-py3-none-any.whl` |
| Git থেকে | `python -m pip install "git+https://github.com/org/repo.git@v1.2.0"` |

`<`, `>` বা `[ ]` আছে এমন specifier সবসময় quote করুন - shell এই অক্ষরগুলোকে বিশেষ অর্থে ধরে।

## খতিয়ে দেখা

| কাজ | Command |
|---|---|
| ইনস্টল করা package-এর তালিকা | `python -m pip list` |
| শুধু পুরনো হয়ে যাওয়াগুলো | `python -m pip list --outdated` |
| বিস্তারিত, dependency এবং কারা এটি চায় | `python -m pip show requests` |
| ভাঙা requirement যাচাই | `python -m pip check` |
| environment-এর হুবহু snapshot | `python -m pip freeze` |
| package কোথায় যাবে? | `python -c "import sysconfig; print(sysconfig.get_paths()['purelib'])"` |
| Python-এর ভেতর থেকে ভার্সন দেখা | `from importlib.metadata import version; version("requests")` |

## Requirements ফাইল

```text
# requirements.txt - what the application needs (edited by humans)
requests>=2.31,<3
rich~=14.0

# requirements-dev.txt - extra tools for developers and CI
-r requirements.txt
pytest>=8
ruff
mypy
```

| কাজ | Command |
|---|---|
| সবকিছুর হুবহু lock সেভ করা | `python -m pip freeze > requirements-lock.txt` |
| একটি environment হুবহু পুনর্তৈরি | `python -m pip install -r requirements-lock.txt` |
| env-কে lock-এর সাথে মেলানো (বাড়তিগুলো সরানো) | `.venv` মুছুন, আবার তৈরি করুন, lock থেকে ইনস্টল করুন |

হাতে লেখা তালিকা (সরাসরি dependency, range) আর lock ফাইল (সব package, নির্দিষ্ট pin) আলাদা রাখুন।
`pip-tools` (`pip-compile`), `uv` এবং Poetry-র মতো টুল আপনার জন্য lock ফাইল তৈরি করে দেয়।

## "একদম নতুন করে বানান" রুটিন

import অদ্ভুত আচরণ করলে বা বড় upgrade-এর পর ডিবাগ করার চেয়ে নতুন করে বানানো দ্রুততর:

```bash
deactivate                      # if active
rm -rf .venv                    # Windows: Remove-Item -Recurse -Force .venv
python3 -m venv .venv           # Windows: py -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements-dev.txt
python -m pip check
```

## Cache ও offline ইনস্টল

| কাজ | Command |
|---|---|
| pip-এর cache কোথায় আছে দেখা | `python -m pip cache dir` |
| cache পরিষ্কার করা | `python -m pip cache purge` |
| cache উপেক্ষা করে ইনস্টল | `python -m pip install --no-cache-dir -r requirements.txt` |
| offline ব্যবহারের জন্য wheel download | `python -m pip download -r requirements.txt -d wheels/` |
| সেই ফোল্ডার থেকে offline ইনস্টল | `python -m pip install --no-index --find-links wheels/ -r requirements.txt` |

## Error message ও তার অর্থ

| Message | সাধারণ কারণ | সমাধান |
|---|---|---|
| `ModuleNotFoundError: No module named 'x'` | package অন্য interpreter-এ ইনস্টল হয়েছে, অথবা venv চালু নেই | venv activate করুন; `python -m pip install x`; `sys.executable` যাচাই করুন |
| `error: externally-managed-environment` | আধুনিক Linux/macOS-এ system Python-এ ইনস্টল করার চেষ্টা | একটি venv তৈরি করে ব্যবহার করুন |
| `ERROR: Could not find a version that satisfies the requirement x` | বানান ভুল, ভুল Python ভার্সন, অথবা আপনার platform-এর wheel নেই | PyPI-তে নামটি ও `requires-python` যাচাই করুন |
| `ResolutionImpossible` / `x requires y<2, but you have y 2.1` | দুটি package-এর পরস্পর বেমানান ভার্সন দরকার | আপনার range শিথিল বা ঠিক করুন; যে package বেশি কড়াভাবে pin করে সেটি upgrade করুন |
| `Permission denied` / `Access is denied` | অধিকার ছাড়া globally ইনস্টল, অথবা চলমান প্রোগ্রাম ফাইল lock করে রেখেছে | venv ব্যবহার করুন; package ব্যবহার করা প্রোগ্রামটি বন্ধ করুন |
| `pip` is not recognized | Scripts ফোল্ডার PATH-এ নেই | `python -m pip` (বা Windows-এ `py -m pip`) ব্যবহার করুন |

## সাধারণ নিয়ম

* প্রতি প্রজেক্টে একটি venv, নাম `.venv`, এবং `.gitignore`-এ তালিকাভুক্ত।
* সবসময় `python -m pip`, PATH-এর কোথাও থাকা শুধু `pip` কখনো নয়।
* কখনো `sudo pip install` নয় এবং কখনো `--break-system-packages` নয় - venv ব্যবহার করুন।
* Application pin করে (lock ফাইল); library range ঘোষণা করে।
* আপনার editor-কে venv দেখিয়ে দিন (VS Code: *Python: Select Interpreter*)।
