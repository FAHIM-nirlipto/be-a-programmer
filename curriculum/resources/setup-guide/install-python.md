---
id: install-python
title: Install Python 3.12+
category: setup-guide
tracks: [fundamentals, python, django, machine-learning, ai-engineering, qa-automation]
languages: [python, bash, powershell]
summary: Install Python 3.12 or newer on Windows, Linux or macOS, verify it, and create your first virtual environment.
---
# Install Python 3.12+

This academy uses **Python 3.12 or newer** (3.13 and 3.14 are fine too). Total time: about 10 minutes.

## Before you start: is it already installed?

```powershell
python --version     # Windows
```

```bash
python3 --version    # Linux / macOS
```

If you see `Python 3.12.x` or higher you can skip to *Create a virtual environment*. If you see 3.11 or older, or
"command not found", install a newer version below. On Windows, if typing `python` opens the Microsoft Store,
that is a placeholder shortcut, not a real installation.

## Windows

1. Go to python.org, open **Downloads**, and download the latest **Windows installer (64-bit)** for 3.12 or newer.
2. Run it. On the first screen tick **"Add python.exe to PATH"**. This is the most common thing people forget.
3. Click **Install Now** and wait for it to finish.
4. **Close and reopen** your terminal (PATH changes only reach new windows), then check:

   ```powershell
   python --version
   pip --version
   ```

Alternative: `winget install Python.Python.3.12` from PowerShell does the same thing.

The Windows installer also adds the `py` launcher: `py -3.12 main.py` runs a specific version when several are
installed.

## macOS

macOS may include an old system Python for its own tools - leave it alone and install your own:

* **Installer:** download the macOS universal installer from python.org and run it, **or**
* **Homebrew:** `brew install python@3.12`

Then check with `python3 --version`. On macOS and Linux the commands are usually `python3` and `pip3`.

## Linux

Ubuntu 24.04 ships Python 3.12; Debian 13 and recent Fedora ship 3.13. Make sure you also have `venv` and `pip`:

```bash
# Ubuntu / Debian
sudo apt update
sudo apt install python3 python3-venv python3-pip

# Fedora
sudo dnf install python3 python3-pip
```

Do **not** remove or replace the system Python on Linux - parts of the OS depend on it. If your distribution's
version is too old, install a newer one alongside it (for example with `pyenv` or the deadsnakes PPA on Ubuntu).

## Run your first program

Create a file `hello.py`:

```python
name = input("What is your name? ")
print(f"Hello, {name}! Python is working.")
```

Run it from the folder that contains it:

```bash
python hello.py      # Windows
python3 hello.py     # Linux / macOS
```

## Create a virtual environment (for every project)

A virtual environment is a private folder of packages for one project, so projects do not fight over versions.

| Step | Windows PowerShell | Linux/macOS bash |
|---|---|---|
| Create | `python -m venv .venv` | `python3 -m venv .venv` |
| Activate | `.venv\Scripts\Activate.ps1` | `source .venv/bin/activate` |
| Install a package | `pip install requests` | `pip install requests` |
| Save the list | `pip freeze > requirements.txt` | `pip freeze > requirements.txt` |
| Leave | `deactivate` | `deactivate` |

When the environment is active, your prompt shows `(.venv)` and `python` points inside it. Add `.venv/` to
`.gitignore` - commit `requirements.txt` instead.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `'python' is not recognized` (Windows) | Re-run the installer, choose *Modify*, enable "Add to PATH", reopen the terminal. |
| `Activate.ps1 cannot be loaded because running scripts is disabled` | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then try again. |
| `error: externally-managed-environment` when running `pip install` on Linux | You are installing into the system Python. Create and activate a virtual environment first. |
| `pip` installs packages but `python` cannot import them | `pip` belongs to a different Python. Use `python -m pip install ...` so both are the same. |
| Old version still shows after installing | Another Python appears earlier in PATH. Check with `Get-Command python` / `which -a python3`. |
