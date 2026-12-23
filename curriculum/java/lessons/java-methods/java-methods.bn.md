---
title: "মেথড - লজিকের নাম দেওয়া ও বারবার ব্যবহার করা"
objectives:
  - প্যারামিটার ও return type সহ একটি মেথড ঘোষণা করা এবং সেটিকে কল করা।
  - void মেথড এবং মান ফেরত দেওয়া মেথডের পার্থক্য ব্যাখ্যা করা।
  - মেথড overload করা এবং জাভা কোনটি কল করবে তা কীভাবে ঠিক করে সেটি ব্যাখ্যা করা।
  - pass-by-value ব্যাখ্যা করা এবং একটি মেথড কেন কলারের int ভেরিয়েবল বদলাতে পারে না তা বোঝানো।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: square(3) ফেরত দেয় 9 আর square(4) ফেরত দেয় 16; 9 + 16 = 25।
  - question: এটি কী প্রিন্ট করে?
    explanation: জাভা মানটির একটি COPY পাঠায়। মেথডটি তার নিজের কপি n বদলায়; কলারের score 5-ই থেকে যায়। এর বদলে নতুন মানটি return করুন।
  - question: কোন মেথড সিগনেচারটি এমন একটি মেথড সঠিকভাবে ঘোষণা করে যা দুটি double নেয় এবং তাদের গড় ফেরত দেয়?
    options:
      - "static average(double a, double b)"
      - "static double average(double a, double b)"
      - "static void average(double a, b)"
      - "double static average(a, b)"
    explanation: "একটি মেথডের দরকার একটি return type (double), একটি নাম এবং টাইপসহ প্যারামিটারের তালিকা: (double a, double b)।"
  - question: দুটি মেথডের নাম `area` - একটি নেয় `(double radius)`, অন্যটি `(double w, double h)`। একে কী বলে?
    options: ["Overriding", "Overloading", "Recursion", "Shadowing"]
    explanation: একই ক্লাসে একই নাম কিন্তু আলাদা প্যারামিটার তালিকা - এটাই overloading। যে ভার্সনের প্যারামিটার আর্গুমেন্টের সাথে মেলে, জাভা সেটিই বেছে নেয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: ভেতরের কল twice(3)-এ একটি আর্গুমেন্ট, তাই প্রথম ভার্সনটি চলে এবং 6 ফেরত দেয়। এরপর বাইরের কলে দুটি আর্গুমেন্ট (6, 4), তাই দ্বিতীয় ভার্সনটি চলে - twice(6) + twice(4) = 12 + 8 = 20।
  - question: "`static void printTotal(int a, int b)` তার আর্গুমেন্টগুলোর যোগফল প্রিন্ট করে। `int t = printTotal(2, 3);` কেন compile হয় না?"
    options:
      - "একটি মেথড শুধু একবারই কল করা যায়"
      - "void মেথড কিছুই ফেরত দেয় না, তাই t-তে রাখার মতো কোনো মান নেই"
      - "আর্গুমেন্ট 2 ও 3 আগে ভেরিয়েবলে রাখতে হবে"
      - "কলের আগে printTotal-এর জন্য return কীওয়ার্ড লিখতে হবে"
    explanation: কোনো মান প্রিন্ট করা আর সেটি return করা এক জিনিস নয়। void মেথড কলারকে কিছুই ফেরত দেয় না, তাই সেটিকে কোনো এক্সপ্রেশনের ভেতরে ব্যবহার করা যায় না। যোগফলটি আবার কাজে লাগাতে চাইলে মেথডটিকে int হিসেবে ঘোষণা করুন এবং a + b return করুন।
exercise:
  prompt: >
    `max3` মেথডটি এমনভাবে সম্পূর্ণ করুন যাতে এটি তার তিনটি আর্গুমেন্টের মধ্যে সবচেয়ে বড়টি ফেরত দেয়। `main` এটিকে
    4, 19 ও 7 দিয়ে কল করে এবং `Largest: 19` প্রিন্ট করার কথা। স্টার্টার কোডটি সবসময় প্রথম আর্গুমেন্টটিই ফেরত দেয়।
  hint: দুটি if স্টেটমেন্ট ব্যবহার করুন - b যদি best-এর চেয়ে বড় হয়, best হয়ে যাবে b; তারপর c-এর জন্য একই কাজ করুন। (Math.max দিয়েও হয়।)
---

## কেন এটা গুরুত্বপূর্ণ

এতদিন সবকিছু `main`-এর ভেতরেই ছিল। বিশ লাইনের প্রোগ্রামে তাতে সমস্যা নেই, কিন্তু বাস্তব প্রোগ্রামে থাকে হাজার হাজার
লাইন। একই VAT-এর হিসাব যদি দশ জায়গায় লেখা থাকে আর করের হার বদলে যায়, তাহলে আপনাকে দশটিই খুঁজে বের করে ঠিক করতে হবে -
এবং একটি না একটি বাদ পড়বেই। **মেথড** দিয়ে আপনি একটি লজিক একবারই লেখেন, তাকে একটি অর্থপূর্ণ নাম দেন, আর যেখানে দরকার
সেখান থেকে কল করেন। ভালো নামের মেথড কোডকে গল্পের মতো পড়ার উপযোগীও করে তোলে:
`if (isEligible(applicant)) sendOffer(applicant);`। চাকরির ইন্টারভিউ আর code review-তে "এই অংশটা আলাদা মেথডে নিয়ে যান"
সবচেয়ে বেশি শোনা পরামর্শগুলোর একটি।

## সহজ ব্যাখ্যা

**মেথড** হলো নাম দেওয়া একটি কোড ব্লক, যা ইনপুট নিতে পারে (**প্যারামিটার**) এবং একটি ফলাফল ফেরত দিতে পারে
(**return value**)।

```java norun
static double priceWithVat(double price, double vatRate) {
    double vat = price * vatRate;
    return price + vat;
}
```

* `static` - মেথডটি ক্লাসের নিজের; কোনো অবজেক্ট তৈরি না করেই `main` থেকে একে কল করা যায় (অবজেক্ট আসবে OOP ধাপে)।
* `double` - **return type**: মেথডটি কী ধরনের মান ফেরত দেয়। কিছুই ফেরত না দিলে `void` ব্যবহার করুন।
* `priceWithVat` - নাম: একটি ক্রিয়াপদ বা প্রশ্ন, camelCase-এ লেখা।
* `(double price, double vatRate)` - **প্যারামিটার**: লোকাল ভেরিয়েবল, যেগুলো কলারের পাঠানো মান গ্রহণ করে।
* `return price + vat;` - মেথডটি শেষ করে এবং মানটি কলারের হাতে তুলে দেয়।

মেথডটিকে **কল করা**: `double total = priceWithVat(1000, 0.15);`। কলের ভেতরের মানগুলোকে (`1000`, `0.15`) বলে
**আর্গুমেন্ট**। অবস্থান অনুযায়ী এগুলো প্যারামিটারের সাথে মেলানো হয় এবং এদের টাইপ সামঞ্জস্যপূর্ণ হতে হয়।

একটি `void` মেথড কাজ করে কিন্তু কিছু ফেরত দেয় না - সাধারণত কিছু প্রিন্ট করে বা কিছু বদলায়:

```java norun
static void printLine(int width) {
    System.out.println("-".repeat(width));
}
```

**Overloading** মানে একাধিক মেথডের নাম একই, কিন্তু প্যারামিটারের তালিকা আলাদা। আর্গুমেন্টের সাথে যেটি মেলে জাভা সেটিই
বেছে নেয়: `area(2.0)` কল করে বৃত্তের ভার্সনটি, `area(3.0, 4.0)` কল করে আয়তক্ষেত্রের ভার্সনটি। শুধু return type আলাদা
হলে overload আলাদা করা যায় না।

**Pass-by-value।** জাভা সবসময় প্রতিটি আর্গুমেন্টের মানের একটি *কপি* পাঠায়। কোনো মেথড তার `int` প্যারামিটার বদলালে
কলারের ভেরিয়েবল বদলায় না। (অবজেক্টের ক্ষেত্রে কপি হওয়া মানটি একটি *reference*, যা আপনি ক্লাসের মডিউলে বিস্তারিত দেখবেন -
তখন মেথডটি অবজেক্টটিকে বদলাতে পারে, কিন্তু কলারের ভেরিয়েবল কোন অবজেক্টের দিকে নির্দেশ করছে সেটি বদলাতে পারে না।)

**Scope।** মেথডের ভেতরে ঘোষণা করা ভেরিয়েবল শুধু সেই মেথডের ভেতরেই থাকে। দুটি মেথডের প্রতিটিতে `total` নামের একটি করে
ভেরিয়েবল থাকতে পারে, কোনো সংঘর্ষ ছাড়াই।

## বাস্তব জীবনের উপমা

মেথড অনেকটা কফি মেশিনের মতো। আপনি ইনপুট দেন (পানি, কফি বিন, পছন্দের সাইজ - এগুলো প্যারামিটার), মেশিন ভেতরে তার
কাজ করে যা আপনার দেখার দরকার নেই, আর শেষে একটি জিনিস ফেরত দেয় (এক কাপ কফি - return value)। কফি খেতে চাইলে প্রতিবার
আপনি মেশিনটি নতুন করে বানান না; শুধু বোতাম চাপেন (মেথড কল করেন)। Overloading হলো এমন একটি মেশিন যার "Coffee" নামের
একাধিক বোতাম আলাদা আলাদা ইনপুট নেয়: একটি শুধু এক শট কফির জন্য, আরেকটি এক শটের সাথে দুধের জন্য। Pass-by-value হলো
ব্যারিস্তাকে আপনার লয়্যালটি কার্ডের একটি ফটোকপি দেওয়া: কপির উপর তিনি যা-ই আঁকিবুঁকি করুন, আপনার আসল কার্ড পরিষ্কারই থাকে।

## ছবিতে ব্যাখ্যা

```text
 main                              priceWithVat
 +---------------------------+     +----------------------------+
 | total = priceWithVat(     | --> | price   = 1000.0  (copy)   |
 |           1000, 0.15);    |     | vatRate = 0.15    (copy)   |
 |                           |     | vat     = 150.0            |
 | total = 1150.0  <---------+---- | return 1150.0              |
 +---------------------------+     +----------------------------+
   each call gets its own fresh set of local variables (a stack frame)
```

## কোড উদাহরণ

```java
public class Main {

    static double priceWithVat(double price, double vatRate) {
        return price + price * vatRate;
    }

    static boolean isEven(int n) {
        return n % 2 == 0;
    }

    static int sumUpTo(int limit) {
        int sum = 0;
        for (int i = 1; i <= limit; i++) {
            sum += i;
        }
        return sum;
    }

    static double area(double radius) {                 // circle
        return Math.PI * radius * radius;
    }

    static double area(double width, double height) {   // rectangle (overload)
        return width * height;
    }

    static void printReceiptLine(String item, double amount) {
        System.out.printf("%-10s %8.2f%n", item, amount);
    }

    static void tryToChange(int value) {
        value = 999;                                     // changes only the local copy
    }

    public static void main(String[] args) {
        printReceiptLine("Laptop", priceWithVat(50000, 0.15));
        printReceiptLine("Mouse", priceWithVat(800, 0.15));

        System.out.println("Is 42 even? " + isEven(42));
        System.out.println("Sum 1..10 = " + sumUpTo(10));
        System.out.printf("Circle area: %.2f%n", area(2.0));
        System.out.println("Rectangle area: " + area(3.0, 4.0));

        int original = 5;
        tryToChange(original);
        System.out.println("original is still " + original);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `main` কল করে `priceWithVat(50000, 0.15)`। জাভা মেথডটির জন্য একটি নতুন stack frame তৈরি করে, যেখানে
   `price = 50000.0` এবং `vatRate = 0.15`; হিসাব করে পায় `57500.0` এবং সেটি return করে।
2. সেই return value সরাসরি চলে যায় `printReceiptLine`-এ, যা সেটিকে ফরম্যাট করে: `%-10s` নামটিকে 10 অক্ষরের ঘরে বাঁ
   দিকে সাজায়, `%8.2f` অঙ্কটিকে 8 অক্ষরের ঘরে ডান দিকে সাজায়, দশমিকের পরে 2 ঘর রেখে।
3. `isEven(42)` একটি `boolean` ফেরত দেয় - যেসব মেথড হ্যাঁ/না প্রশ্নের উত্তর দেয় তাদের নাম সাধারণত হয় `isX`, `hasX`
   বা `canX`।
4. `sumUpTo(10)`-এর ভেতরে একটি লুপ আছে; কলার দেখে শুধু নাম আর ফলাফল `55`। খুঁটিনাটি এভাবে আড়াল করে রাখাকেই বলে
   **abstraction**।
5. `area(2.0)` মেলে এক-প্যারামিটারের overload-টির সাথে (বৃত্ত, প্রায় `12.57`); `area(3.0, 4.0)` মেলে
   দুই-প্যারামিটারের overload-টির সাথে (`12.0`)।
6. `tryToChange(original)` পায় `5`-এর একটি কপি, নিজের কপিটিকে 999 বানায়, তারপর ফিরে আসে। `original` বদলায় না।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি ছিল কয়েকটি আলাদা আলাদা ছোট মেথডের সংগ্রহ। বাস্তব কোড দেখতে বরং এই উদাহরণটির মতো: একটি কুরিয়ার
কোম্পানি প্রথম কিলোগ্রামের জন্য ঢাকার ভেতরে 60 টাকা আর ঢাকার বাইরে 120 টাকা নেয়, সাথে প্রতিটি বাড়তি কিলোগ্রামের
(বা তার অংশের) জন্য 20 টাকা। এখানে মেথডগুলো **একে অপরকে কল করে**, ভুল ইনপুট শুরুতেই ফিরিয়ে দেয়, আর একটি overload
অন্যটির জন্য একটি ডিফল্ট মান জোগায়।

```java
public class Main {

    static int deliveryFee(double weightKg, boolean insideDhaka) {
        if (weightKg <= 0) {
            return -1;                                   // guard clause: invalid input, leave early
        }
        int fee = 120;
        if (insideDhaka) {
            fee = 60;
        }
        if (weightKg > 1) {
            fee += (int) Math.ceil(weightKg - 1) * 20;   // 20 taka for each extra kg (or part of one)
        }
        return fee;
    }

    static int deliveryFee(double weightKg) {            // overload: "inside Dhaka" is the default
        return deliveryFee(weightKg, true);
    }

    static String describe(double weightKg, boolean insideDhaka) {
        int fee = deliveryFee(weightKg, insideDhaka);
        if (fee < 0) {
            return "invalid weight";
        }
        return weightKg + " kg -> " + fee + " taka";
    }

    public static void main(String[] args) {
        System.out.println(describe(0.5, true));
        System.out.println(describe(2.3, false));
        System.out.println(describe(-4, true));
        System.out.println("Default area: " + deliveryFee(3.0));
    }
}
```

এখানে নতুন যা আছে:

* **একটি guard clause।** `deliveryFee` সবার আগে অসম্ভব ইনপুট পরীক্ষা করে এবং সাথে সাথে `return -1;` দিয়ে বেরিয়ে যায়।
  একটি মেথডে একাধিক `return` স্টেটমেন্ট থাকতে পারে; যেটিতে প্রথম পৌঁছানো হয় সেটিই মেথড শেষ করে দেয়, ফলে বডির বাকি
  অংশ সবসময় শুধু বৈধ ওজনই দেখে।
* **একটি overload অন্যটিকে কল করে।** `deliveryFee(3.0)` শুধু কাজটি `deliveryFee(3.0, true)`-এর কাছে পাঠিয়ে দেয়। দাম
  ঠিক করার নিয়মটি একবারই লেখা আছে, ছোট ভার্সনটি কেবল ডিফল্ট মানটি বসিয়ে দেয়। জাভায় প্যারামিটারের ডিফল্ট মান বলে কিছু
  নেই - একই সুবিধা এভাবেই পাওয়া যায়।
* **একটি মেথড, যা অন্য মেথডের উপর দাঁড়িয়ে আছে।** ফি কীভাবে হিসাব হয় তা `describe` জানে না; সে শুধু `deliveryFee`
  কল করে, ফলাফলটি দেখে এবং একটি `String` return করে। সহায়ক মেথডগুলোর ভেতরে কিছুই প্রিন্ট হয় না - প্রিন্ট করে শুধু
  `main` - তাই প্রতিটি মেথড আবার ব্যবহার করা যায় এবং টেস্ট করা যায়।
* **`describe(2.3, false)` ট্রেস করলে:** ফি শুরু হয় 120 থেকে; বাড়তি ওজন 1.3 kg, `Math.ceil` সেটিকে উপরের দিকে
  রাউন্ড করে 2.0 বানায়, আর 2 × 20 = 40 যোগ হয়: 160।
* আউটপুট হলো `0.5 kg -> 60 taka`, `2.3 kg -> 160 taka`, `invalid weight` এবং `Default area: 100` (প্রথম
  কিলোগ্রামের জন্য 60, সাথে 2 × 20)।

## সাধারণ ভুলগুলো

* **`return` লিখতে ভুলে যাওয়া।** যে মেথড void নয়, তাকে *প্রতিটি* পথেই একটি মান return করতে হবে, নইলে পাবেন
  `error: missing return statement`।
* **return value উপেক্ষা করা।** শুধু `priceWithVat(100, 0.15);` লিখলে একটি মান হিসাব হয় এবং ফেলে দেওয়া হয়। মানটি
  কোথাও রাখুন বা ব্যবহার করুন।
* **return না করে প্রিন্ট করা।** যে মেথড ফলাফল প্রিন্ট করে ফেলে, তাকে আর কোনো হিসাবে কাজে লাগানো যায় না। মান return
  করুন, আর প্রিন্টের কাজটি কলারের উপর ছেড়ে দিন।
* **মেথড কলারের primitive বদলে দেবে বলে আশা করা।** নতুন মানটি return করুন: `score = addTen(score);`।
* **যে মেথড অনেক বেশি কাজ করে।** মেথডটি বর্ণনা করতে যদি "এবং" লাগে (`readValidateAndSaveAndEmail`), সেটিকে ভাগ করুন।
  ভালো মেথড ছোট হয় এবং একটিই কাজ করে।
* **অস্পষ্ট নাম।** `doIt`, `calc2` আর `process` পাঠককে কিছুই বলে না। এমন ক্রিয়াপদ ব্যবহার করুন যা ফলাফলটি বোঝায়:
  `calculateDiscount`, `isValidEmail`।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ `Main`-এর ভেতরে একটি `static` মেথড হিসেবে লিখুন, `main` থেকে কল করুন,
তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **ঘনফল।** `static int cube(int n)` লিখুন যা `n * n * n` ফেরত দেয়, তারপর `cube(3) + cube(2)` প্রিন্ট করুন।
   *প্রত্যাশিত:* `35`।
2. **লুপের ভেতরে হ্যাঁ/না মেথড।** `static boolean isDivisible(int n, int by)` লিখুন, যা true হবে যখন `n`-কে `by`
   দিয়ে ভাগ করলে কোনো ভাগশেষ থাকে না। `main`-এ 1 থেকে 30 পর্যন্ত লুপ চালিয়ে গুনুন কয়টি সংখ্যা 3 **অথবা** 5 দিয়ে
   বিভাজ্য। *প্রত্যাশিত:* `14`।
3. **লুপ ও edge case সহ একটি মেথড।** `static int power(int base, int exponent)` লিখুন, যা একটি লুপ দিয়ে `base`-কে
   নিজের সাথে `exponent` বার গুণ করে (`Math.pow` ছাড়া)। `power(2, 10)` এবং `power(5, 0)` প্রিন্ট করুন।
   *প্রত্যাশিত:* `1024` এবং `1`।

ফলাফল ভুল এলে মেথডের প্রথম লাইনেই প্যারামিটারগুলো প্রিন্ট করুন - মেথডের বেশিরভাগ বাগ হয় ভুল আর্গুমেন্ট, নয়তো এমন
একটি `return` যা লুপের ভেতরে বসে মেথডটিকে সময়ের আগেই শেষ করে দেয়।

## ছোট অ্যাসাইনমেন্ট

একটি ছোট "grade toolkit" ক্লাস লিখুন, যাতে নিচের মেথডগুলো থাকবে, এবং প্রতিটিকে `main` থেকে কয়েক রকম ইনপুট দিয়ে কল
করুন:

* `static double average(int a, int b, int c)` - integer division-এর কথা মনে রাখুন।
* `static char letterGrade(double avg)` - 80+ হলে `'A'`, 65+ হলে `'B'`, 50+ হলে `'C'`, নইলে `'F'`।
* `static boolean passed(double avg)` - 50 বা তার বেশি হলে true।
* `static void printReport(String name, int a, int b, int c)` - উপরের তিনটি মেথড ব্যবহার করে এক লাইন প্রিন্ট করে।

এরপর একটি overload `average(int a, int b)` যোগ করুন এবং যাচাই করুন যে দুটি ভার্সনই ঠিকমতো কল হচ্ছে।

## সারসংক্ষেপ

* একটি মেথডের থাকে একটি return type (অথবা `void`), একটি নাম, প্যারামিটার এবং একটি বডি; `return` একটি মান ফেরত পাঠায়।
* আর্গুমেন্টগুলো অবস্থান অনুযায়ী প্যারামিটারের সাথে মেলে; জাভা মানের কপি পাঠায় (pass-by-value)।
* Overloading = একই নাম, আলাদা প্যারামিটার তালিকা।
* লোকাল ভেরিয়েবল শুধু নিজের মেথডের ভেতরেই বেঁচে থাকে; প্রতিটি কল একটি নতুন stack frame পায়।
* ছোট, ভালো নামের এবং মান return করা মেথড টেস্ট করা ও আবার ব্যবহার করা সহজ।
* এরপর: অ্যারে - একই টাইপের অনেকগুলো মান একটি নামের নিচে রাখা।
