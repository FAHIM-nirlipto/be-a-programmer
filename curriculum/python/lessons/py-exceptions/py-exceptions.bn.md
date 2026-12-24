---
title: "Exception - সুন্দরভাবে এরর সামলানো"
objectives:
  - "Traceback নিচ থেকে উপরে পড়ে ব্যর্থ লাইন ও exception-এর ধরন শনাক্ত করা।"
  - "নির্দিষ্ট ধরনের exception ধরে try / except / else / finally দিয়ে প্রত্যাশিত এরর সামলানো।"
  - "স্পষ্ট মেসেজসহ exception raise করা এবং একটি সরল custom exception ডিফাইন করা।"
  - "\"লাফ দেওয়ার আগে দেখে নাও\" যাচাই আর \"ক্ষমা চাওয়া সহজ\" ধরনের handling-এর মধ্যে বেছে নেওয়া।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "int(\"abc\") থেকে ValueError ওঠে, তাই \"converted\" বাদ পড়ে। finally সবসময় চলে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "try ব্লকে কোনো exception না ঘটলেই কেবল else ব্লক চলে।"
  - question: Traceback-এর কোথায় আসল এরর মেসেজ ও exception-এর ধরন থাকে?
    options:
      - "একেবারে প্রথম লাইনে"
      - "শেষ লাইনে"
      - "মাঝখানে"
      - "Traceback-এ exception-এর ধরন থাকে না"
    explanation: "Traceback নিচ থেকে উপরে পড়ুন। শেষ লাইনে exception-এর ধরন ও মেসেজ; উপরের লাইনগুলোতে সেখানে পৌঁছানোর কল চেইন।"
  - question: "খালি `except:` (বা `except Exception: pass`) সাধারণত খারাপ ধারণা কেন?"
    options:
      - "এটি ধীর"
      - "এটি বাগ ও টাইপোসহ সব এরর লুকিয়ে ফেলে, ফলে সমস্যা নীরব ভুল আচরণে পরিণত হয়"
      - "পাইথন 3-এ এটি syntax error"
      - "এটি কেবল KeyboardInterrupt ধরে"
    explanation: "কেবল সেই exception ধরুন যা আপনি আশা করেন এবং সামলাতে জানেন। অপ্রত্যাশিতগুলো জোরেশোরে ক্র্যাশ করুক, যাতে ঠিক করা যায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "raise মেসেজসহ exception তৈরি করে; `as e` সেটি bind করে, আর প্রিন্ট করলে মেসেজটি দেখায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "রিটার্ন মান ঠিক হয়ে যাওয়ার পরে, কিন্তু ফাংশন সেটি হাতে তুলে দেওয়ার আগে finally চলে।"
  - question: "একই try statement-এ `except ValueError` এর উপরে `except Exception` লেখা আছে। ValueError উঠলে কী হবে?"
    options:
      - "দুটি ব্লকই চলবে"
      - "except Exception ব্লক চলবে, আর ValueError ব্লকে কখনো পৌঁছানো যাবে না"
      - "পাইথন সবচেয়ে নির্দিষ্ট ব্লকটি বেছে নেয়, তাই ValueError চলবে"
      - "এটি SyntaxError"
    explanation: "clause-গুলো উপর থেকে নিচে যাচাই হয় এবং প্রথম মিলটিই জেতে। ValueError হলো Exception-এর subclass, তাই নির্দিষ্ট clause-টি আগে রাখুন।"
exercise:
  prompt: >
    লিস্টে কিছু অবৈধ এন্ট্রি আছে। প্রতিটি আইটেমকে int-এ রূপান্তর করুন, খারাপগুলো বাদ দিন এবং বৈধ সংখ্যাগুলোর যোগফল প্রিন্ট
    করুন: `Total: 60`। এখন প্রোগ্রামটি "ten"-এ ক্র্যাশ করে।
  hint: "কেবল রূপান্তরটুকু try-এর ভেতরে রাখুন এবং খারাপ টেক্সটের জন্য int() যে নির্দিষ্ট exception তোলে সেটি ধরুন। বাদ দিতে continue ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রোগ্রাম বাস করে এক এলোমেলো দুনিয়ায়। যেখানে আপনি 10 আশা করেন সেখানে ব্যবহারকারী টাইপ করে "ten", ফাইল হারিয়ে যায়,
নেটওয়ার্ক বিচ্ছিন্ন হয়, আর বাস্তব ডেটা থেকে শূন্য দিয়ে ভাগ ঢুকে পড়ে। Error handling না থাকলে একটি খারাপ ইনপুটে পুরো
প্রোগ্রাম ক্র্যাশ করে এবং ব্যবহারকারী লাল লেখার দেয়াল দেখে। আবার **অসতর্ক** error handling-এ সমস্যা নীরবে গিলে ফেলা
হয় এবং প্রোগ্রাম ভুল ফলাফল দেয় - যা আরও খারাপ। পেশাদার কোড প্রত্যাশিত এরর সামলায়, স্পষ্টভাবে জানায়, আর আসল বাগকে
জোরেশোরে ব্যর্থ হতে দেয় যাতে তা ঠিক করা যায়।

## সহজ ব্যাখ্যা

রান করার সময় কিছু ভুল হলে পাইথন একটি **exception raise করে** - সমস্যাটির বর্ণনা দেওয়া একটি অবজেক্ট, যেমন
`ValueError`, `KeyError`, `ZeroDivisionError`, `FileNotFoundError` বা `TypeError`। কেউ সেটি **handle** না করলে প্রোগ্রাম
থেমে যায় এবং একটি **traceback** প্রিন্ট করে।

**Traceback পড়া** - নিচ থেকে শুরু করুন:

```text
Traceback (most recent call last):
  File "shop.py", line 9, in <module>
    print(average([]))
  File "shop.py", line 3, in average
    return sum(values) / len(values)
           ~~~~~~~~~~~~^~~~~~~~~~~~~
ZeroDivisionError: division by zero
```

শেষ লাইন বলে *কী* ঘটেছে (`ZeroDivisionError: division by zero`)। তার ঠিক উপরের frame বলে *কোথায়* (লাইন 3,
`average`-এ)। তার উপরের frame-গুলো দেখায় *আমরা সেখানে কীভাবে পৌঁছালাম* (লাইন 9 থেকে কল হয়েছে)।

**Handling**-এর জন্য `try`/`except`:

```python norun
try:
    quantity = int(text)          # code that might fail
except ValueError:                # runs only for this type of error
    quantity = 1
else:                             # runs only if no exception happened
    print("parsed", quantity)
finally:                          # always runs - cleanup goes here
    print("input processed")
```

* **নির্দিষ্ট** exception ধরুন। কয়েকটি একসাথে দেওয়া যায়: `except (ValueError, TypeError):`।
* `except ValueError as e:` আপনাকে exception অবজেক্টটি দেয়; `str(e)` তার মেসেজ।
* `try` ব্লক ছোট রাখুন - কেবল যে লাইনটি ব্যর্থ হতে পারে - যাতে ভুল করে অন্য লাইনের এরর ধরা না পড়ে।

নিজে exception **raise** করা মানে জানানো যে কলার নিয়ম ভেঙেছে: `raise ValueError("amount must be positive")`।
**Custom exception** হলো `Exception` থেকে inherit করা একটি ক্লাস: `class InsufficientFundsError(Exception): pass`।
`except` ব্লকের ভেতরে একা `raise` বর্তমান exception-টিকে আবার তোলে, যেমন লগ করার পরে।

দুটি স্টাইল আছে। **LBYL** ("look before you leap") আগে যাচাই করে: `if key in d:`। **EAFP** ("easier to ask
forgiveness than permission") সোজা চেষ্টা করে এবং ব্যর্থতা সামলায়: `try: d[key] except KeyError:`। ব্যর্থতা যখন বিরল,
বা আগে যাচাই করলে race হতে পারে (যাচাই আর open-এর মাঝখানে ফাইল উধাও হতে পারে), তখন পাইথন EAFP পছন্দ করে।

## বাস্তব জীবনের উপমা

সার্কাসের ট্রাপিজ শিল্পী নিরাপত্তা জাল নিয়ে খেলা দেখান। জালটি পাতা থাকে ঠিক ঝুঁকিপূর্ণ অংশের নিচে (`try` ব্লক), সেটি
বানানো পড়ে যাওয়া সামলানোর জন্য (নির্দিষ্ট exception-এর ধরন), আর প্রতিটি শো-এর পরে কেউ পড়ুক বা না পড়ুক সরঞ্জাম
পরীক্ষা করা হয় (`finally`)। সার্কাস যা **করে না** তা হলো পুরো ভবনের নিচে জাল পেতে তাতে যে-ই পড়ুক উপেক্ষা করা - সেটাই
খালি `except:`। ভাঙা হাত নিয়ে কেউ জালে পড়ে থাকলেও নজরে আসবে না।

## ছবিতে ব্যাখ্যা

```text
  try:  -------- লাইন ধরে ধরে চলে --------+
        |                                  |
        | exception উঠেছে?                  |
        |   হ্যাঁ -> মিল থাকা except? -হ্যাঁ-+--> except ব্লক ---+
        |            |                                         |
        |            না -> কলারের কাছে চলে যায় (কেউ না          |
        |                  সামলালে ক্র্যাশ)                       |
        |   না  -> else ব্লক ----------------------------------- +
        |                                                      |
        +------------------------> finally (সবসময়) <----------+
```

## কোড উদাহরণ

```python
class InsufficientFundsError(Exception):
    """Raised when a withdrawal is bigger than the balance."""


def withdraw(balance: float, amount: float) -> float:
    if amount <= 0:
        raise ValueError(f"amount must be positive, got {amount}")
    if amount > balance:
        raise InsufficientFundsError(f"balance {balance} is less than {amount}")
    return balance - amount


def parse_amount(text: str) -> float | None:
    try:
        return float(text)
    except ValueError:
        return None


balance = 1000.0
for request in ["200", "abc", "-50", "5000", "300"]:
    amount = parse_amount(request)
    if amount is None:
        print(f"{request!r}: not a number")
        continue
    try:
        balance = withdraw(balance, amount)
    except InsufficientFundsError as error:
        print(f"{request!r}: refused - {error}")
    except ValueError as error:
        print(f"{request!r}: invalid - {error}")
    else:
        print(f"{request!r}: ok, balance now {balance:.2f}")
    finally:
        pass  # e.g. write an audit log entry here

stock = {"tea": 5}
try:
    print(stock["coffee"])
except KeyError as missing:
    print("unknown product:", missing)
```

## ধাপে ধাপে বিশ্লেষণ

1. `InsufficientFundsError` `Exception` থেকে inherit করে। body হিসেবে তার docstring-ই যথেষ্ট। একটি নির্দিষ্ট নাম থাকলে
   কলার এই ঘটনাটি অন্য এরর থেকে আলাদা করে সামলাতে পারে।
2. `withdraw` তার আর্গুমেন্ট যাচাই করে এবং খারাপ মানটি সহ মেসেজ দিয়ে `raise` করে - লগ পড়ার সময় ভবিষ্যতের আপনি কৃতজ্ঞ
   থাকবেন।
3. `parse_amount` EAFP ব্যবহার করে: সরাসরি `float(text)` চেষ্টা করে এবং ব্যর্থতাকে `None`-এ বদলে দেয়। তার return type
   `float | None` সেটিই জানায়।
4. লুপে `"abc"` হয়ে যায় `None` এবং জানানো হয়। `"-50"` থেকে `withdraw`-এর ভেতরে `ValueError` ওঠে; `"5000"` থেকে
   `InsufficientFundsError`। প্রতিটি তার মিল থাকা `except` ধরে।
5. `except` clause-গুলো ক্রম অনুযায়ী যাচাই হয়; বেশি সাধারণ ধরনের আগে বেশি নির্দিষ্ট ধরন রাখুন।
6. `else` কেবল সফল উত্তোলনে চলে; `finally` সব ক্ষেত্রেই চলত।
7. না-থাকা dict key থেকে `KeyError` ওঠে, আর তার মেসেজ হলো key-টি নিজেই, প্রিন্ট হয় `'coffee'` হিসেবে।

আউটপুট:

```text
'200': ok, balance now 800.00
'abc': not a number
'-50': invalid - amount must be positive, got -50.0
'5000': refused - balance 800.0 is less than 5000.0
'300': ok, balance now 500.00
unknown product: 'coffee'
```

## আরেকটি উদাহরণ

প্রথম উদাহরণে এরর যেখানে ঘটেছে সেখানেই সামলানো হয়েছে। বড় প্রোগ্রামে নিচু স্তরের একটি এররকে প্রায়ই এমন এররে **অনুবাদ**
করা হয় যা কলারের কাছে অর্থপূর্ণ, আর একটি ব্যাচের ব্যর্থ আইটেমের কথা জানিয়ে বাকিগুলো চালু রাখা হয়।

```python
class ConfigError(Exception):
    """A problem in the settings, explained in the application's own words."""


def read_port(settings):
    try:
        port = int(settings["port"])
    except KeyError as err:
        raise ConfigError("port is missing") from err
    except ValueError as err:
        raise ConfigError(f"port is not a number: {settings['port']!r}") from err
    if not 0 < port < 65536:
        raise ConfigError(f"port out of range: {port}")
    return port


servers = {
    "web": {"port": "8080"},
    "db": {},
    "cache": {"port": "six"},
    "mail": {"port": "70000"},
}

for name, settings in servers.items():
    try:
        port = read_port(settings)
    except ConfigError as error:
        cause = type(error.__cause__).__name__
        print(f"{name}: {error} (cause: {cause})")
    else:
        print(f"{name}: listening on {port}")
```

এখানে নতুন যা আছে:

* **Exception অনুবাদ করা।** `read_port`-এর কলারকে কেবল `ConfigError` চিনলেই চলে, ভেতরে `KeyError` হলো না `ValueError`
  তা জানতে হয় না।
* **`raise ... from err` আসল এররটি রেখে দেয়** `__cause__`-এ, আর traceback দুটোই দেখাত।
* **আপনার নিজের যাচাইও একই ধরনটি তোলে।** range পরীক্ষার কোনো আসল এরর নেই, তাই `__cause__` হলো `None` এবং তার ধরনের নাম
  প্রিন্ট হয় `NoneType` হিসেবে।
* **একটি খারাপ এন্ট্রি লুপ থামায় না।** আউটপুট: `web: listening on 8080`,
  `db: port is missing (cause: KeyError)`, `cache: port is not a number: 'six' (cause: ValueError)` এবং
  `mail: port out of range: 70000 (cause: NoneType)`।

## সাধারণ ভুলগুলো

* **খালি `except:` বা `except Exception: pass`।** নীরব ব্যর্থতা। যা আশা করেন তা ধরুন; বাকিগুলো অন্তত লগ করুন।
* **বিশাল `try` ব্লক।** তখন `except` সেই লাইনগুলোর এররও ধরে ফেলে যেগুলো আপনি রক্ষা করতে চাননি।
* **ভুল ধরন ধরা।** `int("x")` থেকে ওঠে `ValueError`, `TypeError` নয়। `except` লেখার আগে traceback পড়ে আসল ধরনটি জানুন।
* **সর্বত্র সাধারণ control flow-এর জন্য exception ব্যবহার।** স্বাভাবিকভাবেই খালি হতে পারে এমন লিস্টের জন্য `IndexError`
  ধরার চেয়ে `if not items:` বেশি পরিষ্কার।
* **আসল এরর হারানো।** Exception অনুবাদ করার সময় chain করুন: `raise ConfigError("bad file") from err`।
* **`finally` থেকে রিটার্ন করা।** `finally`-র `return` যেকোনো exception গিলে ফেলে - এড়িয়ে চলুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **নিরাপদ lookup।** `price_of(prices, name)` লিখুন যা দাম রিটার্ন করে, অথবা `KeyError` ধরার পর `0`। `prices = {"tea": 20}`
   দিয়ে `"tea"` ও `"milk"`-এর ফলাফল প্রিন্ট করুন। *প্রত্যাশিত:* `20` এবং `0`।
2. **দুই ধরনের exception।** `half(value)` লিখুন যা `int(value) / 2` রিটার্ন করে, অথবা `ValueError` ও `TypeError` দুই
   ক্ষেত্রেই `bad input` টেক্সট। `"10"`, `"x"` ও `None` দিয়ে কল করুন। *প্রত্যাশিত:* `5.0`, `bad input`, `bad input`।
3. **নিজের এরর তোলা।** `TooYoungError(Exception)` ডিফাইন করুন, `age < 13` হলে `register(age)` থেকে সেটি raise করুন, এবং
   `register(9)`-এর মেসেজ প্রিন্ট করুন। *প্রত্যাশিত:* আপনার পছন্দের এমন একটি মেসেজ যাতে `9` আছে।

কোড রান করার **আগে** লিখে রাখুন কোন exception আশা করছেন; অনুমান করে মিলিয়ে দেখলে প্রচলিত ধরনগুলো শেখা হয়ে যায়।

## ছোট অ্যাসাইনমেন্ট

`safe_input_sum.py` লিখুন যা `["12", "4.5", "x", "", "-3"]` এর মতো স্ট্রিংয়ের একটি লিস্ট প্রসেস করে। প্রতিটিকে `float`
দিয়ে রূপান্তর করুন, বৈধ সংখ্যাগুলো জমান, এবং কয়টি অবৈধ ও *কেন* তার একটি সারাংশ প্রিন্ট করুন (exception মেসেজগুলো রেখে
দিন)। তারপর `divide(a, b)` লিখুন যা `b` শূন্য হলে সহায়ক মেসেজসহ একটি custom `InvalidDivisorError` raise করে, `try`-এর
ভেতরে কল করে মেসেজটি প্রিন্ট করুন। সবশেষে একটি নেস্টেড ফাংশন কলের ভেতরে ইচ্ছে করে একটি uncaught exception ঘটান এবং
traceback নিচ থেকে উপরে পড়ার অনুশীলন করুন।

## সারসংক্ষেপ

* Exception হলো run-time এররের বর্ণনা দেওয়া অবজেক্ট; unhandled থাকলে traceback দিয়ে প্রোগ্রাম থামে।
* Traceback নিচ থেকে উপরে পড়ুন: ধরন ও মেসেজ শেষে, ব্যর্থ লাইন তার ঠিক উপরে।
* `try` / `except SpecificError` / `else` / `finally` - `try` ছোট রাখুন এবং কেবল প্রত্যাশিতটাই ধরুন।
* `raise ValueError("clear message")`; custom exception `Exception` থেকে inherit করে।
* কখনো নীরবে এরর গিলবেন না; আসল বাগকে জোরেশোরে ব্যর্থ হতে দিন।
