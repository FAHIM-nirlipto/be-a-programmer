---
id: py-async
title: Async Python with asyncio
module: py-async
order: 1
difficulty: advanced
minutes: 45
language: python
prerequisites: [py-iterators-generators, py-context-managers, py-requests]
objectives:
  - Explain concurrency vs parallelism and when async I/O helps (and when it does not).
  - Write coroutines with async def and await, and start them with asyncio.run.
  - Run tasks concurrently with asyncio.gather, create_task and TaskGroup, and know the order of results.
  - Add timeouts, handle errors in concurrent tasks and avoid blocking the event loop.
challenges: [py-async-ch-gather-order, py-async-ch-gather-results]
quiz:
  - type: choice
    question: What does calling `fetch()` return if fetch is defined with `async def`?
    options:
      - "The function's return value"
      - "A coroutine object - nothing runs until it is awaited or scheduled as a task"
      - "A thread"
      - "None"
    answer: 1
    explanation: Coroutines are lazy, like generators. Forgetting await gives the warning "coroutine ... was never awaited".
  - type: output
    question: What does this print?
    code: |
      import asyncio

      async def job(name, delay):
          await asyncio.sleep(delay)
          return name

      async def main():
          results = await asyncio.gather(job("slow", 0.2), job("fast", 0.01))
          print(results)

      asyncio.run(main())
    answer: "['slow', 'fast']"
    explanation: gather returns results in the order the awaitables were passed, not the order they finished.
  - type: choice
    question: Three coroutines each await asyncio.sleep(1) and are run with gather. About how long does it take?
    options: ["3 seconds", "About 1 second", "0 seconds", "It depends on the number of CPU cores"]
    answer: 1
    explanation: While one coroutine waits, the event loop runs the others, so the waits overlap.
  - type: choice
    question: Which call inside a coroutine blocks the whole event loop?
    options: ["await asyncio.sleep(2)", "time.sleep(2)", "await asyncio.gather()", "asyncio.create_task(x())"]
    answer: 1
    explanation: time.sleep is synchronous - no other coroutine can run during it. Use await asyncio.sleep or asyncio.to_thread for blocking work.
  - type: choice
    question: For which workload does asyncio help the most?
    options:
      - "Resizing 10,000 images on the CPU"
      - "Calling 200 slow web APIs and waiting for their responses"
      - "Computing prime numbers"
      - "Sorting a big list"
    answer: 1
    explanation: async shines for I/O-bound waiting. CPU-bound work needs processes (multiprocessing, ProcessPoolExecutor) instead.
exercise:
  prompt: >
    `fetch_price` simulates a slow API. Make `main` fetch all three prices **concurrently** with `asyncio.gather`,
    then print each `symbol: price` in the original order and the total. Expected output is shown below.
  language: python
  starter: |
    import asyncio

    PRICES = {"AAPL": 190, "MSFT": 410, "GOOG": 170}


    async def fetch_price(symbol):
        await asyncio.sleep(0.05)
        return PRICES[symbol]


    async def main():
        symbols = ["MSFT", "AAPL", "GOOG"]
        prices = []  # TODO: gather the prices concurrently
        for symbol, price in zip(symbols, prices):
            print(f"{symbol}: {price}")
        print(f"total: {sum(prices)}")


    asyncio.run(main())
  expectedOutput: |
    MSFT: 410
    AAPL: 190
    GOOG: 170
    total: 770
  hint: prices = await asyncio.gather(*(fetch_price(s) for s in symbols))
  solution: |
    import asyncio

    PRICES = {"AAPL": 190, "MSFT": 410, "GOOG": 170}


    async def fetch_price(symbol):
        await asyncio.sleep(0.05)
        return PRICES[symbol]


    async def main():
        symbols = ["MSFT", "AAPL", "GOOG"]
        prices = await asyncio.gather(*(fetch_price(s) for s in symbols))
        for symbol, price in zip(symbols, prices):
            print(f"{symbol}: {price}")
        print(f"total: {sum(prices)}")


    asyncio.run(main())
---

## Why it matters

A script that downloads 100 web pages one after another spends almost all its time **waiting** - for DNS, for the
connection, for the server to answer. The CPU is idle. If each page takes 0.5 s, the script needs 50 s. If it could
wait for all of them at the same time, it would need little more than 0.5 s.

`asyncio` (in the standard library since 3.4, with `async`/`await` since 3.5) lets one thread juggle thousands of
waiting operations. It powers FastAPI, aiohttp, modern database drivers, chat servers, bots and scrapers. Django
supports async views too. You need to understand it to read modern Python code, and to avoid the classic trap of
writing async code that is secretly sequential.

## The simple explanation

* **Concurrency** = making progress on several tasks by switching between them while they wait. **Parallelism** =
  literally running at the same time on several CPU cores. asyncio gives concurrency in **one thread**.
* `async def` defines a **coroutine function**. Calling it creates a coroutine object; nothing runs yet.
* `await something` means: "pause me here until `something` is done, and let other coroutines run meanwhile".
  You can only `await` inside `async def`.
* The **event loop** is the scheduler that resumes coroutines when what they wait for is ready.
  `asyncio.run(main())` creates a loop, runs `main` to completion and closes the loop.
* `asyncio.gather(a(), b(), c())` runs several awaitables concurrently and returns their results **in the order you
  passed them**.
* `asyncio.create_task(coro)` schedules a coroutine to run "in the background" and gives you a Task to await later.
  `async with asyncio.TaskGroup() as tg:` (3.11+) is the structured, safer way to start several tasks.

## Real-world analogy

One chef, many dishes. A sequential chef puts rice on the stove and stares at it for 20 minutes, then starts the
curry. An async chef puts the rice on, and *while it cooks* chops vegetables, starts the curry, and checks the oven.
There is still only one chef (one thread) - she never does two things at the same instant - but she never stands
idle while something simmers. `await` is "I will come back when the timer rings". `time.sleep` inside async code is
the chef falling asleep at the stove: every dish stops.

## Visual explanation

```text
 sequential:   [--A waits--][--B waits--][--C waits--]          total = A + B + C

 asyncio:      [--A waits--]
                [--B waits-----]
                 [--C waits--]                                   total = max(A, B, C) + a little
               ^ the event loop switches at every await
```

## Code example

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

## Step-by-step walkthrough

1. `download` is a coroutine function. `await asyncio.sleep(seconds)` pauses it **without blocking**; the loop runs
   other coroutines meanwhile. With a real library (`aiohttp`, `httpx.AsyncClient`) this would be
   `await client.get(url)`.
2. `gather(...)` starts all three. The `start` lines appear first, then the `done` lines in order of their delays
   (blog, shop, news), yet `pages` is `['news.html', 'blog.html', 'shop.html']` - **argument order**. The elapsed
   time is the longest delay, not the sum.
3. By default the first exception in `gather` propagates to the caller. With `return_exceptions=True`, exceptions are
   returned as values in their positions so you can report partial success.
4. `TaskGroup` waits for all its tasks at the end of the `async with`. If one task fails, the others are
   **cancelled** and the errors are raised together as an `ExceptionGroup` (catch with `except*`). That prevents
   forgotten background tasks.
5. `asyncio.timeout(0.05)` cancels the inner work when time runs out and raises `TimeoutError`. Every network call
   needs a timeout, async or not.
6. A `Semaphore(2)` lets only two coroutines into the `async with sem:` block at once - essential when an API allows
   only N parallel requests.
7. Everything happens in **one thread**. A CPU-heavy loop or `time.sleep` inside a coroutine freezes all others;
   push such work out with `await asyncio.to_thread(func, *args)` or a process pool.

## Common mistakes

* **Forgetting `await`**: `result = fetch()` stores a coroutine object, and Python warns
  `RuntimeWarning: coroutine 'fetch' was never awaited`.
* **Awaiting in a loop** - `for u in urls: await fetch(u)` is sequential again. Collect coroutines and `gather` them.
* **Blocking calls** (`time.sleep`, `requests.get`, heavy computation) inside `async def`.
* **Calling `asyncio.run` inside a running loop** (for example inside Jupyter or another coroutine) -
  `RuntimeError`. In a coroutine, just `await`.
* **Fire-and-forget `create_task`** without keeping a reference or awaiting it: the task can be garbage-collected or
  its exception lost. Use `TaskGroup`.
* **Using async for CPU-bound work** and expecting a speed-up. asyncio is for waiting, not computing.

## Mini assignment

Write `async def check(url_name, delay, ok)` that simulates a health check (sleep, then return or raise). Build a
monitor that checks 10 fake services concurrently with a `Semaphore(3)`, a 0.5 s timeout per check and
`return_exceptions=True`, then prints a table `service status time` in the original order and a summary line. Time
it, then rewrite it sequentially and compare. Finally put a `time.sleep(0.2)` in one check and observe how it delays
everyone.

## Summary

* `async def` creates coroutines; `await` pauses one coroutine and lets the event loop run others;
  `asyncio.run(main())` starts everything.
* `gather` runs awaitables concurrently and returns results in argument order; `TaskGroup` gives structured
  concurrency with automatic cancellation.
* Use `asyncio.timeout`/`wait_for` for deadlines and `Semaphore` to limit concurrency.
* asyncio helps I/O-bound waiting in one thread; never block the loop, and use processes for CPU-bound work.
* Next: turning your code into an installable **package**.
