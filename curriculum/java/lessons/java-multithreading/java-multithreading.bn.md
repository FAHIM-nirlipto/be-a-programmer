---
title: "Multithreading"
objectives:
  - "thread কী এবং প্রোগ্রাম কেন একাধিক thread ব্যবহার করে তা ব্যাখ্যা করা।"
  - "Runnable ও lambda দিয়ে thread তৈরি করা এবং start() কেন run() থেকে আলাদা তা জানা।"
  - "join() দিয়ে thread এর জন্য অপেক্ষা করা এবং thread এর প্রধান state গুলো বর্ণনা করা।"
  - "ExecutorService এর মাধ্যমে Java 21 এর virtual thread ব্যবহার করা।"
quiz:
  - question: thread.start() আর thread.run() এর পার্থক্য কী?
    options:
      - "কোনো পার্থক্য নেই"
      - "start() একটি নতুন thread তৈরি করে যা run() ডাকে; সরাসরি run() ডাকলে সেটি বর্তমান thread এ চলে"
      - "run() scheduler এড়িয়ে যায় বলে দ্রুত"
      - "একই Thread এ start() বহুবার ডাকা যায়"
    explanation: কেবল start() JVM এর কাছে নতুন execution thread চায়। run() একটি সাধারণ মেথড কল।
  - question: এটি কী প্রিন্ট করে?
    explanation: join() t শেষ না হওয়া পর্যন্ত অপেক্ষা করে, আর একটি thread শেষ হলে তার লেখাগুলো যে thread join করেছে তার কাছে দৃশ্যমান হয়।
  - question: Thread.sleep(1000) এ অপেক্ষা করার সময় thread কোন state এ থাকে?
    options: ["NEW", "RUNNABLE", "TIMED_WAITING", "TERMINATED"]
    explanation: timeout সহ sleep thread কে সময় পার হওয়া পর্যন্ত TIMED_WAITING এ রাখে।
  - question: Java 21 এর virtual thread কখন সবচেয়ে কাজে লাগে?
    options:
      - "CPU-নির্ভর ভারী সংখ্যার হিসাবে"
      - "এমন অনেক task এ যেগুলো বেশিরভাগ সময় I/O এর জন্য অপেক্ষা করে, যেমন HTTP বা ডেটাবেস কল"
      - "একটি মাত্র লুপকে দ্রুত চালাতে"
      - "সব synchronization এড়াতে"
    explanation: virtual thread কে block করা সস্তা, তাই হাজার হাজার অপেক্ষমান task রাখা যায়। এগুলো CPU শক্তি বাড়ায় না।
  - question: এটি কী প্রিন্ট করে?
    explanation: যে thread অবজেক্ট এখনো চালু হয়নি সেটি NEW। join() ফেরার পর সেটি TERMINATED।
  - question: এটি কী প্রিন্ট করে?
    explanation: run() main thread এ সাধারণ একটি কল, start() একই task কে worker নামের নতুন thread এ চালায়, আর join() নিশ্চিত করে end এর আগে সেটি প্রিন্ট হয়ে গেছে।
  - question: একটি worker thread একটি RuntimeException ছুড়ল যা কেউ ধরল না। main thread শুধু তার উপর join() ডাকে - main এর কী হবে?
    options:
      - "join() main এ একই exception আবার ছোড়ে"
      - "পুরো JVM সাথে সাথে থেমে যায়"
      - "worker মারা যায়, তার stack trace প্রিন্ট হয়, আর main join() এর পরে চলতে থাকে"
      - "join() চিরকাল অপেক্ষা করে"
    explanation: যে thread exception ছোড়ে, সেটি সেই thread এই থাকে। join() কেবল thread শেষ হওয়ার অপেক্ষা করে, যেভাবেই শেষ হোক। ব্যর্থতার খবর পেতে ExecutorService আর Future.get() ব্যবহার করুন।
exercise:
  prompt: >
    দুটি worker thread একটি টেক্সটের অর্ধেক অর্ধেক অংশের শব্দ গুনে ফলাফল অ্যারের একটি slot এ রাখে। main thread মোট
    সংখ্যা প্রিন্ট করে, কিন্তু অপেক্ষা করে না বলে কখনো কখনো 0 প্রিন্ট হয়। main কে দুই worker এর জন্য অপেক্ষা করান, যাতে
    প্রোগ্রাম সবসময় `total=10` প্রিন্ট করে।
  hint: গণনা পড়ার আগে দুটি thread এই join() ডাকুন, তারপর counts[0] + counts[1] প্রিন্ট করুন।
---

## কেন এটা গুরুত্বপূর্ণ

একটি web server একই সময়ে শত শত ইউজারকে উত্তর দেয়। ডেস্কটপ অ্যাপ ফাইল ডাউনলোডের সময়ও তার window সাড়া দিতে থাকে। একটি
রিপোর্ট job একটির বদলে আটটি CPU core ব্যবহার করে। এ সবই **multithreading**: একটি প্রোগ্রামের ভেতরে একাধিক execution
প্রবাহ। জাভায় thread আছে version 1.0 থেকে, আর Java 21 যোগ করেছে **virtual thread**, যার ফলে হাজার হাজার thread চালানো
সস্তা হয়েছে। Spring Boot, Tomcat, JDBC connection pool, scheduled job - সবই thread এর উপর চলে, তাই আপনি নিজে কখনো
`new Thread(...)` না লিখলেও নিচে কী ঘটছে তা বোঝা জরুরি।

## সহজ ব্যাখ্যা

**process** হলো নিজস্ব মেমোরি সহ একটি চলমান প্রোগ্রাম। **thread** হলো সেই process এর *ভেতরের* একটি execution পথ। একটি
process এর সব thread একই heap (অবজেক্টগুলো) ভাগ করে, কিন্তু প্রতিটির নিজস্ব **stack** (local ভেরিয়েবল ও মেথড কল) থাকে।

প্রতিটি জাভা প্রোগ্রাম একটি thread দিয়ে শুরু হয়: `main`। একটি `Thread` কে task দিয়ে আপনি আরও তৈরি করেন:

* task টি একটি `Runnable` - `void run()` ওয়ালা একটি functional interface। lambda দিলেই চলে।
* `thread.start()` JVM কে নতুন একটি thread তৈরি করতে বলে, সেই thread তারপর `run()` ডাকে।
* `thread.join()` *বর্তমান* thread কে ওই thread শেষ হওয়া পর্যন্ত অপেক্ষা করায়।
* `Thread.sleep(ms)` বর্তমান thread কে থামিয়ে রাখে।

একটি thread কয়েকটি **state** পার হয়: `NEW` (তৈরি হয়েছে, চালু হয়নি) -> `RUNNABLE` (চলছে বা চলার জন্য প্রস্তুত) ->
সম্ভবত `BLOCKED` / `WAITING` / `TIMED_WAITING` -> `TERMINATED`।

কোন thread কখন চলবে তা ঠিক করে অপারেটিং সিস্টেমের scheduler। অর্থাৎ **দুটি thread কোন ক্রমে প্রিন্ট করবে তার কোনো
নিশ্চয়তা নেই** - একই প্রোগ্রাম দুইবার চালালে ভিন্ন মিশ্রণ দেখতে পারেন। কেবল `join()` এর মতো সমন্বয়ের হাতিয়ারই নিশ্চিত
ক্রম তৈরি করে।

**Platform thread** (চিরাচরিত) হলো OS thread এর মোড়ক - শক্তিশালী কিন্তু ভারী (প্রতিটির stack প্রায় 1 MB)। **Virtual
thread** (Java 21) হলো JVM পরিচালিত হালকা thread। কোনোটি I/O তে block হলে JVM সেটিকে পার্ক করে রাখে এবং নিচের OS thread টি
অন্যটির কাজে লাগায়। বাস্তবে আপনি এগুলো ব্যবহার করেন `Executors.newVirtualThreadPerTaskExecutor()` দিয়ে।

## বাস্তব জীবনের উপমা

একটি রেস্টুরেন্টের রান্নাঘর হলো process; রাঁধুনিরা হলো thread। তারা একই ফ্রিজ ও চুলা ভাগ করে (heap), কিন্তু প্রত্যেকের
নিজের নোটপ্যাডে লেখা থাকে সে কোন পদ বানাচ্ছে (stack)। প্রধান শেফ (`main`) অর্ডার বিলি করতে পারেন (`start`), তারপর পাস
জানালায় দাঁড়িয়ে কোনো নির্দিষ্ট রাঁধুনির ঘণ্টা বাজানোর অপেক্ষা করতে পারেন (`join`)। প্রধান শেফ স্পষ্ট করে অপেক্ষা না করলে
কে আগে শেষ করবে কেউ বলতে পারে না। virtual thread হলো অর্ডার নেওয়া ওয়েটারের মতো: ক্রেতা ভাবছেন, সেই ফাঁকে ওয়েটার অলস
দাঁড়িয়ে না থেকে অন্য টেবিল সামলাতে চলে যায়।

## ছবিতে ব্যাখ্যা

```text
 time --->
 main     |--start(A)--start(B)--join(A)........join(B)....--print total-->
 thread A           |==== work ====|            (TERMINATED)
 thread B                  |========= work ==========|

 Thread states:  NEW --start()--> RUNNABLE --sleep/wait--> TIMED_WAITING/WAITING
                                     |   \--lock busy--> BLOCKED
                                     +--run() শেষ--> TERMINATED
```

## কোড উদাহরণ

নিচের প্রোগ্রামটি deterministic: প্রতিটি thread নিজের slot এ লেখে, আর `main` কেবল `join()` এর পরে ফলাফল পড়ে।

```java
import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        // 1. Platform threads with a lambda Runnable
        int[] squares = new int[4];
        List<Thread> workers = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            final int n = i;
            Thread t = new Thread(() -> squares[n] = (n + 1) * (n + 1), "worker-" + i);
            workers.add(t);
        }
        System.out.println("Before start: " + workers.get(0).getState());
        for (Thread t : workers) t.start();
        for (Thread t : workers) t.join();          // wait for every worker
        System.out.println("Squares: " + Arrays.toString(squares));
        System.out.println("After join: " + workers.get(0).getState());

        // 2. run() vs start()
        Thread direct = new Thread(() -> System.out.println("run() executes on: " + Thread.currentThread().getName()));
        direct.run();                               // NOT a new thread - prints "main"

        // 3. Virtual threads (Java 21) through an ExecutorService
        try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            List<Future<String>> results = new ArrayList<>();
            for (String city : List.of("Dhaka", "Sylhet", "Khulna")) {
                results.add(pool.submit(() -> {
                    Thread.sleep(50);               // pretend to call a slow weather API
                    return city + ":" + city.length();
                }));
            }
            for (Future<String> f : results) {
                System.out.println(f.get());        // get() waits for that task
            }
        }                                           // close() waits for all tasks
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. লুপের প্রতি রাউন্ডে `i` কপি হয় `n` এ - lambda কেবল effectively final ভেরিয়েবল capture করতে পারে।
2. `new Thread(runnable, "worker-0")` `NEW` state এর একটি thread অবজেক্ট বানায়; এখনো কিছুই চলছে না।
3. `start()` চারটি thread চালু করে। কোন ক্রমে চলবে তা অনিশ্চিত, তবে প্রত্যেকে কেবল নিজের অ্যারে slot এ লেখে, তাই কোনো
   সংঘাত নেই।
4. প্রতিটি thread এ `join()` নিশ্চিত করে যে `main` `[1, 4, 9, 16]` প্রিন্ট করার আগে সব লেখা শেষ *এবং দৃশ্যমান*। এরপর
   thread গুলো `TERMINATED`।
5. `direct.run()` একটি সাধারণ মেথড কল, তাই বার্তায় দেখায় এটি `main` এ চলেছে। এটাই সেই চিরচেনা start-বনাম-run ফাঁদ।
6. `Executors.newVirtualThreadPerTaskExecutor()` প্রতিটি submit করা task এর জন্য একটি করে virtual thread বানায়। `submit`
   একটি `Future` ফেরত দেয়; ফলাফল প্রস্তুত না হওয়া পর্যন্ত `get()` block করে। আমরা future গুলো লিস্টের ক্রমে পড়ি বলে
   task গুলো একসাথে চললেও আউটপুটের ক্রম স্থির।
7. Java 19 থেকে `ExecutorService` `AutoCloseable`, তাই try-with-resources এটিকে বন্ধ করে এবং চলমান task শেষ হওয়ার অপেক্ষা
   করে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে ছোট task চালু করে তাদের জন্য অপেক্ষা করেছি। বাস্তবের background thread প্রায়ই চলতে থাকে **যতক্ষণ না কেউ
থামতে বলে** (queue consumer, health checker), আর বাস্তবের task কখনো কখনো **ব্যর্থ** হয়। এই উদাহরণে দুটোই আছে: `interrupt()`
দিয়ে ভদ্রভাবে একটি worker থামানো, আর একটি thread ভেঙে পড়েছে তা জানা।

```java
public class Main {
    public static void main(String[] args) throws InterruptedException {
        // 1) A worker that runs until it is asked to stop
        int[] beats = new int[1];
        Thread heartbeat = new Thread(() -> {
            while (!Thread.currentThread().isInterrupted()) {
                beats[0]++;
                try {
                    Thread.sleep(10);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();    // sleep cleared the flag: set it again
                }
            }
            System.out.println("heartbeat: cleaning up");
        });
        heartbeat.start();
        Thread.sleep(200);
        heartbeat.interrupt();                             // a polite request, not a forced kill
        heartbeat.join();
        System.out.println("beats > 1? " + (beats[0] > 1) + ", state " + heartbeat.getState());

        // 2) A worker that fails: the exception does not travel to main
        String[] failure = new String[1];
        Thread importer = new Thread(() -> Integer.parseInt("12a"), "importer");
        importer.setUncaughtExceptionHandler((t, e) ->
                failure[0] = t.getName() + " failed with " + e.getClass().getSimpleName());
        importer.start();
        importer.join();
        System.out.println(failure[0]);
        System.out.println("main is still running");
    }
}
```

এখানে নতুন যা আছে:

* `interrupt()` কিছুই মেরে ফেলে না। এটি একটি flag বসায়, আর ঘুমন্ত thread কে `InterruptedException` দিয়ে জাগায়। কীভাবে শেষ
  করবে তা worker ঠিক করে, তাই আগে ফাইল বন্ধ করে নিতে পারে।
* `InterruptedException` ধরলে flag টি **মুছে যায়**। আবার বসালে তবেই `while` এর শর্ত সেটি দেখে লুপ শেষ করতে পারে।
* uncaught exception কেবল নিজের thread টিই শেষ করে। `importer.start()` এর চারপাশের `try`/`catch` কিছুই ধরত না; ব্যর্থতা
  নথিবদ্ধ করার জায়গা হলো `UncaughtExceptionHandler`।
* আউটপুট হলো `heartbeat: cleaning up`, `beats > 1? true, state TERMINATED`,
  `importer failed with NumberFormatException` আর `main is still running`। beat এর সঠিক সংখ্যা রানভেদে বদলায়, তাই আমরা
  শুধু 1 এর বেশি কি না প্রিন্ট করি।

## সাধারণ ভুলগুলো

* **`start()` এর বদলে `run()` ডাকা।** কোড চলে, কিন্তু কিছুই সমান্তরালে চলে না।
* **`join()` বা `Future.get()` ছাড়া ফলাফল পড়া।** পুরোনো মান পেতে পারেন (প্রায়ই `0` বা `null`)।
* **আউটপুটের ক্রম ধরে নেওয়া।** "A" আর "B" প্রিন্ট করা দুটি thread যেকোনো ক্রমে প্রিন্ট করতে পারে। এর উপর নির্ভর করে কখনো
  টেস্ট লিখবেন না।
* **হাজার হাজার platform thread তৈরি।** প্রতিটির মেমোরি ও OS resource খরচ আছে। thread pool ব্যবহার করুন, বা I/O-ভারী কাজে
  virtual thread।
* **`InterruptedException` উপেক্ষা করা।** ধরলে `Thread.currentThread().interrupt()` দিয়ে flag ফিরিয়ে দিন, যাতে caller
  জানতে পারে thread কে থামতে বলা হয়েছিল।
* **সমন্বয় ছাড়া mutable ডেটা ভাগাভাগি।** একই ভেরিয়েবলে দুটি thread `count++` করলে কিছু আপডেট হারিয়ে যায়। সেটাই পরের
  লেসনের বিষয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি কয়েকবার রান করুন - সঠিক প্রোগ্রাম প্রতিবার একই ফলাফল দেয়।

1. **দুই worker, দুই slot।** একটি thread 1 থেকে 50 এর যোগফল `sums[0]` এ রাখবে, আরেকটি 51 থেকে 100 এর যোগফল `sums[1]` এ।
   দুটিকে join করে মোট প্রিন্ট করুন। *প্রত্যাশিত:* `5050`।
2. **thread এর নাম দিন।** `dhaka`, `sylhet` আর `khulna` নামে তিনটি thread চালু করুন, প্রত্যেকে নিজের নামের দৈর্ঘ্য নিজের
   অ্যারে slot এ লিখবে। join করার পর অ্যারেটি প্রিন্ট করুন। *প্রত্যাশিত:* `[5, 6, 6]`।
3. **একগাদা virtual thread।** `Executors.newVirtualThreadPerTaskExecutor()` দিয়ে 100টি task submit করুন যার প্রতিটি
   100 ms ঘুমিয়ে `1` ফেরত দেয়, তারপর future গুলো যোগ করুন। *প্রত্যাশিত:* `100`, আর এক সেকেন্ডের অনেক কম সময়ে প্রিন্ট হবে
   (10 সেকেন্ডে নয়)।

রানভেদে ফলাফল বদলালে খুঁজুন কোথাও `join()` বাদ পড়েছে কি না, বা দুটি thread একই ভেরিয়েবলে লিখছে কি না।

## ছোট অ্যাসাইনমেন্ট

এমন একটি প্রোগ্রাম লিখুন যা প্রতিটি ফাইলের জন্য ভিন্ন সংখ্যক মিলিসেকেন্ড ঘুমিয়ে পাঁচটি ফাইল "ডাউনলোড" করে
(`Thread.sleep` দিয়ে অনুকরণ করুন)। প্রথমে একটার পর একটা করুন এবং `System.nanoTime()` দিয়ে মোট সময় মাপুন। তারপর প্রতিটি
ডাউনলোড আলাদা platform thread এ চালিয়ে সবগুলো `join()` করুন, এবং সবশেষে
`Executors.newVirtualThreadPerTaskExecutor()` ব্যবহার করুন। প্রতিটি পদ্ধতির ব্যয়িত সময় প্রিন্ট করুন এবং একটি comment এ
ব্যাখ্যা করুন CPU প্রায় কিছুই না করা সত্ত্বেও সমান্তরাল ভার্সনগুলো কেন দ্রুত।

## সারসংক্ষেপ

* thread হলো execution এর একটি পথ; thread গুলো heap ভাগ করে, তবে প্রত্যেকের নিজস্ব stack আছে।
* `start()` thread তৈরি করে, `run()` করে না; `join()` thread এর জন্য অপেক্ষা করে এবং তার ফলাফল দৃশ্যমান করে।
* scheduling এর ক্রম নিশ্চিত নয় - স্পষ্টভাবে সমন্বয় করুন।
* Java 21 এর virtual thread block করা I/O task কে সস্তা করে; `ExecutorService` দিয়ে ব্যবহার করুন।
* এরপর: **concurrency এর প্রাথমিক ধারণা** - thread গুলো ডেটা ভাগ করলে কী ভুল হয়, আর কীভাবে ঠিক করবেন।
