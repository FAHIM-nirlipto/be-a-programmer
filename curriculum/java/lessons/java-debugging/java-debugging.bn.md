---
title: "জাভা ডিবাগিং"
objectives:
  - "জাভার stack trace পড়া - exception type, message, top frame, \"Caused by\" - এবং তার মধ্যে নিজের কোড খুঁজে বের করা।"
  - "IntelliJ IDEA বা VS Code এ line breakpoint ও conditional breakpoint বসানো।"
  - "step over, step into, step out এবং resume দিয়ে execution অনুসরণ করা।"
  - "Variables pane, watch আর Evaluate Expression দিয়ে state পরীক্ষা করা।"
quiz:
  - question: একটি stack trace এ সাধারণত কোন লাইন জানায় exception কোথায় ছোড়া হয়েছে?
    options:
      - "একেবারে নিচের শেষ 'at' লাইন"
      - "exception message এর ঠিক নিচের প্রথম 'at' লাইন"
      - "যে লাইনে java.base আছে"
      - "Main লেখা যেকোনো লাইন"
    explanation: top frame হলো সেই মেথড যা exception ঘটার সময় চলছিল। নিচের frame গুলো তার caller।
  - question: আপনি `total = calculate(items);` লাইনে থেমে আছেন। calculate এর ভেতরে কী ঘটে তা দেখতে চান। কোন action?
    options: ["Step over", "Step into", "Step out", "Resume"]
    explanation: Step into ডাকা মেথডের ভেতরে ঢোকে। Step over calculate কে পুরো চালিয়ে পরের লাইনে থামত।
  - question: একটি লুপ 10,000 বার চলে, আর বাগটি দেখা দেয় কেবল যখন customer id 7342। সবচেয়ে ভালো হাতিয়ার কোনটি?
    options:
      - "সাধারণ একটি breakpoint দিয়ে 7342 বার resume চাপা"
      - "customer.getId() == 7342 শর্ত সহ একটি conditional breakpoint"
      - "লুপের ভেতরে System.exit যোগ করা"
      - "IDE restart করা"
    explanation: conditional breakpoint কেবল তখনই থামায় যখন তার boolean expression true হয়।
  - question: "এই কোডটি একটি exception ছোড়ে। exception টির simple class name কী?"
    explanation: "split এক এলিমেন্টের অ্যারে ফেরত দেয়, তাই index 1 নেই। message হতো 'Index 1 out of bounds for length 1'।"
  - question: "একটি trace এ `IllegalStateException: Could not load config` এর পরে `Caused by: java.nio.file.NoSuchFileException: app.yml` দেখা যাচ্ছে। root cause কী?"
    options:
      - "IllegalStateException"
      - "app.yml ফাইলটি নেই (সবচেয়ে গভীর Caused by)"
      - "JVM এর একটি বাগ"
      - "stack অনেক ছোট"
    explanation: মোড়ানো exception গুলো মূল সমস্যাটি সবার শেষে দেখায়। root cause পেতে সবচেয়ে গভীর Caused by পর্যন্ত পড়ে যান।
  - question: "এই কোডে কোনো exception নেই, কিন্তু একটি লজিক বাগ আছে। এটি কী প্রিন্ট করে?"
    explanation: passed / total হলো integer division, তাই গুণের আগেই 3 / 4 হয় 0। debugger এ passed / total evaluate করলেই সাথে সাথে 0 দেখা যায়। লিখুন passed * 100.0 / total।
  - question: একটি NullPointerException কোনো framework এর অনেক গভীরে ধরা হয় এবং log এ কেবল একটি অস্পষ্ট বার্তা আসে। ঠিক যে লাইনে সেটি ছোড়া হয় সেখানে প্রোগ্রাম কীভাবে থামাবেন?
    options:
      - "main এর প্রথম লাইনে line breakpoint বসিয়ে ব্যর্থ হওয়া পর্যন্ত step over করা"
      - "NullPointerException এর জন্য exception breakpoint সেট করে debug mode এ চালানো"
      - "null এর জন্য একটি watch যোগ করা"
      - "-Xss দিয়ে stack size বাড়ানো"
    explanation: exception পরে ধরা হলেও exception breakpoint ছোড়ার মুহূর্তেই থামিয়ে দেয়, আর তখন সব local ভেরিয়েবল পরীক্ষার জন্য হাতে থাকে।
exercise:
  prompt: >
    এই প্রোগ্রামের কাজ যেসব ছাত্রের স্কোর অনুপস্থিত নয় (-1 মানে অনুপস্থিত) তাদের গড় স্কোর প্রিন্ট করা। দেওয়া ডেটার জন্য
    সঠিক আউটপুট `average=80.0`। এটি ক্র্যাশ করে অথবা ভুল মান প্রিন্ট করে। debugger এর মতো করে কোডটি পড়ুন - প্রতি iteration এ
    কোন ভেরিয়েবল বদলায়? - এবং বাগ(গুলো) ঠিক করুন।
  hint: দুটি বাগ। অ্যারের দৈর্ঘ্যের সাথে লুপের শর্ত মিলিয়ে দেখুন, আর দেখুন count কখন বাড়ছে।
---

## কেন এটা গুরুত্বপূর্ণ

পেশাদার developer নতুন কোড লেখার চেয়ে কোড পড়া ও ডিবাগ করায় বেশি সময় দেন। যে junior একটি বাগে পুরো বিকেল হারান আর যিনি
পনেরো মিনিটে ঠিক করেন, তাঁদের পার্থক্য সাধারণত বুদ্ধি নয় - পদ্ধতি। বেশিরভাগ কাজ করে দুটি দক্ষতা: JVM যে **stack trace**
আপনাকে আগেই দিয়েছে তা পড়া, আর অনুমান করে সর্বত্র `println` বসানোর বদলে **debugger** দিয়ে প্রোগ্রাম থামিয়ে ভেতরটা দেখা। প্রতিটি
জাভা IDE তে debugger আছে; এই লেসন শেখায় কীভাবে সেটি উদ্দেশ্য নিয়ে ব্যবহার করবেন।

## সহজ ব্যাখ্যা

### Stack trace পড়া

কোনো exception ধরা না হলে JVM একটি **stack trace** প্রিন্ট করে:

```text
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.length()" because "name" is null
	at com.school.StudentService.initials(StudentService.java:18)
	at com.school.StudentService.report(StudentService.java:11)
	at com.school.Main.main(Main.java:7)
```

এই ক্রমে পড়ুন:

1. **Exception type** - `NullPointerException`। type একাই প্রায়ই বাগের শ্রেণি জানিয়ে দেয়।
2. **Message** - Java 14 থেকে *helpful NullPointerException message* ভেরিয়েবলের নামও বলে দেয় (`"name" is null`)।
3. **Top frame** - প্রথম `at` লাইন: ঠিক কোন ফাইলের কোন লাইনে ঘটেছে (`StudentService.java:18`)।
4. **Caller** - নিচের প্রতিটি লাইন হলো উপরেরটিকে যে মেথড ডেকেছিল। ভুল মানটি *কেন* এল তা বোঝা পর্যন্ত নিচে যেতে থাকুন।
5. **`Caused by:`** - একটি exception আরেকটিকে মুড়িয়ে দিলে মূলটি নিচে থাকে। **সবচেয়ে গভীর** `Caused by` সাধারণত root cause।
6. **আপনার কোড বনাম library কোড** - বড় trace এ (Spring, Hibernate) `org.springframework`, `jdk.internal` ইত্যাদির frame
   এড়িয়ে *আপনার* প্যাকেজের প্রথম frame টি খুঁজুন।

### debugger ব্যবহার

**breakpoint** হলো একটি লাইনে দেওয়া চিহ্ন: execution সেখানে পৌঁছালে প্রোগ্রাম **থেমে যায়** (IntelliJ এ লাইন নম্বরের পাশের
gutter এ ক্লিক করে bug আইকন / *Debug* দিয়ে চালু করুন; Java extension pack সহ VS Code এ লাইন নম্বরের বামে ক্লিক করে F5 চাপুন)।
থেমে থাকা অবস্থায় execution আপনার হাতে:

| Action | IntelliJ | VS Code | কী করে |
|---|---|---|---|
| Step over | F8 | F10 | বর্তমান লাইনটি পুরো চালিয়ে পরের লাইনে থামে |
| Step into | F7 | F11 | এই লাইনে ডাকা মেথডের ভেতরে ঢোকে |
| Step out | Shift+F8 | Shift+F11 | বর্তমান মেথড শেষ করে caller এ থামে |
| Resume | F9 | F5 | পরের breakpoint পর্যন্ত চলে |

আর state পরীক্ষা করেন:

* **Variables pane** - বর্তমান frame এর প্রতিটি local ভেরিয়েবল ও field, অবজেক্টগুলো খুলে দেখা যায়।
* **Watches** - আপনার pin করা expression (যেমন `order.getItems().size()`), প্রতিটি pause এ আবার হিসাব হয়।
* **Evaluate Expression** (IntelliJ এ Alt+F8, VS Code এ Debug Console) - যেকোনো জাভা expression এখনই চালান।
* **Frames / call stack pane** - stack trace এর জীবন্ত রূপ; কোনো frame এ ক্লিক করলে তার ভেরিয়েবল দেখা যায়।
* **Conditional breakpoint** - breakpoint এ right-click করে `i == 7342` এর মতো শর্ত দিন; শর্ত true হলেই কেবল থামবে।
* **Exception breakpoint** - যেকোনো `NullPointerException` (বা অন্য type) ছোড়া হওয়ামাত্র থামে।

## বাস্তব জীবনের উপমা

stack trace হলো দুর্ঘটনার পর উদ্ধার করা flight recorder: বিমানটি ঠিক কোথায় ছিল এবং কোন নির্দেশগুলো সেখানে নিয়ে গেল তা
বলে দেয়। debugger হলো pause বোতামওয়ালা flight simulator: আপনি উড্ডয়নটি আবার চালান, সমস্যার ঠিক আগে থামিয়ে দেন, প্রতিটি
dial (ভেরিয়েবল ও watch) দেখেন, আর এক সেকেন্ড করে এগোন (step over) অথবা একটি system খুলে বিস্তারিত পরীক্ষা করেন (step into)।

## ছবিতে ব্যাখ্যা

```text
 Stack trace (উপর থেকে নিচে পড়ুন)          Debugger session
 NullPointerException: "name" is null     Main.java:7   report(list)      <- breakpoint
   at StudentService.initials(:18)  <- এখানে    F7 step into
   at StudentService.report(:11)    <- এটি ডেকেছে  StudentService.java:11  initials(s.name())
   at Main.main(:7)                 <- ওটি ডেকেছে   F7 step into
                                          StudentService.java:18  name.length()
                                          Variables: name = null   <- পাওয়া গেল
```

## কোড উদাহরণ

প্রোগ্রামটি চালান: বাস্তব trace পড়ার অনুশীলনের জন্য এটি ইচ্ছা করেই exception ছোড়ে। তারপর IDE তে পেস্ট করে
`String first = parts[0];` লাইনে breakpoint দিন, *Debug* দিয়ে চালু করে প্রতিটি ছাত্রের উপর দিয়ে step করুন।

```java
import java.util.*;

public class Main {
    static String initials(String fullName) {
        String[] parts = fullName.trim().split(" ");
        String first = parts[0];
        String last = parts[1];                       // fails for single names
        return "" + first.charAt(0) + last.charAt(0);
    }

    static List<String> report(List<String> names) {
        List<String> result = new ArrayList<>();
        for (String n : names) {
            result.add(initials(n));
        }
        return result;
    }

    public static void main(String[] args) {
        List<String> names = List.of("Ayesha Khan", "Rahim Uddin", "Mim");
        try {
            System.out.println(report(names));
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Caught: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            StackTraceElement top = e.getStackTrace()[0];
            System.out.println("Top frame: " + top.getMethodName() + " line " + top.getLineNumber());
        }
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `report` তিনটি নামের উপর লুপ চালিয়ে প্রতিটির জন্য `initials` ডাকে। প্রথম দুটি কাজ করে।
2. `"Mim"` এর ক্ষেত্রে `split(" ")` **এক** এলিমেন্টের অ্যারে ফেরত দেয়, তাই `parts[1]` ছোড়ে
   `ArrayIndexOutOfBoundsException: Index 1 out of bounds for length 1`।
3. catch ব্লক exception এর simple name ও message প্রিন্ট করে, তারপর **top frame** - মেথড `initials`, ফাইলের 7 নম্বর লাইন।
   uncaught trace এর প্রথম `at` লাইন ঠিক এটাই দেখাত।
4. `String first = parts[0];` এ breakpoint থাকলে প্রথম pause এ Variables pane এ দেখা যায় `fullName = "Ayesha Khan"` আর
   `parts = ["Ayesha", "Khan"]`। `"Mim"` এ পৌঁছাতে দুইবার Resume (F9) দিন - অথবা আরও ভালো, `parts.length < 2` দিয়ে
   conditional breakpoint বানান, তাহলে কেবল খারাপ ইনপুটেই থামবে।
5. Frames pane এ `report` এ ক্লিক করলে লুপ ভেরিয়েবল `n`, আর `main` এ পুরো লিস্ট দেখা যায় - জীবন্ত call stack।
6. `parts.length` এ একটি watch যোগ করুন, আর Evaluate Expression এ `fullName.contains(" ")` চালিয়ে কোড টাইপ করার আগেই একটি
   সমাধানের ধারণা যাচাই করুন।
7. সমাধান: এক শব্দের নাম সামলান, যেমন `parts.length == 1` হলে শুধু প্রথম অক্ষরটি ফেরত দিন।

## আরেকটি উদাহরণ

প্রথম উদাহরণে ছিল একটি মাত্র exception সহ ছোট trace। বাস্তব সার্ভিসে error সাধারণত **মোড়ানো** থাকে: নিচু স্তরের একটি
exception ধরে ব্যবসায়িক বার্তা দিয়ে আবার ছোড়া হয়। এই উদাহরণ এমন একটি শিকল তৈরি করে, তারপর আপনি `Caused by` অংশ যেভাবে পড়েন
সেভাবে বাইরে থেকে root cause পর্যন্ত হেঁটে যায়।

```java
public class Main {
    static int parseFee(String text) {
        return Integer.parseInt(text.trim());
    }

    static int loadFee(String student, String text) {
        try {
            return parseFee(text);
        } catch (NumberFormatException e) {
            throw new IllegalStateException("Could not load fee for " + student, e);   // keep the cause
        }
    }

    static void printChain(Throwable t) {
        String label = "Error";
        while (t != null) {
            StackTraceElement top = null;
            for (StackTraceElement frame : t.getStackTrace()) {
                if (frame.getClassName().equals("Main")) { top = frame; break; }   // first frame of OUR code
            }
            System.out.println(label + ": " + t.getClass().getSimpleName() + " in " + top.getMethodName());
            System.out.println("  message: " + t.getMessage());
            label = "Caused by";
            t = t.getCause();
        }
    }

    public static void main(String[] args) {
        try {
            loadFee("Mim", "1,500");
        } catch (IllegalStateException e) {
            printChain(e);
        }
    }
}
```

এখানে নতুন যা আছে:

* দ্বিতীয় আর্গুমেন্ট হিসেবে `e` পাঠালে মূল exception টি থেকে যায়। না পাঠালে `Caused by` অংশটি, আর তার সাথে আসল কারণটি, হারিয়ে
  যায়।
* root cause এর top frame থাকে `java.base` এর ভেতরে (সংখ্যা parse করার কোড), তাই আমরা **আমাদের** ক্লাসের প্রথম frame খুঁজি -
  Spring trace এ যা চোখে করেন।
* আউটপুট হলো `Error: IllegalStateException in loadFee`, `message: Could not load fee for Mim`,
  `Caused by: NumberFormatException in parseFee` এবং `message: For input string: "1,500"` (প্রতিটি message লাইন দুটি স্পেস
  ভেতরে সরানো)।
* root cause ঠিক বলে দেয় কী ঠিক করতে হবে: `1,500` এর কমাটি। বাইরের message জানায় কার ক্ষেত্রে ঘটেছে। দুটোই দরকার।

## সাধারণ ভুলগুলো

* **trace এর শুধু শেষ লাইন পড়া।** নিচে সাধারণত থাকে `main` বা কোনো framework thread - top frame আর সবচেয়ে গভীর `Caused by`
  সবচেয়ে গুরুত্বপূর্ণ।
* **এলোমেলোভাবে কোড বদলানো।** একটি hypothesis বানান ("CSV এর row ছোট বলে `name` null"), তারপর সম্পাদনার আগে debugger এ যাচাই
  করুন।
* **library কোডের ভেতরে ঘুরতেই থাকা।** ফিরে আসতে *step out* (Shift+F8) ব্যবহার করুন; JDK এর ভেতরটা সত্যিই দরকার হলে তবেই
  IntelliJ এর *Force step into*।
* **commit করা কোডে `System.out.println` দিয়ে ডিবাগিং রেখে দেওয়া।** debugger ব্যবহার করুন, আর যে বার্তা থাকা দরকার তার জন্য
  logger।
* **side effect ওয়ালা breakpoint।** `list.remove(0)` এর মতো watch ডিবাগ করার সময়ই আপনার প্রোগ্রাম বদলে দেয়।
* **ভিন্ন build ডিবাগ করা।** breakpoint এ cross দেখালে বা কখনো hit না হলে বুঝুন চলমান কোড আর আপনি যেটি দেখছেন তা এক নয় - আবার
  build করুন, আর দেখুন *Run* নয়, *Debug* দিয়ে চালু করেছেন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। আগে অনুমান করুন, তারপর debugger দিয়ে নিশ্চিত হন।

1. **exception এর নাম বলুন।** `Object o = "text"; Integer n = (Integer) o;` চালিয়ে trace এর প্রথম লাইনটি পড়ুন।
   *প্রত্যাশিত:* `ClassCastException`।
2. **Off by one।** 1 থেকে 5 যোগ করতে চেয়েছিলেন, কিন্তু `for (int i = 1; i < 5; i++)` দিয়ে `sum` এ `i` যোগ করছেন। লুপের ভেতরে
   breakpoint দিন, `sum` watch করুন, তারপর শর্তটি ঠিক করুন। *প্রত্যাশিত:* ঠিক করার আগে `10`, পরে `15`।
3. **String তুলনা।** `String a = new String("bd"); System.out.println((a == "bd") + " " + a.equals("bd"));` চালান এবং
   Evaluate Expression দিয়ে দুই উত্তরের কারণ ব্যাখ্যা করুন। *প্রত্যাশিত:* `false true`।

প্রতিটি অনুশীলনে কোডে হাত দেওয়ার আগে এক বাক্যে আপনার hypothesis লিখুন - এই অভ্যাসই ডিবাগিংয়ের মূল।

## ছোট অ্যাসাইনমেন্ট

কোড উদাহরণটি আপনার IDE তে নিন। (1) `ArrayIndexOutOfBoundsException` এর জন্য একটি exception breakpoint সেট করে debug mode এ
চালান - কোথায় থামে লক্ষ করুন। (2) সেটির বদলে `parts.length < 2` শর্তের conditional line breakpoint দিন। (3) `fullName` আর
`parts.length` এর watch যোগ করুন। (4) `report` থেকে `initials` এ step into করে আবার step out করুন। (5) বাগটি ঠিক করুন যাতে
`"Mim"` দেয় `"M"`, আর দুই স্পেস ওয়ালা একটি নাম (`"Nusrat  Jahan"`) যোগ করুন - কেন ভুল ফল আসে ডিবাগ করে সেটিও ঠিক করুন
(hint: `split("\\s+")`)। প্রতিটি action এর যে shortcut ব্যবহার করলেন তা লিখে রাখুন।

## সারসংক্ষেপ

* Stack trace এর ক্রম: type, message, top frame, caller, সবচেয়ে গভীর `Caused by`; নিজের কোডের প্রথম frame খুঁজুন।
* breakpoint execution থামায়; conditional ও exception breakpoint কেবল দরকারের সময় থামায়।
* step over / into / out আর resume দিয়ে নিজের গতিতে কোডের ভেতর দিয়ে হাঁটুন।
* Variables pane, watch আর Evaluate Expression আসল state দেখায়, তাই অনুমান না করে যাচাই করেন।
* এরপর: **JUnit দিয়ে unit testing**, যাতে একবার ঠিক করা বাগ আর কখনো চুপিসারে ফিরে না আসে।
