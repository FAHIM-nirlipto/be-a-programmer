---
title: if, else ও switch দিয়ে সিদ্ধান্ত নেওয়া
objectives:
  - ঠিক একটি পথ বেছে নেয় এমন if, if-else ও else-if chain লিখতে পারবেন।
  - "&&, || ও ! দিয়ে শর্ত জুড়তে এবং সবচেয়ে নির্দিষ্ট থেকে সাধারণ - এই ক্রমে যাচাই সাজাতে পারবেন।"
  - classic switch statement এবং arrow-সহ Java 14+ switch expression ব্যবহার করতে পারবেন।
  - fall-through বাগ, dangling else এবং == দিয়ে String তুলনা এড়াতে পারবেন।
quiz:
  - question: এটি কী প্রিন্ট করবে?
    explanation: chain প্রথম true শর্তেই থেমে যায়। 75 >= 80 false, 75 >= 70 true, তাই B প্রিন্ট হয় এবং বাকিটুকু বাদ যায়।
  - question: day-এর মান 2 হলে এই classic switch কী প্রিন্ট করবে?
    explanation: break না থাকলে classic switch পরের case-গুলোতে গড়িয়ে পড়ে (FALL THROUGH)। এটি switch-এর সবচেয়ে কুখ্যাত বাগ।
  - question: একটি String ইনপুট "yes"-এর সমান কি না যাচাই করার সঠিক উপায় কোনটি?
    options: ['input == "yes"', 'input.equals("yes")', 'input = "yes"', 'input.equals(yes)']
    explanation: == reference তুলনা করে (দুটো কি একই অবজেক্ট?)। equals অক্ষরগুলো তুলনা করে। String-এর বিষয়বস্তুর জন্য সবসময় equals ব্যবহার করুন।
  - question: "`String t = switch (d) { case 6, 7 -> \"weekend\"; default -> \"weekday\"; };`-এর মতো switch EXPRESSION-এর বিশেষত্ব কী?"
    options:
      - "প্রতিটি case-এর পর break লাগে"
      - "এটি একটি মান তৈরি করে, -> দিলে fall-through হয় না, আর সম্ভাব্য সব ইনপুট সামলাতে হয়"
      - "এটি শুধু boolean মান নিয়ে কাজ করে"
      - "এটি শুধু Java 8-এ পাওয়া যায়"
    explanation: switch expression (Java 14 থেকে standard) মান ফেরত দেয়, arrow case কখনো গড়িয়ে পড়ে না, আর compiler সব সম্ভাবনা সামলানো দাবি করে (সাধারণত default দিয়ে)।
  - question: এটি কী প্রিন্ট করবে?
    explanation: ব্লকওয়ালা arrow case yield দিয়ে মান ফেরত দেয়। শুধু মিলে যাওয়া case-টি চলে।
  - question: "x-এর মান 1 হলে `if (x > 5); { System.out.println(\"big\"); }` কী করে?"
    options:
      - "কিছুই প্রিন্ট করে না"
      - "big প্রিন্ট করে, কারণ semicolon দিয়ে if শেষ হয়ে যায় আর ব্লকটি সবসময় চলে"
      - "compile হয় না"
      - "exception ছোড়ে"
    explanation: semicolon একটি ফাঁকা statement, যা if-এর পুরো বডি হয়ে যায়। এর পরের ব্লকটি তখন নিছক একটি সাধারণ ব্লক।
exercise:
  prompt: >
    টিকিটের দাম বয়সের ওপর নির্ভর করে: 5-এর নিচে বিনামূল্যে (`0`), 5-17 বছর `150`, 18-59 বছর `300`, আর 60 বা তার বেশি
    `200`। প্রোগ্রামটি stdin থেকে বয়স পড়ে (টেস্টে `65`) এবং `Price: 200` প্রিন্ট করতে হবে। starter-এর শর্তগুলোর ক্রম
    ভুল এবং বয়স্কদের নিয়মটিও ভুল।
  hint: else-if chain প্রথম true শর্তেই থেমে যায়। age >= 18-এর আগে কোন শর্তটি যাচাই করা উচিত? আর 60 নিজে কি বয়স্কদের মধ্যে পড়ে?
---

## কেন এটা গুরুত্বপূর্ণ

যে প্রোগ্রাম সবসময় একই কাজ করে, তা খুব একটা কাজের নয়। আসল সফটওয়্যার অনবরত সিদ্ধান্ত নেয়: *পাসওয়ার্ড কি ঠিক? cart
কি খালি? পেমেন্ট কি দৈনিক সীমার বেশি? কোন discount প্রযোজ্য?* conditional statement দিয়েই কোড পথ বেছে নেয়। আবার
অনেক আসল production বাগও লুকিয়ে থাকে এখানেই - ভুল ক্রমে যাচাই করা শর্ত, বাদ পড়া `else`, ভুলে যাওয়া `break`। পরিষ্কার
করে শর্ত লিখতে পারা একজন পেশাদার developer-এর প্রথম দিকের লক্ষণগুলোর একটি।

## সহজ ব্যাখ্যা

**`if`** একটি ব্লক চালায় শুধু তখনই, যখন boolean শর্তটি `true`:

```java norun
if (balance < 0) {
    System.out.println("Warning: overdrawn");
}
```

**`if-else`** দুটি পথের একটি বেছে নেয়। **`else if`** কয়েকটি যাচাইকে শিকলের মতো জোড়ে; জাভা সেগুলো ওপর থেকে নিচে পরীক্ষা
করে এবং মিলে যাওয়া **প্রথম** ব্লকটিই শুধু চালায়। শেষের `else` বাকি সবকিছু ধরে।

```java norun
if (temp >= 35) {
    System.out.println("Very hot");
} else if (temp >= 25) {
    System.out.println("Warm");
} else {
    System.out.println("Cool");
}
```

chain যেহেতু প্রথম মিলেই থেমে যায়, তাই **ক্রম গুরুত্বপূর্ণ**: সবচেয়ে নির্দিষ্ট (বা সবচেয়ে কড়া) শর্তগুলো আগে রাখুন।
`temp >= 25` আগে থাকলে 40 ডিগ্রিতেও প্রিন্ট হতো "Warm"।

**`switch`** একটি মানকে কয়েকটি constant-এর সঙ্গে মিলিয়ে একটি শাখা বেছে নেয়। এটি `int`, `char`, `String` ও enum নিয়ে
কাজ করে। জাভায় এর দুটি রূপ আছে:

```java norun
// Classic switch STATEMENT (colon style) - needs break, or it falls through
switch (day) {
    case 6:
    case 7:
        System.out.println("Weekend");
        break;
    default:
        System.out.println("Weekday");
}

// Modern switch EXPRESSION (arrow style, standard since Java 14) - no fall-through, returns a value
String type = switch (day) {
    case 6, 7 -> "Weekend";
    case 1, 2, 3, 4, 5 -> "Weekday";
    default -> "Invalid day";
};
```

নতুন Java 21 কোডে arrow রূপটিই বেছে নিন: এটি ছোট, ভুল করে fall-through হয় না, আর expression হিসেবে ব্যবহার করলে compiler
আপনাকে সব সম্ভাবনা সামলাতে বাধ্য করে। arrow case-এ কয়েকটি statement থাকলে ব্লক ব্যবহার করুন এবং মান ফেরত দিতে `yield`
লিখুন: `case 0 -> { log(); yield "zero"; }`।

**Ternary operator** হলো ছোট্ট একটি if-else, যা একটি মান তৈরি করে: `String label = age >= 18 ? "adult" : "minor";`।
শুধু সহজ বাছাইয়ের জন্য এটি ব্যবহার করুন।

## বাস্তব জীবনের উপমা

conditional হলো রাস্তার মোড়ের দিকনির্দেশনা। `if-else if-else` chain হলো হাইওয়ের একের পর এক exit: আপনার গন্তব্যের সঙ্গে
মিলে যাওয়া **প্রথম** exit দিয়েই বেরিয়ে যান, বাকিগুলো আর দেখেন না। `switch` হলো লিফটের বোতাম প্যানেল: একটি নম্বর চাপেন,
সোজা সেই তলায় পৌঁছান। classic switch হলো ত্রুটিওয়ালা পুরোনো লিফট - কেউ stop (`break`) না চাপলে নিচের তলাগুলোতে যেতেই
থাকে। আধুনিক arrow switch ঠিক যেখানে বলেছেন সেখানেই থামে।

## ছবিতে ব্যাখ্যা

```text
            marks = 75
                |
         [ marks >= 80 ? ] --yes--> print "A" --+
                | no                            |
         [ marks >= 70 ? ] --yes--> print "B" --+   <- taken
                | no                            |
         [ marks >= 60 ? ] --yes--> print "C" --+
                | no                            |
             print "F" -------------------------+
                                                v
                                         continue program
```

## কোড উদাহরণ

```java
public class Main {
    public static void main(String[] args) {
        int amount = 12000;      // withdrawal request in taka
        int balance = 15000;
        boolean cardBlocked = false;
        int dailyLimit = 20000;

        if (cardBlocked) {
            System.out.println("Card is blocked.");
        } else if (amount <= 0) {
            System.out.println("Amount must be positive.");
        } else if (amount > balance) {
            System.out.println("Insufficient balance.");
        } else if (amount > dailyLimit) {
            System.out.println("Above daily limit.");
        } else {
            balance -= amount;
            System.out.println("Withdrawn " + amount + ", new balance " + balance);
        }

        String level = balance >= 5000 ? "normal" : "low";
        System.out.println("Balance level: " + level);

        int month = 2;
        int days = switch (month) {
            case 2 -> 28;
            case 4, 6, 9, 11 -> 30;
            case 1, 3, 5, 7, 8, 10, 12 -> 31;
            default -> -1;
        };
        System.out.println("Days in month " + month + ": " + days);

        String command = "stop";
        switch (command) {
            case "start" -> System.out.println("Starting...");
            case "stop" -> System.out.println("Stopping...");
            default -> System.out.println("Unknown command");
        }
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. টাকা তোলার যাচাইগুলো চলে গুরুত্বের ক্রমে: আগে ব্লক করা কার্ড, তারপর অবৈধ পরিমাণ, তারপর অপর্যাপ্ত টাকা, তারপর দৈনিক
   সীমা। সব সমস্যা বাতিল হলে তবেই `else` balance বদলায়। "আগে পাহারা, শেষে সফল পথ" - এই ক্রম পেশাদার কোডে খুব প্রচলিত।
2. `amount = 12000` ও `balance = 15000` হলে প্রথম চারটি শর্ত false, তাই `else` চলে:
   `Withdrawn 12000, new balance 3000`।
3. ternary যাচাই করে `3000 >= 5000` → false → তাই `level` হয় `"low"`।
4. switch **expression** `month`-কে দিনের সংখ্যায় রূপান্তর করে। `case 4, 6, 9, 11 ->` একসঙ্গে কয়েকটি label দেয়। এটি
   `days`-এ রাখা একটি expression, তাই প্রতিটি `int`-এর জন্য মান দিতেই হবে - এজন্য `default`।
5. শেষ switch-টি একটি `String`-এর ওপর arrow-সহ **statement**। শুধু `"stop"` শাখাটি চলে - `break` লাগে না।

## আরেকটি উদাহরণ

প্রথম উদাহরণ ছিল ক্যাশ মেশিন। পার্সেল ডেলিভারির ফি আলাদা ধরনের: একটি নিয়ম আরেকটির ওপর নির্ভর করে, তাই কিছু শর্ত থাকে
অন্য শর্তের *ভেতরে*, আর switch-এর একটি case-এ একাধিক লাইন লাগে।

```java
public class Main {
    public static void main(String[] args) {
        String city = "Sylhet";
        double weightKg = 3.5;
        char speed = 'E';                 // E = express, N = normal
        boolean member = true;

        int fee;
        if ("Dhaka".equals(city)) {
            fee = 60;
        } else {
            fee = 120;
            if (weightKg > 2) {           // only outside Dhaka
                fee += 30;
            }
        }

        fee = switch (speed) {
            case 'E' -> {
                int extra = fee / 2;
                yield fee + extra;
            }
            case 'N' -> fee;
            default -> -1;
        };

        if (member && fee > 100) {
            fee -= 25;
        }
        System.out.println("Delivery fee: " + fee);
    }
}
```

এখানে নতুন যা আছে:

* **Nested `if`।** ওজনের নিয়মটি যাচাই হয় শুধু ঢাকার বাইরের পার্সেলে।
* **`char`-এর ওপর `switch`**, যা expression হিসেবে `fee`-এর পুরোনো মান বদলে দেয়।
* **`yield`** এমন case থেকে মান ফেরত দেয় যার ব্লকে একাধিক statement লাগে।
* **সংখ্যাগুলো অনুসরণ করুন:** ঢাকার বাইরে তাই 120, ওজনে যোগ হয় 30 (150), express যোগ করে অর্ধেক (225), member ছাড় কমায়
  25, তাই আউটপুট `Delivery fee: 200`।

## সাধারণ ভুলগুলো

* **else-if chain-এ ভুল ক্রম।** সংকীর্ণ শর্ত চওড়া শর্তের আগে রাখুন (`>= 90` আগে, `>= 50` পরে)।
* **শর্তের পরে `;` দেওয়া।** `if (x > 5);` সঙ্গে সঙ্গে `if` শেষ করে দেয়, আর নিচের ব্লকটি *সবসময়* চলে।
* **brace বাদ দেওয়া।** `if (ok) doA(); doB();` - indentation যা-ই বলুক, শর্তের অধীনে থাকে শুধু `doA()`। সবসময় `{ }`
  ব্যবহার করুন।
* **`==` দিয়ে String তুলনা।** `"yes".equals(input)` ব্যবহার করুন - literal-টি আগে রাখলে `input` `null` হলেও
  `NullPointerException` হয় না।
* **classic switch-এ `break` ভুলে যাওয়া।** execution পরের case-এ গড়িয়ে পড়ে। arrow case বেছে নিন।
* **range-এ overlap বা ফাঁক।** `if (age < 18) ... else if (age > 18)` ঠিক 18-কে ভুলে যায়। সীমার মানগুলো পরীক্ষা করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখে প্রত্যাশিত ফলাফলের সঙ্গে মিলিয়ে দেখুন।

1. **চিহ্ন।** একটি ভেরিয়েবলে `-8` রেখে `positive`, `negative` বা `zero` প্রিন্ট করুন। *প্রত্যাশিত:* `negative`।
2. **তিনটির মধ্যে সবচেয়ে বড়।** শুধু `if` ব্যবহার করে `14`, `52` ও `37`-এর সবচেয়ে বড়টি প্রিন্ট করুন। *প্রত্যাশিত:*
   `52`।
3. **ঋতু।** প্রতি case-এ কয়েকটি label-সহ switch expression দিয়ে `7` নম্বর মাসকে ঋতুর নামে রূপান্তর করুন: মাস 3-5
   `summer`, 6-10 `rainy`, বাকিগুলো `winter`। *প্রত্যাশিত:* `rainy`।

প্রতিটি প্রোগ্রাম `0` বা দুটি সমান সংখ্যার মতো সীমার মান দিয়ে আবার পরীক্ষা করুন।

## ছোট অ্যাসাইনমেন্ট

বিদ্যুৎ বিলের একটি প্রোগ্রাম লিখুন: 100 ইউনিট পর্যন্ত প্রতি ইউনিট 5 টাকা, 101-300 ইউনিটে প্রতি ইউনিট 7 টাকা (শুধু
100-এর ওপরের ইউনিটগুলোর জন্য), আর 300-এর ওপরের অংশে প্রতি ইউনিট 10 টাকা। বিল 2000 টাকা ছাড়ালে 5% surcharge যোগ করুন।
0, 100, 101, 300, 301 ও 500 ইউনিট দিয়ে পরীক্ষা করে প্রতিটি ফল হাতে মিলিয়ে দেখুন - শর্ত সবচেয়ে বেশি ভাঙে সীমার মানেই।
এরপর এমন একটি switch expression লিখুন যা grade অক্ষরকে (`'A'`, `'B'`, `'C'`, `'F'`) একটি মেসেজে রূপান্তর করে।

## সারসংক্ষেপ

* `if` / `else if` / `else` ঠিক একটি মিলে যাওয়া শাখা চালায়, ওপর থেকে নিচে যাচাই করে - যাচাইয়ের ক্রম ভেবেচিন্তে সাজান।
* সবসময় brace ব্যবহার করুন, `if (...)`-এর পর কখনো `;` দেবেন না, আর String তুলনা করুন `equals` দিয়ে।
* ternary `cond ? a : b` হলো মানের জন্য সংক্ষিপ্ত if-else।
* `:`-ওয়ালা classic `switch` `break` ছাড়া গড়িয়ে পড়ে; আধুনিক arrow `switch` (Java 14+) পড়ে না, আর expression হিসেবে
  মান ফেরত দেয় ও সব সম্ভাবনা সামলাতে হয়।
* এরপর: লুপ, যাতে লাইন কপি না করেই প্রোগ্রাম একই কাজ বারবার করতে পারে।
