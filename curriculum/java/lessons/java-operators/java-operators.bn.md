---
title: "Operator - মানগুলোকে একসঙ্গে কাজে লাগানো"
objectives:
  - integer division ও remainder operator %-সহ arithmetic operator ব্যবহার করতে পারবেন।
  - compound assignment (+=, -=...) এবং increment/decrement (++, --) ঠিকভাবে ব্যবহার করতে পারবেন।
  - relational operator দিয়ে মান তুলনা করতে এবং &&, || ও ! দিয়ে শর্ত জুড়তে পারবেন।
  - operator precedence থেকে ফল অনুমান করতে এবং উদ্দেশ্য স্পষ্ট করতে parentheses যোগ করতে পারবেন।
quiz:
  - question: এটি কী প্রিন্ট করবে?
    explanation: 17 / 5 হলো integer division (3), আর 17 % 5 হলো ভাগশেষ (2)।
  - question: এটি কী প্রিন্ট করবে?
    explanation: x++ হিসাবে পুরোনো মান 5 ব্যবহার করে, তারপর x-কে 6 করে। তাই y = 15 আর x = 6।
  - question: age 18 থেকে 60-এর মধ্যে (দুই প্রান্তসহ) থাকলে কোন expression true হবে?
    options: ["age > 18 || age < 60", "age >= 18 && age <= 60", "18 <= age <= 60", "age >= 18 & age =< 60"]
    explanation: দুটো শর্তই সত্য হতে হবে, তাই && লাগবে। জাভা 18 <= age <= 60-এর মতো chain সমর্থন করে না, আর =< কোনো operator নয়।
  - question: এটি কী প্রিন্ট করবে?
    explanation: "*-এর precedence +-এর চেয়ে বেশি, তাই 3 * 4 আগে হয়। parentheses এই ক্রম বদলে দেয়।"
  - question: "user null হলেও `if (user != null && user.isActive())` কেন নিরাপদ?"
    options:
      - "কারণ && দুই পাশই একসঙ্গে যাচাই করে"
      - "কারণ বাঁ পাশ false হলেই && থেমে যায় (short-circuit), তাই isActive() কখনো কল হয় না"
      - "কারণ null-কে true ধরা হয়"
      - "এটি নিরাপদ নয়; সবসময় exception ছোড়ে"
    explanation: "&& short-circuit করে: বাঁ operand false হলে ডান পাশটি যাচাই করা হয় না।"
  - question: এটি কী প্রিন্ট করবে?
    explanation: x হয় 15, তারপর 30, আর 30 % 7-এর ভাগশেষ 2।
  - question: কোন expression সবসময় `!(hasTicket && hasId)`-এর সমান ফল দেয়?
    options:
      - "!hasTicket && !hasId"
      - "!hasTicket || !hasId"
      - "hasTicket || hasId"
      - "!hasTicket || hasId"
    explanation: '"দুটোই নয়" মানে অন্তত একটি নেই। এই নিয়মের নাম De Morgan''s law।'
exercise:
  prompt: >
    একটি দোকান 12টির প্যাকেটে কলম বিক্রি করে। `pens = 100` হলে কয়টি পূর্ণ প্যাকেট হবে আর কয়টি কলম বাকি থাকবে তা
    `Packs: 8, left: 4` ফরম্যাটে প্রিন্ট করুন। starter ভুল সংখ্যা প্রিন্ট করছে।
  hint: পূর্ণ প্যাকেট আসে integer division (/) থেকে। যা বাকি থাকে তা আসে remainder operator (%) থেকে।
---

## কেন এটা গুরুত্বপূর্ণ

ভেরিয়েবল মান রাখে; **operator** সেই মান দিয়ে কাজ করায়। shopping cart-এর মোট হিসাব, পাসওয়ার্ড যথেষ্ট লম্বা কি না যাচাই,
ব্যবহারকারীর বয়স যথেষ্ট কি না ঠিক করা, বিল ভাগ করা, একটি সংখ্যা জোড় কি না বের করা - সবই operator। হিসাবে নতুনদের বেশিরভাগ
বাগ আসে তিনটি জায়গা থেকে: integer division, `x++` আর `++x`-এর পার্থক্য, এবং precedence-এর চমক। এ তিনটি আয়ত্ত করুন,
আপনার হিসাব প্রথমবারেই ঠিক হবে।

## সহজ ব্যাখ্যা

**Operator** হলো একটি চিহ্ন, যা এক বা একাধিক মান (operand) নিয়ে একটি নতুন মান তৈরি করে।

**Arithmetic operator**

| Operator | মানে | উদাহরণ | ফল |
|---|---|---|---|
| `+` | যোগ (বা String জোড়া) | `7 + 2` | `9` |
| `-` | বিয়োগ | `7 - 2` | `5` |
| `*` | গুণ | `7 * 2` | `14` |
| `/` | ভাগ | `7 / 2` / `7.0 / 2` | `3` / `3.5` |
| `%` | ভাগশেষ (modulo) | `7 % 2` | `1` |

`%` আশ্চর্যরকম কাজের: `n % 2 == 0` মানে "n জোড়", `n % 10` শেষ অঙ্কটি দেয়, আর `total % size` বলে দেয় দল বানানোর পর কী
বাকি রইল।

**Assignment ও compound assignment**: `=` একটি মান রাখে। `x += 5` হলো `x = x + 5`-এর সংক্ষিপ্ত রূপ; `-=`, `*=`, `/=` আর
`%=`-ও একইভাবে কাজ করে।

**Increment ও decrement**: `x++` আর `++x` দুটোই `x`-এ 1 যোগ করে; `x--` আর `--x` 1 বিয়োগ করে। পার্থক্য ধরা পড়ে শুধু যখন
এটি বড় কোনো expression-এর ভেতরে ব্যবহার হয়:

* `x++` (postfix) - *আগে পুরোনো মান ব্যবহার করো, তারপর বাড়াও*।
* `++x` (prefix) - *আগে বাড়াও, তারপর নতুন মান ব্যবহার করো*।

**Relational operator** তুলনা করে একটি `boolean` দেয়: `==`, `!=`, `<`, `>`, `<=`, `>=`।

**Logical operator** boolean জোড়ে: `&&` (and), `||` (or), `!` (not)। `&&` আর `||` হলো **short-circuit** operator: উত্তর
জানা হয়ে গেলেই জাভা যাচাই করা থামিয়ে দেয়।

**Precedence** (কে আগে), পরিচিতগুলোর ক্ষেত্রে বেশি থেকে কম:

```text
 ++ -- !  (unary)
 *  /  %
 +  -
 <  >  <=  >=
 ==  !=
 &&
 ||
 =  +=  -=  ...   (assignment, last)
```

সন্দেহ হলে parentheses দিন। এতে কোনো খরচ নেই, আর পরের পাঠকের কাছে আপনার উদ্দেশ্য পরিষ্কার হয়ে যায়।

## বাস্তব জীবনের উপমা

বাড়তি কয়েকটা বোতামওয়ালা একটি ক্যালকুলেটরের কথা ভাবুন। `+ - * /` হলো চেনা বোতাম। `%` হলো "কী বাকি রইল?" বোতাম, যা
দোকানদার 100টি ডিম 30টির ট্রেতে সাজানোর সময় ব্যবহার করেন: তিনটি পূর্ণ ট্রে, দশটি ডিম বাকি। relational operator হলো
টিকিট চেকারের প্রশ্ন - "আপনার বয়স কি অন্তত 18?" - যার উত্তর শুধু হ্যাঁ বা না। logical operator সেই প্রশ্নগুলো জোড়ে:
"আপনার কি টিকিট **এবং** ID আছে?" - টিকিটই না থাকলে চেকার ID-র দিকে তাকানও না। এটাই short-circuiting।

## কোড উদাহরণ

```java
public class Main {
    public static void main(String[] args) {
        int price = 250;          // taka per item
        int quantity = 3;
        int total = price * quantity;
        total -= 50;              // discount voucher: total = total - 50
        System.out.println("Total after voucher: " + total);

        int minutes = 135;
        System.out.println(minutes / 60 + " h " + minutes % 60 + " min");

        int n = 7;
        boolean isEven = n % 2 == 0;
        System.out.println(n + " is even? " + isEven);

        int counter = 10;
        int a = counter++;        // a gets 10, counter becomes 11
        int b = ++counter;        // counter becomes 12, b gets 12
        System.out.println("a=" + a + " b=" + b + " counter=" + counter);

        int age = 22;
        boolean hasTicket = true;
        boolean canEnter = age >= 18 && hasTicket;
        System.out.println("Can enter: " + canEnter);
        System.out.println("Not allowed: " + !canEnter);

        double average = (double) (85 + 90 + 78) / 3;
        System.out.printf("Average: %.2f%n", average);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `price * quantity` = `750`। `total -= 50` এটিকে করে `700`।
2. `minutes / 60` হলো `2` (integer division) আর `minutes % 60` হলো `15`, তাই লাইনটি প্রিন্ট করে `2 h 15 min`।
3. `n % 2 == 0` - আগে `%` চলে (`7 % 2` হলো `1`), তারপর `==` `1`-কে `0`-এর সঙ্গে তুলনা করে → `false`।
4. `int a = counter++;` **পুরোনো** মান `10` রাখে `a`-তে, তারপর `counter` বাড়িয়ে `11` করে।
5. `int b = ++counter;` আগে বাড়ায় (`12`), তারপর `12` রাখে `b`-তে।
6. `age >= 18 && hasTicket` - দুই পাশই `true`, তাই `canEnter` হলো `true`; `!canEnter` একে উল্টে `false` করে।
7. `(double) (85 + 90 + 78) / 3` - আগে parentheses-এর ভেতরের যোগ হয় (`253`), cast সেটিকে করে `253.0`, আর ভাগ দেয়
   `84.333...`, যা প্রিন্ট হয় `84.33`।

## আরেকটি উদাহরণ

প্রথম উদাহরণ ছিল দোকানের বিল। এটি সময় আর নিরাপত্তা নিয়ে: একটি বাস রাতে দেরিতে ছাড়ে, পৌঁছানোর সময় মাঝরাত পেরিয়ে যায়,
আর একদল মানুষ ভাড়া ভাগ করে - দলটি হয়তো শূন্য জনের।

```java
public class Main {
    public static void main(String[] args) {
        int startHour = 22;
        int startMinute = 45;
        int tripMinutes = 200;

        int totalMinutes = startHour * 60 + startMinute + tripMinutes;
        int arrivalHour = totalMinutes / 60 % 24;     // % 24 wraps past midnight
        int arrivalMinute = totalMinutes % 60;
        System.out.println("Arrives at " + arrivalHour + ":" + arrivalMinute);

        int ticketNumber = 4827;
        int digitSum = ticketNumber % 10 + ticketNumber / 10 % 10
                + ticketNumber / 100 % 10 + ticketNumber / 1000;
        System.out.println("Digit sum: " + digitSum);

        int fare = 900;
        int people = 0;
        boolean expensive = people != 0 && fare / people > 200;
        System.out.println("Expensive per head: " + expensive);

        System.out.println(-7 % 3);
        System.out.println(Math.floorMod(-7, 3));
    }
}
```

এখানে নতুন যা আছে:

* **চক্রাকারে ঘোরাতে `%`।** `totalMinutes / 60` হলো `26`, আর `26 % 24` হলো `2`, তাই প্রথম লাইন `Arrives at 2:5`।
  (`2:05` প্রিন্ট করতে formatting লাগবে: `printf`-এ `%02d`।)
* **সংখ্যা ভেঙে অঙ্ক বের করা।** `/ 10`, `/ 100` অঙ্ক সরিয়ে দেয় আর `% 10` শেষটি রাখে: 7 + 2 + 8 + 4 মিলে
  `Digit sum: 21`।
* **পাহারাদার হিসেবে short-circuit।** `people != 0` হলো `false`, তাই `fare / people` কখনো হিসাবই হয় না এবং কোনো
  `ArithmeticException` আসে না: `Expensive per head: false`।
* **ঋণাত্মক ভাগশেষ।** শেষ দুটি লাইন `-1` এবং `2`।

## সাধারণ ভুলগুলো

* **`==`-এর জায়গায় `=`।** `=` মান দেয়, `==` তুলনা করে। জাভায় `int`-এর বেলায় `if (x = 5)` compile হয় না, যা একটি
  চমৎকার সুরক্ষা - কিন্তু `boolean` ভেরিয়েবলে `if (done = true)` compile হয় এবং সবসময় true থাকে।
* **গড় হিসাবে integer division।** `int` দিয়ে `(a + b + c) / 3` ভগ্নাংশ ফেলে দেয়। cast করুন অথবা `3.0` দিয়ে ভাগ করুন।
* **তুলনার chain।** `0 < x < 10` compile হয় না। লিখুন `x > 0 && x < 10`।
* **জটিল expression-এ `++`-এর বাড়াবাড়ি।** `y = x++ + ++x;` বৈধ, কিন্তু পড়া যায় না। `x++` আলাদা লাইনে লিখুন।
* **String জোড়ার চমক।** `"Sum: " + 2 + 3` প্রিন্ট করে `Sum: 23`। লিখুন `"Sum: " + (2 + 3)`।
* **`==` দিয়ে `double` তুলনা।** `0.1 + 0.2 == 0.3` হলো `false`। ছোট একটি সহনসীমা দিয়ে তুলনা করুন:
  `Math.abs(a - b) < 1e-9`।
* **ঋণাত্মক ভাগশেষ।** জাভায় `-7 % 3` হলো `-1`, `2` নয়: ফলের চিহ্ন হয় বাঁ operand-এর মতো। `2` দরকার হলে
  `Math.floorMod(-7, 3)` ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখে প্রত্যাশিত ফলাফলের সঙ্গে মিলিয়ে দেখুন।

1. **জোড় না বিজোড়।** একটি ভেরিয়েবলে `46` রেখে "এটি কি জোড়?" boolean-টি প্রিন্ট করুন। *প্রত্যাশিত:* `true`।
2. **ভাংতি।** `787` টাকার জন্য কয়টি 500, 100 ও 50 টাকার নোট লাগবে আর কত বাকি থাকবে প্রিন্ট করুন। *প্রত্যাশিত:*
   `1 2 1 37`।
3. **Leap year।** কোনো বছর leap year হয় যদি 4 দিয়ে ভাগ যায় কিন্তু 100 দিয়ে না যায়, অথবা 400 দিয়ে ভাগ যায়। একটিমাত্র
   boolean expression-এ লিখে `2024`, `1900` ও `2000` দিয়ে পরীক্ষা করুন। *প্রত্যাশিত:* `true`, `false`, `true`।

আগে parentheses লিখুন, তারপর তুলনাগুলো বসান।

## ছোট অ্যাসাইনমেন্ট

এমন একটি প্রোগ্রাম লিখুন যা `int seconds = 100000;` দিয়ে শুরু করে শুধু `/` আর `%` ব্যবহার করে সেটিকে দিন, ঘণ্টা, মিনিট ও
সেকেন্ডে (`1 d 3 h 46 min 40 s`) প্রিন্ট করে। তারপর `isWeekendLong` নামে একটি boolean যোগ করুন, যা true হবে যদি দিনের
সংখ্যা অন্তত 2 হয় **অথবা** ঘণ্টা অন্তত 20 হয়, এবং সেটি প্রিন্ট করুন। `seconds`-এ কয়েকটি ভিন্ন মান দিয়ে প্রতিটি উত্তর
হাতে মিলিয়ে দেখুন।

## সারসংক্ষেপ

* Arithmetic: `+ - * / %`। দুটি `int`-এর ভাগ হয় পূর্ণসংখ্যায়; `%` ভাগশেষ দেয়।
* `+=`, `-=`, `*=`... ভেরিয়েবলকে নিজের জায়গায় update করে। `x++` আগে ব্যবহার করে পরে বাড়ায়; `++x` আগে বাড়িয়ে পরে
  ব্যবহার করে।
* তুলনা `boolean` দেয়; `&&`, `||`, `!` দিয়ে জুড়ুন - `&&`/`||` short-circuit করে।
* Precedence: প্রথমে unary, তারপর `* / %`, তারপর `+ -`, তারপর তুলনা, তারপর `&&`, `||`, assignment। parentheses ব্যবহার
  করুন।
* এরপর: এই boolean expression দিয়ে `if`, `else` আর `switch`-এ সিদ্ধান্ত নেওয়া।
