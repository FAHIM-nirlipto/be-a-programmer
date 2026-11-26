---
id: pip-venv-commands
title: pip and venv Command Reference
category: command-reference
tracks: [python, django, machine-learning, ai-engineering]
languages: [bash, powershell]
summary: Every everyday command for creating virtual environments and managing packages with pip, for Windows and macOS/Linux, with the mistakes each one prevents.
---
# pip and venv Command Reference

Use this page when you know *what* you want - "make a clean environment", "install exactly what production has",
"why can't Python find my package?" - and need the exact command. Everything uses `python -m ...` so the command
always belongs to the interpreter you are actually running.

> On Windows, `py` is the Python launcher (`py -3.13 -m venv .venv` picks a version). On macOS/Linux use `python3`
> until a venv is active; inside an active venv, plain `python` is correct everywhere.

## Create, activate, leave, delete

| Task | Windows (PowerShell) | macOS / Linux (bash/zsh) |
|---|---|---|
| Create a venv in `.venv` | `py -m venv .venv` | `python3 -m venv .venv` |
| Create with a specific Python | `py -3.12 -m venv .venv` | `python3.12 -m venv .venv` |
| Activate | `.venv\Scripts\Activate.ps1` | `source .venv/bin/activate` |
| Activate (cmd.exe) | `.venv\Scripts\activate.bat` | - |
| Run without activating | `.venv\Scripts\python app.py` | `.venv/bin/python app.py` |
| Leave the venv | `deactivate` | `deactivate` |
| Delete the venv | `Remove-Item -Recurse -Force .venv` | `rm -rf .venv` |

If PowerShell refuses to run `Activate.ps1` ("running scripts is disabled"), allow your own scripts once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

## Am I in the right environment?

```bash
python -c "import sys; print(sys.executable)"        # which interpreter runs
python -c "import sys; print(sys.prefix != sys.base_prefix)"   # True inside a venv
python -m pip --version                              # shows the pip AND the site-packages path it uses
```

`where python` (Windows) or `which python` (macOS/Linux) lists the candidates on your PATH.

## Installing and removing

| Task | Command |
|---|---|
| Install latest | `python -m pip install requests` |
| Exact version | `python -m pip install "requests==2.32.3"` |
| Range | `python -m pip install "django>=5.2,<6"` |
| Compatible release (2.32.x) | `python -m pip install "requests~=2.32.0"` |
| With extras | `python -m pip install "psycopg[binary]"` |
| Upgrade a package | `python -m pip install --upgrade requests` |
| Upgrade pip itself | `python -m pip install --upgrade pip` |
| Uninstall | `python -m pip uninstall requests` (add `-y` to skip the prompt) |
| From a requirements file | `python -m pip install -r requirements.txt` |
| Your project, editable | `python -m pip install -e .` |
| Your project with dev extras | `python -m pip install -e ".[dev]"` |
| From a local wheel | `python -m pip install dist/mytool-0.1.0-py3-none-any.whl` |
| From Git | `python -m pip install "git+https://github.com/org/repo.git@v1.2.0"` |

Always quote specifiers containing `<`, `>` or `[ ]` - shells treat those characters specially.

## Inspecting

| Task | Command |
|---|---|
| List installed packages | `python -m pip list` |
| Only outdated ones | `python -m pip list --outdated` |
| Details, dependencies and who needs it | `python -m pip show requests` |
| Check for broken requirements | `python -m pip check` |
| Exact snapshot of the environment | `python -m pip freeze` |
| Where would packages go? | `python -c "import sysconfig; print(sysconfig.get_paths()['purelib'])"` |
| Version from inside Python | `from importlib.metadata import version; version("requests")` |

## Requirements files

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

| Task | Command |
|---|---|
| Save an exact lock of everything | `python -m pip freeze > requirements-lock.txt` |
| Reproduce an environment exactly | `python -m pip install -r requirements-lock.txt` |
| Make the env match the lock (remove extras) | delete `.venv`, recreate, install from the lock |

Keep the hand-written list (direct dependencies, ranges) separate from the lock file (all packages, exact pins).
Tools such as `pip-tools` (`pip-compile`), `uv` and Poetry generate lock files for you.

## The "recreate from scratch" routine

When imports behave strangely or after big upgrades, rebuilding is faster than debugging:

```bash
deactivate                      # if active
rm -rf .venv                    # Windows: Remove-Item -Recurse -Force .venv
python3 -m venv .venv           # Windows: py -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements-dev.txt
python -m pip check
```

## Caches and offline installs

| Task | Command |
|---|---|
| Show pip's cache location | `python -m pip cache dir` |
| Clear the cache | `python -m pip cache purge` |
| Install ignoring the cache | `python -m pip install --no-cache-dir -r requirements.txt` |
| Download wheels for offline use | `python -m pip download -r requirements.txt -d wheels/` |
| Install offline from that folder | `python -m pip install --no-index --find-links wheels/ -r requirements.txt` |

## Error messages and what they mean

| Message | Usual cause | Fix |
|---|---|---|
| `ModuleNotFoundError: No module named 'x'` | package installed into another interpreter, or venv not active | activate the venv; `python -m pip install x`; check `sys.executable` |
| `error: externally-managed-environment` | installing into the system Python on modern Linux/macOS | create and use a venv |
| `ERROR: Could not find a version that satisfies the requirement x` | typo, wrong Python version, or no wheel for your platform | check the name on PyPI and `requires-python` |
| `ResolutionImpossible` / `x requires y<2, but you have y 2.1` | two packages need incompatible versions | relax or adjust your ranges; upgrade the package that pins too tightly |
| `Permission denied` / `Access is denied` | installing globally without rights, or a file locked by a running program | use a venv; close the program using the package |
| `pip` is not recognized | Scripts folder not on PATH | use `python -m pip` (or `py -m pip` on Windows) |

## Rules of thumb

* One venv per project, named `.venv`, listed in `.gitignore`.
* Always `python -m pip`, never a bare `pip` from somewhere on PATH.
* Never `sudo pip install` and never `--break-system-packages` - use a venv.
* Applications pin (lock file); libraries declare ranges.
* Point your editor at the venv (VS Code: *Python: Select Interpreter*).
