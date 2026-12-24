---
title: Hello World, লাইন ধরে ধরে
objectives:
  - Hello World প্রোগ্রামের প্রতিটি শব্দ - class, main, static, void, String[] args - ব্যাখ্যা করতে পারবেন।
  - println, print ও printf দিয়ে লেখা প্রিন্ট করতে পারবেন।
  - Scanner দিয়ে কীবোর্ড থেকে ইনপুট পড়তে পারবেন।
  - compile error-এর মেসেজ পড়ে তা ঠিক করতে পারবেন।
quiz:
  - question: এটি কী প্রিন্ট করবে?
    explanation: print নতুন লাইন যোগ করে না, তাই তিনটি অংশই একই লাইনে থাকে।
  - question: JVM কোন লাইনটিকে প্রোগ্রাম শুরুর জায়গা (entry point) হিসেবে খোঁজে?
    options:
      - "public class Main {"
      - "public static void main(String[] args) {"
      - "import java.util.Scanner;"
      - "System.out.println(...);"
    explanation: JVM ঠিক এই signature-এর main মেথডটি কল করে প্রোগ্রাম শুরু করে।
  - question: "compiler বলছে \"';' expected\"। প্রথমে কী করবেন?"
    options:
      - "JDK আবার ইনস্টল করব"
      - "মেসেজের লাইন নম্বরটি দেখে ওই লাইনের (বা আগের লাইনের) শেষটা পরীক্ষা করব"
      - "পুরো ফাইল মুছে নতুন করে শুরু করব"
      - "ফাইলের শেষে আরও কয়েকটা curly brace যোগ করব"
    explanation: compile error ফাইল ও লাইন বলে দেয়। বাদ পড়া semicolon সাধারণত রিপোর্ট করা লাইনের শেষেই থাকে।
  - question: এটি কী প্রিন্ট করবে?
    explanation: "%s-এর জায়গায় বসে String, %d-এর জায়গায় int, আর %n হলো সব প্ল্যাটফর্মে নিরাপদ নতুন লাইন।"
  - question: এটি কী প্রিন্ট করবে?
    explanation: String-এর ভেতরে \" মানে আসল double quote, আর \n মানে লাইন ভাঙা।
  - question: "একটি প্রোগ্রাম `in.nextInt()` দিয়ে বয়স পড়ে, তারপর `in.nextLine()` দিয়ে নাম পড়ে, কিন্তু নাম সবসময় ফাঁকা থাকে। কেন?"
    options:
      - "nextLine() শুধু সংখ্যার জন্য কাজ করে"
      - "nextInt() লাইন ভাঙাটি রেখে গিয়েছিল, আর nextLine() সেই লাইনের ফাঁকা বাকি অংশটুকু পড়েছে"
      - "Scanner শুধু একবারই ব্যবহার করা যায়"
      - "নাম বড় হাতের অক্ষরে লিখতে হয়"
    explanation: nextInt() শুধু সংখ্যাটুকু নেয়। নাম পড়ার আগে একবার in.nextLine() কল করে পড়ে থাকা লাইন ভাঙাটি সরিয়ে দিন।
exercise:
  prompt: >
    প্রোগ্রামটি standard input থেকে একটি নাম পড়ে (ইনপুট `Nadia`)। এমনভাবে ঠিক করুন যাতে `Hello, Nadia!` এবং পরের
    লাইনে `Welcome to Java.` প্রিন্ট হয়। এখন সে নামটি উপেক্ষা করছে।
  hint: + দিয়ে লেখা আর ভেরিয়েবল জুড়ুন, যেমন "Hello, " + name + "!"। তারপর আরেকটি println যোগ করুন।
---

## কেন এটা গুরুত্বপূর্ণ

Hello World একটা ঐতিহ্য, তবে একটা পরীক্ষাও বটে: এর প্রতিটি শব্দ বুঝিয়ে বলতে পারলে ধরে নেওয়া যায় আপনি জাভা
প্রোগ্রামের গঠন বোঝেন। পরে আপনি যত Spring Boot সার্ভিস বানাবেন, সবই একটি `main` মেথড থেকেই শুরু হয়, ক্লাসের ভেতরেই
থাকে, আর output stream-এই log প্রিন্ট করে। এখানে যে অভ্যাসগুলো গড়বেন - compiler-এর মেসেজ পড়া, brace মেলানো, নাম হুবহু
লেখা - সেগুলোই পরে আপনাকে দ্রুত করবে।

## সহজ ব্যাখ্যা

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
```

বাইরে থেকে ভেতরের দিকে পড়ুন:

| অংশ | মানে |
|---|---|
| `public class Main` | `Main` নামে একটি ক্লাস ঘোষণা করে, যা সবাই ব্যবহার করতে পারে। ফাইলের নাম হতে হবে `Main.java`। |
| `{ ... }` | curly brace একটি ব্লকের শুরু ও শেষ বোঝায় - এখানে ক্লাসের বডি। |
| `public` | মেথডটি ক্লাসের বাইরে থেকে কল করা যায় (JVM-এর এটা দরকার)। |
| `static` | মেথডটি ক্লাসের নিজের, তাই আগে কোনো অবজেক্ট না বানিয়েই JVM এটি কল করতে পারে। |
| `void` | মেথডটি কিছু ফেরত দেয় না। |
| `main` | বিশেষ একটি নাম, প্রোগ্রাম শুরু করতে JVM যা খোঁজে। |
| `String[] args` | command-line argument, টেক্সট মানের একটি অ্যারে হিসেবে। প্রায়ই ব্যবহার হয় না। |
| `System.out.println(...)` | মানটি প্রিন্ট করে, তারপর লাইন ভাঙে। |
| `;` | একটি statement শেষ করে, যেমন দাঁড়ি বাক্য শেষ করে। |

প্রিন্ট করার তিনটি উপায়:

* `System.out.println(x)` - প্রিন্ট করে নতুন লাইনে চলে যায়।
* `System.out.print(x)` - প্রিন্ট করে একই লাইনে থাকে।
* `System.out.printf("%s has %d points%n", name, points)` - একটি *format* অনুযায়ী প্রিন্ট করে: `%s` টেক্সট, `%d`
  পূর্ণসংখ্যা, `%.2f` দশমিকের পর দুই ঘর, `%n` নতুন লাইন।

প্রোগ্রামের প্রায়ই **ইনপুট** লাগে। এই একাডেমিতে ইনপুট আসে *standard input* (stdin) দিয়ে, আর সবচেয়ে সহজ reader হলো
`Scanner`:

```java norun
import java.util.Scanner;              // at the top of the file

Scanner in = new Scanner(System.in);   // a reader attached to the keyboard / stdin
String line = in.nextLine();           // read a whole line of text
int number = in.nextInt();             // read the next whole number
```

**কমেন্ট** হলো মানুষের জন্য লেখা নোট, compiler এগুলো উপেক্ষা করে: `// one line` অথবা `/* several lines */`।

## বাস্তব জীবনের উপমা

জাভা প্রোগ্রাম অনেকটা খামে ভরা চিঠির মতো। ক্লাস হলো নাম লেখা খাম (`Main`) - ডাকঘর (JVM) এমন খাম নেয় না যার নাম
ঠিকানার লেবেলের (ফাইলের নাম) সঙ্গে মেলে না। `main` মেথড হলো চিঠির প্রথম লাইন, যেখান থেকে পাঠক সবসময় পড়া শুরু করে।
প্রতিটি statement একটি বাক্য, যা দাঁড়ি (semicolon) দিয়ে শেষ হয়। curly brace হলো একটি অনুচ্ছেদকে ঘিরে রাখা বন্ধনী -
খুলে বন্ধ করতে ভুলে গেলে পাঠক বুঝতে পারে না অনুচ্ছেদটা কোথায় শেষ।

## ছবিতে ব্যাখ্যা

```text
 Main.java
 +--------------------------------------------------+
 | public class Main {              <- class opens  |
 |   public static void main(String[] args) {       |
 |      statement 1;               <- runs first    |
 |      statement 2;               <- then this     |
 |   }                             <- main closes   |
 | }                               <- class closes  |
 +--------------------------------------------------+
   statements run top to bottom, one after another
```

## কোড উদাহরণ

```java
public class Main {
    public static void main(String[] args) {
        // A tiny "profile card" printed three different ways
        String name = "Tanvir";
        int lessonsDone = 4;
        double hoursStudied = 6.5;

        System.out.println("=== Profile ===");
        System.out.print("Name: ");
        System.out.println(name);
        System.out.println("Lessons done: " + lessonsDone);
        System.out.printf("Hours studied: %.1f%n", hoursStudied);
        System.out.printf("%s averages %.2f hours per lesson%n", name, hoursStudied / lessonsDone);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. JVM `Main` ক্লাস লোড করে `main` কল করে।
2. কমেন্টের লাইনটি পুরোপুরি বাদ যায়।
3. তিনটি ভেরিয়েবল তৈরি হয়: একটি `String`, একটি `int` ও একটি `double`।
4. `println("=== Profile ===")` শিরোনাম প্রিন্ট করে লাইন ভাঙে।
5. `print("Name: ")` লাইন না ভেঙেই প্রিন্ট করে, তাই পরের `println(name)` একই লাইনে চলতে থাকে: `Name: Tanvir`।
6. `"Lessons done: " + lessonsDone` টেক্সট আর সংখ্যা জুড়ে দেয় → `Lessons done: 4`।
7. `printf("Hours studied: %.1f%n", hoursStudied)` `%.1f`-এর জায়গায় দশমিকের পর এক ঘরে সাজানো `6.5` বসায়।
8. শেষ `printf`-এ দুটো placeholder আছে, যা ক্রম অনুযায়ী ভরা হয়: `%s` ← `name`, `%.2f` ← `6.5 / 4 = 1.625`, যা
   round হয়ে হয় `1.63`।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা একটি profile card প্রিন্ট করেছি। দোকানের রসিদ প্রিন্ট করা তার চেয়ে কঠিন: কলামগুলো সোজা থাকতে হবে,
আর কিছু লাইনে টেক্সটের ভেতরে quote চিহ্ন লাগবে। `printf` দুটোই পারে।

```java
public class Main {
    public static void main(String[] args) {
        String shop = "Nila Store";
        int penCount = 3;
        double penPrice = 12.5;
        int bookCount = 1;
        double bookPrice = 180;

        System.out.println("Welcome to \"" + shop + "\"");
        System.out.println("--------------------");
        System.out.printf("%-8s %2d %8.2f%n", "Pen", penCount, penCount * penPrice);
        System.out.printf("%-8s %2d %8.2f%n", "Notebook", bookCount, bookCount * bookPrice);
        System.out.println("--------------------");
        System.out.printf("%-11s %8.2f%n", "Total", penCount * penPrice + bookCount * bookPrice);
        System.out.println("Thank you!\nCome again.");
    }
}
```

এখানে নতুন যা আছে:

* **format-এ প্রস্থ (width)।** `%-8s` টেক্সটকে 8 অক্ষর জায়গায় বাঁ দিকে সাজিয়ে প্রিন্ট করে; `%2d` আর `%8.2f` সংখ্যাকে
  ডান দিকে সাজায়। এ কারণেই কলামগুলো সোজা থাকে।
* **Escape sequence।** `\"` String-এর ভেতরে একটি double quote বসায়, আর `\n` String-এর মাঝখানেই লাইন ভাঙে।
* **argument হিসেবে হিসাব।** `penCount * penPrice` আগে হিসাব হয়, তারপর format হয়।
* আউটপুট হলো `Welcome to "Nila Store"`, একটি ড্যাশের লাইন, `Pen       3    37.50`, `Notebook  1   180.00`, একটি
  ড্যাশের লাইন, `Total         217.50`, `Thank you!` এবং `Come again.`।

## সাধারণ ভুলগুলো

compile error আপনার বন্ধু - এগুলো সঠিক ফাইল ও লাইন দেখিয়ে দেয়। এই পর্যায়ে সবচেয়ে বেশি যেগুলো দেখা যায়:

* **semicolon বাদ পড়া** → `error: ';' expected`। রিপোর্ট করা লাইনের শেষে `;` যোগ করুন।
* **বন্ধ না করা String** → `error: unclosed string literal`। প্রতিটি `"`-এর জুড়ি একই লাইনে থাকতে হবে।
* **বড়-ছোট হাতের অক্ষরে ভুল** → `error: package system does not exist`। এটি `System`, বড় হাতের S দিয়ে। জাভা সব
  জায়গায় case-sensitive: `String`, `Main`, `println`।
* **brace বাদ পড়া** → `error: reached end of file while parsing`। আপনার `{` আর `}` গুনে দেখুন; ভালো indentation
  থাকলে সহজেই চোখে পড়ে।
* **import ছাড়া Scanner ব্যবহার** → `error: cannot find symbol ... class Scanner`। ফাইলের ওপরে
  `import java.util.Scanner;` যোগ করুন।
* **`nextInt()` আর `nextLine()` মিশিয়ে ফেলা** - `nextInt()`-এর পর লাইন ভাঙাটি তখনও অপেক্ষায় থাকে, তাই পরের
  `nextLine()` ফাঁকা String ফেরত দেয়। সেটি খেয়ে ফেলতে বাড়তি একটি `in.nextLine()` কল করুন, অথবা সবই `nextLine()` দিয়ে
  পড়ে `Integer.parseInt(...)` দিয়ে রূপান্তর করুন।

```java norun
public class Main {
    public static void main(String[] args) {
        System.out.println("Hi")      // error: ';' expected
        system.out.println("there");  // error: package system does not exist
    }
}
```

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখে প্রত্যাশিত ফলাফলের সঙ্গে মিলিয়ে দেখুন।

1. **তিন লাইন।** তিনটি `println` দিয়ে আপনার শহর, দেশ এবং `Bye` শব্দটি প্রিন্ট করুন, তারপর `\n` ব্যবহার করে একটিমাত্র
   `println` দিয়ে একই ফল আনুন। *প্রত্যাশিত:* দুইবারই একই তিনটি লাইন।
2. **দাম format করুন।** একটি `double`-এ `99.5` রেখে `printf` দিয়ে এমনভাবে প্রিন্ট করুন যাতে দশমিকের পর দুই ঘর আসে।
   *প্রত্যাশিত:* `Price: 99.50`।
3. **দুটি ইনপুট যোগ করুন।** `Scanner` দিয়ে দুটি পূর্ণসংখ্যা পড়ুন (ইনপুট দিন `7` ও `5`) এবং যোগফল প্রিন্ট করুন।
   *প্রত্যাশিত:* `Sum: 12`।

3 নম্বরে `12`-এর বদলে `75` এলে বুঝবেন আপনি সংখ্যা যোগ না করে String জুড়ে ফেলেছেন - আগে সংখ্যা দুটো যোগ করুন।

## ছোট অ্যাসাইনমেন্ট

এমন একটি প্রোগ্রাম লিখুন যা stdin থেকে দুটি লাইন পড়ে: একজনের নাম আর তার প্রিয় programming language। এ রকম তিন
লাইনের একটি "badge" প্রিন্ট করুন:

```text
+----------------------+
| Nadia loves Java     |
+----------------------+
```

নিখুঁত alignment নিয়ে এখনই ভাবার দরকার নেই। এরপর প্রোগ্রামটি ইচ্ছে করে তিনভাবে ভাঙুন (একটি semicolon মুছুন, `System`
ভুল বানানে লিখুন, একটি closing brace মুছুন), প্রতিটি সংস্করণ compile করুন এবং error মেসেজটি তার কারণের পাশে লিখে রাখুন।
ঠান্ডা মাথায় error পড়তে পারা একজন developer-এর মূল দক্ষতাগুলোর একটি।

## সারসংক্ষেপ

* প্রতিটি জাভা প্রোগ্রাম একটি ক্লাসের ভেতরে থাকে; JVM শুরু করে `public static void main(String[] args)` থেকে।
* statement শেষ হয় `;` দিয়ে, ব্লক থাকে `{ }`-এর ভেতরে, আর জাভা case-sensitive।
* `println` লাইন ভাঙে, `print` ভাঙে না, `printf` `%s`, `%d`, `%.2f`, `%n` দিয়ে format করে।
* `Scanner` `System.in` থেকে ইনপুট পড়ে; `import java.util.Scanner;` দিতে ভুলবেন না।
* compile error ফাইল, লাইন ও একটি মেসেজ দেয় - কিছু বদলানোর আগে সেগুলো পড়ুন।
* এরপর: ভেরিয়েবল ও data type - প্রোগ্রাম মান মনে রাখতে যে বাক্সগুলো ব্যবহার করে।
