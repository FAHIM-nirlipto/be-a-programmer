---
title: "Recursion"
objectives:
  - recursion কে এমন একটি ফাংশন হিসেবে ব্যাখ্যা করা, যা সমস্যার ছোট একটি সংস্করণের উপর নিজেকে কল করে সমস্যাটি সমাধান করে।
  - একটি recursive ফাংশনের base case ও recursive case চিহ্নিত করা।
  - call stack এ recursive কলগুলো ট্রেস করা, return গুলোর ক্রমসহ।
  - কখন recursion মানানসই আর কখন লুপই ভালো, তা চিনতে পারা।
quiz:
  - question: একটি recursive ফাংশনের base case কী?
    options:
      - "ফাংশনের প্রথম লাইন"
      - "যে ক্ষেত্রটির উত্তর সরাসরি দেওয়া হয়, আরেকটি recursive কল ছাড়াই"
      - "সম্ভাব্য সবচেয়ে বড় ইনপুট"
      - "মূল প্রোগ্রাম থেকে করা কলটি"
    explanation: base case recursion থামায়। এটি না থাকলে ফাংশন অনন্তকাল নিজেকে কল করতে থাকত।
  - question: এটি কী প্রিন্ট করে?
    explanation: total(4) = 4 + 3 + 2 + 1 + total(0) = 10।
  - question: এটি কী প্রিন্ট করে?
    explanation: print টি ঘটে recursive কলটি ফিরে আসার পরে (AFTER), তাই সবচেয়ে গভীরের কলটি (n=1) সবার আগে প্রিন্ট করে।
  - question: একটি recursive ফাংশনের পৌঁছানোর মতো কোনো base case না থাকলে কী হয়?
    options:
      - "এটি None রিটার্ন করে"
      - "এটি নিঃশব্দে অনন্তকাল চলতে থাকে"
      - "call stack খুব গভীর হয়ে গেলে পাইথন RecursionError raise করে"
      - "পাইথন এটিকে একটি লুপে রূপান্তর করে নেয়"
    explanation: প্রতিটি কল call stack এ একটি frame যোগ করে। প্রায় 1000 frame এ পৌঁছালে পাইথন RecursionError দিয়ে থেমে যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিটি কল শেষ অঙ্কটি বাদ দেয়, যতক্ষণ না একটিমাত্র অঙ্ক বাকি থাকে, আর প্রতি স্তরে 1 যোগ হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: "কলগুলো যায় mystery(6) -> mystery(3) -> mystery(1) -> mystery(0), যেটি \"\" রিটার্ন করে। ফেরার পথে প্রতিটি স্তর তার ভাগশেষ ডান পাশে জুড়ে দেয় - \"\" + \"1\", তারপর \"1\" + \"1\", তারপর \"11\" + \"0\"। ফাংশনটি 6 কে binary তে লেখে।"
  - question: নিচের কোন কাজটি recursion এর জন্য সবচেয়ে মানানসই?
    options:
      - "1,000,000 সংখ্যার একটি সমতল (flat) লিস্ট যোগ করা"
      - "1 থেকে 100 পর্যন্ত সংখ্যা প্রিন্ট করা"
      - "এমন একটি ফোল্ডারের সব ফাইল গোনা, যার সাব-ফোল্ডার যেকোনো গভীরতা পর্যন্ত nested হতে পারে"
      - "একটি টেক্সট ফাইল লাইন ধরে ধরে পড়া"
    explanation: ফোল্ডারের ভেতরে ফোল্ডার - এটি একটি nested, গাছের মতো (tree) কাঠামো; একই সমস্যা এক স্তর নিচে আবার ফিরে আসে, আর কত গভীর পর্যন্ত যাবে তা আগে থেকে জানা নেই। বাকি তিনটি সমতল ক্রম, যেখানে লুপ সহজ এবং recursion এর গভীরতার সীমায় ঠেকার ভয়ও নেই।
exercise:
  prompt: >
    `reverse(text)` নামে একটি recursive ফাংশন লিখুন যা টেক্সটটি উল্টো করে রিটার্ন করে - step সহ slicing বা
    reversed() ব্যবহার না করে (WITHOUT)। ধারণাটি হলো - একটি টেক্সটের উল্টো মানে প্রথম অক্ষরের পরের সবকিছুর উল্টো,
    তারপর প্রথম অক্ষরটি। খালি স্ট্রিংয়ের উল্টো একটি খালি স্ট্রিং। প্রোগ্রামটি প্রিন্ট করে `reverse("python")` এবং তারপর
    `reverse("") + "done"`, তাই প্রত্যাশিত আউটপুট হলো `nohtyp` এবং তার পরে `done`।
  hint: "Base case - if text == \"\": return \"\"। Recursive case - return reverse(text[1:]) + text[0]।"
---

## কেন এটা গুরুত্বপূর্ণ

কিছু সমস্যা স্বভাবতই নিজেরই ছোট ছোট প্রতিলিপি দিয়ে তৈরি। একটি ফোল্ডারের ভেতরে থাকে ফাইল এবং *আরও ফোল্ডার*, যেগুলোর
ভেতরে আবার ফাইল এবং আরও ফোল্ডার। একটি ওয়েব পেজের HTML element এর ভেতরে থাকে element, তার ভেতরে আবার element। একটি
কোম্পানির org chart এ ম্যানেজার আছেন, যাঁদের অধীনস্থদেরও অধীনস্থ আছে। বংশলতিকা, সাব-মেনুসহ মেনু, nested অবজেক্টসহ একটি
JSON ডকুমেন্ট - এগুলো সবই **recursive কাঠামো**, আর এগুলো প্রসেস করার সবচেয়ে পরিচ্ছন্ন উপায় হলো একটি **recursive
ফাংশন**: যে ফাংশন নিজেই নিজেকে কল করে। এর পরেই আপনি যেসব বিখ্যাত অ্যালগরিদমের দেখা পাবেন - যেমন merge sort ও binary
search - সেগুলোরও চালিকাশক্তি recursion, আর এটি ইন্টারভিউয়ের একটি প্রিয় বিষয়, কারণ এতে বোঝা যায় আপনি call stack
সত্যিই বোঝেন কি না।

## সহজ ব্যাখ্যা

একটি recursive ফাংশন সমস্যা সমাধান করে এভাবে:

1. **Base case** - সমস্যার সবচেয়ে ছোট সংস্করণটির উত্তর সরাসরি দেওয়া, recursion ছাড়াই।
2. **Recursive case** - সমস্যাটিকে তারই একটি *ছোট* সংস্করণে নামিয়ে আনা, সেটির উপর নিজেকে কল করা, এবং সেই উত্তর
   ব্যবহার করে নিজের উত্তর তৈরি করা।

n এর factorial (লেখা হয় n!) হলো `n × (n-1) × ... × 1`। লক্ষ করুন, `5! = 5 × 4!`:

```python
def factorial(n):
    if n <= 1:                      # base case
        return 1
    return n * factorial(n - 1)     # recursive case: a smaller problem

print(factorial(5))
```

প্রতিটি recursive কলকে base case এর **দিকে** এগোতে হবে (এখানে `n` প্রতিবার 1 করে কমে)। তা না হলে কলগুলো কখনো শেষ হয়
না, call stack ভরে যায় এবং পাইথন থেমে যায় `RecursionError: maximum recursion depth exceeded` দিয়ে (ডিফল্ট সীমা
প্রায় 1000টি nested কল)।

## বাস্তব জীবনের উপমা

আপনি সিনেমা হলের লম্বা একটি লাইনে দাঁড়িয়ে আছেন এবং জানতে চান আপনি কত নম্বরে, কিন্তু লাইনের সামনেটা দেখা যাচ্ছে না। আপনি
সামনের জনকে জিজ্ঞেস করলেন: "আপনি কত নম্বরে?" তিনিও জানেন না, তাই তিনি তাঁর সামনের জনকে জিজ্ঞেস করলেন, এভাবেই চলল।
একদম সামনের মানুষটি কাউকে জিজ্ঞেস না করেই উত্তর জানেন - "আমি 1 নম্বর" (base case)। সেই উত্তর লাইন বেয়ে পেছনের দিকে
ফিরে আসে, প্রত্যেকে পরের জনকে দেওয়ার আগে 1 যোগ করেন, যতক্ষণ না সেটি আপনার কাছে পৌঁছায়। কেউই জটিল কিছু করেননি;
প্রত্যেকে একই প্রশ্নের সামান্য ছোট একটি সংস্করণ সমাধান করেছেন।

## ছবিতে ব্যাখ্যা

`factorial(4)` কীভাবে call stack ব্যবহার করে - কলগুলো যায় **নিচের দিকে** (frame push হয়), উত্তরগুলো ফিরে আসে
**উপরের দিকে** (pop হয়):

```text
 factorial(4)                                      returns 4 * 6 = 24   <- final answer
   |  needs factorial(3)                                 ^
   v                                                     |
   factorial(3)                                    returns 3 * 2 = 6
     |  needs factorial(2)                               ^
     v                                                   |
     factorial(2)                                  returns 2 * 1 = 2
       |  needs factorial(1)                             ^
       v                                                 |
       factorial(1)  -> base case, returns 1 ------------+

 call stack at the deepest point (top = running now):
   +-----------------+
   | factorial(n=1)  |  <- base case
   | factorial(n=2)  |  waiting for the result of factorial(1)
   | factorial(n=3)  |  waiting
   | factorial(n=4)  |  waiting
   | <module>        |  waiting to print
   +-----------------+
```

প্রতিটি frame এর **নিজস্ব** `n` আছে। `factorial` নামের চারটি ফাংশন একই সময়ে "খোলা" থাকে, প্রতিটি থেমে আছে ঠিক সেই
লাইনে যেখান থেকে সে পরেরটিকে কল করেছে।

## কোড উদাহরণ

```python
def sum_list(items):
    if not items:                       # base case: empty list
        return 0
    return items[0] + sum_list(items[1:])

def countdown(n):
    if n == 0:
        print("liftoff")
        return
    print(n)
    countdown(n - 1)

def total_size(folder):
    """folder is a dict: files map to sizes, sub-folders map to dicts."""
    size = 0
    for name, content in folder.items():
        if isinstance(content, dict):   # a sub-folder: same problem, smaller
            size += total_size(content)
        else:
            size += content
    return size

def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(sum_list([4, 8, 15, 16, 23, 42]))
countdown(3)
project = {
    "README.md": 2,
    "src": {"main.py": 10, "utils": {"io.py": 4, "math.py": 6}},
    "tests": {"test_main.py": 5},
}
print("total size:", total_size(project))
print([fib(i) for i in range(10)])
```

## ধাপে ধাপে বিশ্লেষণ

1. `sum_list` বলে: একটি লিস্টের যোগফল হলো তার প্রথম আইটেম আর বাকি অংশের যোগফলের সমষ্টি। খালি লিস্ট হলো base case, যার
   যোগফল 0। প্রতিটি কল আগের চেয়ে ছোট একটি লিস্ট পায়, তাই recursion শেষ হতেই হবে।
2. `countdown` recursion এর **আগে** প্রিন্ট করে, তাই সংখ্যাগুলো আসে কলের ক্রমেই: 3, 2, 1, liftoff। `print` টিকে
   recursive কলের পরে সরিয়ে নিলে ক্রমটি উল্টে যাবে - করে দেখুন।
3. `total_size` এ এসেই recursion এর আসল জৌলুস দেখা যায়। ফোল্ডারটি যেকোনো গভীরতা পর্যন্ত nested হতে পারে, আর কতটা গভীর
   তা আমরা আগে থেকে জানি না। লুপ সামলায় একটি স্তর; recursive কলটি সামলায় "এক স্তর নিচের সেই একই সমস্যা"।
   2 + 10 + 4 + 6 + 5 = 27।
4. `fib` এ প্রতি স্তরে দুটি recursive কল। এটি সঠিক, কিন্তু একই মানগুলো বারবার নতুন করে হিসাব করে: `fib(30)` দশ লাখেরও
   বেশি কল করে। complexity লেসনে আপনি এটি মেপে দেখবেন; সমাধান হলো ফলাফল মনে রাখা (*memoisation*, যেমন
   `functools.cache`) অথবা একটি লুপ ব্যবহার করা।

একই factorial জাভায় - recursion হুবহু একইভাবে কাজ করে, শুধু syntax আলাদা:

```java norun
static long factorial(int n) {
    if (n <= 1) return 1;            // base case
    return n * factorial(n - 1);     // recursive case
}
// too deep a recursion in Java throws java.lang.StackOverflowError
```

## আরেকটি উদাহরণ

একটি কোম্পানির org chart হলো একটি tree: প্রত্যেকের একটি টিম আছে, আর টিমের প্রতিটি সদস্যের আবার নিজের টিম থাকতে পারে।
এটি নিয়ে তিনটি প্রশ্নের জন্য লাগে সামান্য ভিন্ন তিনটি recursive ফাংশন - ইনডেন্টেশনসহ চার্টটি প্রিন্ট করা, সবাইকে গোনা, এবং
একজন মানুষের উপরে থাকা ম্যানেজারদের শৃঙ্খলটি খুঁজে বের করা।

```python
org = {"name": "Farida", "team": [
    {"name": "Imran", "team": [
        {"name": "Nusrat", "team": []},
        {"name": "Tareq", "team": [{"name": "Mitu", "team": []}]}]},
    {"name": "Shila", "team": []}]}

def show(person, level=0):
    print("  " * level + person["name"])
    for member in person["team"]:
        show(member, level + 1)            # one level deeper

def headcount(person):
    count = 1                              # this person
    for member in person["team"]:
        count += headcount(member)
    return count

def path_to(person, target):
    if person["name"] == target:           # found: answer directly
        return [person["name"]]
    for member in person["team"]:
        below = path_to(member, target)
        if below:                          # found somewhere below - stop searching
            return [person["name"]] + below
    return []                              # not in this branch

show(org)
print("headcount:", headcount(org))
print(" -> ".join(path_to(org, "Mitu")))
print(path_to(org, "Rubel"))
```

এখানে নতুন যা আছে:

* **নিচের দিকে তথ্য পাঠানো।** `show` একটি `level` প্যারামিটার বয়ে নিয়ে যায়, যা প্রতিটি recursive কলে 1 করে বাড়ে।
  প্রতিটি frame এর নিজস্ব `level` আছে, তাই কোনো global কাউন্টার ছাড়াই ইনডেন্টেশন ঠিক থাকে। এটি প্রিন্ট করে `Farida`,
  তারপর দুই স্পেস ইনডেন্ট করে `Imran`, চার স্পেসে `Nusrat` ও `Tareq`, ছয় স্পেসে `Mitu`, এবং সবশেষে দুই স্পেসে `Shila`।
* **`if` ছাড়া base case।** `show` ও `headcount` এ স্পষ্ট করে লেখা কোনো base case নেই। যার টিম খালি, তার ক্ষেত্রে
  `for` লুপ চলে শূন্যবার, ফলে আর কোনো কল হয় না - খালি লিস্টটি *নিজেই* base case।
* **ফেরার পথে উত্তর গড়ে তোলা।** টিম নেই এমন মানুষের জন্য `headcount` রিটার্ন করে 1; প্রত্যেক ম্যানেজার তাঁর টিমের
  উত্তরগুলো যোগ করেন। আউটপুট হলো `headcount: 6`।
* **আগেভাগে থেমে যাওয়া।** কোনো একটি শাখা সফল হওয়ার খবর দিলেই `path_to` রিটার্ন করে, আর প্রতিটি স্তর নিচ থেকে আসা
  উত্তরের সামনে নিজের নামটি বসিয়ে দেয়: `Farida -> Imran -> Tareq -> Mitu`। `Nusrat` এর শাখা রিটার্ন করেছিল `[]`,
  যা False হিসেবে গণ্য হয়, তাই লুপটি সোজা `Tareq` এর দিকে এগিয়ে গেছে।
* **স্পষ্ট একটি "পাওয়া যায়নি"।** কারও সাথে না মিললে প্রতিটি শাখা একটি খালি লিস্ট রিটার্ন করে এবং শেষ লাইনটি প্রিন্ট করে
  `[]`।

## সাধারণ ভুলগুলো

* **base case না থাকা।** এটি ছাড়া ফাংশন কখনো থামে না: `RecursionError`। base case টি **সবার আগে** লিখুন।
* **সমস্যাটি ছোট না করা।** `return n * factorial(n)` একই মান দিয়ে অনন্তকাল নিজেকে কল করে। প্রতিটি কলকে base case
  এর আরও কাছে যেতে হবে।
* **recursive ফলাফলটি return করতে ভুলে যাওয়া।** আলাদা এক লাইনে শুধু `factorial(n - 1)` লিখলে উত্তরটি হিসাব হয়, তারপর
  ফেলে দেওয়া হয়; ফাংশন তখন রিটার্ন করে `None`। লিখুন `return n * factorial(n - 1)`।
* **এমন base case, যা ঋণাত্মক ইনপুট এড়িয়ে যায়।** `factorial(-1)` এর ক্ষেত্রে `if n == 0` কখনোই সত্য হয় না।
  `n <= 1` ব্যবহার করুন, অথবা `ValueError` দিয়ে ঋণাত্মক ইনপুট প্রত্যাখ্যান করুন।
* **লম্বা, সরল ক্রমের জন্য recursion ব্যবহার।** 100,000 আইটেমের একটি লিস্ট recursion দিয়ে যোগ করতে গেলে পাইথনের
  গভীরতার সীমা ছাড়িয়ে যায়। সমতল ডেটার জন্য সঠিক হাতিয়ার হলো লুপ (অথবা `sum()`); recursion হলো nested, tree আকৃতির
  ডেটার জন্য।
* **exponential হারে একই কাজের পুনরাবৃত্তি।** একে অপরের উপর চেপে বসা (overlapping) উপ-সমস্যায় দুটি recursive কল
  (সরল `fib` এর মতো) সময়কে বিস্ফোরণের মতো বাড়িয়ে দেয়। ফলাফল cache করুন অথবা লুপ দিয়ে নতুন করে লিখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **অঙ্কগুলোর যোগফল।** একটি recursive `sum_digits(n)` লিখুন: 10 এর চেয়ে ছোট সংখ্যা নিজেই নিজের উত্তর, নইলে উত্তর হলো
   শেষ অঙ্কটি (`n % 10`) যোগ `sum_digits(n // 10)`। *প্রত্যাশিত:* `sum_digits(40731)` দেয় `15`।
2. **একটি আইটেম গুনুন।** একটি recursive `count_item(items, target)` লিখুন যা রিটার্ন করে একটি লিস্টে `target` কতবার
   আছে - কোনো লুপ বা `.count()` ব্যবহার না করে। খালি লিস্ট হলো base case। *প্রত্যাশিত:*
   `count_item([3, 1, 3, 3, 2], 3)` দেয় `3`।
3. **nesting কতটা গভীর?** `depth(items)` লিখুন যা রিটার্ন করে একটির ভেতরে আরেকটি করে কত স্তরের লিস্ট nested আছে। যে
   লিস্টের ভেতরে আর কোনো লিস্ট নেই তার গভীরতা 1। *প্রত্যাশিত:* `depth([1, [2, [3, 4]], 5])` দেয় `3` এবং
   `depth([1, 2])` দেয় `1`।

প্রতিটি অনুশীলনে কোড লেখার আগে base case টি মুখে উচ্চারণ করে বলুন। সেটি বলতে না পারলে বুঝবেন ফাংশনটি এখনো লেখার মতো
অবস্থায় আসেনি।

## ছোট অ্যাসাইনমেন্ট

তিনটি recursive ফাংশন লিখুন এবং প্রতিটি অন্তত চারটি ইনপুটে টেস্ট করুন, সবচেয়ে ছোট ইনপুটটিসহ:

1. `count_down_up(n)`, যা প্রিন্ট করে `n, n-1, ..., 1, 1, 2, ..., n` (ইঙ্গিত: recursive কলের আগে **এবং** পরে প্রিন্ট
   করুন)।
2. `flatten(items)`, যা `[1, [2, [3, 4]], 5]` এর মতো একটি nested লিস্টকে `[1, 2, 3, 4, 5]` এ পরিণত করে।
3. `is_palindrome(text)`, যা প্রথম ও শেষ অক্ষর তুলনা করে এবং মাঝের অংশের উপর recursion চালায়।

এগুলোর একটির জন্য, উপরের ছবির মতো করে, সবচেয়ে গভীর মুহূর্তের call stack টি কাগজে এঁকে ফেলুন।

## সারসংক্ষেপ

* একটি recursive ফাংশন সমস্যার ছোট একটি সংস্করণের উপর নিজেকে কল করে।
* এর দরকার একটি **base case**, যা সরাসরি উত্তর দেয়, এবং একটি **recursive case**, যা সেদিকে এগোয়।
* প্রতিটি কল call stack এ নিজের frame পায়; frame গুলো return করার সাথে সাথে ফলাফল ফিরে আসে।
* recursion মানায় nested, tree আকৃতির ডেটায়; লুপ মানায় লম্বা সমতল ক্রমে। `RecursionError` এবং একই কাজের পুনরাবৃত্তির দিকে নজর রাখুন।
* এরপর আপনি ক্লাসিক **ডেটা স্ট্রাকচার** বানাবেন: stack, queue, linked list ও hash map।
