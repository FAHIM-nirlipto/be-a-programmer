---
title: "Context Manager ও with Statement"
objectives:
  - "with statement কী নিশ্চয়তা দেয় এবং হাতে cleanup করার চেয়ে কেন ভালো তা ব্যাখ্যা করা।"
  - "__enter__ ও __exit__ দিয়ে ক্লাস-ভিত্তিক context manager লেখা।"
  - "contextlib.contextmanager দিয়ে generator-ভিত্তিক context manager লেখা।"
  - "__exit__ কোনো exception চেপে দেবে কি না তা ঠিক করা, এবং suppress ও ExitStack এর মতো contextlib helper ব্যবহার করা।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "__exit__ সবসময় চলে। False রিটার্ন করায় ValueError বাইরের except-এ যেতে পারে।"
  - question: "`with open(\"a.txt\") as f:` f-এ কী bind করে?"
    options:
      - "open ফাংশনটি নিজেই"
      - "context manager-এর __enter__ যা রিটার্ন করে - ফাইলের ক্ষেত্রে file অবজেক্ট"
      - "__exit__-এর রিটার্ন মান"
      - "ফাইলটি আছে কি না জানানো একটি boolean"
    explanation: "as-এর নামটি __enter__-এর রিটার্ন মান পায়। File অবজেক্ট নিজেকেই রিটার্ন করে।"
  - question: with ব্লকের ভেতরে ওঠা exception কখন গিলে ফেলা হয়?
    options:
      - "সবসময়"
      - "কখনো না - Python এটি অসম্ভব করেছে"
      - "কেবল যখন __exit__ একটি true মান রিটার্ন করে"
      - "কেবল KeyboardInterrupt-এর ক্ষেত্রে"
    explanation: "__exit__ থেকে truthy মান রিটার্ন করলে Python ধরে নেয় exception-টি সামলানো হয়েছে। ছড়াতে দিতে False/None রিটার্ন করুন।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "yield-এর আগের কোড হলো enter অংশ, yield করা মানটি as দিয়ে bind হয়, আর yield-এর পরের কোড হলো exit অংশ।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "__exit__ exception-এর টাইপ পায় এবং True রিটার্ন করে, তাই KeyError চেপে যায় ও ব্লকের পরে প্রোগ্রাম চলতে থাকে।"
  - question: "`with A() as a, B() as b:`-এ exit-গুলো কোন ক্রমে চলে?"
    options:
      - "আগে A, পরে B"
      - "আগে B, পরে A"
      - "একই সময়ে"
      - "কেবল A-র exit চলে"
    explanation: "Manager-গুলো যে ক্রমে enter হয়েছে তার উল্টো ক্রমে exit হয়, নেস্টেড with ব্লকের মতো।"
exercise:
  prompt: >
    একটি inject করা যায় এমন ঘড়িসহ ক্লাস-ভিত্তিক context manager `Timer` লিখুন। enter-এ এটি শুরুর সময় রাখে, exit-এ `elapsed`
    রেখে `took <elapsed>s` প্রিন্ট করে। এটি exception **গিলবে না**। প্রোগ্রাম প্রত্যাশিত তিনটি লাইন প্রিন্ট করবে।
  hint: "__enter__ self.start = self.clock() রেখে self রিটার্ন করে। __exit__(self, exc_type, exc, tb) elapsed সময় হিসাব করে প্রিন্ট করে এবং False রিটার্ন করে।"
---

## কেন এটা গুরুত্বপূর্ণ

অনেক resource ব্যবহারের পরে **ছেড়ে দিতে** হয়: ফাইল বন্ধ করা, ডেটাবেস transaction commit বা rollback করা, lock ছাড়া,
অস্থায়ী ডিরেক্টরি মুছে ফেলা, network connection pool-এ ফেরত দেওয়া। মাঝপথে exception ঘটলে হাতে লেখা cleanup কোড সহজেই বাদ পড়ে
যায় - আর বাগটি দেখা দেয় কেবল চাপের মুখে, রাত 3টায়, "too many open files" বা চিরকাল lock হয়ে থাকা ডেটাবেস হিসেবে।

`with` statement cleanup-কে স্বয়ংক্রিয় ও exception-safe করে। আপনি এটি `open()`-এর সাথে ব্যবহার করেছেন। এই লেসনে নিজের
context manager লিখবেন; `sqlite3`, `threading`, `unittest.mock` ও `tempfile`-এর মতো লাইব্রেরি এভাবেই তাদের পরিষ্কার API দেয়।

## সহজ ব্যাখ্যা

**Context manager** হলো এমন অবজেক্ট যা জানে কীভাবে কিছু সাজাতে হয় এবং কীভাবে গুটিয়ে ফেলতে হয়। `with` statement কল করে:

1. ব্লকের শুরুতে `__enter__()`। এর রিটার্ন মান যায় `as` ভেরিয়েবলে।
2. আপনার কোডের ব্লক।
3. শেষে `__exit__(exc_type, exc, tb)` - **সবসময়**, ব্লকটি স্বাভাবিকভাবে শেষ হোক, `return` করুক বা exception তুলুক।

ব্লক exception তুললে `__exit__` পায় exception-এর টাইপ, মান ও traceback; নইলে তিনটিই `None`। `__exit__` `True` রিটার্ন করলে
exception **চেপে যায়**; অন্য কিছু হলে তা চলতে থাকে।

সংক্ষিপ্ত পথ: একটি generator ফাংশনে `@contextlib.contextmanager` লাগান। `yield`-এর আগের সবকিছু setup, yield করা মানটি `as`-এর
লক্ষ্য, আর `yield`-এর পরের সবকিছু teardown।

## বাস্তব জীবনের উপমা

হোটেলের রুমের কী কার্ড। Check-in (`__enter__`) আপনাকে কার্ডটি দেয় (`as card`)। থাকার সময় যা-ই ঘটুক - দারুণ ছুটি, বা পাইপ
ফেটে তাড়াতাড়ি চলে যাওয়া - আপনি check-out (`__exit__`) দিয়ে যান, কার্ডটি নিষ্ক্রিয় হয় এবং ঘর পরিষ্কার হয়। প্রতিটি অতিথি চাবি
ফেরত দিতে মনে রাখবেন, হোটেল সেই ভরসায় থাকে না; প্রক্রিয়াটিই তা নিশ্চিত করে।

## ছবিতে ব্যাখ্যা

```text
 with Manager() as x:          x = Manager().__enter__()
     body                      try:
                                   body
                               except BaseException as e:
                                   if not manager.__exit__(type(e), e, e.__traceback__):
                                       raise              # exception চলতে থাকে
                               else:
                                   manager.__exit__(None, None, None)
```

## কোড উদাহরণ

```python
import os
import tempfile
from contextlib import contextmanager, suppress, ExitStack


# 1. Class-based: temporarily change the working directory
class ChangeDir:
    def __init__(self, path):
        self.path = path

    def __enter__(self):
        self.old = os.getcwd()
        os.chdir(self.path)
        return self.path

    def __exit__(self, exc_type, exc, tb):
        os.chdir(self.old)          # restore, even if the block failed
        return False                # do not hide errors


# 2. Generator-based: the same idea with less code
@contextmanager
def indented(level):
    prefix = "  " * level
    print(prefix + "{")
    try:
        yield prefix + "  "
    finally:                        # without finally, an exception would skip the closing line
        print(prefix + "}")


start = os.getcwd()
with tempfile.TemporaryDirectory() as tmp:
    with ChangeDir(tmp):
        print("inside temp dir:", os.path.samefile(os.getcwd(), tmp))
    print("restored:", os.getcwd() == start)

with indented(0) as pad:
    print(pad + "name: Rina")
    with indented(1) as pad2:
        print(pad2 + "city: Dhaka")


# 3. Ready-made helpers
with suppress(FileNotFoundError):   # "ignore this specific error"
    os.remove("does-not-exist.txt")
print("no crash")

with ExitStack() as stack:          # manage a dynamic number of context managers
    files = [stack.enter_context(tempfile.TemporaryFile()) for _ in range(3)]
    print(len(files), "temporary files open")
print("all closed:", all(f.closed for f in files))
```

## ধাপে ধাপে বিশ্লেষণ

1. `ChangeDir.__enter__` বর্তমান ডিরেক্টরি মনে রাখে, নতুনটিতে যায় এবং path রিটার্ন করে (`as` লক্ষ্য থাকলে যা পেত)।
2. `__exit__` পুরোনো ডিরেক্টরিতে ফিরিয়ে আনে। `with` কলটি নিশ্চিত করে বলে ব্লক ক্র্যাশ করলেও প্রোগ্রামের বাকি অংশ কখনো ভুল
   ফোল্ডারে চলে না।
3. `__exit__` `False` রিটার্ন করে, তাই ব্লকের যেকোনো exception cleanup-এর পরে আবার ওঠে। নীরবে এরর চেপে দেওয়া হওয়া উচিত
   ভেবেচিন্তে নেওয়া, বিরল সিদ্ধান্ত।
4. `@contextmanager def indented` enter-এ `yield` পর্যন্ত চলে, আর exit-এ `yield`-এর পর থেকে চলতে থাকে। ব্লক exception তুললে
   তা generator-এর *ভেতরে* `yield` লাইনে ছোড়া হয় - সেজন্যই teardown আছে `finally`-তে। এটি না থাকলে এররের সময় শেষের বন্ধনীটি
   বাদ পড়ত।
5. নেস্টিং স্বাভাবিকভাবেই কাজ করে: ভেতরের manager বাইরেরটির আগে exit করে (শেষে ঢোকা আগে বের হয়)।
6. `tempfile.TemporaryDirectory()` নিজেই একটি context manager, যা exit-এ ফোল্ডারটি মুছে ফেলে।
7. `contextlib.suppress(FileNotFoundError)` একটি ক্ষুদ্র manager যার `__exit__` কেবল ওই exception টাইপের জন্য `True` রিটার্ন
   করে। খালি `try/except: pass`-এর চেয়ে এটি পড়তে ভালো।
8. `ExitStack` যেকোনো সংখ্যক manager-এ ঢুকতে দেয় এবং `with` শেষ হলে সবগুলো উল্টো ক্রমে বন্ধ করে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি ডিরেক্টরি ফিরিয়ে আনা ও ফাইল বন্ধ করা হয়েছে। একই ধারণা দিয়ে **হয় সব, নয় কিছুই না** ধরনের আপডেট করা
যায়: মাঝপথে কিছু ব্যর্থ হলে ডেটা আগের অবস্থায় ফিরিয়ে দাও। ডেটাবেস transaction এভাবেই কাজ করে।

```python
from contextlib import contextmanager


@contextmanager
def transaction(accounts):
    snapshot = dict(accounts)            # copy before anyone changes it
    try:
        yield accounts
    except Exception as error:
        accounts.clear()
        accounts.update(snapshot)        # roll back
        print("rolled back:", error)
        raise
    else:
        print("committed")


def transfer(accounts, source, target, amount):
    with transaction(accounts) as data:
        data[target] += amount
        if data[source] < amount:
            raise ValueError("not enough money")
        data[source] -= amount


bank = {"rina": 500, "tamim": 100}
transfer(bank, "rina", "tamim", 200)
print(bank)

try:
    transfer(bank, "tamim", "rina", 1000)
except ValueError:
    print("transfer failed")
print(bank)
```

এখানে নতুন যা আছে:

* **`yield`-এর চারপাশে `try` / `except` / `else`** কেবল cleanup নয়, ব্যর্থতা ও সাফল্যের জন্য আলাদা সমাপ্তি দেয়।
* **প্রথম transfer সফল হয়**, প্রিন্ট করে `committed` এবং তারপর `{'rina': 300, 'tamim': 300}`।
* **দ্বিতীয়টি আগে `rina`-তে যোগ করে, তারপর ব্যর্থ হয়।** Snapshot সেই অর্ধেক-করা পরিবর্তন ফিরিয়ে দেয় এবং প্রিন্ট করে
  `rolled back: not enough money`।
* **একা `raise` এররটি সামনে পাঠায়**, তাই কলার প্রিন্ট করে `transfer failed`। এটি না থাকলে generator exception-টি গিলে ফেলত।
  শেষ লাইন দেখায় অপরিবর্তিত `{'rina': 300, 'tamim': 300}`।
* `dict(accounts)` একটি shallow copy, যা এখানে যথেষ্ট, কারণ মানগুলো সংখ্যা।

## সাধারণ ভুলগুলো

* `@contextmanager` ফাংশনে **`yield`-এর চারপাশে `try/finally` ভুলে যাওয়া**, ফলে body exception তুললে cleanup বাদ পড়ে।
* **ভুল করে `__exit__` থেকে `True` রিটার্ন করা** (যেমন `return self.cleanup()`, যেখানে cleanup truthy কিছু রিটার্ন করে) - এরর
  নীরবে উধাও হয়।
* **ব্লকের পরে resource ব্যবহার করা।** `with open(p) as f: ...` এর পরে বাইরে `f.read()` করলে
  `ValueError: I/O operation on closed file` আসে।
* `@contextmanager` generator-এ **দুবার yield করা**: `RuntimeError: generator didn't stop`।
* **context manager হিসেবে `sqlite3.Connection` connection বন্ধ করে ভাবা।** এটি transaction commit বা rollback করে কিন্তু
  connection খোলা রাখে - SQL লেসনে এটি দেখবেন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **Banner।** ক্লাস-ভিত্তিক একটি manager লিখুন যা enter-এ `start` ও exit-এ `end` প্রিন্ট করে, ভেতরে `work` প্রিন্ট করুন।
   *প্রত্যাশিত:* `start`, `work`, `end`।
2. **Generator সংস্করণ।** `@contextmanager` ও `try/finally` দিয়ে আবার লিখুন, তারপর ভেতরে `ValueError` raise করে বাইরে ধরুন।
   *প্রত্যাশিত:* `start`, `end`, `caught`।
3. **Suppress।** `print(1 / 0)`-এর চারপাশে `contextlib.suppress(ZeroDivisionError)` ব্যবহার করুন, তারপর `still running`
   প্রিন্ট করুন। *প্রত্যাশিত:* কেবল `still running`।

প্রতিটি manager দুবার পরীক্ষা করুন: একবার সফল হওয়া ব্লক দিয়ে, একবার exception তোলা ব্লক দিয়ে।

## ছোট অ্যাসাইনমেন্ট

`@contextmanager def capture_lines()` লিখুন যা সাময়িকভাবে `sys.stdout`-কে একটি `io.StringIO` দিয়ে বদলায়, একটি লিস্ট yield
করে, এবং exit-এ `sys.stdout` ফিরিয়ে এনে ধরা লাইনগুলো দিয়ে লিস্টটি ভরে। ব্লকের ভেতরে তিনটি লাইন প্রিন্ট করে বাইরে লিস্টের দৈর্ঘ্য
দেখে পরীক্ষা করুন। তারপর ব্লকটিকে দিয়ে exception তোলান এবং প্রমাণ করুন `sys.stdout` তবুও ফিরে আসে (ইঙ্গিত:
`contextlib.redirect_stdout` আছে - আপনার সংস্করণটি তার সাথে তুলনা করুন)।

## সারসংক্ষেপ

* ব্লক যেভাবেই শেষ হোক, `with` ব্লকের আগে `__enter__` ও পরে `__exit__` কল করে।
* `__exit__` exception-এর বিবরণ পায় এবং কেবল truthy মান রিটার্ন করলেই exception চেপে দেয়।
* `@contextlib.contextmanager` একটি `yield`-ওয়ালা generator-কে context manager বানায়; `yield`-কে `try/finally`-তে রাখুন।
* `contextlib.suppress`, `ExitStack`, `tempfile.TemporaryDirectory` ও `redirect_stdout` দৈনন্দিন অনেক চাহিদা মেটায়।
* এরপর ভাষার মূল অংশ ছেড়ে পেশাদার প্রজেক্ট সাজানো শুরু করবেন, প্রথমে **virtual environment**।
