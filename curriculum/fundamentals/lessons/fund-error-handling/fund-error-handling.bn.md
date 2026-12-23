---
title: "এরর হ্যান্ডলিং"
objectives:
  - পাইথনের traceback পড়ে লাইন নম্বর ও exception-এর ধরন খুঁজে বের করা।
  - try / except দিয়ে নির্দিষ্ট exception ধরা, এবং else ও finally ব্যবহার করা।
  - ভুল ডেটা প্রত্যাখ্যান করতে স্পষ্ট বার্তাসহ নিজের exception raise করা।
  - কখন একটি এরর সামলাতে হবে আর কখন প্রোগ্রামকে ক্র্যাশ করতে দেওয়া উচিত, সেই সিদ্ধান্ত নেওয়া।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: int("abc") থেকে ValueError ওঠে, তাই try ব্লকের বাকি অংশ বাদ পড়ে এবং except ব্লকটি চলে।
  - question: traceback-এ exception-এর ধরন ও বার্তা সাধারণত কোথায় পাওয়া যায়?
    options: ["প্রথম লাইনে", "শেষ লাইনে", "মাঝখানে", "পাইথন এটি দেখায় না"]
    explanation: পাইথন আগে কল চেইন প্রিন্ট করে, আর exception-এর ধরন ও বার্তা থাকে একেবারে শেষ লাইনে।
  - question: এটি কী প্রিন্ট করে?
    explanation: কোনো exception ঘটেনি, তাই else চলে। finally সব ক্ষেত্রেই চলে।
  - question: "পুরো প্রোগ্রামকে `except:` (বা `except Exception:`) দিয়ে মুড়ে ফেলা সাধারণত খারাপ কেন?"
    options:
      - "এতে প্রোগ্রাম ধীর হয়ে যায়"
      - "এটি বাগ লুকিয়ে ফেলে - টাইপো ও লজিকের ভুল রিপোর্ট হওয়ার বদলে গিলে ফেলা হয়"
      - "এটি একটি syntax error"
      - "এটি শুধু ValueError ধরে"
    explanation: যে নির্দিষ্ট exception-গুলো আপনি আশা করেন এবং সামলাতে পারেন, শুধু সেগুলোই ধরুন। অপ্রত্যাশিত এরর চোখে পড়া উচিত।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথম কলটি 70 রিটার্ন করে। দ্বিতীয়টি ValueError raise করে, সেটি ধরা পড়ে এবং তার বার্তা প্রিন্ট হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: try বা except ব্লক return করলেও finally চলে - ফাংশন তার মান ফেরত দেওয়ার ঠিক আগে এটি চলে। তাই প্রতিটি রিটার্ন করা মান প্রিন্ট হওয়ার আগে "checked" দেখা যায়।
  - question: "`parse_price(text)` ফাংশনটি `\"abc\"` পেল, যা কোনো দাম নয়। ফাংশনটির জন্য সবচেয়ে ভালো কাজ কোনটি?"
    options:
      - "0 রিটার্ন করা, যাতে প্রোগ্রাম চলতে পারে"
      - "বিশেষ এরর মান হিসেবে -1 রিটার্ন করা"
      - "স্পষ্ট বার্তাসহ ValueError raise করা এবং কী করতে হবে সেই সিদ্ধান্ত কলারের হাতে ছেড়ে দেওয়া"
      - "একটি এরর বার্তা প্রিন্ট করে None রিটার্ন করা"
    explanation: 0 বা -1 এর মতো নকল মান দেখতে আসল দামের মতোই, আর পরে নিঃশব্দে মোট হিসাব নষ্ট করে দেয়। exception raise করলে সমস্যাটি উপেক্ষা করার উপায় থাকে না, আর কলার - যে প্রেক্ষাপট জানে - ঠিক করে বাদ দেবে, আবার চেষ্টা করবে নাকি থেমে যাবে।
exercise:
  prompt: >
    প্রোগ্রামটি ইনপুটের একটি নির্দিষ্ট তালিকা থেকে প্রতি লাইনে একটি করে বয়স পড়ে এবং সেগুলোর যোগফল প্রিন্ট করে। কিছু লাইন
    বৈধ সংখ্যা নয়। রূপান্তরের অংশটি try / except দিয়ে মুড়ে দিন, যাতে অবৈধ লাইনগুলো বাদ পড়ে এবং গোনা হয়। নিচের
    ইনপুটের জন্য প্রোগ্রামটিকে অবশ্যই `total 75` এবং `skipped 2` প্রিন্ট করতে হবে।
  hint: total += int(line) লাইনটি try এর ভেতরে রাখুন, আর except ValueError এ skipped এর সাথে 1 যোগ করুন।
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তব প্রতিটি প্রোগ্রামেই কিছু না কিছু গোলমাল হয়। যেখানে আপনি সংখ্যা আশা করেছিলেন সেখানে ব্যবহারকারী অক্ষর টাইপ করেন,
একটি ফাইল খুঁজে পাওয়া যায় না, নেটওয়ার্ক বিচ্ছিন্ন হয়ে যায়, যে লিস্টকে আপনি ভরা ধরে নিয়েছিলেন সেটি খালি থাকে। তখন
প্রোগ্রামের সামনে দুটি পথ: ভয় ধরানো একটি বার্তা দিয়ে ক্র্যাশ করা, অথবা **সমস্যাটি চিনে নিয়ে বুদ্ধিমানের মতো সাড়া দেওয়া** -
কাজে লাগে এমন বার্তা দেখানো, খারাপ রেকর্ডটি বাদ দেওয়া, আবার চেষ্টা করা, কিংবা গুছিয়ে থেমে যাওয়া। যে স্ক্রিপ্ট শুধু আপনার
ল্যাপটপে চলে আর যে সফটওয়্যার আসল ব্যবহারকারীদের হাতে টিকে থাকে - এ দুইয়ের পার্থক্য গড়ে দেয় এরর হ্যান্ডলিং। বাকি
অর্ধেকটাও সমান গুরুত্বপূর্ণ: এরর বার্তা **পড়তে পারা**। যে ডেভেলপার দশ সেকেন্ডে একটি traceback পড়ে ফেলতে পারেন, তিনি দশ
গুণ দ্রুত বাগ ঠিক করেন।

## সহজ ব্যাখ্যা

পাইথন যখন এমন সমস্যায় পড়ে যা সে নিজে সমাধান করতে পারে না, তখন সে একটি **exception raise করে** - এটি একটি অবজেক্ট,
যা বলে দেয় কী ভুল হয়েছে। কেউ সেটি না ধরলে প্রোগ্রাম থেমে যায় এবং একটি **traceback** প্রিন্ট করে:

```text
Traceback (most recent call last):
  File "main.py", line 7, in <module>
    print(average([]))
          ^^^^^^^^^^^
  File "main.py", line 3, in average
    return sum(numbers) / len(numbers)
           ~~~~~~~~~~~~~^~~~~~~~~~~~~~
ZeroDivisionError: division by zero
```

এটি পড়ুন **নিচ থেকে উপরের দিকে**: শেষ লাইনটি বলে *কী* ঘটেছে (`ZeroDivisionError: division by zero`); তার উপরের
লাইনগুলো দেখায় *কোথায়* - `average` এর ভেতরে 3 নম্বর লাইনে, যাকে কল করা হয়েছিল 7 নম্বর লাইন থেকে। সবচেয়ে সাম্প্রতিক
কলটি থাকে সবার নিচে, এররের সবচেয়ে কাছে।

একটি exception সামলাতে ঝুঁকিপূর্ণ কোডটি `try` ব্লকে রাখুন, আর সামলে নেওয়ার কোডটি `except` ব্লকে:

```python
text = "12a"
try:
    number = int(text)
    print("number:", number)
except ValueError:
    print("Please enter digits only")
```

* `except SomeError as e:` আপনাকে exception অবজেক্টটি দেয়; `str(e)` হলো তার বার্তা।
* ভিন্ন ভিন্ন এররের জন্য একাধিক `except` ব্লক রাখা যায়।
* `else:` শুধু তখনই চলে যখন `try` ব্লক কিছুই raise করেনি।
* `finally:` **সবসময়** চলে - কানেকশন বন্ধ করার মতো গোছগাছের (clean-up) কাজে এটি ব্যবহার হয়।
* আপনার ফাংশন ভুল ডেটা পেলে `raise ValueError("message")` দিয়ে আপনি নিজেই একটি exception raise করেন।

বহুল ব্যবহৃত বিল্ট-ইন exception: `ValueError` (টাইপ ঠিক, মান ভুল), `TypeError` (টাইপই ভুল), `KeyError`
(dict-এ key নেই), `IndexError` (লিস্টের ভুল ইনডেক্স), `ZeroDivisionError`, `FileNotFoundError`, `NameError`
(অচেনা ভেরিয়েবল - সাধারণত টাইপো)।

## বাস্তব জীবনের উপমা

সার্কাসের ট্রাপিজ শিল্পী নিচে নিরাপত্তা জাল রেখে অনুশীলন করেন। `try` ব্লক হলো তাঁর খেলাটি; `except` ব্লক হলো সেই জাল,
যা পাতা থাকে শুধু বিপজ্জনক অংশটির নিচে। জাল পড়ে যাওয়া ঠেকায় না, আর চোখ বেঁধে খেলা দেখানোর অজুহাতও হওয়া উচিত নয় -
এটি কেবল একটি দুর্ঘটনাকে নিয়ন্ত্রিত অবতরণে বদলে দেয়। পুরো সার্কাসের নিচে টানানো একটি জাল, যা পড়ে যাওয়া পপকর্ন আর
হারিয়ে যাওয়া বাচ্চা - সবই সমানভাবে ধরে, কোনো কাজেরই হতো না: সবকিছু ধরা `except:` ঠিক তা-ই।

## ছবিতে ব্যাখ্যা

```text
  try:
      step 1  ----- ok ------>  step 2  ----- raises ValueError --+
      step 3   (skipped)                                          |
  except ZeroDivisionError:    <- does not match, skip            |
      ...                                                         |
  except ValueError:           <- matches! <----------------------+
      recovery code
  else:                        <- skipped, because an exception happened
      ...
  finally:                     <- always runs
      clean-up
  next line of the program     <- program continues normally
```

## কোড উদাহরণ

```python
def parse_age(text):
    age = int(text)                         # may raise ValueError
    if age < 0 or age > 150:
        raise ValueError(f"age out of range: {age}")
    return age

inputs = ["34", "abc", "-5", "200", "41"]
valid = []
for raw in inputs:
    try:
        valid.append(parse_age(raw))
    except ValueError as e:
        print(f"skipping {raw!r}: {e}")
print("valid ages:", valid)

prices = {"tea": 20, "coffee": 60}
for item, qty in [("tea", 2), ("cake", 1), ("coffee", 0)]:
    try:
        unit = prices[item]
        print(item, "per unit when splitting:", unit / qty)
    except KeyError:
        print(item, "is not on the menu")
    except ZeroDivisionError:
        print(item, "quantity cannot be zero")
    else:
        print(item, "ok")
    finally:
        print("--")
```

## ধাপে ধাপে বিশ্লেষণ

1. `parse_age("abc")`: `int("abc")` পাইথনের নিজস্ব বার্তা `invalid literal for int() with base 10: 'abc'` সহ
   `ValueError` raise করে। ফাংশনটি সাথে সাথে থেমে যায়।
2. `parse_age("-5")` ঠিকঠাক রূপান্তরিত হয়, কিন্তু আমাদের নিজের যাচাইটি `ValueError("age out of range: -5")` raise
   করে। নিজের exception raise করাই হলো ফাংশনের বলার উপায় যে "এই ইনপুট আমি নেব না" - কোনো নকল মান রিটার্ন না করেই।
3. `for` লুপটি **প্রতিটি আইটেমের জন্য আলাদাভাবে** `ValueError` ধরে, তাই একটি খারাপ মান বাকিগুলোকে থামিয়ে দেয় না।
   `{raw!r}` মানটিকে উদ্ধৃতিচিহ্নসহ প্রিন্ট করে, ফলে খালি বা শুধু স্পেস দিয়ে ভরা ইনপুটও লগে চোখে পড়ে।
4. দ্বিতীয় লুপে `prices["cake"]` থেকে `KeyError` ওঠে; `60 / 0` থেকে ওঠে `ZeroDivisionError`। প্রতিটি তার নিজের
   `except` এ ধরা পড়ে, এমন বার্তাসহ যা ঠিক কী ভুল হয়েছে তা বলে দেয়।
5. `else` চলে শুধু `tea` এর জন্য, কারণ একমাত্র এই আইটেমেই কিছু ব্যর্থ হয়নি; `finally` প্রতিটি আইটেমের পরে `--` প্রিন্ট করে।

জাভাও একই ধারণা ব্যবহার করে `try` / `catch` / `finally` দিয়ে, আর সেখানে compiler কিছু exception (checked exception)
সামলাতে আপনাকে বাধ্য করে - পাইথন কখনো বাধ্য করে না:

```java norun
try {
    int age = Integer.parseInt(text);
} catch (NumberFormatException e) {          // Java's equivalent of ValueError here
    System.out.println("Please enter digits only: " + e.getMessage());
} finally {
    System.out.println("done");
}
throw new IllegalArgumentException("age out of range: " + age);   // like raise
```

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা ইনপুটের একটি লিস্ট পরিষ্কার করেছি। এবার সামলাব একগুচ্ছ টাকা স্থানান্তরের অনুরোধ, যেখানে ভুলের মাশুল
বেশি: কোনো ব্যর্থ অনুরোধ যেন অ্যাকাউন্টগুলোকে আধা-বদলানো অবস্থায় ফেলে না রাখে, আর শেষে আমরা একটি রিপোর্ট চাই - **কয়টি**
অনুরোধ ব্যর্থ হলো এবং **কেন**। এখানে exception ওঠে একটি ফাংশনের গভীরে, আর ধরা পড়ে সেই লুপে যেটি ফাংশনটিকে কল করেছে।

```python
accounts = {"rina": 500, "karim": 120}

def transfer(source, target, amount):
    if amount <= 0:
        raise ValueError(f"amount must be positive: {amount}")
    if accounts[source] < amount:            # KeyError if source is unknown
        raise ValueError(f"{source} has only {accounts[source]}")
    accounts[target] += amount               # KeyError if target is unknown
    accounts[source] -= amount

requests = [("rina", "karim", 200), ("karim", "rina", 900), ("rina", "sumon", 50),
            ("rina", "karim", "ten"), ("karim", "rina", -5)]
errors = {}
done = 0
for source, target, amount in requests:
    try:
        transfer(source, target, amount)
    except ValueError as e:
        print("rejected:", e)
        errors["ValueError"] = errors.get("ValueError", 0) + 1
    except (KeyError, TypeError) as e:
        name = type(e).__name__
        print(f"bad request ({name}): {e}")
        errors[name] = errors.get(name, 0) + 1
    else:
        done += 1
print("done:", done, "errors:", errors)
print(accounts)
```

এখানে নতুন যা আছে:

* **একাধিক টাইপের জন্য একটিই `except`।** `except (KeyError, TypeError) as e:` দুটি exception-এর যেকোনোটিকে একই
  সামলানোর কোড দিয়ে ধরে। `type(e).__name__` বলে দেয় আসলে কোন exception ঘটেছে, তাই বার্তা আর কাউন্টার - দুটোতেই
  এদের আলাদা করে চেনা যায়।
* **Exception উপরের দিকে উঠে যায়।** `transfer` এর ভেতরে কোনো `try`-ই নেই। exception ফাংশন থেকে বেরিয়ে যায় এবং ধরা
  পড়ে সেই লুপের `try` তে যেটি ফাংশনটিকে কল করেছে - অর্থাৎ সেই জায়গায়, যে জানে একটি ব্যর্থ অনুরোধ নিয়ে কী করতে হবে।
* **আগে যাচাই, সবার শেষে পরিবর্তন।** কোনো ব্যালেন্সে হাত দেওয়ার আগেই সব যাচাই সেরে নেওয়া হয়, আর
  `accounts[target] += amount` লাইনটি আসে `accounts[source] -= amount` এর আগে। এ কারণেই অচেনা `"sumon"` এর কাছে
  টাকা পাঠানোর চেষ্টা `KeyError` দিয়ে ব্যর্থ হয় rina-র অ্যাকাউন্ট থেকে কোনো টাকা বেরোনোর *আগেই*।
* **এরর লুকানো নয়, গোনা।** `errors` ডিকশনারিটি একটি accumulator, ঠিক লুপের লেসনের মতো। `else` শুধু সেই
  অনুরোধগুলোই গোনে যেগুলো কিছু raise করেনি।
* হুবহু আউটপুট হলো চার লাইনের বার্তা - `rejected: karim has only 320`, `bad request (KeyError): 'sumon'`,
  `bad request (TypeError): '<=' not supported between instances of 'str' and 'int'`,
  `rejected: amount must be positive: -5` - তারপর `done: 1 errors: {'ValueError': 2, 'KeyError': 1, 'TypeError': 1}`
  এবং `{'rina': 300, 'karim': 320}`। শুধু প্রথম স্থানান্তরটিই কোনো ব্যালেন্স বদলেছে।

## সাধারণ ভুলগুলো

* **সবকিছু ধরে ফেলা।** `except:` বা `except Exception: pass` আসল বাগ লুকিয়ে ফেলে, টাইপোও। যে নির্দিষ্ট exception
  আপনি আশা করছেন, সেটিই ধরুন।
* **অতিরিক্ত বড় try ব্লক।** শুধু সেই লাইনটিই মুড়ে দিন যেটি ব্যর্থ হতে পারে, তাহলে বুঝতে পারবেন `except` টি কোন কাজের
  কথা বলছে।
* **নিঃশব্দ ব্যর্থতা।** `except ValueError: pass` খারাপ ডেটাকে কোনো চিহ্ন না রেখেই উধাও করে দেয়। অন্তত সেটি গুনুন
  অথবা একটি বার্তা প্রিন্ট করুন।
* **সাধারণ একটি যাচাইয়ের বদলে exception ব্যবহার।** key না থাকাটা যখন স্বাভাবিক ঘটনা, তখন `KeyError` ধরার চেয়ে
  `if key in d:` অনেক পরিষ্কার।
* **traceback উপর থেকে নিচে পড়তে গিয়ে খেই হারানো।** শেষ লাইন থেকে শুরু করুন, তারপর সবচেয়ে নিচের সেই `File` লাইনটি
  খুঁজুন যেটি **আপনার** কোডের।
* **মূল বার্তাটি হারিয়ে ফেলা।** `except ValueError: raise ValueError("bad")` আসল কারণটি ফেলে দেয়।
  `raise ValueError("bad") from e` ব্যবহার করুন, অথবা নতুন বার্তায় `e` যোগ করে দিন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **নিরাপদ রূপান্তর।** `to_int(text, default)` নামে একটি ফাংশন লিখুন যা `int(text)` রিটার্ন করে, আর টেক্সটটি সংখ্যা না
   হলে রিটার্ন করে `default`। `to_int("42", 0)` এবং `to_int("4x", 0)` প্রিন্ট করুন। *প্রত্যাশিত:* `42` এবং `0`।
2. **দুই রকমের ব্যর্থতা।** `stock = {"pen": 12, "book": 0}` নিয়ে `["pen", "bag", "book"]` এর উপর লুপ চালান এবং
   প্রতিটি নামের জন্য `120 / stock[name]` প্রিন্ট করুন। `KeyError` ধরে প্রিন্ট করুন `unknown item`; `ZeroDivisionError`
   ধরে প্রিন্ট করুন `out of stock`। *প্রত্যাশিত:* `10.0`, তারপর `unknown item`, তারপর `out of stock`।
3. **খারাপ ডেটা প্রত্যাখ্যান।** `set_discount(percent)` লিখুন যা মান 0 থেকে 100 এর মধ্যে হলে `percent` রিটার্ন করে, আর
   তা না হলে `discount must be between 0 and 100` বার্তাসহ একটি `ValueError` raise করে। একটি লুপের ভেতরে `try` /
   `except` দিয়ে এটিকে `20`, `150` ও `-1` এর জন্য কল করুন এবং প্রিন্ট করুন হয় `ok 20`, নয়তো exception-এর বার্তাটি।
   *প্রত্যাশিত:* `ok 20`, তারপর দুইবার `discount must be between 0 and 100` বার্তাটি।

কোনো অনুশীলনের ফলাফল আপনাকে অবাক করলে কিছুক্ষণের জন্য `try` সরিয়ে দিন এবং কাঁচা traceback টি নিচ থেকে উপরে পড়ুন -
ঠিক কোন ধরনের exception আপনাকে ধরতে হবে, সেটি ওখানেই লেখা থাকে।

## ছোট অ্যাসাইনমেন্ট

একটি "নিরাপদ ক্যালকুলেটর" লিখুন, যার কাছে tuple আকারে এক্সপ্রেশনের একটি লিস্ট আছে, যেমন `[(10, "/", 2), (5, "/", 0),
("7", "+", 3), (4, "^", 2)]`। প্রতিটি tuple এর জন্য অপারেশনটি করুন এবং ফলাফল প্রিন্ট করুন। তিন রকমের এরর তিনটি আলাদা
বার্তা দিয়ে সামলান: শূন্য দিয়ে ভাগ, ভুল টাইপ (যেখানে সংখ্যা থাকার কথা সেখানে স্ট্রিং), এবং অচেনা অপারেটর (এটির জন্য
নিজের `ValueError` raise করুন)। যা-ই ঘটুক, প্রোগ্রামটিকে লিস্টের শেষ পর্যন্ত পৌঁছাতেই হবে। এরপর একটি `except` ব্লক
সরিয়ে দিন এবং যে traceback টি আসে তা পড়ুন।

## সারসংক্ষেপ

* না-ধরা exception প্রোগ্রাম থামিয়ে দেয় এবং একটি traceback প্রিন্ট করে - সেটি পড়ুন **নিচ থেকে উপরে**।
* `try` / `except SpecificError` প্রত্যাশিত সমস্যা সামলায়; `else` চলে সফল হলে, `finally` চলে সবসময়।
* `raise ValueError("clear message")` আপনার নিজের ফাংশন থেকে ভুল ইনপুট প্রত্যাখ্যান করে।
* নির্দিষ্ট করে ধরুন, কখনো নিঃশব্দে এরর গিলে ফেলবেন না, আর অপ্রত্যাশিত বাগকে চোখে পড়তে দিন।
* এরপর আপনি **ফাইল অপারেশন** দিয়ে ডেটাকে প্রোগ্রাম শেষ হওয়ার পরেও টিকিয়ে রাখবেন।
