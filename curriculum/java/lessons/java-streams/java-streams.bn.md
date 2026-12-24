---
title: "জাভা Streams"
objectives:
  - "stream pipeline কে source -> intermediate operation -> terminal operation হিসেবে বর্ণনা করা।"
  - "filter, map, sorted, distinct, limit এবং collect ব্যবহার করা।"
  - "count, sum, average, groupingBy এবং joining দিয়ে ডেটা সারসংক্ষেপ করা।"
  - "laziness এবং একটি stream কেন একবারই ব্যবহার করা যায় তা ব্যাখ্যা করা।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: filter রাখে 5, 8 আর 9 (আগের ক্রমেই), map প্রতিটিকে 10 দিয়ে গুণ করে, toList সেগুলো জড়ো করে।
  - question: নিচের কোনটি একটি TERMINAL operation?
    options: ["filter", "map", "sorted", "collect"]
    explanation: filter, map আর sorted নতুন একটি Stream ফেরত দেয় (intermediate)। collect একটি ফলাফল তৈরি করে pipeline শেষ করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "এলিমেন্টগুলো একটি একটি করে peek আর filter পার হয়; প্রতিটি একবার করে প্রিন্ট হয়, আর 2টি filter পাস করে। (খেয়াল করুন: filter না থাকলে যেখানে সাইজ আগেই জানা, সেখানে count() peek বাদ দিতে পারে - এখানে filter থাকায় সব এলিমেন্ট মূল্যায়ন করতেই হয়।)"
  - question: একই Stream অবজেক্টে দুইবার terminal operation চালালে কী হয়?
    options:
      - "দুইবারই একই ফলাফল দেয়"
      - "IllegalStateException: stream has already been operated upon or closed"
      - "চুপচাপ খালি ফলাফল দেয়"
      - "Compile error"
    explanation: একটি stream একবারই ব্যবহারযোগ্য। প্রতিটি pipeline এর জন্য source থেকে নতুন করে তৈরি করুন (list.stream())।
  - question: এটি কী প্রিন্ট করে?
    explanation: partitioningBy সবসময় false আর true দুটি key-ই তৈরি করে; 7 আর 13 বিজোড়, 4 আর 10 জোড়।
  - question: এটি কী প্রিন্ট করে?
    explanation: flatMap ভেতরের প্রতিটি লিস্ট খুলে সব এলিমেন্টকে একটি stream এ জোড়া দেয় (rice, dal, dal, oil); এরপর distinct দ্বিতীয় dal টি বাদ দেয়।
  - question: "অন্তহীন source থাকা সত্ত্বেও `IntStream.iterate(1, n -> n + 1).filter(n -> n % 7 == 0).findFirst()` শেষ হতে পারে কেন?"
    options:
      - "IntStream এ 1000 এলিমেন্টের একটি লুকানো সীমা আছে"
      - "stream lazy এবং findFirst short-circuit করে, তাই প্রথম মিল পাওয়া পর্যন্তই কেবল এলিমেন্ট তৈরি হয়"
      - "filter আগে ব্যাকগ্রাউন্ডে সব সংখ্যার উপর চলে"
      - "iterate filter করার আগে পুরো লিস্ট মেমোরিতে বানিয়ে ফেলে"
    explanation: প্রতিটি এলিমেন্ট একটি একটি করে pipeline এর ভেতর দিয়ে টেনে আনা হয়। findFirst 7 পাওয়ামাত্র আর কোনো সংখ্যা তৈরি হয় না।
exercise:
  prompt: >
    ইনপুট হলো স্পেস দিয়ে আলাদা করা পূর্ণসংখ্যার একটি লাইন। আলাদা আলাদা (distinct) জোড় সংখ্যাগুলোর বর্গ ছোট থেকে বড়
    ক্রমে কমা দিয়ে জোড়া লাগিয়ে প্রিন্ট করুন। `4 3 2 4 7 6` এর উত্তর `4,16,36`। TODO এর জায়গায় একটি মাত্র stream
    pipeline লিখুন।
  hint: "Arrays.stream(parts).map(Integer::parseInt).filter(...).distinct().sorted().map(n -> String.valueOf(n * n)).collect(Collectors.joining(\",\"))"
---

## কেন এটা গুরুত্বপূর্ণ

ব্যবসায়িক কোডের একটি বড় অংশই হলো "একটি কালেকশন নাও, কিছু আইটেম রাখো, সেগুলো রূপান্তর করো, তারপর সারসংক্ষেপ করো"।
সাধারণ লুপে প্রতিবার আপনাকে *কীভাবে* করতে হবে সেটি লিখতে হয়: খালি লিস্ট বানানো, লুপ, if, add, হয়তো সাজানো, হয়তো গোনা।
**stream** (Java 8+) দিয়ে আপনি বলেন *কী* চান: "ঢাকার ছাত্ররা, তাদের নাম, সাজানো, লিস্ট আকারে"। কোড ছোট হয়, চাহিদার
বাক্যের মতোই পড়া যায়, আর বদলানোও সহজ। আপনি যে Spring service ই রক্ষণাবেক্ষণ করুন, সেখানে stream দেখবেন, আর "এই
লুপটিকে stream দিয়ে লিখুন" ইন্টারভিউয়ের একটি চিরচেনা কাজ।

## সহজ ব্যাখ্যা

**stream** হলো একটি pipeline এর ভেতর দিয়ে বয়ে চলা এলিমেন্টের ধারা। এটি কোনো কালেকশন *নয়* - এটি কিছুই জমা রাখে না।
একটি pipeline এর তিনটি অংশ:

1. **Source** - এলিমেন্ট কোথা থেকে আসে: `list.stream()`, `Arrays.stream(array)`, `Stream.of(a, b, c)`,
   `IntStream.rangeClosed(1, 10)`।
2. **Intermediate operation** - প্রতিটি নতুন একটি stream ফেরত দেয়: `filter` (যেগুলো মেলে সেগুলো রাখা), `map` (রূপান্তর),
   `sorted`, `distinct`, `limit`, `skip`, `flatMap`।
3. **Terminal operation** - একটি ফলাফল তৈরি করে stream বন্ধ করে: `toList()`, `collect(...)`, `count()`,
   `forEach`, `reduce`, `anyMatch`, `findFirst`, আর সংখ্যার stream এ `sum()`/`average()`।

stream **lazy**: terminal operation না চলা পর্যন্ত কিছুই ঘটে না। তারপর প্রতিটি এলিমেন্ট একটি একটি করে পুরো pipeline
পার হয়। একটি stream **একবারই** ব্যবহার করা যায়।

সংখ্যার জন্য primitive stream ব্যবহার করুন - `IntStream`, `LongStream`, `DoubleStream` (`mapToInt` ইত্যাদি দিয়ে)। এতে
boxing এড়ানো যায় এবং সরাসরি `sum()`, `average()`, `max()` পাওয়া যায়।

## বাস্তব জীবনের উপমা

একটি গার্মেন্টস কারখানার conveyor belt এর কথা ভাবুন। কাপড়ের টুকরো (এলিমেন্ট) এক মাথা দিয়ে ঢোকে (source)। প্রথম
স্টেশন নষ্ট টুকরো সরায় (`filter`), দ্বিতীয় স্টেশন নীল রং করে (`map`), তৃতীয় স্টেশন দশটি করে বাক্সে ভরে (`collect`)।
শেষ মাথায় ট্রাক এসে না দাঁড়ালে (terminal operation) belt নড়েই না - এটাই laziness। আর belt একবার চলে গেলে ওই টুকরোগুলো
শেষ; আবার চালাতে নতুন কাপড় লাগবে।

## ছবিতে ব্যাখ্যা

```text
 source            intermediate (lazy)                       terminal
 students.stream() -> filter(city==Dhaka) -> map(name) -> sorted() -> toList()
       |                    |                    |            |           |
   [Ayesha/Dhaka]  ---->  keep  ---------->  "Ayesha" ---->  ...   --> [Ayesha, Mim, Omar]
   [Rahim/Ctg]     ---->  drop
   [Omar/Dhaka]    ---->  keep  ---------->  "Omar"
```

## কোড উদাহরণ

```java
import java.util.*;
import java.util.stream.*;

record Student(String name, String city, int score) {}

public class Main {
    public static void main(String[] args) {
        List<Student> students = List.of(
                new Student("Ayesha", "Dhaka", 88),
                new Student("Rahim", "Chattogram", 67),
                new Student("Mim", "Dhaka", 92),
                new Student("Karim", "Sylhet", 74),
                new Student("Omar", "Dhaka", 58));

        List<String> dhaka = students.stream()
                .filter(s -> s.city().equals("Dhaka"))
                .map(Student::name)
                .sorted()
                .toList();
        System.out.println("From Dhaka: " + dhaka);

        double avg = students.stream().mapToInt(Student::score).average().orElse(0);
        System.out.printf("Average: %.1f%n", avg);

        Map<String, Long> perCity = students.stream()
                .collect(Collectors.groupingBy(Student::city, TreeMap::new, Collectors.counting()));
        System.out.println("Per city: " + perCity);

        String top2 = students.stream()
                .sorted(Comparator.comparingInt(Student::score).reversed())
                .limit(2)
                .map(s -> s.name() + "(" + s.score() + ")")
                .collect(Collectors.joining(", "));
        System.out.println("Top 2: " + top2);

        boolean anyFailed = students.stream().anyMatch(s -> s.score() < 60);
        System.out.println("Anyone below 60? " + anyFailed);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `students.stream()` source তৈরি করে। `filter` শুধু ঢাকার ছাত্রদের রাখে; `map(Student::name)` প্রতিটি `Student` কে
   তার নামে বদলে দেয় (এটি একটি *method reference*, `s -> s.name()` এর ছোট রূপ)।
2. `sorted()` String গুলো বর্ণানুক্রমে সাজায় এবং `toList()` (Java 16+) একটি unmodifiable লিস্ট ফেরত দেয়:
   `[Ayesha, Mim, Omar]`।
3. `mapToInt(Student::score)` এটিকে `IntStream` এ বদলায়; খালি stream এর কোনো গড় হয় না বলে `average()` ফেরত দেয়
   `OptionalDouble`, তাই `orElse(0)` একটি বিকল্প মান দেয়। আউটপুট `75.8`।
4. `groupingBy(Student::city, TreeMap::new, counting())` শহর অনুযায়ী ভাগ করে একটি সাজানো `TreeMap` এ রাখে এবং প্রতিটি
   দল গোনে: `{Chattogram=1, Dhaka=3, Sylhet=1}`।
5. `sorted(Comparator.comparingInt(...).reversed())` স্কোর অনুযায়ী সাজায়, সবচেয়ে বেশি আগে; `limit(2)` দুটি রাখে, আর
   `joining(", ")` স্ট্রিংগুলো জোড়া দেয়: `Mim(92), Ayesha(88)`।
6. `anyMatch` একটি short-circuit করা terminal operation: 60 এর নিচের প্রথম ছাত্রটি পেলেই থেমে যায়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে ছাত্রদের একটি সমতল (flat) লিস্ট ছিল। বাস্তবের ডেটা প্রায়ই **nested**: একটি দোকানে অনেক অর্ডার, আর
প্রতিটি অর্ডারের নিজস্ব আইটেম লিস্ট। "কোন পণ্য কতটা বিক্রি হলো?" প্রশ্নের উত্তর দিতে ভেতরের লিস্টগুলো খুলতে `flatMap`
লাগে, তারপর এমন একটি collector যা শুধু না গুনে সংখ্যা যোগ করে।

```java
import java.util.*;
import java.util.stream.*;

record Item(String product, int qty) {}
record Order(int id, List<Item> items) {}

public class Main {
    public static void main(String[] args) {
        List<Order> orders = List.of(
                new Order(1, List.of(new Item("rice", 2), new Item("oil", 1))),
                new Order(2, List.of(new Item("dal", 3))),
                new Order(3, List.of()),
                new Order(4, List.of(new Item("rice", 5), new Item("dal", 1))));

        Map<String, Integer> sold = orders.stream()
                .flatMap(o -> o.items().stream())
                .collect(Collectors.groupingBy(Item::product, TreeMap::new, Collectors.summingInt(Item::qty)));
        System.out.println("Sold: " + sold);

        String best = sold.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse("nothing");
        System.out.println("Best seller: " + best);

        int units = orders.stream()
                .flatMap(o -> o.items().stream())
                .map(Item::qty)
                .reduce(0, Integer::sum);
        System.out.println("Units: " + units);
    }
}
```

এখানে নতুন যা আছে:

* `flatMap` "অর্ডারের stream" কে "আইটেমের stream" বানিয়ে দেয়। খালি অর্ডার 3 থেকে কিছুই আসে না, তাই কোনো `if` লাগে না।
* `summingInt(Item::qty)` হলো `groupingBy` এর ভেতরে থাকা দ্বিতীয় একটি collector: এটি প্রতিটি দলের পরিমাণগুলো যোগ করে।
  ফলাফল `Sold: {dal=4, oil=1, rice=7}`।
* `Map` এর নিজের কোনো `stream()` নেই, তাই আমরা এর `entrySet()` এর stream নিই। `max` ফেরত দেয় একটি `Optional`, আর পরের
  লাইনটি হলো `Best seller: rice`।
* `reduce(0, Integer::sum)` `0` থেকে শুরু করে সব মানকে একটি মানে মিলিয়ে দেয়। শেষ লাইন `Units: 12`।

## সাধারণ ভুলগুলো

* **terminal operation ভুলে যাওয়া।** `list.stream().filter(...).map(...);` কিছুই করে না - এটি lazy।
* **একই stream আবার ব্যবহার করা।** একটি `Stream` ভেরিয়েবলে রেখে দুইবার ব্যবহার করলে `IllegalStateException` হয়।
  *কালেকশনটি* রাখুন এবং আবার `.stream()` ডাকুন।
* **`map`/`filter` এর ভেতরে side effect।** lambda থেকে বাইরের কোনো লিস্টে যোগ করা নাজুক (এবং parallel stream এ ভেঙে
  যায়)। ফলাফল তৈরির কাজটি `collect` কে করতে দিন।
* **`toList()` বনাম `collect(Collectors.toList())`।** `toList()` একটি *unmodifiable* লিস্ট ফেরত দেয়; collector টি বর্তমানে
  একটি পরিবর্তনযোগ্য `ArrayList` দেয়, কিন্তু তার contract সেটির নিশ্চয়তা দেয় না। কোনোটিতেই `add` করবেন না।
* **সবকিছুতে stream।** তিনটি ভেরিয়েবল আর আগেভাগে `break` সহ একটি সাধারণ লুপ চালাকি করা stream এর চেয়ে পরিষ্কার হতে
  পারে। যিনি পড়বেন তার কথা ভেবে লিখুন।
* **`parallelStream()` কে গতি বাড়ানোর বোতাম ভাবা।** এটি কেবল বড়, CPU-নির্ভর, পরস্পর-স্বাধীন কাজে সাহায্য করে; ছোট
  লিস্টে সাধারণত উল্টো ধীর হয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি একটি মাত্র pipeline দিয়ে লিখুন, রান করুন, তারপর মিলিয়ে দেখুন।

1. **জোড় সংখ্যার বর্গ।** `IntStream.rangeClosed(1, 10)` ব্যবহার করে জোড় সংখ্যাগুলো রাখুন, বর্গ করুন এবং
   `boxed().toList()` দিয়ে জড়ো করুন। *প্রত্যাশিত:* `[4, 16, 36, 64, 100]`।
2. **শব্দের দৈর্ঘ্য।** `"to be or not to be that is the question"` এর শব্দগুলোকে দৈর্ঘ্য অনুযায়ী একটি `TreeMap` এ
   ভাগ করুন, প্রতিটি শব্দ একবার করে রেখে (`distinct`)।
   *প্রত্যাশিত:* `{2=[to, be, or, is], 3=[not, the], 4=[that], 8=[question]}`।
3. **দ্বিতীয় সর্বোচ্চ।** `List.of(40, 90, 75, 90, 60)` থেকে `sorted`, `skip` আর `findFirst` দিয়ে দ্বিতীয় সর্বোচ্চ
   *আলাদা (distinct)* সংখ্যাটি বের করুন। *প্রত্যাশিত:* `75`।

কোনো ফলাফল অবাক করলে দুটি ধাপের মাঝখানে `peek(x -> System.out.println("saw " + x))` বসিয়ে দেখুন আসলে কী বয়ে যাচ্ছে -
পরে আবার সরিয়ে ফেলুন।

## ছোট অ্যাসাইনমেন্ট

উপরের `Student` record ব্যবহার করে stream pipeline লিখুন যা: (1) অন্তত 70 স্কোর পাওয়া ছাত্রদের নাম বড় হাতের অক্ষরে
কমা দিয়ে আলাদা করে প্রিন্ট করে; (2) `max(Comparator...)` দিয়ে সর্বোচ্চ স্কোরধারী ছাত্রকে খুঁজে
`Optional.map(...).orElse("nobody")` ব্যবহার করে তার নাম প্রিন্ট করে; (3) `groupingBy(..., averagingInt(...))` দিয়ে
শহরভিত্তিক গড় স্কোরের একটি `Map<String, Double>` তৈরি করে; (4) `allMatch` দিয়ে যাচাই করে প্রতিটি ছাত্রের শহর খালি
নয় কি না। এগুলোর একটি সাধারণ লুপ দিয়ে আবার লিখুন এবং দুটি ভার্সন সৎভাবে তুলনা করুন।

## সারসংক্ষেপ

* একটি stream pipeline হলো **source -> intermediate operation -> terminal operation**, আর এটি lazy।
* `filter` রাখে, `map` রূপান্তর করে, `sorted`/`distinct`/`limit` আকার বদলায়, `collect`/`toList`/`count` শেষ করে।
* রিপোর্ট বানানোর বেশিরভাগ প্রয়োজন `Collectors.groupingBy`, `counting`, `joining` আর `partitioningBy` দিয়েই মেটে।
* সংখ্যার হিসাবের জন্য `IntStream`/`mapToInt` ব্যবহার করুন; stream একবারই ব্যবহারযোগ্য।
* এরপর: **lambda expression**, সেই ছোট ফাংশনগুলো যা আপনি `filter` আর `map` এ পাঠাচ্ছিলেন।
