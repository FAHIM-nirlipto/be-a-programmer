---
title: pyproject.toml দিয়ে Packaging
objectives:
  - module, import package ও distribution package এর পার্থক্য ব্যাখ্যা করা।
  - "[build-system] ও [project] metadata, dependency ও optional dependency সহ একটি pyproject.toml লেখা।"
  - src layout ব্যবহার করা, editable mode এ ইনস্টল করা এবং একটি command-line entry point প্রকাশ করা।
  - python -m build দিয়ে wheel ও sdist বানানো এবং প্রকাশের আগে versioning বোঝা।
quiz:
  - question: প্রজেক্টের metadata ও build configuration রাখার আধুনিক মানসম্মত ফাইল কোনটি?
    options: ["শুধু setup.cfg", "pyproject.toml", "requirements.txt", "__init__.py"]
    explanation: PEP 517/518/621 pyproject.toml কে standard করেছে। setup.py/setup.cfg এখনো setuptools এর সাথে কাজ করে, তবে আর বাধ্যতামূলক নয়।
  - question: "`pip install -e .` কী করে?"
    options:
      - PyPI থেকে সর্বশেষ version ইনস্টল করে
      - প্রজেক্টটি editable mode এ ইনস্টল করে - পুনরায় ইনস্টল না করেই কোডের পরিবর্তন কার্যকর হয়
      - environment export করে
      - package টি encrypt করে
    explanation: editable install environment কে আপনার source ফোল্ডারের দিকে নির্দেশ করে, যা development এর সময় আদর্শ।
  - question: এটি কী প্রিন্ট করে?
    explanation: tomllib (3.11 থেকে standard library তে) TOML কে dict ও list এ parse করে।
  - question: '`[project.scripts] tidy = "tidy.cli:main"` কী তৈরি করে?'
    options:
      - tidy নামের একটি টেস্ট
      - tidy নামের একটি console command, যা tidy.cli module এর main ফাংশন কল করে
      - tidy নামের একটি package এর উপর dependency
      - একটি ডকুমেন্টেশন পেজ
    explanation: installer প্রতিটি entry point এর জন্য PATH এ একটি ছোট executable wrapper (tidy / tidy.exe) তৈরি করে।
  - question: অনেক প্রজেক্ট src/ layout ব্যবহার করে কেন?
    options:
      - PyPI এর জন্য এটি বাধ্যতামূলক
      - তাহলে টেস্ট চলে ইনস্টল করা package এর বিপরীতে, ভুলবশত path এ থাকা source ফোল্ডারের বিপরীতে নয়
      - এতে import দ্রুত হয়
      - ব্যবহারকারীর কাছ থেকে কোড লুকায়
    explanation: src/ থাকলে `import tidy` শুধু ইনস্টলের পরেই কাজ করে, ফলে packaging এর ভুল (ফাইল বাদ পড়া, ভুল package নাম) আগেভাগে ধরা পড়ে।
  - question: version নম্বর সাধারণ স্ট্রিং নয়। এটি কী প্রিন্ট করে?
    explanation: টেক্সট হিসেবে তুলনা করলে "1.9.0" হারিয়ে দেয় "1.10.0" কে, কারণ "9" অক্ষরটি "1" এর চেয়ে বড়। সংখ্যায় ভাগ করলে (1, 10, 0) হয় (1, 9, 0) এর চেয়ে বড় - pip ও PyPI এভাবেই MAJOR.MINOR.PATCH version সাজায়।
  - question: "আপনি `pip install -e .` দিয়ে প্রজেক্ট ইনস্টল করে তারপর `[project.scripts]` এ একটি নতুন command যোগ করলেন। কোডের পরিবর্তন সাথে সাথে কাজ করে, কিন্তু নতুন command টি \"not found\"। কেন?"
    options:
      - editable install কখনোই console command সমর্থন করে না
      - editable mode source কোড link করে, কিন্তু entry point ও dependency এর মতো metadata শুধু ইনস্টলের সময় পড়া হয় - আবার pip install -e . চালান
      - command টি শুধু PyPI তে প্রকাশের পরেই থাকে
      - ফাংশনটির নাম বদলে main রাখতে হবে
    explanation: .py ফাইলের পরিবর্তন সাথে সাথে কার্যকর, কারণ environment src/ এর দিকে নির্দেশ করে। wrapper executable ও dependency তালিকা তৈরি হয় pip ইনস্টল করার সময় pyproject.toml থেকে, তাই pyproject.toml বদলালে আবার ইনস্টল করতে হয়।
exercise:
  prompt: >
    `tomllib` দিয়ে `pyproject` স্ট্রিংটি পড়ুন। প্রজেক্টের নাম ও version `name==version` আকারে প্রিন্ট করুন, তারপর
    প্রতিটি runtime dependency আলাদা লাইনে `- ` দিয়ে শুরু করে, তারপর console command গুলো `cmd -> target` আকারে।
  hint: data = tomllib.loads(pyproject); তারপর data["project"]["dependencies"] এবং data["project"]["scripts"].items()।
---

## কেন এটা গুরুত্বপূর্ণ

এতদিন আপনার প্রজেক্ট ছিল `.py` ফাইলের ফোল্ডার, যা `python main.py` দিয়ে চালাতেন। এটি আর চলে না যখন: সহকর্মীকে আপনার
টুলটি ইনস্টল করতে হবে, অন্য প্রজেক্ট আপনার কোড পুনঃব্যবহার করতে চায়, আপনি `tidy --help` এর মতো একটি আসল command চান, অথবা
PyPI তে প্রকাশ করতে চান। **Packaging** কোডের একটি ফোল্ডারকে এমন কিছুতে পরিণত করে যা `pip` ইনস্টল করতে পারে, যাতে থাকে
ঘোষিত dependency, একটি version নম্বর ও entry point।

এটি import নিয়ে সবচেয়ে সাধারণ পেশাদার মাথাব্যথাও সারায়: প্রজেক্ট একবার ইনস্টল হলে (এমনকি editable mode এও)
`import mypackage` স্ক্রিপ্ট, টেস্ট, notebook ও CI - সবখানে একইভাবে কাজ করে, `sys.path` নিয়ে কোনো কারসাজি ছাড়াই।

## সহজ ব্যাখ্যা

তিনটি শব্দ মানুষ গুলিয়ে ফেলে:

* **Module** - একটি `.py` ফাইল (`cli.py`)।
* **Import package** - module এর একটি ফোল্ডার যা আপনি import করেন (`__init__.py` সহ `tidyfiles/`)।
* **Distribution package** - ইনস্টলযোগ্য archive যা pip ডাউনলোড করে (`tidyfiles-0.3.1-py3-none-any.whl`)। PyPI তে
  "package" বলতে এটিই বোঝায়।

`pyproject.toml` হলো একটি মাত্র configuration ফাইল যা আপনার distribution এর বর্ণনা দেয়:

* `[build-system]` - কোন **build backend** আপনার source কে wheel বানাবে (`hatchling`, `setuptools`, `flit-core`,
  `pdm-backend`, `uv_build`...)।
* `[project]` - নাম, version, বিবরণ, পাইথন version, dependency, author, license, entry point।
* `[tool.*]` - একই ফাইলে অন্য টুলের setting (ruff, pytest, mypy)।

**wheel** (`.whl`) হলো ইনস্টলের জন্য তৈরি একটি zip; **sdist** (`.tar.gz`) হলো source archive।

## বাস্তব জীবনের উপমা

আপনার কোড হলো ঘরে রান্না করা খাবার। `python main.py` চালানো মানে নিজের রান্নাঘরে বসে খাওয়া। packaging মানে সেটিকে
supermarket এর তাকের জন্য সিল করা, label লাগানো পণ্যে পরিণত করা: label এ (`[project]` metadata) থাকে নাম, version আর
উপকরণ (dependency), আর লেখা থাকে কোন চুলা লাগবে (`requires-python`); কারখানা (`build backend`) সেটিকে মানসম্মত পাত্রে (wheel)
সিল করে; আর বাক্সের গায়ের নির্দেশনা (`[project.scripts]`) ক্রেতাকে ঠিক বলে দেয় কীভাবে গরম করতে হবে (command line এ `tidy`)।

## ছবিতে ব্যাখ্যা

```text
 tidyfiles/                       python -m build
 +-- pyproject.toml   ----------> dist/tidyfiles-0.3.1-py3-none-any.whl  --pip install--> site-packages/tidyfiles/
 +-- README.md                    dist/tidyfiles-0.3.1.tar.gz                             Scripts/tidy(.exe)
 +-- src/
 |   +-- tidyfiles/
 |       +-- __init__.py
 |       +-- core.py
 |       +-- cli.py   (def app(): ...)
 +-- tests/
     +-- test_core.py
```

## কোড উদাহরণ

একটি সম্পূর্ণ `pyproject.toml`:

```toml
[build-system]
requires = ["hatchling>=1.25"]
build-backend = "hatchling.build"

[project]
name = "tidyfiles"
version = "0.3.1"
description = "Sort a messy folder into tidy sub-folders by file type."
readme = "README.md"
requires-python = ">=3.12"
license = "MIT"
authors = [{ name = "Rina Akter", email = "rina@example.com" }]
dependencies = [
    "rich>=13",
]

[project.optional-dependencies]
dev = ["pytest>=8", "ruff", "mypy"]

[project.scripts]
tidy = "tidyfiles.cli:main"

[tool.pytest.ini_options]
testpaths = ["tests"]

[tool.ruff]
line-length = 100
```

entry point যে কোডটি কল করে:

```python norun
# src/tidyfiles/cli.py
import argparse
from tidyfiles.core import plan_moves


def main() -> None:
    parser = argparse.ArgumentParser(prog="tidy", description="Tidy a folder.")
    parser.add_argument("folder")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    for src, dst in plan_moves(args.folder):
        print(f"{src} -> {dst}" if args.dry_run else f"moved {src}")
```

develop, টেস্ট ও build:

```bash norun
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"                     # editable install + dev extras
tidy --help                                           # the entry point now exists
python -m pytest
python -m pip install build
python -m build                                       # creates dist/*.whl and dist/*.tar.gz
python -m pip install dist/tidyfiles-0.3.1-py3-none-any.whl   # try it in a fresh venv
# publishing (optional): python -m pip install twine && twine upload --repository testpypi dist/*
```

আপনার package রানটাইমে নিজের metadata পড়তে পারে:

```python
from importlib.metadata import version, PackageNotFoundError

try:
    print("tidyfiles", version("tidyfiles"))
except PackageNotFoundError:
    print("tidyfiles is not installed in this environment")
```

## ধাপে ধাপে বিশ্লেষণ

1. `[build-system]` pip ও `build` কে বলে কোন backend ডাউনলোড করে একটি আলাদা build environment এ রাখতে হবে। hatchling আপনাকে
   নিজে ইনস্টল করতে হয় না।
2. `[project]` মেনে চলে PEP 621, তাই প্রতিটি আধুনিক backend এ একই key কাজ করে। `name` হলো distribution নাম (যা আপনি
   `pip install` করেন); import নাম হলো `src/` এর নিচের ফোল্ডার। বিভ্রান্তি এড়াতে দুটি কাছাকাছি রাখুন।
3. `requires-python` আপনি যে পাইথন version সমর্থন করেন না সেখানে pip কে আপনার package ইনস্টল করা থেকে বিরত রাখে।
4. `dependencies` রানটাইমের চাহিদা তালিকা করে **range** দিয়ে, হুবহু pin দিয়ে নয় - ব্যবহারকারীর environment এ আপনার
   package কে অন্য package এর সাথে একসাথে থাকতে হবে। হুবহু version pin করুন অ্যাপ্লিকেশনের lock ফাইলে।
5. `[project.optional-dependencies]` extra সংজ্ঞায়িত করে: `pip install "tidyfiles[dev]"` টেস্ট ও lint টুল যোগ করে।
6. `[project.scripts]` `tidy` command কে `tidyfiles.cli:main` এর সাথে জোড়ে। ইনস্টলের সময় pip venv এর `bin`/`Scripts`
   ফোল্ডারে একটি `tidy` executable তৈরি করে।
7. `pip install -e ".[dev]"` **editable** mode এ ইনস্টল করে: environment `src/` এর দিকে নির্দেশ করে, তাই পরিবর্তন সাথে সাথে
   কার্যকর।
8. `python -m build` `dist/` এ একটি wheel ও একটি sdist তৈরি করে। একটি নতুন venv এ wheel টি ইনস্টল করাই কোনো ফাইল বাদ
   পড়েনি তা যাচাইয়ের সেরা পরীক্ষা।
9. version নম্বর মেনে চলে `MAJOR.MINOR.PATCH`। প্রতিটি release এর আগে বাড়ান; PyPI কখনো একই version আবার upload করতে দেয়
   না।

## আরেকটি উদাহরণ

release এর আগে টিমগুলো `pyproject.toml` এর উপর ছোট একটি "pre-flight" স্ক্রিপ্ট চালায়। এটি ভিন্ন একটি প্রজেক্ট পরিদর্শন করে -
যা **setuptools** backend ব্যবহার করে - এবং release এর তিনটি প্রশ্নের উত্তর দেয়: ব্যবহারকারী কী নাম টাইপ করবে, dependency
গুলো কি যুক্তিসঙ্গতভাবে ঘোষিত, আর পরের version নম্বর কী?

```python
import tomllib

PYPROJECT = """
[build-system]
requires = ["setuptools>=77"]
build-backend = "setuptools.build_meta"

[project]
name = "Invoice_Tools"
version = "1.4.9"
requires-python = ">=3.11"
dependencies = ["requests>=2.31,<3", "rich==13.7.1", "click"]
"""


def bump(version: str, part: str) -> str:
    major, minor, patch = (int(n) for n in version.split("."))
    if part == "major":
        return f"{major + 1}.0.0"
    if part == "minor":
        return f"{major}.{minor + 1}.0"
    return f"{major}.{minor}.{patch + 1}"


project = tomllib.loads(PYPROJECT)["project"]
pip_name = project["name"].lower().replace("_", "-")
print("pip name:", pip_name, "| import name:", pip_name.replace("-", "_"))

for dep in project["dependencies"]:
    if "==" in dep:
        print("WARNING exact pin:", dep)
    elif not any(op in dep for op in (">=", "<", "~=")):
        print("WARNING no version range:", dep)

for part in ("patch", "minor", "major"):
    print(f"{part:5} -> {bump(project['version'], part)}")
print("scripts:", project.get("scripts", "none - no console command will be created"))
```

এখানে নতুন যা আছে:

* **অন্য backend, একই `[project]` টেবিল।** hatchling উদাহরণ থেকে শুধু `[build-system]` এর দুটি লাইন আলাদা - PEP 621
  standard এর মূল উদ্দেশ্যই এটি।
* **নাম normalisation।** package index `Invoice_Tools`, `invoice-tools` ও `INVOICE.TOOLS` কে একই প্রজেক্ট ধরে, তাই স্ক্রিপ্ট
  প্রিন্ট করে `pip name: invoice-tools | import name: invoice_tools`। `pip install` এ hyphen ঠিক আছে, কিন্তু `import` এ
  কখনো থাকতে পারে না, এজন্যই দুটি নাম আলাদা।
* **dependency পর্যালোচনা।** `requests>=2.31,<3` একটি সুস্থ range। `rich==13.7.1` হুবহু pin আর `click` এর কোনো lower bound ই
  নেই, তাই স্ক্রিপ্ট প্রিন্ট করে `WARNING exact pin: rich==13.7.1` ও `WARNING no version range: click`।
* **version বাড়ানোর নিয়ম।** PATCH বাগ ঠিক করার জন্য, MINOR পুরোনোর সাথে সামঞ্জস্যপূর্ণ নতুন feature এর জন্য (PATCH 0 হয়ে
  যায়), MAJOR ভাঙন ঘটানো পরিবর্তনের জন্য (MINOR ও PATCH রিসেট হয়)। আউটপুট হলো `patch -> 1.4.10`, `minor -> 1.5.0`,
  `major -> 2.0.0` - খেয়াল করুন `1.4.10`, `1.5.0` নয়: প্রতিটি অংশ একটি সংখ্যা, একটি অঙ্ক নয়।
* **টেবিল না থাকা কোনো error নয়।** কোনো `[project.scripts]` নেই, তাই `project.get("scripts", ...)` `KeyError` না তুলে প্রিন্ট
  করে `scripts: none - no console command will be created`।

## সাধারণ ভুলগুলো

* **`[build-system]` ভুলে যাওয়া** - pip পুরোনো setuptools আচরণে ফিরে যায় এবং বিভ্রান্তিকর ফলাফল আসে।
* **distribution নাম ও import নামের** অমিল: `pip install tidy-files` কিন্তু `import tidyfiles`। সচেতনভাবে বেছে নিন এবং লিখে
  রাখুন।
* flat layout ব্যবহার করে **ইনস্টল না করেই টেস্ট করা**; টেস্ট ফোল্ডার থেকে import করে pass করে, কিন্তু build করা wheel এ
  module অনুপস্থিত থাকে। `src/` layout ও একটি ইনস্টল এটি ধরে ফেলে।
* **library র `dependencies` এ হুবহু version pin করা**, যা প্রতিটি ব্যবহারকারীর জন্য সংঘাত তৈরি করে।
* **`__init__.py` বা data ফাইল না থাকা**, ফলে wheel ইনস্টল হয় কিন্তু import fail করে। wheel পরিদর্শন করুন (`unzip -l`) অথবা
  একটি নতুন venv এ ইনস্টল করুন।
* package ফোল্ডারের ভেতরে ছিল বলে **secret বা বিশাল ফাইল প্রকাশ করে ফেলা।** sdist এর বিষয়বস্তু যাচাই করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মেলান।

1. **environment কে জিজ্ঞেস করুন।** `importlib.metadata.version` দিয়ে `pip` এর ইনস্টল করা version প্রিন্ট করুন, তারপর
   `no-such-package-xyz` নামটি দিয়ে চেষ্টা করুন এবং `PackageNotFoundError` উঠলে `not installed` প্রিন্ট করুন। *প্রত্যাশিত:*
   version নম্বরসহ একটি লাইন (যেমন `26.2.1` - আপনারটি ভিন্ন হতে পারে), তারপর `not installed`।
2. **extra গুনুন।** `dev = ["pytest>=8", "ruff"]` ও `docs = ["mkdocs"]` থাকা `[project.optional-dependencies]` সহ একটি TOML
   স্ট্রিং ভেরিয়েবলে রাখুন। `tomllib.loads` দিয়ে parse করে প্রতিটি extra ও তাতে থাকা package এর সংখ্যা প্রিন্ট করুন।
   *প্রত্যাশিত:* `dev: 2` এবং `docs: 1`।
3. **version ঠিকভাবে সাজান।** `["2.0.0", "1.10.3", "1.9.12", "1.10.0"]` পুরোনো থেকে নতুন ক্রমে সাজান। সাধারণ `sorted()` ভুল
   ক্রম দেয়; এমন একটি `key` ব্যবহার করুন যা প্রতিটি version কে পূর্ণসংখ্যার tuple বানায়।
   *প্রত্যাশিত:* `['1.9.12', '1.10.0', '1.10.3', '2.0.0']`।

কোনো `tomllib` কল `TOMLDecodeError` দিয়ে fail করলে message এর লাইন নম্বরটি পড়ুন - প্রায় সবসময়ই TOML টেক্সটে একটি
উদ্ধৃতিচিহ্ন বা শেষের bracket বাদ পড়েছে।

## ছোট অ্যাসাইনমেন্ট

আপনার আগের কোনো একটি প্রজেক্ট (যেমন CLI task manager) package করুন। কোড `src/<name>/` এ সরান, hatchling, একটি
`requires-python`, একটি dependency ও একটি `dev` extra সহ `pyproject.toml` লিখুন, এবং একটি console script যোগ করুন।
editable ইনস্টল করুন, যেকোনো ফোল্ডার থেকে command টি চালান, টেস্ট চালান, তারপর একটি wheel build করে **দ্বিতীয় একটি নতুন
venv** এ ইনস্টল করে প্রমাণ করুন যে package টি সম্পূর্ণ। `importlib.metadata.version` দিয়ে version প্রিন্ট করুন।

## সারসংক্ষেপ

* `pyproject.toml` এ থাকে `[build-system]` (backend), `[project]` (metadata, dependency, script) ও `[tool.*]`।
* `src/` layout ব্যবহার করুন, develop করার সময় `pip install -e ".[dev]"`, আর command এর জন্য `[project.scripts]`।
* `python -m build` wheel ও sdist তৈরি করে; প্রকাশের আগে পরিষ্কার venv এ টেস্ট করুন।
* library dependency range ঘোষণা করে; অ্যাপ্লিকেশন lock ফাইল দিয়ে pin করে।
* এরপর: **ruff, black ও mypy** দিয়ে কোডকেই স্বয়ংক্রিয়ভাবে পরিচ্ছন্ন রাখা।
