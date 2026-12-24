---
title: break, continue, do-while ও Nested লুপ
objectives:
  - break দিয়ে লুপ আগেভাগে থামাতে এবং continue দিয়ে একটি iteration বাদ দিতে পারবেন।
  - বডি অন্তত একবার চালানো দরকার হলে do-while ব্যবহার করতে পারবেন।
  - grid, table ও জোড়ার জন্য nested লুপ লিখতে এবং iteration গুনতে পারবেন।
  - বাইরের লুপ থেকে বের হতে labelled break ব্যবহার করতে পারবেন - এবং কখন তা এড়াতে হবে জানবেন।
quiz:
  - question: এটি কী প্রিন্ট করবে?
    explanation: i যখন 4 হয়, break সঙ্গে সঙ্গে পুরো লুপ শেষ করে, তাই 4, 5 ও 6 কখনো প্রিন্ট হয় না।
  - question: এটি কী প্রিন্ট করবে?
    explanation: continue জোড় সংখ্যার ক্ষেত্রে বডির বাকিটুকু বাদ দিয়ে পরের iteration-এ চলে যায়।
  - question: এটি কী প্রিন্ট করবে?
    explanation: do-while শর্ত যাচাই করে বডির পরে, তাই 10 < 5 false হলেও বডি অন্তত একবার চলে।
  - question: বাইরের লুপ 4 বার চলে, আর বাইরের প্রতিটি iteration-এ ভেতরের লুপ চলে 5 বার। ভেতরের বডি মোট কয়বার চলবে?
    options: ["9", "5", "20", "45"]
    explanation: nested লুপে গুণ হয় - বাইরের 4 iteration x ভেতরের 5 iteration = 20।
  - question: "nested লুপের ভেতরে সাধারণ `break;` কোন লুপ থেকে বের হয়?"
    options: ["দুটো লুপ থেকেই", "শুধু সবচেয়ে ভেতরের যে লুপে এটি আছে", "শুধু বাইরের লুপ", "পুরো মেথড"]
    explanation: label ছাড়া break শুধু সবচেয়ে কাছের ঘিরে থাকা লুপ (বা switch) থেকে বের হয়। দুটো থেকে বের হতে labelled break অথবা return-সহ একটি মেথড ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করবে?
    explanation: continue শুধু ভেতরের লুপের চলতি পালাটি বাদ দেয়, তাই দুই সংখ্যা সমান এমন জোড়াগুলো বাদ পড়ে।
  - question: লুপ শুরুর আগেই শর্ত false। while লুপে আর do-while লুপে বডি কয়বার চলবে?
    options: ["0 ও 0", "0 ও 1", "1 ও 1", "1 ও 0"]
    explanation: while বডির আগে যাচাই করে, do-while যাচাই করে পরে, তাই do-while সবসময় বডি একবার চালায়।
exercise:
  prompt: >
    4 সারির একটি সমকোণী তারার ত্রিভুজ প্রিন্ট করুন: প্রথম সারিতে একটি `*`, দ্বিতীয়তে দুটি, এভাবে। starter প্রতি সারিতে
    4টি তারা প্রিন্ট করে, কারণ ভেতরের লুপের সীমা ভুল।
  hint: প্রতি সারির তারার সংখ্যা সারির নম্বরের সমান। ভেতরের লুপের সীমা কোন ভেরিয়েবল দিয়ে ঠিক হওয়া উচিত?
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তবের লুপ খুব কমই শুধু 1 থেকে 10 গোনে। আপনি লিস্টে কিছু খোঁজেন এবং পেলেই থেমে যান। রেকর্ড প্রসেস করেন, কিন্তু অবৈধগুলো
বাদ দেন। menu অন্তত একবার দেখান এবং ব্যবহারকারী "Exit" না বাছা পর্যন্ত বারবার দেখান। seat map, spreadsheet বা game board-এর
সারি-কলাম ধরে হাঁটেন। `break`, `continue`, `do-while` আর nested লুপ আপনাকে সেই নিয়ন্ত্রণ দেয়। কোডিং ইন্টারভিউতেও এগুলো
বারবার আসে ("যোগফল X হয় এমন প্রথম জোড়াটি বের করুন")।

## সহজ ব্যাখ্যা

**`break`** সঙ্গে সঙ্গে লুপ শেষ করে। execution চলে যায় লুপের *পরের* প্রথম statement-এ।

**`continue`** *চলতি* iteration-এর বাকিটুকু বাদ দিয়ে পরেরটিতে যায় (`for` লুপে `i++` update তবুও চলে)।

```java norun
for (int i = 1; i <= 10; i++) {
    if (i == 7) break;        // stop completely at 7
    if (i % 2 == 0) continue; // skip even numbers
    System.out.println(i);    // prints 1, 3, 5
}
```

**`do-while`** শর্ত যাচাই করে বডির *পরে*, তাই বডি **অন্তত একবার** চলে:

```java norun
int choice;
do {
    showMenu();
    choice = readChoice();
} while (choice != 0);
```

`while (...)`-এর পরের semicolon-টি খেয়াল করুন - সাধারণ while লুপের মতো নয়, এখানে এটি বাধ্যতামূলক।

**Nested লুপ** হলো লুপের ভেতরে লুপ। বাইরের লুপের প্রতিটি iteration-এ ভেতরের লুপ পুরোটা চলে। ভেতরের মোট iteration = বাইরের
সংখ্যা × ভেতরের সংখ্যা। ভাবুন "প্রতিটি সারির জন্য, প্রতিটি কলামের জন্য"।

**Labelled break।** সাধারণ `break` শুধু সবচেয়ে ভেতরের লুপ থেকে বের হয়। বাইরের লুপ থেকে বের হতে তার আগে একটি label দিন এবং
break-এ সেই নামটি লিখুন:

```java norun
search:
for (int r = 0; r < 3; r++) {
    for (int c = 0; c < 3; c++) {
        if (grid[r][c] == target) {
            break search;     // leaves BOTH loops
        }
    }
}
```

label বৈধ, কিন্তু পেশাদার কোডে বিরল। সাধারণত nested লুপগুলোকে একটি মেথডে সরিয়ে উত্তর পেলেই `return` করা বেশি পরিচ্ছন্ন -
মেথড শিখবেন পরের মডিউলে।

## বাস্তব জীবনের উপমা

আপনি এক গাদা পরীক্ষার খাতা দেখছেন। `continue` হলো "এই খাতাটা ফাঁকা, সরিয়ে রেখে পরেরটা নাও"। `break` হলো "fire alarm
বেজেছে, এখনই খাতা দেখা বন্ধ"। `do-while` হলো সেই দোকানদার, যিনি অন্তত একবার আপনাকে স্বাগত জানান, তারপর আপনি "না" না বলা
পর্যন্ত "আর কিছু লাগবে?" জিজ্ঞেস করতে থাকেন। nested লুপ হলো সিনেমা হলের usher, যিনি প্রতিটি আসন দেখেন: প্রতিটি সারির জন্য
সেই সারির প্রতিটি আসন ধরে হেঁটে যান।

## ছবিতে ব্যাখ্যা

```text
 Nested loop: rows = 3, cols = 4      (outer x inner = 12 visits)

        col: 1    2    3    4
 row 1     (1,1)(1,2)(1,3)(1,4)   <- inner loop runs fully
 row 2     (2,1)(2,2)(2,3)(2,4)   <- then outer moves on, inner restarts
 row 3     (3,1)(3,2)(3,3)(3,4)

 continue -> jump to next (r,c) in the same row
 break    -> leave the current row's inner loop, go to the next row
```

## কোড উদাহরণ

```java
public class Main {
    public static void main(String[] args) {
        // 1. break: find the first number above 100 divisible by 17
        int found = -1;
        for (int n = 101; n <= 1000; n++) {
            if (n % 17 == 0) {
                found = n;
                break;
            }
        }
        System.out.println("First multiple of 17 above 100: " + found);

        // 2. continue: sum only the positive readings
        int[] readings = {12, -3, 7, -1, 20};
        int total = 0;
        for (int r : readings) {
            if (r < 0) {
                continue;            // skip faulty sensor values
            }
            total += r;
        }
        System.out.println("Sum of valid readings: " + total);

        // 3. do-while: runs at least once
        int attempts = 0;
        int code;
        do {
            attempts++;
            code = attempts * 3;     // pretend each attempt returns a code
        } while (code < 10);
        System.out.println("Attempts needed: " + attempts);

        // 4. nested loops: a small multiplication grid
        for (int row = 1; row <= 3; row++) {
            for (int col = 1; col <= 4; col++) {
                System.out.print(row * col + "\t");
            }
            System.out.println();
        }

        // 5. labelled break: first pair (a, b) with a * b == 12
        outer:
        for (int a = 1; a <= 5; a++) {
            for (int b = 1; b <= 5; b++) {
                if (a * b == 12) {
                    System.out.println("Pair found: " + a + " x " + b);
                    break outer;
                }
            }
        }
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. **break।** লুপ 101, 102... পরীক্ষা করে। 102-তে (`17 × 6`) শর্ত true, আমরা সেটি রেখে সঙ্গে সঙ্গে `break` করি - বাকি
   898টি সংখ্যা পরীক্ষা করা হতো অকারণ পরিশ্রম।
2. **continue।** for-each লুপ `for (int r : readings)` অ্যারের প্রতিটি মান ঘুরে দেখে (অ্যারে আসবে পরের একটি মডিউলে)।
   ঋণাত্মক মান `continue`-তে পড়ে, তাই তাদের জন্য `total += r` বাদ যায়: 12 + 7 + 20 = `39`।
3. **do-while।** বডি চলে, তারপর শর্ত যাচাই হয়: attempts 1 → code 3, attempts 2 → code 6, attempts 3 → code 9,
   attempts 4 → code 12, এবার `12 < 10` false → থামে। `Attempts needed: 4`।
4. **Nested লুপ।** সারি 1-এর জন্য ভেতরের লুপ `1 2 3 4` প্রিন্ট করে, তারপর `println()` লাইন শেষ করে। সারি 2 (`2 4 6 8`) ও
   সারি 3 (`3 6 9 12`)-এর জন্য ভেতরের লুপ আবার শুরু হয়। `\t` হলো সাজানোর জন্য tab অক্ষর।
5. **Labelled break।** `a = 3, b = 4` হলে গুণফল 12, আমরা জোড়াটি প্রিন্ট করি এবং `break outer` দুটো লুপই শেষ করে। label না
   থাকলে বাইরের লুপ চলতে থাকত এবং `4 x 3`-ও প্রিন্ট করত।

## আরেকটি উদাহরণ

প্রথম উদাহরণে প্রতিটি টুল আলাদা আলাদা দেখানো হয়েছে। এখানে সেগুলো দুটি ধাঁধায় একসঙ্গে কাজ করে: মাঝ বরাবর সাজানো একটি
পিরামিড আঁকা, আর প্রথম সেই সমকোণী ত্রিভুজ খোঁজা যার তিন বাহুর যোগফল 30।

```java
public class Main {
    public static void main(String[] args) {
        int height = 4;
        for (int row = 1; row <= height; row++) {
            for (int s = 1; s <= height - row; s++) {
                System.out.print(" ");
            }
            for (int star = 1; star <= 2 * row - 1; star++) {
                System.out.print("*");
            }
            System.out.println();
        }

        int tried = 0;
        search:
        for (int a = 1; a < 30; a++) {
            for (int b = a; b < 30; b++) {
                int c = 30 - a - b;
                if (c <= b) {
                    continue;                 // c must be the longest side
                }
                tried++;
                if (a * a + b * b == c * c) {
                    System.out.println("Triangle: " + a + " " + b + " " + c);
                    break search;
                }
            }
        }
        System.out.println("Candidates tried: " + tried);
    }
}
```

এখানে নতুন যা আছে:

* **এক সারিতে দুটি ভেতরের লুপ**: প্রথমটি space প্রিন্ট করে, দ্বিতীয়টি তারা। দুটোর সীমাই `row`-এর ওপর নির্ভর করে।
* **ভেতরের লুপ `a` থেকে শুরু করা** একই জোড়া দুবার (`5, 12` ও `12, 5`) পরীক্ষা করা এড়ায়।
* **ছাঁকনি হিসেবে `continue`** আসল যাচাইয়ের আগেই অসম্ভব candidate-গুলো সরিয়ে দেয়।
* **আউটপুট:** পিরামিডের লাইনগুলো `*`, `***`, `*****` ও `*******`, যথাক্রমে 3, 2, 1 ও 0টি space দিয়ে মাঝে সাজানো, তারপর
  `Triangle: 5 12 13` এবং `Candidates tried: 54`।

## সাধারণ ভুলগুলো

* **`break` সব লুপ থেকে বের হয় ভাবা।** এটি শুধু সবচেয়ে ভেতরেরটি থেকে বের হয়।
* **while লুপে update-এর আগে `continue`।** `while (i < 10) { if (i == 5) continue; i++; }`-এ `i` চিরকাল 5-এ আটকে থাকে।
  আগে update করুন, অথবা `for` লুপ ব্যবহার করুন যেখানে update সবসময় চলে।
* **`do { } while (cond)`-এর পর semicolon ভুলে যাওয়া।** এটি compile error।
* **ভেতরের লুপে ভুল ভেরিয়েবল।** ভেতরের লুপে `j++`-এর বদলে `i++` লিখলে বিভ্রান্তিকর বাগ বা অসীম লুপ হয়। লুপ ভেরিয়েবলের
  `row` ও `col`-এর মতো অর্থবহ নাম দিন।
* **অজান্তে quadratic কাজ।** 100,000 আইটেমের ওপর দুটি nested লুপ মানে 10 billion ধাপ। বড় ডেটায় লুপ nest করার আগে
  iteration গুনে নিন।
* **সবখানে break/continue ব্যবহার।** পাঁচটা আলাদা বের হওয়ার পথওয়ালা লুপ পড়া কঠিন। প্রায়ই লুপের শর্তটি পরিষ্কার করে লেখাই
  ভালো।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখে প্রত্যাশিত ফলাফলের সঙ্গে মিলিয়ে দেখুন।

1. **তিনের গুণিতক বাদ।** 1 থেকে 10 পর্যন্ত সংখ্যা 3-এর গুণিতক বাদ দিয়ে এক লাইনে প্রিন্ট করুন। *প্রত্যাশিত:*
   `1 2 4 5 7 8 10`।
2. **do-while দিয়ে অঙ্ক।** `do-while` ব্যবহার করে `0`-এর অঙ্ক গুনুন। *প্রত্যাশিত:* `1`।
3. **প্রথম জোড়া।** 1 থেকে 10-এর ওপর দুটি nested লুপ চালিয়ে `a < b` ও `a + b == 11` এমন প্রথম জোড়া `a`, `b` প্রিন্ট করুন,
   তারপর দুটো লুপ থেকেই বের হয়ে যান। *প্রত্যাশিত:* `1 10`।

লুপ শেষই না হলে দেখুন কোনো `continue` লুপ ভেরিয়েবল বদলানোর লাইনটি ডিঙিয়ে যাচ্ছে কি না।

## ছোট অ্যাসাইনমেন্ট

1. 50-এর নিচের প্রতিটি মৌলিক সংখ্যা প্রিন্ট করুন। প্রতিটি candidate `n`-এর জন্য একটি ভেতরের লুপে 2 থেকে ওপরের দিকের
   divisor পরীক্ষা করুন, আর কোনোটি `n`-কে ভাগ করলেই `break` করুন।
2. nested লুপ দিয়ে এই নকশাটি (5 সারি) প্রিন্ট করুন, তারপর এমনভাবে বদলান যাতে ত্রিভুজটি উল্টে যায়:

```text
1
12
123
1234
12345
```

3. `do-while` দিয়ে একটি PIN prompt-এর অনুকরণ করুন: চেষ্টাগুলোর অ্যারে `{1111, 2222, 4321}` আর সঠিক PIN `4321` দেওয়া আছে;
   সঠিক PIN "দেওয়া" না হওয়া বা তিনবার চেষ্টা শেষ হওয়া পর্যন্ত লুপ চালান, তারপর ফল প্রিন্ট করুন।

## সারসংক্ষেপ

* `break` সবচেয়ে কাছের লুপ থেকে বের হয়; `continue` পরের iteration-এ চলে যায়।
* `do-while` বডির পরে যাচাই করে, তাই সবসময় অন্তত একবার চলে - menu ও আবার চেষ্টার prompt-এর জন্য আদর্শ।
* nested লুপে গুণ হয়: বাইরের × ভেতরের iteration। `row`/`col`-এর মতো স্পষ্ট নাম দিন।
* labelled `break outer;` বাইরের লুপ থেকে বের হয়, তবে মেথড বানিয়ে `return` করা সাধারণত বেশি পরিচ্ছন্ন।
* এরপর: মেথড - একটি logic-এর একবার নাম দিন, তারপর সবখানে ব্যবহার করুন।
