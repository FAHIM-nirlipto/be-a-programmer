---
id: terminal-commands
title: Terminal Commands - PowerShell vs bash
category: command-reference
tracks: [fundamentals, java, python, django, full-stack, qa-automation]
languages: [powershell, bash]
summary: Side-by-side table of everyday terminal commands in Windows PowerShell and Linux/macOS bash, grouped by task.
---
# Terminal Commands: Windows PowerShell vs Linux/macOS bash

Use this page when you know *what* you want to do but not the exact command on the machine in front of you.
The left column is **Windows PowerShell** (5.1 or 7+), the right column is **bash** (Linux, and macOS where
the default shell is zsh - the commands below work the same in zsh).

> PowerShell ships with aliases such as `ls`, `cd`, `pwd`, `cat`, `cp`, `mv`, `rm` and `mkdir`, so many bash
> habits already work on Windows. The **options** are different though: `rm -rf` does not work in PowerShell
> 5.1; use `Remove-Item -Recurse -Force`.

## Where am I? Moving around

| Task | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| Show current folder | `Get-Location` (alias `pwd`) | `pwd` |
| List files | `Get-ChildItem` (alias `ls`, `dir`) | `ls` |
| List including hidden files | `Get-ChildItem -Force` | `ls -a` |
| Detailed list (size, date) | `Get-ChildItem` (detailed by default) | `ls -l` (or `ls -lh` for readable sizes) |
| Go into a folder | `Set-Location src` (alias `cd src`) | `cd src` |
| Go up one level | `cd ..` | `cd ..` |
| Go to home folder | `cd ~` | `cd ~` or just `cd` |
| Go back to previous folder | `cd -` (PowerShell 7+) | `cd -` |
| Change drive | `cd D:\` or `D:` | not needed (one tree starting at `/`) |
| Clear the screen | `Clear-Host` (alias `cls`, `clear`) | `clear` (or Ctrl+L) |

## Files and folders

| Task | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| Create a folder | `New-Item -ItemType Directory notes` (alias `mkdir notes`) | `mkdir notes` |
| Create nested folders | `New-Item -ItemType Directory -Force a\b\c` | `mkdir -p a/b/c` |
| Create an empty file | `New-Item todo.txt` | `touch todo.txt` |
| Show file contents | `Get-Content todo.txt` (alias `cat`) | `cat todo.txt` |
| First 10 lines | `Get-Content log.txt -TotalCount 10` | `head -n 10 log.txt` |
| Last 10 lines | `Get-Content log.txt -Tail 10` | `tail -n 10 log.txt` |
| Follow a growing log | `Get-Content app.log -Wait -Tail 20` | `tail -f app.log` |
| Copy a file | `Copy-Item a.txt b.txt` (alias `cp`) | `cp a.txt b.txt` |
| Copy a folder | `Copy-Item src backup -Recurse` | `cp -r src backup` |
| Move or rename | `Move-Item old.txt new.txt` (alias `mv`) | `mv old.txt new.txt` |
| Delete a file | `Remove-Item a.txt` (alias `rm`, `del`) | `rm a.txt` |
| Delete a folder and contents | `Remove-Item build -Recurse -Force` | `rm -rf build` |
| Write text into a file | `"hello" \| Out-File note.txt -Encoding utf8` | `echo "hello" > note.txt` |
| Append text to a file | `"more" \| Add-Content note.txt` | `echo "more" >> note.txt` |
| Open folder in file manager | `explorer .` (alias `ii .`) | `xdg-open .` (Linux) / `open .` (macOS) |

Deletion from the terminal does **not** go to the Recycle Bin or Trash. Double-check the path first.

## Searching

| Task | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| Find files by name | `Get-ChildItem -Recurse -Filter *.py` | `find . -name "*.py"` |
| Search text inside files | `Select-String -Path *.txt -Pattern "error"` | `grep "error" *.txt` |
| Search recursively | `Get-ChildItem -Recurse *.java \| Select-String "TODO"` | `grep -rn "TODO" --include="*.java" .` |
| Case-insensitive search | `Select-String` is case-insensitive by default | `grep -i "error" app.log` |
| Count lines | `(Get-Content file.txt).Count` | `wc -l file.txt` |
| Find where a command lives | `Get-Command python` | `which python3` |

## Pipes and redirection

| Task | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| Send output of one command into another | `Get-Process \| Sort-Object CPU` | `ps aux \| sort -k3` |
| Save output to a file (overwrite) | `dir > files.txt` | `ls > files.txt` |
| Append output to a file | `dir >> files.txt` | `ls >> files.txt` |
| Hide errors | `cmd 2>$null` | `cmd 2>/dev/null` |
| Filter rows | `... \| Where-Object { $_.Length -gt 1MB }` | `... \| grep pattern` |
| Pick first N results | `... \| Select-Object -First 5` | `... \| head -n 5` |
| Sort / unique | `... \| Sort-Object -Unique` | `... \| sort \| uniq` |

The big difference: bash pipes pass **text** between commands; PowerShell pipes pass **objects** with properties
(`Name`, `Length`, `CPU`...), which is why you can filter on `$_.Length` directly.

## Environment variables and PATH

| Task | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| Read a variable | `$env:JAVA_HOME` | `echo $JAVA_HOME` |
| Show PATH | `$env:PATH -split ';'` | `echo $PATH \| tr ':' '\n'` |
| Set for this session only | `$env:APP_MODE = "dev"` | `export APP_MODE=dev` |
| Add a folder to PATH (session) | `$env:PATH = "C:\tools\bin;$env:PATH"` | `export PATH="$HOME/tools/bin:$PATH"` |
| Set permanently (user) | `[Environment]::SetEnvironmentVariable("APP_MODE","dev","User")` | add `export APP_MODE=dev` to `~/.bashrc` (or `~/.zshrc`) |
| List all variables | `Get-ChildItem env:` | `env` (or `printenv`) |
| Run one command with a variable | `$env:DEBUG="1"; python app.py` | `DEBUG=1 python3 app.py` |

PATH separator: `;` on Windows, `:` on Linux/macOS. Path separator: `\` on Windows, `/` on Linux/macOS
(PowerShell also accepts `/`).

## Processes and ports

| Task | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| List running processes | `Get-Process` | `ps aux` (or `top`, `htop`) |
| Find a process by name | `Get-Process -Name java` | `pgrep -l java` or `ps aux \| grep java` |
| Stop a process by id | `Stop-Process -Id 4242` | `kill 4242` (force: `kill -9 4242`) |
| Which program uses port 8080? | `Get-NetTCPConnection -LocalPort 8080` | `lsof -i :8080` or `ss -ltnp \| grep 8080` |
| Stop the running command | Ctrl+C | Ctrl+C |

## Permissions and users

| Task | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| Who am I? | `whoami` | `whoami` |
| Show permissions | `Get-Acl file.txt` | `ls -l file.txt` |
| Make a script executable | not needed (`.ps1` run policy instead) | `chmod +x deploy.sh` |
| Allow local scripts to run | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` | not needed |
| Run as administrator / root | "Run as administrator" on the terminal icon | `sudo command` |
| Change file owner | `icacls` / Properties > Security | `sudo chown user:group file` |

## Network checks

| Task | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| Is a host reachable? | `Test-Connection example.com` (or `ping`) | `ping -c 4 example.com` |
| Look up DNS | `Resolve-DnsName example.com` | `nslookup example.com` or `dig example.com` |
| Is a port open? | `Test-NetConnection localhost -Port 8080` | `nc -zv localhost 8080` |
| Make an HTTP request | `Invoke-WebRequest https://example.com` or `curl.exe https://example.com` | `curl https://example.com` |
| Show my IP addresses | `ipconfig` | `ip addr` (Linux) / `ifconfig` (macOS) |

In Windows PowerShell 5.1 the word `curl` is an alias for `Invoke-WebRequest`; type `curl.exe` to get the real
curl that ships with Windows 10 and 11.

## Getting help

| Task | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| Help for a command | `Get-Help Copy-Item -Examples` | `man cp` or `cp --help` |
| Find a command by keyword | `Get-Command *process*` | `apropos process` |
| Repeat a previous command | Up arrow, or `Get-History` | Up arrow, or `history` |
| Search history | Ctrl+R | Ctrl+R |
| Autocomplete names | Tab | Tab |
