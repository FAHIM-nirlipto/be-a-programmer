---
title: "Logging"
objectives:
  - ব্যাখ্যা করা কেন কারও নজরদারি ছাড়া চলা যেকোনো কিছুর জন্য print-এর চেয়ে logging ভালো।
  - পাঁচটি স্ট্যান্ডার্ড level ব্যবহার করা এবং একটি বার্তার জন্য সঠিক level বেছে নেওয়া।
  - basicConfig, একটি format string ও একটি level দিয়ে logging একবারই কনফিগার করা।
  - module logger (getLogger(__name__)), handler, formatter এবং logger.exception ব্যবহার করা।
quiz:
  - question: সবচেয়ে কম গুরুতর থেকে সবচেয়ে বেশি গুরুতর - level-গুলোর সঠিক ক্রম কোনটি?
    options:
      - "INFO, DEBUG, WARNING, ERROR, CRITICAL"
      - "DEBUG, INFO, WARNING, ERROR, CRITICAL"
      - "DEBUG, WARNING, INFO, CRITICAL, ERROR"
      - "TRACE, DEBUG, INFO, ERROR, FATAL"
    explanation: সংখ্যার হিসাবে DEBUG=10, INFO=20, WARNING=30, ERROR=40, CRITICAL=50।
  - question: এটি (stdout-এ) কী প্রিন্ট করে?
    explanation: "INFO হলো WARNING সীমার নিচে, তাই সেটি বাদ পড়ে। আর্গুমেন্ট দেওয়া হয়েছে বলে বার্তাটি %-ফরম্যাট হয়, ফলে %d হয়ে যায় 91 এবং %% হয়ে যায় একটিমাত্র %।"
  - question: "f-string-এর বদলে `log.info(\"user %s logged in\", name)` কেন লিখবেন?"
    options:
      - "logging-এ f-string ব্যবহারের অনুমতি নেই"
      - "রেকর্ডটি সত্যিই emit হলে তবেই বার্তাটি ফরম্যাট হয়, আর টুলগুলো template ধরে বার্তাগুলোকে গ্রুপ করতে পারে"
      - "এটি টাইপ করতে কম সময় লাগে"
      - "এটি নামটিকে encrypt করে"
    explanation: Lazy %-স্টাইল আর্গুমেন্ট ফিল্টার হয়ে যাওয়া বার্তার ফরম্যাটিং খরচ বাঁচায় এবং template-কে স্থির রাখে।
  - question: "logger.error(\"failed\")-এর তুলনায় logger.exception(\"failed\") বাড়তি কী যোগ করে?"
    options:
      - "কিছুই না"
      - "এই মুহূর্তে যে exception হ্যান্ডেল হচ্ছে তার সম্পূর্ণ traceback"
      - "এটি exception-টি আবার raise করে"
      - "এটি একটি ইমেইল পাঠায়"
    explanation: এটি except ব্লকের ভেতরে কল করুন; এটি ERROR level-এ লগ করে এবং সাথে traceback জুড়ে দেয়।
  - question: একটি অ্যাপ্লিকেশনে logging.basicConfig কোথায় কল করা উচিত?
    options:
      - "প্রতিটি module-এর একদম উপরে"
      - "একবারই, অ্যাপ্লিকেশনের entry point-এ; library module-গুলো শুধু getLogger(__name__) কল করে"
      - "লগ করে এমন প্রতিটি ফাংশনের ভেতরে"
      - "কখনোই না"
    explanation: কনফিগারেশন হলো অ্যাপ্লিকেশনের সিদ্ধান্ত। Library শুধু logger তৈরি করে আর লগ করে।
  - question: এটি (stdout-এ) কী প্রিন্ট করে?
    explanation: "shop.cart-এর নিজের কোনো level নেই, তাই এটি তার parent \"shop\" থেকে ERROR উত্তরাধিকারসূত্রে পায় এবং warning-টি বাদ পড়ে। \"bank\" কিন্তু \"shop\"-এর অধীনে নয়, তাই এটি root-এর level INFO ব্যবহার করে।"
  - question: "root logger আছে DEBUG-এ। একটি console handler আছে INFO-তে, আর একটি file handler WARNING-এ। `log.info(\"order placed\")` শেষ পর্যন্ত কোথায় গিয়ে পৌঁছায়?"
    options:
      - "console ও ফাইল - দুই জায়গাতেই"
      - "শুধু console-এ - file handler-এর নিজের level এটিকে ফিরিয়ে দেয়"
      - "শুধু ফাইলে"
      - "কোথাও না, কারণ INFO হলো DEBUG-এর উপরে"
    explanation: "একটি রেকর্ড প্রথমে logger-এর level পার হয় (INFO >= DEBUG, ঠিক আছে), তারপর প্রতিটি handler নিজের level দিয়ে ছাঁকে। INFO console handler পার হয়ে যায়, কিন্তু file handler-এর WARNING-এর নিচে পড়ে।"
exercise:
  prompt: >
    logging এমনভাবে কনফিগার করুন যাতে বার্তাগুলো **stdout**-এ যায়, format হয় `LEVEL:logger-name:message`, এবং শুধু
    INFO ও তার উপরের বার্তাগুলোই দেখা যায়। প্রোগ্রামটি হুবহু প্রত্যাশিত তিনটি লাইনই প্রিন্ট করবে।
  hint: logging.basicConfig(stream=sys.stdout, level=logging.INFO, format="%(levelname)s:%(name)s:%(message)s")
---

## কেন এটা গুরুত্বপূর্ণ

আপনি যতক্ষণ কিবোর্ডের সামনে বসে আছেন, `print()` একদম ঠিকঠাক কাজ দেয়। কিন্তু একটি web service, রাতের বেলার একটি
import job বা একটি scraper চলে এমন সময়ে, যখন কেউ তাকিয়ে নেই। রাত ২টায় কিছু গোলমাল হলে একমাত্র সাক্ষী হলো log।
পেশাদার মানের log এই প্রশ্নগুলোর উত্তর দেয়: ঘটনাটা *কখন* ঘটেছে, কোডের *কোথায়*, এটি *কতটা গুরুতর*, আর প্রেক্ষাপটটা
*কী* ছিল (order id, user, ফাইল)?

`print` এসব পারে না। এর কোনো severity নেই, timestamp নেই, production-এ কোলাহলপূর্ণ debug আউটপুট বন্ধ করার কোনো উপায়
নেই, আর এটি সবসময় console-এই যায়। পাইথনের built-in `logging` module এই সবকিছুর সমাধান দেয়, এবং প্রতিটি বড় framework -
Django, Flask, requests, SQLAlchemy - এটিই ব্যবহার করে; তাই এটি শিখলে *তাদের* log পড়তেও শেখা হয়ে যায়।

## সহজ ব্যাখ্যা

* আপনি একটি **logger** তৈরি করেন (`log = logging.getLogger(__name__)`) এবং প্রতিটি severity **level**-এর জন্য আলাদা
  একটি মেথড কল করেন:

| Level | কীসের জন্য ব্যবহার করবেন | উদাহরণ |
|---|---|---|
| `debug` | ডেভেলপ করার সময় কাজে লাগে এমন খুঁটিনাটি | "parsed 12 rows from header" |
| `info` | স্বাভাবিক মাইলফলক | "server started on port 8000" |
| `warning` | অপ্রত্যাশিত, তবে সামলে নেওয়া হয়েছে | "config missing, using default" |
| `error` | একটি অপারেশন ব্যর্থ হয়েছে | "payment for order 77 failed" |
| `critical` | অ্যাপ আর চলতে পারছে না | "database unreachable, shutting down" |

* **কনফিগারেশন** ঠিক করে কোন কোন level দেখানো হবে, লাইনগুলো দেখতে কেমন হবে এবং সেগুলো কোথায় যাবে (console, ফাইল,
  বাইরের কোনো সার্ভিস)। কনফিগার করবেন **একবারই**, প্রোগ্রাম শুরুর সময়।
* কনফিগার করা level-এর নিচের বার্তাগুলো প্রায় বিনা খরচে ফেলে দেওয়া হয়, তাই `debug` কলগুলো কোডে রেখে দিতে পারেন।

## বাস্তব জীবনের উপমা

জাহাজের logbook-এর কথা ভাবুন। ক্যাপ্টেন যেখানে-সেখানে কাগজে আঁকিবুঁকি করেন না; প্রতিটি এন্ট্রিতে থাকে সময়, কে লিখেছেন
এবং সেটি কতটা গুরুত্বপূর্ণ: "নিয়মিত - বাতিঘর পার হলাম", "সতর্কতা - সামনে কুয়াশা", "জরুরি - ইঞ্জিনে আগুন"। শান্ত
সমুদ্রে নাবিকেরা শুধু গুরুত্বপূর্ণ এন্ট্রিগুলোই পড়েন, কিন্তু কোনো দুর্ঘটনার পরে তদন্তকারীরা *সবকিছু* পড়তে পারেন। Level
বদলানো মানে আপনি কোন এন্ট্রিগুলো পড়বেন তা বেছে নেওয়া; এন্ট্রিগুলো কিন্তু যেভাবেই হোক লেখা হয়।

## ছবিতে ব্যাখ্যা

```text
 log.warning("stock low")                     configured once at start-up
        |                                     ---------------------------
        v
   Logger "shop.cart"  --level ok?-->  propagates to parent "shop" --> root logger
                                                                         |
                                     +-----------------------------------+------------------+
                                     v                                                      v
                          StreamHandler(stdout)                                 FileHandler("app.log")
                          level=INFO                                            level=WARNING
                          Formatter "%(levelname)s %(message)s"                  Formatter with %(asctime)s
```

## কোড উদাহরণ

```python
import logging
import sys

# 1. Configure once, at the entry point of the application
logging.basicConfig(
    stream=sys.stdout,
    level=logging.DEBUG,
    format="%(levelname)-8s %(name)s: %(message)s",
)

# 2. Each module creates its own logger, named after the module
log = logging.getLogger("inventory")


def restock(item: str, qty: int) -> int:
    log.debug("restock called with item=%s qty=%d", item, qty)
    if qty <= 0:
        log.warning("ignoring non-positive quantity %d for %s", qty, item)
        return 0
    log.info("restocked %d x %s", qty, item)
    return qty


def load_price(raw: str) -> float | None:
    try:
        return float(raw)
    except ValueError:
        log.exception("bad price %r", raw)      # ERROR level + traceback
        return None


restock("pen", 10)
restock("ink", 0)
load_price("12,50")

# 3. Change verbosity at runtime - e.g. from a --verbose flag
logging.getLogger().setLevel(logging.WARNING)
restock("pad", 5)                               # info is now hidden
log.warning("only warnings and above from here on")
```

দুটি handler (console + ফাইল) নিয়ে production-ধাঁচের সেটআপ, একটি খসড়া হিসেবে দেখানো হলো:

```python norun
import logging

def setup_logging(verbose: bool) -> None:
    root = logging.getLogger()
    root.setLevel(logging.DEBUG)

    console = logging.StreamHandler()
    console.setLevel(logging.DEBUG if verbose else logging.INFO)
    console.setFormatter(logging.Formatter("%(levelname)s %(message)s"))

    file = logging.FileHandler("app.log", encoding="utf-8")
    file.setLevel(logging.WARNING)
    file.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s:%(lineno)d %(message)s"))

    root.addHandler(console)
    root.addHandler(file)
```

## ধাপে ধাপে বিশ্লেষণ

1. `basicConfig` **root logger**-এ একটি handler জুড়ে দেয়। `stream=sys.stdout` আউটপুটকে stdout-এ পাঠায় (ডিফল্ট হলো
   stderr)। `level=DEBUG` সবকিছুকেই পার হতে দেয়। `%(levelname)-8s` level-টিকে ৮ অক্ষর পর্যন্ত চওড়া করে, যাতে
   বার্তাগুলো এক সারিতে থাকে।
2. `getLogger("inventory")` একটি নামযুক্ত logger রিটার্ন করে। আসল module-এ লিখবেন `getLogger(__name__)`, যাতে নামগুলো
   আপনার package-এর কাঠামো অনুসরণ করে (`shop.cart`, `shop.payments`) এবং আপনি এগুলোকে আলাদা আলাদাভাবে টিউন করতে
   পারেন।
3. `log.debug("... item=%s qty=%d", item, qty)` আর্গুমেন্টগুলো আলাদাভাবে পাস করে। রেকর্ডটি emit হলে তবেই ফরম্যাটিং
   হয় - ফিল্টার হয়ে যাওয়া একটি debug বার্তার খরচ প্রায় শূন্য।
4. `log.exception(...)` অবশ্যই `except`-এর ভেতরে কল করতে হবে। এটি ERROR level-এ লগ করে এবং traceback জুড়ে দেয়, পরে
   ডিবাগ করতে ঠিক যেটি আপনার দরকার। লগ করে তারপর চুপচাপ এগিয়ে যাবেন না, যদি না সেটিই সত্যিকারের সঠিক recovery হয়।
5. `logging.getLogger().setLevel(logging.WARNING)` রানটাইমে root-এর সীমা বাড়িয়ে দেয়; এর পরের `info` কলটি বাদ পড়ে।
   CLI টুলগুলো সাধারণত `-v`-কে DEBUG আর `-q`-কে WARNING-এর সাথে মিলিয়ে দেয়।
6. খসড়াটিতে প্রতিটি **handler**-এর নিজস্ব level ও **formatter** আছে: console দেখায় INFO+, আর ফাইল রাখে WARNING+,
   সাথে timestamp ও লাইন নম্বর। logger-এর level হলো প্রথম ছাঁকনি, handler-এর level দ্বিতীয়।

Python 3.12 প্রসঙ্গে: `logging.getHandlerByName()` ও `getHandlerNames()` যোগ হয়েছে; বড় অ্যাপের ক্ষেত্রে
`logging.config.dictConfig` পুরো সেটআপটি একটি dict বা একটি YAML/JSON ফাইল থেকে লোড করে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে ছিল একটি logger আর একটি আউটপুট। আসল অ্যাপ্লিকেশনে module থাকে অনেকগুলো, আর গন্তব্য সাধারণত দুটি। এখানে
একটি দোকানের দুটি module আছে - `shop.cart` আর `shop.payments`, একটি console আছে যা INFO ও তার উপরের বার্তা দেখায়,
আর আছে একটি "শুধু error" গন্তব্য - মেমরিতে রাখা একটি buffer, যা log ফাইলের জায়গায় কাজ করছে, যাতে আপনি এটি যেকোনো
জায়গায় রান করতে পারেন।

```python
import io
import logging
import sys

root = logging.getLogger()
root.setLevel(logging.DEBUG)

console = logging.StreamHandler(sys.stdout)
console.setLevel(logging.INFO)
console.setFormatter(logging.Formatter("%(levelname)s %(name)s: %(message)s"))
root.addHandler(console)

buffer = io.StringIO()                           # stands in for an errors-only log file
errors_only = logging.StreamHandler(buffer)
errors_only.setLevel(logging.ERROR)
errors_only.setFormatter(logging.Formatter("%(name)s|%(levelname)s|%(message)s"))
root.addHandler(errors_only)

cart = logging.getLogger("shop.cart")
payments = logging.getLogger("shop.payments")
cart.setLevel(logging.WARNING)                   # turn down one noisy module only

cart.info("added %s", "pen")                     # dropped by the cart logger's own level
cart.warning("cart of user %d is empty", 7)
payments.debug("raw response: %s", "{}")         # passes the logger, stopped by both handlers
payments.info("charging %d taka", 450)
payments.error("gateway timeout for order %d", 1001)

print("--- kept for the error file ---")
print(buffer.getvalue().strip())
```

এখানে নতুন যা আছে:

* এবার কোনো `basicConfig` নেই: সেটআপটি আমরা নিজের হাতে গড়েছি। root logger-এ ঝুলছে **দুটি handler**, প্রত্যেকটির
  নিজস্ব level আর নিজস্ব formatter আছে, তাই একই রেকর্ড দুটি ভিন্ন চেহারায় প্রিন্ট হতে পারে।
* `shop.cart` ও `shop.payments`-এর নিজেদের কোনো handler নেই। তাদের রেকর্ডগুলো উপরের দিকে root logger পর্যন্ত
  **propagate** করে, আর এ কারণেই root-কে একবার কনফিগার করাই প্রতিটি module-এর জন্য যথেষ্ট।
* `cart.setLevel(logging.WARNING)` অন্যগুলোকে না ছুঁয়ে কেবল একটি কোলাহলপূর্ণ module-কে চুপ করিয়ে দেয়: `cart.info` বাদ
  পড়ে, অথচ `payments.info` ঠিকই দেখা যায়। `payments`-এর নিজের কোনো level নেই, তাই এটি root থেকে DEBUG পায়।
* একটি রেকর্ডকে **দুটি ছাঁকনি** পার হতে হয়: প্রথমে logger-এর level, তারপর প্রতিটি handler-এর level। `payments.debug`
  logger পার হয়ে যায়, কিন্তু দুটি handler-ই একে ফিরিয়ে দেয়, তাই এটি কোথাও দেখা যায় না।
* console প্রিন্ট করে `WARNING shop.cart: cart of user 7 is empty`, `INFO shop.payments: charging 450 taka` এবং
  `ERROR shop.payments: gateway timeout for order 1001`। বিভাজক লাইনটির পরে buffer-এ থাকে ঠিক একটিই লাইন,
  `shop.payments|ERROR|gateway timeout for order 1001` - ERROR বা তার উপরের একমাত্র রেকর্ড।

## সাধারণ ভুলগুলো

* **কোনো কিছু আগেই লগ হয়ে যাওয়ার পরে `basicConfig` কল করা।** প্রথম log কলটিই root logger-কে নিজে থেকে কনফিগার করে
  ফেলে, আর এর পরের `basicConfig` কলগুলো কিছুই করে না (যদি না আপনি `force=True` পাস করেন)।
* **Log কলে f-string** (`log.info(f"user {u}")`): ফরম্যাটিং সবসময়ই চলে, আর log aggregation টুলগুলো একই template-এর
  বার্তাগুলোকে গ্রুপ করতে পারে না। লিখুন `log.info("user %s", u)`।
* **গোপন তথ্য লগ করা** - password, token, পুরো কার্ড নম্বর। Log অনেক সিস্টেমে কপি হয়ে যায়; সংবেদনশীল ডেটা মাস্ক করুন।
* **`except Exception: log.error(e)`** - এতে traceback হারিয়ে যায়। ব্যবহার করুন `log.exception("context")`।
* **Library থেকে `basicConfig` কল করা।** এতে অ্যাপ্লিকেশনের কনফিগারেশন ছিনতাই হয়ে যায়। Library শুধু
  `getLogger(__name__)` ব্যবহার করে।
* **সবকিছু INFO-তে।** প্রতিটি বার্তাই যদি INFO হয়, তাহলে কোনোটিই আলাদা করে চোখে পড়ে না। WARNING/ERROR তুলে রাখুন এমন
  জিনিসের জন্য, যা একজন মানুষের দেখা উচিত।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন। প্রতিটি অনুশীলনে
`stream=sys.stdout` দিয়ে আউটপুট stdout-এ পাঠান।

1. **সীমা (threshold)।** `basicConfig`-কে `level=logging.WARNING` এবং `"%(levelname)s|%(message)s"` format দিয়ে
   কনফিগার করুন। পাঁচটি level-এর প্রতিটিতে একবার করে `"m"` বার্তাটি লগ করুন।
   *প্রত্যাশিত:* তিনটি লাইন - `WARNING|m`, `ERROR|m`, `CRITICAL|m`।
2. **Lazy আর্গুমেন্ট।** একই কনফিগারেশন রেখে একটি `log.warning` কল লিখুন, যার template-এ `%s`, `%d` ও `%.2f`
   আছে এবং যার আর্গুমেন্ট হলো `"Rina"`, `3` ও `149.5`।
   *প্রত্যাশিত:* `WARNING|Rina bought 3 items for 149.50 taka`।
3. **Traceback ধরে রাখুন।** `int("abc")`-কে `try`/`except ValueError` দিয়ে মুড়ে দিন এবং `except`-এর ভেতরে
   `log.exception("bad number %r", "abc")` কল করুন। *প্রত্যাশিত:* `ERROR|bad number 'abc'` লাইনটি, তারপর একটি
   traceback যার শেষ লাইন `ValueError: invalid literal for int() with base 10: 'abc'`।

একেবারেই কিছু দেখা না গেলে চেনা দুটি কারণ আগে যাচাই করুন: level আপনার বার্তার চেয়ে উঁচুতে সেট করা, অথবা
`basicConfig` চলার আগেই কোনো কিছু লগ হয়ে গেছে।

## ছোট অ্যাসাইনমেন্ট

file-organiser বা expense-tracker-এর আইডিয়াটি নিন এবং তাতে logging যোগ করুন: একটি `--verbose` flag যা console-কে
DEBUG-এ নিয়ে যায়, প্রক্রিয়া করা প্রতিটি আইটেমের জন্য INFO বার্তা, বাদ দেওয়া ত্রুটিপূর্ণ লাইনের জন্য WARNING, আর
অপ্রত্যাশিত error-এর জন্য `log.exception`। একটি `FileHandler` যোগ করুন যা timestamp-সহ WARNING+ বার্তা `app.log`-এ
লেখে। ভালো ও খারাপ - দুই ধরনের ইনপুট দিয়েই এটি রান করুন এবং log ফাইলটি পড়ে যাচাই করুন, শুধু এটুকু দেখেই সমস্যাটি খুঁজে
পাওয়া সম্ভব কি না।

## সারসংক্ষেপ

* কারও নজরদারি ছাড়া চলে এমন যেকোনো কিছুর জন্য `print`-এর বদলে `logging` ব্যবহার করুন।
* পাঁচটি level - DEBUG, INFO, WARNING, ERROR, CRITICAL - আর একটি সীমা ঠিক করে দেয় কী কী দেখানো হবে।
* Entry point-এ একবারই কনফিগার করুন (`basicConfig` অথবা handler + formatter); module-গুলো ব্যবহার করে
  `getLogger(__name__)`।
* আর্গুমেন্ট lazy ভাবে পাস করুন (`"%s", value`), `except`-এর ভেতরে `log.exception` ব্যবহার করুন, গোপন তথ্য কখনো লগ
  করবেন না।
* এরপর: **pytest** দিয়ে স্বয়ংক্রিয়ভাবে প্রমাণ করা যে আপনার কোড কাজ করে।
