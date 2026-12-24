---
title: "Functional Programming এর প্রাথমিক ধারণা"
objectives:
  - "pure function, immutability এবং এগুলো কেন কোড টেস্ট করা সহজ করে তা ব্যাখ্যা করা।"
  - "andThen, compose এবং Predicate.and/or/negate দিয়ে ফাংশন জোড়া লাগানো।"
  - "null ফেরত না দিয়ে \"মান থাকতেও পারে, নাও পারে\" বোঝাতে Optional ব্যবহার করা।"
  - "reduce দিয়ে একটি কালেকশনকে একটি মানে ভাঁজ করা।"
quiz:
  - question: কোন মেথডটি pure?
    options:
      - "int next() { return counter++; }"
      - "int add(int a, int b) { return a + b; }"
      - "void log(String s) { System.out.println(s); }"
      - "int now() { return LocalTime.now().getHour(); }"
    explanation: add শুধু তার ইনপুটের উপর নির্ভর করে এবং বাইরের কিছুই বদলায় না। অন্যগুলো বাইরের অবস্থা পড়ে বা বদলায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: andThen আগে plus2 চালায় ((1+2)*3 = 9)। compose আগে times3 চালায় (1*3+2 = 5)।
  - question: এটি কী প্রিন্ট করে?
    explanation: খালি Optional এর উপর map কিছুই করে না, তাই orElse বিকল্প মানটি দেয়।
  - question: Optional এর প্রধান অপব্যবহার কোনটি?
    options:
      - "repository এর findById থেকে Optional ফেরত দেওয়া"
      - "যাচাই না করে optional.get() ডাকা, যা খালি হলে NoSuchElementException ছোড়ে"
      - "ডিফল্ট মান দিতে orElse ব্যবহার করা"
      - "মান রূপান্তর করতে map ব্যবহার করা"
    explanation: খালি Optional এ get() exception ছোড়ে। বরং orElse, orElseGet, অর্থপূর্ণ exception সহ orElseThrow, map বা ifPresent ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: "reduce identity 1 থেকে শুরু করে প্রতিটি এলিমেন্ট গুণ করে: 1*1*2*3*4 = 24।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "\"dhaka\" তে 5টি অক্ষর, তাই filter ব্যর্থ হয় এবং Optional খালি হয়ে যায়। খালি Optional এ map কিছু করে না, আর orElse বিকল্প মানটি দেয়।"
  - question: "`void applyDiscount(Order o)` `o.total` বদলায় এবং কিছু ফেরত দেয় না। `double discounted(double total)` নতুন total ফেরত দেয় এবং কিছুই বদলায় না। দ্বিতীয়টি টেস্ট করা ও পুনঃব্যবহার করা সহজ কেন?"
    options:
      - "কারণ double ফেরত দেওয়া মেথড void মেথডের চেয়ে দ্রুত চলে"
      - "কারণ এর পুরো প্রভাব হলো return value: একই ইনপুটে সবসময় একই আউটপুট, আর অন্য কোনো কোডে প্রভাব পড়ে না"
      - "কারণ টেস্ট থেকে void মেথড ডাকা যায় না"
      - "কারণ দ্বিতীয় মেথডের কোনো প্যারামিটার লাগে না"
    explanation: pure function এক লাইনেই যাচাই করা যায় - ডাকুন আর ফলাফল মেলান। যে মেথড তার আর্গুমেন্ট বদলায় (mutate) তার জন্য আপনাকে একটি অবজেক্ট বানাতে, মেথড ডাকতে, তারপর অবজেক্টটি পরীক্ষা করতে হয়, আর ওই অবজেক্ট যাদের হাতে আছে তারা সবাই চুপচাপ পরিবর্তনটি দেখতে পায়।
exercise:
  prompt: >
    অজানা ইউজারের জন্য `findCity` `null` ফেরত দেয়, আর `zara` ইউজারের ক্ষেত্রে caller NullPointerException দিয়ে ভেঙে
    পড়ে। `findCity` কে বদলে `Optional<String>` ফেরত দিন, এবং map ও orElse ব্যবহার করে `main` এ `rina` এর জন্য
    `RAJSHAHI` আর `zara` এর জন্য `UNKNOWN` প্রিন্ট করুন, প্রতি লাইনে একটি করে।
  hint: Optional.ofNullable(CITIES.get(user)) এমন মানকে মুড়িয়ে দেয় যা null হতে পারে।
---

## কেন এটা গুরুত্বপূর্ণ

বাগ *লুকানো অবস্থা* (hidden state) ভালোবাসে: একটি মেথড ফিল্ড বদলায় আর আরেকটি পড়ে, কেউ লুপ চালাচ্ছে এমন সময় লিস্ট বদলে
যায়, যেখানে কেউ আশা করেনি সেখানে `null` ফেরত আসে। **functional programming** হলো এমন এক শৈলী যা এসব অবাক করা ঘটনা
কমায় - এমন ফাংশন পছন্দ করে যা শুধু ইনপুটের উপর নির্ভর করে, আর এমন মান যা কখনো বদলায় না। জাভা পুরোপুরি functional ভাষা
নয়, তবে Java 8 থেকে এটি সবচেয়ে কাজের ধারণাগুলো ধার করেছে, আর আধুনিক কোডবেস (Spring WebFlux, stream-নির্ভর service,
record দিয়ে গড়া domain model) প্রতিদিন এগুলো ব্যবহার করে। এভাবে লেখা কোড টেস্ট করা সহজ, parallel চালানো সহজ, আর রাত
2টায় incident সামলানোর সময় বুঝে ওঠাও সহজ।

## সহজ ব্যাখ্যা

চারটি ধারণা আপনার বেশিরভাগ প্রয়োজন মেটায়:

1. **Pure function।** একই ইনপুট -> একই আউটপুট, আর কোনো *side effect* নেই (প্রিন্ট নেই, ফিল্ড বদল নেই, ডেটাবেস কল নেই)।
   `Math.max(a, b)` pure। যে মেথড একটি counter বাড়ায় সেটি নয়।
2. **Immutability।** তৈরি হওয়ার পর যে ডেটা আর বদলায় না: `String`, final ফিল্ডওয়ালা record, `List.of(...)`। অবজেক্ট
   বদলানোর বদলে নতুন মান দিয়ে নতুন একটি বানান।
3. **ফাংশনই মান।** একটি `Function<T, R>` ভেরিয়েবলে রাখা যায়, মেথডে পাঠানো যায় এবং **compose** করা যায়: `f.andThen(g)`
   মানে "আগে f, তারপর g"; `f.compose(g)` মানে "আগে g, তারপর f"। Predicate জোড়া লাগে `and`, `or` আর `negate` দিয়ে।
4. **null এর বদলে Optional।** `Optional<T>` হলো একটি বাক্স যাতে হয় একটি মান আছে, নয়তো কিছুই নেই। এর API - `map`,
   `filter`, `orElse`, `orElseGet`, `orElseThrow`, `ifPresent` - caller কে খালি অবস্থাটি নিয়ে ভাবতে বাধ্য করে।

সবশেষে, **reduce** অনেক মানকে ভাঁজ করে একটিতে আনে: একটি identity মান দিয়ে শুরু করে একের পর এক জোড়া লাগান।

## বাস্তব জীবনের উপমা

pure function হলো ক্যালকুলেটর: হাজারবার `7 x 6` টাইপ করলে হাজারবারই `42` পাবেন, আর ক্যালকুলেটর গোপনে আপনার ব্যাংক
ব্যালেন্স বদলায় না। impure function হলো vending machine - এই মুহূর্তে ভেতরে কী আছে তার উপর ভিত্তি করে একই বোতামে ভিন্ন
ফল আসে।

`Optional` হলো একটি উপহারের বাক্স যা খালিও হতে পারে। ভদ্র সহকর্মী বাক্সটি হাতে দিয়ে আপনাকে দেখে নিতে দেন; অসাবধানী
সহকর্মী দেন `null` - একটি *অদৃশ্য* বাক্স - আর আপনি টের পান কেবল সবার সামনে সেটি খুলতে গিয়ে।

## ছবিতে ব্যাখ্যা

```text
 composition                               Optional pipeline
 x --[plus2]--> x+2 --[times3]--> (x+2)*3   Optional["rina"] -map-> Optional["RINA"] -orElse-> "RINA"
   plus2.andThen(times3)                     Optional.empty   -map-> Optional.empty  -orElse-> "GUEST"

 x --[times3]--> 3x --[plus2]--> 3x+2
   plus2.compose(times3)
```

## কোড উদাহরণ

```java
import java.util.*;
import java.util.function.*;
import java.util.stream.*;

record Order(String id, String customer, double amount, boolean paid) {
    Order markPaid() {                       // immutable "update": return a new record
        return new Order(id, customer, amount, true);
    }
}

public class Main {
    static Optional<Order> findById(List<Order> orders, String id) {
        return orders.stream().filter(o -> o.id().equals(id)).findFirst();
    }

    public static void main(String[] args) {
        List<Order> orders = List.of(
                new Order("A1", "Rina", 1200, false),
                new Order("A2", "Omar", 300, true),
                new Order("A3", "Rina", 4500, true));

        // Composing predicates
        Predicate<Order> isPaid = Order::paid;
        Predicate<Order> isBig = o -> o.amount() >= 1000;
        long bigPaid = orders.stream().filter(isPaid.and(isBig)).count();
        long unpaidOrSmall = orders.stream().filter(isPaid.negate().or(isBig.negate())).count();
        System.out.println(bigPaid + " " + unpaidOrSmall);

        // Composing functions
        Function<Double, Double> addVat = a -> a * 1.15;
        Function<Double, String> format = a -> String.format("%.2f BDT", a);
        System.out.println(addVat.andThen(format).apply(1000.0));

        // Optional instead of null
        String who = findById(orders, "A3").map(Order::customer).orElse("nobody");
        String missing = findById(orders, "Z9").map(Order::customer).orElse("nobody");
        System.out.println(who + " / " + missing);

        // Immutability: the original is untouched
        Order first = orders.get(0);
        Order paidCopy = first.markPaid();
        System.out.println(first.paid() + " -> " + paidCopy.paid());

        // reduce
        double total = orders.stream().map(Order::amount).reduce(0.0, Double::sum);
        System.out.println("Total: " + total);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `Order` একটি record - নকশা থেকেই immutable। `markPaid()` অর্ডারটি বদলায় না; নতুন একটি ফেরত দেয়।
2. `isPaid.and(isBig)` দুটি ছোট predicate থেকে নতুন একটি বানায়। শুধু `A3` একইসাথে paid এবং বড়, তাই প্রথম গণনা `1`।
   `isPaid.negate().or(isBig.negate())` মেলে `A1` (unpaid) আর `A2` (ছোট) এর সাথে: `2`।
3. `addVat.andThen(format)` দুটি pure function এর একটি pipeline: `1150.00 BDT`।
4. `findById` ফেরত দেয় `Optional<Order>`। caller `map` দিয়ে রূপান্তর করে এবং `orElse` দিয়ে ডিফল্ট দেয়, তাই কোথাও
   `if (x != null)` লাগে না: `Rina / nobody`।
5. `markPaid()` এর পরেও মূল `first` বলছে `false` - ডেটা সম্পর্কে অন্য কারও দৃষ্টি বদলায়নি।
6. `reduce(0.0, Double::sum)` পরিমাণগুলো ভাঁজ করে `6000.0` বানায়। (সংখ্যার ক্ষেত্রে রোজকার কাজে `mapToDouble(...).sum()`
   বেশি দক্ষ পছন্দ।)

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি lookup ছিল যা ব্যর্থ হতে পারত। বাস্তব কোডে প্রায়ই **পরপর দুটি** থাকে: গ্রাহক খুঁজুন, তারপর গ্রাহকের
coupon খুঁজুন - যেকোনো ধাপ খালি ফিরতে পারে। এই উদাহরণ একটিও `if` ছাড়া সেগুলো chain করে, তারপর ছোট ছোট ফাংশনের একটি
*লিস্ট* থেকে checkout হিসাব বানায়।

```java
import java.util.*;
import java.util.function.*;

public class Main {
    record Customer(String name, String coupon) {}           // coupon may be null

    static final Map<String, Customer> CUSTOMERS = Map.of(
            "rina", new Customer("Rina", "EID10"),
            "omar", new Customer("Omar", null),
            "mim", new Customer("Mim", "OLD99"));
    static final Map<String, Integer> COUPONS = Map.of("EID10", 10, "NEW5", 5);

    static Optional<Customer> findCustomer(String key) {
        return Optional.ofNullable(CUSTOMERS.get(key));
    }

    static Optional<Integer> couponPercent(Customer c) {
        return Optional.ofNullable(c.coupon()).map(COUPONS::get);   // a null result becomes empty
    }

    public static void main(String[] args) {
        // 1) flatMap chains two lookups that may each find nothing
        for (String key : List.of("rina", "omar", "mim", "zara")) {
            int percent = findCustomer(key).flatMap(Main::couponPercent).orElse(0);
            System.out.println(key + " -> " + percent + "%");
        }

        // 2) reduce folds a list of small functions into one pipeline
        List<Function<Double, Double>> steps = List.of(
                p -> p - 100,                                // fixed discount
                p -> p * 0.90,                               // 10% coupon
                p -> p * 1.15);                              // VAT
        Function<Double, Double> checkout = steps.stream().reduce(Function.identity(), Function::andThen);
        System.out.println(String.format("%.2f BDT", checkout.apply(1100.0)));
    }
}
```

এখানে নতুন যা আছে:

* **`map` এর বদলে `flatMap`।** `couponPercent` নিজেই একটি `Optional` ফেরত দেয়। `map` দিলে পেতেন
  `Optional<Optional<Integer>>`; `flatMap` একে সমতল রাখে, তাই chain টি পড়া যায় "গ্রাহক, তারপর coupon, নাহলে 0"।
* **খালি হওয়ার তিনটি আলাদা কারণ, একটিই বিকল্প।** `zara` গ্রাহকই নয়, `omar` এর কোনো coupon নেই (`null`), আর `mim` এর
  coupon `OLD99` coupon টেবিলে নেই - `COUPONS.get` ফেরত দেয় `null` আর `map` সেটিকে খালি Optional বানায়। লুপ প্রিন্ট করে
  `rina -> 10%`, `omar -> 0%`, `mim -> 0%`, `zara -> 0%`।
* **সীমানায় `Optional.ofNullable`।** `Map.get` আর পুরোনো API গুলো `null` ফেরত দেয়; ফলাফলটি আপনার কোডে ঢোকার মুখেই
  একবার মুড়িয়ে দিন, তারপরের সবকিছু null-মুক্ত।
* **লিস্টে ফাংশন, `reduce` দিয়ে ভাঁজ।** `Function.identity()` (যে ফাংশন ইনপুটই ফেরত দেয়) হলো identity মান, আর
  `Function::andThen` হলো combiner - সংখ্যার জন্য যে `reduce` ব্যবহার করেছিলেন, এখন সেটিই ফাংশনে। নতুন দামের নিয়ম যোগ
  করা মানে লিস্টে আরেকটি এলিমেন্ট, হিসাবে কোনো পরিবর্তন নয়।
* pipeline টি হিসাব করে `(1100 - 100) * 0.90 * 1.15`, তাই শেষ লাইনে প্রিন্ট হয় `1035.00 BDT`।

## সাধারণ ভুলগুলো

* **যাচাই ছাড়া `optional.get()`।** খালি হলে এটি `NoSuchElementException` ছোড়ে। অর্থপূর্ণ বার্তা সহ ব্যর্থ হতে
  `orElseThrow(() -> new OrderNotFoundException(id))` ব্যবহার করুন।
* **ফিল্ড বা প্যারামিটার হিসেবে Optional।** `Optional` বানানো হয়েছে *return type* এর জন্য। ফিল্ড ও মেথড প্যারামিটার হয়
  nullable, অথবা আরও ভালো, বাধ্যতামূলক হওয়া উচিত।
* **`orElse(expensiveCall())`।** মান থাকলেও `orElse` এর আর্গুমেন্ট সবসময় মূল্যায়ন হয়। খরচসাপেক্ষ ডিফল্টের জন্য
  `orElseGet(() -> expensiveCall())` ব্যবহার করুন।
* **stream lambda তে লুকানো side effect।** যে `map` ডেটাবেসেও লেখে সেটি functional নয় - আর stream lazy ও
  short-circuit করে বলে এটি আপনার ভাবনার চেয়ে কম বার চলতে পারে।
* **`andThen` আর `compose` গুলিয়ে ফেলা।** `f.andThen(g)` পড়ুন বাম থেকে ডানে; `f.compose(g)` ডান থেকে বামে।
* **লিস্টকে immutable ভাবা।** `Collections.unmodifiableList(list)` কেবল একটি read-only *view*; মূল লিস্টের পরিবর্তন এর
  ভেতর দিয়ে দেখা যায়। `List.copyOf(list)` সত্যিকারের immutable কপি বানায়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **দুটি ফাংশন compose করুন।** `Function<String, String> trim = String::trim` বানিয়ে `andThen` দিয়ে
   `String::toUpperCase` এর সাথে জুড়ুন। ফলাফলটি `"  dhaka "` এর উপর প্রয়োগ করুন। *প্রত্যাশিত:* `DHAKA`।
2. **predicate জোড়া লাগান।** `isEven` (`x % 2 == 0`) আর `isBig` (`x > 20`) দিয়ে `List.of(5, 12, 18, 21, 30)` এর মধ্যে
   যে সংখ্যাগুলো জোড় **এবং বড় নয়** সেগুলো গুনুন। *প্রত্যাশিত:* `2` (12 আর 18)।
3. **reduce থেকে Optional।** `Stream.of("java", "sql", "python").reduce((a, b) -> a.length() >= b.length() ? a : b)`
   এ কোনো identity মান নেই, তাই এটি `Optional<String>` ফেরত দেয়। সবচেয়ে লম্বা শব্দটি বড় হাতের অক্ষরে প্রিন্ট করুন, আর
   কোনো শব্দ না থাকলে `NONE` - তারপর একই কোড `Stream.<String>empty()` এর উপর চালান। *প্রত্যাশিত:* `PYTHON`, তারপর `NONE`।

কোনো ফলাফল অবাক করলে chain টি আলাদা ভেরিয়েবলে ভাগ করে প্রতিটি ধাপ প্রিন্ট করুন - pure pipeline টুকরো টুকরো করে পরীক্ষা
করা সহজ।

## ছোট অ্যাসাইনমেন্ট

একটি শপিং কার্টকে immutable record `Cart(List<Item> items)` হিসেবে মডেল করুন, যেখানে `addItem` একটি নতুন `Cart` ফেরত দেয়
(`List.copyOf` আর একটি নতুন লিস্ট ব্যবহার করুন)। `subtotal`, `discount` আর `vat` কে pure function হিসেবে
`Function<Double, Double>` মান আকারে লিখুন এবং `andThen` দিয়ে একটি `checkout` ফাংশনে compose করুন।
`Optional<Item> mostExpensive(Cart)` লিখে তার নাম অথবা `"empty cart"` প্রিন্ট করুন। সবশেষে `main` এ দুটি ছোট টেস্ট লিখুন
(if statement যা PASS বা FAIL প্রিন্ট করে) - খেয়াল করুন pure function টেস্ট করা কত সহজ।

## সারসংক্ষেপ

* pure function + immutable ডেটা = অনুমানযোগ্য, টেস্টযোগ্য কোড।
* ফাংশন হলো মান: `andThen`/`compose` দিয়ে সেগুলো আর `and`/`or`/`negate` দিয়ে predicate জোড়া লাগান।
* ফলাফল না-ও থাকতে পারে এমন ক্ষেত্রে `Optional<T>` ফেরত দিন, আর `map`, `orElse`, `orElseThrow` দিয়ে তা ব্যবহার করুন।
* `reduce` অনেক মানকে ভাঁজ করে একটিতে আনে।
* পরের মডিউল: **file handling** - যেখানে side effect-ই আসল উদ্দেশ্য, তাই সাবধানে সামলাতে হয়।
