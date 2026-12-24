---
title: "Decorator"
objectives:
  - "ফাংশন যে অবজেক্ট, যা পাস করা, রিটার্ন করা ও মোড়ানো যায় তা ব্যাখ্যা করা।"
  - "*args ও **kwargs নেওয়া একটি ভেতরের wrapper সহ decorator লেখা।"
  - "functools.wraps দিয়ে মোড়ানো ফাংশনের নাম ও docstring অক্ষত রাখা।"
  - "আর্গুমেন্ট নেওয়া decorator (decorator factory) লেখা এবং functools.cache এর মতো built-in ব্যবহার করা।"
quiz:
  - question: "`def greet(): ...` এর উপরে `@shout` লেখা কীসের সমান?"
    options:
      - "greet = shout"
      - "greet = shout(greet)"
      - "shout = greet(shout)"
      - "import-এর সময় greet() একবার কল হয় এবং তার ফলাফল shout-এ পাস হয়"
    explanation: "Decorator ফাংশন অবজেক্টটি পায়, আর তার রিটার্ন মান greet নামটির জায়গা নেয়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "hello এখন wrapper-কে নির্দেশ করে, যা একই আর্গুমেন্ট দিয়ে আসল ফাংশনটি দুবার কল করে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "functools.wraps ছাড়া decorate করা ফাংশন wrapper-এর নাম ও docstring পেয়ে যায়।"
  - question: "`@retry(times=3)`-এর তিন স্তরের নেস্টেড ফাংশন লাগে কেন?"
    options:
      - "লাগে না; দুই স্তরই সবসময় যথেষ্ট"
      - "retry(times=3) আগে চলে এবং আসল decorator-টি রিটার্ন করতে হয়, যা তারপর ফাংশনটি নিয়ে wrapper রিটার্ন করে"
      - "Python সব decorator-এ তিন স্তর চায়"
      - "*args ও **kwargs-এর কারণে"
    explanation: "আর্গুমেন্ট -> decorator -> wrapper। বাইরের কলটি times দিয়ে configure করা একটি decorator বানায়।"
  - question: "`@a` / `@b` / `def f` এভাবে একটির উপর একটি decorator কোন ক্রমে প্রয়োগ হয়?"
    options:
      - "f = a(b(f)) - ফাংশনের সবচেয়ে কাছেরটি আগে প্রয়োগ হয়"
      - "f = b(a(f))"
      - "কেবল উপরেরটি ব্যবহৃত হয়"
      - "ক্রমটি এলোমেলো"
    explanation: "Decorator নিচ থেকে উপরে প্রয়োগ হয়। কল করলে আগে a-র wrapper চলে এবং সে b-র wrapper-কে কল করে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "Decorator-এর body একবারই চলে, def statement execute হওয়ার সময়, ফাংশন প্রতিবার কল হলে নয়।"
  - question: wrapper আসল ফাংশনটি কল করে কিন্তু কোনো return statement নেই - তাহলে কী হয়?
    options:
      - "আসল রিটার্ন মান আপনাআপনি পার হয়ে আসে"
      - "decorate করা ফাংশনের প্রতিটি কল None রিটার্ন করে"
      - "Python SyntaxError তোলে"
      - "ফাংশনটি দুবার চলে"
    explanation: "কলার পায় wrapper-এর রিটার্ন মান। return না থাকলে আসল ফাংশন যা-ই হিসাব করুক, মানটি None।"
exercise:
  prompt: >
    একটি decorator `log_calls` লিখুন যা ফাংশন চালানোর আগে `calling <name> with <args>` এবং পরে `<name> returned <result>`
    প্রিন্ট করে, তারপর ফলাফল রিটার্ন করে। functools.wraps ব্যবহার করুন। প্রোগ্রামকে expected output-এর চারটি লাইন প্রিন্ট
    করতে হবে।
  hint: "wrapper-এর ভেতরে func.__name__ ব্যবহার করুন এবং args (একটি tuple) প্রিন্ট করুন। দুই print-এর মাঝে result = func(*args, **kwargs) কল করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

ভাবুন একটি web service-এর 40টি ফাংশনে একই বাড়তি আচরণ দরকার: কত সময় নিল তা লগ করা, network কেঁপে গেলে আবার চেষ্টা করা,
ব্যবহারকারী লগইন করা কি না যাচাই করা, ফলাফল cache করা। সেই কোড 40টি ফাংশনে কপি করা রক্ষণাবেক্ষণের দুঃস্বপ্ন।
**Decorator** এক লাইনেই যেকোনো ফাংশনের চারপাশে বাড়তি আচরণটি মুড়ে দেয়: `@timed`।

অন্যের লেখা decorator আপনি ইতিমধ্যেই ব্যবহার করছেন: `@dataclass`, `@property`, `@staticmethod`, `@functools.cache`,
`@pytest.fixture`, Flask-এর `@app.route` আর Django-র `@login_required`। নিজেরটি লেখা ইন্টারভিউয়ের একটি ক্লাসিক বিষয় এবং
সত্যিই কাজের একটি হাতিয়ার।

## সহজ ব্যাখ্যা

তিনটি সত্য decorator-কে সম্ভব করে:

1. **ফাংশন হলো অবজেক্ট।** আপনি সেগুলো ভেরিয়েবলে রাখতে, অন্য ফাংশনে পাস করতে এবং রিটার্ন করতে পারেন।
2. **ফাংশনের ভেতরে ফাংশন ডিফাইন করা যায়।** ভেতরের ফাংশন বাইরেরটির ভেরিয়েবল মনে রাখে - এই স্মৃতিকে বলে **closure**।
3. **`@something` কেবল সংক্ষিপ্ত লেখার ধরন।** এটি লেখা

```python norun
@timed
def report():
    ...
```

   হুবহু `report = timed(report)` লেখার সমান।

তাই decorator হলো এমন ফাংশন যা একটি ফাংশন নেয় এবং একটি নতুন ফাংশন (সাধারণত **wrapper**) রিটার্ন করে, যা আসলটিকে কল করার
আগে এবং/অথবা পরে কিছু করে।

## বাস্তব জীবনের উপমা

উপহার মোড়ানোর কথা ভাবুন। ভেতরের উপহারটি (আপনার ফাংশন) বদলায় না। মোড়ক তার চারপাশে কিছু যোগ করে: উপরে একটি কার্ড
("এই কল লগ করো"), একটি ফিতা ("সময় মাপো"), বা একটি তালা ("লগইন থাকলে তবেই খোলো")। কেউ উপহার "খুললে" - ফাংশন কল করলে -
আগে মোড়কের ভেতর দিয়ে যায়, তারপর আসল উপহারে পৌঁছায়। একটি উপহার দুবারও মোড়ানো যায়; বাইরের স্তরটি আগে খোলা হয়।

## ছবিতে ব্যাখ্যা

```text
 caller --> wrapper(*args, **kwargs) --------------------------+
             | 1. আগে: timer চালু / যাচাই / log                 |
             | 2. result = original(*args, **kwargs)  ---> আসল ফাংশন
             | 3. পরে:  timer বন্ধ / log / ফলাফল cache            |
             +-- return result <-------------------------------+

 @retry(times=3)          retry(3)  -> decorator
 def fetch(): ...         decorator(fetch) -> wrapper
                          fetch = wrapper
```

## কোড উদাহরণ

```python
import functools
import time


# 1. A basic decorator
def timed(func):
    @functools.wraps(func)                 # keep func's name and docstring
    def wrapper(*args, **kwargs):          # accept any arguments
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        print(f"{func.__name__} took {elapsed:.4f}s")
        return result                      # never forget to return the result
    return wrapper


# 2. A decorator with arguments (a "decorator factory")
def retry(times, exceptions=(Exception,)):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(1, times + 1):
                try:
                    return func(*args, **kwargs)
                except exceptions as e:
                    print(f"attempt {attempt} failed: {e}")
            raise RuntimeError(f"{func.__name__} failed after {times} attempts")
        return wrapper
    return decorator


calls = {"n": 0}

@retry(times=3, exceptions=(ConnectionError,))
def flaky_fetch():
    """Pretend to call a server that fails twice."""
    calls["n"] += 1
    if calls["n"] < 3:
        raise ConnectionError("server busy")
    return "data"


@timed
def slow_sum(n):
    return sum(range(n))


print(flaky_fetch())
print(flaky_fetch.__name__, "-", flaky_fetch.__doc__)
slow_sum(100_000)


# 3. Built-in caching decorator
@functools.cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80))
print(fib.cache_info())
```

## ধাপে ধাপে বিশ্লেষণ

1. Python যখন `@timed def slow_sum`-এ পৌঁছায়, সে `slow_sum` ডিফাইন করে সাথে সাথেই `timed(slow_sum)` কল করে। রিটার্ন হওয়া
   `wrapper` রাখা হয় `slow_sum` নামে। এটি ঘটে **একবারই, ডেফিনিশনের সময়**।
2. `slow_sum(100_000)` কল করলে আসলে কল হয় `wrapper(100_000)`। `*args` জড়ো করে `(100_000,)`, `**kwargs` খালি, আর wrapper
   দুটোই আসল ফাংশনে পাঠিয়ে দেয়।
3. Wrapper-কে অবশ্যই `return result` করতে হবে। এটি ভোলা decorator-এর এক নম্বর বাগ: প্রতিটি decorate করা ফাংশন হঠাৎ `None`
   রিটার্ন করতে থাকে।
4. `@functools.wraps(func)` `__name__`, `__doc__` ও অন্যান্য metadata wrapper-এ কপি করে, তাই ডিবাগ, লগিং এবং pytest-এর মতো
   টুল `wrapper` নয়, `flaky_fetch` দেখে।
5. `@retry(times=3, ...)`-এর একটি বাড়তি স্তর আছে: আগে চলে `retry(...)` এবং রিটার্ন করে `decorator`; তারপর
   `decorator(flaky_fetch)` রিটার্ন করে `wrapper`। ভেতরের ফাংশনগুলো closure-এর মাধ্যমে `times` ও `exceptions` মনে রাখে।
6. কোনো চেষ্টা সফল হলেই retry wrapper রিটার্ন করে। এটি কেবল তালিকাভুক্ত exception-ই ধরে - *সবকিছু* ধরলে `TypeError`-এর মতো
   প্রোগ্রামিং ভুলেও আবার চেষ্টা করত, যা কখনো নিজে থেকে ঠিক হয় না।
7. `@functools.cache` (Python 3.9+) আর্গুমেন্ট অনুযায়ী ফলাফল জমা রাখে, ফলে exponential সাদামাটা Fibonacci linear হয়ে যায়।
   `functools.lru_cache(maxsize=128)` হলো সীমিত সংস্করণ। দুটোতেই আর্গুমেন্ট hashable হতে হবে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে timing, retry ও caching যোগ করা হয়েছে। Decorator ফাংশন **register** করতে এবং **পাহারা** দিতেও পারে।
Web framework এভাবেই একটি URL বা command-এর নামকে আপনার কোডের সাথে জোড়ে।

```python
import functools

COMMANDS = {}


def command(name):
    def decorator(func):
        COMMANDS[name] = func          # remember it
        return func                    # and give it back unchanged
    return decorator


def admin_only(func):
    @functools.wraps(func)
    def wrapper(user, *args):
        if user != "admin":
            return f"{user}: not allowed to {func.__name__}"
        return func(user, *args)
    return wrapper


@command("hello")
def greet(user):
    return f"hello {user}"


@command("wipe")
@admin_only
def wipe(user, table):
    return f"{user} wiped {table}"


print(sorted(COMMANDS))
print(COMMANDS["hello"]("rina"))
print(COMMANDS["wipe"]("rina", "orders"))
print(COMMANDS["wipe"]("admin", "logs"))
print(wipe.__name__, greet.__name__)
```

এখানে নতুন যা আছে:

* **Decorator-কে মোড়াতেই হবে এমন নয়।** `command` কেবল ফাংশনটি একটি dict-এ রেখে ফেরত দেয়, তাই `greet` আগের মতোই আচরণ
  করে। প্রথম দুই লাইন `['hello', 'wipe']` এবং `hello rina`।
* **পাহারাদার আসল ফাংশনটি বাদ দিতে পারে।** `admin_only` আগেই রিটার্ন করে, তাই `rina: not allowed to wipe` প্রিন্ট হয় আর
  `wipe` কখনো চলে না। admin-এর কলে প্রিন্ট হয় `admin wiped logs`।
* **ক্রম গুরুত্বপূর্ণ।** `admin_only` আগে প্রয়োগ হয়, তাই dict-এ থাকে পাহারা দেওয়া সংস্করণ। দুটি লাইন অদলবদল করলে
  `COMMANDS`-এ থাকত অরক্ষিত ফাংশনটি - একটি সত্যিকারের security বাগ।
* `functools.wraps` নাম অক্ষত রাখে, তাই শেষ লাইন `wipe greet`।

## সাধারণ ভুলগুলো

* wrapper থেকে **ফলাফল রিটার্ন না করা**।
* **`*args, **kwargs` ছাড়া wrapper**, ফলে decorator কেবল একটি নির্দিষ্ট signature-এর ফাংশনে কাজ করে।
* wrapper-এর ভেতরে না করে **decorator-এর body-তে ফাংশন কল করা**: `def deco(f): f(); return f` `f`-কে import-এর সময় একবার
  চালায়।
* **Factory-র বন্ধনী ভুলে যাওয়া**: `@retry(times=3)`-এর বদলে `@retry` লিখলে ফাংশনটি `times` হিসেবে পাস হয় এবং বিভ্রান্তিকরভাবে
  ব্যর্থ হয়।
* **`functools.wraps` বাদ দেওয়া**, যা introspection, ডকুমেন্টেশন ও কিছু framework ভেঙে দেয়।
* **Side effect-ওয়ালা বা mutable আর্গুমেন্টের ফাংশন cache করা।** ঘড়ি পড়ে বা লিস্ট নেয় এমন ফাংশনে `@cache` দিলে হয় বাসি ডেটা
  আসে, নয়তো `TypeError: unhashable type: 'list'`।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **Shout।** `shout` লিখুন যা যেকোনো ফাংশনের রিটার্ন করা টেক্সট upper-case করে, এবং `"hi there"` রিটার্ন করা একটি ফাংশনে
   লাগান। *প্রত্যাশিত:* `HI THERE`।
2. **কল গণনা।** `counted` লিখুন যা কলের সংখ্যা `wrapper.calls`-এ রাখে। decorate করা ফাংশনটি তিনবার কল করে attribute-টি
   প্রিন্ট করুন। *প্রত্যাশিত:* `3`।
3. **আর্গুমেন্টসহ।** `repeat(n)` লিখুন যাতে `@repeat(3)` ফাংশনটি তিনবার কল করে ফলাফলের লিস্ট রিটার্ন করে। `"ok"` রিটার্ন করা
   একটি ফাংশনে ব্যবহার করুন। *প্রত্যাশিত:* `['ok', 'ok', 'ok']`।

Decorate করা ফাংশন হঠাৎ `None` রিটার্ন করলে আগে আপনার wrapper-এর `return` পরীক্ষা করুন।

## ছোট অ্যাসাইনমেন্ট

একটি decorator `count_calls` লিখুন যা ফাংশনটি কতবার কল হয়েছে তা `wrapper.calls` attribute-এ রাখে। তারপর একটি factory
`require_positive(*names)` লিখুন যা দেওয়া keyword আর্গুমেন্টগুলো > 0 কি না যাচাই করে, নইলে `ValueError` তোলে। দুটিই একটি
ফাংশন `area(*, width, height)`-এর উপর stack করে পরীক্ষা করুন। দুই decorator-এর ক্রম অদলবদল করে দেখুন ব্যর্থ কলগুলো এখনো
গোনা হয় কি না - কেন তা ব্যাখ্যা করুন।

## সারসংক্ষেপ

* `def f`-এর উপরে `@deco` মানে `f = deco(f)`; ফাংশন ডিফাইন হওয়ার সময় এটি একবার চলে।
* Decorator সাধারণত একটি wrapper রিটার্ন করে, যা `*args, **kwargs` দিয়ে আসলটি কল করার আগে-পরে কাজ করে।
* সবসময় আসল ফলাফল `return` করুন এবং `functools.wraps` ব্যবহার করুন।
* আর্গুমেন্টওয়ালা decorator-এর আরও এক স্তর লাগে: factory -> decorator -> wrapper।
* `functools.cache` / `lru_cache` বিনামূল্যে memoisation দেয়। এরপর: **context manager**, "আগে ও পরে কিছু করো" ধারণার `with`
  statement সংস্করণ।
