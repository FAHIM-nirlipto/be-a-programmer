---
title: ক্লাস ও অবজেক্ট
objectives:
  - ক্লাস (blueprint বা নকশা) ও অবজেক্টের (instance) পার্থক্য ব্যাখ্যা করতে পারবেন।
  - field ও instance মেথড লিখতে, new দিয়ে অবজেক্ট বানাতে এবং তাদের মেথড কল করতে পারবেন।
  - reference, null এবং দুটি ভেরিয়েবল একই অবজেক্টকে নির্দেশ করলে কী হয় তা ব্যাখ্যা করতে পারবেন।
  - toString override করতে এবং কখন record (Java 16+) মানানসই তা চিনতে পারবেন।
quiz:
  - question: ক্লাস ও অবজেক্টের সম্পর্ক কোন বাক্যটি সবচেয়ে ভালো বর্ণনা করে?
    options:
      - "দুটো একই জিনিসের দুটো নাম"
      - "ক্লাস হলো নকশা; অবজেক্ট সেই নকশা থেকে বানানো বাস্তব জিনিস, যার নিজস্ব field-এর মান আছে"
      - "অবজেক্ট হলো নকশা; ক্লাস তা থেকে বানানো হয়"
      - "একটি ক্লাস থেকে কেবল একটিই অবজেক্ট বানানো যায়"
    explanation: একটি ক্লাস (Car) থেকে অনেক অবজেক্ট (আপনার গাড়ি, আমার গাড়ি) বানানো যায়, প্রত্যেকটির নিজস্ব state থাকে।
  - question: এটি কী প্রিন্ট করবে?
    explanation: b = a অবজেক্ট নয়, reference কপি করে। দুটো ভেরিয়েবলই একই Counter নির্দেশ করে, তাই a.value হলো 5।
  - question: null ধরে রাখা একটি ভেরিয়েবলে মেথড কল করলে কী হয়?
    options:
      - "কিছুই হয় না; কলটি বাদ যায়"
      - "মেথডটি ডিফল্ট মান নিয়ে চলে"
      - "রানটাইমে NullPointerException ছোড়া হয়"
      - "compiler সবসময় এটি compile করতে অস্বীকার করে"
    explanation: null মানে "কোনো অবজেক্ট নেই"। মেথড কল করার মতো কিছুই নেই, তাই JVM NullPointerException ছোড়ে।
  - question: এটি কী প্রিন্ট করবে?
    explanation: record নিজেই accessor মেথড x() ও y() এবং পড়ার উপযোগী toString তৈরি করে। String জোড়ার আগে 3 + 4 = 7 হিসাব হয়।
  - question: এটি কী প্রিন্ট করবে?
    explanation: মেথডটি পায় reference-এর একটি কপি। সে ভাগ করা অবজেক্টটি বদলাতে পারে, কিন্তু নিজের parameter-কে নতুন Box-এ নির্দেশ করলে b-এর কিছু হয় না।
  - question: "একটি ক্লাসে `String city;` field আছে এবং আপনি কখনো তাতে মান দেননি। নতুন অবজেক্টে সেখানে কী থাকবে?"
    options: ['একটি ফাঁকা String ""', "null", '"city"', "কোডটি compile হবে না"]
    explanation: reference type-এর field শুরু হয় null দিয়ে। তাতে city.length()-এর মতো মেথড কল করলে NullPointerException ছোড়ে।
exercise:
  prompt: >
    `Student` ক্লাসে `double average()` নামে একটি instance মেথড যোগ করুন, যা তার তিনটি নম্বরের গড় ফেরত দেয়, তারপর
    অবজেক্টের নাম ও গড় দিয়ে `Mitu: 81.0` প্রিন্ট করুন। starter নম্বরগুলোর যোগফল প্রিন্ট করে।
  hint: ক্লাসের ভেতরে average() total() কল করে 3.0 দিয়ে ভাগ করতে পারে, যাতে integer division না হয়। তারপর s.average() প্রিন্ট করুন।
---

## কেন এটা গুরুত্বপূর্ণ

এতদিন আপনার ডেটা থাকত ছড়ানো ভেরিয়েবল আর পাশাপাশি কয়েকটি অ্যারেতে: `names[]`, `prices[]`, `stock[]`। এগুলোকে মিলিয়ে রাখা
ঠুনকো কাজ - একটি অ্যারে sort করে বাকিগুলো ভুলে গেলে প্রতিটি পণ্যের দাম ভুল হয়ে যায়। আসল সিস্টেম কথা বলে *জিনিস* নিয়ে:
Student, Order, BankAccount, Invoice। **Object-oriented programming (OOP)** একটি জিনিসের ডেটা আর তার ওপরের কাজগুলোকে এক
এককে বেঁধে ফেলতে দেয়। আপনি যত জাভা framework ব্যবহার করবেন - Spring, Hibernate, JUnit - সবই ক্লাস ও অবজেক্টের ওপর দাঁড়ানো,
আর Spring Boot API-র `Customer`-এর মতো একটি entity আসলে আজ আপনি যা লিখবেন সে রকমই একটি ক্লাস।

## সহজ ব্যাখ্যা

**ক্লাস** হলো একটি নকশা, যা বর্ণনা করে:

* **Field** (attribute বা *state*-ও বলে): প্রতিটি অবজেক্টের ধরে রাখা ডেটা - `name`, `balance`।
* **মেথড** (*behaviour*): অবজেক্ট কী করতে পারে - `deposit()`, `describe()`।

**অবজেক্ট** হলো `new` দিয়ে ক্লাস থেকে বানানো একটি বাস্তব *instance*। প্রতিটি অবজেক্টের field-এর নিজস্ব কপি থাকে।

```java norun
class Book {
    String title;          // fields
    int pages;

    boolean isLong() {     // instance method - uses this object's fields
        return pages > 300;
    }
}

Book b = new Book();       // create an object
b.title = "Clean Code";    // set its fields with the dot operator
b.pages = 464;
System.out.println(b.isLong());   // call a method on it -> true
```

অবজেক্ট তৈরি হলে field-গুলো ডিফল্ট মান পায় (`0`, `false`, `null`)। instance মেথডে **`static` থাকে না** - এরা সবসময় কোনো
নির্দিষ্ট অবজেক্টের *ওপর* চলে এবং তার field সরাসরি ব্যবহার করতে পারে। মেথডের ভেতরে `this` keyword বর্তমান অবজেক্টকে বোঝায়।

**Reference।** ক্লাস type-এর ভেরিয়েবলে অবজেক্টটি থাকে না; থাকে heap-এর একটি অবজেক্টের **reference** - ঠিকানার মতো। ফলে:

* `Book x = b;` ঠিকানাটি কপি করে। `x` আর `b` একই অবজেক্টের দুটি নাম।
* `x == b` জিজ্ঞেস করে "একই অবজেক্ট?"; বিষয়বস্তু তুলনার জন্য ক্লাস `equals` দেয় (পরে আবার দেখবেন)।
* reference **`null`** হতে পারে, মানে "কোনো অবজেক্ট নির্দেশ করে না"। `null`-এ মেথড কল করলে **`NullPointerException`** ছোড়ে -
  জাভার সবচেয়ে বিখ্যাত runtime error।

**`toString()`।** অবজেক্ট প্রিন্ট করলে তার `toString()` মেথড কল হয়। নিজেরটি না লিখলে `Book@1b6d3586`-এর মতো কিছু পাবেন।
পড়ার উপযোগী আউটপুট পেতে এটি লিখুন (`@Override` annotation-টি inheritance মডিউলে বোঝানো হবে):

```java norun
@Override
public String toString() {
    return title + " (" + pages + " pages)";
}
```

**Record (Java 16+)।** যে ক্লাস শুধু *ডেটা বহন করে*, তার জন্য জাভায় একটি সংক্ষিপ্ত রূপ আছে: `record Point(int x, int y) {}`।
compiler নিজেই field (final), constructor, accessor মেথড `x()` ও `y()`, `equals`, `hashCode` ও `toString` তৈরি করে। record
immutable, আর coordinate, টাকার পরিমাণ বা API response-এর মতো মানের জন্য একদম উপযুক্ত। অবজেক্টের বদলাতে থাকা state ও সত্যিকারের
behaviour থাকলে সাধারণ ক্লাস ব্যবহার করুন।

## বাস্তব জীবনের উপমা

ক্লাস হলো একটি ফ্ল্যাটের স্থপতির নকশা; অবজেক্ট হলো সেই নকশায় বানানো আসল ফ্ল্যাটগুলো। একই নকশার প্রতিটি ফ্ল্যাটে একই ঘর (field)
আর একই সুবিধা (মেথড), কিন্তু প্রত্যেকটির নিজস্ব আসবাব ও নিজস্ব মালিক (field-এর মান)। 3B ফ্ল্যাটের রান্নাঘর রং করলে 5A বদলায়
না। reference হলো কাগজে লেখা ফ্ল্যাটের **ঠিকানা**: বন্ধুকে ঠিকানাটি কপি করে দিলে দুজনের কাগজই একই ফ্ল্যাট দেখায় - বন্ধু রং
বদলালে আপনিও নতুন রং দেখবেন। `null` হলো ঠিকানা-ছাড়া ফাঁকা কাগজ; সেখানে বেড়াতে যেতে চাইলে ব্যর্থ হবেন।

## ছবিতে ব্যাখ্যা

```text
  STACK (variables)                 HEAP (objects)
 +-------------------+          +-------------------------+
 | b   ref ----------+--------> | Book                    |
 | x   ref ----------+--------> |   title = "Clean Code"  |
 +-------------------+          |   pages = 464           |
 | c   ref -------+  |          +-------------------------+
 +----------------|--+          +-------------------------+
                  +-----------> | Book                    |
 | n   null (no arrow)          |   title = "Refactoring" |
                                |   pages = 448           |
                                +-------------------------+
  n.isLong()  -> NullPointerException
```

## কোড উদাহরণ

```java
class BankAccount {
    String owner;
    double balance;

    void deposit(double amount) {
        balance += amount;
    }

    boolean withdraw(double amount) {
        if (amount > balance) {
            return false;
        }
        balance -= amount;
        return true;
    }

    @Override
    public String toString() {
        return owner + " has " + balance + " tk";
    }
}

record Point(int x, int y) {
    double distanceFromOrigin() {
        return Math.sqrt(x * x + y * y);
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount rina = new BankAccount();
        rina.owner = "Rina";
        rina.deposit(5000);

        BankAccount karim = new BankAccount();
        karim.owner = "Karim";
        karim.deposit(1200);

        System.out.println(rina);
        System.out.println(karim);
        System.out.println("Karim withdraws 2000: " + karim.withdraw(2000));

        BankAccount alias = rina;          // same object, second name
        alias.deposit(1000);
        System.out.println(rina);          // Rina sees the change
        System.out.println("Same object? " + (alias == rina));

        BankAccount nobody = null;
        if (nobody != null) {
            nobody.deposit(10);
        } else {
            System.out.println("No account - skipping deposit");
        }

        Point p = new Point(3, 4);
        System.out.println(p + " distance " + p.distanceFromOrigin());
        System.out.println("Equal points? " + p.equals(new Point(3, 4)));
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `class BankAccount` দুটি field ও তিনটি মেথড ঘোষণা করে। এটি `public` নয়, কারণ প্রতি ফাইলে কেবল একটি public ক্লাস (`Main`)
   রাখা যায়।
2. `new BankAccount()` heap-এ `owner = null` ও `balance = 0.0`-সহ একটি অবজেক্ট বানায়; `rina` তার reference ধরে রাখে।
   `rina.deposit(5000)` `deposit` চালায় *Rina-র অবজেক্টের ওপর*, তাই শুধু তার balance বদলায়।
3. `karim` দ্বিতীয়, স্বাধীন একটি অবজেক্ট। যেকোনোটি প্রিন্ট করলে আমাদের `toString()` কল হয়।
4. `karim.withdraw(2000)` `false` ফেরত দেয়, কারণ 2000 > 1200 - মেথডটি অবজেক্টকে ঋণাত্মক হওয়া থেকে রক্ষা করে।
5. `alias = rina` reference কপি করে। `alias` দিয়ে টাকা জমা দিলে ভাগ করা একটিমাত্র অবজেক্টই বদলায়, তাই `rina` প্রিন্ট করলে
   দেখায় 6000.0, আর `alias == rina` হলো `true`।
6. ব্যবহারের আগে `nobody != null` যাচাই করলে `NullPointerException` এড়ানো যায়।
7. record `Point` `x()`, `y()`, `toString()` ও `equals()` বিনা খাটুনিতে পায়, আবার নিজের মেথডও ঘোষণা করতে পারে। একই মানের দুটি
   record `equals` অনুযায়ী সমান।

## আরেকটি উদাহরণ

প্রথম উদাহরণে account-গুলো ছিল আলাদা আলাদা। দোকানের stock তালিকা নতুন কিছু দেখায়: একটি অ্যারের ভেতরে অনেক অবজেক্ট, অবজেক্ট
গ্রহণ করে এমন মেথড, আর `this` keyword।

```java
class Product {
    String name;
    int stock;
    int price;

    void setUp(String name, int stock, int price) {
        this.name = name;            // this.name is the field, name is the parameter
        this.stock = stock;
        this.price = price;
    }

    int value() {
        return stock * price;
    }
}

public class Main {
    static Product mostValuable(Product[] products) {
        Product best = products[0];
        for (Product p : products) {
            if (p.value() > best.value()) {
                best = p;
            }
        }
        return best;
    }

    public static void main(String[] args) {
        Product[] shelf = new Product[3];      // three empty slots, all null
        System.out.println(shelf[0]);
        String[] names = {"Pen", "Bag", "Book"};
        int[] stocks = {100, 4, 15};
        int[] prices = {10, 900, 200};
        for (int i = 0; i < shelf.length; i++) {
            shelf[i] = new Product();
            shelf[i].setUp(names[i], stocks[i], prices[i]);
        }
        Product top = mostValuable(shelf);
        top.stock--;                           // changes the object inside the array
        System.out.println(top.name + " " + shelf[1].stock + " " + shelf[1].value());
    }
}
```

এখানে নতুন যা আছে:

* **অবজেক্টের অ্যারে শুরুতে `null`-এ ভরা থাকে।** `new Product[3]` বানায় খালি ঘর, পণ্য নয়, তাই প্রথম লাইন `null`। প্রতিটি ঘরের
  জন্য নিজের `new Product()` লাগে।
* **`this`** একই নামের field আর parameter-কে আলাদা করে।
* **parameter ও return value হিসেবে অবজেক্ট।** `mostValuable` বিদ্যমান অবজেক্টগুলোর একটির reference ফেরত দেয়, কপি নয়। মানগুলো
  1000, 3600 ও 3000, তাই জেতে ব্যাগ।
* **ফেরত পাওয়া reference দিয়ে বদলালে** `shelf[1]`-ও বদলায়: দ্বিতীয় লাইন `Bag 3 2700`।

## সাধারণ ভুলগুলো

* **`new` ভুলে যাওয়া।** local ভেরিয়েবলের বেলায় `BankAccount acc; acc.deposit(5);` compile হয় না, আর মান না দেওয়া field থাকে
  `null` → `NullPointerException`।
* **assignment অবজেক্ট কপি করে ভাবা।** `b = a` অবজেক্টটি ভাগ করে। কপি চাইলে নতুন অবজেক্ট বানান।
* **সবকিছু `static` করা।** static field *সব* অবজেক্টের মধ্যে ভাগ করা। হঠাৎ সব account-এর balance একই দেখালে সম্ভবত আপনি
  `static double balance` লিখেছেন।
* **অবজেক্টের বিষয়বস্তু `==` দিয়ে তুলনা।** এটি reference তুলনা করে।
* **null হতে পারে এমন অবজেক্টে লম্বা chain।** `order.getCustomer().getAddress().getCity()`-র কোনো একটি গিঁট `null` হলেই ক্র্যাশ।
  যাচাই করুন, অথবা এমনভাবে ডিজাইন করুন যাতে গিঁটগুলো কখনো null না হয়।
* **সবখানে public field।** যে কেউ `balance = -1000` বসিয়ে দিতে পারে। encapsulation লেসনে `private` field দিয়ে এটি ঠিক করা হয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখে প্রত্যাশিত ফলাফলের সঙ্গে মিলিয়ে দেখুন।

1. **বৃত্ত।** `radius` field ও `area()` মেথডসহ একটি `Circle` ক্লাস লিখুন। radius `2`-এর ক্ষেত্রফল দশমিকের পর দুই ঘর পর্যন্ত
   প্রিন্ট করুন। *প্রত্যাশিত:* `12.57`।
2. **Counter।** `increment()` মেথড ও `count` field-সহ একটি `Counter` ক্লাস লিখুন। দুটি counter বানিয়ে প্রথমটিতে তিনবার ও
   দ্বিতীয়টিতে একবার কল করুন, তারপর দুটো count প্রিন্ট করুন। *প্রত্যাশিত:* `3 1`।
3. **Record।** `record City(String name, int population) {}` ঘোষণা করে `new City("Sylhet", 500000)` প্রিন্ট করুন।
   *প্রত্যাশিত:* `City[name=Sylhet, population=500000]`।

1 নম্বরের জন্য `Math.PI` ও `printf` কাজে লাগবে।

## ছোট অ্যাসাইনমেন্ট

ছোট্ট একটি লাইব্রেরির মডেল বানান: `Book` ক্লাস (title, author, `boolean borrowed`), যার মেথড `borrow()` (আগে থেকেই ধার দেওয়া
থাকলে `false` ফেরত দেয়), `giveBack()` ও `toString()`। `main`-এ তিনটি বই বানান, দুটি ধার দিন, তার একটি আবার ধার নেওয়ার চেষ্টা
করুন, একটি ফেরত দিন, এবং প্রতি ধাপের পর তিনটিই প্রিন্ট করুন। তারপর আরেকটি ভেরিয়েবল বানান যা একটি বইকে নির্দেশ করে, সেটি দিয়ে
বইটি বদলান এবং একটি কমেন্টে আউটপুটের কারণ ব্যাখ্যা করুন। শেষে `record Author(String name, int birthYear)` লিখে একটি প্রিন্ট
করুন।

## সারসংক্ষেপ

* ক্লাস field (state) ও মেথড (behaviour) সংজ্ঞায়িত করে; অবজেক্ট হলো `new` দিয়ে বানানো instance।
* প্রতিটি অবজেক্টের field-এর মান নিজস্ব; instance মেথড সেই অবজেক্টের ওপরই কাজ করে যার ওপর কল হয়েছে (`this`)।
* ভেরিয়েবল reference ধরে রাখে: assignment অবজেক্ট ভাগ করে, `==` reference তুলনা করে, `null` মানে কোনো অবজেক্ট নেই।
* পড়ার উপযোগী আউটপুটের জন্য `toString()` override করুন; সরল, immutable ডেটা বহনে record ব্যবহার করুন (Java 16+)।
* এরপর: constructor - প্রথম মুহূর্ত থেকেই বৈধ অবজেক্ট তৈরি করা।
