---
title: "Record, Sealed Type ও Pattern Matching"
objectives:
  - compact constructor ও defensive copy দিয়ে record-এর ডেটা সুরক্ষিত রাখা।
  - sealed interface ও record দিয়ে নির্দিষ্ট কয়েকটি বিকল্পের একটি বন্ধ তালিকা বর্ণনা করা।
  - pattern-matching switch, record pattern ও guard দিয়ে branch করা, আর বাদ পড়া case খোঁজার কাজটি compiler-কে দেওয়া।
  - কখন এই টুলগুলো মানায়, আর কখন সাধারণ ক্লাস বা override করা মেথড ভালো - তা ঠিক করা।
quiz:
  - question: একটি switch expression একটি sealed interface-এর প্রতিটি type সামলায় এবং তাতে কোনো default নেই। এক সহকর্মী interface-টিতে নতুন একটি record যোগ করলেন। কী হবে?
    options:
      - "নতুন type-এর জন্য switch null ফেরত দেবে"
      - "compiler জানাবে switch-টি সম্ভাব্য সব মান সামলায় না, তাই জায়গাটি ভুলে যাওয়ার উপায় নেই"
      - "নতুন record-টিকে প্রথম case-এর মতো ধরা হবে"
      - "কোনো গ্রাহক নতুন type-টি ব্যবহার না করা পর্যন্ত কিছুই হবে না"
    explanation: switch expression-কে exhaustive হতে হয়। default না থাকলে compiler case-গুলোকে permitted type-এর সাথে মেলায়, তাই একটি type যোগ করলেই প্রতিটি অসম্পূর্ণ switch compile error হয়ে যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: plus নতুন একটি record ফেরত দেয়, a-কে বদলায় না। ফলাফলটি ফেলে দেওয়া হয়েছে, তাই a-তে এখনো 100। রাখতে চাইলে লিখুন a = a.plus(...)।
  - question: "record immutable হলেও `record Team(String name, List<String> members) {}`-এ কোন কাজটি এখনো করা যায়?"
    options:
      - "members field-এ নতুন একটি লিস্ট বসানো"
      - "আপনাআপনি তৈরি হওয়া setName মেথড কল করা"
      - "members() যে লিস্ট ফেরত দেয় সেটি mutable হলে তাতে একটি নাম যোগ করা"
      - "Team-কে extend করে subclass বানানো"
    explanation: field-টি final, কিন্তু যে লিস্টের দিকে সেটি নির্দেশ করে তা সাধারণ একটি অবজেক্ট। একটি record ঠিক ততটাই গভীরভাবে immutable, যতটা তার component-গুলো। compact constructor-এ List.copyOf দিলে ফাঁকটি বন্ধ হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথম case-এ type মেলে, কিন্তু পাঁচ অক্ষরের লেখার জন্য guard মিথ্যা, তাই switch এগিয়ে যায়। দ্বিতীয় case-এ কোনো guard নেই, সেটিই মেলে।
  - question: "`case Payment p -> ...; case Cash c -> ...;` লিখলে compiler জানায় একটি label dominated, এবং কোডটি নেয় না। কেন?"
    options:
      - "Cash বড় হাতের অক্ষরে লিখতে হবে"
      - "প্রতিটি Cash একটি Payment-ও বটে, তাই দ্বিতীয় case-এ কখনো পৌঁছানোই যেত না; নির্দিষ্টটি আগে দিন"
      - "একটি switch-এ মাত্র একটি pattern থাকতে পারে"
      - "switch-এ record ব্যবহার করা যায় না"
    explanation: case-গুলো উপর থেকে নিচে দেখা হয়। নির্দিষ্টটির উপরে সাধারণ pattern থাকলে সেটিই সব গিলে ফেলত, আর compiler মৃত case মেনে নেয় না।
  - question: এটি কী প্রিন্ট করে?
    explanation: ভেতরে ভেতরে বসানো record pattern-টি Line-কে খুলে ফেলে। x1 হলো 1, আর p2 হলো পুরো দ্বিতীয় বিন্দুটি, যার x 4। তাই 4 - 1 = 3।
  - question: আপনি একটি library প্রকাশ করছেন, যার ব্যবহারকারীরা নিজেদের payment type যোগ করতে পারবেন। কোন design মানায়?
    options:
      - "একটি sealed interface, আর প্রত্যেক ব্যবহারকারী আপনাকে pull request পাঠাবেন"
      - "type নামের একটি String field-সহ একটি record"
      - "সাধারণ একটি interface, যার একটি মেথড প্রতিটি payment type নিজে implement করে"
      - "Object-এর উপর একটি switch, যার default 0 ফেরত দেয়"
    explanation: যে বিকল্পগুলো পুরোপুরি আপনার নিয়ন্ত্রণে, sealed type সেগুলোর জন্য। অচেনা কোডকে যখন type যোগ করতে দিতে হয়, সাধারণ interface নিন এবং প্রতিটি type-কে নিজের আচরণ নিয়ে আসতে দিন।
exercise:
  prompt: >
    একটি অনলাইন দোকান অর্ডারের অবস্থা একটি sealed interface দিয়ে প্রকাশ করে। গতকাল এক সহকর্মী `Returned` যোগ করেছেন, আর তখন
    থেকে ফেরত দেওয়া অর্ডারের গ্রাহকরা দেখছেন "unknown": `default` লাইনটি বাদ পড়া case-টিকে compiler-এর চোখ থেকে লুকিয়ে রাখছে।
    `default` সরিয়ে প্রতিটি অবস্থা স্পষ্ট করে সামলান। ফেরত দেওয়া অর্ডারের জন্য কত টাকা ফেরত যাবে তা প্রিন্ট করুন, যেমন
    `returned, refund 450 taka`।
  hint: "default লাইনটি মুছে compile করুন: কিছু একটা বাদ পড়েছে তা compiler-ই বলে দেবে। তারপর বাদ পড়া প্রতিটি অবস্থার জন্য case Delivered(int days)-এর মতো একটি record pattern যোগ করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

একটি payment হয় নগদ, **নয়তো** কার্ড, **নয়তো** মোবাইল ওয়ালেট। একটি import হয় সফল, **নয়তো** একটি কারণসহ ব্যর্থ। ব্যবসার
সফটওয়্যার এমন "এগুলোর যেকোনো একটি" ধরনের সত্যে ভরা, অথচ পুরোনো জাভায় এগুলো লেখার ভালো কোনো উপায় ছিল না। মানুষ একটি ক্লাস
বানাত, তাতে `type` নামের একটি স্ট্রিং আর দশটি field, যার সাতটিই `null`; তার পেছনে `if`-এর লম্বা একটি সারি, যেটি বাড়াতে কেউ না
কেউ ভুলে যেত। record আর `instanceof` pattern আপনি আলাদা আলাদাভাবে আগেই দেখেছেন। এই লেসন সেগুলোকে sealed type ও আধুনিক
`switch`-এর সাথে মেলায়, যাতে ভুল সমন্বয় তৈরিই করা না যায় আর ভুলে যাওয়া case থাকলে কোড compile না হয়। বাগটি তখন গ্রাহকের
সন্ধ্যা থেকে সরে আসে আপনার editor-এ।

## সহজ ব্যাখ্যা

তিনটি feature কাজ ভাগ করে নেয়:

| Feature | যে version থেকে চূড়ান্ত | তার কাজ |
|---|---|---|
| **Record** | Java 16 | *কোন জিনিসগুলো একসাথে থাকে?* কয়েকটি মানের immutable একটি গুচ্ছ |
| **Sealed type** | Java 17 | *কোন কোন বিকল্প আছে?* অনুমোদিত implementation-এর একটি বন্ধ তালিকা |
| **`switch`-এ pattern matching** ও **record pattern** | Java 21 | *প্রতিটি ক্ষেত্রে কী করব?* এক ধাপে type যাচাই করে মানগুলো বের করে আনা |

**নিয়মসহ record।** **compact constructor**-এর কোনো parameter তালিকা নেই। field বসানোর আগেই এটি চলে, তাই আসা মানগুলো যাচাই ও
পরিষ্কার করা যায়। কোনো component লিস্ট হলে `List.copyOf(...)` দিয়ে কপি করুন; নইলে যিনি লিস্টটি দিয়েছেন তার হাতে reference থেকে
যায়, আর তিনি পরে "immutable" ডেটা বদলে ফেলতে পারেন।

**Sealed interface।** `sealed interface Payment permits Cash, Card, Wallet {}` বলে দেয় একটি payment ঠিক এই তিনটির একটি।
অনুমোদিত type-গুলোকে interface-টি সরাসরি implement করতে হয় এবং `final`, `sealed` বা `non-sealed` হতে হয় - record এমনিতেই
`final`। সবগুলো একই source ফাইলে থাকলে `permits` বাদ দেওয়া যায়।

**`switch`-এ pattern matching।**

* `case Cash c ->` type যাচাই করে আপনাকে `c` ভেরিয়েবলটি দেয়।
* `case Card(int taka, String bank) ->` একটি **record pattern**: এটি record-টিকে খুলে ফেলে। pattern-এর ভেতরে pattern থাকতে
  পারে, আর `var` লিখলে type খুঁজে নেওয়ার কাজটি compiler করে।
* `case Card c when c.taka() > 10_000 ->` একটি **guard** যোগ করে। শর্তটিও সত্য হলে তবেই case-টি খাটে।
* case-গুলো উপর থেকে নিচে দেখা হয়, তাই নির্দিষ্টটি থাকে সাধারণটির উপরে।
* switch-কে **exhaustive** হতে হয়, অর্থাৎ সব সম্ভাবনা সামলাতে হয়। sealed type হলে আর `default` না থাকলে compiler আপনার হয়ে এটি
  যাচাই করে।
* `case null ->` না লিখলে `null` এলে এখনো `NullPointerException` হয়।

এই ধরনটিকে কখনো কখনো **data-oriented programming** বলা হয়: এক পাশে সরল, immutable ডেটা, অন্য পাশে সেই ডেটা নিয়ে কাজ করা ফাংশন।

## বাস্তব জীবনের উপমা

একটি পোস্ট অফিসের কাউন্টারের কথা ভাবুন। সরকারি ফর্ম ঠিক তিনটি: চিঠি, পার্সেল, মানি অর্ডার। চতুর্থ একটি কেউ বানিয়ে নিতে পারে না -
এটি **sealed** type। প্রতিটি ফর্মে নিজস্ব ঘর ছাপা আছে; মানি অর্ডারে টাকার ঘর থাকে, চিঠিতে থাকে না, কাউকেই সাতটি ঘর ফাঁকা রাখতে
হয় না। এটি **record**, আর ঋণাত্মক টাকার ফর্ম যে কর্মী ফিরিয়ে দেন তিনি **compact constructor**। কাউন্টারের পেছনে একটি তালিকা
ঝোলে: "চিঠি: সিল দিন; 20 kg-র বেশি পার্সেল: পেছনের দরজা; অন্য পার্সেল: ওজন করুন; মানি অর্ডার: দুবার গুনুন।" এটি pattern ও
guard-সহ **switch**। প্রধান কার্যালয় নতুন একটি ফর্ম চালু করলে, যে তালিকায় তার জন্য কোনো লাইন নেই সেটি ওই দিনই ধরা পড়ে - প্রথম
গ্রাহক এসে দাঁড়ানোর পরে নয়।

## ছবিতে ব্যাখ্যা

```text
 আগে: সবকিছুর জন্য একটি ক্লাস                 পরে: নিখুঁত আকৃতির একটি বন্ধ তালিকা

 class Payment {                             sealed interface Payment
   String type;     "CASH" / "cash" / ?          |
   int taka;                                     +-- record Cash(int taka)
   String bank;     cash হলে null                +-- record Card(int taka, String bank)
   String provider; cash ও card হলে null         +-- record Wallet(int taka, String provider)
   String phone;    ... হলে null
 }                                            এর বাইরে কিছু থাকতে পারে না, অব্যবহৃত field-ও নেই

 switch একটি মান যেভাবে পড়ে:

   Card(12000, "Shimul")
      |
      v
   case Cash(...)                        type মেলে না -> পরেরটি
   case Card(int t, var b) when t > 10000   type মেলে, 12000 > 10000 -> এটিই
   case Card(...)                        আর দেখা হয় না
   case Wallet(...)
```

## কোড উদাহরণ

একটি দোকান হিসাব করছে প্রতিটি ধরনের payment-এ তার কত ফি দিতে হবে। ফি-গুলো এই উদাহরণের জন্য বানানো।

```java
import java.util.List;

public class Main {
    sealed interface Payment permits Cash, Card, Wallet {}

    record Cash(int taka) implements Payment {}

    record Card(int taka, String bank) implements Payment {}

    record Wallet(int taka, String provider) implements Payment {
        Wallet {                                         // compact constructor
            if (taka <= 0) {
                throw new IllegalArgumentException("amount must be positive: " + taka);
            }
            provider = provider.trim().toUpperCase();    // clean the value before it is stored
        }
    }

    record Receipt(String customer, List<Payment> payments) {
        Receipt {
            payments = List.copyOf(payments);            // defensive copy, unmodifiable
        }
    }

    static int feeTaka(Payment payment) {
        return switch (payment) {
            case Cash c -> 0;
            case Card(int taka, var bank) when taka > 10_000 -> taka / 100;
            case Card(int taka, var bank) -> 50;
            case Wallet w -> w.taka() * 2 / 100;
        };
    }

    public static void main(String[] args) {
        Receipt receipt = new Receipt("Nusrat", List.of(
                new Cash(500), new Card(12_000, "Shimul"), new Card(900, "Kadam"), new Wallet(1500, " paykori ")));

        for (Payment payment : receipt.payments()) {
            System.out.println(payment + " -> fee " + feeTaka(payment));
        }
        int total = receipt.payments().stream().mapToInt(Main::feeTaka).sum();
        System.out.println("total fee: " + total);

        try {
            new Wallet(0, "paykori");
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `Payment`-এর কোনো মেথড নেই। এর একমাত্র বার্তা "আমি এই তিনটির একটি"। পুরো তালিকাটি compiler জানে।
2. প্রতিটি record-এ ঠিক সেই মানগুলোই আছে যা ওই ধরনের payment-এর লাগে। ব্যাংকের নামসহ একটি `Cash` লেখাই যায় না, তাই কাউকে তা যাচাইও
   করতে হয় না।
3. `Wallet`-এর compact constructor-এ আপনি মান বসান **parameter** `provider`-এ, `this.provider`-এ নয়। field-গুলো শেষে
   আপনাআপনি বসে যায়। তাই আউটপুটে দেখা যায় `Wallet[taka=1500, provider=PAYKORI]`।
4. `Receipt` লিস্টটির কপি রাখে। যিনি লিস্টটি বানিয়েছিলেন তিনি আর receipt বদলাতে পারেন না, আর `receipt.payments().add(...)`
   থেকে আসে `UnsupportedOperationException`।
5. `feeTaka`-তে প্রথম `Card` case-এ একটি guard আছে। 12,000 সীমার উপরে, তাই ফি 120। 900 টাকার কার্ড guard পেরোতে পারে না, পৌঁছায়
   দ্বিতীয় `Card` case-এ, ফি 50। দুটির জায়গা বদলালে compiler আপত্তি করে: সাধারণ case-টি নির্দিষ্টটিকে ঢেকে ফেলে (dominate)।
6. কোনো `default` নেই। `record Voucher(int taka) implements Payment {}` লিখে `permits` তালিকায় যোগ করুন, দেখবেন `feeTaka`-তে
   তার উত্তর না দেওয়া পর্যন্ত প্রোগ্রামটি আর compile হয় না। পুরো আয়োজনের প্রধান লাভ এটাই।
7. চারটি ফি হলো 0, 120, 50 ও 30, তাই আউটপুটে এরপর আসে `total fee: 200`, আর শেষ লাইন
   `rejected: amount must be positive: 0`।

## আরেকটি উদাহরণ

একটি মেথডের **ফলাফল** হিসেবেও sealed type ব্যবহার করা যায়। দামের তালিকা import করলে হয় একটি product পাওয়া যায়, নয়তো একটি
কারণ। এখানে দুটোই স্বাভাবিক ফলাফল। তাই যিনি মেথডটি কল করেন তিনি একটি মান পান এবং দুটো দিকই দেখতে বাধ্য হন; পরে কোনো একদিন
exception দেখে জানতে হয় না।

```java
import java.util.List;

public class Main {
    record Category(String name, boolean taxFree) {}
    record Product(String name, Category category, int taka) {}

    sealed interface ParseResult {}
    record Parsed(Product product) implements ParseResult {}
    record Rejected(String line, String reason) implements ParseResult {}

    static ParseResult parse(String line) {
        String[] parts = line.split(";");
        if (parts.length != 3) return new Rejected(line, "expected 3 parts, got " + parts.length);
        try {
            Category category = new Category(parts[1], parts[1].equals("book"));
            return new Parsed(new Product(parts[0], category, Integer.parseInt(parts[2])));
        } catch (NumberFormatException e) {
            return new Rejected(line, "price is not a number");
        }
    }

    static String report(ParseResult result) {
        return switch (result) {
            case Parsed(Product(var name, Category(var c, boolean taxFree), int taka)) when taxFree
                    -> name + ": " + taka + " (no tax)";
            case Parsed(Product(var name, var category, int taka))
                    -> name + ": " + (taka + taka * 15 / 100) + " with tax";
            case Rejected(var line, var reason) -> "SKIPPED '" + line + "': " + reason;
        };
    }

    public static void main(String[] args) {
        for (String line : List.of("Pen;office;20", "Java Atlas;book;600", "Lamp;home", "Chair;home;cheap")) {
            System.out.println(report(parse(line)));
        }
    }
}
```

এখানে নতুন যা আছে:

* `permits` নেই, কারণ সব implementation একই ফাইলে। compiler নিজেই সেগুলো জোগাড় করে নেয়।
* প্রথম case-টি **nested** record pattern। এটি `Parsed` ও `Product` পেরিয়ে `Category`-র ভেতরে গিয়ে `taxFree` পড়ে, getter-এর
  লম্বা শিকল ছাড়াই।
* আউটপুট: `Pen: 23 with tax`, `Java Atlas: 600 (no tax)`, `SKIPPED 'Lamp;home': expected 3 parts, got 2` এবং
  `SKIPPED 'Chair;home;cheap': price is not a number`।
* এটি ব্যবহার করুন **প্রত্যাশিত** ফলাফলের জন্য, যা কলকারীকে সামলাতেই হবে। ভাঙা প্রোগ্রাম বা ডেটাবেস সংযোগ হারানোর জন্য exception-ই
  সঠিক টুল।
* ব্যবহার না করলেও প্রতিটি component-এর একটি নাম বা `var` লাগে, যেমন এখানে `c` ও `category`। অব্যবহৃত ভেরিয়েবলের জন্য underscore
  Java 21-এ একটি preview feature, চূড়ান্ত হয়েছে Java 22-এ।

## সাধারণ ভুলগুলো

* **অভ্যাসবশে `default` যোগ করা।** compiler-এর যে বার্তাটি আপনি চেয়েছিলেন, এটি ঠিক সেটিকেই চুপ করিয়ে দেয়। sealed type হলে
  case-গুলো একে একে লিখুন।
* **কপি করতে ভুলে যাওয়া।** mutable লিস্ট দিয়ে বানানো `record Team(List<String> members)` বাইরে থেকে বদলে যেতে পারে, এমনকি
  `HashMap`-এর key হিসেবে থাকা অবস্থায়ও। `List.copyOf` ব্যবহার করুন, আর মনে রাখুন এটি `null` উপাদান নেয় না।
* **Compact constructor-এ `this.taka = taka` লেখা।** এটি compile হয় না। parameter-টি বদলান, field নিজেই অনুসরণ করবে।
* **Record-এ গোপন তথ্য রাখা।** আপনাআপনি তৈরি `toString` প্রতিটি component প্রিন্ট করে। password গিয়ে পড়ে log-এ। `toString`
  override করুন, অথবা সেখানে এটি রাখবেন না।
* **সবকিছু seal করা।** অন্য টিমকে type যোগ করতে দিতে হলে মেথডসহ সাধারণ একটি interface-ই ঠিক। মোটামুটি নিয়ম: type নির্দিষ্ট,
  operation অনেক → sealed ও `switch`; operation নির্দিষ্ট, type অনেক → override করা মেথড।
* **উন্নত `switch` `null` মেনে নেবে ভাবা।** `case null` না থাকলে `default` থাকা সত্ত্বেও এটি `NullPointerException` ছোড়ে।
* **নিজস্ব জীবন আছে এমন অবজেক্টের জন্য record।** যে অ্যাকাউন্টের balance বছরের পর বছর বদলায়, সেটি encapsulation-সহ সাধারণ একটি
  ক্লাস।

## নিজে চেষ্টা করুন

প্রথম উদাহরণের উপর তিনটি অনুশীলন।

1. **Compiler-কে সাহায্য করতে দেখুন।** `feeTaka`-তে হাত না দিয়ে চতুর্থ payment type হিসেবে `Voucher(int taka)` যোগ করুন।
   *প্রত্যাশিত:* একটি compile error, যাতে লেখা `the switch expression does not cover all possible input values`।
2. **ফাঁকটি প্রমাণ করুন।** `Receipt` থেকে `List.copyOf` সরান, একটি payment-সহ একটি `new ArrayList<>(...)` দিন, তারপর নিজের
   লিস্টে দ্বিতীয় একটি যোগ করে `receipt.payments().size()` প্রিন্ট করুন। *প্রত্যাশিত:* কপি ছাড়া `2`, কপিসহ `1`।
3. **খুলে দেখুন।** `static String bankOf(Payment p)` লিখুন, যা কার্ডের ব্যাংকের নাম ফেরত দেয়, বাকি সবার জন্য `-`।
   *প্রত্যাশিত:* দ্বিতীয় payment-এর জন্য `Shimul`, নগদের জন্য `-`। এখানে `default` যুক্তিসঙ্গত: সত্যিই বাকি সব type-এর কথাই বলা
   হচ্ছে।

প্রতিটি অনুশীলনের পর নিজেকে জিজ্ঞেস করুন: কোন ভুলটি এখন আর করা সম্ভব নয়?

## ছোট অ্যাসাইনমেন্ট

একটি ক্লিনিকের notification-গুলোর মডেল করুন। একটি notification হয় SMS (phone, text), নয় ই-মেইল (address, subject, text), নয়
একজন কর্মীর ফোন কল (phone, reason)।

1. একটি sealed interface ও তিনটি record লিখুন। compact constructor-এ যাচাই করুন SMS-এ সর্বোচ্চ 160 অক্ষর আছে এবং ই-মেইলের
   address-এ `@` আছে।
2. `default` ছাড়া একটি `switch` দিয়ে `costInPaisa(Notification n)` লিখুন। লম্বা ই-মেইলে বাড়তি খরচ নেই, আর কলের কারণ `URGENT`
   দিয়ে শুরু হলে খরচ বেশি; এর জন্য guard ব্যবহার করুন।
3. `summary(List<Notification> list)` লিখুন, যা stream দিয়ে type অনুযায়ী notification-গুলো দলে ভাগ করে গোনে।
4. চতুর্থ একটি type যোগ করুন, push message। compiler আপনাকে কয়টি জায়গা দেখায় লিখে রাখুন - আর এমন কোনো জায়গা আছে কি না যা সে
   **দেখায়নি**, কারণ সেখানে আপনি `default` বা `instanceof` ব্যবহার করেছিলেন।

## সারসংক্ষেপ

* Record কয়েকটি মান একসাথে বাঁধে; compact constructor সেগুলো যাচাই ও পরিষ্কার করে; `List.copyOf` কালেকশনকে রক্ষা করে।
* Sealed interface সব বিকল্পের তালিকা রাখে, তাই অসম্ভব সমন্বয় লেখাই যায় না।
* Pattern-matching `switch` type যাচাই করে, record খুলে ফেলে, আর `when` দিয়ে case আরও সূক্ষ্ম করে।
* `default` না থাকলে নতুন একটি type যেখানে যেখানে প্রভাব ফেলে, compiler সব জায়গা খুঁজে দেয় - এই সাহায্যটি বন্ধ করবেন না।
* Type-এর তালিকা খোলা রাখতে হলে বা অবজেক্ট সময়ের সাথে বদলালে override করা মেথড বা সাধারণ ক্লাস ব্যবহার করুন।
* এখানেই Advanced Java শেষ। এরপর: tooling, শুরু জাভায় নিয়ম মেনে ডিবাগ করা দিয়ে।
