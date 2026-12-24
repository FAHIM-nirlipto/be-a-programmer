---
title: "Garbage Collection"
objectives:
  - "GC root থেকে reachability এবং কখন একটি অবজেক্ট garbage হয় তা ব্যাখ্যা করা।"
  - "generational ধারণা - young ও old generation - এবং বেশিরভাগ অবজেক্ট কেন অল্প বয়সেই মরে তা বর্ণনা করা।"
  - "Java 21 এর প্রধান collector গুলোর (G1, ZGC, Parallel, Serial) নাম বলা এবং কখন কোনটি বেছে নেবেন তা জানা।"
  - "সাধারণ memory leak চেনা এবং একটি প্রাথমিক GC log পড়া।"
quiz:
  - question: একটি অবজেক্ট কখন garbage collection এর যোগ্য হয়?
    options:
      - "যে মেথড সেটি বানিয়েছে সেটি return করার সাথে সাথে"
      - "যখন কোনো GC root (stack ভেরিয়েবল, static field, ...) থেকে reference এর কোনো শিকল সেটিতে পৌঁছায় না"
      - "আপনি System.gc() ডাকলে"
      - "60 সেকেন্ড পরে"
    explanation: GC root থেকে trace করে। যেখানে পৌঁছানো যায় না তা-ই garbage, এমনকি চক্রাকারে একে অন্যকে reference করা অবজেক্টও।
  - question: সাধারণ একটি সার্ভার মেশিনে Java 21 এর ডিফল্ট garbage collector কোনটি?
    options: ["Serial", "Parallel", "G1", "CMS"]
    explanation: Java 9 থেকে G1 ডিফল্ট। CMS সরানো হয়েছে Java 14 এ।
  - question: দীর্ঘক্ষণ চলা সার্ভারে কোন কোডটি চিরচেনা memory leak?
    options:
      - "request handler এর ভেতরের একটি local ArrayList"
      - "cache হিসেবে ব্যবহৃত একটি static Map যাতে শুধু put() হয়"
      - "লুপে তৈরি একটি String"
      - "মেথড থেকে ফেরত দেওয়া একটি record"
    explanation: static field একটি GC root। entry মোছা বা cache সীমিত না করলে map এ থাকা সবকিছু চিরকাল reachable থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: a তে null বসালে একটি reference সরে যায়। b এখনো অবজেক্টটির দিকে তাক করে আছে, তাই সেটি reachable।
  - question: অনেক বড় heap এ-ও কোন collector প্রায় এক মিলিসেকেন্ডের নিচে pause রাখার লক্ষ্য রাখে?
    options: ["Serial", "Parallel", "ZGC", "Epsilon"]
    explanation: ZGC (Java 23 থেকে ডিফল্টভাবে generational, Java 21 এ -XX:+ZGenerational দিয়ে চালু করতে হয়) প্রায় সব কাজ concurrently করে, তাই pause খুব ছোট থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: name এর মাধ্যমে String টি এখনো strongly reachable, এবং পরে সেটি ব্যবহারও হচ্ছে, তাই কোনো collection weak reference টি মুছতে পারে না।
  - question: "একটি GC log এ পরপর অনেকগুলো collection এ `Pause Full ... 250M->248M(256M)` ধরনের লাইন দেখা যাচ্ছে। এটি কী জানায়?"
    options:
      - "collector ঘনঘন চলছে বলে নিখুঁতভাবে কাজ করছে"
      - "heap এর প্রায় সবকিছু এখনো reachable, তাই প্রোগ্রামের মেমোরি ফুরিয়ে আসছে: leak বা অতি ছোট heap খুঁজুন"
      - "young generation খালি"
      - "ডিস্ক ভরে গেছে"
    explanation: সুস্থ collection heap এর ভালো একটি অংশ মুক্ত করে। বারবার full collection প্রায় কিছুই মুক্ত না করলে বুঝতে হবে জীবিত ডেটা সর্বোচ্চ heap এর প্রায় সমান।
exercise:
  prompt: >
    একটি `SessionCache` প্রতিটি session চিরকাল রেখে দেয়, যা একটি memory leak। এটিকে এমন একটি সীমিত cache বানান যা
    সর্বোচ্চ 3টি entry রাখে এবং সবচেয়ে কম সম্প্রতি ব্যবহৃতটি (least recently used) বের করে দেয় - access order সহ
    `LinkedHashMap` আর `removeEldestEntry` ব্যবহার করুন। `main` এর কলগুলোর পর cache এ ঠিক `[s5, s4, s6]` থাকতে হবে (সবচেয়ে
    কম সম্প্রতি ব্যবহৃতটি আগে)।
  hint: new LinkedHashMap<>(16, 0.75f, true) access order রাখে। removeEldestEntry override করে size() > 3 ফেরত দিন।
---

## কেন এটা গুরুত্বপূর্ণ

C তে প্রতিটি মেমোরি ব্লক আপনাকে নিজে মুক্ত করতে হয়, আর ভুলে গেলে (বা দুইবার মুক্ত করলে) প্রোগ্রাম ক্র্যাশ করে। জাভার
**garbage collector** (GC) সেই পরিষ্কারের কাজ নিজে থেকে করে, ফলে এক গোটা শ্রেণির বাগ দূর হয়। কিন্তু "স্বয়ংক্রিয়" মানে
"বিনামূল্যে" নয়: GC CPU খরচ করে, আপনার অ্যাপ্লিকেশন থামিয়ে দিতে পারে, আর যে অবজেক্ট আপনার কোড ভুল করে এখনো ধরে আছে সেটি
মুক্ত করতে পারে না। "কয়েক মিনিট পরপর latency হঠাৎ বেড়ে যায়" বা "pod kill না হওয়া পর্যন্ত মেমোরি বাড়ে" - এ ধরনের
production incident হলো GC ও leak এর সমস্যা। GC কী সংগ্রহ করবে তা কীভাবে ঠিক করে জানলে আপনি মেমোরি-বান্ধব কোড লিখতে পারবেন,
আর বান্ধব না হলে সূত্রগুলো পড়তে পারবেন।

## সহজ ব্যাখ্যা

**Reachability।** GC শুরু করে **GC root** থেকে - thread stack এর local ভেরিয়েবল, static field, চলমান thread, JNI
reference - এবং প্রতিটি reference অনুসরণ করে। যে অবজেক্টে পৌঁছানো যায় সেগুলো *live*। বাকি সব **garbage**, এমনকি চক্রাকারে
একে অন্যকে তাক করা একদল অবজেক্টও।

**Generation।** বেশিরভাগ অবজেক্ট অল্প বয়সেই মরে: একটি log লাইনের জন্য বানানো `String`, একটি রিকোয়েস্টের জন্য একটি DTO।
তাই heap ভাগ করা হয়:

* **Young generation** (Eden + survivor space) - নতুন অবজেক্ট এখানে তৈরি হয়। এর বেশিরভাগই আগে থেকে garbage বলে এটি ঘনঘন
  ও দ্রুত সংগ্রহ হয় (*minor GC*)।
* **Old generation** - কয়েকটি young collection পার করা অবজেক্ট এখানে *promote* হয়। এটি কম ঘনঘন সংগ্রহ হয় (*major/mixed
  GC*)।

**Java 21 এর collector:**

| Collector | Flag | কিসের জন্য ভালো |
|---|---|---|
| **G1** (ডিফল্ট) | `-XX:+UseG1GC` | সাধারণ কাজের সার্ভার; throughput আর pause time এর ভারসাম্য (ডিফল্ট লক্ষ্য 200 ms) |
| **ZGC** | `-XX:+UseZGC` (+ `-XX:+ZGenerational` in 21) | বড় heap এ খুব ছোট pause (এক মিলিসেকেন্ডের কম) |
| **Parallel** | `-XX:+UseParallelGC` | batch job যেখানে pause নয়, মোট throughput গুরুত্বপূর্ণ |
| **Serial** | `-XX:+UseSerialGC` | খুব ছোট heap, এক CPU এর container |

সব collector এরই কিছু ধাপে ছোট **stop-the-world** pause থাকে; G1 আর বিশেষ করে ZGC বেশিরভাগ কাজ *concurrently* করে, আপনার
thread চলতে থাকা অবস্থায়।

`System.gc()` কেবল একটি *পরামর্শ*; প্রায় কখনোই এটি ডাকা উচিত নয়।

**জাভায় memory leak** = যে অবজেক্ট এখনো reachable কিন্তু আর দরকার নেই। সাধারণ কারণ: শুধু বাড়তে থাকা static collection, সীমা
ছাড়া cache, register করা কিন্তু কখনো না সরানো listener, pooled thread এ `ThreadLocal` এর মান, আর বন্ধ না করা resource।

## বাস্তব জীবনের উপমা

একটি হোটেলের কথা ভাবুন। অতিথি (অবজেক্ট) ততক্ষণ থাকতে পারেন যতক্ষণ কেউ তাঁর রুমের key card ধরে রাখে (reference)।
Housekeeping (GC) নিয়মিত front desk (root) থেকে শুরু করে key card এর খাতা ধরে হাঁটে; যে রুমের চাবি কারও কাছে নেই সেটি
পরিষ্কার করে খালি করা হয়। স্বল্পদিনের অতিথিরা ব্যস্ত নিচতলায় থাকেন, যা প্রতি ঘণ্টায় পরিষ্কার হয় (young generation);
দীর্ঘদিনের অতিথিরা উপরে ওঠেন, যা সপ্তাহে পরিষ্কার হয় (old generation)। memory leak হলো সেই ম্যানেজার যিনি "যদি লাগে" ভেবে
প্রতিটি রুমের চাবি রেখে দেন - housekeeping কখনো সেগুলো পরিষ্কার করতে পারে না, আর একসময় হোটেল ভরে যায়।

## ছবিতে ব্যাখ্যা

```text
 GC roots                    heap
 [main stack: order] ----> (Order) ----> (Customer)
 [static CACHE]      ----> (Map) ------> (Session s1) ---> (User)     reachable = live
                                                                       
                           (Cart) <----> (Item)      root থেকে পথ নেই = garbage (চক্র হলেও!)

 Generational heap:
 +-------------- young --------------+---------------- old ----------------+
 | Eden (নতুন অবজেক্ট) | S0 | S1     |  দীর্ঘজীবী অবজেক্ট (promoted)         |
 +-----------------------------------+--------------------------------------+
   minor GC: ঘনঘন, দ্রুত              major/mixed GC: কম ঘনঘন, বেশি কাজ
```

## কোড উদাহরণ

```java
import java.lang.ref.WeakReference;
import java.util.*;

public class Main {
    // A static collection is a GC root: everything in it stays alive.
    private static final List<byte[]> LEAK = new ArrayList<>();

    record Report(String title, byte[] data) {}

    static Report buildReport(int i) {
        return new Report("report-" + i, new byte[10_000]);   // short-lived garbage
    }

    public static void main(String[] args) {
        long created = 0;
        for (int i = 0; i < 50_000; i++) {
            Report r = buildReport(i);    // becomes unreachable on the next iteration
            created += r.data().length;
        }
        System.out.println("Created about " + created / 1_000_000 + " MB of short-lived objects");

        for (int i = 0; i < 5; i++) {
            LEAK.add(new byte[1_000_000]);  // still reachable through a static field
        }
        System.out.println("Leaked arrays still reachable: " + LEAK.size());

        // A weak reference does not keep its target alive.
        Object strong = new Object();
        WeakReference<Object> weak = new WeakReference<>(strong);
        System.out.println("Before: target present = " + (weak.get() != null));
        strong = null;                        // drop the only strong reference
        System.out.println("Now only weakly reachable; the GC may clear it at any time.");

        LEAK.clear();                         // fixing the leak: remove the references
        System.out.println("After clear: " + LEAK.size());
    }
}
```

collector এর কাজ দেখতে নিজের প্রোগ্রাম GC logging সহ চালান:

```bash
java -Xmx256m -Xlog:gc -jar app.jar
# [0.412s][info][gc] GC(3) Pause Young (Normal) (G1 Evacuation Pause) 54M->12M(256M) 3.105ms
```

log লাইনটি পড়া হয় এভাবে: চতুর্থ collection (GC(3)) ছিল একটি young pause, heap এর ব্যবহৃত অংশ 54 MB থেকে 12 MB তে নেমেছে,
256 MB committed এর মধ্যে, আর pause লেগেছে প্রায় 3 ms।

## ধাপে ধাপে বিশ্লেষণ

1. লুপটি 10 KB এর 50,000টি report তৈরি করে - মোট প্রায় 500 MB - তবু প্রোগ্রাম 256 MB heap এ দিব্যি চলে। `r` পরেরটির দিকে
   তাক করামাত্র আগের `Report` unreachable হয়ে যায়, তাই young generation collection সস্তায় সেগুলো ফেরত নেয়।
2. `LEAK` একটি `static final` লিস্ট। static field হলো GC root, তাই যত collection-ই চলুক, পাঁচটি 1 MB অ্যারে প্রোগ্রামের পুরো
   জীবনকাল জীবিত থাকে।
3. `WeakReference` দিয়ে অবজেক্টকে জীবিত *না রেখেই* তার দিকে তাক করা যায়। `strong = null` এর পরে অবজেক্টটি কেবল weakly
   reachable এবং পরের GC এটি মুছে ফেলতে পারে। `WeakHashMap` cache এর পেছনের ধারণাই এটি। (GC এর সঠিক সময় নিশ্চিত নয় বলে
   আমরা "GC এর পরের" মান প্রিন্ট করি না।)
4. `LEAK.clear()` reference গুলো সরিয়ে দেয়; এখন অ্যারেগুলো unreachable এবং সংগ্রহ করা যায়। জাভায় leak ঠিক করা মানে সবসময়
   *reference সরানো*, "মেমোরি free করা" নয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে leak হয়েছিল স্পষ্টভাবে বাড়তে থাকা একটি লিস্টে। দলগুলো বাস্তবে যে leak এর মুখে পড়ে তা আরও নীরব: **register করা
কিন্তু কখনো না সরানো listener**। এখানে দীর্ঘজীবী একটি event bus যত screen subscribe করেছে সবার reference ধরে রাখে, তাই বন্ধ
করা screen (এবং তাদের ধরা সবকিছু) কখনো সংগ্রহ করা যায় না।

```java
import java.util.*;
import java.util.function.*;

public class Main {
    static class EventBus {
        private final List<Consumer<String>> listeners = new ArrayList<>();

        AutoCloseable subscribe(Consumer<String> listener) {
            listeners.add(listener);
            return () -> listeners.remove(listener);         // the way to let go
        }
        int size() { return listeners.size(); }
    }

    static class Screen {
        private final byte[] pixels = new byte[1_000_000];   // about 1 MB per screen
        void onEvent(String e) { pixels[0]++; }
    }

    public static void main(String[] args) throws Exception {
        EventBus bus = new EventBus();

        for (int i = 0; i < 20; i++) {
            Screen screen = new Screen();
            bus.subscribe(screen::onEvent);                  // never removed
        }
        System.out.println("Without unsubscribe: " + bus.size() + " screens still reachable");

        EventBus fixed = new EventBus();
        for (int i = 0; i < 20; i++) {
            Screen screen = new Screen();
            try (AutoCloseable subscription = fixed.subscribe(screen::onEvent)) {
                // the screen is in use here
            }                                                // closed: listener removed
        }
        System.out.println("With unsubscribe: " + fixed.size() + " screens still reachable");
    }
}
```

এখানে নতুন যা আছে:

* `screen::onEvent` হলো **সেই screen এর** একটি reference। লিস্ট যতক্ষণ এটি ধরে আছে, screen ও তার 1 MB reachable, যদিও `screen`
  ভেরিয়েবল বহু আগেই নেই। প্রথম লাইনটি `Without unsubscribe: 20 screens still reachable`।
* `subscribe` একটি ছোট অবজেক্ট ফেরত দেয় যা registration বাতিল করে। "unsubscribe" কে API এর অংশ করলে কোন listener সরাতে হবে তা
  caller সহজে ভুলতে পারে না।
* এটি `AutoCloseable` বলে exception হলেও try-with-resources listener টি সরিয়ে দেয়। দ্বিতীয় লাইনটি
  `With unsubscribe: 0 screens still reachable`।
* কোথাও কোনো GC কল নেই। **কে কাকে reference করে** তা বদলেই আমরা সমস্যার সমাধান করেছি।

## সাধারণ ভুলগুলো

* **মেমোরি "ঠিক করতে" `System.gc()` ডাকা।** এটি কেবল ইঙ্গিত, পুরো একটি pause ঘটাতে পারে, আর reachable অবজেক্ট কখনো মুক্ত করে
  না।
* **সীমাহীন cache।** size এর সীমা (`LinkedHashMap.removeEldestEntry`, Caffeine) বা expiry ব্যবহার করুন।
* **প্রতিটি local ভেরিয়েবলে `null` বসানো।** অপ্রয়োজনীয় - মেথড return করলেই local গুলো unreachable হয়। কেবল দীর্ঘজীবী যে
  field বড় অবজেক্ট ধরে আছে এবং আর দরকার নেই, সেটি null করুন।
* **`finalize()` এর উপর ভরসা।** এটি সরিয়ে ফেলার জন্য deprecated। try-with-resources বা `java.lang.ref.Cleaner` ব্যবহার করুন।
* **মাপার আগেই flag টিউন করা।** `-Xlog:gc` চালু করে আগে pause time আর GC এর পরের heap দেখুন; বেশিরভাগ সমস্যা কোডের allocation
  বা leak, flag এর নয়।
* **thread pool এ `ThreadLocal.remove()` ভুলে যাওয়া** - মানটি pooled thread যতদিন থাকে ততদিন বাঁচে।

## নিজে চেষ্টা করুন

reachability নিয়ে তিনটি ছোট অনুশীলন। কোড চালানোর আগে উত্তর ঠিক করুন।

1. **দুটি reference।** একটি `new int[]{7}` একটি `List` এ রাখুন, তারপর নিজের ভেরিয়েবলে `null` বসিয়ে লিস্ট থেকে মানটি প্রিন্ট
   করুন। *প্রত্যাশিত:* `7`।
2. **সীমিত history।** 1 থেকে 10 সংখ্যাগুলো একটি `ArrayDeque` এ যোগ করুন, size 3 ছাড়ালেই সবচেয়ে পুরোনোটি সরান, তারপর deque টি
   প্রিন্ট করুন। *প্রত্যাশিত:* `[8, 9, 10]`।
3. **collector কে দেখুন।** লুপে 10 KB এর 100,000টি অ্যারে তৈরি করুন কোনোটি ধরে না রেখে, এবং প্রোগ্রামটি
   `java -Xmx64m -Xlog:gc Main.java` হিসেবে চালান। *প্রত্যাশিত:* প্রায় 1 GB allocate করা সত্ত্বেও প্রোগ্রাম স্বাভাবিকভাবে শেষ
   হয়, আর log এ অনেকগুলো young pause দেখা যায়।

মেমোরি অবাক করলে আগে একটি প্রশ্ন করুন: "reference এর কোন শিকল এখনো এই অবজেক্টে পৌঁছায়?"

## ছোট অ্যাসাইনমেন্ট

একটি static `Map<Integer, byte[]>` "cache" সহ প্রোগ্রাম লিখুন যা প্রতি মিলিসেকেন্ডে 100 KB এর একটি entry যোগ করে।
`-Xmx128m -Xlog:gc` দিয়ে চালিয়ে log দেখুন: লক্ষ করুন `OutOfMemoryError` পর্যন্ত "পরের" সংখ্যাগুলো কীভাবে বাড়তে থাকে। তারপর
সীমিত একটি `LinkedHashMap` (200 entry রাখে) দিয়ে leak ঠিক করে আবার চালান; "পরের" সংখ্যাগুলো সমান থাকা উচিত। সবশেষে ঠিক করা
ভার্সনটি `-XX:+UseZGC` দিয়ে চালিয়ে pause time তুলনা করুন। যা দেখলেন তা নিয়ে তিনটি বাক্য লিখুন।

## সারসংক্ষেপ

* GC root থেকে reachable নয় এমন অবজেক্ট GC মুক্ত করে; চক্র অবজেক্টকে জীবিত রাখে না।
* generational collection "বেশিরভাগ অবজেক্ট অল্প বয়সেই মরে" - এর সুবিধা নেয়: সস্তা young collection, বিরল old collection।
* G1 ডিফল্ট; ZGC বড় heap এ ক্ষুদ্র pause দেয়; Parallel throughput কে প্রাধান্য দেয়।
* জাভার leak হলো ভুলে যাওয়া reference - static collection, সীমাহীন cache, listener, ThreadLocal।
* পরের ধাপ: **tooling** - শুরু debugging দিয়ে, কোথায় ভুল হচ্ছে তা খুঁজে বের করার আপনার সেরা হাতিয়ার।
