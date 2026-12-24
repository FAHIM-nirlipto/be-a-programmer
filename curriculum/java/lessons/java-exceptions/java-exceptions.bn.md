---
title: Exception - try, catch আর finally
objectives:
  - Exception কী তা ব্যাখ্যা করা এবং stack trace ওপর থেকে নিচে পড়তে পারা।
  - try/catch, একাধিক catch ব্লক আর multi-catch দিয়ে exception সামলানো।
  - পরিষ্কার-পরিচ্ছন্নতার কাজে finally ব্যবহার করা এবং কখন চলে তা জানা।
  - সবচেয়ে পরিচিত runtime exception-গুলো চেনা এবং সম্ভব হলে আগেই ঠেকানো।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: Exception সরাসরি মিলে যাওয়া catch-এ লাফ দেয়, তাই "A" বাদ পড়ে। এরপর finally সবসময় চলে।
  - question: এটি কী প্রিন্ট করে?
    explanation: '"12a"-র জন্য parseInt NumberFormatException throw করে। catch ব্লকের পর প্রোগ্রাম স্বাভাবিকভাবে চলতে থাকে।'
  - question: Stack trace-এর কোন লাইনটি সাধারণত প্রথমে আপনার বাগের দিকে ইঙ্গিত করে?
    options:
      - "Trace-এর শেষ লাইন"
      - "আপনার নিজের কোডের (আপনার package / ক্লাস) প্রথম 'at' লাইন"
      - "java.base আছে এমন যেকোনো লাইন"
      - "Stack trace কখনো আপনার কোড দেখায় না"
    explanation: Trace-এর ওপরের অংশে থাকে exception কোথায় throw হয়েছে। JDK-র frame (java.base/...) এড়িয়ে নিজের ক্লাসের প্রথম frame-এ যান - সেখানেই খুঁজতে হবে।
  - question: একই try-তে `catch (Exception e)` কেন `catch (NumberFormatException e)`-এর পরে আসতে হবে?
    options:
      - "বর্ণানুক্রম মানা বাধ্যতামূলক"
      - "Parent type-এর catch আগে রাখলে সেটি সবই ধরে ফেলবে, নির্দিষ্ট catch-টি অপ্রাপ্য হবে - compile error"
      - "কিছু যায় আসে না"
      - "Exception শুধু finally-তে ধরা যায়"
    explanation: Catch ব্লক ওপর থেকে নিচে পরীক্ষা হয়। সাধারণ type-এর আগে নির্দিষ্ট exception type লিখুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: catch ব্লকের return মান প্রস্তুত হওয়ার পর কিন্তু মেথড আসলে ফেরার আগে finally চলে, তাই "checked" আগে প্রিন্ট হয়।
  - question: আপনি একটি text ফাইল থেকে 500টি সারি import করছেন, আর কয়েকটি সারিতে ভুল সংখ্যা আছে। শুধু সেগুলোই বাদ দিতে চান। try/catch কোথায় থাকা উচিত?
    options:
      - "পুরো লুপটিকে ঘিরে"
      - "লুপের ভেতরে, একটি সারির কাজ ঘিরে"
      - "শুধু main-এ, মেথড কল ঘিরে"
      - "লুপের পরে finally ব্লকে"
    explanation: Exception লুপের body থেকে বেরিয়ে গেলে পুরো লুপ শেষ হয়ে যায়। লুপের ভেতরে ধরলে পরের সারি process হতে পারে।
exercise:
  prompt: >
    প্রোগ্রামটি stdin থেকে একটি quantity পড়ে (টেস্ট ইনপুট `ten`)। Crash না করে `NumberFormatException` ধরুন এবং
    `Invalid quantity: ten` প্রিন্ট করুন। বৈধ সংখ্যার ক্ষেত্রে আগের মতোই `Quantity: <n>` প্রিন্ট করতে হবে।
  hint: parseInt লাইন আর println-কে try { ... }-এর ভেতরে নিন এবং catch (NumberFormatException e) { ... } যোগ করুন যা মূল টেক্সট সহ message প্রিন্ট করে।
---

## কেন এটা গুরুত্বপূর্ণ

আসল প্রোগ্রাম এক অগোছালো দুনিয়ার মুখোমুখি হয়: ব্যবহারকারী 10-এর বদলে "ten" টাইপ করে, ফাইল থাকে না, network কেটে যায়, database
বন্ধ থাকে, যে লিস্টে item থাকার কথা সেটি ফাঁকা। পরিকল্পনা না থাকলে একটি খারাপ ইনপুট পুরো প্রোগ্রাম crash করিয়ে দেয় - আর
server-এর ক্ষেত্রে তার মানে হতে পারে প্রতিটি ব্যবহারকারী error page দেখছে। **Exception** হলো Java-র "এখানে কিছু একটা গোলমাল
হয়েছে" জানানোর এবং প্রোগ্রামের সঠিক অংশকে কী করা হবে তা ঠিক করতে দেওয়ার উপায়। Stack trace দ্রুত পড়তে পারা আবার সবচেয়ে মূল্যবান
debugging দক্ষতাগুলোর একটি; চাকরিদাতারা স্পষ্টভাবেই এটি খোঁজেন।

## সহজ ব্যাখ্যা

**Exception** হলো অস্বাভাবিক ঘটনার বর্ণনা দেওয়া একটি অবজেক্ট, যা সমস্যা যেখানে ঘটে সেখানেই তৈরি ও **throw** হয়। Exception throw
হলে Java সাথে সাথে চলমান কোড থামিয়ে মিলে যাওয়া একটি **catch** ব্লক খোঁজে - প্রথমে বর্তমান মেথডে, তারপর যে মেথড তাকে কল করেছে
তাতে, এভাবে *call stack* ধরে ওপরে। কেউ না ধরলে প্রোগ্রাম বন্ধ হয়ে যায় এবং একটি **stack trace** প্রিন্ট হয়।

```java norun
try {
    // code that might fail
} catch (NumberFormatException e) {
    // runs only if that exception type (or a subclass) was thrown in the try block
} catch (ArithmeticException | NullPointerException e) {
    // multi-catch (Java 7+): one block for several unrelated types
} finally {
    // ALWAYS runs - after try, or after a catch - used for clean-up
}
```

* শুধু `try`-এর ভেতরের কোডই সুরক্ষিত। Exception throw হওয়ামাত্র `try` ব্লকের বাকি অংশ বাদ পড়ে।
* Catch ব্লক **ওপর থেকে নিচে** পরীক্ষা হয়; প্রথম মিলে যাওয়া type জেতে। সাধারণ type-এর আগে নির্দিষ্ট type রাখুন।
* কোনো catch ব্লক শেষ হলে পুরো try statement-এর **পর** থেকে execution চলতে থাকে।
* `finally` চলে try সফল হোক, exception ধরা পড়ুক, এমনকি try/catch `return` করলেও।

Exception-এর কাজের কিছু মেথড: `e.getMessage()` (বর্ণনা), `e.getClass().getSimpleName()` আর `e.printStackTrace()` (পুরো trace
standard error-এ প্রিন্ট করে)।

**যেসব runtime exception প্রায়ই দেখবেন:**

| Exception | সাধারণ কারণ |
|---|---|
| `NullPointerException` | `null`-এর ওপর মেথড বা ফিল্ড কল |
| `ArrayIndexOutOfBoundsException` | index `< 0` বা `>= length` |
| `StringIndexOutOfBoundsException` | `charAt` / `substring`-এ ভুল index |
| `ArithmeticException` | integer-কে শূন্য দিয়ে ভাগ (`5 / 0`) |
| `NumberFormatException` | `Integer.parseInt("abc")` |
| `ClassCastException` | অবৈধ downcast |
| `IllegalArgumentException` | মেথড কোনো argument প্রত্যাখ্যান করছে (এগুলো আপনি নিজে throw করেন) |
| `InputMismatchException` | `Scanner.nextInt()` টেক্সট পেল |

এর অনেকগুলো আসলে **বাগ**, যা ধরার বদলে *ঠেকানো* উচিত (`null` পরীক্ষা করুন, সীমা পরীক্ষা করুন)। ধরুন সেগুলো যেগুলো বাইরের জগতের
কারণে হয় - ব্যবহারকারীর খারাপ ইনপুট, ফাইল, network।

**Stack trace পড়া:**

```text
Exception in thread "main" java.lang.ArithmeticException: / by zero
	at Main.average(Main.java:4)
	at Main.main(Main.java:9)
```

প্রথম লাইন: exception-এর type আর message। তারপর call stack, **সবচেয়ে সাম্প্রতিক কল আগে**: exception ঘটেছে `Main.java`-র 4 নম্বর
লাইনে `average`-এ, যাকে 9 নম্বর লাইনে `main` কল করেছিল। ওপর থেকে শুরু করুন, JDK frame (`java.base/...`) এড়িয়ে যান, নিজের কোডের
প্রথম লাইনে যান।

## বাস্তব জীবনের উপমা

একটি রেস্তোরাঁর রান্নাঘর। রাঁধুনি (একটি মেথড) দেখলেন মাছ নষ্ট - অর্ডারটি আর চালিয়ে যাওয়া যাবে না। তিনি চুপচাপ যা-তা পরিবেশন করেন
না; হাত তুলে সমস্যাটি জোরে বলেন (exception throw করেন)। কাছের head chef যদি জানেন কী করতে হবে ("বদলে মুরগি দাও"), তিনি সামলান
(catch)। না হলে সমস্যা যায় manager-এর কাছে, আর কেউ না সামলালে অর্ডার বাতিল হয় এবং গ্রাহককে জানানো হয় (প্রোগ্রাম stack trace দিয়ে
থেমে যায়)। যা-ই ঘটুক, শিফট শেষে রাঁধুনি তাঁর জায়গা পরিষ্কার করেন - সেটাই `finally`।

## ছবিতে ব্যাখ্যা

```text
 main() কল করে loadOrder(), সে কল করে parseQuantity()   <- call stack নিচের দিকে বাড়ে

   main ------------------------------+  try { loadOrder(); } catch (NumberFormatException e) { ... }
     loadOrder ----------------+      |                       ^
       parseQuantity           |      |                       |  3. এখানে ধরা পড়ল, প্রোগ্রাম চলতে থাকে
         Integer.parseInt("x") |      |                       |
           NumberFormatException THROW --> 1. parseQuantity-তে ধরা হয়নি
                                       --> 2. loadOrder-এ ধরা হয়নি (ওপরে উঠতে থাকে)
```

## কোড উদাহরণ

```java
public class Main {

    static int parseQuantity(String text) {
        return Integer.parseInt(text.strip());      // may throw NumberFormatException
    }

    static int pricePerItem(int total, int quantity) {
        return total / quantity;                     // may throw ArithmeticException
    }

    static void processOrder(String quantityText, int total) {
        System.out.println("Processing '" + quantityText + "'");
        try {
            int qty = parseQuantity(quantityText);
            int each = pricePerItem(total, qty);
            System.out.println("  " + qty + " items at " + each + " tk each");
        } catch (NumberFormatException e) {
            System.out.println("  Not a number: " + e.getMessage());
        } catch (ArithmeticException e) {
            System.out.println("  Quantity cannot be zero");
        } finally {
            System.out.println("  (order log closed)");
        }
    }

    public static void main(String[] args) {
        processOrder("4", 1000);
        processOrder("four", 1000);
        processOrder("0", 1000);

        String[] names = {"Ana", null};
        for (String n : names) {
            if (n == null) {                         // prevent, don't catch, a NullPointerException
                System.out.println("Skipping missing name");
                continue;
            }
            System.out.println("Name length: " + n.length());
        }
        System.out.println("Program finished normally");
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `processOrder("4", 1000)` - parsing সফল, `1000 / 4 = 250`, কোনো exception নেই। Catch ব্লকগুলো বাদ যায়, আর `finally` তবুও log
   লাইনটি প্রিন্ট করে।
2. `processOrder("four", 1000)` - `parseQuantity`-এর *ভেতরে* `Integer.parseInt` `NumberFormatException` throw করে। ওই মেথডে কোনো
   try নেই, তাই exception **propagate** করে `processOrder`-এ পৌঁছায়, যেখানে প্রথম catch মিলে যায়। এর message
   `For input string: "four"`। দাম প্রিন্ট করার লাইনটিতে কখনো পৌঁছায় না। `finally` চলে।
3. `processOrder("0", 1000)` - parsing ঠিক আছে, কিন্তু `1000 / 0` `ArithmeticException: / by zero` throw করে। দ্বিতীয় catch
   সামলায়, তারপর `finally` চলে।
4. লুপে আমরা `NullPointerException` ধরার বদলে সহজ একটি পরীক্ষা দিয়ে *ঠেকাই*। NPE ধরলে সাধারণত একটি বাগ লুকিয়ে যায়।
5. প্রতিটি exception সামলানো হয়েছে বলে প্রোগ্রাম `Program finished normally` পর্যন্ত পৌঁছায়।

## আরেকটি উদাহরণ

একজন শিক্ষক `Rina:82` ধরনের লাইন থেকে নম্বর import করেন। কিছু লাইন ভাঙা। একটি খারাপ লাইন যেন import থামিয়ে না দেয়, আর শেষে
শিক্ষক একটি সারসংক্ষেপ চান।

```java
public class Main {

    static int readMark(String line) {
        String[] parts = line.split(":");
        int mark = Integer.parseInt(parts[1].strip());
        if (mark < 0 || mark > 100) {
            throw new IllegalArgumentException("out of range: " + mark);
        }
        return mark;
    }

    public static void main(String[] args) {
        String[] lines = {"Rina:82", "Karim:abc", "Sumi", "Nadia:140", "Tariq:67"};
        int total = 0;
        int ok = 0;
        for (String line : lines) {
            try {                                       // one try per line
                total += readMark(line);
                ok++;
            } catch (NumberFormatException e) {         // child type first
                System.out.println(line + " -> not a number");
            } catch (ArrayIndexOutOfBoundsException e) {
                System.out.println(line + " -> mark is missing");
            } catch (IllegalArgumentException e) {
                System.out.println(line + " -> " + e.getMessage());
            }
        }
        System.out.println("imported " + ok + " of " + lines.length + ", average " + (total / ok));
    }
}
```

এখানে নতুন যা আছে:

* `try` লুপের **ভেতরে**, তাই খারাপ লাইনের পর লুপ পরেরটিতে চলে যায়।
* `NumberFormatException` হলো `IllegalArgumentException`-এর subclass, তাই এটিকে আগে ধরতে হবে।
* `readMark` throw করলে `total += readMark(line)` কিছুই বদলায় না, আর `ok++`-ও বাদ পড়ে।
* প্রোগ্রামটি `Karim:abc -> not a number`, `Sumi -> mark is missing`, `Nadia:140 -> out of range: 140` আর
  `imported 2 of 5, average 74` প্রিন্ট করে।

## সাধারণ ভুলগুলো

* **Exception গিলে ফেলা।** `catch (Exception e) { }` সমস্যাকে চিরকালের জন্য লুকিয়ে ফেলে। অন্তত কী ঘটল তা log বা প্রিন্ট করুন -
  নয়তো একেবারেই ধরবেন না।
* **সবখানে `Exception` (বা `Throwable`) ধরা।** যেসব বাগ আপনি আশা করেননি সেগুলোও ধরা পড়ে যায়। যে নির্দিষ্ট type সামলাতে জানেন
  সেটিই ধরুন।
* **স্বাভাবিক control flow-তে exception ব্যবহার।** `ArrayIndexOutOfBoundsException` না আসা পর্যন্ত অ্যারেতে লুপ চালাবেন না;
  `length` ব্যবহার করুন।
* **ভুল catch ক্রম।** `catch (NumberFormatException e)`-এর আগে `catch (Exception e)` compile error
  ("exception has already been caught")।
* **Stack trace-এর শুধু শেষ লাইন পড়া।** উত্তর সাধারণত থাকে ওপরের লাইনে (type + message) আর *আপনার* কোডের প্রথম frame-এ।
  `Caused by:` অংশও দেখুন।
* **Floating-point-এ শূন্য দিয়ে ভাগ।** `5.0 / 0` throw করে না; `Infinity` দেয়। শুধু integer ভাগই throw করে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **একটি ধরুন।** `try`-এর ভেতরে `10 / 0` ভাগ করুন, `ArithmeticException` ধরে `e.getMessage()` প্রিন্ট করুন।
   *প্রত্যাশিত:* `/ by zero`।
2. **লাইনের ক্রম।** try ব্লকে `try` প্রিন্ট করুন, তারপর দুই element-এর অ্যারের index 3 access করুন, handler-এ `catch` আর
   `finally`-তে `finally` প্রিন্ট করুন। *প্রত্যাশিত:* তিন লাইনে `try`, `catch`, `finally`।
3. **ভালোগুলোর যোগফল।** `{"5", "x", "7"}`-এর ওপর লুপ চালান, প্রতিটি নিজের try-তে parse করে বৈধ সংখ্যাগুলো যোগ করুন।
   *প্রত্যাশিত:* `12`।

কোনো অনুশীলনে অবাক হলে `e.printStackTrace()` কল করে trace ওপর থেকে পড়ুন।

## ছোট অ্যাসাইনমেন্ট

একটি "নিরাপদ calculator" লিখুন যা একটি String অ্যারে থেকে `12 / 4`, `7 * x` বা `5 / 0`-এর মতো লাইন পড়ে (ইনপুটের অনুকরণ)।
প্রতিটি লাইন তিন ভাগে ভাগ করুন, দুটো সংখ্যা parse করুন, operator প্রয়োগ করে ফলাফল প্রিন্ট করুন। অন্তত এগুলো সামলান:
সংখ্যা নয় এমন operand (`NumberFormatException`), শূন্য দিয়ে ভাগ (`ArithmeticException`), অজানা operator (নিজে
`IllegalArgumentException` throw করে ধরুন), এবং অংশ কম থাকা লাইন (`ArrayIndexOutOfBoundsException` - অথবা আরও ভালো, অ্যারের
length পরীক্ষা করে ঠেকান)। প্রতিটি লাইনের জন্য একটি পরিষ্কার আউটপুট লাইন দিতে হবে, আর প্রোগ্রাম কখনো crash করবে না।

## সারসংক্ষেপ

* Exception হলো কিছু ভুল হলে throw হওয়া একটি অবজেক্ট; ধরা না পড়া পর্যন্ত call stack ধরে ওপরে ওঠে।
* `try` কোড সুরক্ষিত করে, `catch` নির্দিষ্ট type সামলায় (সবচেয়ে নির্দিষ্টটি আগে, multi-catch-এ `|`), `finally` সবসময় চলে।
* Stack trace ওপর থেকে পড়ুন: type, message, তারপর নিজের কোডের প্রথম frame।
* বাগ-ধরনের exception (null, সীমা) পরীক্ষা দিয়ে ঠেকান; বাইরের জগতের কারণে হওয়া exception ধরুন।
* কখনো নীরবে exception গিলে ফেলবেন না।
* এরপর: checked বনাম unchecked exception, `throws`, custom exception আর try-with-resources।
