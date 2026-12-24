---
title: "Concurrency এর প্রাথমিক ধারণা"
objectives:
  - "race condition কী এবং count++ কেন thread-safe নয় তা ব্যাখ্যা করা।"
  - "synchronized, lock বা atomic class দিয়ে shared state রক্ষা করা।"
  - "ExecutorService, Future এবং CompletableFuture দিয়ে task চালানো।"
  - "ConcurrentHashMap ব্যবহার করা এবং deadlock হওয়ার শর্তগুলো চেনা।"
quiz:
  - question: দুটি thread প্রত্যেকে 1000 বার counter++ চালালেও ফলাফল 2000 এর কম হতে পারে কেন?
    options:
      - "কারণ ++ += 1 এর চেয়ে ধীর"
      - "কারণ counter++ হলো read-modify-write; দুটি thread একই পুরোনো মান পড়ে দুজনেই পুরোনো+1 লিখতে পারে"
      - "কারণ JVM counter কে 1000 এ সীমাবদ্ধ রাখে"
      - "কারণ thread গুলো static field ভাগ করতে পারে না"
    explanation: increment তিনটি ধাপের কাজ। দুটি thread এর ধাপগুলো মিশে গেলে একটি আপডেট আরেকটিকে মুছে দেয় - lost update।
  - question: এটি কী প্রিন্ট করে?
    explanation: incrementAndGet atomic, আর executor বন্ধ হওয়া মানে সব submit করা task শেষ হওয়া পর্যন্ত অপেক্ষা, তাই গণনা সবসময় ঠিক 1000।
  - question: কয়েকটি thread একসাথে শব্দ গুনতে কোন কালেকশন ব্যবহার করবে?
    options: ["HashMap", "TreeMap", "merge() সহ ConcurrentHashMap", "LinkedHashMap"]
    explanation: ConcurrentHashMap thread-safe, আর এর merge/compute মেথড প্রতি key তে atomic। সাধারণ HashMap আপডেট হারাতে বা নিজেই নষ্ট হতে পারে।
  - question: কোন পরিস্থিতিতে deadlock হতে পারে?
    options:
      - "দুটি thread একই immutable String পড়ে"
      - "Thread 1 lock A ধরে B এর অপেক্ষা করে, আর thread 2 lock B ধরে A এর অপেক্ষা করে"
      - "একটি thread লুপের ভেতরে Thread.sleep ডাকে"
      - "AtomicInteger ব্যবহার করা"
    explanation: deadlock এর জন্য এমন একটি চক্র লাগে যেখানে প্রতিটি thread একটি lock ধরে আরেকটির অপেক্ষা করে। সবসময় একই ক্রমে lock নিলে এটি আটকানো যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিটি ধাপ আগের ফলাফল রূপান্তর করে; join() চূড়ান্ত মানের জন্য অপেক্ষা করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথম কলটি 7 ঢুকিয়ে null ফেরত দেয়। দ্বিতীয়টি দেখে key দখল হয়ে আছে, কিছু না বদলে আগের 7 ফেরত দেয়। যাচাই আর insert একটি atomic ধাপে ঘটে।
  - question: "`pool.submit` এ দেওয়া একটি task exception ছোড়ে, অথচ প্রোগ্রাম কোনো error-ই দেখায় না। কেন?"
    options:
      - "thread pool এর ভেতরে exception হতে পারে না"
      - "exception টি ফেরত দেওয়া Future এ জমা থাকে এবং get() ডাকলেই কেবল প্রকাশ পায়"
      - "pool task টি সফল না হওয়া পর্যন্ত আবার চালায়"
      - "lambda এর ছোড়া exception JVM মুছে দেয়"
    explanation: submit ব্যর্থতাটি Future এ ধরে রাখে। get() তখন ExecutionException ছোড়ে, যার cause হলো মূল exception।
exercise:
  prompt: >
    চারটি thread একটি shared `Wallet` এ প্রত্যেকে 1 টাকা করে 2,000 বার জমা দেয়। মোট হওয়া উচিত `8000`, কিন্তু `deposit`
    মেথডটি thread-safe নয়, তাই আপডেট হারায়। `Wallet` কে thread-safe করুন (synchronized বা AtomicLong), যাতে প্রোগ্রাম
    নির্ভরযোগ্যভাবে `balance=8000` প্রিন্ট করে।
  hint: Wallet এর দুটি মেথডেই synchronized কীওয়ার্ড যোগ করুন, অথবা long ফিল্ডটি AtomicLong দিয়ে বদলে addAndGet ব্যবহার করুন।
---

## কেন এটা গুরুত্বপূর্ণ

আগের লেসনে এমন thread দেখেছেন যেগুলো কখনো একই ডেটা ছোঁয় না। বাস্তব সিস্টেম অত ভদ্র নয়: দুজন ইউজার বাসের শেষ সিটটি বুক
করে, দুটি payment callback একই অর্ডার আপডেট করে, একটি রিকোয়েস্ট cache রিফ্রেশ করছে এমন সময় একশোটি রিকোয়েস্ট সেটি পড়ছে।
thread গুলো সমন্বয় ছাড়া **mutable state** ভাগ করলে এমন বাগ হয় যা দশ হাজার বারে একবার দেখা দেয়, আপনার ল্যাপটপে কখনো নয়,
আর সবচেয়ে ব্যস্ত দিনে অবশ্যই। concurrency এর প্রাথমিক ধারণাই "আমার মেশিনে চলে" আর "চাপের মধ্যেও চলে" এর পার্থক্য গড়ে
দেয়, আর সিনিয়র ইন্টারভিউয়ের প্রিয় বিষয়।

## সহজ ব্যাখ্যা

**Race condition।** `count++` দেখতে এক ধাপ হলেও আসলে তিন: count *পড়া*, এক *যোগ* করা, আবার *লেখা*। কেউ লেখার আগেই দুটি
thread একই মান পড়ে ফেললে একটি increment হারিয়ে যায়।

**Critical section।** কোডের এমন অংশ যা একসাথে দুটি thread চালাতে পারবে না। এটি রক্ষা করেন:

* **`synchronized`** - একবারে কেবল একটি thread কোনো অবজেক্টের *monitor lock* ধরতে পারে। `synchronized` মেথড `this` কে lock
  করে; `synchronized (lock) { ... }` ব্লক বেছে নেওয়া অবজেক্টকে। এটি **visibility**-ও নিশ্চিত করে: ভেতরে করা পরিবর্তন একই
  lock নেওয়া পরবর্তী thread দেখতে পায়।
* **`ReentrantLock`** - একই ধারণা অবজেক্ট আকারে, `tryLock()` আর timeout সহ। unlock সবসময় `finally` তে করুন।
* **Atomic class** (`AtomicInteger`, `AtomicLong`, `LongAdder`) - একটি ভেরিয়েবলের lock-free আপডেট, যেমন
  `incrementAndGet()`।
* **`volatile`** - একটি ফিল্ডের (যেমন `running` flag) visibility নিশ্চিত করে, তবে `count++` কে atomic **করে না**।

**উঁচু স্তরের হাতিয়ার** - কাঁচা thread এর চেয়ে এগুলো পছন্দ করুন:

* **`ExecutorService`** - worker thread এর একটি pool। আপনি task `submit` করেন এবং **`Future`** ফেরত পান।
* **`CompletableFuture`** - asynchronous ধাপ chain করা: `supplyAsync(...).thenApply(...).thenCombine(...)`।
* **Concurrent collection** - `ConcurrentHashMap`, `CopyOnWriteArrayList`, `BlockingQueue`।

**Deadlock।** Thread 1 lock A ধরে B এর অপেক্ষায়; thread 2 B ধরে A এর অপেক্ষায়। দুজনেই চিরকাল অপেক্ষা করে। আটকাতে সবসময়
একই বৈশ্বিক ক্রমে lock নিন এবং যত কম সময় সম্ভব ধরে রাখুন।

সবচেয়ে নিরাপদ shared ডেটা হলো যা **কখনো বদলায় না**: immutable অবজেক্ট (record, `String`, `List.of`) thread গুলোর মধ্যে
অবাধে ভাগ করা যায়।

## বাস্তব জীবনের উপমা

টেবিলে রাখা একটি ভাগ করা ব্যাংক পাসবই হলো shared ভেরিয়েবল। দুজন কেরানি প্রত্যেকে পড়ল "ব্যালেন্স 500", মনে মনে 100 জমা যোগ
করল, আর দুজনেই লিখল "600"। একটি জমা উধাও - race condition। `synchronized` হলো একটি নিয়ম যে পাসবইটি একবারে কেবল একজন
কেরানি ধরতে পারবে। deadlock হলো দুই কেরানি দুটি পাসবইয়ের একটি করে ধরে আছে, অন্যটি না পাওয়া পর্যন্ত নিজেরটি নামাবে না।

## ছবিতে ব্যাখ্যা

```text
 lock ছাড়া lost update                 synchronized সহ
 Thread A        Thread B              Thread A              Thread B
 read  5                               lock; read 5
                 read  5               write 6; unlock
 write 6                                                     lock; read 6
                 write 6   <- হারাল!                          write 7; unlock
 final: 6 (আশা ছিল 7)                   final: 7

 Deadlock:  T1 ধরে আছে A --অপেক্ষা--> B
            T2 ধরে আছে B --অপেক্ষা--> A      (চক্র = কেউ নড়ে না)
```

## কোড উদাহরণ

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

## ধাপে ধাপে বিশ্লেষণ

1. pool এর চারটি thread 10,000 ছোট task চালায়। `ExecutorService` বন্ধ করা (try-with-resources, Java 19+) সবগুলো শেষ হওয়া
   পর্যন্ত অপেক্ষা করে।
2. `unsafeCount++` এ race হয়: চূড়ান্ত মান প্রায়ই 10,000 এর কম এবং রানভেদে বদলায় - আমরা শুধু প্রিন্ট করি যে এটি *সর্বোচ্চ*
   10,000।
3. `synchronized (LOCK)` একবারে একটি thread কে ঢুকতে দেয়, তাই `safeCount` ঠিক `10000`।
4. `AtomicInteger.incrementAndGet()` স্পষ্ট lock ছাড়াই একই নিখুঁত ফল দেয়, একটি atomic hardware instruction
   (compare-and-swap পরিবারের) ব্যবহার করে।
5. দুটি `Future<Integer>` task লিস্টের দুই অর্ধেকের যোগফল বের করে; `get()` প্রতিটির জন্য অপেক্ষা করে, আর মিলিত উত্তর
   `5050`।
6. `ConcurrentHashMap` এ `votes.merge(v, 1, Integer::sum)` প্রতিটি key এর জন্য atomic, তাই গণনা সবসময়
   `{java=3, python=2, sql=1}`। `TreeMap` এ কপি করলে প্রিন্টের ক্রম স্থির থাকে।
7. `thenCombine` দুটি স্বাধীন async ফলাফলের অপেক্ষা করে জোড়া দেয়; `thenApply` format করে; `join()` চূড়ান্ত মানের জন্য
   অপেক্ষা করে: `orders total 1500`।

## আরেকটি উদাহরণ

প্রথম উদাহরণে **একটি** ভেরিয়েবল রক্ষা করেছি। টাকা স্থানান্তরে **দুটি** account একসাথে বদলাতে হয়, তাই দুটি lock লাগে, আর দুটি
lock থেকেই deadlock আসে: একটি thread A থেকে B তে পাঠাচ্ছে, আরেকটি B থেকে A তে। সমাধান হলো সবসময় ছোট id ওয়ালা account কে আগে
lock করা।

```java
import java.util.concurrent.*;

public class Main {
    static class Account {
        final int id;
        long balance;
        Account(int id, long balance) { this.id = id; this.balance = balance; }
    }

    static void transfer(Account from, Account to, long amount) {
        Account first = from.id < to.id ? from : to;        // the same order for every thread
        Account second = first == from ? to : from;
        synchronized (first) {
            synchronized (second) {
                if (from.balance >= amount) {               // check and act under both locks
                    from.balance -= amount;
                    to.balance += amount;
                }
            }
        }
    }

    public static void main(String[] args) throws Exception {
        Account rina = new Account(1, 5_000);
        Account omar = new Account(2, 5_000);
        try (ExecutorService pool = Executors.newFixedThreadPool(8)) {
            for (int i = 0; i < 1_000; i++) {
                pool.submit(() -> transfer(rina, omar, 3));
                pool.submit(() -> transfer(omar, rina, 2));
            }
        }
        System.out.println("rina=" + rina.balance + " omar=" + omar.balance);
        System.out.println("total=" + (rina.balance + omar.balance));

        CompletableFuture<String> receipt = CompletableFuture.<String>supplyAsync(() -> {
            throw new IllegalStateException("printer offline");
        }).exceptionally(e -> "no receipt: " + e.getCause().getMessage());
        System.out.println(receipt.join());
    }
}
```

এখানে নতুন যা আছে:

* **Lock ordering।** দুই দিকের স্থানান্তরই আগে account 1 তারপর account 2 lock করে, তাই অপেক্ষমান thread এর চক্র তৈরি হতে পারে
  না। প্রোগ্রাম সবসময় শেষ হয়।
* **দুই lock এর নিচে একটিই সিদ্ধান্ত।** ব্যালেন্স যাচাই আর দুটি আপডেটের মাঝে আরেকটি স্থানান্তর ঢুকতে পারে না। একদিকে 3 টাকার
  1,000টি আর উল্টোদিকে 2 টাকার 1,000টি স্থানান্তরে পাওয়া যায় `rina=4000 omar=6000`।
* **টেস্ট করার মতো একটি invariant।** টাকা কখনো তৈরি বা হারায় না, তাই task যে ক্রমেই চলুক `total=10000` থাকতেই হবে।
* **async chain এ error।** `exceptionally` ব্যর্থতাকে একটি বিকল্প মান দিয়ে বদলে দেয়। exception টি মোড়ানো অবস্থায় আসে, তাই
  আমরা `getCause()` পড়ি, আর শেষ লাইনটি `no receipt: printer offline`।

## সাধারণ ভুলগুলো

* **ভিন্ন lock এ synchronize করা।** একই ডেটা পাহারা দেওয়া দুটি মেথডকে *একই* lock অবজেক্ট ব্যবহার করতে হবে।
* **`volatile` দিলে `++` নিরাপদ হয় ভাবা।** এটি কেবল visibility দেয়, atomicity নয়।
* **concurrent map এ check-then-act।** `if (!map.containsKey(k)) map.put(k, v);` দুটি কলের মাঝে এখনো race। `putIfAbsent`,
  `computeIfAbsent` বা `merge` ব্যবহার করুন।
* **executor বন্ধ করতে ভুলে যাওয়া।** non-daemon pool thread গুলো JVM কে চালু রাখে। try-with-resources অথবা `shutdown()` +
  `awaitTermination()` ব্যবহার করুন।
* **প্রতিটি `submit` এর পরপরই `future.get()` ডাকা।** এতে কোড আবার sequential হয়ে যায়। আগে সব submit করুন, তারপর ফলাফল
  সংগ্রহ করুন।
* **ধীর I/O চলার সময় lock ধরে রাখা।** বাকি সব thread অপেক্ষা করে। critical section ছোট রাখুন।
* **task এর exception গিলে ফেলা।** submit করা task এর ভেতরের exception `Future` এ জমা থাকে; কখনো `get()` না ডাকলে কখনোই
  দেখবেন না।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি কয়েকবার রান করুন; আউটপুট বদলানো চলবে না।

1. **counter ঠিক করুন।** 4 thread এর pool এ একটি `LongAdder` এর 5,000 increment submit করুন এবং pool বন্ধ হওয়ার পর `sum()`
   প্রিন্ট করুন। *প্রত্যাশিত:* `5000`।
2. **অক্ষর গুনুন।** `"bangladesh"` এর প্রতিটি অক্ষরের জন্য একটি task submit করুন যা
   `ConcurrentHashMap<Character, Integer>` এ `merge` ডাকে। map টি `TreeMap` হিসেবে প্রিন্ট করুন।
   *প্রত্যাশিত:* `{a=2, b=1, d=1, e=1, g=1, h=1, l=1, n=1, s=1}`।
3. **দুটি দাম মেলান।** `450` ও `60` ফেরত দেয় এমন দুটি `CompletableFuture.supplyAsync` কল `thenCombine` দিয়ে জুড়ুন, তারপর
   `thenApply` দিয়ে 10 শতাংশ যোগ করুন। *প্রত্যাশিত:* `561`।

concurrency বাগ বহু রান পর্যন্ত লুকিয়ে থাকতে পারে। "একবার সঠিক সংখ্যা প্রিন্ট করেছে" তে ভরসা করবেন না - প্রতিটি shared মান
কোন lock বা atomic মেথড রক্ষা করছে তা যুক্তি দিয়ে যাচাই করুন।

## ছোট অ্যাসাইনমেন্ট

50টি সিট আর 200 জন গ্রাহকের একটি সিনেমা হল অনুকরণ করুন; প্রতিটি গ্রাহক 8 thread এর fixed pool এ একটি task, যে একটি সিট বুক
করতে চায়। প্রথমে কোনো lock ছাড়া `book()` লিখে কয়টি সিট বিক্রি হলো প্রিন্ট করুন (কয়েকবার চালান - বেশি বিক্রি হয়ে যেতে পারে)।
তারপর তিনভাবে ঠিক করুন: একটি `synchronized` মেথড, লুপে `compareAndSet` সহ একটি `AtomicInteger`, এবং একটি
`Semaphore(50)`। সবশেষে উল্টো ক্রমে দুটি lock নিয়ে ইচ্ছাকৃত একটি deadlock তৈরি করুন, প্রোগ্রামটি আটকে যাওয়া দেখুন,
`jstack <pid>` (অথবা IDE এর "Get thread dump") দিয়ে thread dump নিন, আর lock এর ক্রম ঠিক করে সমাধান করুন।

## সারসংক্ষেপ

* shared mutable state + thread = race condition; `count++` atomic নয়।
* `synchronized`, `ReentrantLock` বা atomic class দিয়ে critical section রক্ষা করুন; `volatile` কেবল visibility এর জন্য।
* কাঁচা thread এর বদলে `ExecutorService`, `Future`, `CompletableFuture` আর concurrent collection পছন্দ করুন।
* একই ক্রমে lock নিয়ে আর critical section ছোট রেখে deadlock এড়ান; immutable ডেটায় lock লাগে না।
* পরের মডিউল: **JVM memory** - ওই thread গুলোর stack আর shared অবজেক্ট আসলে কোথায় থাকে।
