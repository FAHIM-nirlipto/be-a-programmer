---
title: JDK, JRE এবং JVM-এর ব্যাখ্যা
objectives:
  - JVM, JRE ও JDK কী এবং কোনটি কোনটির ভেতরে থাকে তা ব্যাখ্যা করা।
  - Main.java থেকে Main.class হয়ে একটি চলমান প্রোগ্রাম পর্যন্ত পথটি বর্ণনা করা।
  - JDK-এর প্রধান টুলগুলোর নাম বলা - javac, java, jar, jshell - এবং কোনটি কী করে তা জানা।
  - একজন ডেভেলপার কেন শুধু JRE নয়, JDK ইনস্টল করেন তা ব্যাখ্যা করা।
quiz:
  - question: জাভার সোর্স কোড COMPILE করতে আপনার কোনটি লাগবে?
    options: ["JVM", "JRE", "JDK", "একটি ওয়েব ব্রাউজার"]
    explanation: শুধু JDK-তেই (Java Development Kit) javac compiler থাকে। JRE ও JVM কেবল আগে থেকে কম্পাইল করা bytecode রান করতে পারে।
  - question: কোনটি কোনটির ভেতরে থাকে - সঠিক সম্পর্ক কোনটি?
    options:
      - "JVM-এর ভেতরে JRE, তার ভেতরে JDK"
      - "JDK-এর ভেতরে JRE (টুল + library), আর তার ভেতরে JVM"
      - "এগুলো তিনটি সম্পর্কহীন প্রোগ্রাম"
      - "JRE-এর ভেতরে JDK; JVM আলাদা"
    explanation: JVM হলো ইঞ্জিন; runtime library আর JVM মিলে হয় runtime environment; JDK তার উপরে javac, jar ও jshell-এর মতো ডেভেলপার টুল যোগ করে।
  - question: JVM-এর ভেতরের JIT (just-in-time) compiler কী করে?
    options:
      - "রান করার আগে আপনার কোডে syntax error আছে কি না দেখে"
      - "প্রোগ্রাম চলার সময় বারবার চলা bytecode-কে native মেশিন কোডে অনুবাদ করে"
      - "আপনার .java ফাইল থেকে অব্যবহৃত ভেরিয়েবল মুছে দেয়"
      - "ইন্টারনেট থেকে অনুপস্থিত library ডাউনলোড করে"
    explanation: JIT লক্ষ রাখে কোন মেথডগুলো বারবার চলছে ("hot" কোড) এবং প্রোগ্রাম চলার মধ্যেই সেগুলোকে দ্রুতগতির native কোডে কম্পাইল করে।
  - question: এই প্রোগ্রামটি একটি system property-র মান প্রিন্ট করে। JDK 21 ইনস্টল করা থাকলে version-এর প্রথম ডটের আগের অংশটি কী?
    explanation: Java 21-এ java.version দেখতে 21.0.5-এর মতো হয়, তাই প্রথম ডটের আগের অংশটি 21।
  - question: এই প্রোগ্রামটি JVM-কে জিজ্ঞেস করে সে কোন class file version নিয়ে কাজ করে। Java 21-এ এটি কী প্রিন্ট করে?
    explanation: জাভার প্রতিটি রিলিজের নিজস্ব class file version আছে, আর সেটি সবসময় feature version-এর সাথে 44 যোগ করলে পাওয়া যায়। তাই Java 21 পড়ে ও লেখে version 65-এর class ফাইল।
  - question: আপনার এক সহকর্মী JDK 21 দিয়ে প্রজেক্ট কম্পাইল করে .class ফাইলগুলো এমন একটি সার্ভারে কপি করলেন যেখানে শুধু Java 17 আছে। সেখানে প্রোগ্রামটি চালু করলে কী হবে?
    options:
      - "স্বাভাবিকভাবেই চলবে, কারণ bytecode portable"
      - "JVM ক্লাসগুলো লোড করতে অস্বীকার করবে এবং UnsupportedClassVersionError জানাবে"
      - "Java 17-এর JVM চুপচাপ javac দিয়ে ক্লাসগুলো আবার কম্পাইল করে নেবে"
      - "চলবে, তবে অর্ধেক গতিতে"
    explanation: bytecode এক অপারেটিং সিস্টেম থেকে আরেকটিতে portable, কিন্তু নতুন version থেকে পুরোনো version-এ নয়। Java 17-এর JVM সর্বোচ্চ version 61 পর্যন্ত class ফাইল বোঝে, তাই version 65-এর ফাইল সে প্রত্যাখ্যান করে। Java 21-এ রান করুন, অথবা --release 17 দিয়ে কম্পাইল করুন।
exercise:
  prompt: >
    তথ্য জানতে জাভার runtime-কেই কাজে লাগান। প্রোগ্রামটি এমনভাবে সম্পূর্ণ করুন যাতে এটি ঠিক দুটি লাইন প্রিন্ট করে:
    `Major version: 21` এবং `Processors > 0: true`। version-এর জন্য `Runtime.version().feature()` এবং processor-এর
    সংখ্যার জন্য `Runtime.getRuntime().availableProcessors()` ব্যবহার করুন।
  hint: শূন্য দুটির জায়গায় Runtime.version().feature() এবং Runtime.getRuntime().availableProcessors() বসান।
---

## কেন এটা গুরুত্বপূর্ণ

"JDK ইনস্টল করব, নাকি JRE?" "আমার IDE কেন বলছে *no JDK configured*?" "সার্ভারে জাভা আছে, অথচ `javac` পাওয়া যাচ্ছে না!"
জাভা শিখতে আসা প্রায় সবাই শুরুতেই এই প্রশ্নগুলোর মুখোমুখি হন। ইন্টারভিউয়াররাও "JDK বনাম JRE বনাম JVM ব্যাখ্যা করুন"
জিজ্ঞেস করতে খুব পছন্দ করেন, কারণ উত্তর শুনেই বোঝা যায় Run চাপলে ভেতরে কী ঘটে তা আপনি বোঝেন কি না।

এই তিনটি অংশ চেনা থাকলে পরেও কাজে লাগে: যখন আপনি একটি Spring Boot সার্ভিসের মেমোরি টিউন করবেন, একটি Docker image
বানাবেন, কিংবা `UnsupportedClassVersionError`-এর মতো কোনো error পড়বেন, তখন আপনি সরাসরি এদের নিয়েই কাজ করছেন।

## সহজ ব্যাখ্যা

একটির ভেতরে আরেকটি - এভাবে তিনটি স্তর আছে।

* **JVM - Java Virtual Machine।** এটি সেই ইঞ্জিন যা bytecode *রান করে*। এটি `.class` ফাইল লোড করে, bytecode নিরাপদ কি
  না যাচাই করে, সেটি চালায়, মেমোরি সামলায় এবং অব্যবহৃত অবজেক্ট পরিষ্কার করে (garbage collection)। প্রতিটি অপারেটিং
  সিস্টেমের জন্য JVM-এর আলাদা build আছে, আর সে কারণেই একই bytecode সবখানে চলে।
* **JRE - Java Runtime Environment।** JVM **এবং সাথে** standard class library (`String`, `ArrayList`, `LocalDate`,
  নেটওয়ার্কিং, ফাইল...)। একটি জাভা প্রোগ্রাম *রান করতে* যা যা লাগে সবই আছে, কিন্তু *বানাতে* যা লাগে তার কিছুই নেই।
* **JDK - Java Development Kit।** JRE **এবং সাথে** ডেভেলপার টুল: compiler `javac`, launcher `java`, প্যাকেজ করার জন্য
  `jar`, পরীক্ষা-নিরীক্ষার জন্য `jshell`, `javadoc`, debugger `jdb` এবং `jcmd`-এর মতো মনিটরিং টুল।

Java 11 থেকে vendor-রা বেশিরভাগ প্ল্যাটফর্মের জন্য আর আলাদা JRE ডাউনলোড দেয় না - আপনি সোজা একটি **JDK** ইনস্টল করেন।
তবু "JRE" শব্দটি ডকুমেন্টেশনে ও ইন্টারভিউতে এখনো আসে, তাই এর মানে আপনার জানা দরকার। ডেভেলপার হিসেবে আপনি সবসময় JDK-ই
ইনস্টল করবেন। জনপ্রিয় ফ্রি build-গুলোর মধ্যে আছে Eclipse Temurin, Oracle OpenJDK, Amazon Corretto এবং Microsoft Build of
OpenJDK; এগুলো সবই একই OpenJDK সোর্স কোড থেকে তৈরি।

JDK-এর প্রধান টুলগুলো:

| টুল | কাজ |
|---|---|
| `javac` | `.java` সোর্সকে `.class` bytecode-এ কম্পাইল করে |
| `java` | একটি JVM চালু করে এবং একটি ক্লাস রান করে (অথবা Java 11 থেকে সরাসরি একটি একক সোর্স ফাইল) |
| `jar` | অনেকগুলো `.class` ফাইল ও resource একটি `.jar` archive-এ প্যাক করে |
| `jshell` | interactive console - এক লাইন জাভা লিখুন, সাথে সাথে ফলাফল দেখুন (Java 9+) |
| `javadoc` | comment থেকে HTML ডকুমেন্টেশন তৈরি করে |

## বাস্তব জীবনের উপমা

গানের কথা ভাবুন।

* **JVM** হলো গান বাজানোর যন্ত্র (music player) - স্পিকার যে কোম্পানিরই হোক, এটি একটি নির্ধারিত format বাজাতে পারে।
* **JRE** হলো সেই player এবং সাথে সাধারণ কিছু সুর ও বাদ্যযন্ত্রের একটি সংগ্রহ, যা যেকোনো গান ব্যবহার করতে পারে।
* **JDK** হলো পুরো একটি রেকর্ডিং স্টুডিও: player ও সংগ্রহ তো আছেই, সাথে মাইক্রোফোন, মিক্সিং ডেস্ক এবং নতুন গান *তৈরি
  করার* সফটওয়্যার (compiler ও অন্যান্য টুল)।

শ্রোতার শুধু player থাকলেই চলে। শিল্পীর দরকার স্টুডিও। আপনি এখন শিল্পী হয়ে উঠছেন।

## ছবিতে ব্যাখ্যা

```text
 +-------------------------------------------------------------+
 | JDK  (Java Development Kit)                                 |
 |   javac   jar   jshell   javadoc   jdb   jcmd ...           |
 |  +-------------------------------------------------------+  |
 |  | JRE  (Java Runtime Environment)                       |  |
 |  |   standard library: java.lang, java.util, java.time.. |  |
 |  |  +-------------------------------------------------+  |  |
 |  |  | JVM (Java Virtual Machine)                      |  |  |
 |  |  |  class loader -> bytecode verifier ->           |  |  |
 |  |  |  interpreter + JIT compiler -> garbage collector|  |  |
 |  |  +-------------------------------------------------+  |  |
 |  +-------------------------------------------------------+  |
 +-------------------------------------------------------------+

  Main.java --javac--> Main.class --java--> JVM loads, verifies, runs
```

## কোড উদাহরণ

এই প্রোগ্রামটি চলমান JVM-কে তার নিজের সম্পর্কেই প্রশ্ন করে। **Run** চাপুন।

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Java version : " + System.getProperty("java.version"));
        System.out.println("Vendor       : " + System.getProperty("java.vendor"));
        System.out.println("Feature (LTS): " + Runtime.version().feature());

        Runtime rt = Runtime.getRuntime();
        long maxHeapMb = rt.maxMemory() / (1024 * 1024);
        System.out.println("Max heap MB  : " + maxHeapMb);
        System.out.println("CPU cores    : " + rt.availableProcessors());
    }
}
```

সঠিক সংখ্যাগুলো নির্ভর করে কোন মেশিনে এটি রান হচ্ছে তার উপর - আর আসল কথা সেটাই: *একই* bytecode যে JVM তাকে চালায় তার
সাথেই মানিয়ে নেয়।

## ধাপে ধাপে বিশ্লেষণ

আপনি যখন `javac Main.java` এবং তারপর `java Main` টাইপ করেন, তখন আসলে যা ঘটে:

1. **কম্পাইল।** `javac` `Main.java` পড়ে, syntax ও type যাচাই করে এবং `Main.class` লেখে। কোনো ভুল থাকলে (সেমিকোলন বাদ
   পড়া, ভুল type) আপনি একটি *compile error* পান এবং কোনো `.class` ফাইল তৈরি হয় না।
2. **JVM চালু হওয়া।** `java Main` আপনার অপারেটিং সিস্টেমের জন্য একটি JVM process চালু করে।
3. **Class loading।** JVM-এর class loader (*classpath*-এ) `Main.class` খুঁজে বের করে এবং এটি যেসব library ক্লাস ব্যবহার
   করে সেগুলোও লোড করে, যেমন `java.lang.System` ও `java.lang.String`।
4. **Verification।** bytecode verifier যাচাই করে যে bytecode-এর গঠন ঠিক আছে এবং এটি JVM-এর নিরাপত্তার নিয়ম ভাঙছে না।
5. **Execution।** JVM `public static void main(String[] args)` খুঁজে বের করে এবং bytecode interpret করা শুরু করে। যে
   মেথডগুলো বহুবার চলে সেগুলো **JIT compiler**-এর হাতে দেওয়া হয়, যা গতি বাড়াতে সেগুলোকে native মেশিন কোডে বদলে দেয়।
6. **মেমোরি ব্যবস্থাপনা।** আপনি যেসব অবজেক্ট তৈরি করেন সেগুলো থাকে **heap**-এ। যে অবজেক্টে আর পৌঁছানো যায় না,
   **garbage collector** সেগুলোর জায়গা খালি করে দেয়, তাই আপনাকে কখনো নিজে `free()` কল করতে হয় না।
7. **Exit।** `main` শেষ হলে (এবং অন্য কোনো non-daemon thread চালু না থাকলে) JVM বন্ধ হয়ে যায়।

কোড উদাহরণে `System.getProperty("java.version")` এমন একটি property পড়ে যা JVM চালু হওয়ার সময় সেট করে,
`Runtime.version().feature()` major version নম্বর (21) ফেরত দেয়, আর `maxMemory()` জানায় JVM সর্বোচ্চ কত বড় heap ব্যবহার
করার অনুমতি পেয়েছে।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি এমন সব তথ্য পড়েছিল যা মেশিনভেদে আলাদা হয়। এই উদাহরণটি উপরের ধাপগুলোর তিনটিকে চোখের সামনে নিয়ে আসে -
class loading, class file version এবং heap - আর এর আউটপুট Java 21-এর যেকোনো ইনস্টলেশনে একই।

```java
public class Main {
    public static void main(String[] args) {
        // 1) Which class loader brought each class into the JVM?
        System.out.println("Main loaded by   : " + Main.class.getClassLoader().getName());
        System.out.println("String loaded by : " + String.class.getClassLoader());

        // 2) Which bytecode format does this JVM understand?
        String classVersion = System.getProperty("java.class.version");
        int feature = Runtime.version().feature();
        System.out.println("Class version    : " + classVersion);
        System.out.println("Feature + 44     : " + (feature + 44));

        // 3) The heap: create a big object and watch the used memory grow
        Runtime rt = Runtime.getRuntime();
        long usedBefore = rt.totalMemory() - rt.freeMemory();
        long[] numbers = new long[4_000_000];
        long usedAfter = rt.totalMemory() - rt.freeMemory();
        long grownMb = (usedAfter - usedBefore) / (1024 * 1024);
        System.out.println("Array length     : " + numbers.length);
        System.out.println("Heap grew >= 30MB: " + (grownMb >= 30));
    }
}
```

এখানে নতুন যা আছে:

* **দুটি class loader কাজ করছে।** আপনার নিজের ক্লাসটি আসে classpath থেকে এবং সেটি লোড করে *application* class loader,
  তাই প্রথম লাইনটি `Main loaded by   : app`। `String` standard library-র অংশ এবং সেটি লোড করে JVM-এর ভেতরে থাকা
  *bootstrap* loader, যাকে জাভা `null` হিসেবে দেখায়: `String loaded by : null`।
* **class file version এমন একটি সংখ্যা যা আপনি হিসাব করে বের করতে পারেন।** এটি সবসময় feature version-এর সাথে 44 যোগ
  করলে পাওয়া যায়, তাই Java 21 প্রিন্ট করে `Class version    : 65.0` এবং `Feature + 44     : 65`। Java 17 হলে পাওয়া
  যেত 61 - এ কারণেই Java 17-এর JVM 21-এর জন্য কম্পাইল করা ক্লাস লোড করতে পারে না।
* **অবজেক্ট থাকে heap-এ।** `new long[4_000_000]` JVM-এর কাছে চল্লিশ লক্ষ সংখ্যার জায়গা চায়, প্রতিটি 8 byte করে - প্রায়
  30 MB। ব্যবহৃত মেমোরি হলো `totalMemory() - freeMemory()`; আগে ও পরে মেপে দেখলে বৃদ্ধিটা ধরা পড়ে:
  `Array length     : 4000000` এবং `Heap grew >= 30MB: true`।
* **অ্যারেটি কেউ মুছে দেয় না।** `main` শেষ হলে `numbers`-কে আর কেউ নির্দেশ করে না, তখন garbage collector মেমোরিটি ফিরিয়ে
  নিতে পারে। আপনি `new` লিখেছেন, কিন্তু তার জোড়া কোনো "delete" কখনো লেখেননি।

## সাধারণ ভুলগুলো

* **"শুধু JRE" ইনস্টল করে ভাবা `javac` নেই কেন।** ডেভেলপারদের JDK লাগে। টার্মিনালে `javac -version` চালিয়ে যাচাই করুন।
* **নতুন JDK দিয়ে কম্পাইল করে পুরোনোটিতে রান করা।** JDK 21 দিয়ে কম্পাইল করা কোড Java 17-এ রান করলে
  `UnsupportedClassVersionError ... class file version 65.0` দিয়ে ব্যর্থ হয়। version 65 মানে Java 21। build আর runtime-এর
  version মিলিয়ে রাখুন, অথবা `--release 17` দিয়ে কম্পাইল করুন।
* **কোনটি সক্রিয় তা না জেনে কয়েকটি JDK মিশিয়ে ফেলা।** আপনার `PATH` এলোমেলো থাকলে `java -version` ও `javac -version`
  আলাদা আলাদা version দেখাতে পারে। পরের লেসনে দেখানো হবে কীভাবে `JAVA_HOME` ও `PATH` পরিষ্কারভাবে সেট করতে হয়।
* **বলা যে "JVM জাভার সোর্স কোড কম্পাইল করে"।** JVM আপনার `.java` ফাইল কখনো দেখেই না (ব্যতিক্রম single-file launcher,
  যা আগে মেমোরিতেই কম্পাইল করে নেয়)। `javac` সোর্সকে bytecode-এ কম্পাইল করে; JVM-এর JIT bytecode-কে মেশিন কোডে কম্পাইল
  করে।
* **ভাবা যে প্রতিটি অপারেটিং সিস্টেমের জন্য আলাদা `.class` লাগে।** লাগে না - লাগে প্রতিটি অপারেটিং সিস্টেমের জন্য আলাদা
  *JVM*, যা JDK installer আগেই আপনাকে দিয়ে দেয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। এডিটরে কোড উদাহরণটি বদলান, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **কোন অপারেটিং সিস্টেম?** system property `os.name` প্রিন্ট করুন। *প্রত্যাশিত:* JVM যে সিস্টেমে চলছে তার নাম, যেমন
   `Windows 11` বা `Linux` - একই bytecode প্রতিটি মেশিনে আলাদা উত্তর দেয়।
2. **যথেষ্ট আধুনিক তো?** `Runtime.version().feature() >= 17` ব্যবহার করে প্রিন্ট করুন চলমান JVM-এর feature version অন্তত
   17 কি না। *প্রত্যাশিত:* `true`।
3. **Class file version।** কিছু রান না করেই, "feature version-এর সাথে 44 যোগ" নিয়মটি দিয়ে Java 8, Java 11 ও Java 17-এর
   class file version বের করুন। *প্রত্যাশিত:* `52`, `55` এবং `61`।

এখন থেকে কোনো টুল "class file version 61.0" বা "65.0" নিয়ে অভিযোগ করলে আপনি মনে মনেই সংখ্যাটিকে জাভার version-এ
অনুবাদ করে নিতে পারবেন।

## ছোট অ্যাসাইনমেন্ট

আপনার যদি আগে থেকেই JDK ইনস্টল করা থাকে, একটি টার্মিনাল খুলে `java -version`, `javac -version` এবং `jshell` রান করুন।
jshell-এ টাইপ করুন `1 + 2`, `"java".toUpperCase()` এবং `Runtime.version()`, তারপর `/exit`। এখনো JDK না থাকলে এই তালিকাটি
রেখে দিন এবং পরের লেসন শেষ করেই এগুলো রান করুন। সবশেষে, এই পেজের দিকে না তাকিয়ে এক মিনিটের কম সময়ে JDK বনাম JRE বনাম
JVM মুখে ব্যাখ্যা করুন - এটি ইন্টারভিউয়ের একটি সত্যিকারের প্রশ্ন।

## সারসংক্ষেপ

* **JVM** bytecode রান করে: class loading, verification, interpretation, JIT compilation এবং garbage collection।
* **JRE** = JVM + standard library: জাভা প্রোগ্রাম *রান করার* জন্য যথেষ্ট।
* **JDK** = JRE + টুল (`javac`, `java`, `jar`, `jshell`...): ডেভেলপাররা এটিই ইনস্টল করেন।
* সোর্স (`.java`) একবার কম্পাইল হয়ে portable bytecode (`.class`) হয়; সেটি রান করতে প্রতিটি OS-এর নিজস্ব JVM আছে।
* Class file version 65 = Java 21; পুরোনো JVM-এ নতুন bytecode রান করলে `UnsupportedClassVersionError` আসে।
* এরপর: নিজের মেশিনে JDK 21 ইনস্টল করুন এবং টার্মিনাল থেকে আপনার প্রথম প্রোগ্রামটি রান করুন।
