---
title: String নিয়ে কাজ করা
objectives:
  - length, charAt, substring ও indexOf দিয়ে অক্ষর ও টেক্সটের অংশ পড়তে পারবেন।
  - toUpperCase, trim/strip, replace ও split দিয়ে টেক্সট রূপান্তর করতে পারবেন।
  - equals, equalsIgnoreCase ও compareTo দিয়ে String ঠিকভাবে তুলনা করতে পারবেন - কখনোই == দিয়ে নয়।
  - String.format দিয়ে টেক্সট format করতে এবং String ও সংখ্যার মধ্যে রূপান্তর করতে পারবেন।
quiz:
  - question: এটি কী প্রিন্ট করবে?
    explanation: length() হলো 10, charAt(0) প্রথম অক্ষর B, আর substring(6) ইনডেক্স 6 থেকে শেষ পর্যন্ত নেয়।
  - question: এটি কী প্রিন্ট করবে?
    explanation: substring(0, 5) ইনডেক্স 0 থেকে 4 নেয় - শেষ ইনডেক্সটি বাদ যায়। তারপর toUpperCase সেটিকে বড় হাতের করে।
  - question: String-এর বিষয়বস্তু == দিয়ে নয়, equals দিয়ে তুলনা করতে হয় কেন?
    options:
      - "== equals-এর চেয়ে ধীর"
      - "== দেখে দুটি ভেরিয়েবল একই অবজেক্টকে নির্দেশ করছে কি না; equals দেখে অক্ষরগুলো একই কি না"
      - "== শুধু 0-এর চেয়ে বড় সংখ্যার ওপর কাজ করে"
      - "Java 21-এ কোনো পার্থক্য নেই"
    explanation: আলাদা দুটি String অবজেক্টে একই টেক্সট থাকতে পারে। == বলবে false; equals আসল অক্ষরগুলো তুলনা করে।
  - question: এটি কী প্রিন্ট করবে?
    explanation: split প্রতিটি কমায় টেক্সট কেটে 3টি অংশের একটি অ্যারে ফেরত দেয়; items[1] হলো দ্বিতীয় অংশ।
  - question: এটি কী প্রিন্ট করবে?
    explanation: String immutable। trim() একটি নতুন String ফেরত দেয়, যা এখানে ফেলে দেওয়া হয়েছে। ফল রাখতে লিখুন s = s.trim();।
  - question: এটি কী প্রিন্ট করবে?
    explanation: replace একটি নতুন String "abc" ফেরত দেয় এবং s অপরিবর্তিত থাকে, তাই s-এ এখনও 5টি অক্ষর আর t-তে 3টি। toUpperCase দেয় "ABC", যেখানে "C" আছে ইনডেক্স 2-তে।
  - question: "ব্যবহারকারী দুই পাশে space-সহ ` 42 ` লিখেছেন এবং `Integer.parseInt(text)` NumberFormatException ছুড়ছে। সবচেয়ে ভালো সমাধান কী?"
    options:
      - "parse করার আগে == দিয়ে টেক্সট তুলনা করা"
      - "Integer.parseInt(text.strip()) কল করা, যাতে আশপাশের space আগে সরে যায়"
      - "বদলে text.length() ব্যবহার করা, কারণ সেটি সবসময় সংখ্যা"
      - "আলাদা লাইনে text.strip(); কল করে তারপর text parse করা"
    explanation: parseInt শুধু সংখ্যার অক্ষর গ্রহণ করে, তাই আগে space সরাতে হবে। strip() পরিষ্কার করা String ফেরত দেয়, আর সেই ফলটিই পাঠাতে হবে - শুধু text.strip(); কল করলে কিছুই বদলায় না, কারণ String immutable।
exercise:
  prompt: >
    পুরো নামকে আদ্যক্ষরে রূপান্তর করুন। ইনপুট লাইন `rahim uddin ahmed`; প্রিন্ট করুন `R.U.A.`। starter শুধু প্রথম
    আদ্যক্ষরটি প্রিন্ট করে, তাও ছোট হাতের।
  hint: প্রতিটি অংশের ওপর লুপ চালান, প্রত্যেকটির charAt(0) নিন, একটি ডট যোগ করুন এবং বড় হাতের করুন (Character.toUpperCase, অথবা শেষ String-এ toUpperCase)।
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় প্রতিটি প্রোগ্রাম টেক্সট নিয়ে কাজ করে: নাম, ইমেইল ঠিকানা, search query, CSV-র লাইন, JSON, log মেসেজ, পাসওয়ার্ড,
URL। ইমেইলে `@` আছে কি না যাচাই, ডেটাবেসে খোঁজার আগে `" Dhaka "`-কে `"dhaka"` বানানো, `"2026-11-19"`-কে বছর, মাস ও দিনে
ভাগ করা - এগুলো একজন developer-এর রোজকার কাজ। `String` জাভার সবচেয়ে বেশি ব্যবহৃত ক্লাস, আর ইন্টারভিউয়ের চিরচেনা প্রশ্ন
"String-এর বেলায় `==` কেন কাজ করে না?" যাচাই করে আপনি সত্যিই অবজেক্ট বোঝেন কি না।

## সহজ ব্যাখ্যা

`String` হলো অক্ষরের একটি ক্রম ধরে রাখা অবজেক্ট। অ্যারের মতোই প্রতিটি অক্ষরের একটি ইনডেক্স আছে, যা শুরু 0 থেকে।

| মেথড | উদাহরণ (`s = "Java Rocks"`) | ফল |
|---|---|---|
| `length()` | `s.length()` | `10` |
| `charAt(i)` | `s.charAt(5)` | `'R'` |
| `substring(b)` | `s.substring(5)` | `"Rocks"` |
| `substring(b, e)` | `s.substring(0, 4)` | `"Java"` (শেষ ইনডেক্স বাদ) |
| `indexOf(x)` | `s.indexOf("Rock")` | `5` (না থাকলে `-1`) |
| `contains(x)` | `s.contains("va")` | `true` |
| `startsWith` / `endsWith` | `s.endsWith("ks")` | `true` |
| `toUpperCase()` / `toLowerCase()` | `s.toLowerCase()` | `"java rocks"` |
| `trim()` / `strip()` | `"  hi ".strip()` | `"hi"` |
| `replace(a, b)` | `s.replace("a", "@")` | `"J@v@ Rocks"` |
| `split(regex)` | `"a,b,c".split(",")` | `["a", "b", "c"]` |
| `isEmpty()` / `isBlank()` | `"  ".isBlank()` | `true` (Java 11+) |
| `repeat(n)` | `"ab".repeat(3)` | `"ababab"` (Java 11+) |

**String কখনো বদলায় না।** ওপরের প্রতিটি মেথড একটি *নতুন* String ফেরত দেয়; আসলটি আগের মতোই থাকে। তাই লিখতে হয়
`name = name.trim();` - এই *immutability* পরের লেসনে বিস্তারিত বোঝানো হবে।

**String তুলনা:**

* `a.equals(b)` - অক্ষরগুলো কি একই? বিষয়বস্তুর জন্য এটি ব্যবহার করুন।
* `a.equalsIgnoreCase(b)` - বড়-ছোট হাতের পার্থক্য বাদ দিয়ে একই কি না।
* `a.compareTo(b)` - বর্ণানুক্রম: `a` আগে হলে ঋণাত্মক, সমান হলে `0`, `a` পরে হলে ধনাত্মক।
* `a == b` - *মেমরিতে একই অবজেক্ট কি না?* আপনি প্রায় কখনোই এটা বোঝাতে চান না।

**রূপান্তর:**

* টেক্সট থেকে সংখ্যা: `Integer.parseInt("42")`, `Double.parseDouble("3.5")` (`"4x"`-এর মতো খারাপ ইনপুটে
  `NumberFormatException` ছোড়ে)।
* সংখ্যা থেকে টেক্সট: `String.valueOf(42)` অথবা `"" + 42`।
* Formatting: `String.format("%s scored %d (%.1f%%)", name, score, pct)` - `%%` একটি percent চিহ্ন প্রিন্ট করে।

## বাস্তব জীবনের উপমা

String হলো ছাপানো name badge-এর মতো। এর যেকোনো অক্ষর পড়তে পারেন, মাপতে পারেন, আরেকটি badge-এর সঙ্গে তুলনা করতে পারেন,
কিংবা এর একটি অংশ ফটোকপি করতে পারেন। কিন্তু ছাপানো badge-এর অক্ষর ঘষে তোলা যায় না - "বদলাতে" হলে নতুন একটি ছাপাতে হয়।
"RINA" লেখা দুটি badge বিষয়বস্তুতে সমান (`equals`), তবু তারা দুটি আলাদা প্লাস্টিকের টুকরো (`==` false)। "এই দুটোতে কি একই
নাম লেখা?" বোঝাতে গিয়ে "এ দুটো কি একই badge?" জিজ্ঞেস করাটাই `==` বাগ।

## ছবিতে ব্যাখ্যা

```text
 String s = "Java Rocks";

 index:  0   1   2   3   4   5   6   7   8   9
        +---+---+---+---+---+---+---+---+---+---+
        | J | a | v | a |   | R | o | c | k | s |      s.length() = 10
        +---+---+---+---+---+---+---+---+---+---+
        |<-- substring(0, 4) ->|   |<-- substring(5) -->|
           "Java" (0..3)                 "Rocks"
```

## কোড উদাহরণ

```java
public class Main {
    public static void main(String[] args) {
        String rawEmail = "  Rina.Akter@Example.COM ";
        String email = rawEmail.strip().toLowerCase();
        System.out.println("Clean email: " + email);

        int at = email.indexOf('@');
        String user = email.substring(0, at);
        String domain = email.substring(at + 1);
        System.out.println("User: " + user + ", domain: " + domain);
        System.out.println("Valid-looking: " + (at > 0 && domain.contains(".")));

        String date = "2026-11-19";
        String[] parts = date.split("-");
        int year = Integer.parseInt(parts[0]);
        int month = Integer.parseInt(parts[1]);
        System.out.println("Year " + year + ", month " + month + ", next year " + (year + 1));

        String answer = new String("yes");          // a separate object with the same text
        System.out.println("== says     " + (answer == "yes"));
        System.out.println("equals says " + answer.equals("yes"));
        System.out.println("YES ignoring case: " + "YES".equalsIgnoreCase(answer));

        System.out.println("apple vs banana: " + "apple".compareTo("banana"));

        String word = "level";
        int vowels = 0;
        for (int i = 0; i < word.length(); i++) {
            char c = word.charAt(i);
            if ("aeiou".indexOf(c) >= 0) {
                vowels++;
            }
        }
        System.out.println(String.format("'%s' has %d vowels and %d letters", word, vowels, word.length()));
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `strip()` আশপাশের space সরায় আর `toLowerCase()` সব অক্ষর ছোট হাতের করে। প্রত্যেকটি নতুন String ফেরত দেয় বলে এদের
   **chain** করা যায়। ফল: `rina.akter@example.com`।
2. `indexOf('@')` `@`-এর অবস্থান (10) বের করে। `substring(0, at)` তার আগের সবটুকু নেয়, আর `substring(at + 1)` তার পরের
   সবটুকু।
3. বৈধতা যাচাইটি ইচ্ছে করেই সরল: `@` প্রথম অক্ষর নয় এবং domain-এ একটি ডট আছে। (আসল ইমেইল যাচাই আরও কঠিন - library অথবা
   confirmation email ব্যবহার করুন।)
4. `split("-")` তারিখটিকে `["2026", "11", "19"]` করে; `Integer.parseInt` টেক্সটকে `int` বানায়, তাই `year + 1` হয় গণিত
   (`2027`), টেক্সট জোড়া নয়।
5. `new String("yes")` জোর করে আলাদা একটি অবজেক্ট বানায়। `==` reference তুলনা করে → `false`; `equals` অক্ষর তুলনা করে →
   `true`। আসল কোডে `==` বাগ "হঠাৎ হঠাৎ" দেখা দেওয়ার কারণ ঠিক এটাই।
6. `compareTo` ঋণাত্মক সংখ্যা (`-1`) ফেরত দেয়, কারণ "apple" আসে "banana"-র আগে (`'a'` `'b'`-এর চেয়ে 1 কম)।
7. লুপটি `charAt(i)` দিয়ে প্রতিটি `char` ঘুরে দেখে। `c` vowel কি না যাচাই করার একটি চমৎকার কৌশল হলো
   `"aeiou".indexOf(c) >= 0`। "level"-এ 2টি vowel আর 5টি অক্ষর।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি ইমেইল ঠিকানা পরিষ্কার করা হয়েছিল। এখানে দোকানের একটি প্রোগ্রাম ফাইল থেকে কাঁচা একটি লাইন পায় - পণ্য,
পরিমাণ ও একক দাম, semicolon দিয়ে আলাদা করা - এবং তাকে টেক্সট থেকে সংখ্যা বানাতে, পণ্যের code তৈরি করতে, ফোন নম্বরের বেশিরভাগ
লুকাতে আর ফাইলের নাম থেকে extension বের করতে হয়। String-এর কাজগুলো ছোট ছোট মেথডে রাখা হয়েছে, আসল প্রজেক্টে যেভাবে লিখতেন।

```java
public class Main {

    static String maskPhone(String phone) {
        String digits = phone.replace("-", "").replace(" ", "");
        int visible = 3;
        return "*".repeat(digits.length() - visible) + digits.substring(digits.length() - visible);
    }

    static boolean isAllDigits(String text) {
        if (text.isEmpty()) {
            return false;
        }
        for (int i = 0; i < text.length(); i++) {
            if (!Character.isDigit(text.charAt(i))) {
                return false;
            }
        }
        return true;
    }

    public static void main(String[] args) {
        String line = " Basmati Rice ; 2 ; 185.50 ";
        String[] fields = line.split(";");
        String product = fields[0].strip();
        int quantity = Integer.parseInt(fields[1].strip());
        double unitPrice = Double.parseDouble(fields[2].strip());
        System.out.println(String.format("%s x%d = %.2f", product, quantity, quantity * unitPrice));

        String code = product.substring(0, 3).toUpperCase() + "-" + product.length();
        System.out.println("Code: " + code);

        System.out.println(maskPhone("017-1234 5678"));
        System.out.println(isAllDigits("01712345678") + " " + isAllDigits("0171-234") + " " + isAllDigits(""));

        String file = "report.final.pdf";
        System.out.println("Extension: " + file.substring(file.lastIndexOf('.') + 1));
    }
}
```

এখানে নতুন যা আছে:

* **আগে split, তারপর প্রতিটি অংশে strip, তারপর parse।** `split(";")` অংশগুলোর ভেতরে space রেখে দেয় (`" 2 "`), আর তার
  ওপর `Integer.parseInt` exception ছুড়ত, তাই প্রতিটি field আগে strip করা হয়েছে। দামটি সামলায় `Double.parseDouble`।
  প্রথম প্রিন্ট হওয়া লাইন `Basmati Rice x2 = 371.00`।
* **অংশ জুড়ে নতুন String বানানো।** code হলো প্রথম তিন অক্ষর বড় হাতে, একটি ড্যাশ এবং নামের দৈর্ঘ্য: `Code: BAS-12`।
  `length()` থেকে পাওয়া `int` `+` দিয়ে নিজে থেকেই টেক্সট হয়ে যায়।
* **শেষ থেকে গোনা।** `digits.length() - visible` হলো সেই ইনডেক্স যেখান থেকে শেষ তিনটি অঙ্ক শুরু, তাই `maskPhone` যেকোনো
  দৈর্ঘ্যের নম্বরে কাজ করে। দুটি chain করা `replace` আগে ড্যাশ ও space সরায়। আউটপুট: `********678`।
* **`Character.isDigit` দিয়ে অক্ষর যাচাই।** একটি অক্ষরও অঙ্ক না হলেই `isAllDigits` `false` ফেরত দেয়। ফাঁকা String-এর
  জন্য আলাদা যাচাই লাগে - না হলে লুপ শূন্যবার চলে ভুল করে `true` বলত। আউটপুট: `true false false`।
* **`lastIndexOf`** ডান দিক থেকে খোঁজে। `indexOf('.')` প্রথম ডটটি পেয়ে দিত `final.pdf`; `lastIndexOf('.')` শেষটি পায়:
  `Extension: pdf`।

## সাধারণ ভুলগুলো

* **বিষয়বস্তুর জন্য `==` ব্যবহার।** `equals` ব্যবহার করুন। `input` `null` হতে পারলে নিরাপদ থাকতে literal-টি আগে রাখুন
  (`"yes".equals(input)`)।
* **String যে immutable তা ভুলে যাওয়া।** শুধু `s.toUpperCase();` কোনো কাজের কিছু করে না; ফলটি assign করুন।
* **`substring`-এ off-by-one।** শেষ ইনডেক্স বাদ যায়: `substring(2, 5)` 3টি অক্ষর ফেরত দেয়।
* **`StringIndexOutOfBoundsException`।** ছোট String-এ `charAt(s.length())` বা `substring(0, 20)` ক্র্যাশ করে। আগে দৈর্ঘ্য
  যাচাই করুন, বিশেষ করে ব্যবহারকারীর ইনপুটে - আর মনে রাখুন `""`-এর দৈর্ঘ্য 0।
* **বিশেষ অক্ষর দিয়ে `split`।** `split(".")` আর `split("|")` argument-টিকে *regular expression* হিসেবে ধরে। escape করুন:
  `split("\\.")`, `split("\\|")`। যেকোনো সংখ্যক space-এ ভাগ করতে `split("\\s+")` ব্যবহার করুন।
* **যাচাই ছাড়া parse করা।** space-সহ `Integer.parseInt(" 42")` exception ছোড়ে; আগে `strip()` করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখে প্রত্যাশিত ফলাফলের সঙ্গে মিলিয়ে দেখুন।

1. **শেষ অক্ষর।** একটি ভেরিয়েবলে `"Bangladesh"` রেখে `charAt` ও `length()` দিয়ে এর শেষ অক্ষরটি প্রিন্ট করুন - 9 সংখ্যাটি
   নিজে লিখবেন না। *প্রত্যাশিত:* `h`।
2. **একটি অক্ষর গুনুন।** `"banana bread"`-এর ওপর লুপ চালিয়ে `'a'` অক্ষরটি কয়বার আছে গুনুন। *প্রত্যাশিত:* `4`।
3. **শব্দগুলো উল্টান।** `"java is fun"`-কে space-এ split করে শব্দগুলো উল্টো ক্রমে সাজিয়ে একটি নতুন String বানান, একটি করে
   space দিয়ে আলাদা এবং শেষে কোনো space ছাড়া। *প্রত্যাশিত:* `fun is java`।

`StringIndexOutOfBoundsException` দেখলে String-এর `length()` আর আপনার ব্যবহার করা ইনডেক্স পাশাপাশি প্রিন্ট করুন - ইনডেক্সটি
প্রায় সবসময় ঠিক এক বেশি থাকে।

## ছোট অ্যাসাইনমেন্ট

একটি "username generator" লিখুন: দুটি ইনপুট লাইন থেকে পুরো নাম ও জন্মসাল পড়ুন, তারপর প্রথম নাম ছোট হাতে, পদবির প্রথম অক্ষর
বড় হাতে এবং সালের শেষ দুই অঙ্ক দিয়ে username বানান (`Rina Akter`, `2003` → `rinaA03`)। তারপর একটি পাসওয়ার্ড String যাচাই
করুন: অন্তত 8 অক্ষর, একটি অঙ্ক আছে, একটি বড় হাতের অক্ষর আছে এবং প্রথম নামটি নেই (বড়-ছোট হাতের পার্থক্য বাদ দিয়ে)। কোন কোন
নিয়ম পূরণ হয়নি তা প্রিন্ট করুন।

## সারসংক্ষেপ

* String হলো 0 থেকে ইনডেক্স করা অক্ষরের ক্রম, যার অনেক সহায়ক মেথড আছে: `length`, `charAt`, `substring`, `indexOf`,
  `contains`, `split`, `strip`, `replace`, `toUpperCase`...
* প্রতিটি String মেথড একটি নতুন String ফেরত দেয় - ফলটি assign করুন।
* বিষয়বস্তু তুলনা করুন `equals` / `equalsIgnoreCase` দিয়ে, ক্রম `compareTo` দিয়ে; `==` এড়িয়ে চলুন।
* রূপান্তর করুন `Integer.parseInt` / `Double.parseDouble` দিয়ে, আর format করুন `String.format` দিয়ে।
* এরপর: String কেন immutable, String pool, আর `StringBuilder` দিয়ে দক্ষভাবে টেক্সট গড়া।
