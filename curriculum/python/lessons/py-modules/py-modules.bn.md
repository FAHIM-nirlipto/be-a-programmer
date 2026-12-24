---
title: "Module ও Package - কোডকে একাধিক ফাইলে ভাগ করা"
objectives:
  - "বিভিন্ন স্টাইলে (import x, from x import y, as) standard library-র module import করা।"
  - "নিজের কোডকে module ও package-এ ভাগ করা এবং একটি থেকে অন্যটিতে import করা।"
  - "if __name__ == \"__main__\" কী করে এবং script কেন এটি ব্যবহার করে তা ব্যাখ্যা করা।"
  - "ModuleNotFoundError, ImportError ও circular import-এর কারণ নির্ণয় করা।"
quiz:
  - question: main.py-এর পাশে text_utils.py নামে একটি ফাইল আছে। main.py-এর কোন লাইনটি তার slugify ফাংশন import করে?
    options:
      - "import text_utils.py"
      - "from text_utils import slugify"
      - "from text-utils import slugify"
      - "include text_utils"
    explanation: "Module-এর নাম হলো .py ছাড়া ফাইলের নাম। যে module import করবেন তার নামে hyphen চলে না।"
  - question: অন্য ফাইল থেকে import হওয়া একটি module-এর ভেতরে __name__ এর মান কী?
    options: ["\"__main__\"", "module-টির নিজের নাম, যেমন \"text_utils\"", "None", "\"import\""]
    explanation: "__name__ কেবল আপনার সরাসরি রান করা ফাইলেই \"__main__\" হয়। Import করা module-এ এটি module-এর নাম।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "sqrt সবসময় float রিটার্ন করে। যেসব integer-এর গড় পূর্ণভাবে ভাগ যায়, mean সেখানে int দেয় (15 / 3 = 5)।"
  - question: "`from math import squareroot` থেকে কোন এররটি পাবেন?"
    options: ["ModuleNotFoundError", "ImportError: cannot import name 'squareroot'", "NameError", "SyntaxError"]
    explanation: "math module-টি আছে, তাই এটি ModuleNotFoundError নয় - কিন্তু এতে squareroot নামে কিছু নেই, তাই import নিজেই ImportError দিয়ে ব্যর্থ হয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "as একই ফাংশন অবজেক্টকে দ্বিতীয় একটি নাম দেয়, তাই down আর math.floor অভিন্ন।"
  - question: "একটি module তার top level-এ \"loading\" প্রিন্ট করে। চলমান প্রোগ্রামের দুটি ভিন্ন ফাইল সেটি import করে। \"loading\" কতবার প্রিন্ট হবে?"
    options:
      - "দুবার, প্রতিটি import করা ফাইলের জন্য একবার"
      - "একবার, কারণ প্রথম import-এর পর module-টি sys.modules-এ cache হয়ে থাকে"
      - "কখনোই না, কারণ import নীরব থাকে"
      - "সেখান থেকে ব্যবহার করা প্রতিটি ফাংশনের জন্য একবার"
    explanation: "প্রথম import ফাইলটি execute করে module অবজেক্টটি রেখে দেয়; পরের প্রতিটি import সেই একই অবজেক্ট পায়।"
exercise:
  prompt: >
    হাতে লেখা কোডের বদলে standard library ব্যবহার করুন: 2-এর বর্গমূল 3 দশমিকে round করে এবং নির্দিষ্ট তারিখ 2026-11-19-এর
    বারের নাম, একটি স্পেস দিয়ে আলাদা করে প্রিন্ট করুন: `1.414 Thursday`।
  hint: "সংখ্যাটির জন্য math.sqrt ও round(x, 3); বারের নামের জন্য datetime.date(2026, 11, 19).strftime(\"%A\")।"
---

## কেন এটা গুরুত্বপূর্ণ

2,000 লাইনের একটিমাত্র ফাইল যন্ত্রণাদায়ক: ঘোরাফেরা করা কঠিন, পুনর্ব্যবহার অসম্ভব, আর কয়েকজন একসাথে কাজ করলে
merge conflict-এর উৎস। বাস্তব প্রজেক্ট কোডকে **module** (ফাইল) ও **package**-এ (module-এর ফোল্ডার) ভাগ করে, প্রত্যেকটির
একটি করে স্পষ্ট দায়িত্ব। পাইথনের বিশাল **standard library** আর PyPI-র 500,000-এরও বেশি package-ও এই একই `import`
ব্যবস্থার মাধ্যমে ব্যবহার করা হয়। আপনার প্রজেক্টে একটির বেশি ফাইল হওয়ার মুহূর্ত থেকেই import - এবং তার থেকে আসা
এররগুলো - বোঝা অপরিহার্য।

## সহজ ব্যাখ্যা

**Module** হলো স্রেফ একটি `.py` ফাইল। তার নাম হলো `.py` ছাড়া ফাইলের নাম। সেই ফাইলের top level-এ যা কিছু ডিফাইন করা
থাকে - ফাংশন, ক্লাস, constant - অন্য ফাইল তা import করতে পারে।

Import-এর স্টাইল:

```python norun
import math                       # use as math.sqrt(2)
import datetime as dt             # alias: dt.date.today()
from pathlib import Path          # import one name: Path("notes.txt")
from statistics import mean, median
```

`import module` বা `from module import name` বেছে নিন। `from module import *` এড়িয়ে চলুন - এটি আপনার ফাইলে অজানা
নাম ঢেলে দেয় এবং কোনটি কোথা থেকে এসেছে তা লুকিয়ে ফেলে।

**Package** হলো module-এর একটি ফোল্ডার, সাধারণত একটি `__init__.py` ফাইলসহ:

```text
shop/
    main.py
    shop/
        __init__.py
        pricing.py      -> from shop.pricing import add_vat
        inventory.py    -> from shop import inventory
```

**পাইথন কোথায় খোঁজে?** ক্রম অনুযায়ী: আপনি যে script চালিয়েছেন তার ফোল্ডার, তারপর `PYTHONPATH` environment variable-এর
ফোল্ডারগুলো, তারপর standard library ও ইনস্টল করা package (`site-packages`)। তালিকাটি `sys.path`-এ দেখা যায়।

**`__name__`**: প্রতিটি module-এ এই ভেরিয়েবলটি থাকে। কোনো ফাইল সরাসরি রান করলে তার `__name__` হয় `"__main__"`; import
করা হলে `__name__` হয় module-এর নাম। তাই এই guard-টির অর্থ "ফাইলটি script হিসেবে execute হলেই কেবল এটি চালাও, import
হলে নয়":

```python norun
def main():
    ...

if __name__ == "__main__":
    main()
```

**একটি module একবারই চলে।** প্রথম `import` ফাইলটি execute করে module অবজেক্টটি `sys.modules`-এ cache করে; পরের
import-গুলো সেটিই আবার ব্যবহার করে।

## বাস্তব জীবনের উপমা

একটি রেস্তোরাঁর রান্নাঘরের কথা ভাবুন। একজন শেফ সব না করে সেখানে আছে পেস্ট্রি স্টেশন, গ্রিল স্টেশন ও সালাদ স্টেশন
(module)। প্রধান শেফ (main.py) তাদের ডাকেন: "গ্রিল, আমাকে দুটি steak দাও"। Package হলো "desserts"-এর মতো একটি গোটা
বিভাগ, যার ভেতরে কয়েকটি স্টেশন। Standard library হলো রেস্তোরাঁর আগে থেকেই থাকা সরঞ্জাম, আর PyPI package হলো কিনে আনা
যায় এমন বিশেষ যন্ত্র। `__main__` guard হলো একটি স্টেশনের নিজস্ব অনুশীলন, যা কেবল স্টেশনটি একা পরীক্ষা করার সময় চলে,
রাতের খাবার পরিবেশনের সময় নয়।

## ছবিতে ব্যাখ্যা

```text
  project/
  |-- main.py              import pricing          ->  looks in project/ first
  |-- pricing.py           def add_vat(p): ...
  `-- utils/
      |-- __init__.py
      `-- text.py          from utils.text import slugify

  python main.py
      __name__ in main.py     == "__main__"
      __name__ in pricing.py  == "pricing"
```

## কোড উদাহরণ

Standard library-র module যেকোনো একক ফাইলেই কাজ করে, তাই এই উদাহরণটি যেমন আছে তেমনই চলে:

```python
import math
import random
from collections import Counter
from datetime import date, timedelta
from pathlib import Path
import json as js


def main() -> None:
    print("pi to 4 places:", round(math.pi, 4))
    print("ceil / floor:", math.ceil(4.2), math.floor(4.8))

    random.seed(42)                       # reproducible "random" numbers
    print("dice:", [random.randint(1, 6) for _ in range(5)])

    deadline = date(2026, 11, 19) + timedelta(days=10)
    print("deadline:", deadline.isoformat())

    print(Counter("mississippi").most_common(1))
    print("this file is called:", Path(__file__).name)
    print(js.dumps({"module": __name__}))


if __name__ == "__main__":
    main()
```

দুই ফাইলের একটি প্রজেক্ট দেখতে এমন (playground-এ চেষ্টা করতে multi-file চ্যালেঞ্জগুলো ব্যবহার করুন):

```python norun
# pricing.py
VAT_RATE = 0.15

def add_vat(price: float) -> float:
    return round(price * (1 + VAT_RATE), 2)

if __name__ == "__main__":
    # quick self-test, runs only with: python pricing.py
    assert add_vat(100) == 115.0
    print("pricing OK")
```

```python norun
# main.py
from pricing import add_vat, VAT_RATE

print(f"VAT {VAT_RATE:.0%}:", add_vat(200))
```

## ধাপে ধাপে বিশ্লেষণ

1. `import math` module অবজেক্ট `math` কে ব্যবহারযোগ্য করে; আপনি তার মাধ্যমে `math.ceil(...)` কল করেন। এই prefix
   পাঠককে ঠিক বলে দেয় ফাংশনটি কোথায় থাকে।
2. `random.seed(42)` generator-এর শুরুর বিন্দু স্থির করে, তাই "random" ছক্কার ফল প্রতিবার একই - টেস্ট ও উদাহরণের জন্য
   দরকারি।
3. `from datetime import date, timedelta` দুটি নাম সরাসরি import করে, তাই prefix ছাড়াই `date(...)` লেখা যায়।
4. `import json as js` একটি alias তৈরি করে। প্রচলিত alias (`import numpy as np`) হলো রীতি - সেগুলো মানুন, কিন্তু অদ্ভুত
   নতুন alias বানাবেন না।
5. `__file__` হলো বর্তমান module-এর path; `Path(__file__).name` কেবল ফাইলের নামটি দেয়।
6. ফাইলটি সরাসরি রান করা হয়েছে বলে `__name__` হলো `"__main__"`, guard সত্য হয় এবং `main()` চলে।
7. দুই ফাইলের প্রজেক্টে `python main.py` চালালে `pricing` import হয়, যা `pricing.py` একবার execute করে। সেখানে তার guard
   মিথ্যা (`__name__ == "pricing"`), তাই self-test চলে না। সরাসরি `python pricing.py` চালালে বরং self-test-টি চলে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে ডিস্কে আগে থেকেই থাকা standard library-র module ব্যবহার হয়েছে। একটি import আসলে কী করে তা দেখতে এই
প্রোগ্রামটি **হাতে একটি module অবজেক্ট বানায়**, `sys.modules`-এ নথিভুক্ত করে, তারপর import করে - সবই এক ফাইলে। `import`
কী cache করে তাও এতে দেখা যায়।

```python
import sys
import types

source = """
print("running body of", __name__)
RATE = 0.15

def add_vat(price):
    return round(price * (1 + RATE), 2)
"""

module = types.ModuleType("pricing")
sys.modules["pricing"] = module        # register it before running its code
exec(source, module.__dict__)          # this is roughly what import does with a file

import pricing
from pricing import add_vat, RATE
import pricing as again

print(add_vat(200), again is pricing)

pricing.RATE = 0.05
print(add_vat(200), RATE)
print([name for name in dir(pricing) if not name.startswith("_")])
```

এখানে নতুন যা আছে:

* **Body একবারই চলে।** তিনটি `import` statement থাকলেও `running body of pricing` প্রিন্ট হয় একবার: প্রতিটি
  `sys.modules`-এ `"pricing"` খুঁজে পেয়ে সেই অবজেক্টই ব্যবহার করে।
* **Module হলো namespace-সহ একটি অবজেক্ট।** তার top-level নামগুলো থাকে `module.__dict__`-এ, তাই `dir` দেখায়
  `['RATE', 'add_vat']`।
* **`as` কেবল একই অবজেক্টকে দ্বিতীয় একটি নাম দেয়**, তাই পরের লাইন `230.0 True`।
* **`from m import name` import-এর মুহূর্তের reference-টি কপি করে।** `pricing.RATE` বদলালে `add_vat` যা ব্যবহার করে তা
  বদলে যায়, কারণ ফাংশনটি module-এর global পড়ে; কিন্তু আপনার local `RATE`-এ পুরোনো মানই থাকে। লাইনটি `210.0 0.15`।
* `exec` দিয়ে এই কৌশল কেবল শেখার জন্য। আসল কোডে একটি `.py` ফাইল লিখে সেটি import করুন।

## সাধারণ ভুলগুলো

* **`ModuleNotFoundError: No module named 'textutils'`** - নামটি কোনো ফাইলের সাথে মেলে না (টাইপো, ভুল ফোল্ডার, বা ভিন্ন
  ডিরেক্টরি থেকে চালানো), অথবা কোনো third-party package *এই* interpreter-এ ইনস্টল করা নেই।
* **`ImportError: cannot import name 'x' from 'y'`** - module পাওয়া গেছে কিন্তু তাতে ওই নাম ডিফাইন করা নেই (টাইপো, নাম
  বদলানো ফাংশন), অথবা একটি **circular import** চলছে।
* **Circular import।** `a.py` import করে `b`, আর `b.py`-ও ফাইলের শুরুতে import করে `a`। `a` অর্ধেক লোড অবস্থায় থাকতেই `b`
  এমন একটি নাম চায় যা তখনো নেই। সমাধান: ভাগাভাগির কোড তৃতীয় একটি module-এ সরান, অথবা যে ফাংশনে দরকার তার ভেতরে
  import করুন।
* **Standard library-কে আড়াল করা (shadowing)।** আপনার প্রজেক্টে `random.py` বা `json.py` নামের ফাইল আসল module-এর জায়গা
  নিয়ে নেয়, ফলে `AttributeError: module 'random' has no attribute 'randint'` এর মতো এরর আসে।
* **Side effect-সহ top-level কোড।** ফাংশনের বাইরের কোড import হলেই চলে। script-এর আচরণ `__main__` guard-এর ভেতরে রাখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **দুই স্টাইল।** 5 ব্যাসার্ধের বৃত্তের পরিধি 2 দশমিকে round করে প্রিন্ট করুন, একবার `import math` দিয়ে, একবার
   `from math import pi` দিয়ে। *প্রত্যাশিত:* দুবারই `31.42`।
2. **তারিখের হিসাব।** `from datetime import date` ব্যবহার করে প্রিন্ট করুন 2026-01-01 থেকে 2026-03-01 পর্যন্ত কত দিন।
   *প্রত্যাশিত:* `59`।
3. **এরর পড়া।** `try`-এর ভেতরে `from math import cube` চালান, `ImportError` ধরে exception-এর ক্লাসের নাম প্রিন্ট করুন।
   তারপর `import nothing_here` দিয়ে একই কাজ করুন। *প্রত্যাশিত:* `ImportError` এবং তারপর `ModuleNotFoundError`।

আপনি যে module import করেন তার নামে অনুশীলনের ফাইলের নাম রাখবেন না, যেমন `math.py` বা `random.py`।

## ছোট অ্যাসাইনমেন্ট

`converter/` নামে একটি ফোল্ডার বানান, যাতে থাকবে `units.py` (`km_to_miles`, `kg_to_lb` ফাংশন, প্রত্যেকটির `__main__`
self-test সহ) আর `main.py`, যা সেগুলো import করে একটি ছোট রূপান্তর টেবিল প্রিন্ট করে। দুটি ফাইলই সরাসরি রান করুন এবং
প্রতিবার কোন কোড চলে তা লক্ষ করুন। তারপর ইচ্ছে করে ভেঙে দেখুন: import-এ ভুল module নাম দিন, তারপর ভুল ফাংশন নাম, এবং
`ModuleNotFoundError` ও `ImportError` তুলনা করুন। সবশেষে `units.py`-তে `from main import something` যোগ করে circular
import এররটি দেখুন।

## সারসংক্ষেপ

* Module হলো একটি `.py` ফাইল; package হলো module-এর ফোল্ডার (সাধারণত `__init__.py` সহ)।
* `import m`, `from m import name` ও `as` alias ব্যবহার করুন; `import *` এড়ান।
* পাইথন প্রথমে script-এর ফোল্ডার, তারপর `PYTHONPATH`, তারপর standard library ও site-packages-এ খোঁজে।
* `if __name__ == "__main__":` কেবল ফাইলটি সরাসরি execute হলেই কোড চালায়।
* `ModuleNotFoundError` = module পাওয়া যায়নি; `ImportError` = নাম পাওয়া যায়নি বা circular import।
