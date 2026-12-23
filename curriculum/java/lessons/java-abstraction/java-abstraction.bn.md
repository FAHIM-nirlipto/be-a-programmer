---
title: Abstraction এবং Abstract ক্লাস
objectives:
  - Abstraction-কে "কী করে তা দেখাও, কীভাবে করে তা লুকাও" হিসেবে ব্যাখ্যা করা।
  - abstract ক্লাস ও abstract মেথড ঘোষণা করা এবং concrete সাবক্লাসে সেগুলো ইমপ্লিমেন্ট করা।
  - template method প্যাটার্ন দিয়ে একটি অ্যালগরিদমের ধাপগুলো নির্দিষ্ট রাখা, আর খুঁটিনাটি অংশ সাবক্লাসকে পূরণ করতে দেওয়া।
  - sealed ক্লাস (Java 17+) চিনতে পারা - কোন কোন ক্লাস একটি টাইপকে extend করতে পারবে তা সীমিত করার উপায় হিসেবে।
quiz:
  - question: "Shape যদি `abstract class Shape` হিসেবে ঘোষণা করা থাকে, তাহলে `new Shape()` লিখলে কী হয়?"
    options:
      - "ডিফল্ট মান দিয়ে একটি Shape তৈরি হয়"
      - "Compile error - abstract ক্লাসের অবজেক্ট তৈরি করা যায় না"
      - "রানটাইমে একটি exception থ্রো হয়"
      - "এলোমেলোভাবে কোনো একটি সাবক্লাসের অবজেক্ট তৈরি হয়"
    explanation: abstract ক্লাস ইচ্ছা করেই অসম্পূর্ণ রাখা হয়; অবজেক্ট তৈরি করা যায় শুধু concrete সাবক্লাসের।
  - question: একটি ক্লাস একটি abstract ক্লাসকে extend করেছে, কিন্তু তার একটি abstract মেথড ইমপ্লিমেন্ট করেনি। তাহলে কোনটি সত্য হতেই হবে?
    options:
      - "কিছুই না, এটি সাধারণ ক্লাস হিসেবেই ঠিকঠাক কম্পাইল হয়"
      - "ক্লাসটিকে নিজেও abstract হিসেবে ঘোষণা করতে হবে"
      - "মেথডটি নিজে থেকেই ইমপ্লিমেন্ট হয়ে যায় এবং null রিটার্ন করে"
      - "ক্লাসটিকে final হতে হবে"
    explanation: একটি concrete ক্লাসকে উত্তরাধিকারসূত্রে পাওয়া প্রতিটি abstract মেথড ইমপ্লিমেন্ট করতেই হয়। না করলে সেটি তখনো অসম্পূর্ণ, তাই তাকে abstract হতে হবে।
  - question: এটি কী প্রিন্ট করে?
    explanation: print() প্যারেন্ট ক্লাসে concrete এবং final; এটি abstract মেথড title() কল করে, যার বডি রানটাইমে SalesReport জোগায়।
  - question: কোনটি abstract ক্লাসে থাকতে পারে কিন্তু interface-এ পারে না?
    options:
      - "বডিসহ মেথড"
      - "প্রতিটি অবজেক্টের নিজস্ব state ধরে রাখা instance ফিল্ড এবং constructor"
      - "static মেথড"
      - "public মেথড"
    explanation: interface-এ বডিসহ default ও static মেথড থাকতে পারে, কিন্তু প্রতিটি অবজেক্টের নিজস্ব state বা constructor থাকতে পারে না। abstract ক্লাসে দুটোই থাকতে পারে।
  - question: এটি কী প্রিন্ট করে?
    explanation: abstract ক্লাসের অবজেক্ট তৈরি করা যায় না, কিন্তু সাবক্লাসের অবজেক্ট তৈরি হলেই তার constructor সবার আগে চলে - তাই প্রথমে "A", তারপর "D"। এরপর speak() abstract মেথড sound() কল করে, যার বডি Dog জোগায়।
  - question: "template method প্যাটার্নে template মেথডটিকে (যেমন `export()`) সাধারণত `final` ঘোষণা করা হয় কেন?"
    options:
      - "কারণ abstract ক্লাসে শুধু final মেথডই থাকতে পারে"
      - "যাতে সাবক্লাস আলাদা আলাদা ধাপ বদলাতে পারে, কিন্তু নির্ধারিত workflow-এর ক্রম বদলাতে বা কোনো ধাপ বাদ দিতে না পারে"
      - "কারণ final মেথড abstract মেথডের চেয়ে দ্রুত চলে"
      - "যাতে অবজেক্ট তৈরি না করেই মেথডটি কল করা যায়"
    explanation: এই প্যাটার্নের মূল কথাই হলো workflow এক জায়গায় থাকবে। final থাকায় কোনো সাবক্লাস কাঠামোটি override করতে পারে না; সে শুধু abstract ধাপগুলো আর ঐচ্ছিক hook-গুলো পূরণ করতে পারে।
exercise:
  prompt: >
    `Employee` একটি abstract ক্লাস, যার একটি abstract মেথড আছে: `double monthlyPay()`। দুটি concrete সাবক্লাস এমনভাবে
    ইমপ্লিমেন্ট করুন যাতে প্রোগ্রামটি `Rafi: 40000.0` (বেতনভুক্ত, বেতন 40000) এবং `Mina: 24000.0` (ঘণ্টাভিত্তিক,
    150 হারে 160 ঘণ্টা) প্রিন্ট করে। starter কোডটি কম্পাইল হয় না, কারণ সাবক্লাসগুলো abstract মেথডটি ইমপ্লিমেন্ট করেনি।
  hint: "প্রতিটি সাবক্লাসে `@Override double monthlyPay() { ... }` লাগবে - বেতনভুক্ত জন salary রিটার্ন করবে, ঘণ্টাভিত্তিক জন রিটার্ন করবে hours * rate।"
---

## কেন এটা গুরুত্বপূর্ণ

polymorphism লেসনে বেস ক্লাস `Payment`-এর একটি `fee()` ছিল যা 0 রিটার্ন করত, আর `Shape`-এর একটি `area()` ছিল
যেটিও 0 রিটার্ন করত। এগুলো ছিল বানানো উত্তর: সাধারণ কোনো "shape"-এর ক্ষেত্রফল বলে কিছু নেই, আর সাধারণ কোনো payment
বাস্তবে হয়ই না। নতুন একজন ডেভেলপার ভুল করে `new Shape()` লিখে ফেলতে পারতেন এবং কোনো সতর্কবার্তা ছাড়াই ভুল ফলাফল
পেতেন। **Abstraction** আপনাকে বলতে দেয়: "প্রতিটি shape-কে তার ক্ষেত্রফল হিসাব করতে পারতেই *হবে*, কিন্তু কীভাবে করতে
হয় তা জানে শুধু concrete shape-গুলো" - আর কম্পাইলার তখন প্রতিটি সাবক্লাসকে সেটি লিখতে বাধ্য করে। বাস্তব কোডবেস ও
framework-গুলোতে abstract বেস ক্লাস সর্বত্র দেখা যায়, প্রায়ই **template method প্যাটার্ন** হিসেবে: পুরো workflow-টা
framework ঠিক করে দেয়, আর নির্দিষ্ট ধাপগুলো আপনি বসিয়ে দেন।

## সহজ ব্যাখ্যা

**Abstraction** মানে কোনো কিছু *কী* করে তা সামনে আনা, আর *কীভাবে* করে তা আড়ালে রাখা। আপনি এটি আগে থেকেই ব্যবহার
করছেন: ভেতরে কী ঘটে তা না জেনেই আপনি `list.sort()` বা `System.out.println()` কল করেন। ক্লাস ডিজাইনের ক্ষেত্রে জাভা
এর জন্য দুটি হাতিয়ার দেয় - abstract ক্লাস (এই লেসন) এবং interface (পরের লেসন)।

**abstract ক্লাস** হলো `abstract` চিহ্নিত একটি ক্লাস:

* এর **অবজেক্ট তৈরি করা যায় না** - `new Shape()` একটি compile error।
* এটি **abstract মেথড** ঘোষণা করতে পারে: বডি ছাড়া শুধু একটি signature, যা `;` দিয়ে শেষ হয়।
* এতে সাধারণ ফিল্ড, constructor এবং পুরোপুরি ইমপ্লিমেন্ট করা মেথডও থাকতে পারে।
* একটি **concrete** (abstract নয় এমন) সাবক্লাসকে **প্রতিটি abstract মেথড ইমপ্লিমেন্ট করতেই হবে**, নইলে কম্পাইলার
  মেনে নেয় না।

```java norun
abstract class Shape {
    private final String name;
    Shape(String name) { this.name = name; }      // constructors are allowed

    abstract double area();                       // no body: subclasses decide

    String describe() {                           // normal method using the abstract one
        return name + " with area " + area();
    }
}

class Circle extends Shape {
    private final double r;
    Circle(double r) { super("Circle"); this.r = r; }
    @Override double area() { return Math.PI * r * r; }
}
```

**Template method প্যাটার্ন।** abstract ক্লাসের একটি concrete (প্রায়ই `final`) মেথড ধাপগুলোর নির্দিষ্ট ক্রম ঠিক করে
দেয়, আর যে অংশগুলো বদলায় সেগুলোর জন্য abstract "hook" মেথড কল করে। সাবক্লাস ক্রম বদলাতে পারে না, পারে শুধু
ধাপগুলো বদলাতে। এতে সবার জন্য প্রযোজ্য নিয়মগুলো (validation, logging, auditing) এক জায়গায় থাকে।

**কখন abstract ক্লাস ব্যবহার করবেন:** যখন পরস্পর সম্পর্কিত ক্লাসগুলো **state ও কোড** (ফিল্ড, constructor, helper
মেথড) ভাগাভাগি করে *এবং* সেই সাথে একটি অভিন্ন contract-ও মেনে চলে। শুধু একটি contract দরকার হলে সাধারণত interface-ই
ভালো।

**Sealed ক্লাস (Java 17+)।** কখনো কখনো আপনি বলতে চান: "একটি `Shape` মানে ঠিক একটি `Circle`, একটি `Square` অথবা
একটি `Triangle` - এর বাইরে কিছু নয়"। `sealed abstract class Shape permits Circle, Square, Triangle {}` লিখলে কোন কোন
ক্লাস এটিকে extend করতে পারবে তা সীমিত হয়ে যায়; অনুমতি পাওয়া প্রতিটি সাবক্লাসকে `final`, `sealed` অথবা `non-sealed`
হতে হয়। কম্পাইলার তখন পুরো তালিকাটি জানে, যা `switch`-এর pattern matching-এর (Java 21) সাথে চমৎকার মানিয়ে যায়।
শুরুর দিকে sealed টাইপ আপনার খুব একটা লাগবে না, তবে আধুনিক কোডে এগুলো চোখে পড়বে।

## বাস্তব জীবনের উপমা

চাকরির আবেদন ফর্ম হলো একটি abstract ক্লাস। প্রতিষ্ঠান কাঠামোটি ঠিক করে দেয় - ব্যক্তিগত তথ্য, শিক্ষাগত যোগ্যতা,
অভিজ্ঞতা, স্বাক্ষর, সবসময় এই ক্রমেই - আর কিছু অংশ আগে থেকেই ছাপা থাকে (concrete মেথড)। কিন্তু "কেন আবেদন করছেন"
ঘরটি ফাঁকা: প্রত্যেক আবেদনকারীকে সেটি পূরণ *করতেই হবে*, আর প্রত্যেকে আলাদা কিছু লেখেন। ফাঁকা, স্বাক্ষরবিহীন ফর্ম
কোনো আবেদন নয়; সেটি জমা দেওয়া যায় না (abstract ক্লাসের অবজেক্ট তৈরি করা যায় না)। শুধু পূরণ করা ফর্ম - অর্থাৎ একটি
concrete সাবক্লাস - গণ্য হয়।

## ছবিতে ব্যাখ্যা

```text
            abstract class DataExporter
            +------------------------------------------+
            | final export()  <- template, fixed order |
            |    1. header()       (abstract)          |
            |    2. for each row: formatRow(row) (abs) |
            |    3. footer()       (concrete, default) |
            +------------------------------------------+
                     ^                     ^
                     |                     |
          CsvExporter                JsonExporter
          header(), formatRow()      header(), formatRow(), footer() override

   new DataExporter()  -> compile error (abstract)
```

## কোড উদাহরণ

```java
abstract class DataExporter {
    private int rowsWritten;

    // Template method: the algorithm's skeleton cannot be changed by subclasses
    final String export(String[][] rows) {
        StringBuilder out = new StringBuilder();
        out.append(header());
        for (String[] row : rows) {
            out.append(formatRow(row));
            rowsWritten++;
        }
        out.append(footer());
        return out.toString();
    }

    abstract String header();
    abstract String formatRow(String[] row);

    String footer() {                       // hook with a default; may be overridden
        return "";
    }

    int getRowsWritten() { return rowsWritten; }
}

class CsvExporter extends DataExporter {
    @Override
    String header() { return "name,city\n"; }

    @Override
    String formatRow(String[] row) { return row[0] + "," + row[1] + "\n"; }
}

class JsonExporter extends DataExporter {
    private boolean first = true;

    @Override
    String header() { return "[\n"; }

    @Override
    String formatRow(String[] row) {
        String sep = first ? "" : ",\n";
        first = false;
        return sep + "  {\"name\": \"" + row[0] + "\", \"city\": \"" + row[1] + "\"}";
    }

    @Override
    String footer() { return "\n]\n"; }
}

public class Main {
    public static void main(String[] args) {
        String[][] people = { {"Rina", "Dhaka"}, {"Arif", "Sylhet"} };

        DataExporter[] exporters = { new CsvExporter(), new JsonExporter() };
        for (DataExporter ex : exporters) {
            System.out.print(ex.export(people));
            System.out.println("(" + ex.getRowsWritten() + " rows)");
        }
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `DataExporter` abstract: সবার জন্য অভিন্ন state (`rowsWritten`) এবং নির্ধারিত workflow `export()` এর নিজের, কিন্তু
   নিজে সে কোনো কিছু ফরম্যাট করতে পারে না।
2. `export()` হলো `final`, তাই কোনো সাবক্লাস ধাপগুলোর ক্রম বদলাতে পারে না বা row গুনতে ভুলে যেতে পারে না। এটি
   `header()`, প্রতিটি row-এর জন্য `formatRow()`, এবং `footer()` কল করে।
3. `header()` ও `formatRow()` abstract - প্রতিটি exporter এগুলো লিখতে *বাধ্য*। `footer()`-এর একটি ডিফল্ট (ফাঁকা) বডি
   আছে, তাই সাবক্লাস শুধু দরকার হলেই এটি override করে।
4. `CsvExporter` আবশ্যিক দুটি ধাপ ইমপ্লিমেন্ট করে। `JsonExporter` সেগুলো ইমপ্লিমেন্ট করে, পাশাপাশি `footer()`-ও
   override করে, আর কমা ঠিক জায়গায় বসাতে নিজের একটি private ফিল্ড ব্যবহার করে।
5. `main`-এ দুটি exporter-ই abstract টাইপ `DataExporter`-এর মাধ্যমে ব্যবহার করা হয়েছে - আবারও polymorphism। আউটপুট
   হলো একটি CSV ব্লক এবং একটি JSON ব্লক, প্রতিটির পরে `(2 rows)`।
6. একটি `XmlExporter` যোগ করা মানে শুধু একটি নতুন সাবক্লাস লেখা; গোনার লজিক আর ধাপের ক্রম বিনা পরিশ্রমেই চলে আসে।

## আরেকটি উদাহরণ

exporter-এর উদাহরণে আমরা একটি template method দেখেছি। এই উদাহরণে abstract ক্লাসের আরেকটি নিত্যদিনের ব্যবহার দেখা
যাবে: ব্যাংক অ্যাকাউন্টের একটি পরিবার, যারা **state ও একটি constructor** ভাগাভাগি করে, কিন্তু একটি নিয়ম (মাসিক ফি)
অ্যাকাউন্টের ধরনভেদে আলাদা। সাথে এটাও দেখা যাবে যে একটি abstract ক্লাস কাজটা শেষ না করেই আরেকটি abstract ক্লাসকে
extend করতে পারে।

```java
abstract class Account {
    private final String owner;
    protected double balance;

    Account(String owner, double balance) {          // runs for every subclass through super(...)
        this.owner = owner;
        this.balance = balance;
    }

    abstract double monthlyFee();                    // each account type decides

    void closeMonth() {                              // shared rule, written once
        double fee = monthlyFee();
        balance -= fee;
        System.out.println(owner + ": fee " + fee + ", balance " + balance);
    }
}

abstract class SavingsAccount extends Account {      // still abstract: monthlyFee() is not implemented here
    SavingsAccount(String owner, double balance) { super(owner, balance); }

    void addInterest() { balance += balance * 0.01; }
}

class StudentSavings extends SavingsAccount {
    StudentSavings(String owner, double balance) { super(owner, balance); }
    @Override double monthlyFee() { return 0; }
}

class PremiumSavings extends SavingsAccount {
    PremiumSavings(String owner, double balance) { super(owner, balance); }
    @Override double monthlyFee() { return balance >= 50000 ? 0 : 200; }
}

public class Main {
    public static void main(String[] args) {
        SavingsAccount[] accounts = { new StudentSavings("Tania", 8000), new PremiumSavings("Karim", 30000) };
        for (SavingsAccount a : accounts) {
            a.addInterest();
            a.closeMonth();
        }
    }
}
```

এখানে নতুন যা আছে:

* **abstract ক্লাসেরও সত্যিকারের constructor থাকে।** আপনি কখনোই `new Account(...)` লিখতে পারবেন না, তবু প্রতিটি
  concrete অ্যাকাউন্টের জন্য `Account`-এর constructor চলে, কারণ প্রতিটি সাবক্লাসের constructor
  `super(owner, balance)` কল করে। এভাবেই অভিন্ন ফিল্ডগুলো এক জায়গা থেকে প্রাথমিক মান পায়।
* **একটি abstract ক্লাস আরেকটি abstract ক্লাসকে extend করতে পারে।** `SavingsAccount` নতুন করে `addInterest()` যোগ
  করে, কিন্তু `monthlyFee()` খোলা রেখে দেয়, তাই তাকে `abstract`-ই থাকতে হয়। শুধু গাছের একদম নিচের ক্লাসগুলো concrete।
* **abstract মেথড উত্তরাধিকারসূত্রে পাওয়া state ব্যবহার করতে পারে।** `PremiumSavings.monthlyFee()` ফি ঠিক করতে
  `protected` ফিল্ড `balance` পড়ে - প্যারেন্টের নিয়মটি জানার দরকার নেই, সে শুধু `monthlyFee()` কল করে।
* `closeMonth()` আগে ফি-টা একটি লোকাল ভেরিয়েবলে রেখে নেয়। `monthlyFee()` দুবার কল করা ঝুঁকিপূর্ণ হতো, কারণ দুই কলের
  মাঝখানে balance বদলে যায়।
* আউটপুট হলো `Tania: fee 0.0, balance 8080.0` এবং `Karim: fee 200.0, balance 30100.0` (আগে 1% সুদ, তারপর ফি)।

## সাধারণ ভুলগুলো

* **abstract ক্লাসের অবজেক্ট তৈরি করতে চাওয়া।** এর বদলে একটি concrete সাবক্লাস তৈরি করুন (অথবা একটি anonymous
  ক্লাস, যা আপনি পরে দেখবেন)।
* **abstract মেথডকে বডি দেওয়া**, অথবা বডিহীন মেথডে `abstract` লিখতে ভুলে যাওয়া - দুটোই compile error।
* **কোনো abstract মেথড ইমপ্লিমেন্ট করতে ভুলে যাওয়া।** error-টি দেখায় `Circle is not abstract and does not override
  abstract method area() in Shape`। মেথডটি ইমপ্লিমেন্ট করুন, অথবা সাবক্লাসটিকে abstract চিহ্নিত করুন।
* **"যদি কখনো লাগে" ভেবে ক্লাসকে abstract করা।** ক্লাসে যদি কোনো abstract মেথড না থাকে এবং সেটি নিজে নিজেই ব্যবহারযোগ্য
  হওয়ার কথা, তাহলে তাকে concrete-ই রাখুন।
* **বিশাল abstract বেস ক্লাস।** পরস্পর সম্পর্কহীন helper মেথডে ঠাসা একটি প্যারেন্ট প্রতিটি সাবক্লাসকে নিজের সাথে
  শক্ত করে বেঁধে ফেলে। abstract ক্লাসকে নির্দিষ্ট কাজে সীমিত রাখুন, আর নিখাদ contract-এর জন্য interface বেছে নিন।
* **constructor থেকে abstract মেথড কল করা।** ওই মুহূর্তে সাবক্লাসের ফিল্ডগুলো তখনো প্রাথমিক মান পায়নি।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **নতুন একটি shape।** সহজ ব্যাখ্যা অংশের `Shape` ও `Circle` ক্লাস দুটি নিন এবং একটি concrete ক্লাস `Square`
   (বাহু 4) যোগ করুন। `new Square(4).describe()` প্রিন্ট করুন। *প্রত্যাশিত:* `Square with area 16.0`।
2. **দুই রকম ছাড়।** একটি abstract ক্লাস `Discount` লিখুন, যার একটি abstract মেথড `double apply(double price)` এবং
   একটি concrete মেথড `String label(double price)` আছে; পরেরটি রিটার্ন করে `price + " -> " + apply(price)`। এরপর
   যোগ করুন `PercentDiscount` (হিসাব করে `price - price * percent / 100`) এবং `FlatDiscount` (হিসাব করে
   `price - amount`)। 400 দামের জন্য 10 শতাংশ ছাড়ের এবং সরাসরি 50 ছাড়ের label প্রিন্ট করুন। *প্রত্যাশিত:*
   `400.0 -> 360.0` এবং `400.0 -> 350.0`।
3. **তৃতীয় একটি exporter।** কোড উদাহরণে একটি `TsvExporter` যোগ করুন, যা দুটি কলামকে কমার বদলে tab (`"\t"`) দিয়ে
   আলাদা করে, এবং এটিকে `exporters` অ্যারেতে রাখুন। `DataExporter`-এ হাত দেবেন না।
   *প্রত্যাশিত:* আরও তিনটি লাইন - `name`/`city`, `Rina`/`Dhaka` এবং `Arif`/`Sylhet`, প্রতিটি জোড়া একটি tab দিয়ে
   আলাদা - তারপর `(2 rows)`।

কম্পাইলার যদি অভিযোগ করে যে কোনো ক্লাস "is not abstract and does not override abstract method", তাহলে বার্তার ভেতরের
মেথডের নামটি পড়ুন - কোন ধাপটি আপনার এখনো লেখা বাকি, সেটিই সে হুবহু বলে দিচ্ছে।

## ছোট অ্যাসাইনমেন্ট

একটি abstract ক্লাস `Game` তৈরি করুন, যার একটি `final void play()` template মেথড আছে; এটি প্রথমে `start()` কল করে,
তারপর 1 থেকে 3 নম্বর turn-এর জন্য `takeTurn(int turn)`, তারপর `end()`। `start`, `takeTurn` ও `end`-কে abstract
করুন। দুটি concrete গেম লিখুন, যেমন `DiceGame` (প্রতি turn-এ একটি অ্যারে থেকে নির্দিষ্ট একটি "rolled" মান প্রিন্ট করে)
এবং `QuizGame` (প্রতি turn-এ একটি প্রশ্ন প্রিন্ট করে)। একটি `Game[]` অ্যারে থেকে দুটোই খেলান। এরপর কোনো একটি সাবক্লাস
থেকে একটি মেথডের ইমপ্লিমেন্টেশন সরিয়ে দেখুন এবং কম্পাইলারের error-টি মন দিয়ে পড়ুন।

## সারসংক্ষেপ

* Abstraction = কী করে তা দেখাও, কীভাবে করে তা লুকাও। জাভায় এর হাতিয়ার হলো abstract ক্লাস ও interface।
* `abstract` ক্লাসের অবজেক্ট তৈরি করা যায় না; এতে abstract মেথড (বডি ছাড়া), ফিল্ড, constructor এবং concrete মেথড
  থাকতে পারে।
* concrete সাবক্লাসকে প্রতিটি abstract মেথড ইমপ্লিমেন্ট করতেই হয়।
* template method প্যাটার্ন একটি `final` মেথডে workflow নির্দিষ্ট করে দেয় এবং ধাপগুলো সাবক্লাসকে পূরণ করতে দেয়।
* `sealed ... permits` (Java 17+) সীমিত করে দেয় কোন কোন ক্লাস একটি টাইপকে extend করতে পারবে।
* এরপর: interface - নিখাদ contract, যার অনেকগুলো একটি ক্লাস একসাথে ইমপ্লিমেন্ট করতে পারে।
