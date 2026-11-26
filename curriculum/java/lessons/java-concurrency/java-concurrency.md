---
id: java-concurrency
title: Concurrency Fundamentals
module: java-concurrency
order: 1
difficulty: advanced
minutes: 50
language: java
prerequisites: [java-multithreading]
objectives:
  - Explain race conditions and why count++ is not thread-safe.
  - Protect shared state with synchronized, locks or atomic classes.
  - Run tasks with ExecutorService, Future and CompletableFuture.
  - Use ConcurrentHashMap and recognise the conditions for deadlock.
challenges: [java-concurrency-ch-parallel-sum]
quiz:
  - type: choice
    question: Why can two threads each running counter++ 1000 times end with less than 2000?
    options:
      - "Because ++ is slower than += 1"
      - "Because counter++ is read-modify-write; two threads can read the same old value and both write old+1"
      - "Because the JVM limits counters to 1000"
      - "Because threads cannot share static fields"
    answer: 1
    explanation: The increment is three steps. When steps of two threads interleave, one update overwrites the other - a lost update.
  - type: output
    question: What does this print?
    code: |
      AtomicInteger hits = new AtomicInteger();
      try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
          for (int i = 0; i < 1000; i++) pool.submit(hits::incrementAndGet);
      }
      System.out.println(hits.get());
    answer: "1000"
    explanation: incrementAndGet is atomic, and closing the executor waits for every submitted task, so the count is always exactly 1000.
  - type: choice
    question: Which collection should several threads use to count words concurrently?
    options: ["HashMap", "TreeMap", "ConcurrentHashMap with merge()", "LinkedHashMap"]
    answer: 2
    explanation: ConcurrentHashMap is thread-safe and its merge/compute methods are atomic per key. A plain HashMap can lose updates or corrupt itself.
  - type: choice
    question: Which situation can cause a deadlock?
    options:
      - "Two threads read the same immutable String"
      - "Thread 1 holds lock A and waits for B while thread 2 holds lock B and waits for A"
      - "A thread calls Thread.sleep inside a loop"
      - "Using AtomicInteger"
    answer: 1
    explanation: Deadlock needs a cycle of threads each holding one lock and waiting for another. Always acquiring locks in the same order prevents it.
  - type: output
    question: What does this print?
    code: |
      String r = CompletableFuture.supplyAsync(() -> 20)
          .thenApply(x -> x + 1)
          .thenApply(x -> "answer=" + x * 2)
          .join();
      System.out.println(r);
    answer: "answer=42"
    explanation: Each stage transforms the previous result; join() waits for the final value.
exercise:
  prompt: >
    Four threads each deposit 1 taka 2,000 times into a shared `Wallet`. The total should be `8000`, but the
    `deposit` method is not thread-safe, so updates are lost. Make `Wallet` thread-safe (synchronized or
    AtomicLong) so the program reliably prints `balance=8000`.
  language: java
  starter: |
    import java.util.*;

    class Wallet {
        private long balance;
        void deposit(long amount) {
            long current = balance;
            Thread.yield();                 // makes the race easy to see
            balance = current + amount;
        }
        long balance() { return balance; }
    }

    public class Main {
        public static void main(String[] args) throws InterruptedException {
            Wallet wallet = new Wallet();
            List<Thread> threads = new ArrayList<>();
            for (int t = 0; t < 4; t++) {
                Thread th = new Thread(() -> {
                    for (int i = 0; i < 2_000; i++) wallet.deposit(1);
                });
                threads.add(th);
                th.start();
            }
            for (Thread th : threads) th.join();
            System.out.println("balance=" + wallet.balance());
        }
    }
  expectedOutput: "balance=8000"
  hint: Add the synchronized keyword to both methods of Wallet, or replace the long field with an AtomicLong and use addAndGet.
  solution: |
    import java.util.*;

    class Wallet {
        private long balance;
        synchronized void deposit(long amount) {
            long current = balance;
            balance = current + amount;
        }
        synchronized long balance() { return balance; }
    }

    public class Main {
        public static void main(String[] args) throws InterruptedException {
            Wallet wallet = new Wallet();
            List<Thread> threads = new ArrayList<>();
            for (int t = 0; t < 4; t++) {
                Thread th = new Thread(() -> {
                    for (int i = 0; i < 2_000; i++) wallet.deposit(1);
                });
                threads.add(th);
                th.start();
            }
            for (Thread th : threads) th.join();
            System.out.println("balance=" + wallet.balance());
        }
    }
---

## Why it matters

The previous lesson showed threads that never touched the same data. Real systems are not that polite: two users
book the last seat on a bus, two payment callbacks update the same order, a cache is read by a hundred requests
while one request refreshes it. When threads share **mutable state** without coordination you get bugs that
appear once in ten thousand runs, never on your laptop, and always on the busiest day. Concurrency fundamentals are
what separate "it works on my machine" from "it works under load", and they are a favourite topic in senior
interviews.

## The simple explanation

**Race condition.** `count++` looks like one step but is three: *read* count, *add* one, *write* it back. If two
threads read the same value before either writes, one increment is lost.

**Critical section.** A piece of code that must not be run by two threads at once. You protect it with:

* **`synchronized`** - only one thread at a time may hold an object's *monitor lock*. A `synchronized` method
  locks `this`; a `synchronized (lock) { ... }` block locks a chosen object. It also guarantees **visibility**:
  changes made inside are seen by the next thread that takes the same lock.
* **`ReentrantLock`** - the same idea as an object, with `tryLock()` and timeouts. Always unlock in `finally`.
* **Atomic classes** (`AtomicInteger`, `AtomicLong`, `LongAdder`) - lock-free, single-variable updates such as
  `incrementAndGet()`.
* **`volatile`** - guarantees visibility of a single field (for example a `running` flag) but does **not** make
  `count++` atomic.

**Higher-level tools** - prefer these to raw threads:

* **`ExecutorService`** - a pool of worker threads. You `submit` tasks and get **`Future`**s back.
* **`CompletableFuture`** - chain asynchronous steps: `supplyAsync(...).thenApply(...).thenCombine(...)`.
* **Concurrent collections** - `ConcurrentHashMap`, `CopyOnWriteArrayList`, `BlockingQueue`.

**Deadlock.** Thread 1 holds lock A and waits for B; thread 2 holds B and waits for A. Both wait forever. Prevent
it by always acquiring locks in the same global order and holding them for as short a time as possible.

The safest shared data is data that **never changes**: immutable objects (records, `String`, `List.of`) can be
shared freely between threads.

## Real-world analogy

A shared bank-account passbook on a table is the shared variable. Two clerks each read "balance 500", each add a
100 deposit in their head, and each write "600". One deposit vanished - a race condition. `synchronized` is a rule
that the passbook can only be held by one clerk at a time. Deadlock is two clerks each holding one of two
passbooks and refusing to put theirs down until they get the other one.

## Visual explanation

```text
 Lost update without a lock            With synchronized
 Thread A        Thread B              Thread A              Thread B
 read  5                               lock; read 5
                 read  5               write 6; unlock
 write 6                                                     lock; read 6
                 write 6   <- lost!                          write 7; unlock
 final: 6 (expected 7)                 final: 7

 Deadlock:  T1 holds A --waits for--> B
            T2 holds B --waits for--> A      (cycle = nobody moves)
```

## Code example

```java
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    private static int unsafeCount = 0;
    private static int safeCount = 0;
    private static final Object LOCK = new Object();

    public static void main(String[] args) throws Exception {
        AtomicInteger atomicCount = new AtomicInteger();

        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
            for (int i = 0; i < 10_000; i++) {
                pool.submit(() -> {
                    unsafeCount++;                          // race condition
                    synchronized (LOCK) { safeCount++; }    // critical section
                    atomicCount.incrementAndGet();          // lock-free atomic
                });
            }
        }                                                   // waits for all tasks
        System.out.println("synchronized: " + safeCount);
        System.out.println("atomic:       " + atomicCount.get());
        System.out.println("unsafe is <= 10000? " + (unsafeCount <= 10_000));

        // Futures: split the work, combine the results
        List<Integer> numbers = new ArrayList<>();
        for (int i = 1; i <= 100; i++) numbers.add(i);
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            Future<Integer> left = pool.submit(() -> numbers.subList(0, 50).stream().mapToInt(n -> n).sum());
            Future<Integer> right = pool.submit(() -> numbers.subList(50, 100).stream().mapToInt(n -> n).sum());
            System.out.println("sum = " + (left.get() + right.get()));
        }

        // ConcurrentHashMap: atomic per-key updates
        ConcurrentHashMap<String, Integer> votes = new ConcurrentHashMap<>();
        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
            for (String v : List.of("java", "python", "java", "java", "sql", "python")) {
                pool.submit(() -> votes.merge(v, 1, Integer::sum));
            }
        }
        System.out.println(new TreeMap<>(votes));

        // CompletableFuture pipeline
        String report = CompletableFuture.supplyAsync(() -> 1200)
                .thenCombine(CompletableFuture.supplyAsync(() -> 300), Integer::sum)
                .thenApply(total -> "orders total " + total)
                .join();
        System.out.println(report);
    }
}
```

## Step-by-step walkthrough

1. Four pool threads execute 10,000 small tasks. Closing the `ExecutorService` (try-with-resources, Java 19+)
   waits until all of them finish.
2. `unsafeCount++` races: the final value is often below 10,000 and changes from run to run - we only print that
   it is *at most* 10,000.
3. `synchronized (LOCK)` lets one thread at a time through, so `safeCount` is exactly `10000`.
4. `AtomicInteger.incrementAndGet()` reaches the same exact result without an explicit lock, using a hardware
   compare-and-swap instruction.
5. Two `Future<Integer>` tasks sum the halves of a list; `get()` waits for each, and the combined answer is
   `5050`.
6. `votes.merge(v, 1, Integer::sum)` is atomic for each key in a `ConcurrentHashMap`, so the counts are always
   `{java=3, python=2, sql=1}`. Copying into a `TreeMap` gives a stable print order.
7. `thenCombine` waits for two independent async results and merges them; `thenApply` formats; `join()` waits for
   the final value: `orders total 1500`.

## Common mistakes

* **Synchronizing on different locks.** Two methods that guard the same data must use the *same* lock object.
* **Thinking `volatile` makes `++` safe.** It only guarantees visibility, not atomicity.
* **Check-then-act on a concurrent map.** `if (!map.containsKey(k)) map.put(k, v);` is still a race between the
  two calls. Use `putIfAbsent`, `computeIfAbsent` or `merge`.
* **Forgetting to shut down executors.** Non-daemon pool threads keep the JVM alive. Use try-with-resources or
  `shutdown()` + `awaitTermination()`.
* **Calling `future.get()` immediately after each `submit`.** That makes the code sequential again. Submit
  everything first, then collect.
* **Holding a lock while doing slow I/O.** Every other thread waits. Keep critical sections tiny.
* **Swallowing exceptions in tasks.** An exception inside a submitted task is stored in the `Future`; if you never
  call `get()`, you never see it.

## Mini assignment

Simulate a cinema with 50 seats and 200 customers, each customer a task in a fixed pool of 8 threads trying to
book one seat. First write `book()` without any locking and print how many seats were sold (run it several times -
you may oversell). Then fix it three ways: a `synchronized` method, an `AtomicInteger` with `compareAndSet` in a
loop, and a `Semaphore(50)`. Finally create a deliberate deadlock with two locks acquired in opposite orders,
observe the program hang, take a thread dump with `jstack <pid>` (or the IDE's "Get thread dump"), and fix it by
ordering the locks.

## Summary

* Shared mutable state + threads = race conditions; `count++` is not atomic.
* Protect critical sections with `synchronized`, `ReentrantLock` or atomic classes; `volatile` is only for
  visibility.
* Prefer `ExecutorService`, `Future`, `CompletableFuture` and concurrent collections over raw threads.
* Avoid deadlocks with a consistent lock order and short critical sections; immutable data needs no locks.
* Next module: **JVM memory** - where those threads' stacks and shared objects actually live.
