---
title: "ফাংশন আর্গুমেন্ট ও স্কোপ - ডিফল্ট, *args, **kwargs"
objectives:
  - "Positional ও keyword আর্গুমেন্ট দিয়ে ফাংশন কল করা এবং প্যারামিটারে ডিফল্ট মান দেওয়া।"
  - "*args ও **kwargs দিয়ে যেকোনো সংখ্যক আর্গুমেন্ট নেওয়া, এবং * ও ** দিয়ে আর্গুমেন্ট unpack করা।"
  - "আরও পরিষ্কার API-এর জন্য keyword-only আর্গুমেন্ট বাধ্যতামূলক করা।"
  - "Local ও global স্কোপ (LEGB নিয়ম) ব্যাখ্যা করা এবং mutable default argument-এর ফাঁদ এড়ানো।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "exp পাস না করলে তার ডিফল্ট মান 2 হয়। দ্বিতীয় কলে সেটি keyword দিয়ে পাস করা হয়েছে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "*nums সব positional আর্গুমেন্টকে একটি tuple-এ জড়ো করে - কিছু না দিলে খালি tuple।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "ডিফল্ট লিস্টটি একবারই তৈরি হয়, def চলার সময়, এবং items পাস না করা প্রতিটি কল সেটিই ভাগাভাগি করে। এর বদলে items=None ব্যবহার করুন।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "ফাংশনের ভেতরে assign করলে একটি নতুন local ভেরিয়েবল তৈরি হয়। global count অক্ষত থাকে।"
  - question: "`def connect(host, *, timeout=5):` দেওয়া থাকলে কোন কলটি বৈধ?"
    options:
      - "connect(\"db\", 10)"
      - "connect(\"db\", timeout=10)"
      - "connect(timeout=10)"
      - "connect()"
    explanation: "একা থাকা * এর পরের প্যারামিটারগুলো keyword-only, তাই timeout অবশ্যই নাম দিয়ে পাস করতে হবে। host আবশ্যক।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "*parts লিস্টটিকে ছড়িয়ে দুটি positional আর্গুমেন্ট বানায়, তাই কলটি হলো describe(\"shirt\", \"new\", \"sale\", sep=\"+\")। name নেয় \"shirt\", *tags জড়ো করে (\"new\", \"sale\"), আর sep keyword দিয়ে পাস হয়ে ডিফল্ট \"/\" কে বদলে দেয়।"
  - question: "Module লেভেলে `total = 0` আছে। একটি ফাংশন `def add(n): total += n` হিসেবে ডিফাইন করে তারপর `add(5)` কল করা হলো। কী ঘটবে?"
    options:
      - "Global total হয়ে যাবে 5"
      - "UnboundLocalError - assignment-এর কারণে total add-এর local হয়ে যায়, আর মান পাওয়ার আগেই সেটি পড়া হয়"
      - "NameError - ফাংশন global ভেরিয়েবল একেবারেই দেখতে পায় না"
      - "কিছুই ঘটবে না, ফাংশন None রিটার্ন করবে"
    explanation: "total += n একটি assignment, তাই পাইথন পুরো ফাংশনের জন্য total কে local ধরে। += কে আগে সেই local টি পড়তে হয়, যার তখনো কোনো মান নেই। ফাংশন global পড়তে পারে; পরিষ্কার সমাধান হলো মানটি পাস করা এবং নতুনটি রিটার্ন করা: total = add(total, 5)।"
exercise:
  prompt: >
    `make_greeting` সম্পূর্ণ করুন যাতে `greeting` এর ডিফল্ট `"Hello"` হয় এবং `punctuation` একটি keyword-only আর্গুমেন্ট
    হয় যার ডিফল্ট `"!"`। নিচের কলগুলো অবশ্যই `Hello, Rina!` এবং `Welcome, Karim?` প্রিন্ট করবে।
  hint: "ডিফল্ট মান লেখা হয় param=value আকারে। প্যারামিটার লিস্টে একা থাকা * তার পরের সবকিছুকে keyword-only করে দেয়।"
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তব পাইথন কোডের দিকে তাকালে `sorted(names, key=len, reverse=True)` বা `print(*items, sep=", ")` এর মতো কল
দেখবেন। লাইব্রেরিগুলো সহজে ব্যবহারযোগ্য থাকার জন্য **ডিফল্ট মান** ও **keyword আর্গুমেন্টের** উপর অনেক ভরসা করে, আর
Django-র মতো framework `**kwargs` দিয়ে ডেটা আদান-প্রদান করে। আপনাকে **স্কোপ**-ও বুঝতে হবে - একটি ফাংশন কোন
ভেরিয়েবল দেখতে ও বদলাতে পারে - কারণ স্কোপের বাগ কোনো এরর মেসেজ ছাড়াই ভুল ফলাফল দেয়। আর একটি বিশেষ ফাঁদ, mutable
default argument, ইন্টারভিউয়ের একটি ক্লাসিক প্রশ্ন এবং production-এরও ক্লাসিক বাগ।

## সহজ ব্যাখ্যা

**Positional বনাম keyword আর্গুমেন্ট।** `book("Dhaka", 2)` অবস্থান অনুযায়ী আর্গুমেন্টকে প্যারামিটারের সাথে মেলায়।
`book(city="Dhaka", nights=2)` মেলায় নাম দিয়ে, তাই ক্রম আর গুরুত্বপূর্ণ থাকে না এবং কলটি নিজেই নিজেকে ব্যাখ্যা করে।
একটি কলে positional আর্গুমেন্টকে অবশ্যই keyword আর্গুমেন্টের আগে থাকতে হবে।

**ডিফল্ট মান।** `def book(city, nights=1):` লিখলে `nights` ঐচ্ছিক হয়ে যায়। ডিফল্টওয়ালা প্যারামিটারগুলো ডিফল্ট
ছাড়া প্যারামিটারগুলোর পরে থাকতে হবে।

**`*args`** বাড়তি সব positional আর্গুমেন্টকে একটি **tuple**-এ জড়ো করে। **`**kwargs`** বাড়তি keyword আর্গুমেন্টগুলোকে
একটি **dict**-এ জড়ো করে। `args` ও `kwargs` নাম দুটি কেবল প্রচলিত রীতি; আসল কাজটি করে তারকা চিহ্ন।

**কল করার জায়গায় unpacking** হলো এর উল্টো ছবি: `func(*my_list)` একটি লিস্টকে ছড়িয়ে positional আর্গুমেন্ট বানায়, আর
`func(**my_dict)` একটি dict কে ছড়িয়ে keyword আর্গুমেন্ট বানায়।

**Keyword-only প্যারামিটার।** একা থাকা `*` (অথবা `*args`) এর পরের সবকিছু নাম দিয়ে পাস করতে হয়:
`def export(data, *, overwrite=False)`। এতে কেউ আর `export(data, True)` এর মতো রহস্যময় কল লিখতে পারে না।

**স্কোপ** হলো সেই এলাকা যেখানে একটি নাম দৃশ্যমান। পাইথন **LEGB** ক্রমে নাম খোঁজে: **L**ocal (বর্তমান ফাংশনের ভেতরে),
**E**nclosing (বাইরের ফাংশনগুলো), **G**lobal (module লেভেল), **B**uilt-in (`len`, `print`...)। ফাংশনের ভেতরে কোনো
নামে assign করলে সেটি ওই ফাংশনের local হয়ে যায়, যদি না আপনি `global name` ঘোষণা করেন - যা খুব কমই করা উচিত। বরং
মান পাস করে ভেতরে দিন এবং ফলাফল রিটার্ন করে বাইরে আনুন।

**Mutable default-এর ফাঁদ।** ডিফল্ট মান **একবারই** মূল্যায়ন হয়, `def` চলার সময় - প্রতিটি কলে নয়। তাই ডিফল্ট লিস্ট
বা dict বিভিন্ন কলের মধ্যে ভাগাভাগি হয়। সমাধান হলো `None` sentinel (চিহ্ন হিসেবে রাখা মান):

```python norun
def add(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items
```

## বাস্তব জীবনের উপমা

কফি অর্ডার করার কথা ভাবুন: "একটা কফি" বললেই চলে, কারণ দোকানের কিছু ডিফল্ট আছে (মাঝারি সাইজ, সাধারণ দুধ)।
"একটা কফি, size=large, milk=oat" হলো keyword আর্গুমেন্ট - যা আলাদা শুধু সেটুকুর নাম বলছেন। `*args` হলো দোকানের যত খুশি
"আর সাথে এই বাড়তি পেস্ট্রিগুলোও..." মেনে নেওয়া; `**kwargs` হলো ফর্মের সেই ঘর: "অন্যান্য অনুরোধ: ______"।

Mutable default-এর ফাঁদ হলো এমন এক দোকান যেখানে ডিফল্ট হিসেবে আছে **একটাই ভাগের কাগজের কাপ**: নিজের কাপ না আনলে আপনি
পাবেন *সেই* কাপটি - যেটি আগের ক্রেতা আগেই অর্ধেক ভরে রেখে গেছেন।

## ছবিতে ব্যাখ্যা

```text
 def report(title, *values, sep=", ", **options):
              |        |        |          |
              |        |        |          +-- বাড়তি keyword args -> dict
              |        |        +------------- keyword-only (*values এর পরে)
              |        +---------------------- বাড়তি positional args -> tuple
              +------------------------------- আবশ্যিক positional

 report("Sales", 10, 20, 30, sep=" | ", color="red", bold=True)
   title  = "Sales"
   values = (10, 20, 30)
   sep    = " | "
   options = {"color": "red", "bold": True}
```

## কোড উদাহরণ

```python
def report(title, *values, sep=", ", **options):
    text = sep.join(str(v) for v in values)
    if options.get("upper"):
        title = title.upper()
    return f"{title}: {text}"


print(report("Sales", 10, 20, 30))
print(report("Sales", 10, 20, sep=" | ", upper=True))

scores = [7, 8, 9]
settings = {"sep": "-", "upper": False}
print(report("Scores", *scores, **settings))


def make_counter():
    count = 0                 # enclosing scope for increment

    def increment():
        nonlocal count        # rebind the enclosing variable
        count += 1
        return count

    return increment


counter = make_counter()
counter()
counter()
print("counter:", counter())


def append_bad(item, items=[]):
    items.append(item)
    return items


def append_good(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items


append_bad(1)
print("bad:", append_bad(2))
append_good(1)
print("good:", append_good(2))
```

## ধাপে ধাপে বিশ্লেষণ

1. `report("Sales", 10, 20, 30)` - `title` পায় `"Sales"`, বাকি positional মানগুলো যায় `values` tuple-এ, `sep` তার
   ডিফল্টই রাখে, আর `options` একটি খালি dict। আউটপুট: `Sales: 10, 20, 30`।
2. দ্বিতীয় কলে `sep` নাম দিয়ে পাস করা হয়েছে (করতেই হবে - এটি `*values` এর পরে আছে) এবং `upper=True` গিয়ে পড়ে
   `options`-এ। আউটপুট: `SALES: 10 | 20`।
3. `report("Scores", *scores, **settings)` লিস্টটিকে positional আর্গুমেন্টে আর dict-টিকে keyword আর্গুমেন্টে unpack
   করে। এটি হুবহু `report("Scores", 7, 8, 9, sep="-", upper=False)` এর সমান এবং প্রিন্ট করে `Scores: 7-8-9`।
4. `make_counter` একটি ভেতরের ফাংশন রিটার্ন করে। ভেতরের ফাংশনটি বাইরের `count` মনে রাখে (একে বলে **closure**)।
   `nonlocal` তাকে সেই ভেরিয়েবলটি নতুন করে bind করতে দেয়; এটি না থাকলে `count += 1` থেকে `UnboundLocalError` উঠত।
   তিনবার কলের পরে প্রিন্ট হয় `counter: 3`।
5. `append_bad(1)` এর পর `append_bad(2)` প্রিন্ট করে `bad: [1, 2]` - একই ডিফল্ট লিস্ট আবার ব্যবহার হয়েছে।
6. `append_good` প্রতিটি কলে `items` না দিলে নতুন লিস্ট বানায়, তাই প্রিন্ট করে `good: [2]`।

## আরেকটি উদাহরণ

প্রথম উদাহরণে প্রতিটি বৈশিষ্ট্য আলাদাভাবে দেখানো হয়েছে। এখানে সেগুলো একটি ছোট ইনভয়েস ক্যালকুলেটরে একসাথে কাজ করছে:
ডিফল্ট ও keyword-only অপশনওয়ালা একটি ফাংশন, দ্বিতীয়টি যেকোনো সংখ্যক অর্ডার লাইন নেয় এবং প্রতিটি লাইন প্রথমটির কাছে
**forward** করে, আর তৃতীয়টি দেখায় একটি local নাম একই নামের global-এর কী করে।

```python
TAX = 0.05                                # global: the functions below may read it


def line_total(price, qty=1, *, discount=0.0):
    return price * qty * (1 - discount)


def invoice(customer, *lines, currency="BDT", **notes):
    subtotal = sum(line_total(*line) for line in lines)
    total = subtotal * (1 + TAX)
    text = f"{customer}: {total:.2f} {currency}"
    for key, value in notes.items():
        text += f" [{key}={value}]"
    return text


def with_vat(amount):
    TAX = 0.15                            # a NEW local name: hides the global in here only
    return round(amount * (1 + TAX), 2)


print(line_total(250))
print(line_total(250, 4, discount=0.1))
print(invoice("Rina", (100, 2), (50,)))
print(invoice("Karim", (80, 5), currency="USD", gift=True, door="B2"))

order = {"currency": "EUR", "note": "fragile"}
print(invoice("Mitu", (40, 3), **order))
print(with_vat(100), TAX)
```

এখানে নতুন যা আছে:

* **একই signature-এ ডিফল্ট ও keyword-only প্যারামিটার।** `line_total(250)` ব্যবহার করে `qty=1` ও `discount=0.0` এবং
  প্রিন্ট করে `250.0`। `line_total(250, 4, discount=0.1)`-এ discount-এর নাম বলতেই হয়, তাই কেউ এটিকে quantity-র সাথে
  গুলিয়ে ফেলতে পারে না; এটি প্রিন্ট করে `900.0`।
* **`*` দিয়ে forwarding।** প্রতিটি অর্ডার লাইন `(100, 2)` বা `(50,)` এর মতো একটি tuple। `line_total(*line)` সেটিকে
  ছড়িয়ে positional আর্গুমেন্ট বানায়, তাই এক-আইটেমের লাইন সরাসরি ডিফল্ট `qty` ব্যবহার করে। Rina-র ইনভয়েস হলো
  (200 + 50) x 1.05 এবং প্রিন্ট হয় `Rina: 262.50 BDT`।
* **যা বাকি থাকে তা `**notes` জড়ো করে।** Karim-এর কলে `currency`-র নিজস্ব প্যারামিটার আছে, তাই কেবল `gift` ও `door`
  `notes`-এ পড়ে, যে ক্রমে লেখা হয়েছিল সেই ক্রমে: `Karim: 420.00 USD [gift=True] [door=B2]`।
* **`**order`-ও একইভাবে ভাগ হয়।** `currency` key-টি একটি আসল প্যারামিটারের সাথে মেলে, অচেনা key `note` যায় `notes`-এ:
  `Mitu: 126.00 EUR [note=fragile]`।
* **Global পড়া বনাম একই নামে assign করা।** `invoice` কেবল `TAX` *পড়ে*, তাই সে global-টিই পায় (LEGB-এর G)। `with_vat`
  `TAX`-এ *assign* করে, যা ওই কলের জন্য আলাদা একটি local ভেরিয়েবল তৈরি করে। শেষ লাইন প্রিন্ট করে `115.0 0.05` -
  global-টি কখনো বদলায়নি।

## সাধারণ ভুলগুলো

* **Mutable ডিফল্ট** (`[]`, `{}`, `set()`) - `None` ব্যবহার করুন এবং অবজেক্টটি ভেতরে তৈরি করুন।
* **Keyword-এর পরে positional।** `book(city="Dhaka", 2)` একটি `SyntaxError`।
* **একই আর্গুমেন্ট দুবার পাস করা।** `power(2, base=3)` থেকে ওঠে `TypeError: got multiple values for argument 'base'`।
* **`UnboundLocalError`।** ফাংশনে একটি global পড়ে তারপর একই নামে assign করলে নামটি *পুরো* ফাংশনের জন্য local হয়ে যায়,
  তাই আগের পড়াটি ব্যর্থ হয়। বরং মানটি প্যারামিটার হিসেবে পাস করুন।
* **`global` এর অতিব্যবহার।** যে ফাংশন global বদলায় তা টেস্ট করা ও বোঝা কঠিন। নতুন মান রিটার্ন করুন।
* **`**kwargs` দিয়ে টাইপো গিলে ফেলা।** যে ফাংশন `**kwargs` নেয় আর অচেনা key উপেক্ষা করে, সে ভুল বানানের আর্গুমেন্ট
  নাম লুকিয়ে ফেলে। সত্যিই forward করলে তবেই `**kwargs` নিন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **একটি ডিফল্ট মান।** `greet(name, greeting="Hi")` লিখুন যা `Hi, Ana` এর মতো টেক্সট রিটার্ন করে। `greet("Ana")`
   এবং `greet("Bo", greeting="Welcome")` প্রিন্ট করুন। *প্রত্যাশিত:* `Hi, Ana` এবং `Welcome, Bo`।
2. **যেকোনো সংখ্যক আর্গুমেন্ট।** `average(*nums)` লিখুন যা আর্গুমেন্টগুলোর গড় রিটার্ন করে, আর কোনো আর্গুমেন্ট ছাড়া
   কল করলে `0` দেয় (শূন্য দিয়ে ভাগ করবেন না)। *প্রত্যাশিত:* `average(4, 8, 9)` দেয় `7.0` এবং `average()` দেয় `0`।
3. **সব একসাথে।** `build_url(host, *paths, secure=True, **params)` লিখুন। এটি `https://` দিয়ে শুরু হবে (অথবা
   `secure=False` হলে `http://`), প্রতিটি path-এর আগে `/` যোগ করবে, আর - কেবল params থাকলে - একটি `?` এর পর
   `&` দিয়ে জোড়া `key=value` জোড়াগুলো বসাবে। *প্রত্যাশিত:* `build_url("shop.test", "items", "42", page=2, sort="price")`
   দেয় `https://shop.test/items/42?page=2&sort=price`, আর `build_url("shop.test", secure=False)` দেয়
   `http://shop.test`।

কোনো কল `TypeError` দিয়ে ব্যর্থ হলে মেসেজটি ধীরে পড়ুন: কোন প্যারামিটারটি অনুপস্থিত, দুবার দেওয়া হয়েছে বা অপ্রত্যাশিত
তা ঠিক নাম ধরে বলা থাকে - আর সেখান থেকেই বোঝা যায় এই লেসনের কোন নিয়মটি আপনি ভেঙেছেন।

## ছোট অ্যাসাইনমেন্ট

`def format_price(amount, currency="BDT", *, decimals=2, symbol_first=False)` লিখুন যা আর্গুমেন্ট অনুযায়ী
`1,250.00 BDT` বা `$ 9.5` এর মতো স্ট্রিং রিটার্ন করে। অন্তত চারভাবে এটি কল করুন, যার একবার `**` দিয়ে unpack করা একটি
dict সহ। তারপর `def log(*messages, level="INFO")` লিখুন যা `[LEVEL]` এর পরে সব মেসেজ স্পেস দিয়ে জুড়ে প্রিন্ট করে।
সবশেষে ইচ্ছে করে mutable default বাগটি ঘটান, তিনটি কলের ফলাফল প্রিন্ট করুন এবং বাগটি ঠিক করুন।

## সারসংক্ষেপ

* Keyword আর্গুমেন্ট কলকে পাঠযোগ্য করে; ডিফল্ট প্যারামিটারকে ঐচ্ছিক করে।
* `*args` বাড়তি positional আর্গুমেন্ট একটি tuple-এ জড়ো করে, `**kwargs` বাড়তি keyword আর্গুমেন্ট জড়ো করে dict-এ; কল
  করার জায়গায় `*` ও `**` unpack-ও করে।
* একা থাকা `*` পরের প্যারামিটারগুলোকে keyword-only করে।
* নাম খোঁজা হয় Local -> Enclosing -> Global -> Built-in ক্রমে; assignment একটি local নাম তৈরি করে।
* কখনো mutable অবজেক্টকে ডিফল্ট মান বানাবেন না - `None` ব্যবহার করুন এবং ভেতরে তৈরি করুন।
