---
title: "Lambda Expression"
objectives:
  - "lambda expression এর সংক্ষিপ্ত ও ব্লক - দুই রূপই লেখা।"
  - "functional interface কী তা ব্যাখ্যা করা এবং তার একটিমাত্র abstract method দেখে চিনতে পারা।"
  - "যেখানে কোড পরিষ্কার হয় সেখানে lambda এর বদলে method reference ব্যবহার করা।"
  - "\"effectively final\" captured ভেরিয়েবল বোঝা।"
quiz:
  - question: কোন interface একটি lambda expression এর target হতে পারে?
    options:
      - "যেকোনো interface"
      - "যে interface এ ঠিক একটি abstract method আছে"
      - "শুধু @Lambda annotation দেওয়া interface"
      - "যেকোনো abstract class"
    explanation: functional interface এ ঠিক একটি abstract method থাকে (default ও static method গোনা হয় না)। @FunctionalInterface লেখা ঐচ্ছিক, এটি ডকুমেন্টেশনের কাজ করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: add.apply(3, 4) হলো 7 এবং twice.apply(7) হলো 14।
  - question: "এটি compile হয় না কেন? `int count = 0; list.forEach(s -> count++);`"
    options:
      - "forEach lambda গ্রহণ করে না"
      - "lambda যে local ভেরিয়েবল ধরে (capture করে) তাকে effectively final হতে হয়"
      - "count কে long হতে হবে"
      - "lambda তে side effect থাকতে পারে না"
    explanation: কোনো local ভেরিয়েবলে কখনো নতুন করে মান বসানো না হলেই কেবল lambda সেটি পড়তে পারে। count++ তাতে নতুন মান বসায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: দৈর্ঘ্য অনুযায়ী সাজালে 3, 4, 6 অক্ষরের ক্রম পাওয়া যায়।
  - question: "`s -> s.toUpperCase()` এর সমতুল্য method reference কোনটি?"
    options: ["String::toUpperCase", "s::toUpperCase", "String.toUpperCase()", "this::toUpperCase"]
    explanation: ClassName::instanceMethod lambda এর প্যারামিটারের উপর মেথডটি ডাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: for-each লুপের ভেরিয়েবল প্রতি রাউন্ডে নতুন একটি ভেরিয়েবল এবং তাতে আর মান বসানো হয় না, তাই প্রতিটি lambda নিজের মানটি ধরে রাখে। body চলে পরে, get() ডাকার সময়।
  - question: "`Runnable r = () -> System.out.println(\"go\");` লাইনের ঠিক পরে, কেউ r.run() ডাকার আগে কী হয়?"
    options:
      - "go একবার প্রিন্ট হয়"
      - "কিছুই প্রিন্ট হয় না; আচরণটি শুধু r এ জমা থাকে"
      - "একটি নতুন thread চালু হয়ে go প্রিন্ট করে"
      - "প্যারামিটার ছাড়া এটি compile হয় না"
    explanation: lambda লিখলে আচরণ ধারণ করা একটি অবজেক্ট তৈরি হয়। interface এর মেথডটি ডাকলেই কেবল body চলে।
exercise:
  prompt: >
    প্রোগ্রামটি একটি anonymous inner class দিয়ে product সাজায়। এটিকে lambda (অথবা Comparator.comparing) দিয়ে বদলান,
    যাতে product গুলো দাম অনুযায়ী ছোট থেকে বড় সাজে, আর দাম সমান হলে নাম অনুযায়ী। প্রত্যাশিত আউটপুট
    `[Pen 20, Ruler 20, Notebook 45, Bag 900]`।
  hint: Comparator.comparingInt(Product::price).thenComparing(Product::name)
---

## কেন এটা গুরুত্বপূর্ণ

অনেক API আপনার কাছে একটি *ছোট আচরণ* চায়: "দুটি product কীভাবে তুলনা করব?", "কোন অর্ডারগুলো রাখব?", "বাটনে ক্লিক
হলে কী হবে?"। Java 8 এর আগে সেই আচরণ পাঠাতে হতো *anonymous inner class* হিসেবে - এক লাইনের লজিক ঘিরে ছয় লাইনের
আনুষ্ঠানিকতা। **lambda expression** দিয়ে আপনি সরাসরি লজিকটাই পাঠাতে পারেন। stream, `Comparator`, `Optional`,
`CompletableFuture`, event handler এবং Spring এর কনফিগারেশন DSL এর বড় অংশ এর উপরেই চলে।

## সহজ ব্যাখ্যা

**lambda** হলো একটি নামহীন ফাংশন: প্যারামিটার, একটি তীরচিহ্ন, আর একটি body।

```java norun
(a, b) -> a + b                 // two parameters, expression body
s -> s.isBlank()                // one parameter: parentheses optional
() -> System.out.println("hi")  // no parameters
(String s) -> {                 // explicit type, block body with return
    String t = s.trim();
    return t.length();
}
```

lambda এর নিজের কোনো type নেই। এটি কোনো **functional interface** এর instance হয়ে যায় - যে interface এ **ঠিক একটি
abstract method** আছে। জাভা `java.util.function` প্যাকেজে এমন অনেকগুলো আগেই দিয়ে রেখেছে: `Predicate<T>`
(T -> boolean), `Function<T, R>` (T -> R), `Consumer<T>` (T -> কিছুই না), `Supplier<T>` (কিছুই না -> T),
`BinaryOperator<T>` ((T, T) -> T)। `Comparator<T>` আর `Runnable`-ও functional interface।

lambda যখন শুধু আগে থেকে থাকা একটি মেথড ডাকে, তখন **method reference** আরও ছোট:

| Lambda | Method reference | ধরন |
|---|---|---|
| `s -> s.toUpperCase()` | `String::toUpperCase` | প্যারামিটারের instance method |
| `x -> Integer.parseInt(x)` | `Integer::parseInt` | static method |
| `x -> System.out.println(x)` | `System.out::println` | একটি নির্দিষ্ট অবজেক্টের মেথড |
| `() -> new ArrayList<>()` | `ArrayList::new` | constructor |

চারপাশের মেথডের local ভেরিয়েবল lambda কেবল তখনই ব্যবহার করতে পারে যখন ভেরিয়েবলটি **effectively final** (প্রথমবার মান
বসানোর পর আর কখনো বদলানো হয়নি)।

## বাস্তব জীবনের উপমা

ধরুন আপনি বাসার দেখাশোনার জন্য কাউকে নির্দেশ দিয়ে যাচ্ছেন। পুরোনো পদ্ধতি হলো একটি এজেন্সি ভাড়া করা (anonymous
class), নাম, ঠিকানা আর পদবি দিয়ে ফর্ম পূরণ করা, তারপর ৭ নম্বর লাইনে লেখা "গাছে পানি দেবেন"। lambda পদ্ধতি হলো ফ্রিজে
লাগানো একটি চিরকুট: *"গাছ -> পানি দিন"*। নির্দেশ একই, কাগজপত্র নেই। ফ্রিজ (functional interface) ঠিক করে দেয় কোন ধরনের
চিরকুট সেখানে মানায়: গাছ নিয়ে চিরকুট, বিদ্যুৎ বিল দেওয়া নিয়ে নয়।

## ছবিতে ব্যাখ্যা

```text
 anonymous class                                 lambda
 new Comparator<Product>() {                     (a, b) -> Integer.compare(a.price(), b.price())
     @Override                                    ^^^^^^    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
     public int compare(Product a, Product b) {   params    body = একমাত্র abstract method এর body
         return Integer.compare(...);
     }                                           method reference
 }                                               Comparator.comparingInt(Product::price)
```

## কোড উদাহরণ

```java
import java.util.*;
import java.util.function.*;

public class Main {
    @FunctionalInterface
    interface DiscountRule {
        double apply(double price);
    }

    public static void main(String[] args) {
        // Our own functional interface
        DiscountRule eidSale = price -> price * 0.8;
        DiscountRule flat50 = price -> Math.max(0, price - 50);
        System.out.println(eidSale.apply(1000) + " " + flat50.apply(30));

        // Built-in functional interfaces
        Predicate<String> isEmail = s -> s.contains("@");
        Function<String, Integer> length = String::length;
        Supplier<List<String>> newList = ArrayList::new;
        Consumer<String> shout = s -> System.out.println(s.toUpperCase() + "!");

        List<String> inputs = newList.get();
        inputs.add("rina@example.org");
        inputs.add("not-an-email");
        for (String s : inputs) {
            System.out.println(s + " email? " + isEmail.test(s) + ", length " + length.apply(s));
        }
        shout.accept("lambdas are objects");

        // Capturing an effectively final variable
        String prefix = "ID-";
        Function<Integer, String> makeId = n -> prefix + n;
        System.out.println(makeId.apply(42));

        // Comparator built from method references
        List<String> cities = new ArrayList<>(List.of("Sylhet", "Dhaka", "Khulna", "Bogura"));
        cities.sort(Comparator.comparing(String::length).thenComparing(Comparator.reverseOrder()));
        System.out.println(cities);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `DiscountRule` এ একটি abstract method, তাই lambda দিয়েই এটি implement করা যায়। পরে কেউ দ্বিতীয় abstract method যোগ
   করলে `@FunctionalInterface` এর কারণে compiler আপত্তি জানাবে।
2. `price -> price * 0.8` মিলে যায় `double apply(double price)` এর সাথে: একটি প্যারামিটার, double ফেরত দেয়। আউটপুট:
   `800.0 0.0`।
3. `Predicate`, `Function`, `Supplier` আর `Consumer` কে তাদের নিজ নিজ মেথডের নামে ডাকা হয়: `test`, `apply`, `get`,
   `accept`। lambda একটি অবজেক্ট - আপনি তার উপর মেথড ডাকেন।
4. `ArrayList::new` হলো `Supplier` হিসেবে ব্যবহৃত একটি constructor reference।
5. `prefix` lambda ধরে রেখেছে (capture)। এটিতে আর কখনো মান বসানো হয় না, তাই এটি effectively final। কোথাও
   `prefix = "X"` লিখলে lambda টি compile হতো না।
6. `Comparator.comparing(String::length)` দৈর্ঘ্য অনুযায়ী সাজায়; `thenComparing(Comparator.reverseOrder())` সমান হলে উল্টো
   বর্ণানুক্রমে সাজায়: `[Dhaka, Sylhet, Khulna, Bogura]`।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা lambda বানিয়ে সাথে সাথেই ডেকেছি। lambda সত্যিকারের কাজে লাগে যখন আপনি সেগুলো **জমা রাখেন এবং
এদিক-ওদিক পাঠান**। এখানে একটি ছোট ক্যালকুলেটর তার অপারেশনগুলো একটি map এ রাখে, তাই নতুন command যোগ করতে আরেকটি
`else if` নয়, শুধু একটি লাইন যোগ করলেই হয়।

```java
import java.util.*;
import java.util.function.*;

public class Main {
    static void run(String command, int a, int b, Map<String, BinaryOperator<Integer>> ops) {
        BinaryOperator<Integer> op = ops.get(command);
        if (op == null) {
            System.out.println(command + ": unknown command");
            return;
        }
        System.out.println(command + " " + a + " " + b + " = " + op.apply(a, b));
    }

    public static void main(String[] args) {
        Map<String, BinaryOperator<Integer>> ops = new LinkedHashMap<>();
        ops.put("add", Integer::sum);
        ops.put("sub", (a, b) -> a - b);
        ops.put("max", Math::max);
        ops.put("pow", (base, exp) -> {
            int result = 1;
            for (int i = 0; i < exp; i++) result *= base;
            return result;
        });

        run("add", 7, 5, ops);
        run("sub", 7, 5, ops);
        run("max", 7, 5, ops);
        run("pow", 2, 10, ops);
        run("mod", 7, 5, ops);
        System.out.println("Known: " + ops.keySet());
    }
}
```

এখানে নতুন যা আছে:

* lambda **map এর value** হিসেবে জমা থাকে এবং রান করার সময় বেছে নেওয়া হয়। এটি "strategy" ধারণার সবচেয়ে সরল রূপ:
  আচরণ নিজেই ডেটা।
* `Integer::sum` আর `Math::max` হলো static method reference; দুটি সংখ্যা নিয়ে একটি ফেরত দেয় বলে এগুলো
  `BinaryOperator<Integer>` এর সাথে মানায়।
* `pow` এন্ট্রিতে নিজস্ব লুপ আর `return` সহ একটি block body আছে; অন্যগুলো একটি করে expression।
* আউটপুট হলো `add 7 5 = 12`, `sub 7 5 = 2`, `max 7 5 = 7`, `pow 2 10 = 1024`, `mod: unknown command` এবং
  `Known: [add, sub, max, pow]`।

## সাধারণ ভুলগুলো

* **capture করা local ভেরিয়েবল বদলানো।** lambda এর ভেতরে সত্যিই গুনতে হলে stream এর terminal operation (`count`, `sum`)
  অথবা `AtomicInteger`/array holder ব্যবহার করুন - তবে সাধারণত stream-ই সঠিক উত্তর।
* **বিশাল lambda।** ২০ লাইনের lambda লজিক লুকিয়ে ফেলে। একে নাম দেওয়া একটি private method এ সরান এবং method reference
  ব্যবহার করুন।
* **`this` নিয়ে গুলিয়ে ফেলা।** lambda এর ভেতরে `this` মানে ঘিরে থাকা অবজেক্ট; anonymous class এর ভেতরে মানে ওই
  anonymous অবজেক্টটি নিজেই।
* **checked exception উপেক্ষা করা।** `Function.apply` থেকে `IOException` ছোড়া যায় না। lambda এর ভেতরে ধরে একটি unchecked
  exception এ (যেমন `UncheckedIOException`) মুড়িয়ে দিন, অথবা exception টি ঘোষণা করে এমন ছোট একটি নিজস্ব functional
  interface লিখুন।
* **বিয়োগ দিয়ে Comparator।** বড় মানের ক্ষেত্রে `(a, b) -> a.price() - b.price()` overflow করতে পারে। `Integer.compare` বা
  `Comparator.comparingInt` ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি একটি `Main` ক্লাসে রেখে রান করুন।

1. **একটি predicate।** `isEven` নামে একটি `IntPredicate` লিখুন এবং `isEven.test(10)` ও `isEven.test(7)` এক লাইনে প্রিন্ট
   করুন। *প্রত্যাশিত:* `true false`।
2. **দুইভাবে সাজানো।** `Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder())` দিয়ে
   `["banana", "kiwi", "apple", "fig"]` কে আগে দৈর্ঘ্য, তারপর বর্ণানুক্রমে সাজান।
   *প্রত্যাশিত:* `[fig, kiwi, apple, banana]`।
3. **নিজের functional interface।** `interface Greeter { String greet(String name); }` ঘোষণা করুন, একটি মেথড
   `static void greetAll(List<String> names, Greeter g)` লিখুন, এবং `["Mim"]` লিস্টের জন্য দুটি ভিন্ন lambda দিয়ে (ইংরেজি ও
   Banglish) এটি ডাকুন। *প্রত্যাশিত:* `Hello, Mim` তারপর `Kemon acho, Mim`।

compiler যদি বলে target type পরিষ্কার নয়, বাম পাশে interface type টি লিখে দিন - কোন মেথড implement হচ্ছে তা জানার জন্য
lambda এর এটি দরকার।

## ছোট অ্যাসাইনমেন্ট

দশটি ইমেইল ঠিকানার একটি `List<String>` বানান, কয়েকটি ভুল রাখুন। শুধু lambda আর method reference ব্যবহার করে:
(1) "ঠিক একটি @ আছে এবং .com বা .org দিয়ে শেষ" - এর জন্য একটি `Predicate<String>` লিখুন, (2) `.and(...)` আর `.negate()`
দিয়ে এটিকে দ্বিতীয় একটি predicate এর সাথে মেলান, (3) `Comparator.comparing(...).thenComparing(...)` দিয়ে সঠিক ইমেইলগুলো
আগে domain, তারপর user name অনুযায়ী সাজান, এবং (4) `forEach(System.out::println)` দিয়ে প্রিন্ট করুন। তারপর ৩ নম্বর ধাপটি
একটি anonymous `Comparator` class দিয়ে আবার লিখুন এবং কত লাইন বাঁচিয়েছিলেন গুনুন।

## সারসংক্ষেপ

* lambda হলো একটি সংক্ষিপ্ত নামহীন ফাংশন: `(params) -> body`।
* এর target একটি functional interface - একটি abstract method - যেমন `Predicate`, `Function`, `Consumer`,
  `Supplier`, `Comparator` বা `Runnable`।
* যে lambda শুধু একটি মেথড ডাকে, method reference (`Type::method`, `obj::method`, `Type::new`) তাকে ছোট করে।
* capture করা local ভেরিয়েবলকে effectively final হতে হয়; lambda ছোট রাখুন।
* এরপর: **functional programming এর প্রাথমিক ধারণা** - এই ফাংশনগুলো জোড়া লাগানো এবং `Optional` দিয়ে অনুপস্থিতি সামলানো।
