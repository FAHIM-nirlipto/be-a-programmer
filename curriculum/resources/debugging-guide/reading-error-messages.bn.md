---
title: Error message পড়া (পাইথন ও জাভা)
summary: পাইথনের traceback নিচ থেকে উপরে আর জাভার stack trace উপর থেকে নিচে পড়ার নিয়ম, নিজের লাইন খুঁজে বের করা, "Caused by" chain অনুসরণ করা এবং সবচেয়ে সাধারণ exception-গুলোর অর্থ বোঝা।
---
# Error message পড়া

Error message মানে কম্পিউটার আপনাকে বকছে না - এটি বিনামূল্যে লেখা একটি বিস্তারিত বাগ রিপোর্ট, যা সাধারণত বলে দেয়
**কী** ভুল হয়েছে, **কোথায়**, এবং **প্রোগ্রাম সেখানে পৌঁছাল কীভাবে**। নতুনরা এটি scroll করে পেরিয়ে যায়;
পেশাদাররা সবার আগে এটিই পড়েন। এই গাইডে পাইথন ও জাভার পড়ার ক্রম দেখানো হয়েছে, কারণ এরা stack প্রিন্ট করে ঠিক
উল্টো দিকে।

## প্রতিটি error যে তিনটি প্রশ্নের উত্তর দেয়

1. **কী ঘটেছে?** exception-এর type ও message, যেমন `KeyError: 'email'` বা
   `java.lang.NullPointerException`।
2. **কোথায় ঘটেছে?** ফাইলের নাম ও লাইন নম্বর।
3. **আমরা সেখানে পৌঁছালাম কীভাবে?** যে ফাংশন call-এর ধারা (*call stack*) ওই লাইনে নিয়ে গেছে।

```text
            Python traceback                     Java stack trace
   +--------------------------------+   +--------------------------------------+
   | Traceback (most recent call    |   | Exception in thread "main"           |
   |   last):                       |   |   java.lang.X: message      <- WHAT  |
   |   oldest call (entry point)    |   |   at deepest frame          <- WHERE |
   |   ...                          |   |   at ...                             |
   |   newest call         <- WHERE |   |   at Main.main              (oldest) |
   | ErrorType: message    <- WHAT  |   | Caused by: ...      <- the real root |
   +--------------------------------+   +--------------------------------------+
        read BOTTOM -> UP                    read TOP -> DOWN (then Caused by)
```

## পাইথন: traceback নিচ থেকে উপরে পড়ুন

```text
Traceback (most recent call last):
  File "C:\shop\main.py", line 18, in <module>
    report = build_report(orders)
             ^^^^^^^^^^^^^^^^^^^^
  File "C:\shop\main.py", line 11, in build_report
    total += order_total(order)
             ^^^^^^^^^^^^^^^^^^
  File "C:\shop\pricing.py", line 4, in order_total
    return order["price"] * order["qty"]
                            ~~~~~^^^^^^^
KeyError: 'qty'
```

ধাপে ধাপে:

1. **প্রথমে শেষ লাইন:** `KeyError: 'qty'` - একটি dictionary-র কাছে `qty` key চাওয়া হয়েছে, কিন্তু তার কাছে সেটি নেই।
2. **তার ঠিক উপরের frame-টিই** ঘটনাস্থল: `pricing.py`, লাইন 4, `order_total`-এর ভেতরে। Python 3.11+
   ঠিক কোন sub-expression-এ সমস্যা তা দাগ টেনেও দেখায় (`~~~^^^`) - এখানে `order["qty"]`।
3. কে একে call করেছে দেখতে **উপরে উঠুন**: `build_report` (main.py লাইন 11), যাকে আবার call করা হয়েছিল `main.py`-এর
   top level থেকে (লাইন 18, `<module>`)।
4. **আসল প্রশ্নটি করুন:** crash হয়েছে `order_total`-এ, কিন্তু *কারণ* হলো ডেটা - একটি `order`
   dictionary-তে `qty` নেই। লাইন 4-এর ঠিক আগে সমস্যাযুক্ত মানটি প্রিন্ট করুন (`print(order)`), অথবা order কোথায়
   তৈরি হচ্ছে সেটি দেখুন।

পাইথনের জন্য কিছু টিপস:

* "most recent call last" মানে ঠিক যা লেখা: সবচেয়ে নতুন frame থাকে নিচে, error-এর ঠিক পাশে।
* নিচের frame-গুলো যদি কোনো library-র ভেতরে হয় (যে path-এ `site-packages` বা `lib\python3.12` আছে), তবে **নিজের কোডের
  প্রথম frame**-এ না পৌঁছানো পর্যন্ত উপরে উঠতে থাকুন - ভুল মানটি সাধারণত সেখান থেকেই এসেছে।
* `During handling of the above exception, another exception occurred:` মানে আপনার `except` ব্লকটি নিজেই crash করেছে;
  `The above exception was the direct cause of the following exception:` দেখা যায় `raise ... from e` ব্যবহার করলে। দুই
  ক্ষেত্রেই **প্রথম** traceback-টিও পড়ুন - মূল সমস্যাটি সেখানেই।
* `SyntaxError` ও `IndentationError` প্রোগ্রাম চলার আগেই ঘটে। পাইথন দেখায় কোথায় সে সমস্যাটি *টের পেয়েছে*;
  আসল ভুল (বাদ পড়া `)` বা `:`) প্রায়ই থাকে **আগের** লাইনে।

## জাভা: stack trace উপর থেকে নিচে পড়ুন

```text
Exception in thread "main" java.lang.IllegalStateException: Could not load order 42
	at com.shop.OrderService.load(OrderService.java:31)
	at com.shop.ReportJob.run(ReportJob.java:17)
	at com.shop.Main.main(Main.java:9)
Caused by: java.lang.NumberFormatException: For input string: "12a"
	at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)
	at java.base/java.lang.Integer.parseInt(Integer.java:662)
	at java.base/java.lang.Integer.parseInt(Integer.java:778)
	at com.shop.OrderParser.quantity(OrderParser.java:22)
	at com.shop.OrderService.load(OrderService.java:28)
	... 2 more
```

ধাপে ধাপে:

1. **প্রথম লাইন:** exception ক্লাস ও message - `IllegalStateException: Could not load order 42`।
2. **প্রথম `at` লাইনটি** দেখায় কোথা থেকে এটি throw হয়েছে: `OrderService.java`, লাইন 31, মেথড `load`। নিচের লাইনগুলো
   হলো caller-রা, যা শেষ হয় `Main.main`-এ - **সবচেয়ে পুরনো** call থাকে নিচে (পাইথনের উল্টো)।
3. **শেষ `Caused by:`-তে চলে যান** - বাস্তব application-এ (বিশেষ করে Spring-এ) উপরের exception-টি প্রায়ই একটি
   wrapper, আর **সবচেয়ে গভীরের `Caused by`-ই মূল কারণ**। এখানে: `NumberFormatException: For input string:
   "12a"` - কেউ `12a`-কে int হিসেবে parse করতে গেছে।
4. **JDK-র frame-গুলো এড়িয়ে যান** (`java.base/...`) এবং **আপনার** package-এর প্রথম frame-টি খুঁজুন: `OrderParser.quantity`,
   লাইন 22। দেখতে হবে সেখানেই।
5. `... 2 more` মানে "বাকি frame-গুলো উপরে প্রিন্ট হওয়া frame-গুলোর সাথে হুবহু একই" - জাভা জায়গা বাঁচায়।

জাভার জন্য কিছু টিপস:

* Compile error দেখতে অন্যরকম: `Main.java:7: error: cannot find symbol`, এরপর লাইনটি এবং একটি caret `^`।
  **প্রথম** compile error-টি আগে ঠিক করুন; পরেরগুলো প্রায়ই সেটিরই ফল।
* Java 14 থেকে `NullPointerException`-এর message ঠিক কোনটি null ছিল তা বলে দেয়:
  `Cannot invoke "String.length()" because "name" is null`। পুরো message পড়ুন।
* Spring Boot-এর log-এ প্রথমে শেষ `Caused by:` খুঁজুন, তারপর নিজের package-এর নাম।

## সাধারণ exception, পাশাপাশি

| পরিস্থিতি | পাইথন | জাভা |
|---|---|---|
| "কিছুই না"-কে অবজেক্টের মতো ব্যবহার | `AttributeError: 'NoneType' object has no attribute 'x'` | `NullPointerException` |
| শেষ সীমার বাইরের index | `IndexError: list index out of range` | `ArrayIndexOutOfBoundsException` / `IndexOutOfBoundsException` |
| map-এ key নেই | `KeyError: 'k'` | কোনো exception নেই - `map.get(k)` `null` ফেরত দেয় (তারপর প্রায়ই পরে NPE হয়) |
| টেক্সটটি সংখ্যা নয় | `ValueError: invalid literal for int() with base 10: 'abc'` | `NumberFormatException: For input string: "abc"` |
| operation-এ ভুল type | `TypeError: can only concatenate str (not "int") to str` | সাধারণত compile error; run time-এ `ClassCastException` |
| শূন্য দিয়ে ভাগ (integer) | `ZeroDivisionError: division by zero` | `ArithmeticException: / by zero` |
| অজানা নাম | `NameError: name 'totl' is not defined` | compile error `cannot find symbol` |
| ফাইল নেই | `FileNotFoundError: [Errno 2] No such file or directory: 'x.txt'` | `NoSuchFileException` / `FileNotFoundException` |
| অন্তহীন recursion | `RecursionError: maximum recursion depth exceeded` | `StackOverflowError` |
| memory শেষ | `MemoryError` | `OutOfMemoryError: Java heap space` |
| নিজে বাতিল করা ভুল আর্গুমেন্ট | `raise ValueError("...")` | `throw new IllegalArgumentException("...")` |

## যেকোনো error-এর জন্য চেকলিস্ট

1. **পুরো message একবার ধীরে পড়ুন।** Exception type, message, তারপর অবস্থান।
2. **নিজের কোডের প্রথম লাইনটি খুঁজুন** (পাইথনে নিজের সবচেয়ে নিচের frame, জাভায় `Caused by` অনুসরণ করার পর
   নিজের সবচেয়ে উপরের frame)।
3. **লাইনটি খুলে নিজেকে জিজ্ঞেস করুন "এখানে কোন মানটি ভুল হতে পারে?"** - `None`/`null`, খালি লিস্ট, সংখ্যার জায়গায়
   টেক্সট, অনুপস্থিত key, `len`-এর সমান index।
4. **একটি hypothesis দাঁড় করান** এবং পরীক্ষা করুন: মানটি প্রিন্ট বা log করুন, অথবা লাইনটির ঠিক আগে debugger-এ
   breakpoint বসান।
5. সম্ভাব্য সবচেয়ে ছোট ইনপুট দিয়ে **ইচ্ছে করে আবার ঘটান**। যদি fail করাতে না পারেন, তবে ঠিক করেছেন সেটিও
   প্রমাণ করতে পারবেন না।
6. **লক্ষণ নয়, কারণটি ঠিক করুন।** লাইনটি `try/except: pass` দিয়ে মুড়ে দিলে message উধাও হয়, বাগ নয়।
7. ওই ইনপুটের জন্য **একটি টেস্ট যোগ করুন**, যাতে বাগটি চুপিসারে ফিরে আসতে না পারে।
8. **তবুও আটকে আছেন?** exception-এর type এবং message-এর *সাধারণ* অংশটুকু (আপনার ফাইল path বা ডেটা নয়)
   search engine-এ দিন - প্রায় নিশ্চিতভাবেই আগে কেউ এটি দেখেছে।
