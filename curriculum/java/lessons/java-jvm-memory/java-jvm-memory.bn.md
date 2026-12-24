---
title: "JVM মেমোরি"
objectives:
  - "JVM এর মেমোরি এলাকাগুলো - stack, heap, metaspace - এবং কোনটিতে কী থাকে তা বর্ণনা করা।"
  - "primitive মান আর reference এর পার্থক্য ব্যাখ্যা করা।"
  - "StackOverflowError আর OutOfMemoryError আলাদা করে চেনা এবং সাধারণ কারণগুলো জানা।"
  - "-Xmx, -Xms, -Xss ব্যবহার করা এবং Runtime থেকে প্রাথমিক মেমোরি সংখ্যা পড়া।"
quiz:
  - question: "`new StringBuilder()` দিয়ে তৈরি অবজেক্টটি কোথায় জমা থাকে?"
    options: ["ডাকা thread এর stack এ", "heap এ", "metaspace এ", "কেবল CPU cache এ"]
    explanation: অবজেক্ট থাকে heap এ। যে local ভেরিয়েবল সেটিকে নির্দেশ করে, সেটি থাকে stack এ।
  - question: base case ছাড়া একটি recursive মেথড ক্র্যাশ করে। কোন error আশা করেন?
    options: ["OutOfMemoryError: Java heap space", "StackOverflowError", "NullPointerException", "ClassNotFoundException"]
    explanation: প্রতিটি কল thread এর stack এ একটি frame যোগ করে। অসীম recursion stack ভরে ফেলে, heap নয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: জাভা কপি পাঠায়। x এর কপিটি স্থানীয়ভাবে বদলায়; reference এর কপিটি heap এর একই অ্যারেকেই নির্দেশ করে।
  - question: -Xmx512m কী করে?
    options: ["সর্বোচ্চ heap size 512 MB ঠিক করে", "প্রতিটি thread এর stack size ঠিক করে", "metaspace সীমিত করে", "প্রাথমিক heap size ঠিক করে"]
    explanation: -Xmx হলো সর্বোচ্চ heap, -Xms প্রাথমিক heap, -Xss প্রতি thread এর stack size।
  - question: Java 8 থেকে class metadata (মেথডের bytecode, ক্লাসের গঠন) কোথায় রাখা হয়?
    options: ["heap এর ভেতরের PermGen এ", "native মেমোরির Metaspace এ", "প্রতিটি thread এর stack এ", "String pool এ"]
    explanation: Java 8 এ Metaspace PermGen এর জায়গা নিয়েছে; এটি native মেমোরি ব্যবহার করে এবং ক্লাস লোড হওয়ার সাথে বাড়ে।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথম append সেই অবজেক্টটি বদলায় যা caller-ও দেখে। এরপরের assignment কেবল local প্যারামিটারকে অন্য অবজেক্টের দিকে ঘোরায়, তাই দ্বিতীয় append caller দেখতে পায় না।
  - question: "একটি মেথডের ভেতরে `int[] data = new int[1000];` লিখলেন। মেথড return করার পর (আর কেউ অ্যারেটি ধরে না রাখলে) কোনটি সত্য?"
    options:
      - "অ্যারে ও ভেরিয়েবল দুটোই stack frame এর সাথে সাথে মুছে যায়"
      - "ভেরিয়েবলটি frame এর সাথে চলে যায়; অ্যারেটি garbage collector ফেরত না নেওয়া পর্যন্ত heap এ থাকে"
      - "অ্যারেটি metaspace এ চলে যায়"
      - "অ্যারেটি প্রোগ্রামের পুরো জীবনকাল থেকে যায়"
    explanation: return এ কেবল frame টি pop হয়। অ্যারে অবজেক্টটি তখন unreachable, আর তার মেমোরি পরের কোনো collection এ মুক্ত হয়।
exercise:
  prompt: >
    `countDown` মেথডটি n = 1,000,000 এর জন্য কতবার কল হলো তা প্রিন্ট করার কথা, কিন্তু এটি প্রতিটি সংখ্যায় একবার করে
    recurse করে এবং ডিফল্ট stack size এ StackOverflowError ছোড়ে। লুপ দিয়ে (recursion ছাড়া) আবার লিখুন, যাতে প্রোগ্রাম
    `calls=1000000` প্রিন্ট করে।
  hint: n যত বড়ই হোক, for বা while লুপ একটিই stack frame ব্যবহার করে। একটি counter ভেরিয়েবল রাখুন।
---

## কেন এটা গুরুত্বপূর্ণ

"রাত 3টায় সার্ভিসটি `OutOfMemoryError` দিয়ে মারা গেল" আর "এই recursion ক্র্যাশ করে কেন?" - প্রতিটি backend developer এই
প্রশ্নগুলোর মুখোমুখি হন। JVM কোন জিনিস কোথায় রাখে তার একটি মানসিক ছবি না থাকলে এগুলো ঠিক করা তো দূরের কথা, crash report
পড়াও যায় না। মেমোরি জাভার রোজকার এমন আচরণও ব্যাখ্যা করে যা নতুনদের বিভ্রান্ত করে: মেথডের ভেতরে অবজেক্ট বদলালে caller তা
দেখে কিন্তু `int` বদলালে দেখে না কেন, দুটি ভেরিয়েবল একই লিস্টকে নির্দেশ করতে পারে কেন, আর Docker container এ `-Xmx` সেটিং
লাগে কেন। প্রায় প্রতিটি জাভা ইন্টারভিউয়ে জিজ্ঞেস করা হয় "stack বনাম heap?"।

## সহজ ব্যাখ্যা

আপনি `java Main` চালালে JVM অপারেটিং সিস্টেমের কাছ থেকে মেমোরি চেয়ে নিয়ে কয়েকটি এলাকায় ভাগ করে:

| এলাকা | ভাগ করা? | সেখানে কী থাকে | ভরে গেলে |
|---|---|---|---|
| **Stack** (প্রতি thread এ একটি) | না | প্রতি মেথড কলের একটি *frame*: local ভেরিয়েবল, প্যারামিটার, primitive মান ও *reference* | `StackOverflowError` |
| **Heap** | হ্যাঁ, সব thread | `new` দিয়ে তৈরি প্রতিটি অবজেক্ট ও অ্যারে (String সহ) | `OutOfMemoryError: Java heap space` |
| **Metaspace** | হ্যাঁ | class metadata: ক্লাসের গঠন, মেথডের bytecode, constant pool (static field এর মান থাকে heap এ) | `OutOfMemoryError: Metaspace` |
| Code cache, native মেমোরি | হ্যাঁ | JIT-compile করা machine code, thread stack, direct buffer | বিভিন্ন |

**primitive** (`int`, `double`, `boolean`...) সরাসরি তার ভেরিয়েবলেই থাকে। **reference** হলো heap এর একটি অবজেক্টের দিকে
তাক করা তীরের মতো। জাভা সবসময় আর্গুমেন্ট পাঠায় **by value** - অবজেক্টের ক্ষেত্রে যে মানটি কপি হয় তা হলো reference, তাই
caller ও মেথড দুজনেই *একই* অবজেক্টের দিকে তাক করে।

মেথড return করার সাথে সাথে তার stack frame মুছে যায়, তাই local ভেরিয়েবল নিজে থেকেই পরিষ্কার হয়। heap এর অবজেক্ট থাকে
যতক্ষণ না **garbage collector** দেখে যে আর কেউ সেটি reference করছে না (পরের মডিউল)।

কাজের কিছু JVM option:

* `-Xms256m` - প্রাথমিক heap size; `-Xmx1g` - সর্বোচ্চ heap size।
* `-Xss1m` - প্রতি thread এর stack size (গভীর recursion এ বেশি লাগে; হাজার হাজার platform thread এ কম)।
* `-XX:MaxRAMPercentage=75` - container এ, container এর মেমোরি সীমার শতাংশ হিসেবে heap এর আকার ঠিক করে।

## বাস্তব জীবনের উপমা

**heap** হলো বাক্সে (অবজেক্ট) ভরা একটি বড় ভাগ করা গুদাম। প্রতিটি কর্মীর (thread) আছে একটি ছোট ব্যক্তিগত clipboard
(**stack**)। clipboard এ সে স্বল্পস্থায়ী নোট লেখে: সংখ্যা (primitive) আর গুদামের বাক্সের *তাকের ঠিকানা* (reference)। একটি
কাজ শেষ হলে সেই পাতাটি ছিঁড়ে ফেলে (frame pop হয়)। কেউ অনবরত পাতা যোগ করতে থাকলে clipboard উপচে পড়ে
(`StackOverflowError`)। সবাই অনবরত বাক্স অর্ডার করল আর কেউ কিছু ফেলল না - গুদাম ভরে যায় (`OutOfMemoryError`)।
**Metaspace** হলো অফিসের সেই ফাইল যেখানে প্রতি ধরনের বাক্সের নকশা রাখা আছে।

## ছবিতে ব্যাখ্যা

```text
 Thread "main" stack                      Heap (ভাগ করা)
 +---------------------------+
 | frame: change(n, arr)     |
 |   n   = 99      (int)     |
 |   arr = ref ------------------+
 +---------------------------+   |        +-------------------+
 | frame: main(args)         |   +------> | int[] {99}        |
 |   x = 1         (int)     |   |        +-------------------+
 |   a = ref ------------------+-+        +-------------------+
 |   name = ref ------------------------> | String "Rina"     |
 +---------------------------+            +-------------------+
                                          Metaspace: class Main, class String ...
```

## কোড উদাহরণ

```java
import java.util.*;

public class Main {
    static int depth = 0;

    static void recurse() {
        depth++;
        recurse();                       // no base case: every call adds a frame
    }

    static void rename(StringBuilder sb, String s, int n) {
        sb.append(" Khan");              // changes the shared heap object
        s = s + " Khan";                 // creates a NEW String; only the local copy changes
        n = n + 1;                       // primitive copy
    }

    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder("Ayesha");
        String s = "Ayesha";
        int n = 1;
        rename(sb, s, n);
        System.out.println(sb + " | " + s + " | " + n);

        List<String> a = new ArrayList<>();
        List<String> b = a;              // two references, ONE list
        b.add("shared");
        System.out.println(a + " same object? " + (a == b));

        try {
            recurse();
        } catch (StackOverflowError e) {
            System.out.println("StackOverflowError after more than 1000 frames: " + (depth > 1000));
        }

        Runtime rt = Runtime.getRuntime();
        long maxMb = rt.maxMemory() / (1024 * 1024);
        System.out.println("Max heap is set: " + (maxMb > 0));
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `sb`, `s` আর `n` হলো `main` এর frame এর local ভেরিয়েবল। `sb` ও `s` heap এর অবজেক্টের reference রাখে; `n` রাখে সংখ্যা 1
   নিজেই।
2. `rename` তিনটি মানেরই *কপি* পায়। `sb.append` কপি করা reference ধরে একই `StringBuilder` এ পৌঁছে সেটি বদলায় - caller দেখে
   `Ayesha Khan`।
3. `s = s + " Khan"` একটি নতুন String বানিয়ে *local* কপিটিকে সেদিকে তাক করায়। String immutable, তাই caller এর `s` এখনো বলে
   `Ayesha`। `n` থাকে `1`। আউটপুট: `Ayesha Khan | Ayesha | 1`।
4. `List<String> b = a;` reference কপি করে, লিস্ট নয়। `b` দিয়ে যোগ করলে `a` দিয়েও দেখা যায়, আর `a == b` হলো `true`।
5. `recurse()` thread এর stack ভরা পর্যন্ত frame ঠেলে যায়। JVM ছোড়ে `StackOverflowError` - এটি `Error`, `Exception` নয়।
   এখানে ধরা হয়েছে কেবল demo র জন্য; আসল কোডে recursion টি ঠিক করবেন।
6. `Runtime.maxMemory()` সর্বোচ্চ heap জানায় (`-Xmx` এর মান, অথবা মেশিনের মেমোরির ভিত্তিতে ডিফল্ট)। এই validator জাভা চালায়
   `-Xmx256m` দিয়ে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে stack overflow ছিল একটি ভুল। কখনো কখনো recursion **সঠিক**, কিন্তু ডেটাই অত্যন্ত গভীর: দশ লক্ষ যুক্ত record এর
একটি শিকল (reply এর reply, কিংবা manager এর manager)। সমাধান হলো "আর কী করা বাকি" তালিকাটি নিজে heap এ রাখা, যেখানে জায়গা
অনেক বেশি।

```java
import java.util.*;

public class Main {
    record Node(int value, Node next) {}

    static long sumRecursive(Node n) {
        if (n == null) return 0;                  // the base case is correct
        return n.value() + sumRecursive(n.next());
    }

    public static void main(String[] args) {
        Node head = null;
        for (int i = 1; i <= 1_000_000; i++) {
            head = new Node(i, head);             // a million small objects on the heap
        }

        try {
            System.out.println(sumRecursive(head));
        } catch (StackOverflowError e) {
            System.out.println("recursion: stack is too small");
        }

        Deque<Node> todo = new ArrayDeque<>();    // our own stack, living on the heap
        todo.push(head);
        long sum = 0;
        while (!todo.isEmpty()) {
            Node n = todo.pop();
            sum += n.value();
            if (n.next() != null) todo.push(n.next());
        }
        System.out.println("loop: " + sum);
        head = null;                              // the chain is now unreachable
        System.out.println("head is " + head);
    }
}
```

এখানে নতুন যা আছে:

* base case গভীরতা থেকে বাঁচায় না। দশ লক্ষ nested কলে একসাথে দশ লক্ষ frame লাগে, আর আউটপুট শুরু হয়
  `recursion: stack is too small` দিয়ে।
* `ArrayDeque` একটি সাধারণ অবজেক্ট, তাই তার বিষয়বস্তু heap এ বাড়ে। একই কাজ এখন একটি stack frame এ চলে এবং প্রিন্ট করে
  `loop: 500000500000`।
* tree হলে **দুটি** child-ই deque এ push করতেন; প্যাটার্ন একই থাকে।
* `head = null` শিকলের শেষ reference টি সরিয়ে দেয়, তাই garbage collector সব node ফেরত নিতে পারে। শেষ লাইন `head is null`।

## সাধারণ ভুলগুলো

* **"জাভা অবজেক্ট by reference পাঠায়।"** জাভা পাঠায় *reference by value*। প্যারামিটারে নতুন মান বসালে caller এর কিছু হয় না;
  সেটি যে অবজেক্টকে নির্দেশ করে তা mutate করলে হয়।
* **শুধু `-Xss` বাড়িয়ে `StackOverflowError` ঠিক করা।** আসল বাগ সাধারণত বাদ পড়া বা ভুল base case, কিংবা এমন recursion যা লুপ
  হওয়া উচিত (জাভায় tail-call optimisation নেই)।
* **শুধু `-Xmx` বাড়িয়ে `OutOfMemoryError` ঠিক করা।** মেমোরি সীমাহীনভাবে বাড়লে (leak), বড় heap কেবল ক্র্যাশটা পিছিয়ে দেয়।
  heap dump নিন (`-XX:+HeapDumpOnOutOfMemoryError`) এবং খুঁজুন কে অবজেক্টগুলো ধরে আছে।
* **অভ্যাসবশত `Throwable`/`Error` ধরা।** Error জানায় JVM বিপদে আছে; সেগুলো প্রকাশ পেতে দিন এবং কারণটি ঠিক করুন।
* **container এর সীমা উপেক্ষা।** পুরোনো JVM Docker এর মেমোরি সীমা মানত না; আধুনিকগুলো (Java 10+) মানে, তবু সচেতনভাবে
  `-XX:MaxRAMPercentage` বা `-Xmx` সেট করা উচিত।
* **ইচ্ছাকৃত বিশাল অবজেক্ট।** 2 GB এর পুরো ফাইল একটি `byte[]` এ তুলতে 2 GB heap লাগে। বরং stream করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটির ফলাফল আগে কাগজে অনুমান করুন, তারপর রান করুন।

1. **যে swap swap করে না।** প্যারামিটার দুটি অদলবদল করে এমন `static void swap(int a, int b)` লিখুন, `x = 1, y = 2` দিয়ে
   ডাকুন এবং `x + " " + y` প্রিন্ট করুন। *প্রত্যাশিত:* `1 2`।
2. **যে swap সত্যিই করে।** `static void swapFirstTwo(int[] arr)` লিখে `{1, 2, 3}` এর উপর ডাকুন, তারপর
   `Arrays.toString(arr)` প্রিন্ট করুন। *প্রত্যাশিত:* `[2, 1, 3]`।
3. **কপি নাকি alias?** `List<Integer> a = new ArrayList<>(List.of(1))` বানান, তারপর `b = a` এবং
   `c = new ArrayList<>(a)`। `a` তে `2` যোগ করে `a.size() + " " + b.size() + " " + c.size()` প্রিন্ট করুন।
   *প্রত্যাশিত:* `2 2 1`।

অনুমান ভুল হলে দুটি বাক্স আঁকুন - বামে stack frame, ডানে heap এর অবজেক্ট - আর প্রতিটি reference এর জন্য একটি করে তীর আঁকুন।

## ছোট অ্যাসাইনমেন্ট

তিনটি ক্ষুদ্র প্রোগ্রাম লিখে টার্মিনাল থেকে ভিন্ন ভিন্ন flag দিয়ে চালান। (1) একটি recursive factorial; `-Xss256k` আর
`-Xss4m` দিয়ে সবচেয়ে বড় কোন ইনপুট কাজ করে তা বের করুন। (2) একটি লুপ যা একটি static `List` এ অনবরত 1 MB এর `byte[]` অ্যারে
যোগ করে এবং সংখ্যাটি প্রিন্ট করে; `-Xmx64m` ও `-Xmx256m` দিয়ে চালিয়ে দেখুন কখন ক্র্যাশ করে। (3)
`-XX:+HeapDumpOnOutOfMemoryError` দিয়ে (2) আবার চালান এবং VisualVM বা IntelliJ profiler এ `.hprof` ফাইলটি খুলে দেখুন কোন
অবজেক্ট অ্যারেগুলো ধরে আছে। প্রতিটি error message কী বলেছিল লিখে রাখুন।

## সারসংক্ষেপ

* প্রতিটি thread এর নিজস্ব frame এর **stack** আছে, তাতে local ও reference; সব অবজেক্ট থাকে ভাগ করা **heap** এ; class
  metadata থাকে **metaspace** এ।
* জাভা pass-by-value; অবজেক্টের ক্ষেত্রে সেই value টি হলো reference।
* অতি গভীর recursion -> `StackOverflowError`; অতি বেশি জীবিত অবজেক্ট -> `OutOfMemoryError`।
* `-Xms`/`-Xmx` heap এর আকার ঠিক করে, `-Xss` thread stack এর।
* পরের মডিউল: **garbage collection** - যে heap অবজেক্ট কেউ আর reference করে না, JVM কীভাবে সেগুলো মুক্ত করে।
