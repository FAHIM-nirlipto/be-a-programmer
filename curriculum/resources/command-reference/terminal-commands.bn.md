---
title: Terminal কমান্ড - PowerShell বনাম bash
summary: Windows PowerShell ও Linux/macOS bash-এর দৈনন্দিন terminal কমান্ডের পাশাপাশি তুলনামূলক টেবিল, কাজ অনুযায়ী সাজানো।
---
# Terminal কমান্ড: Windows PowerShell বনাম Linux/macOS bash

*কী* করতে চান তা জানেন, কিন্তু সামনের মেশিনে ঠিক কোন কমান্ডটি লাগবে তা জানেন না - তখন এই পাতাটি ব্যবহার করুন।
বাম কলামে **Windows PowerShell** (5.1 বা 7+), ডান কলামে **bash** (Linux, এবং macOS যেখানে default shell
হলো zsh - নিচের কমান্ডগুলো zsh-এও একইভাবে কাজ করে)।

> PowerShell-এ `ls`, `cd`, `pwd`, `cat`, `cp`, `mv`, `rm` ও `mkdir`-এর মতো alias দেওয়াই থাকে, তাই bash-এর অনেক
> অভ্যাস Windows-এও কাজ করে। তবে **option**-গুলো আলাদা: PowerShell 5.1-এ `rm -rf` কাজ করে না;
> `Remove-Item -Recurse -Force` ব্যবহার করুন।

## আমি কোথায়? ঘোরাফেরা করা

| কাজ | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| বর্তমান ফোল্ডার দেখা | `Get-Location` (alias `pwd`) | `pwd` |
| ফাইলের তালিকা | `Get-ChildItem` (alias `ls`, `dir`) | `ls` |
| লুকানো ফাইলসহ তালিকা | `Get-ChildItem -Force` | `ls -a` |
| বিস্তারিত তালিকা (আকার, তারিখ) | `Get-ChildItem` (এমনিতেই বিস্তারিত) | `ls -l` (বা সহজপাঠ্য আকারের জন্য `ls -lh`) |
| কোনো ফোল্ডারে ঢোকা | `Set-Location src` (alias `cd src`) | `cd src` |
| এক ধাপ উপরে যাওয়া | `cd ..` | `cd ..` |
| home ফোল্ডারে যাওয়া | `cd ~` | `cd ~` বা শুধু `cd` |
| আগের ফোল্ডারে ফেরা | `cd -` (PowerShell 7+) | `cd -` |
| drive বদলানো | `cd D:\` বা `D:` | দরকার নেই (`/` থেকে শুরু একটিই tree) |
| স্ক্রিন পরিষ্কার করা | `Clear-Host` (alias `cls`, `clear`) | `clear` (বা Ctrl+L) |

## ফাইল ও ফোল্ডার

| কাজ | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| ফোল্ডার তৈরি | `New-Item -ItemType Directory notes` (alias `mkdir notes`) | `mkdir notes` |
| একটির ভেতরে আরেকটি ফোল্ডার তৈরি | `New-Item -ItemType Directory -Force a\b\c` | `mkdir -p a/b/c` |
| খালি ফাইল তৈরি | `New-Item todo.txt` | `touch todo.txt` |
| ফাইলের ভেতরের লেখা দেখা | `Get-Content todo.txt` (alias `cat`) | `cat todo.txt` |
| প্রথম 10 লাইন | `Get-Content log.txt -TotalCount 10` | `head -n 10 log.txt` |
| শেষ 10 লাইন | `Get-Content log.txt -Tail 10` | `tail -n 10 log.txt` |
| বাড়তে থাকা log অনুসরণ | `Get-Content app.log -Wait -Tail 20` | `tail -f app.log` |
| ফাইল copy | `Copy-Item a.txt b.txt` (alias `cp`) | `cp a.txt b.txt` |
| ফোল্ডার copy | `Copy-Item src backup -Recurse` | `cp -r src backup` |
| সরানো বা নাম বদলানো | `Move-Item old.txt new.txt` (alias `mv`) | `mv old.txt new.txt` |
| ফাইল মোছা | `Remove-Item a.txt` (alias `rm`, `del`) | `rm a.txt` |
| ভেতরের সবকিছুসহ ফোল্ডার মোছা | `Remove-Item build -Recurse -Force` | `rm -rf build` |
| ফাইলে টেক্সট লেখা | `"hello" \| Out-File note.txt -Encoding utf8` | `echo "hello" > note.txt` |
| ফাইলের শেষে টেক্সট যোগ | `"more" \| Add-Content note.txt` | `echo "more" >> note.txt` |
| file manager-এ ফোল্ডার খোলা | `explorer .` (alias `ii .`) | `xdg-open .` (Linux) / `open .` (macOS) |

Terminal থেকে মুছলে ফাইল Recycle Bin বা Trash-এ **যায় না**। আগে path-টি দুবার যাচাই করুন।

## খোঁজাখুঁজি

| কাজ | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| নাম দিয়ে ফাইল খোঁজা | `Get-ChildItem -Recurse -Filter *.py` | `find . -name "*.py"` |
| ফাইলের ভেতরে টেক্সট খোঁজা | `Select-String -Path *.txt -Pattern "error"` | `grep "error" *.txt` |
| সব সাব-ফোল্ডারে খোঁজা | `Get-ChildItem -Recurse *.java \| Select-String "TODO"` | `grep -rn "TODO" --include="*.java" .` |
| ছোট-বড় হাতের অক্ষর উপেক্ষা করে খোঁজা | `Select-String` এমনিতেই case-insensitive | `grep -i "error" app.log` |
| লাইন গোনা | `(Get-Content file.txt).Count` | `wc -l file.txt` |
| কোনো কমান্ড কোথায় আছে খোঁজা | `Get-Command python` | `which python3` |

## Pipe ও redirection

| কাজ | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| এক কমান্ডের আউটপুট আরেকটিতে পাঠানো | `Get-Process \| Sort-Object CPU` | `ps aux \| sort -k3` |
| আউটপুট ফাইলে রাখা (overwrite) | `dir > files.txt` | `ls > files.txt` |
| আউটপুট ফাইলের শেষে যোগ করা | `dir >> files.txt` | `ls >> files.txt` |
| error লুকানো | `cmd 2>$null` | `cmd 2>/dev/null` |
| row ফিল্টার করা | `... \| Where-Object { $_.Length -gt 1MB }` | `... \| grep pattern` |
| প্রথম N টি ফলাফল নেওয়া | `... \| Select-Object -First 5` | `... \| head -n 5` |
| sort / unique | `... \| Sort-Object -Unique` | `... \| sort \| uniq` |

বড় পার্থক্যটি হলো: bash-এর pipe কমান্ডগুলোর মধ্যে **টেক্সট** পাঠায়; PowerShell-এর pipe পাঠায় property-সহ **অবজেক্ট**
(`Name`, `Length`, `CPU`...), আর সেজন্যই সরাসরি `$_.Length` দিয়ে ফিল্টার করা যায়।

## Environment variable ও PATH

| কাজ | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| ভেরিয়েবল পড়া | `$env:JAVA_HOME` | `echo $JAVA_HOME` |
| PATH দেখা | `$env:PATH -split ';'` | `echo $PATH \| tr ':' '\n'` |
| শুধু এই session-এর জন্য সেট করা | `$env:APP_MODE = "dev"` | `export APP_MODE=dev` |
| PATH-এ ফোল্ডার যোগ করা (session) | `$env:PATH = "C:\tools\bin;$env:PATH"` | `export PATH="$HOME/tools/bin:$PATH"` |
| স্থায়ীভাবে সেট করা (user) | `[Environment]::SetEnvironmentVariable("APP_MODE","dev","User")` | `~/.bashrc`-এ (বা `~/.zshrc`-এ) `export APP_MODE=dev` যোগ করুন |
| সব ভেরিয়েবলের তালিকা | `Get-ChildItem env:` | `env` (বা `printenv`) |
| একটি ভেরিয়েবল দিয়ে একটি কমান্ড চালানো | `$env:DEBUG="1"; python app.py` | `DEBUG=1 python3 app.py` |

PATH separator: Windows-এ `;`, Linux/macOS-এ `:`। Path separator: Windows-এ `\`, Linux/macOS-এ `/`
(PowerShell `/`-ও গ্রহণ করে)।

## Process ও port

| কাজ | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| চলমান process-এর তালিকা | `Get-Process` | `ps aux` (বা `top`, `htop`) |
| নাম দিয়ে process খোঁজা | `Get-Process -Name java` | `pgrep -l java` বা `ps aux \| grep java` |
| id দিয়ে process বন্ধ করা | `Stop-Process -Id 4242` | `kill 4242` (জোর করে: `kill -9 4242`) |
| কোন প্রোগ্রাম port 8080 ব্যবহার করছে? | `Get-NetTCPConnection -LocalPort 8080` | `lsof -i :8080` বা `ss -ltnp \| grep 8080` |
| চলমান কমান্ড থামানো | Ctrl+C | Ctrl+C |

## Permission ও user

| কাজ | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| আমি কে? | `whoami` | `whoami` |
| permission দেখা | `Get-Acl file.txt` | `ls -l file.txt` |
| script-কে executable করা | দরকার নেই (এর বদলে `.ps1` run policy) | `chmod +x deploy.sh` |
| local script চালানোর অনুমতি দেওয়া | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` | দরকার নেই |
| administrator / root হিসেবে চালানো | terminal আইকনে "Run as administrator" | `sudo command` |
| ফাইলের owner বদলানো | `icacls` / Properties > Security | `sudo chown user:group file` |

## Network যাচাই

| কাজ | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| কোনো host-এ পৌঁছানো যাচ্ছে কি? | `Test-Connection example.com` (বা `ping`) | `ping -c 4 example.com` |
| DNS lookup | `Resolve-DnsName example.com` | `nslookup example.com` বা `dig example.com` |
| কোনো port খোলা আছে কি? | `Test-NetConnection localhost -Port 8080` | `nc -zv localhost 8080` |
| HTTP রিকোয়েস্ট পাঠানো | `Invoke-WebRequest https://example.com` বা `curl.exe https://example.com` | `curl https://example.com` |
| নিজের IP address দেখা | `ipconfig` | `ip addr` (Linux) / `ifconfig` (macOS) |

Windows PowerShell 5.1-এ `curl` শব্দটি `Invoke-WebRequest`-এর alias; Windows 10 ও 11-এর সাথে আসা আসল curl পেতে
`curl.exe` টাইপ করুন।

## সাহায্য পাওয়া

| কাজ | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| কোনো কমান্ডের help | `Get-Help Copy-Item -Examples` | `man cp` বা `cp --help` |
| keyword দিয়ে কমান্ড খোঁজা | `Get-Command *process*` | `apropos process` |
| আগের কমান্ড আবার চালানো | Up arrow, বা `Get-History` | Up arrow, বা `history` |
| history-তে খোঁজা | Ctrl+R | Ctrl+R |
| নাম autocomplete করা | Tab | Tab |
