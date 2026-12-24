---
title: pip এবং dependency management
objectives:
  - python -m pip দিয়ে package ইনস্টল, আপগ্রেড, পরিদর্শন ও আনইনস্টল করা।
  - ==, >=, ~= এবং range এর মতো version specifier পড়া ও লেখা।
  - একটি requirements.txt (সরাসরি dependency) রক্ষণাবেক্ষণ করা এবং pinned lock ফাইল বোঝা।
  - dependency এর সাধারণ সমস্যা এড়ানো - ভুল interpreter, pin ছাড়া production ইনস্টল, version এর সংঘাত।
quiz:
  - question: "`requests~=2.32.0` specifier টি কী অনুমোদন করে?"
    options:
      - ঠিক 2.32.0
      - ">= 2.32.0 এবং < 2.33.0 (সামঞ্জস্যপূর্ণ patch release)"
      - যেকোনো 2.x version
      - যেকোনো version
    explanation: "~= হলো compatible release অপারেটর: ~=2.32.0 মানে >=2.32.0, ==2.32.*।"
  - question: "`pip install x` এর বদলে `python -m pip install x` কেন ব্যবহার করতে বলা হয়?"
    options:
      - এটি বেশি দ্রুত
      - আপনি যে python interpreter এর নাম নিচ্ছেন ঠিক তার জন্যই package ইনস্টল হওয়া নিশ্চিত করে
      - শুধু pip দিয়ে package ইনস্টল করা যায় না
      - এটি dependency resolution বাদ দেয়
    explanation: PATH এ থাকা খালি pip টি আপনি যে পাইথন চালান সেটির বদলে অন্য কোনো পাইথন ইনস্টলেশনের হতে পারে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "requirements ফাইলে # এর পরের সবকিছু কমেন্ট; strip শেষের স্পেসগুলো ফেলে দেয়।"
  - question: "`pip freeze` কী আউটপুট দেয়?"
    options:
      - শুধু আপনি নাম ধরে যেগুলো ইনস্টল করেছেন
      - environment এ ইনস্টল থাকা প্রতিটি package, পরোক্ষ dependency সহ, == দিয়ে pin করা
      - PyPI তে যেসব package পাওয়া যায়
      - শুধু পুরোনো হয়ে যাওয়া package
    explanation: freeze ইনস্টল থাকা সবকিছু (সরাসরি ও transitive) সঠিক version সহ তালিকা করে - lock ফাইল হিসেবে কাজের, কিন্তু হাতে সম্পাদনা করার তালিকা হিসেবে অতিরিক্ত ভিড়ে ভরা।
  - question: আপনি যে library প্রকাশ করেন সেটির dependency কীভাবে ঘোষণা করা উচিত?
    options:
      - হুবহু pin করে (==), যাতে ব্যবহারকারীরা একই version পায়
      - সামঞ্জস্যপূর্ণ range দিয়ে (যেমন >=2.31,<3), যাতে অন্য library এর সাথে একসাথে থাকতে পারে
      - কোনো version ছাড়াই
      - শুধু একটি README তে
    explanation: পুনরুৎপাদনযোগ্য deploy এর জন্য অ্যাপ্লিকেশন হুবহু version pin করে; ব্যবহারকারীর প্রজেক্টে সংঘাত এড়াতে library range ব্যবহার করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: স্ট্রিং তুলনা হয় অক্ষর ধরে ধরে, তাই "9" হারিয়ে দেয় "3" কে। পূর্ণসংখ্যার tuple তুলনা হয় সংখ্যা ধরে ধরে, আর version এভাবেই তুলনা করতে হয়।
  - question: "`pip uninstall requests` চালানোর পর urllib3 এর মতো যেসব package শুধু requests এর প্রয়োজনে ইনস্টল হয়েছিল, সেগুলোর কী হয়?"
    options:
      - pip সেগুলোকে requests এর সাথেই মুছে ফেলে
      - আপনি নিজে না সরানো বা environment নতুন করে না বানানো পর্যন্ত সেগুলো ইনস্টল থেকেই যায়
      - সেগুলো স্বয়ংক্রিয়ভাবে downgrade হয়
      - সেগুলো থাকলে pip requests আনইনস্টল করতে রাজি হয় না
    explanation: pip শুধু আপনি যে package এর নাম দেন সেটিই সরায়। বাড়তি পড়ে থাকা package ফেলার সবচেয়ে পরিষ্কার উপায় হলো requirements ফাইল থেকে venv নতুন করে বানানো।
exercise:
  prompt: >
    `frozen` স্ট্রিংটিতে `pip freeze` এর আউটপুট আছে। নাম অনুযায়ী case-insensitive ভাবে সাজিয়ে প্রতিটি package
    `name -> version` আকারে প্রিন্ট করুন, editable install (`-e` দিয়ে শুরু হওয়া লাইন) ও ফাঁকা লাইন বাদ দিন, তারপর
    `3 packages` প্রিন্ট করুন।
  hint: "== আছে এমন লাইনগুলো থেকে (name, version) tuple সংগ্রহ করুন, তারপর key=lambda p: p[0].lower() দিয়ে সাজান।"
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তবের প্রায় কোনো পাইথন প্রজেক্টই শুধু standard library দিয়ে চলে না। একটি web API এর একটি framework লাগে, একটি
ডেটা প্রসেসিংয়ের কাজে লাগে `pandas`, একটি CLI হয়তো `click` বা `rich` ব্যবহার করে। এগুলো আসে **PyPI** (Python
Package Index) থেকে, আর **pip** হলো সেই টুল যা এগুলো ইনস্টল করে।

একটি package ইনস্টল করা সহজ। আসল পেশাদারি হলো সেগুলো সামলানো: আপনার প্রজেক্টের ঠিক কোন কোন version দরকার তা জানা,
সহকর্মী আর production সার্ভার যেন **একই** version ইনস্টল করে তা নিশ্চিত করা, নিরাপদে আপগ্রেড করা, এবং দুটি package
যখন তৃতীয় একটি package এর বেমানান version চায় তখন pip যে error দেখায় তা পড়তে পারা।

## সহজ ব্যাখ্যা

* **pip** PyPI থেকে package ডাউনলোড করে সক্রিয় environment এর site-packages এ ইনস্টল করে।
* একটি package অন্য package এর উপর নির্ভর করতে পারে; pip সেগুলোও ইনস্টল করে (**transitive dependency**) এবং এমন
  version খোঁজার চেষ্টা করে যা সবার শর্ত পূরণ করে (**dependency resolution**)।
* একটি **version specifier** বলে দেয় কোন কোন version গ্রহণযোগ্য: `==2.32.3` (হুবহু এটি), `>=2.31` (অন্তত এটি),
  `<3` (এর নিচে), `!=2.30.0` (এটি বাদে), `~=2.32.0` (সামঞ্জস্যপূর্ণ: 2.32.x)। কমা দিয়ে এগুলো একসাথে জোড়া যায়।
* **requirements.txt** হলো package ও specifier এর একটি সাধারণ টেক্সট তালিকা, প্রতি লাইনে একটি, `#` দিয়ে কমেন্ট।
  `pip install -r requirements.txt` এর ভেতরের সবকিছু ইনস্টল করে।
* Version সাধারণত **semantic versioning** মেনে চলে: `MAJOR.MINOR.PATCH`। major বাড়লে আপনার কোড ভেঙে যেতে পারে;
  patch বাড়লে শুধু বাগ ঠিক হওয়ার কথা।

## বাস্তব জীবনের উপমা

একটি রেসিপি কার্ডে উপকরণের তালিকা থাকে: "ময়দা, অন্তত 500 g", "মাখন, লবণযুক্ত, X ব্র্যান্ড"। pip হলো সেই বাজারকারী
যে কার্ড পড়ে সবকিছু কিনে আনে - দোকান থেকে কেনা pastry এর ভেতরের লুকানো উপকরণগুলোসহ (transitive dependency)। কার্ডে
যদি শুধু "চকলেট" লেখা থাকে, দুজন বাজারকারী দুই রকম চকলেট আনবে আর কেকের স্বাদও আলাদা হবে। version pin করা মানে লিখে
দেওয়া "Y ব্র্যান্ডের 70% dark chocolate, 200 g", যাতে প্রত্যেক রাঁধুনি একই কেক পান।

## ছবিতে ব্যাখ্যা

```text
 requirements.txt (আপনার যা দরকার)       pip freeze (আসলে যা ইনস্টল আছে)
 ------------------------------          -------------------------------------
 requests>=2.31,<3                       certifi==2025.8.3          <- requests টেনে এনেছে
 rich~=14.0                              charset-normalizer==3.4.3  <- requests টেনে এনেছে
                                         idna==3.10                 <- requests টেনে এনেছে
                                         markdown-it-py==4.0.0      <- rich টেনে এনেছে
                                         requests==2.32.5
                                         rich==14.1.0
                                         urllib3==2.5.0             <- requests টেনে এনেছে
```

## কোড উদাহরণ

প্রতিদিনের pip কমান্ড (একটি activate করা venv এর ভেতরে চালান):

```bash norun
python -m pip install requests                 # latest version
python -m pip install "requests==2.32.3"       # exact version (quote it: < and > are shell operators)
python -m pip install "django>=5.2,<6"         # a range
python -m pip install --upgrade requests       # upgrade
python -m pip uninstall requests               # remove (dependencies stay installed)
python -m pip list                             # installed packages
python -m pip list --outdated                  # what could be upgraded
python -m pip show requests                    # version, location, Requires / Required-by
python -m pip check                            # verify there are no broken requirements
python -m pip freeze > requirements-lock.txt   # exact snapshot of everything
python -m pip install -r requirements.txt      # install from a file
```

সাধারণ একটি ছোট অ্যাপ্লিকেশন দুটি ফাইল রাখে:

```text
# requirements.txt - সরাসরি dependency, মানুষ হাতে সম্পাদনা করে
requests>=2.31,<3
rich~=14.0
python-dotenv==1.1.1     # pin করা, কারণ 1.2 এমন আচরণ বদলেছে যার উপর আমরা নির্ভর করি

# requirements-dev.txt - শুধু ডেভেলপার ও CI এর দরকারি টুল
-r requirements.txt
pytest>=8
ruff
```

পাইথন নিজেও ইনস্টল থাকা package পরিদর্শন করতে পারে - এটি যেকোনো জায়গায় চলে:

```python
from importlib.metadata import version, PackageNotFoundError

for name in ["pip", "surely-not-installed-xyz"]:
    try:
        print(name, version(name))
    except PackageNotFoundError:
        print(name, "is not installed")
```

## ধাপে ধাপে বিশ্লেষণ

1. `python -m pip install requests` আপনার পাইথনের সাথে সামঞ্জস্যপূর্ণ সবচেয়ে নতুন version বেছে নেয়, একটি **wheel**
   (আগে থেকে build করা `.whl` archive) ডাউনলোড করে site-packages এ খুলে রাখে, তারপর প্রতিটি dependency এর জন্য একই
   কাজ করে।
2. shell এ specifier উদ্ধৃতির ভেতরে রাখা জরুরি: উদ্ধৃতি ছাড়া `pip install django>=5.2` লিখলে shell আউটপুটকে `=5.2`
   নামের একটি ফাইলে পাঠিয়ে দেয়।
3. `pip show requests` দেখায় `Requires:` (এটির কী দরকার) এবং `Required-by:` (কার এটি দরকার)। কিছু আনইনস্টল করার আগে
   এটি দেখে নিন।
4. `pip uninstall` স্বয়ংক্রিয়ভাবে টেনে আনা dependency সরায় না। venv নতুন করে বানানোই সবচেয়ে পরিষ্কার reset।
5. `requirements.txt` এ `-r other.txt` আরেকটি ফাইলকে অন্তর্ভুক্ত করে, তাই dev requirements runtime requirements এর
   উপর গড়ে তোলা যায়।
6. `pip freeze` *পুরো* environment কে `==` সহ ধরে রাখে। সেই আউটপুটকে deployment এর **lock ফাইল** (পুনরুৎপাদনযোগ্য)
   হিসেবে দেখুন, আর হাতে লেখা ফাইলকে দেখুন আপনি আসলে কী বেছে নিয়েছেন তার তালিকা হিসেবে।
7. `importlib.metadata.version()` রানটাইমে ইনস্টল থাকা package এর metadata পড়ে - `--version` flag বানাতে কাজে লাগে।

আধুনিক প্রজেক্টগুলো প্রায়ই এর বদলে `pyproject.toml` এ dependency ঘোষণা করে (Packaging লেসন দেখুন), আর **uv**,
**pip-tools** (`pip-compile`) ও **Poetry** এর মতো টুল স্বয়ংক্রিয়ভাবে lock ফাইল তৈরি করে। এগুলো সবই একই ধারণার উপর
দাঁড়িয়ে: range সহ সরাসরি dependency, আর হুবহু pin সহ একটি lock ফাইল।

## আরেকটি উদাহরণ

release এর আগে আপনি যাচাই করতে চান সার্ভারের environment এ থাকা version গুলো এখনো আপনার প্রজেক্টের ঘোষিত range
মেনে চলছে কিনা। নিচের স্ক্রিপ্টটি সাধারণ পাইথনে সেই যাচাইয়ের একটি সরল সংস্করণ করে (আসল টুলগুলো `packaging` library
ব্যবহার করে, যা pre-release আর `~=` ও বোঝে)।

```python
def as_tuple(text):
    return tuple(int(part) for part in text.split("."))


rules = {
    "requests": ("2.31", "3"),
    "rich": ("14.0", "15"),
    "urllib3": ("2.5", "3"),
}
installed = {"requests": "2.32.5", "rich": "13.9.4"}

problems = 0
for name, (minimum, below) in rules.items():
    found = installed.get(name)
    if found is None:
        status = "MISSING"
    elif as_tuple(minimum) <= as_tuple(found) < as_tuple(below):
        status = "ok"
    else:
        status = f"needs >={minimum},<{below}"
    if status != "ok":
        problems += 1
    print(f"{name:10} {found or '-':8} {status}")
print("problems:", problems)
```

এখানে নতুন যা আছে:

* `as_tuple` `"2.32.5"` কে `(2, 32, 5)` বানায়, তাই version তুলনা হয় সংখ্যা হিসেবে। কাঁচা স্ট্রিং তুলনা করলে
  ভুলভাবে `"2.9"` কে `"2.31"` এর উপরে রাখত।
* একটি range হলো পরপর জোড়া দুটি তুলনা: অন্তত minimum, এবং upper bound এর কঠোরভাবে নিচে।
* যে package নেই তার জন্য `installed.get(name)` দেয় `None` - এটি ভুল version থাকার চেয়ে আলাদা সমস্যা।
* আউটপুটে থাকে তিনটি সারি - `requests 2.32.5 ok`, `rich 13.9.4 needs >=14.0,<15` এবং `urllib3 - MISSING`
  (কলাম আকারে সাজানো) - তারপর `problems: 2`।

## সাধারণ ভুলগুলো

* **ভুল interpreter এ `pip install` করা।** যে `python` দিয়ে কোড চালান তার সাথেই `python -m pip` ব্যবহার করুন।
* **production এ কোনো version না দেওয়া।** আজকের `requests` আর এক বছর পরের `requests` ভিন্ন কোড। যা deploy করেন তা
  pin বা lock করুন।
* **60 লাইনের `pip freeze` আউটপুট হাতে সম্পাদনা করা।** কোনটা আপনি বেছেছিলেন আর কোনটা সাথে চলে এসেছে তার হিসাব
  হারিয়ে ফেলবেন। সরাসরি dependency আলাদা রাখুন।
* **resolver এর error উপেক্ষা করা।** "ResolutionImpossible" বা "x requires y<2 but you have y 2.1" মানে দুটি package
  একমত হতে পারছে না। কার কোন version দরকার পড়ে দেখে সামঞ্জস্যপূর্ণ version বেছে নিন; `--no-deps` দিয়ে সমস্যা
  লুকাবেন না।
* **Typosquatting।** `pip install reqeusts` দেখতে প্রায় একই রকম কোনো ক্ষতিকর package ইনস্টল করে ফেলতে পারে। নাম
  দুবার মিলিয়ে নিন, ভালো হয় অফিসিয়াল ডকুমেন্টেশন থেকে কপি করলে।
* **venv ব্যবহার না করে `--user` বা `sudo` দিয়ে ইনস্টল করা।**

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথমটি একটি পরীক্ষামূলক venv এ করুন, বাকি দুটি Playground-এ।

1. **কে এটি চেয়েছিল?** একটি নতুন venv এ `python -m pip install requests` এবং তারপর `python -m pip show urllib3`
   চালান। *প্রত্যাশিত:* `Required-by:` লাইনে `requests` এর নাম আছে।
2. **version ঠিকভাবে সাজান।** `sorted` আর পূর্ণসংখ্যার tuple বানায় এমন একটি `key` ফাংশন দিয়ে
   `["1.10.0", "1.2.0", "1.9.3"]` পুরোনো থেকে নতুন ক্রমে সাজান। *প্রত্যাশিত:* `['1.2.0', '1.9.3', '1.10.0']`।
3. **requirement লাইন ভাগ করুন।** `["requests==2.32.3", "rich>=14.0", "ruff"]` এর প্রতিটি লাইনের package এর নাম ও
   specifier প্রিন্ট করুন, specifier না থাকলে `-` দিন। *প্রত্যাশিত:* `requests ==2.32.3`, `rich >=14.0`, `ruff -`।

প্রতিটি অনুশীলন চালানোর আগে ফলাফল অনুমান করুন - অনুমান ভুল হলেই বোঝা যায় ঠিক কোন নিয়মটি আবার পড়তে হবে।

## ছোট অ্যাসাইনমেন্ট

একটি নতুন venv এ `requests` ও `rich` ইনস্টল করুন। `pip list`, `pip freeze` আর `pip show requests` চালান এবং লিখে
রাখুন কোন কোন package আপনি চাননি আর কার সেগুলো দরকার। শুধু আপনার দুটি সরাসরি dependency যুক্তিসঙ্গত range সহ দিয়ে
একটি `requirements.txt` বানান, সাথে একটি `requirements-dev.txt` যা সেটিকে অন্তর্ভুক্ত করে `pytest` যোগ করে। venv মুছে
`requirements-dev.txt` থেকে আবার বানান এবং `pip check` চালান।

## সারসংক্ষেপ

* venv এর ভেতরে `python -m pip` ব্যবহার করুন; প্রতিদিনের কাজ `install`, `uninstall`, `list`, `show`, `freeze` আর
  `check` দিয়েই হয়ে যায়।
* Specifier: `==` হুবহু, `>=`/`<` range, `~=` compatible release, কমা দিয়ে একসাথে জোড়া যায়।
* সরাসরি dependency (range সহ) আর lock ফাইল (সবকিছুর হুবহু pin) আলাদা রাখুন।
* পুনরুৎপাদনযোগ্য deploy এর জন্য অ্যাপ্লিকেশন pin করে; library range ঘোষণা করে।
* এরপর: **type hints**, যা বড় codebase - এবং আপনার ইনস্টল করা library - সঠিকভাবে ব্যবহার করা সহজ করে।
