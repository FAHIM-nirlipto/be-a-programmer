---
title: Code Quality - ruff, black ও mypy
objectives:
  - linter, formatter ও type checker কী করে এবং টিমগুলো কেন এগুলো স্বয়ংক্রিয় করে তা ব্যাখ্যা করা।
  - ruff check, ruff format (অথবা black) ও mypy চালানো এবং তাদের আউটপুট পড়া।
  - pyproject.toml এ টুলগুলো configure করা এবং যুক্তিসঙ্গত rule set বেছে নেওয়া।
  - pre-commit hook ও CI দিয়ে যাচাইগুলো স্বয়ংক্রিয়ভাবে প্রয়োগ করা।
quiz:
  - question: formatter (black, ruff format) আর linter (ruff check) এর মূল পার্থক্য কী?
    options:
      - কোনো পার্থক্য নেই
      - formatter শুধু বিন্যাস বদলায় (স্পেস, লাইন ভাঙা, উদ্ধৃতি); linter সম্ভাব্য বাগ ও খারাপ অভ্যাস খুঁজে বের করে
      - linter আপনার টেস্ট চালায়
      - formatter type যাচাই করে
    explanation: formatter নির্দিষ্ট নিয়মে স্টাইল নতুন করে লেখে। linter অব্যবহৃত import, undefined নাম বা mutable default এর মতো সমস্যা রিপোর্ট করে।
  - question: Ruff এর B006 rule এই কোড নিয়ে সতর্ক করে। এটি কী প্রিন্ট করে?
    explanation: ডিফল্ট লিস্টটি define করার সময় একবারই তৈরি হয় এবং সব কলের মধ্যে শেয়ার হয় - এজন্যই B006 আছে।
  - question: "`ruff check --fix` কী করে?"
    options:
      - error থাকা ফাইল মুছে ফেলে
      - সমস্যা রিপোর্ট করে এবং যেসব সমাধান নিরাপদ সেগুলো স্বয়ংক্রিয়ভাবে প্রয়োগ করে
      - black এর মতো কোড format করে
      - review এর জন্য কোড upload করে
    explanation: অনেক rule এর (অব্যবহৃত import, import সাজানো, সহজ upgrade) নিরাপদ স্বয়ংক্রিয় সমাধান আছে।
  - question: "mypy জানাল: Item \"None\" of \"str | None\" has no attribute \"upper\"। সেরা সমাধান কী?"
    options:
      - "লাইনটিতে # type: ignore যোগ করা"
      - ".upper() কল করার আগে None এর case সামলানো (if value is None: ...)"
      - type hint মুছে ফেলা
      - mypy বন্ধ করে দেওয়া
    explanation: checker একটি আসল বাগের পথ খুঁজে পেয়েছে। যাচাই করে type সংকীর্ণ করুন; ignore কমেন্ট সমস্যা শুধু লুকায়।
  - question: শুধু নিজের মেশিনে না চালিয়ে pre-commit hook ও CI তে এই টুলগুলো চালানো হয় কেন?
    options:
      - পাইথনের জন্য এটি বাধ্যতামূলক
      - সবাই স্বয়ংক্রিয়ভাবে একই যাচাই পায়, তাই স্টাইল নিয়ে তর্ক ও সাধারণ বাগ কখনো code review পর্যন্ত পৌঁছায় না
      - এতে কোড দ্রুত চলে
      - নাহলে CI টেস্ট চালাতে পারে না
    explanation: স্বয়ংক্রিয়তা মান একরকম রাখে এবং reviewer দের ডিজাইন ও লজিকে মন দেওয়ার সুযোগ দেয়।
  - question: এই স্ক্রিপ্টটি F401 rule এর মতো import করা কিন্তু কখনো ব্যবহার না হওয়া নাম খোঁজে। এটি কী প্রিন্ট করে?
    explanation: sys.path এ sys ব্যবহার হয়েছে, os কখনো পড়া হয়নি। কোড parse হয় কিন্তু চলে না - "static" analysis বলতে এটিই বোঝায়।
  - question: একটি বড় পুরোনো প্রজেক্টে কড়া rule set চালু করলেন আর 3000 টি warning পেলেন। সবচেয়ে যুক্তিসঙ্গত পরিকল্পনা কী?
    options:
      - "3000 টি লাইনেই # noqa যোগ করা"
      - আসল বাগের ছোট একটি rule set (যেমন F ও B) দিয়ে শুরু করা, সেগুলো ঠিক করা, তারপর ধাপে ধাপে আরও rule যোগ করা
      - প্রজেক্ট থেকে linter সরিয়ে ফেলা
      - অন্য কেউ merge করার আগে একটি বিশাল commit এ সবকিছু ঠিক করা
    explanation: সবাই পরিষ্কার রাখে এমন ছোট একটি set প্রথম দিন থেকেই কাজে লাগে। উপেক্ষিত warning এর দেয়াল টিমকে টুলটি উপেক্ষা করতে শেখায়।
exercise:
  prompt: >
    কোডটি এক নজরে ঠিকই দেখায়, কিন্তু ruff তিনটি সমস্যা ধরবে: একটি mutable default argument (B006), == দিয়ে None এর সাথে
    তুলনা (E711) এবং একটি অব্যবহৃত import (F401)। এগুলো ঠিক করুন যাতে প্রোগ্রাম প্রত্যাশিত আউটপুট প্রিন্ট করে।
  hint: ডিফল্ট হিসেবে tags=None ব্যবহার করুন এবং None হলে ফাংশনের ভেতরে নতুন লিস্ট তৈরি করুন। `is None` দিয়ে তুলনা করুন। import টি সরিয়ে ফেলুন।
---

## কেন এটা গুরুত্বপূর্ণ

কোড যতবার লেখা হয় তার চেয়ে অনেক বেশিবার পড়া হয়। টিমে অসঙ্গত স্টাইল প্রতিটি code review কে উদ্ধৃতিচিহ্ন আর লাইন ভাঙা
নিয়ে বিতর্কে পরিণত করে, আর সাধারণ ভুল - একটি অব্যবহৃত import, কোনো এক branch এ কখনো define না হওয়া ভেরিয়েবল, একটি mutable
default argument - ফসকে যায়, কারণ মানুষ এগুলো ধরতে পটু নয়।

পেশাদার পাইথন টিম এই কাজগুলো টুলের হাতে দেয়:

* **formatter** সব কোডকে একই রকম দেখায় (স্টাইল নিয়ে আর তর্ক নেই),
* **linter** কোড না চালিয়েই বাগ ও খারাপ অভ্যাস ধরে,
* **type checker** আপনার type hint যাচাই করে।

নিয়োগকারী ম্যানেজাররা এটি খেয়াল করেন: configure করা linter, formatter, type checker ও CI badge সহ একটি portfolio repository
জানান দেয় যে মানুষটি টিমে কাজ করতে প্রস্তুত।

## সহজ ব্যাখ্যা

| টুল | কাজ | কমান্ড |
|---|---|---|
| **ruff** | খুব দ্রুত linter (flake8, isort, pyupgrade ও অনেক plugin এর বিকল্প) **এবং** formatter | `ruff check .` / `ruff format .` |
| **black** | আদি "আপসহীন" formatter; ruff format প্রায় হুবহু একই আউটপুট দেয় | `black .` |
| **mypy** | static type checker (pyright একটি বিকল্প) | `mypy src` |
| **pre-commit** | প্রতিটি `git commit` এর আগে টুলগুলো স্বয়ংক্রিয়ভাবে চালায় | `pre-commit install` |

সব টুলই তাদের setting পড়ে `pyproject.toml` থেকে, তাই configuration থাকে কোডের সাথেই।

Ruff এর rule এর code আছে: `F` (pyflakes - undefined নামের মতো আসল error), `E`/`W` (pycodestyle), `I` (import সাজানো), `B`
(bugbear - সম্ভাব্য বাগ), `UP` (pyupgrade - আধুনিক syntax), `SIM` (সরলীকরণ) এবং আরও অনেক।

## বাস্তব জীবনের উপমা

একটি পত্রিকা। **formatter** হলো layout বিভাগ: যে-ই লিখুক, প্রতিটি লেখা একই ফন্ট, কলামের প্রস্থ ও শিরোনামের স্টাইল পায়।
**linter** হলো copy editor, যিনি টাইপো, পুনরাবৃত্ত শব্দ ও তথ্যের ভুল ধরেন। **type checker** হলো fact-checker, যিনি যাচাই করেন
উদ্ধৃত প্রতিটি সংখ্যা তার উৎসের সাথে মেলে কিনা। খবর এখনো সাংবাদিকরাই লেখেন - কিন্তু ফন্ট নিয়ে তর্কে কেউ সময় নষ্ট করেন না,
আর পাঠকের কাছে ভুল কম পৌঁছায়।

## কোড উদাহরণ

অগোছালো কিন্তু "কাজ করে" এমন কোড (`report.py`):

```python
import os, sys
import json
from typing import Optional

def total(items, discount = 0, seen = []):
    for i in items:
        seen.append(i)
    if discount == None:
        discount = 0
    l = [i["price"] for i in items]
    return sum(l)*(1-discount)

def find(items, name) -> Optional[dict]:
    for i in items:
        if i["name"] == name: return i

print(total([{"name": "pen", "price": 10}], 0.1))
```

টুলগুলো যা বলে (সংক্ষেপিত):

```text
$ ruff check report.py --select F,E,B,UP,I,E741
report.py:1:1:   E401  Multiple imports on one line
report.py:1:1:   I001  Import block is un-sorted or un-formatted
report.py:1:8:   F401  `os` imported but unused
report.py:1:12:  F401  `sys` imported but unused
report.py:2:8:   F401  `json` imported but unused
report.py:5:39:  B006  Do not use mutable data structures for parameter defaults
report.py:8:20:  E711  Comparison to `None` should be `cond is None`
report.py:10:5:  E741  Ambiguous variable name: `l`
report.py:13:26: UP045 Use `X | None` for type annotations
report.py:15:29: E701  Multiple statements on one line (colon)
Found 10 errors. [*] 6 fixable with the `--fix` option.

$ mypy report.py --strict
report.py:5: error: Function is missing a type annotation
report.py:13: error: Missing return statement
```

`ruff check --fix`, `ruff format` চালিয়ে এবং বাকিটা হাতে ঠিক করার পর:

```python
from typing import Any


def total(items: list[dict[str, Any]], discount: float = 0.0) -> float:
    prices: list[float] = [item["price"] for item in items]
    return sum(prices) * (1 - discount)


def find(items: list[dict[str, Any]], name: str) -> dict[str, Any] | None:
    for item in items:
        if item["name"] == name:
            return item
    return None


print(total([{"name": "pen", "price": 10}], 0.1))
print(find([{"name": "pen", "price": 10}], "ink"))
```

`pyproject.toml` এর configuration ও pre-commit সেটআপ:

```toml
[tool.ruff]
line-length = 100
target-version = "py312"

[tool.ruff.lint]
select = ["E", "F", "W", "I", "B", "UP", "SIM"]

[tool.mypy]
python_version = "3.12"
strict = true
```

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/astral-sh/ruff-pre-commit
    rev: v0.13.0
    hooks:
      - id: ruff-check
        args: [--fix]
      - id: ruff-format
  - repo: https://github.com/pre-commit/mirrors-mypy
    rev: v1.18.2
    hooks:
      - id: mypy
```

```bash norun
python -m pip install ruff mypy pre-commit
ruff check .            # lint
ruff check . --fix      # lint and auto-fix safe issues
ruff format .           # format (or: black .)
mypy src                # type-check
pre-commit install      # run the hooks on every git commit
pre-commit run --all-files
```

## ধাপে ধাপে বিশ্লেষণ

1. `F401` অব্যবহৃত import, `I001` import এর ক্রম ও `E401` (এক লাইনে দুটি import) নিছক আবর্জনা; `--fix` এগুলো সরায় ও
   সাজায়। `E701` (এক লাইনে `if` ও তার body) formatter চালালেই উধাও হয়।
2. `B006` একটি **আসল বাগ**: `seen=[]` সব কলের মধ্যে শেয়ার হয়, তাই লিস্টটি চিরকাল বাড়তে থাকে। শিক্ষানবিশদের জন্য bugbear এর
   rule গুলোই সবচেয়ে মূল্যবান।
3. `E711`: `__eq__` override করা অবজেক্ট `== None` কে বোকা বানাতে পারে; `is None` সবসময় সঠিক।
4. `E741`: অনেক ফন্টে `l` দেখতে `1` ও `I` এর মতো। ভেতরে যা আছে সেই অনুযায়ী নাম দিন: `prices`।
5. `UP045`: পাইথন 3.10+ এ `Optional[dict]` এর বদলে `dict | None` লিখুন।
6. mypy এর "Missing return statement" দেখায় যে `find` শেষ পর্যন্ত গড়িয়ে গিয়ে অপ্রকাশিতভাবে `None` ফেরত দেয়। ঠিক করা সংস্করণ
   তার annotation অনুযায়ী স্পষ্টভাবে `None` ফেরত দেয়।
7. `[tool.ruff]` ও `[tool.mypy]` টেবিল setting গুলো version control এ রাখে। পরিমিত rule set দিয়ে শুরু করে ধীরে ধীরে বাড়ান;
   পুরোনো codebase এ একবারে সব চালু করলে হাজার হাজার warning আসে যা কেউ পড়ে না।
8. pre-commit সবার জন্য টুলের একই version চালায়। একই কমান্ড CI তেও চালান (যেমন একটি GitHub Actions job), যাতে যাচাই ছাড়া
   কিছু merge না হয়।

## আরেকটি উদাহরণ

linter কোনো জাদু নয়: এটি আপনার কোডকে একটি tree হিসেবে পড়ে এবং **না চালিয়েই** সন্দেহজনক আকৃতি খোঁজে। পাইথন standard `ast`
module দিয়ে সেই tree টি হাতে তুলে দেয়, তাই আপনি নিজেই দুই rule এর একটি linter বানিয়ে দেখতে পারেন ruff অনেক বড় পরিসরে কী
করে।

```python
import ast

SOURCE = '''
def add_tag(tag, tags=[]):
    if tag == None:
        return tags
    tags.append(tag)
    return tags
'''


def lint(source):
    findings = []
    for node in ast.walk(ast.parse(source)):
        if isinstance(node, ast.FunctionDef):
            for default in node.args.defaults:
                if isinstance(default, (ast.List, ast.Dict, ast.Set)):
                    findings.append((default.lineno, "B006 mutable default argument"))
        if isinstance(node, ast.Compare):
            for op, right in zip(node.ops, node.comparators):
                is_none = isinstance(right, ast.Constant) and right.value is None
                if isinstance(op, ast.Eq) and is_none:
                    findings.append((node.lineno, "E711 use 'is None'"))
    return sorted(findings)


for line, message in lint(SOURCE):
    print(f"line {line}: {message}")
print("findings:", len(lint(SOURCE)))
```

এখানে নতুন যা আছে:

* `ast.parse` source টেক্সটকে node এর একটি tree বানায়; `ast.walk` তার প্রতিটিতে যায়। `SOURCE` কখনো execute হয় না, তাই linter
  এমন কোডও যাচাই করতে পারে যা চালালে crash করত বা ফাইল মুছে দিত।
* প্রতিটি rule আসলে একটি pattern: "যে ফাংশনের default একটি list, dict বা set" এবং "যে `==` এর ডান পাশে `None`"।
* rule গুলো কাজ করে কাঠামোর উপর, টেক্সটের উপর নয়, তাই কমেন্ট বা স্ট্রিংয়ের ভেতরের `== None` রিপোর্ট হবে না।
* আউটপুট হলো `line 2: B006 mutable default argument`, `line 3: E711 use 'is None'` এবং `findings: 2`। (`SOURCE` এর 1 নম্বর
  লাইনটি শুরুর উদ্ধৃতির পরের ফাঁকা লাইন।)

## সাধারণ ভুলগুলো

* **formatter এর সাথে লড়াই** - হাতে কোড সারিবদ্ধ করা, যা পরের format রান বাতিল করে দেয়। formatter এর স্টাইল মেনে নিন।
* **ঠিক না করে চুপ করানো**: সবখানে `# noqa` ও `# type: ignore` ছিটানো। কদাচিৎ ব্যবহার করুন, নির্দিষ্ট code (`# noqa: E501`) ও
  কারণসহ।
* local ও CI তে **টুলের ভিন্ন version**, ফলে "আমার এখানে তো pass করে"। pre-commit ও dev dependency তে version pin করুন।
* ভিন্ন line length দিয়ে **black ও ruff format একসাথে চালানো** - তারা ঝগড়া করে। একটি formatter বেছে নিন।
* **পরিষ্কার lint কে সঠিকতার প্রমাণ ভাবা।** টুল কিছু শ্রেণির ভুল ধরে; আচরণ প্রমাণ করে টেস্ট।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথমটি Playground-এ করুন; বাকি দুটির জন্য venv এ ইনস্টল করা ruff ও mypy লাগে।

1. **একটি rule যোগ করুন।** `lint` বাড়িয়ে খালি `except:` (যে `ast.ExceptHandler` এর `type` হলো `None`) রিপোর্ট করান এবং ছোট
   একটি `try` ব্লকে টেস্ট করুন। *প্রত্যাশিত:* `except:` এর লাইনে একটি বাড়তি finding।
2. **ruff কে ঠিক করতে দিন।** শুধু `import os` থাকা একটি ফাইল save করে `ruff check file.py` চালান, তারপর `--fix` দিয়ে আবার।
   *প্রত্যাশিত:* প্রথমে একটি `F401` finding, তারপর `Found 1 error (1 fixed, 0 remaining).`
3. **type error ধরুন।** `def double(n: int) -> int: return n * 2` এবং তারপর `double("a")` লিখে `mypy` চালান।
   *প্রত্যাশিত:* argument 1 এর type `str`, যেখানে `int` প্রত্যাশিত - এমন একটি error, যদিও পাইথন নিজে লাইনটি কোনো অভিযোগ
   ছাড়াই চালাত।

টুল অভিযোগ করলে কোড বদলানোর আগে rule এর code পড়ুন এবং খুঁজে দেখুন rule টি কেন আছে।

## ছোট অ্যাসাইনমেন্ট

এই track থেকে আপনার সবচেয়ে বড় অনুশীলনটি নিন। উপরের `[tool.ruff]` ও `[tool.mypy]` অংশ একটি `pyproject.toml` এ যোগ করুন,
venv এ টুলগুলো ইনস্টল করে চালান। প্রতিটি টুল কয়টি সমস্যা পেল লিখে রাখুন, সেগুলো ঠিক করুন (আগে auto-fix, তারপর হাতে), এবং
pre-commit সেট আপ করুন। ইচ্ছে করে একটি অব্যবহৃত import যোগ করে commit করুন এবং দেখুন hook সেটি আটকায় বা ঠিক করে। শেষে তিনটি
কমান্ড একটি CI workflow ফাইলে যোগ করুন।

## সারসংক্ষেপ

* formatter (ruff format / black) স্টাইলের তর্ক শেষ করে; linter (ruff check) সম্ভাব্য বাগ ধরে; type checker (mypy) hint যাচাই
  করে।
* সবকিছু `pyproject.toml` এ configure করুন; `E, F, W, I, B, UP` এর মতো rule দিয়ে শুরু করুন।
* চুপ না করিয়ে ঠিক করুন; বিরক্তিকর অংশটা `--fix` সামলায়।
* pre-commit ও CI দিয়ে স্বয়ংক্রিয় করুন, যাতে প্রতিটি পরিবর্তন একইভাবে যাচাই হয়।
* এরপর: বারবার আসা ডিজাইন সমস্যার পরীক্ষিত সমাধান - পাইথনসুলভ উপায়ে **design pattern**।
