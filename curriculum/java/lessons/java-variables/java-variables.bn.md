---
title: ভেরিয়েবল ও Data Type
objectives:
  - ভেরিয়েবল কী এবং জাভার প্রতিটি ভেরিয়েবলের কেন একটি type থাকে তা ব্যাখ্যা করতে পারবেন।
  - int, long, double, boolean, char ও String-এর মধ্যে সঠিকটি বেছে নিতে পারবেন।
  - ভেরিয়েবল declare, initialise ও update করতে পারবেন।
  - integer division ও overflow-এর অপ্রত্যাশিত ফল এড়াতে পারবেন।
quiz:
  - question: একটি সাধারণ প্রোগ্রামে 149.50-এর মতো দাম রাখতে কোন type ব্যবহার করবেন?
    options: ["int", "double", "boolean", "char"]
    explanation: double দশমিক অংশসহ সংখ্যা রাখে। (আসল টাকা-পয়সার সিস্টেমে BigDecimal ব্যবহার হয় - পরে দেখবেন।)
  - question: এটি কী প্রিন্ট করবে?
    explanation: দুটো operand-ই int, তাই জাভা integer division করে এবং .5 অংশটি ফেলে দেয়।
  - question: কোন লাইনটি compile হবে না?
    options: ['int age = 25;', 'String name = "Rina";', 'boolean ready = "true";', 'char grade = ''A'';']
    explanation: 'double quote-এর ভেতরের "true" একটি String, boolean নয়। boolean literal লেখা হয় quote ছাড়া true।'
  - question: ভেরিয়েবল declare করা আর initialise করার মধ্যে পার্থক্য কী?
    options:
      - "declare করলে মান পায়; initialise করলে type পায়"
      - "declare করলে type-সহ নাম দেওয়া বাক্স তৈরি হয়; initialise করলে তাতে প্রথম মান রাখা হয়"
      - "কোনো পার্থক্য নেই"
      - "initialise করা যায় শুধু init নামের মেথডের ভেতরে"
    explanation: "int score; হলো declare। score = 0; হলো initialise। int score = 0; এক লাইনে দুটোই করে।"
  - question: এটি কী প্রিন্ট করবে?
    explanation: int-এ cast করলে দশমিক অংশ কেটে যায় (round হয় না), আর মূল ভেরিয়েবল d বদলায় না।
  - question: পৃথিবীর জনসংখ্যা, প্রায় 800 কোটি, রাখতে হবে। কোন type উপযুক্ত?
    options: ["int", "long", "char", "boolean"]
    explanation: int প্রায় 2.1 billion-এ গিয়ে থামে। long অনেক বড় পূর্ণসংখ্যা রাখে; literal-টি L দিয়ে লিখুন, যেমন 8_000_000_000L।
exercise:
  prompt: >
    নিচের প্রোগ্রামটির 45.5 দামের 3টি খাতার মোট খরচ প্রিন্ট করার কথা। এটি ভুল মান প্রিন্ট করছে। `price`-এর type (এবং
    আর যা লাগে) ঠিক করুন যাতে `136.5` প্রিন্ট হয়।
  hint: int 45.5 রাখতে পারে না। কোন type পারে?
---

## কেন এটা গুরুত্বপূর্ণ

আপনি জীবনে যত প্রোগ্রাম লিখবেন, সবই কিছু না কিছু মনে রাখে: ব্যবহারকারীর নাম, cart-এ কয়টা জিনিস, পেমেন্ট সফল হলো কি
না, এই মুহূর্তে ঢাকার তাপমাত্রা। যে প্রোগ্রাম কিছুই মনে রাখতে পারে না, সে শুধু একটাই বাঁধা কাজ করতে পারে।
**ভেরিয়েবল** দিয়ে প্রোগ্রাম মনে রাখে, আর **type** দিয়ে জাভা নিশ্চিত করে যে সংখ্যার জায়গায় ভুল করে নাম ঢুকে না পড়ে।

জাভা *statically typed*: প্রোগ্রাম রান হওয়ার আগেই প্রতিটি ভেরিয়েবলের type জানা থাকে। শুনতে কড়া লাগে, আসলেও কড়া -
তবে এর ফলে কোনো ব্যবহারকারী দেখার আগেই compiler গোটা একেক জাতের বাগ আপনার হয়ে ধরে ফেলে।

## সহজ ব্যাখ্যা

**ভেরিয়েবল** হলো মেমরিতে নাম দেওয়া একটি বাক্স, যাতে একটি মান থাকে।

* **নাম** দিয়ে আপনি বাক্সটিকে ডাকেন (`age`, `totalPrice`, `isLoggedIn`)।
* **type** বলে দেয় বাক্সে কোন ধরনের মান ধরবে (পূর্ণসংখ্যার জন্য `int`, টেক্সটের জন্য `String`...)।
* **মান** হলো এই মুহূর্তে ভেতরে যা আছে। পরে বদলে ফেলা যায় - এজন্যই নাম *variable*।

```java norun
int age = 25;
```

লাইনটি বাঁ থেকে ডানে পড়ুন: *"একটি `int`-এর বাক্স বানাও, তার নাম দাও `age`, আর তাতে `25` রাখো।"*

যে type-গুলো সবচেয়ে বেশি ব্যবহার করবেন:

| Type | কী রাখে | উদাহরণ | মন্তব্য |
|---|---|---|---|
| `int` | পূর্ণসংখ্যা | `42`, `-7` | প্রায় ±2.1 billion |
| `long` | বড় পূর্ণসংখ্যা | `8_000_000_000L` | শেষের `L` খেয়াল করুন |
| `double` | দশমিক সংখ্যা | `3.14`, `-0.5` | আনুমানিক, নিচের ভুলগুলো দেখুন |
| `boolean` | true / false | `true` | quote ছাড়া |
| `char` | একটি অক্ষর | `'A'` | single quote |
| `String` | টেক্সট | `"Hello"` | double quote; এটি ক্লাস, primitive নয় |

`int`, `long`, `double`, `boolean` আর `char` হলো **primitive type** - মানটি সরাসরি বাক্সের ভেতরে থাকে। `String` হলো
**reference type** - বাক্সে থাকে একটি String অবজেক্টের reference (ঠিকানা)। এই পার্থক্য কেন গুরুত্বপূর্ণ, তা Classes and
Objects মডিউলে শিখবেন।

## বাস্তব জীবনের উপমা

রান্নাঘরের লেবেল লাগানো বয়ামগুলোর কথা ভাবুন। একটিতে লেখা **SUGAR**, আরেকটিতে **RICE**। লেবেলটি হলো ভেরিয়েবলের
*নাম*। বয়ামের আকার-আকৃতি হলো *type*: স্প্যাগেটির লম্বা সরু বয়ামে চাল ভালো ধরে না, আর লবণদানিতে এক লিটার তেল আঁটে না।
ভেতরের জিনিসটি হলো *মান* - চিনির বয়াম খালি করে আবার ভরতে পারেন, কিন্তু তাতে চাল ঢালবেন না, কারণ বাড়ির সবাই লেবেলে
ভরসা করে।

জাভা হলো সেই কড়া রাঁধুনি, যে চিনির বয়ামে চাল ঢালতে দেবে না। এই কড়াকড়ি প্রথম এক সপ্তাহ বিরক্তিকর লাগে, তারপর পুরো
ক্যারিয়ার আপনাকে বাঁচায়।

## ছবিতে ব্যাখ্যা

```text
 Memory (simplified)

 name       type      value
 +---------+---------+-------------------------+
 | age     | int     | 25                      |   primitive: value stored directly
 +---------+---------+-------------------------+
 | price   | double  | 45.5                    |
 +---------+---------+-------------------------+
 | ready   | boolean | true                    |
 +---------+---------+-------------------------+
 | name    | String  | ref ---> [ "Rina" ]     |   reference: points to an object
 +---------+---------+-------------------------+
```

## কোড উদাহরণ

```java
public class Main {
    public static void main(String[] args) {
        String name = "Rina";       // text
        int age = 21;               // whole number
        double height = 1.62;       // decimal number (metres)
        boolean isStudent = true;   // yes / no
        char grade = 'A';           // one character

        System.out.println(name + " is " + age + " years old.");
        System.out.println("Height: " + height + " m, student: " + isStudent + ", grade: " + grade);

        age = age + 1;              // a birthday! update the value
        System.out.println("Next year " + name + " will be " + age);

        int apples = 7;
        int people = 2;
        System.out.println("Each person gets " + apples / people + " apples");          // integer division
        System.out.println("Exactly: " + (double) apples / people + " apples each");    // cast first
    }
}
```

**Run** চেপে শেষ দুটি লাইন তুলনা করুন।

## ধাপে ধাপে বিশ্লেষণ

1. `String name = "Rina";` একটি `String` ভেরিয়েবল declare করে এবং `Rina` টেক্সট দিয়ে initialise করে।
2. `int age = 21;` `age` নামে একটি `int` বাক্স বানায়, যাতে থাকে `21`।
3. `double height = 1.62;` `double` ব্যবহার করে, কারণ উচ্চতায় দশমিক অংশ আছে।
4. `boolean isStudent = true;` - boolean বাক্সে শুধু `true` বা `false` ধরে।
5. `char grade = 'A';` - **single** quote-এর ভেতরে একটিমাত্র অক্ষর।
6. `name + " is " + age + ...` - `+`-এর এক পাশে String থাকলে জাভা অন্য পাশটিকে টেক্সটে রূপান্তর করে জুড়ে দেয়। একে বলে
   *string concatenation*।
7. `age = age + 1;` বর্তমান মান (21) পড়ে, 1 যোগ করে, আর 22 সেই একই বাক্সে রাখে। শুরুতে `int` নেই, কারণ ভেরিয়েবলটি
   আগে থেকেই আছে - আবার `int age = ...` লিখলে compile error হতো।
8. `apples / people` হলো দুটি `int`-এর `7 / 2`, তাই জাভা **integer division** করে এবং উত্তর হয় `3`।
9. `(double) apples / people` আগে `apples`-কে `7.0`-এ রূপান্তর করে (একে বলে *cast*), ফলে ভাগটি দশমিকে হয় এবং উত্তর
   `3.5`।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একজন মানুষের তথ্য রাখা হয়েছিল। এবার ভিডিও ডাউনলোড স্ক্রিনের পেছনের সংখ্যাগুলো লিখুন, যেখানে মান বড় হয়ে
যায় আর type সত্যিই গুরুত্ব পায়: byte হিসেবে সাইজটি একটি `int`-এ ধরে না।

```java
public class Main {
    public static void main(String[] args) {
        final int BYTES_PER_KB = 1024;          // a constant: it cannot change
        int fileSizeMb = 3000;

        int wrong = fileSizeMb * BYTES_PER_KB * BYTES_PER_KB;              // int * int: overflows
        long right = (long) fileSizeMb * BYTES_PER_KB * BYTES_PER_KB;      // long from the start
        System.out.println("int result : " + wrong);
        System.out.println("long result: " + right);

        double speedMbPerSecond = 7.5;
        double seconds = fileSizeMb / speedMbPerSecond;
        int wholeMinutes = (int) (seconds / 60);                           // cut the fraction
        System.out.println("Seconds: " + seconds);
        System.out.println("Whole minutes: " + wholeMinutes);

        char quality = 'A';
        quality++;                               // a char is stored as a number
        System.out.println("Next quality level: " + quality);
    }
}
```

এখানে নতুন যা আছে:

* **`final`** এমন ভেরিয়েবল বানায় যাতে শুধু একবারই মান দেওয়া যায়। প্রচলিত নিয়মে constant লেখা হয় `UPPER_CASE`-এ।
* **হিসাবের মাঝখানে overflow।** পরে যেখানেই রাখুন, `int * int` হিসাব হয় `int` হিসেবেই; তাই গুণ করার *আগে* একটি
  operand-কে `long`-এ cast করা হয়েছে। প্রথম দুটি লাইন হলো `int result : -1149239296` এবং `long result: 3145728000`।
* **`double` থেকে `int`-এ casting** দশমিক অংশ ফেলে দেয়: `400.0 / 60` হলো `6.66...`, তাই ওই অংশের শেষ লাইন দুটি
  `Seconds: 400.0` এবং `Whole minutes: 6`।
* **`char` আসলে একটি ছোট সংখ্যা** (তার Unicode code), তাই `quality++` `'A'` থেকে `'B'`-তে যায়:
  `Next quality level: B`।

## সাধারণ ভুলগুলো

* **Integer division।** `7 / 2` হলো `3`, `3.5` নয়। দশমিক দরকার হলে অন্তত একটি operand-কে `double` করুন: `7.0 / 2`
  অথবা `(double) a / b`।
* **ভেরিয়েবল আবার declare করা।** `int age = 21; int age = 22;` compile হয় না ("variable age is already defined")।
  মান বদলাতে লিখুন `age = 22;`।
* **quote গুলিয়ে ফেলা।** `'A'` হলো `char`, `"A"` হলো `String`, `"true"` হলো `String`, `true` হলো `boolean`।
* **মান দেওয়ার আগেই ভেরিয়েবল ব্যবহার।** `int total;` হিসেবে declare করা local ভেরিয়েবল পড়ার আগে তাতে মান দিতে হবে, না
  হলে compiler বলবে "variable total might not have been initialized"।
* **Overflow।** `int` 2,147,483,647-এর ওপরে যেতে পারে না। `int big = 2_000_000_000 + 2_000_000_000;` চুপচাপ ঘুরে গিয়ে
  ঋণাত্মক সংখ্যা হয়ে যায়। জনসংখ্যা বা millisecond-এর মতো বড় গণনায় `long` ব্যবহার করুন।
* **টাকার হিসাবে `double`-এ ভরসা।** `0.1 + 0.2` প্রিন্ট করে `0.30000000000000004`। আসল আর্থিক কোডে
  `java.math.BigDecimal` ব্যবহার করুন।

```java norun
int total;
System.out.println(total); // compile error: variable total might not have been initialized
```

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখে প্রত্যাশিত ফলাফলের সঙ্গে মিলিয়ে দেখুন।

1. **আয়তক্ষেত্র।** প্রস্থ `8` ও উচ্চতা `5` রেখে ক্ষেত্রফল প্রিন্ট করুন। *প্রত্যাশিত:* `40`।
2. **অদলবদল।** `int a = 3;` ও `int b = 9;` নিয়ে তৃতীয় একটি ভেরিয়েবল দিয়ে মান দুটো অদলবদল করুন, তারপর প্রিন্ট করুন
   `a + " " + b`। *প্রত্যাশিত:* `9 3`।
3. **সঠিক ভাগ।** `100` টাকা `8` জন বন্ধুর মধ্যে ভাগ করে সঠিক অংশটি দশমিকে প্রিন্ট করুন। *প্রত্যাশিত:* `12.5`।

কোনো ফল "কাটা পড়েছে" মনে হলে `/`-এর দুই পাশের type দেখুন।

## ছোট অ্যাসাইনমেন্ট

এমন একটি প্রোগ্রাম লিখুন যা আপনার (বা কাল্পনিক কারও) তথ্য **অন্তত পাঁচটি ভিন্ন type-এর পাঁচটি ভেরিয়েবলে** রাখে: নাম,
বয়স, উচ্চতা, ল্যাপটপ আছে কি না, আর শহরের প্রথম অক্ষর। সবগুলো ব্যবহার করে একটি বাক্য প্রিন্ট করুন। তারপর মাসে তার বয়স
(`age * 12`) হিসাব করে প্রিন্ট করার একটি লাইন যোগ করুন। শেষে `int` ভেরিয়েবলে `"twenty"` রাখার চেষ্টা করুন, রান করুন এবং
compiler-এর error মন দিয়ে পড়ুন - ওই মেসেজটিই compiler-এর আপনাকে রক্ষা করা।

## সারসংক্ষেপ

* ভেরিয়েবল হলো **type** ও **মান**-সহ একটি নাম দেওয়া বাক্স; প্রোগ্রাম রান হওয়ার আগেই জাভা type পরীক্ষা করে।
* পূর্ণসংখ্যার জন্য `int`, খুব বড় হলে `long`, দশমিকের জন্য `double`, হ্যাঁ/না-এর জন্য `boolean`, একটি অক্ষরের জন্য
  `char` আর টেক্সটের জন্য `String`।
* একবার declare করুন (`int age = 21;`), বহুবার update করুন (`age = 22;`)।
* `int / int` হলো integer division - ভগ্নাংশ দরকার হলে `double`-এ cast করুন।
* এরপর **operator** দিয়ে ভেরিয়েবল জুড়ে প্রোগ্রামকে হিসাব করতে ও সিদ্ধান্ত নিতে শেখাবেন।
