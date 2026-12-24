---
title: Constructor - প্রথম দিন থেকেই বৈধ অবজেক্ট
objectives:
  - এমন constructor লিখতে পারা যা অবজেক্টের দরকারি প্রতিটি ফিল্ড initialise করে।
  - একই নামের ফিল্ড আর প্যারামিটার আলাদা করতে this ব্যবহার করতে পারা।
  - Constructor overload করা এবং this(...) দিয়ে একটি থেকে আরেকটিকে chain করা।
  - Constructor-এ argument যাচাই করা, যাতে অবৈধ অবজেক্ট কখনো তৈরিই না হতে পারে।
quiz:
  - question: Java কখন আপনার ক্লাসে নিজে থেকে একটি no-argument "default" constructor দেয়?
    options:
      - "সবসময়"
      - "শুধু তখন, যখন আপনি কোনো constructor-ই লেখেননি"
      - "শুধু তখন, যখন সব ফিল্ড public"
      - "কখনোই না - আপনাকেই সবসময় লিখতে হয়"
    explanation: ক্লাসে কোনো constructor ঘোষণা করা না থাকলেই কেবল compiler একটি অদৃশ্য no-arg constructor যোগ করে। আপনি যেকোনো একটি constructor লিখলেই সেটি আর থাকে না।
  - question: এটি কী প্রিন্ট করে?
    explanation: this. না থাকায় দুটো নামই প্যারামিটারকে বোঝায়, তাই ফিল্ডটি কখনো সেট হয় না এবং তার default মান null-ই থেকে যায়। লিখতে হবে this.name = name;
  - question: এটি কী প্রিন্ট করে?
    explanation: Box() প্রথমে কাজটি Box(1, 1)-কে দেয়, যা B প্রিন্ট করে, তারপর নিয়ন্ত্রণ ফিরে আসে এবং A প্রিন্ট হয়।
  - question: Constructor-এর ভেতরে this(...) কল কোথায় থাকতে হবে?
    options: ["যেকোনো জায়গায়", "একেবারে প্রথম statement হিসেবে", "শেষ statement হিসেবে", "শুধু কোনো if-এর ভেতরে"]
    explanation: this(...) (এবং super(...))-কে constructor-এর প্রথম statement হতে হয় - অন্য কিছু ঘটার আগে অন্য constructor দিয়ে অবজেক্টটি initialise হতে হবে।
  - question: এটি কী প্রিন্ট করে?
    explanation: ফিল্ড initialiser 5 সেট করে, তারপর Counter() 10 যোগ করে, আর শেষে Counter(int)-এর বাকি অংশ 2 যোগ করে। Initialiser একবারই চলে, chain-এর প্রতিটি constructor-এর জন্য আলাদা করে নয়।
  - question: একটি ক্লাসে শুধু `User(String email)` ঘোষণা করা আছে এবং সেই constructor ফাঁকা email প্রত্যাখ্যান করে। `new User()` লিখলে কী হবে?
    options:
      - "email null থাকা একটি User তৈরি হবে"
      - "Compile error, কারণ কোনো no-argument constructor নেই"
      - "Runtime-এ IllegalArgumentException"
      - "email ফাঁকা থাকা একটি User তৈরি হবে"
    explanation: যেকোনো constructor লিখলেই বিনামূল্যের default constructor-টি চলে যায়, তাই প্রোগ্রাম চলার আগেই compiler কলটি প্রত্যাখ্যান করে। ঠিক এভাবেই একটি ক্লাস caller-কে ডেটা দিতে বাধ্য করে।
exercise:
  prompt: >
    `Product`-কে একটি `Product(String name, double price)` constructor দিন যা দুটো ফিল্ডই সেট করবে, এবং দ্বিতীয় একটি
    constructor `Product(String name)` দিন যা default দাম 100 দিয়ে প্রথমটিকে chain করবে। `main` আগে থেকেই দুটোই ব্যবহার করছে;
    এটি `Pen costs 25.0` এবং `Notebook costs 100.0` প্রিন্ট করবে। ক্লাসটি এমনভাবে ঠিক করুন যাতে প্রোগ্রাম compile হয় এবং
    এই আউটপুট দেয়।
  hint: দুই প্যারামিটারের constructor-এ this.name = name; এবং this.price = price; ব্যবহার করুন। এক প্যারামিটারের constructor-এ একটাই লাইন থাকবে this(name, 100);
---

## কেন এটা গুরুত্বপূর্ণ

আগের লেসনে আপনি অবজেক্ট তৈরি করে তারপর এক এক করে তার ফিল্ড পূরণ করেছিলেন:
`acc = new BankAccount(); acc.owner = "Rina";`। একটি লাইন ভুলে গেলেই মালিকবিহীন একটি অ্যাকাউন্ট তৈরি হয় - অবৈধ অবস্থার
একটি অবজেক্ট, যা অনেক পরে, ভুলের জায়গা থেকে অনেক দূরে গিয়ে crash করতে পারে। **Constructor** এই সমস্যার সমাধান: এটি তৈরির
মুহূর্তে ঠিক একবার চলে, এবং অবজেক্টের যা যা দরকার তার সবকিছু না পেলে রাজি না হওয়ার ক্ষমতা রাখে। পেশাদার কোডে - এবং
Spring-এর মতো framework-এ, যা constructor দিয়ে dependency inject করে - constructor হলো সেই দারোয়ান যে নিশ্চিত করে প্রতিটি
অবজেক্ট বৈধ অবস্থায় জীবন শুরু করে।

## সহজ ব্যাখ্যা

**Constructor** হলো একটি বিশেষ মেথড যা আপনি `new` লিখলে চলে। এটি:

* নামে **হুবহু ক্লাসের নামের মতো**,
* **কোনো return type নেই** (`void`-ও না),
* সাধারণত প্যারামিটার থেকে ফিল্ডগুলোতে মান বসায়।

```java norun
class Student {
    String name;
    int year;

    Student(String name, int year) {   // constructor
        this.name = name;              // this.name = the field, name = the parameter
        this.year = year;
    }
}

Student s = new Student("Nadia", 2);   // arguments go straight to the constructor
```

**`this`** মানে "যে অবজেক্টটি এই মুহূর্তে তৈরি হচ্ছে (বা ব্যবহার হচ্ছে)"। কোনো প্যারামিটারের নাম ফিল্ডের নামের সমান হলে
প্যারামিটারটি ফিল্ডকে *shadow* করে, অর্থাৎ আড়াল করে ফেলে; `this.name` স্পষ্টভাবে ফিল্ডটিকে বেছে নেয়।

**Default constructor।** আপনি একটিও constructor না লিখলে Java প্যারামিটার ছাড়া একটি অদৃশ্য constructor যোগ করে, যা কিছুই করে
না। আপনি *যেকোনো* একটি constructor লেখামাত্র সেই বিনামূল্যেরটি উধাও হয়ে যায় - তখন নিজে একটি no-arg constructor না লিখলে
`new Student()` আর compile হয় না।

**Constructor overloading।** একটি ক্লাসে ভিন্ন ভিন্ন প্যারামিটার লিস্ট দিয়ে একাধিক constructor থাকতে পারে, যা caller-কে সুবিধাজনক
কয়েকটি পথ দেয়। কোড পুনরাবৃত্তি এড়াতে একটি constructor **`this(...)`** দিয়ে আরেকটিকে কল করতে পারে - এটি অবশ্যই **প্রথম
statement** হতে হবে:

```java norun
Student(String name) {
    this(name, 1);       // delegate: a new student starts in year 1
}
```

**Validation।** প্রতিটি অবজেক্টকেই যেহেতু constructor পার হতে হয়, তাই খারাপ ডেটা ফিরিয়ে দেওয়ার এটাই আদর্শ জায়গা। একটি
`IllegalArgumentException` throw করুন (exception পরে বিস্তারিত শেখানো হবে), তাহলে অবজেক্টটি আর তৈরিই হবে না:

```java norun
if (year < 1 || year > 4) {
    throw new IllegalArgumentException("year must be 1-4, got " + year);
}
```

আপনি `new` কল করলে **initialisation-এর ক্রম** হলো: মেমোরি বরাদ্দ হয় এবং ফিল্ডগুলো default মান পায় (`0`, `null`...), তারপর
`int count = 10;`-এর মতো ফিল্ড initialiser চলে, তারপর constructor-এর body চলে।

## বাস্তব জীবনের উপমা

Constructor হলো হাসপাতালের রেজিস্ট্রেশন ডেস্ক। আপনি চাইলেই সোজা ওয়ার্ডে ঢুকে পড়তে পারেন না: ডেস্ক আপনার নাম, বয়স আর আসার
কারণ জিজ্ঞেস করে, তথ্যগুলো অর্থবহ কি না যাচাই করে, আপনার wristband প্রিন্ট করে, তারপরই ভেতরে যেতে দেয়। তাই ভেতরের প্রতিটি
রোগীর একটি বৈধ wristband থাকে। Overloaded constructor হলো আলাদা আলাদা ডেস্ক - জরুরি বিভাগের ডেস্কে শুধু নাম লাগে (বাকিটা
"unknown" বসিয়ে দেয়), আর সাধারণ ডেস্কে সবকিছু চায় - কিন্তু দুটোই শেষে একই wristband প্রিন্টার ব্যবহার করে (`this(...)`)।

## ছবিতে ব্যাখ্যা

```text
 new Account("Rina", 500)
        |
        v
 1. অবজেক্ট বরাদ্দ, ফিল্ডে default মান       owner=null  balance=0.0  id=0
 2. ফিল্ড initialiser চলে                  currency="BDT"
 3. constructor Account(String, double)
        |-- argument যাচাই  (throw হলে -> অবজেক্টটি কখনো অস্তিত্বে আসে না)
        |-- this.owner = owner
        |-- this.balance = balance
 4. caller-কে reference ফেরত দেওয়া হয়  --->  acc
```

## কোড উদাহরণ

```java
class Account {
    String owner;
    double balance;
    String currency = "BDT";          // field initialiser
    final int id;                     // final: must be set exactly once, in the constructor

    static int nextId = 1;            // shared by all accounts

    Account(String owner, double openingBalance) {
        if (owner == null || owner.isBlank()) {
            throw new IllegalArgumentException("owner is required");
        }
        if (openingBalance < 0) {
            throw new IllegalArgumentException("opening balance cannot be negative");
        }
        this.owner = owner;
        this.balance = openingBalance;
        this.id = nextId++;
    }

    Account(String owner) {
        this(owner, 0);               // reuse the main constructor
    }

    @Override
    public String toString() {
        return "#" + id + " " + owner + ": " + balance + " " + currency;
    }
}

public class Main {
    public static void main(String[] args) {
        Account a = new Account("Rina", 2500);
        Account b = new Account("Karim");
        System.out.println(a);
        System.out.println(b);

        try {
            Account bad = new Account("Sumi", -100);
            System.out.println(bad);
        } catch (IllegalArgumentException e) {
            System.out.println("Rejected: " + e.getMessage());
        }
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `new Account("Rina", 2500)` অবজেক্টটি বরাদ্দ করে (`owner = null`, `balance = 0.0`), ফিল্ড initialiser চালায়
   (`currency = "BDT"`), তারপর দুই প্যারামিটারের constructor চালায়।
2. Constructor আগে যাচাই করে। ডেটা বৈধ হলেই কেবল ফিল্ডে মান বসায়। `this.id = nextId++` অবজেক্টটিকে id 1 দেয় এবং shared
   counter-কে 2 করে।
3. `id` হলো `final`: compiler পরীক্ষা করে যে প্রতিটি constructor এটিতে ঠিক একবার মান বসাচ্ছে এবং পরে কেউ বদলাতে পারছে না।
4. `new Account("Karim")` এক প্যারামিটারের constructor কল করে, যার প্রথম statement `this(owner, 0)` সরাসরি মূল
   constructor-এ চলে যায় - যাচাই আর id-র লজিক শুধু এক জায়গায় থাকে। Karim পায় id 2।
5. `new Account("Sumi", -100)` যাচাইয়ে আটকে যায় এবং throw করে। অবজেক্টটি কখনো হাতে পৌঁছায় না; `try/catch` (exception মডিউলে
   শেখানো হবে) প্রিন্ট করে `Rejected: opening balance cannot be negative`।

## আরেকটি উদাহরণ

একটি ফুড ডেলিভারি অ্যাপে গ্রাহক "আবার অর্ডার করুন" চাপতে পারেন: নতুন অর্ডারটি পুরোনোটির একই item আর ঠিকানা দিয়ে শুরু হবে,
কিন্তু নতুনটি বদলালে পুরোনোটি যেন না বদলায়। **Copy constructor** - যে constructor একই ক্লাসের আরেকটি অবজেক্ট নেয় - কাজটি
পরিষ্কারভাবে করে।

```java
class Order {
    String address;
    String[] items;
    int tip;

    Order(String address, String[] items, int tip) {
        if (items == null || items.length == 0) {
            throw new IllegalArgumentException("an order needs at least one item");
        }
        this.address = address;
        this.items = items.clone();                   // keep our own copy of the array
        this.tip = tip;
    }

    Order(Order other) {                              // copy constructor
        this(other.address, other.items, 0);          // same address and items, no tip yet
    }
}

public class Main {
    public static void main(String[] args) {
        Order first = new Order("Mirpur 10", new String[] {"biryani", "borhani"}, 30);
        Order again = new Order(first);
        again.items[0] = "tehari";

        System.out.println(first.items[0] + " tip=" + first.tip);
        System.out.println(again.items[0] + " tip=" + again.tip + " to " + again.address);
    }
}
```

এখানে নতুন যা আছে:

* Constructor-এর প্যারামিটারের type ক্লাসটি নিজেই হতে পারে। `Order(Order other)` বিদ্যমান একটি অবজেক্টের ফিল্ড পড়ে।
* Copy constructor `this(...)` দিয়ে chain করে, তাই "অন্তত একটি item" নিয়মটি কপি করা অর্ডারকেও রক্ষা করে।
* `items.clone()` একটি নতুন অ্যারে তৈরি করে। এটি না থাকলে দুটো অর্ডার একই অ্যারে ভাগাভাগি করত, আর `again` এডিট করলে `first`-ও
  বদলে যেত।
* প্রোগ্রামটি প্রথমে `biryani tip=30` এবং তারপর `tehari tip=0 to Mirpur 10` প্রিন্ট করে।

## সাধারণ ভুলগুলো

* **Return type যোগ করা।** `void Account(String owner) { ... }` হলো Account নামের একটি *মেথড*, constructor নয়। আপনার ফিল্ডগুলো
  চুপচাপ default মানেই থেকে যায়।
* **`this` ছাড়া `name = name;`।** প্যারামিটার নিজেই নিজেতে assign হয়; ফিল্ডটি `null`-ই থাকে।
* **Default constructor হারানো।** `Account(String owner)` যোগ করার পর `new Account()` আর compile হয় না। ডেটা ছাড়া অবজেক্টটির
  অস্তিত্ব অর্থবহ হলেই কেবল আলাদা করে no-arg constructor যোগ করুন।
* **`this(...)` প্রথমে না রাখা।** এর আগে যেকোনো statement থাকলে compile error।
* **Constructor body কপি-পেস্ট করা।** দুটো constructor-এ একই assignment বারবার থাকলে `this(...)` দিয়ে chain করুন।
* **Constructor-এ ভারী কাজ করা।** Constructor-এ network connection খোলা বা বড় ফাইল পড়া অবজেক্টকে ধীর আর টেস্ট করা কঠিন করে
  তোলে। Constructor-কে শুধু *state initialise* করার কাজে রাখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **বইয়ের লেবেল।** `title` ও `pages` ফিল্ডসহ একটি `Book` ক্লাস লিখুন, মান বসবে constructor দিয়ে।
   `new Book("Java Basics", 250)` তৈরি করে দুটো ফিল্ড এক লাইনে প্রিন্ট করুন। *প্রত্যাশিত:* `Java Basics (250 pages)`।
2. **Chain করা default।** `Coffee(String size, int sugar)` constructor এবং `"medium"` ও `1` দিয়ে সেটিকে chain করা একটি
   no-argument constructor সহ `Coffee` ক্লাস লিখুন। `new Coffee()`-এর ফিল্ডগুলো প্রিন্ট করুন। *প্রত্যাশিত:* `medium 1`।
3. **দরজায় পাহারা।** এমন একটি `Person` ক্লাস লিখুন যার constructor 0-এর কম বয়স পেলে `bad age: -1` বার্তাসহ
   `IllegalArgumentException` দিয়ে প্রত্যাখ্যান করে। `try/catch`-এর ভেতরে একটি তৈরি করে বার্তাটি প্রিন্ট করুন।
   *প্রত্যাশিত:* `bad age: -1`।

কোনো ফিল্ড `null` বা `0` প্রিন্ট হলে আগে দেখুন কোথাও `this.` বাদ পড়েছে কি না।

## ছোট অ্যাসাইনমেন্ট

`width` ও `height` (দুটোই `double`, দুটোই `final`) সহ একটি `Rectangle` ক্লাস লিখুন। তিনটি constructor দিন: একটি দুই বাহু নেবে,
একটি এক বাহু নেবে (বর্গ, `this(...)` দিয়ে chain করা), আর একটি no-arg constructor যা 1 × 1 বর্গ বানাবে। শূন্য বা ঋণাত্মক বাহু
`IllegalArgumentException` দিয়ে প্রত্যাখ্যান করুন। `area()`, `perimeter()` এবং `toString()` যোগ করুন। `main`-এ প্রতিটি
constructor দিয়ে একটি করে rectangle বানিয়ে প্রিন্ট করুন, তারপর `try/catch`-এর ভেতরে `new Rectangle(-2, 3)` চেষ্টা করে error
message-টি প্রিন্ট করুন।

## সারসংক্ষেপ

* Constructor-এর নাম ক্লাসের নামের সমান, কোনো return type নেই, এবং `new` দিয়ে অবজেক্ট তৈরির সময় একবার চলে।
* নাম মিলে গেলে `this.field = parameter` ব্যবহার করুন; `this` হলো বর্তমান অবজেক্ট।
* আপনি কিছু না লিখলেই কেবল Java একটি no-arg constructor দেয়।
* সুবিধার জন্য constructor overload করুন এবং প্রথম statement হিসেবে `this(...)` দিয়ে chain করুন।
* Constructor-এই যাচাই করুন যাতে অবৈধ অবজেক্ট কখনো না থাকে; `final` ফিল্ডের মান সেখানেই বসাতে হয়।
* এরপর: encapsulation - ফিল্ড private রেখে অবজেক্ট তৈরির *পরেও* বৈধ রাখা।
