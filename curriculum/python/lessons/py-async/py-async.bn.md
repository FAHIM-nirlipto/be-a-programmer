---
title: asyncio দিয়ে Async পাইথন
objectives:
  - concurrency আর parallelism-এর পার্থক্য এবং কখন async I/O কাজে লাগে (আর কখন লাগে না) তা ব্যাখ্যা করা।
  - async def ও await দিয়ে coroutine লেখা এবং asyncio.run দিয়ে সেগুলো চালু করা।
  - asyncio.gather, create_task ও TaskGroup দিয়ে একাধিক task একসাথে (concurrently) চালানো এবং ফলাফল কোন ক্রমে আসে তা জানা।
  - timeout যোগ করা, concurrent task-এর error সামলানো এবং event loop ব্লক করা এড়ানো।
quiz:
  - question: "`fetch` যদি `async def` দিয়ে ডিফাইন করা থাকে, তাহলে `fetch()` কল করলে কী রিটার্ন হয়?"
    options:
      - "ফাংশনটির রিটার্ন ভ্যালু"
      - "একটি coroutine অবজেক্ট - await না করা বা task হিসেবে schedule না করা পর্যন্ত কিছুই রান হয় না"
      - "একটি thread"
      - "None"
    explanation: "coroutine জেনারেটরের মতোই lazy। await দিতে ভুলে গেলে \"coroutine ... was never awaited\" সতর্কবার্তা আসে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: gather ফলাফল দেয় awaitable-গুলো যে ক্রমে পাঠানো হয়েছিল সেই ক্রমে, কোনটি আগে শেষ হলো সেই ক্রমে নয়।
  - question: তিনটি coroutine প্রত্যেকে await asyncio.sleep(1) করে এবং gather দিয়ে চালানো হয়। মোটামুটি কত সময় লাগবে?
    options: ["3 সেকেন্ড", "প্রায় 1 সেকেন্ড", "0 সেকেন্ড", "CPU core-এর সংখ্যার উপর নির্ভর করে"]
    explanation: একটি coroutine যখন অপেক্ষা করে, event loop তখন অন্যগুলো চালায়, তাই অপেক্ষার সময়গুলো একটির উপর আরেকটি পড়ে যায়।
  - question: coroutine-এর ভেতরে কোন কলটি পুরো event loop-কে ব্লক করে দেয়?
    options: ["await asyncio.sleep(2)", "time.sleep(2)", "await asyncio.gather()", "asyncio.create_task(x())"]
    explanation: time.sleep হলো synchronous - এটি চলাকালীন আর কোনো coroutine রান হতে পারে না। এর বদলে await asyncio.sleep ব্যবহার করুন, আর ব্লকিং কাজের জন্য asyncio.to_thread।
  - question: কোন ধরনের কাজে asyncio সবচেয়ে বেশি উপকার দেয়?
    options:
      - "CPU-তে 10,000 ছবি resize করা"
      - "200টি ধীরগতির web API কল করা এবং তাদের রেসপন্সের জন্য অপেক্ষা করা"
      - "মৌলিক সংখ্যা হিসাব করা"
      - "একটি বড় লিস্ট sort করা"
    explanation: I/O-bound অপেক্ষার কাজে async সবচেয়ে ভালো কাজ করে। CPU-bound কাজের জন্য বরং process লাগে (multiprocessing, ProcessPoolExecutor)।
  - question: এটি কী প্রিন্ট করে?
    explanation: "create_task শুধু \"a\"-কে schedule করে; পরের await-এ পৌঁছালে সেটি ব্যাকগ্রাউন্ডে চলতে শুরু করে। এর মধ্যে main \"b\"-এর জন্য অপেক্ষা করে (0.05 s), \"c\" যোগ করে, আর তারপরই ধীর \"a\" (0.2 s) শেষ হওয়ার অপেক্ষায় থাকে।"
  - question: "`fetch(url)`-এ নেটওয়ার্কের অপেক্ষায় প্রায় 1 সেকেন্ড লাগে। একটি coroutine-এর ভেতরে আপনি 10টি URL-এর জন্য লিখলেন `for url in urls: results.append(await fetch(url))`। কত সময় লাগবে, এবং কেন?"
    options:
      - "প্রায় 1 সেকেন্ড - await নিজে থেকেই প্রতিটি কলকে concurrent করে দেয়"
      - "প্রায় 10 সেকেন্ড - পরের fetch শুরু হওয়ার আগেই প্রতিটি await শেষ হয়, তাই অপেক্ষাগুলো কখনো একসাথে চলে না"
      - "প্রায় 5 সেকেন্ড - event loop একসাথে দুটি করে চালায়"
      - "error আসবে, কারণ for লুপের ভেতরে await ব্যবহার করা যায় না"
    explanation: await এই coroutine-কে থামিয়ে রাখে যতক্ষণ না ওই একটি কল শেষ হয়। এর মধ্যে আর কিছুই শুরু করা হয়নি, তাই কোডটি আসলে sequential। আগে সব কল শুরু করুন (gather, create_task বা TaskGroup দিয়ে), তারপর সবগুলোর জন্য একসাথে অপেক্ষা করুন।
exercise:
  prompt: >
    `fetch_price` একটি ধীরগতির API-র অনুকরণ করে। `main`-কে এমনভাবে লিখুন যাতে সে `asyncio.gather` দিয়ে তিনটি দামই
    **concurrently** নিয়ে আসে, তারপর মূল ক্রম অনুযায়ী প্রতিটি `symbol: price` এবং শেষে মোট যোগফল প্রিন্ট করে।
    প্রত্যাশিত আউটপুট নিচে দেখানো আছে।
  hint: prices = await asyncio.gather(*(fetch_price(s) for s in symbols))
---

## কেন এটা গুরুত্বপূর্ণ

যে স্ক্রিপ্ট একটির পর একটি করে 100টি ওয়েব পেজ ডাউনলোড করে, তার প্রায় পুরো সময়টাই কাটে **অপেক্ষায়** - DNS-এর জন্য,
connection-এর জন্য, সার্ভারের উত্তরের জন্য। CPU তখন বসে থাকে। প্রতিটি পেজে 0.5 s লাগলে স্ক্রিপ্টটির লাগবে 50 s। অথচ
সবগুলোর জন্য যদি একই সময়ে অপেক্ষা করা যেত, তাহলে 0.5 s-এর সামান্য বেশি সময়েই কাজ শেষ হতো।

`asyncio` (3.4 থেকে standard library-তে আছে, আর `async`/`await` এসেছে 3.5-এ) একটিমাত্র thread দিয়েই হাজার হাজার
অপেক্ষমাণ কাজ সামলাতে দেয়। FastAPI, aiohttp, আধুনিক ডেটাবেস driver, chat সার্ভার, bot আর scraper - সবকিছুর পেছনে এটিই
কাজ করে। Django-ও async view সাপোর্ট করে। আধুনিক পাইথন কোড পড়তে হলে এটি বোঝা দরকার, আর সেই চিরচেনা ফাঁদ এড়াতেও -
যেখানে async কোড লেখা হয় ঠিকই, কিন্তু ভেতরে ভেতরে সেটি আসলে sequential-ই থেকে যায়।

## সহজ ব্যাখ্যা

* **Concurrency** = কয়েকটি কাজ যখন অপেক্ষা করছে, তখন তাদের মধ্যে অদলবদল করে সবগুলোকেই এগিয়ে নেওয়া। **Parallelism** =
  একাধিক CPU core-এ আক্ষরিক অর্থেই একই সময়ে চলা। asyncio আপনাকে concurrency দেয় **একটিমাত্র thread**-এ।
* `async def` একটি **coroutine ফাংশন** ডিফাইন করে। একে কল করলে একটি coroutine অবজেক্ট তৈরি হয়; তখনো কিছুই রান হয় না।
* `await something` মানে: "`something` শেষ না হওয়া পর্যন্ত আমাকে এখানে থামিয়ে রাখো, আর এই ফাঁকে অন্য coroutine-গুলোকে
  চলতে দাও"। `await` শুধু `async def`-এর ভেতরেই লেখা যায়।
* **event loop** হলো সেই scheduler, যে coroutine-গুলোকে আবার চালু করে যখন তারা যার অপেক্ষায় ছিল সেটি তৈরি হয়ে যায়।
  `asyncio.run(main())` একটি loop তৈরি করে, `main`-কে শেষ পর্যন্ত চালায় এবং loop বন্ধ করে দেয়।
* `asyncio.gather(a(), b(), c())` কয়েকটি awaitable-কে concurrently চালায় এবং তাদের ফলাফল ফেরত দেয় **আপনি যে ক্রমে
  পাঠিয়েছিলেন সেই ক্রমে**।
* `asyncio.create_task(coro)` একটি coroutine-কে "ব্যাকগ্রাউন্ডে" চলার জন্য schedule করে এবং আপনাকে একটি Task দেয়, যাকে
  পরে await করা যায়। `async with asyncio.TaskGroup() as tg:` (3.11+) হলো একসাথে কয়েকটি task শুরু করার গোছানো
  (structured) ও বেশি নিরাপদ উপায়।

## বাস্তব জীবনের উপমা

একজন রাঁধুনি, অনেকগুলো পদ। sequential রাঁধুনি চুলায় ভাত বসিয়ে 20 মিনিট সেদিকে তাকিয়ে থাকেন, তারপর তরকারি শুরু করেন।
async রাঁধুনি ভাত বসিয়ে দেন, আর *ভাত হতে হতে* সবজি কাটেন, তরকারি চড়ান, ওভেনটাও একবার দেখে নেন। রাঁধুনি কিন্তু একজনই
(একটি thread) - একই মুহূর্তে তিনি কখনো দুটি কাজ করেন না - তবে কিছু একটা চুলায় ফুটছে বলে হাত গুটিয়ে দাঁড়িয়েও থাকেন না।
`await` হলো "টাইমার বাজলে আমি ফিরে আসব"। আর async কোডের ভেতরে `time.sleep` হলো রাঁধুনির চুলার পাশেই ঘুমিয়ে পড়া: সব
পদের রান্না থেমে যায়।

## ছবিতে ব্যাখ্যা

```text
 sequential:   [--A waits--][--B waits--][--C waits--]          total = A + B + C

 asyncio:      [--A waits--]
                [--B waits-----]
                 [--C waits--]                                   total = max(A, B, C) + a little
               ^ the event loop switches at every await
```

## কোড উদাহরণ

```python
import asyncio
import time


async def download(name: str, seconds: float) -> str:
    print(f"start {name}")
    await asyncio.sleep(seconds)          # stands in for a network call
    print(f"done  {name}")
    return f"{name}.html"


async def flaky(name: str) -> str:
    await asyncio.sleep(0.01)
    raise ConnectionError(f"{name} refused the connection")


async def main() -> None:
    t0 = time.perf_counter()

    # 1. gather: run concurrently, results in argument order
    pages = await asyncio.gather(download("news", 0.3), download("blog", 0.1), download("shop", 0.2))
    print(pages, f"{time.perf_counter() - t0:.1f}s")       # about 0.3s, not 0.6s

    # 2. errors: return_exceptions=True collects them instead of failing fast
    results = await asyncio.gather(download("docs", 0.05), flaky("api"), return_exceptions=True)
    for r in results:
        print("ERROR:" if isinstance(r, Exception) else "OK:", r)

    # 3. TaskGroup (3.11+): structured concurrency
    async with asyncio.TaskGroup() as tg:
        t1 = tg.create_task(download("a", 0.05))
        t2 = tg.create_task(download("b", 0.02))
    print("TaskGroup results:", t1.result(), t2.result())

    # 4. timeouts (asyncio.timeout is 3.11+; asyncio.wait_for works everywhere)
    try:
        async with asyncio.timeout(0.05):
            await download("huge", 1)
    except TimeoutError:
        print("huge download cancelled after 0.05s")

    # 5. limit concurrency with a semaphore
    sem = asyncio.Semaphore(2)

    async def polite(name: str) -> str:
        async with sem:                   # at most 2 at a time
            return await download(name, 0.02)

    print(await asyncio.gather(*(polite(f"p{i}") for i in range(4))))


asyncio.run(main())
```

## ধাপে ধাপে বিশ্লেষণ

1. `download` একটি coroutine ফাংশন। `await asyncio.sleep(seconds)` একে থামিয়ে রাখে **কিন্তু ব্লক করে না**; এই ফাঁকে loop
   অন্য coroutine-গুলো চালায়। আসল কোনো library (`aiohttp`, `httpx.AsyncClient`) ব্যবহার করলে এখানে থাকত
   `await client.get(url)`।
2. `gather(...)` তিনটিকেই চালু করে দেয়। আগে আসে `start` লাইনগুলো, তারপর `done` লাইনগুলো আসে তাদের delay-এর ক্রমে
   (blog, shop, news), অথচ `pages` হলো `['news.html', 'blog.html', 'shop.html']` - অর্থাৎ **argument-এর ক্রমে**। মোট
   সময় লাগে সবচেয়ে লম্বা delay-টুকু, সবগুলোর যোগফল নয়।
3. ডিফল্টভাবে `gather`-এর ভেতরের প্রথম exception-টিই কলারের কাছে চলে যায়। `return_exceptions=True` দিলে exception-গুলো
   নিজ নিজ অবস্থানে ভ্যালু হিসেবে ফেরত আসে, ফলে আংশিক সাফল্যের রিপোর্ট দেওয়া যায়।
4. `TaskGroup` তার সব task-এর জন্য অপেক্ষা করে `async with` ব্লকের শেষে। একটি task ব্যর্থ হলে বাকিগুলো **cancel** হয়ে যায়
   এবং error-গুলো একসাথে একটি `ExceptionGroup` হিসেবে raise হয় (ধরতে হয় `except*` দিয়ে)। এতে ভুলে যাওয়া ব্যাকগ্রাউন্ড
   task পড়ে থাকার সুযোগ থাকে না।
5. সময় ফুরিয়ে গেলে `asyncio.timeout(0.05)` ভেতরের কাজটি cancel করে দেয় এবং `TimeoutError` raise করে। async হোক বা না
   হোক, প্রতিটি নেটওয়ার্ক কলেই একটি timeout থাকা দরকার।
6. `Semaphore(2)` একসাথে মাত্র দুটি coroutine-কে `async with sem:` ব্লকে ঢুকতে দেয় - কোনো API যখন একসাথে মাত্র N-টি
   রিকোয়েস্ট অনুমোদন করে, তখন এটি অপরিহার্য।
7. সবকিছুই ঘটে **একটি thread**-এ। coroutine-এর ভেতরে CPU-ভারী কোনো লুপ বা `time.sleep` থাকলে বাকি সবাই জমে যায়; এমন
   কাজ বাইরে ঠেলে দিন `await asyncio.to_thread(func, *args)` দিয়ে, অথবা একটি process pool-এ।

## আরেকটি উদাহরণ

বাস্তবের API মাঝেমধ্যে ব্যর্থ হয়, আর সাধারণত আপনি চান সবচেয়ে ধীরটির জন্য বসে না থেকে প্রতিটি উত্তর আসামাত্রই দেখাতে। এই
উদাহরণে ব্যর্থ হওয়া কলকে ক্রমশ বাড়তে থাকা বিরতি (**backoff**) দিয়ে আবার চেষ্টা করা হয়, ফলাফল দেখানো হয় যে ক্রমে কাজগুলো
**শেষ হয়** সেই ক্রমে, আর একটি সাধারণ ব্লকিং ফাংশনকে event loop থেকে সরিয়ে নেওয়া হয়।

```python
import asyncio
import time

ATTEMPTS = {"users": 0, "orders": 0, "stock": 0}


async def call_api(name: str, delay: float, fail_times: int) -> str:
    ATTEMPTS[name] += 1
    await asyncio.sleep(delay)
    if ATTEMPTS[name] <= fail_times:
        raise ConnectionError(f"{name} is busy")
    return f"{name} ok after {ATTEMPTS[name]} attempt(s)"


async def with_retry(name: str, delay: float, fail_times: int, tries: int = 3) -> str:
    for attempt in range(1, tries + 1):
        try:
            return await call_api(name, delay, fail_times)
        except ConnectionError as exc:
            print(f"  attempt {attempt} failed: {exc}")
            await asyncio.sleep(0.1 * attempt)       # back off a little longer each time
    return f"{name} gave up after {tries} attempts"


def checksum(text: str) -> int:                      # ordinary blocking function
    time.sleep(0.05)
    return sum(text.encode()) % 1000


async def main() -> None:
    jobs = [with_retry("users", 0.05, 0), with_retry("orders", 0.2, 1), with_retry("stock", 0.01, 5)]
    for finished in asyncio.as_completed(jobs):      # yields in order of completion
        print(await finished)

    sums = await asyncio.gather(asyncio.to_thread(checksum, "users"), asyncio.to_thread(checksum, "orders"))
    print("checksums:", sums)


asyncio.run(main())
```

এখানে নতুন যা আছে:

* **backoff সহ retry।** `with_retry` কলটিকে `try`-এর ভেতরে await করে; `ConnectionError` এলে পরের চেষ্টার আগে সে প্রথমে
  `0.1`, তারপর `0.2`, তারপর `0.3` সেকেন্ড ঘুমায়। ঘুমটা হলো `await asyncio.sleep`, তাই এই কাজটি যখন অপেক্ষা করছে তখনো
  বাকি দুটি কাজ চলতে থাকে। `tries` বার ব্যর্থ হওয়ার পর সে ক্র্যাশ না করে একটি স্পষ্ট "gave up" বার্তা রিটার্ন করে।
* **`asyncio.as_completed`** awaitable-গুলো ফেরত দেয় যে ক্রমে তারা **শেষ হয়** সেই ক্রমে - `gather`-এর মতো argument-এর
  ক্রম ধরে রাখে না। `users` সবার আগে সফল হয়, `orders` সফল হয় দ্বিতীয় চেষ্টায়, আর `stock` (যেটি সবসময়ই ব্যর্থ হয়) শেষ হয়
  সবার পরে।
* **`asyncio.to_thread`** ব্লকিং `checksum`-কে (এটি `time.sleep` কল করে) একটি worker thread-এ চালায়, ফলে event loop
  ফাঁকা থাকে। দুটি checksum মিলে সময় নেয় প্রায় 0.05 s, 0.1 s নয়।
* আলাদা আলাদা কাজের retry বার্তাগুলো **একটির ফাঁকে আরেকটি** এসেছে - এটাই প্রমাণ যে তিনটি কাজ সত্যিই concurrently চলছে।
  হুবহু আউটপুট হলো:

```text
  attempt 1 failed: stock is busy
users ok after 1 attempt(s)
  attempt 2 failed: stock is busy
  attempt 1 failed: orders is busy
  attempt 3 failed: stock is busy
orders ok after 2 attempt(s)
stock gave up after 3 attempts
checksums: [562, 655]
```

## সাধারণ ভুলগুলো

* **`await` দিতে ভুলে যাওয়া**: `result = fetch()` লিখলে ভেরিয়েবলে জমা হয় একটি coroutine অবজেক্ট, আর পাইথন সতর্ক করে
  `RuntimeWarning: coroutine 'fetch' was never awaited`।
* **লুপের ভেতরে await করা** - `for u in urls: await fetch(u)` আবার সেই sequential-ই। coroutine-গুলো জড়ো করে `gather`
  করুন।
* `async def`-এর ভেতরে **ব্লকিং কল** (`time.sleep`, `requests.get`, ভারী হিসাব-নিকাশ)।
* **চলমান loop-এর ভেতরে `asyncio.run` কল করা** (যেমন Jupyter-এ বা অন্য কোনো coroutine-এর ভেতরে) - `RuntimeError`।
  coroutine-এর ভেতরে শুধু `await` করুন।
* **"ছেড়ে দিয়ে ভুলে যাওয়া" `create_task`** - reference না রেখে বা await না করে: task-টি garbage-collect হয়ে যেতে পারে
  অথবা তার exception হারিয়ে যেতে পারে। `TaskGroup` ব্যবহার করুন।
* **CPU-bound কাজে async ব্যবহার করে** গতি বাড়ার আশা করা। asyncio অপেক্ষার জন্য, হিসাব করার জন্য নয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **শেষ হওয়ার ক্রম বনাম ফলাফলের ক্রম।** `async def greet(name, delay)` লিখুন, যেটি `asyncio.sleep` দিয়ে ঘুমায়,
   `done <name>` প্রিন্ট করে এবং নামটি বড় হাতের অক্ষরে রিটার্ন করে। `greet("slow", 0.2)` ও `greet("fast", 0.1)`-কে
   `gather` দিয়ে চালান এবং ফলাফলের লিস্টটি প্রিন্ট করুন। *প্রত্যাশিত:* `done fast`, তারপর `done slow`, তারপর
   `['SLOW', 'FAST']`।
2. **একটি সময়সীমা।** `asyncio.sleep(1)`-কে `asyncio.wait_for(..., timeout=0.1)` দিয়ে মুড়ে দিন, `TimeoutError` ধরুন এবং
   `too slow` প্রিন্ট করুন। *প্রত্যাশিত:* `too slow` দেখা যাবে প্রায় 0.1 s পরে, 1 s পরে নয়।
3. **সীমিত concurrency।** 6টি কাজ শুরু করুন, যার প্রতিটি `async with sem:`-এর ভেতরে 0.1 s ঘুমায়, যেখানে
   `sem = asyncio.Semaphore(2)`। `time.perf_counter()` দিয়ে মোট সময় মাপুন এবং দশমিকের পর এক ঘর রেখে প্রিন্ট করুন।
   *প্রত্যাশিত:* `0.3` (দুটি করে তিন দফা), `0.1` নয়, `0.6`-ও নয়।

কোনো সময়ের হিসাব দেখে অবাক লাগলে প্রতিটি coroutine-এর শুরুতে ও শেষে একটি করে `print` বসান - ওই লাইনগুলোর ক্রম দেখলেই
পরিষ্কার বোঝা যায় event loop ঠিক কখন এক কাজ থেকে আরেক কাজে গেছে।

## ছোট অ্যাসাইনমেন্ট

`async def check(url_name, delay, ok)` লিখুন, যেটি একটি health check-এর অনুকরণ করে (ঘুমায়, তারপর রিটার্ন করে অথবা raise
করে)। এমন একটি monitor বানান যেটি `Semaphore(3)`, প্রতি check-এ 0.5 s timeout এবং `return_exceptions=True` ব্যবহার করে
10টি নকল সার্ভিস concurrently পরীক্ষা করে, তারপর মূল ক্রম অনুযায়ী `service status time` টেবিল এবং একটি সারাংশ লাইন
প্রিন্ট করে। সময় মাপুন, তারপর এটিকে sequential করে আবার লিখে তুলনা করুন। সবশেষে একটি check-এর ভেতরে
`time.sleep(0.2)` বসিয়ে দেখুন সেটি কীভাবে সবাইকে দেরি করিয়ে দেয়।

## সারসংক্ষেপ

* `async def` coroutine তৈরি করে; `await` একটি coroutine-কে থামিয়ে event loop-কে অন্যগুলো চালাতে দেয়;
  `asyncio.run(main())` সবকিছু শুরু করে।
* `gather` awaitable-গুলোকে concurrently চালায় এবং ফলাফল দেয় argument-এর ক্রমে; `TaskGroup` দেয় structured
  concurrency, সাথে স্বয়ংক্রিয় cancellation।
* সময়সীমার জন্য `asyncio.timeout`/`wait_for` এবং concurrency সীমিত রাখতে `Semaphore` ব্যবহার করুন।
* asyncio একটি thread-এ I/O-bound অপেক্ষার কাজে সাহায্য করে; loop কখনো ব্লক করবেন না, আর CPU-bound কাজের জন্য process
  ব্যবহার করুন।
* এরপর: আপনার কোডকে ইনস্টলযোগ্য একটি **package**-এ রূপ দেওয়া।
