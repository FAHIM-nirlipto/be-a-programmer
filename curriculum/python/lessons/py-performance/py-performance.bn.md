---
title: Performance ও Profiling
objectives:
  - "\"আগে মাপুন\" নিয়মটি মেনে চলা এবং অকালে optimise করা এড়ানো।"
  - timeit দিয়ে ছোট snippet এর সময় মাপা এবং cProfile ও pstats দিয়ে প্রোগ্রামের hot spot খুঁজে বের করা।
  - Big-O খরচ অনুযায়ী data structure বেছে নেওয়া - list বনাম set বনাম dict, deque, heapq।
  - সাধারণ গতি বাড়ানোর কৌশল প্রয়োগ করা - caching, generator, built-in, স্ট্রিং join - এবং কখন অন্য টুলের দিকে যেতে হবে তা জানা।
quiz:
  - question: "`x in some_set` এর গড় time complexity কত?"
    options: ["O(n)", "O(1)", "O(log n)", "O(n log n)"]
    explanation: set ও dict এর key হলো hash table, তাই membership যাচাই গড়ে constant সময়ে হয়। `x in some_list` হলো O(n)।
  - question: একটি প্রোগ্রাম "খুব ধীর" হলে প্রথম পদক্ষেপ কী?
    options:
      - অন্য ভাষায় নতুন করে লেখা
      - মাপা - profile করে খুঁজে বের করা সময়টা আসলে কোথায় যাচ্ছে
      - সব list কে set দিয়ে বদলানো
      - আরও thread যোগ করা
    explanation: bottleneck নিয়ে আন্দাজ প্রায়ই ভুল হয়। profile করুন, hot spot ঠিক করুন, আবার মাপুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথমবারের 3 আর 4 হলো miss (হিসাব করা হয়), পরের দুটি 3 এর কল হলো cache hit।
  - question: বড় লুপে `s += part` এর চেয়ে `"".join(parts)` কেন বেশি পছন্দের?
    options:
      - এটি ছোট
      - স্ট্রিং immutable, তাই বারবার += বাড়তে থাকা স্ট্রিংটি বারবার কপি করতে পারে; join ফলাফল একবারেই তৈরি করে
      - += deprecated
      - join সংখ্যা নিয়ে কাজ করে
    explanation: CPython কখনো কখনো += কে optimise করে, তবে join নির্ভরযোগ্যভাবে linear এবং এটিই প্রচলিত রীতি।
  - question: কোন টুল দেখায় প্রতিটি ফাংশন কতবার কল হয়েছে এবং মোট কত সময় নিয়েছে?
    options: ["timeit", "cProfile", "pdb", "logging"]
    explanation: cProfile প্রতি ফাংশনের কল ও cumulative সময় রেকর্ড করে; pstats রিপোর্ট সাজিয়ে প্রিন্ট করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: maxlen সহ deque সবচেয়ে পুরোনো আইটেমটি স্বয়ংক্রিয়ভাবে ফেলে দেয়, তাই ইনপুট যত লম্বাই হোক memory স্থির থাকে।
  - question: একটি ফাংশন 1,000 টি আইটেমে 0.1 s আর 10,000 টিতে প্রায় 10 s নেয়। এটি কী নির্দেশ করে?
    options:
      - algorithm টি O(1)
      - algorithm টি মোটামুটি O(n^2), কারণ ইনপুট 10 গুণ হলে সময় প্রায় 100 গুণ হচ্ছে
      - কম্পিউটারটি খুব ধীর
      - algorithm টি O(log n)
    explanation: দুটি ইনপুট আকারে রান টাইম তুলনা করা বৃদ্ধির ধরন যাচাইয়ের দ্রুত উপায়। linear কোড বড় ইনপুটে প্রায় 1 s নিত।
exercise:
  prompt: >
    production এ `common_ids` বড় লিস্ট দিয়ে কল করা হয়। set দিয়ে এটি নতুন করে লিখুন যাতে linear সময়ে চলে। এটি **দুটি**
    লিস্টেই থাকা ID গুলো ডুপ্লিকেট ছাড়া ছোট থেকে বড় ক্রমে ফেরত দেবে। প্রোগ্রাম প্রিন্ট করে `[3, 5, 8]`, `3` এবং `[]`।
  hint: set(a) & set(b) দেয় intersection; লিস্ট পেতে সেটিকে sorted() দিয়ে মুড়ে দিন।
---

## কেন এটা গুরুত্বপূর্ণ

বেশিরভাগ কোডই যথেষ্ট দ্রুত। কিন্তু আগে হোক পরে হোক কোনো রিপোর্ট 4 মিনিটের বদলে 40 মিনিট নেয়, একটি API endpoint timeout করে,
অথবা cloud বিল দ্বিগুণ হয়ে যায়। আন্দাজ ("পাইথন ধীর, চলো নতুন করে লিখি") আর পেশাদার সমাধান ("এই একটি ফাংশন লিস্টে lookup এর
কারণে O(n^2); set দিলে কাজটি 9 সেকেন্ডে হয়") এর পার্থক্য হলো **মাপা**, সাথে পাইথনের data structure গুলোর খরচ জানা।

Donald Knuth এর বিখ্যাত সতর্কবাণী এখনো খাটে: *premature optimisation is the root of all evil* (অকালে optimise করাই সব অনিষ্টের
মূল)। আগে পরিষ্কার কোড লিখুন, মাপুন, তারপর যে অল্প কয়েকটি জায়গা গুরুত্বপূর্ণ সেগুলো optimise করুন - আর সে সময় টেস্টগুলো
সবুজ রাখুন।

## সহজ ব্যাখ্যা

* **আগে মাপুন।** ছোট snippet এর micro-benchmark এর জন্য `timeit`, আর পুরো প্রোগ্রামের জন্য `cProfile`।
* **Big-O** বর্ণনা করে ইনপুটের আকার *n* বাড়লে কাজ কীভাবে বাড়ে: O(1) constant, O(log n), O(n) linear, O(n log n) (sorting),
  O(n^2) (একই ডেটার উপর nested লুপ)। বড় *n* এ ভালো Big-O যেকোনো micro-optimisation কে হারিয়ে দেয়।
* **আপনার data structure গুলো চিনুন:**

| অপারেশন | list | set / dict |
|---|---|---|
| `x in container` | O(n) | গড়ে O(1) |
| append / add | amortised O(1) | গড়ে O(1) |
| index / key দিয়ে পড়া | O(1) | গড়ে O(1) |
| সামনে insert/remove | O(n) - `collections.deque` ব্যবহার করুন | - |
| বারবার সবচেয়ে ছোট আইটেম | প্রতিবার O(n) - `heapq` ব্যবহার করুন | - |

* **সাধারণ সাফল্য:** lookup এর জন্য set/dict, পুনরাবৃত্ত কাজ cache করা (`functools.cache`/`lru_cache`), বিশাল লিস্টের বদলে
  generator, হাতে লেখা লুপের বদলে built-in (`sum`, `sorted`, `max`, comprehension), স্ট্রিং এর জন্য `"".join`, প্রতি iteration
  এর বদলে লুপের বাইরে একবার কাজ করা।

## বাস্তব জীবনের উপমা

ধীর একটি রেস্তোরাঁ অর্ডার কোথায় আটকাচ্ছে তা না দেখেই আরও পাঁচজন বাবুর্চি নিয়োগ করে না। ম্যানেজার ব্যস্ত এক সন্ধ্যায়
stopwatch হাতে দেখেন (profiling) এবং আবিষ্কার করেন প্রতিটি waiter napkin আনতে basement এ যায় (লুপের ভেতরে একটি O(n) lookup)।
প্রতিটি টেবিলে napkin রেখে দিলে (set/dict) বিনা খরচে সমস্যা মিটে যায়। বাবুর্চি নিয়োগ (দ্রুত হার্ডওয়্যার, C তে নতুন করে লেখা)
অনেক খরচ করেও কিছুই বদলাত না।

## কোড উদাহরণ

```python
import cProfile
import io
import pstats
import timeit
from functools import lru_cache

# 1. timeit: list vs set membership (numbers vary per machine - compare the ratio)
setup = "data_list = list(range(10_000)); data_set = set(data_list)"
t_list = timeit.timeit("9_999 in data_list", setup=setup, number=2_000)
t_set = timeit.timeit("9_999 in data_set", setup=setup, number=2_000)
print(f"list: {t_list:.4f}s  set: {t_set:.6f}s  -> set is ~{t_list / t_set:.0f}x faster here")


# 2. A slow program with a hidden O(n^2) part
def slow_unique_emails(emails):
    seen = []
    for e in emails:
        if e.lower() not in seen:        # O(n) lookup inside a loop -> O(n^2)
            seen.append(e.lower())
    return seen

def fast_unique_emails(emails):
    seen = set()
    result = []
    for e in emails:
        key = e.lower()
        if key not in seen:              # O(1) average
            seen.add(key)
            result.append(key)
    return result

emails = [f"user{i % 3000}@example.com" for i in range(6000)]
assert slow_unique_emails(emails) == fast_unique_emails(emails)   # same result first!

# 3. cProfile + pstats: where does the time go?
profiler = cProfile.Profile()
profiler.enable()
slow_unique_emails(emails)
fast_unique_emails(emails)
profiler.disable()

out = io.StringIO()
stats = pstats.Stats(profiler, stream=out).sort_stats("cumulative")
stats.print_stats("unique_emails")       # only rows matching this text
print(out.getvalue()[:900])


# 4. Caching repeated work
@lru_cache(maxsize=None)
def paths(rows: int, cols: int) -> int:
    if rows == 1 or cols == 1:
        return 1
    return paths(rows - 1, cols) + paths(rows, cols - 1)

print(paths(18, 18), paths.cache_info())

# 5. Memory: a generator never builds the full list
total = sum(n * n for n in range(1_000_000))
print(total)
```

command line থেকে কোনো স্ক্রিপ্ট না বদলেই profile করা যায়:

```bash norun
python -m timeit -s "s = set(range(10000))" "9999 in s"
python -m cProfile -s cumulative report.py          # sort by cumulative time
python -m cProfile -o profile.out report.py         # save, then inspect:
python -c "import pstats; pstats.Stats('profile.out').sort_stats('tottime').print_stats(15)"
```

## ধাপে ধাপে বিশ্লেষণ

1. `timeit.timeit(stmt, setup=..., number=...)` statement টি বহুবার চালিয়ে মোট সেকেন্ড ফেরত দেয়। পরম সংখ্যা মেশিনের উপর
   নির্ভর করে; **অনুপাত** থেকেই আপনি শেখেন। 10,000 আইটেমের ক্ষেত্রে বেশিরভাগ মেশিনে set lookup শত শত গুণ দ্রুত।
2. `slow_unique_emails` দেখতে নিরীহ, কিন্তু `not in seen` প্রতিবার পুরো লিস্ট খোঁজে - ইনপুটের বর্গের সাথে কাজ বাড়ে।
   `fast_unique_emails` lookup এর জন্য একটি set এবং ক্রম ধরে রাখতে একটি লিস্ট রাখে।
3. **optimise করার আগে প্রমাণ করুন দুটি সংস্করণ একই ফলাফল দেয়** - সেই `assert`। দ্রুত কিন্তু ভুল কোডের কোনো দাম নেই।
4. `cProfile.Profile()` প্রতিটি ফাংশন কল রেকর্ড করে। `pstats.Stats(...).sort_stats("cumulative")` sub-call সহ সময় অনুযায়ী
   সাজায়; `"tottime"` সাজায় শুধু ফাংশনের নিজের ভেতরের সময় অনুযায়ী। কলামগুলো হলো `ncalls`, `tottime`, `percall`, `cumtime` -
   উপরের ফাংশনগুলো দেখুন।
5. `lru_cache` exponential `paths` recursion কে প্রতি `(rows, cols)` জোড়ার জন্য একটি হিসাবে নামিয়ে আনে। `cache_info()` hit ও
   miss দেখায়। শুধু **pure** ফাংশন cache করুন (একই ইনপুট -> একই আউটপুট, কোনো side effect নেই)।
6. `sum(n * n for n in range(...))` একটি generator ব্যবহার করে: দশ লক্ষ মানেও memory খুব কম থাকে, আর built-in `sum` এর লুপটি
   চলে C তে।
7. বিশুদ্ধ পাইথনের উন্নতি যথেষ্ট না হলে পরের টুল হলো vectorised library (NumPy, pandas, Polars), CPU-bound কাজের জন্য
   `multiprocessing` / `concurrent.futures.ProcessPoolExecutor`, I/O-bound অপেক্ষার জন্য asyncio, অথবা compiled extension
   (Cython, PyO3 দিয়ে Rust)। পাইথন 3.13+ এ একটি free-threaded build (3.14 থেকে আনুষ্ঠানিকভাবে সমর্থিত) ও একটি experimental JIT
   ও আছে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে lookup তুলনা করা হয়েছিল। সার্ভার log থেকে আসে আরও দুটি ক্লাসিক চাহিদা: "সবচেয়ে ব্যস্ত user কারা?" এবং "শেষ
কয়েকটি request এ error বেশি হলে আমাকে সতর্ক করো"। সঠিক data structure দুটিই **এক pass এ** সমাধান করে, পুরো log memory তে না
রেখেই।

```python
import heapq
from collections import Counter, deque


def log_lines(n):
    for i in range(n):
        user = f"user{(i * i) % 7}"
        status = 500 if 40 <= i < 44 or i % 25 == 0 else 200
        yield user, status          # a generator: one line at a time


hits = Counter()
window = deque(maxlen=5)            # only the last 5 statuses
first_alert = None

for number, (user, status) in enumerate(log_lines(1000)):
    hits[user] += 1
    window.append(status)
    if first_alert is None and window.count(500) >= 3:
        first_alert = number

top = heapq.nlargest(2, hits.items(), key=lambda pair: pair[1])
print("total:", sum(hits.values()))
print("top:", top)
print("first alert at line", first_alert)
```

এখানে নতুন যা আছে:

* `log_lines` একটি generator, তাই হাজার বা শত কোটি লাইন - একই অল্প memory লাগে।
* `Counter` হলো গোনার জন্য বানানো একটি dict: প্রতিটি update O(1), আর `if key in dict` লিখতে হয় না।
* `deque(maxlen=5)` হলো একটি **sliding window**। সবচেয়ে পুরোনো status নিজে থেকেই পড়ে যায়; পাঁচটি আইটেমের ভেতরে গোনার খরচ
  প্রতি লাইনে constant।
* `heapq.nlargest(2, ...)` সবকিছু না সাজিয়েই সবচেয়ে বড় দুটি খুঁজে দেয়। আউটপুট হলো `total: 1000`,
  `top: [('user4', 286), ('user2', 286)]` এবং `first alert at line 42`।

## সাধারণ ভুলগুলো

* **না মেপে optimise করা** - যে কোড রানটাইমের 1% নেয় তার পেছনে একদিন ব্যয় করা।
* খুব ছোট ইনপুটে **একবার মাত্র benchmark** করা। বাস্তবসম্মত আকার ব্যবহার করুন এবং বারবার চালান (`timeit` তা-ই করে)।
* **সঠিকতা ভেঙে ফেলা।** টেস্ট রাখুন, আগের ও পরের আউটপুট মেলান।
* **লুপের ভেতরে লুকানো O(n) অপারেশন**: `x in list`, `list.remove`, `list.pop(0)`, `list.index`, স্ট্রিং `+=`, প্রতি iteration
  এ ফাইল আবার পড়া বা regex আবার compile করা।
* **impure ফাংশন cache করা**, বা দীর্ঘদিন চলা সার্ভারে সীমাহীন বাড়তে থাকা cache।
* 2% লাভের জন্য **পাঠযোগ্যতা নষ্ট করা micro-কৌশল**। algorithm এর উন্নতিকে অগ্রাধিকার দিন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। সবগুলোই Playground-এ চলে; আপনার সময়ের হিসাব অন্য মেশিন থেকে ভিন্ন হবে।

1. **একবারেই গুনুন।** `Counter` দিয়ে `"tea rice tea dal tea rice"` এর সবচেয়ে বেশি আসা দুটি শব্দ খুঁজুন। *প্রত্যাশিত:*
   `[('tea', 3), ('rice', 2)]`।
2. **বৃদ্ধিটা দেখুন।** উদাহরণের `slow_unique_emails` এর সময় 2,000 এবং তারপর 4,000 টি ভিন্ন e-mail ঠিকানা দিয়ে মাপুন।
   *প্রত্যাশিত:* ইনপুট দ্বিগুণ করলে সময় প্রায় চার গুণ হয়।
3. **recursion cache করুন।** `fib(n)` recursively লিখে `@lru_cache(maxsize=None)` সহ `fib(80)` কল করুন এবং `cache_info()`
   প্রিন্ট করুন। *প্রত্যাশিত:* `23416728348467685`, মুহূর্তেই ফেরত আসে, সাথে `misses=81`।

মাপার আগে সময়ের অনুমান লিখে রাখুন - খরচ সম্পর্কে অন্তর্দৃষ্টি এভাবেই গড়ে ওঠে।

## ছোট অ্যাসাইনমেন্ট

এমন একটি স্ক্রিপ্ট লিখুন যা 200,000 টি নকল log লাইন (`user<id> <action>`) তৈরি করে, তারপর সবচেয়ে সক্রিয় 10 জন user রিপোর্ট
করে। প্রথমে সরল উপায়ে (লিস্ট, লুপের ভেতরে `list.count`) বানান, `time.perf_counter` দিয়ে মাপুন, এবং
`python -m cProfile -s cumulative` দিয়ে profile করুন। dict বা `collections.Counter` দিয়ে নতুন করে লিখুন, আউটপুট হুবহু একই
কিনা নিশ্চিত করুন এবং আবার মাপুন। কত গুণ দ্রুত হলো আর কোন লাইনটি দায়ী ছিল তা লিখে রাখুন।

## সারসংক্ষেপ

* আগে মাপুন: snippet এর জন্য `timeit`, প্রোগ্রামের জন্য `cProfile` + `pstats`; শুধু hot spot optimise করুন।
* Big-O সবচেয়ে গুরুত্বপূর্ণ: set/dict দেয় O(1) lookup, list দেয় O(n); queue ও priority র জন্য `deque` ও `heapq` ব্যবহার করুন।
* pure ফাংশন `functools.cache`/`lru_cache` দিয়ে cache করুন, generator দিয়ে stream করুন, built-in ও `join` পছন্দ করুন।
* প্রতিটি optimisation এর পর যাচাই করুন ফলাফল অপরিবর্তিত।
* আপনি Professional Python stage শেষ করেছেন - এবার সবকিছু একসাথে করতে প্রজেক্টগুলো বানান।
