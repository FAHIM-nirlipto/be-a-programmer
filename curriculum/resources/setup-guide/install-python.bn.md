---
title: Python 3.12+ ইনস্টল করুন
summary: Windows, Linux বা macOS এ Python 3.12 বা নতুন ভার্সন ইনস্টল করুন, যাচাই করুন এবং আপনার প্রথম virtual environment তৈরি করুন।
---
# Python 3.12+ ইনস্টল করুন

এই academy **Python 3.12 বা তার নতুন** ভার্সন ব্যবহার করে (3.13 ও 3.14 ও চলবে)। মোট সময়: প্রায় 10 মিনিট।

## শুরু করার আগে: আগে থেকেই ইনস্টল করা আছে কি?

```powershell
python --version     # Windows
```

```bash
python3 --version    # Linux / macOS
```

যদি `Python 3.12.x` বা তার বেশি দেখেন, তাহলে সরাসরি *virtual environment তৈরি করুন* অংশে চলে যেতে পারেন। যদি 3.11 বা পুরনো
দেখেন, অথবা "command not found" আসে, তাহলে নিচের নিয়মে নতুন ভার্সন ইনস্টল করুন। Windows এ `python` টাইপ করলে যদি
Microsoft Store খুলে যায়, তাহলে সেটি একটি placeholder shortcut, আসল ইনস্টলেশন নয়।

## Windows

1. python.org এ যান, **Downloads** খুলুন এবং 3.12 বা নতুন ভার্সনের সর্বশেষ **Windows installer (64-bit)** ডাউনলোড করুন।
2. এটি চালান। প্রথম স্ক্রিনে **"Add python.exe to PATH"** এ টিক দিন। মানুষ সবচেয়ে বেশি এটিই ভুলে যায়।
3. **Install Now** তে ক্লিক করুন এবং শেষ হওয়া পর্যন্ত অপেক্ষা করুন।
4. আপনার terminal **বন্ধ করে আবার খুলুন** (PATH এর পরিবর্তন শুধু নতুন window তে পৌঁছায়), তারপর যাচাই করুন:

   ```powershell
   python --version
   pip --version
   ```

বিকল্প: PowerShell থেকে `winget install Python.Python.3.12` একই কাজ করে।

Windows installer `py` launcher ও যোগ করে: একাধিক ভার্সন ইনস্টল থাকলে `py -3.12 main.py` নির্দিষ্ট ভার্সনটি চালায়।

## macOS

macOS এ নিজের টুলের জন্য একটি পুরনো system Python থাকতে পারে - সেটি যেমন আছে থাকতে দিন এবং নিজেরটা ইনস্টল করুন:

* **Installer:** python.org থেকে macOS universal installer ডাউনলোড করে চালান, **অথবা**
* **Homebrew:** `brew install python@3.12`

তারপর `python3 --version` দিয়ে যাচাই করুন। macOS ও Linux এ কমান্ডগুলো সাধারণত `python3` ও `pip3`।

## Linux

Ubuntu 24.04 এর সাথে Python 3.12 আসে; Debian 13 ও সাম্প্রতিক Fedora তে আসে 3.13। `venv` ও `pip` ও আছে কি না নিশ্চিত করুন:

```bash
# Ubuntu / Debian
sudo apt update
sudo apt install python3 python3-venv python3-pip

# Fedora
sudo dnf install python3 python3-pip
```

Linux এ system Python **মুছবেন বা বদলাবেন না** - OS এর কিছু অংশ এর উপর নির্ভর করে। আপনার distribution এর ভার্সন যদি খুব পুরনো
হয়, তাহলে পাশাপাশি একটি নতুন ভার্সন ইনস্টল করুন (যেমন `pyenv` দিয়ে, বা Ubuntu তে deadsnakes PPA দিয়ে)।

## আপনার প্রথম প্রোগ্রাম চালান

`hello.py` নামে একটি ফাইল তৈরি করুন:

```python
name = input("What is your name? ")
print(f"Hello, {name}! Python is working.")
```

ফাইলটি যে ফোল্ডারে আছে সেখান থেকে চালান:

```bash
python hello.py      # Windows
python3 hello.py     # Linux / macOS
```

## virtual environment তৈরি করুন (প্রতিটি প্রজেক্টের জন্য)

virtual environment হলো একটি প্রজেক্টের জন্য প্যাকেজের একটি নিজস্ব ফোল্ডার, যাতে প্রজেক্টগুলো ভার্সন নিয়ে একে অপরের সাথে
ঝামেলা না করে।

| ধাপ | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| তৈরি করুন | `python -m venv .venv` | `python3 -m venv .venv` |
| Activate করুন | `.venv\Scripts\Activate.ps1` | `source .venv/bin/activate` |
| প্যাকেজ ইনস্টল করুন | `pip install requests` | `pip install requests` |
| তালিকা সেভ করুন | `pip freeze > requirements.txt` | `pip freeze > requirements.txt` |
| বেরিয়ে আসুন | `deactivate` | `deactivate` |

environment active থাকলে আপনার prompt এ `(.venv)` দেখায় এবং `python` ওই environment এর ভেতরের Python কেই নির্দেশ করে। `.gitignore` এ `.venv/` যোগ
করুন - তার বদলে `requirements.txt` commit করুন।

## Troubleshooting

| লক্ষণ | সমাধান |
|---|---|
| `'python' is not recognized` (Windows) | installer আবার চালান, *Modify* বেছে নিন, "Add to PATH" চালু করুন, terminal আবার খুলুন। |
| `Activate.ps1 cannot be loaded because running scripts is disabled` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` চালান, তারপর আবার চেষ্টা করুন। |
| Linux এ `pip install` চালালে `error: externally-managed-environment` | আপনি system Python এ ইনস্টল করছেন। আগে একটি virtual environment তৈরি করে activate করুন। |
| `pip` প্যাকেজ ইনস্টল করে কিন্তু `python` import করতে পারে না | `pip` অন্য একটি Python এর। `python -m pip install ...` ব্যবহার করুন, তাহলে দুটি একই হবে। |
| ইনস্টল করার পরেও পুরনো ভার্সন দেখায় | PATH এ আগে আরেকটি Python আছে। `Get-Command python` / `which -a python3` দিয়ে যাচাই করুন। |
