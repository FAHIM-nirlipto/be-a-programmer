---
title: "অ্যারে - অনেক মান, একটি নাম"
objectives:
  - অ্যারে তৈরি করা, index দিয়ে উপাদান পড়া ও লেখা, এবং length ব্যবহার করা।
  - index লুপ এবং enhanced for-each লুপ দিয়ে অ্যারের উপর লুপ চালানো।
  - প্রিন্ট, সর্ট, fill ও কপি করার জন্য java.util.Arrays ব্যবহার করা।
  - ArrayIndexOutOfBoundsException ও off-by-one ভুল চিনতে পারা এবং প্রতিরোধ করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: index শুরু হয় 0 থেকে, তাই nums[2] হলো তৃতীয় উপাদান, 15। length হলো উপাদানের সংখ্যা, 6।
  - question: একটি অ্যারের length 5। এর শেষ উপাদানের index কত?
    options: ["5", "4", "6", "-1"]
    explanation: বৈধ index হলো 0 থেকে length - 1, অর্থাৎ 0..4। index 5 পড়তে গেলে ArrayIndexOutOfBoundsException হয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: অ্যারে হলো অবজেক্ট। b = a শুধু reference কপি করে, তাই দুটি ভেরিয়েবলই একই অ্যারের দিকে নির্দেশ করে। সত্যিকারের কপির জন্য Arrays.copyOf বা clone() ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: নতুন অ্যারে ডিফল্ট মান দিয়ে ভরা থাকে - int-এর জন্য 0, double-এর জন্য 0.0, boolean-এর জন্য false, অবজেক্টের জন্য null।
  - question: কোন কোডটি একটি int অ্যারেকে [3, 1, 2] আকারে প্রিন্ট করে?
    options:
      - "System.out.println(arr);"
      - "System.out.println(Arrays.toString(arr));"
      - "System.out.println(arr.toString());"
      - "System.out.println(arr[]);"
    explanation: অ্যারে সরাসরি প্রিন্ট করলে [I@1b6d3586-এর মতো কিছু দেখায় (টাইপ ও hash)। Arrays.toString ভেতরের মানগুলো সাজিয়ে দেখায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: copyOf 4 length-এর একটি আলাদা অ্যারে বানায় - তিনটি মান আর একটি ডিফল্ট 0। এরপর a সর্ট করলে শুধু a-ই বদলায় (2, 5, 9), তাই a[0] হলো 2, অথচ কপিটি এখনো 5 দিয়ে শুরু হয় এবং শেষে থাকে বাড়তি 0।
  - question: "`int[] marks = {70, 80};` তারপর `for (int m : marks) { m = m + 5; }`। লুপের পরে অ্যারেতে কী থাকে?"
    options:
      - "{75, 85} - for-each প্রতিটি উপাদান আপডেট করে"
      - "{70, 80} - m প্রতিটি উপাদানের একটি কপি, তাই m বদলালে অ্যারেতে কোনো প্রভাব পড়ে না"
      - "{75, 80} - শুধু প্রথম উপাদানটি আপডেট হয়"
      - "কিছুই না - কোডটি ArrayIndexOutOfBoundsException ছোড়ে"
    explanation: for-each লুপে ভেরিয়েবলটি প্রতিটি মানের একটি কপি পায়। তাতে নতুন মান বসালে শুধু সেই লোকাল কপিটিই বদলায়। উপাদান বদলাতে হলে অবস্থানটি দরকার - অর্থাৎ index লুপ, যেখানে marks[i] = marks[i] + 5।
exercise:
  prompt: >
    অ্যারের কয়টি তাপমাত্রা 30-এর বেশি তা গুনুন এবং `Hot days: 3` প্রিন্ট করুন। স্টার্টার কোডের লুপটি শেষ উপাদানটি
    বাদ দিয়ে যায়, তাই এটি ভুল সংখ্যা প্রিন্ট করে।
  hint: শেষ বৈধ index হলো temps.length - 1, তাই শর্তটি এমন হতে হবে যাতে i সেখানে পৌঁছাতে পারে। i < temps.length আর i < temps.length - 1 তুলনা করে দেখুন।
---

## কেন এটা গুরুত্বপূর্ণ

ভাবুন, 40 জন শিক্ষার্থীর নম্বর আপনি 40টি আলাদা ভেরিয়েবলে রাখছেন - `mark1`, `mark2` ... `mark40` - তারপর গড় বের
করছেন। এবার ভাবুন শিক্ষার্থী 4,000 জন। একটি **অ্যারে** একই টাইপের অনেকগুলো মান একটি নামের নিচে রাখে, আর একটি লুপ
সেই একই কয়েক লাইন দিয়ে সবগুলো মান নিয়ে কাজ করে ফেলে। `ArrayList`, `String`, ছবির পিক্সেল, গেমের বোর্ড আর
ডেটাবেসের result buffer - সবকিছুর ভিত্তিতেই আছে অ্যারে। আবার জীবনে সবচেয়ে বেশি যেসব runtime error দেখবেন তার
একটিও আসে এখান থেকেই: `ArrayIndexOutOfBoundsException`। index ভালোভাবে বুঝলে এটি এড়ানো যায়।

## সহজ ব্যাখ্যা

**অ্যারে** হলো নির্দিষ্ট আকারের এক সারি ঘর, সবগুলো একই টাইপের। প্রতিটি ঘরের একটি নম্বর আছে যাকে বলে **index**, আর
সেটি শুরু হয় **0** থেকে।

```java norun
int[] marks = new int[5];          // 5 slots, all start as 0
String[] names = {"Ana", "Bilal", "Chen"};   // create and fill at once

marks[0] = 78;                      // write to the first slot
System.out.println(names[1]);       // read the second slot -> Bilal
System.out.println(marks.length);   // number of slots -> 5 (a field, no parentheses)
```

মূল নিয়মগুলো:

* অ্যারে তৈরির সময়ই তার আকার ঠিক হয়ে যায়। পরে আর বাড়ানো যায় না - সেই কাজের জন্য Collections মডিউলে আপনি `ArrayList`
  ব্যবহার করবেন।
* বৈধ index হলো `0` থেকে `length - 1`। এর বাইরে যেকোনো কিছু runtime-এ `ArrayIndexOutOfBoundsException` ছোড়ে।
* নতুন অ্যারে **ডিফল্ট মান** দিয়ে ভরা থাকে: `0`, `0.0`, `false`, `'\u0000'` অথবা `null`।
* অ্যারে হলো **অবজেক্ট**: ভেরিয়েবলটিতে থাকে অ্যারের একটি reference। `b = a` লিখলে ভেতরের মানগুলো কপি হয় না।

**লুপ চালানো** - দুই রকম স্টাইল:

```java norun
for (int i = 0; i < marks.length; i++) {   // index loop: you know the position
    System.out.println(i + ": " + marks[i]);
}
for (int m : marks) {                      // for-each loop: just the values
    System.out.println(m);
}
```

শুধু মান পড়তে হলে for-each ব্যবহার করুন; অবস্থান দরকার হলে বা উপাদান বদলাতে চাইলে index লুপ ব্যবহার করুন।

**`java.util.Arrays`-এর সহায়ক মেথড** (`import java.util.Arrays;` যোগ করুন):

| মেথড | কী করে |
|---|---|
| `Arrays.toString(a)` | `"[3, 1, 2]"` - পড়ার উপযোগী প্রিন্ট |
| `Arrays.sort(a)` | ছোট থেকে বড় ক্রমে সাজায়, একই অ্যারের ভেতরেই |
| `Arrays.fill(a, 7)` | প্রতিটি উপাদানকে 7 বানায় |
| `Arrays.copyOf(a, n)` | প্রথম `n`টি উপাদান নিয়ে নতুন অ্যারে (বেশি লম্বা হলে বাকিটা ডিফল্ট মান দিয়ে ভরে) |
| `Arrays.equals(a, b)` | ভেতরের মান তুলনা করে (`a == b` তুলনা করে reference) |

**দ্বিমাত্রিক অ্যারে** হলো অ্যারের অ্যারে - গ্রিডের জন্য খুব কাজের: `int[][] seats = new int[3][4];`-এ আছে 3টি সারি,
প্রতিটিতে 4টি কলাম; `seats[1][2]` হলো সারি 1, কলাম 2; `seats.length` হলো সারির সংখ্যা আর `seats[0].length` কলামের
সংখ্যা।

## বাস্তব জীবনের উপমা

অ্যারে হলো নম্বর দেওয়া পোস্ট বক্সের একটি সারি। সব বক্স একই মাপের (একই টাইপ)। নম্বর শুরু হয় 0 থেকে, 1 থেকে নয় - এই
অদ্ভুত নিয়মটি মনে রাখতেই হবে। সারিটি বানানো হয়েছিল নির্দিষ্ট সংখ্যক বক্স দিয়ে; পরে নতুন একটি বক্স জুড়ে দেওয়া যায়
না, তার জন্য আরও বড় একটি সারি বানিয়ে সবকিছু সেখানে সরাতে হবে। 10টি বক্সের সারিতে (নম্বর 0-9) আপনি যদি 10 নম্বর
বক্সটি চান, কেরানি চেঁচিয়ে না করে দেবেন - সেটিই `ArrayIndexOutOfBoundsException`।

## ছবিতে ব্যাখ্যা

```text
 int[] marks = {78, 92, 65, 88, 70};

 index:    0     1     2     3     4        length = 5
         +-----+-----+-----+-----+-----+
 marks ->| 78  | 92  | 65  | 88  | 70  |    marks[5] -> ArrayIndexOutOfBoundsException
         +-----+-----+-----+-----+-----+
            ^                       ^
         marks[0]              marks[length - 1]
```

## কোড উদাহরণ

```java
import java.util.Arrays;

public class Main {

    static double average(int[] values) {
        int sum = 0;
        for (int v : values) {
            sum += v;
        }
        return (double) sum / values.length;
    }

    static int indexOf(int[] values, int target) {
        for (int i = 0; i < values.length; i++) {
            if (values[i] == target) {
                return i;
            }
        }
        return -1;                       // convention: -1 means "not found"
    }

    public static void main(String[] args) {
        int[] marks = {78, 92, 65, 88, 70};

        System.out.println("Marks: " + Arrays.toString(marks));
        System.out.println("First: " + marks[0] + ", last: " + marks[marks.length - 1]);
        System.out.printf("Average: %.1f%n", average(marks));

        int highest = marks[0];
        for (int i = 1; i < marks.length; i++) {
            if (marks[i] > highest) {
                highest = marks[i];
            }
        }
        System.out.println("Highest: " + highest);
        System.out.println("Index of 88: " + indexOf(marks, 88));
        System.out.println("Index of 50: " + indexOf(marks, 50));

        int[] sorted = Arrays.copyOf(marks, marks.length);
        Arrays.sort(sorted);
        System.out.println("Sorted copy: " + Arrays.toString(sorted));
        System.out.println("Original:    " + Arrays.toString(marks));

        int[][] grid = {
            {1, 2, 3},
            {4, 5, 6}
        };
        System.out.println("Rows: " + grid.length + ", cols: " + grid[0].length + ", grid[1][2] = " + grid[1][2]);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `{78, 92, 65, 88, 70}` একটি 5 length-এর অ্যারে তৈরি করে। `Arrays.toString` সেটিকে প্রিন্ট করে
   `[78, 92, 65, 88, 70]` আকারে।
2. length যা-ই হোক, শেষ উপাদানে পৌঁছানোর নিরাপদ উপায় হলো `marks[marks.length - 1]`।
3. `average` একটি `int[]` প্যারামিটার নেয় - মেথডে আস্ত অ্যারে পাঠানো যায়। for-each লুপ মানগুলো যোগ করে (393), আর
   cast-টি integer division এড়ায়: `78.6`।
4. সর্বোচ্চ মান খোঁজা শুরু হয় প্রথম উপাদানটিকে "এ পর্যন্ত সেরা" ধরে, তারপর বাকিগুলোর সাথে তুলনা করে। `0` দিয়ে শুরু
   করলে ঋণাত্মক সংখ্যার অ্যারেতে ভুল হতো।
5. `indexOf` টার্গেট পাওয়ামাত্র তার অবস্থান return করে, আর কোনো মিল ছাড়াই লুপ শেষ হলে return করে `-1`।
6. `Arrays.copyOf` সত্যিকারের একটি কপি বানায়, তাই `sorted` সর্ট করলেও `marks` তার আগের ক্রমেই থাকে।
7. `grid` একটি 2D অ্যারে, যার 2টি সারি ও 3টি কলাম; `grid[1][2]` হলো দ্বিতীয় সারির তৃতীয় কলাম: `6`।

## আরেকটি উদাহরণ

প্রথম উদাহরণটি তার অ্যারে থেকে শুধু **পড়েছে**। এই উদাহরণটি একটি মেথডের ভেতরে অ্যারে বদলায়, একটি অ্যারেকে
একগুচ্ছ কাউন্টার হিসেবে ব্যবহার করে, আর নেস্টেড লুপ দিয়ে একটি 2D অ্যারে পার হয় - নম্বর, ভোট, স্টক বা গেমের বোর্ড নিয়ে
কাজ করা প্রায় প্রতিটি প্রোগ্রামে এই তিনটি প্যাটার্নের দেখা পাবেন।

```java
import java.util.Arrays;

public class Main {

    static void addBonus(int[] marks, int bonus) {
        for (int i = 0; i < marks.length; i++) {
            marks[i] = Math.min(marks[i] + bonus, 100);   // write back into the same array
        }
    }

    public static void main(String[] args) {
        int[] marks = {78, 92, 65, 98, 70};
        addBonus(marks, 5);
        System.out.println("After bonus: " + Arrays.toString(marks));

        int[] rolls = {3, 6, 1, 3, 6, 6, 2, 3, 6};
        int[] count = new int[7];                 // slots 0..6; slot 0 stays unused
        for (int r : rolls) {
            count[r]++;                           // the value itself is the index
        }
        for (int face = 1; face <= 6; face++) {
            System.out.println(face + " came up " + count[face] + " time(s)");
        }

        int[][] sales = {{120, 80, 100}, {90, 60, 150}};
        for (int row = 0; row < sales.length; row++) {
            int rowTotal = 0;
            for (int col = 0; col < sales[row].length; col++) {
                rowTotal += sales[row][col];
            }
            System.out.println("Shop " + (row + 1) + " total: " + rowTotal);
        }
    }
}
```

এখানে নতুন যা আছে:

* **মেথড কলারের অ্যারে বদলে দিতে পারে।** `addBonus` পায় *reference*-টির একটি কপি, তাই মেথডের ভেতরের `marks` আর
  `main`-এর `marks` আসলে একই অ্যারে। এ কারণেই এখানে একটি `void` মেথডই যথেষ্ট - মেথডের লেসনের
  `tryToChange(int value)`-এর সাথে তুলনা করুন, যেটি কলারের `int` বদলাতে পারেনি। এটি প্রিন্ট করে
  `After bonus: [83, 97, 70, 100, 75]`; `Math.min` থাকায় 98 + 5 কখনো 100 ছাড়িয়ে যায় না।
* **উপাদান বদলাতে index লুপ লাগে।** `marks[i] = ...` লেখে `i` নম্বর ঘরে। for-each লুপ হলে প্রতিটি মানের শুধু নিজের
  কপিটিই বদলাত।
* **একটি counting array।** `count`-এ ছক্কার প্রতিটি পিঠের জন্য একটি করে কাউন্টার আছে। `count[r]++` ছক্কায় ওঠা মানটিকেই
  index হিসেবে ব্যবহার করে, তাই `rolls`-এর উপর একবার ঘুরেই সব গোনা হয়ে যায় - কোনো `if`-এর সারি লাগে না। অ্যারেটিতে
  7টি ঘর রাখা হয়েছে যাতে 1 থেকে 6 পিঠগুলো সরাসরি index হিসেবে ব্যবহার করা যায়। আউটপুট হলো `1 came up 1 time(s)`,
  `2 came up 1 time(s)`, `3 came up 3 time(s)`, `4 came up 0 time(s)`, `5 came up 0 time(s)` এবং
  `6 came up 4 time(s)`।
* **2D অ্যারের উপর নেস্টেড লুপ।** বাইরের লুপ একটি সারি বেছে নেয়, ভেতরের লুপ তার কলামগুলো পার হয়।
  `sales[row].length` ওই সারিটির নিজের length জেনে নেয়, আর `rowTotal` প্রতিটি সারির জন্য নতুন করে শুরু হয়, কারণ
  সেটি বাইরের লুপের ভেতরে ঘোষণা করা। শেষ দুটি লাইন হলো `Shop 1 total: 300` এবং `Shop 2 total: 300`।

## সাধারণ ভুলগুলো

* **Off-by-one।** `for (int i = 0; i <= arr.length; i++)` শেষ রাউন্ডে `arr[arr.length]` পড়তে গিয়ে ক্র্যাশ করে।
  প্রচলিত রীতি হলো `i < arr.length`।
* **"max" শুরু করা 0 থেকে।** `{-5, -2, -9}`-এর ক্ষেত্রে উত্তর ভুলভাবে 0 আসত। শুরু করুন `arr[0]` থেকে।
* **অ্যারে সরাসরি প্রিন্ট করা।** পাবেন `[I@6d06d69c`। `Arrays.toString` ব্যবহার করুন।
* **`b = a` কপি করে বলে ভাবা।** দুটি নামই এখন একই অ্যারের দিকে নির্দেশ করছে। `Arrays.copyOf` বা `a.clone()` ব্যবহার
  করুন।
* **`==` দিয়ে তুলনা করা।** ভেতরের মান সমান হলেও দুটি অ্যারে আলাদা দুটি অবজেক্ট। `Arrays.equals` ব্যবহার করুন।
* **`length()` বা `size()` ব্যবহার করা।** অ্যারের ক্ষেত্রে এটি `length` নামের একটি field; `String`-এর আছে `length()`;
  লিস্টের আছে `size()`।
* **ফাঁকা অ্যারেও যে হতে পারে তা ভুলে যাওয়া।** `new int[0]` সম্পূর্ণ বৈধ; `arr[0]` বা `arr.length` দিয়ে ভাগ করার মতো
  কোডকে এই অবস্থাও সামলাতে হবে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। সবগুলোর জন্য `int[] nums = {4, 8, 15, 16, 23, 42};` ব্যবহার করুন, কোডটি Playground-এ লিখুন এবং
প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **প্রথম যোগ শেষ।** প্রথম ও শেষ উপাদানের যোগফল প্রিন্ট করুন। 5 সংখ্যাটি নয়, `nums.length` ব্যবহার করুন।
   *প্রত্যাশিত:* `46`।
2. **জোড় সংখ্যা গুনুন।** for-each দিয়ে অ্যারের উপর লুপ চালিয়ে জোড় মানগুলো গুনুন। *প্রত্যাশিত:* `4`।
3. **চলমান যোগফল।** একই length-এর দ্বিতীয় একটি অ্যারে তৈরি করুন, যার প্রতিটি ঘরে থাকবে ওই অবস্থান পর্যন্ত (ওই
   অবস্থানসহ) সব উপাদানের যোগফল, তারপর সেটি `Arrays.toString` দিয়ে প্রিন্ট করুন।
   *প্রত্যাশিত:* `[4, 12, 27, 43, 66, 108]`।

`ArrayIndexOutOfBoundsException` পেলে মেসেজের ভেতরের সংখ্যাটি পড়ুন - ওটিই সেই index যা আপনি চেয়েছিলেন - এবং অ্যারের
length-এর সাথে মিলিয়ে দেখুন।

## ছোট অ্যাসাইনমেন্ট

`int[] sales = {1200, 450, 980, 3100, 760, 2200, 1500};` (এক সপ্তাহের বিক্রি) নিয়ে একটি প্রোগ্রাম লিখুন। অ্যারেটিকে
প্যারামিটার হিসেবে নেয় এমন মেথড ব্যবহার করে প্রিন্ট করুন: মোট বিক্রি, গড়, সেরা দিনের index (0 = Monday) এবং একটি
`String[] days` অ্যারে থেকে সেই দিনের নাম, কয়দিন বিক্রি গড়ের চেয়ে বেশি ছিল, এবং বড় থেকে ছোট ক্রমে সাজানো অ্যারেটি
(একটি কপি সর্ট করুন, তারপর উল্টো দিক থেকে প্রিন্ট করুন)। সবশেষে আপনার মেথডগুলো 1 length-এর একটি অ্যারে দিয়ে টেস্ট
করুন এবং ভাবুন length 0 হলে কী হওয়া উচিত।

## সারসংক্ষেপ

* অ্যারে হলো একই টাইপের মানের নির্দিষ্ট আকারের, শূন্য থেকে index করা একটি ক্রম: `int[] a = new int[5];` অথবা `{...}`।
* বৈধ index হলো `0` থেকে `a.length - 1`; এর বাইরে যেকোনো কিছু `ArrayIndexOutOfBoundsException` ছোড়ে।
* index লুপে `i < a.length` ব্যবহার করুন; শুধু মানগুলো দরকার হলে for-each ব্যবহার করুন।
* অ্যারে হলো অবজেক্ট: assignment করলে ভাগাভাগি হয়, `Arrays.copyOf` কপি করে, `Arrays.equals` ভেতরের মান তুলনা করে।
* `java.util.Arrays` আপনাকে দেয় `toString`, `sort`, `fill`, `copyOf` এবং আরও অনেক কিছু।
* এরপর: String - জাভার সবচেয়ে বেশি ব্যবহৃত অবজেক্ট, কাজের মেথডে ভরপুর।
