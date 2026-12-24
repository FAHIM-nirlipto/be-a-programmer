---
title: Inheritance - বিদ্যমান ক্লাসের ওপর গড়ে তোলা
objectives:
  - extends দিয়ে subclass তৈরি করা এবং সে কী কী উত্তরাধিকার পায় তা ব্যাখ্যা করা।
  - super দিয়ে parent constructor ও parent মেথড কল করা।
  - "@Override ব্যবহার করে সঠিকভাবে মেথড override করা, এবং final ও protected কী করে তা জানা।"
  - কখন inheritance মানায় ("is-a") আর কখন composition ("has-a") ভালো, তা ঠিক করতে পারা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: অবজেক্টটি একটি Dog, তাই ভেরিয়েবলের type Animal হলেও Dog-এর override করা sound()-ই চলে।
  - question: লাইনগুলো কোন ক্রমে প্রিন্ট হয়?
    explanation: প্রতিটি constructor প্রথমে তার parent-এর constructor কল করে (implicit super()), তাই parent অংশটি আগে তৈরি হয়।
  - question: মেথডের ওপরে @Override লেখার প্রধান সুবিধা কী?
    options:
      - "মেথডটি দ্রুত চলে"
      - "মেথডটি আসলে কোনো parent মেথড override না করলে (যেমন নামে typo) compiler error দেয়"
      - "মেথডটি private হয়ে যায়"
      - "এটি বাধ্যতামূলক, নাহলে overriding কাজ করে না"
    explanation: Annotation ছাড়াও overriding কাজ করে, কিন্তু @Override toStirng() বা ভুল প্যারামিটার type-এর মতো নীরব ভুলকে compile error-এ পরিণত করে।
  - question: কোন সম্পর্কটি inheritance-এর জন্য উপযুক্ত?
    options:
      - "Car extends Engine (গাড়ির একটি ইঞ্জিন আছে)"
      - "SavingsAccount extends BankAccount (savings account হলো একটি bank account)"
      - "Order extends Customer (অর্ডার একজন গ্রাহকের)"
      - "Stack extends Logger (stack মাঝে মাঝে log করে)"
    explanation: সত্যিকারের is-a সম্পর্কে inheritance ব্যবহার করুন। has-a সম্পর্কে (গাড়ির ইঞ্জিন আছে) composition ব্যবহার করা উচিত - একটি ফিল্ড।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিটি super.info() সরাসরি parent-এর সংস্করণ কল করে, তাই টেক্সটটি Taxi থেকে Vehicle পর্যন্ত স্তরে স্তরে গড়ে ওঠে।
  - question: একটি parent ক্লাস কোনো মেথডকে `final` চিহ্নিত করেছে। Subclass সেটি নিয়ে কী করতে পারে?
    options:
      - "কল করতে ও উত্তরাধিকার পেতে পারে, কিন্তু override করতে পারে না"
      - "শুধু @Override দিয়ে override করতে পারে"
      - "কল বা override কিছুই করতে পারে না"
      - "Subclass-ও final হলে override করতে পারে"
    explanation: final শুধু overriding আটকায়। মেথডটি তখনও উত্তরাধিকারে পাওয়া যায় এবং অন্য যেকোনো মেথডের মতো কল করা যায়।
exercise:
  prompt: >
    `Manager` `Employee`-কে extend করে এবং তার base salary-র সাথে একটি bonus পাওয়ার কথা। `Manager`-এ `monthlyPay()` এমনভাবে
    override করুন যাতে এটি `super.monthlyPay() + bonus` ফেরত দেয়। প্রোগ্রামটি `Employee: 50000.0` এবং `Manager: 65000.0`
    প্রিন্ট করবে। এখন manager অন্য সবার মতোই বেতন পাচ্ছেন।
  hint: Manager-এর ভেতরে হুবহু একই signature-এর একটি মেথড double monthlyPay() লিখুন, @Override সহ। super.monthlyPay() দিয়ে parent-এর ফলাফল পুনর্ব্যবহার করুন।
---

## কেন এটা গুরুত্বপূর্ণ

একটি স্কুল সিস্টেমে ছাত্র, শিক্ষক আর অফিস স্টাফ আছেন। সবার নাম, ID, ফোন নম্বর আর ঠিকানা আছে; আবার প্রত্যেকের বিশেষ কিছুও আছে
(ক্লাস রোল, বিষয়, বিভাগ)। সাধারণ ফিল্ড আর মেথডগুলো তিনটি ক্লাসে কপি করলে প্রতিটি fix তিনবার করতে হয়। **Inheritance** দিয়ে সাধারণ
অংশটি একটি parent ক্লাসে রেখে বিশেষায়িত ক্লাসগুলোকে সেটি *extend* করতে দেওয়া যায়। Java জগতে সবখানেই আপনি inheritance দেখবেন:
প্রতিটি ক্লাস `Object`-কে extend করে, exception-গুলো একটি বড় inheritance tree গঠন করে, আর framework তাদের base ক্লাস extend
করতে দেয়। কখন এটি ব্যবহার *করবেন না* তা জানাও সমান জরুরি - এটি senior developer-দের একটি ক্লাসিক দক্ষতা।

## সহজ ব্যাখ্যা

```java norun
class Person {                         // parent / superclass / base class
    protected String name;
    Person(String name) { this.name = name; }
    String describe() { return "Person " + name; }
}

class Student extends Person {         // child / subclass / derived class
    private int roll;
    Student(String name, int roll) {
        super(name);                   // run Person's constructor first
        this.roll = roll;
    }
    @Override
    String describe() {                // replace the parent's behaviour
        return "Student " + name + " (roll " + roll + ")";
    }
}
```

* **`extends`** `Student`-কে একটি `Person` বানায়। সে সব non-private ফিল্ড ও মেথড উত্তরাধিকার সূত্রে পায়।
* **`super(...)`** parent constructor কল করে; এটি প্রথম লাইন হতে হবে। না লিখলে Java নিজেই `super()` বসিয়ে দেয় - parent-এর কোনো
  no-arg constructor না থাকলে তা compile হয় না।
* **Overriding**: *একই নাম ও প্যারামিটার লিস্টের* একটি subclass মেথড, subclass-এর অবজেক্টের জন্য parent-এর সংস্করণকে প্রতিস্থাপন
  করে। এর ওপরে **`@Override`** দিন যাতে compiler যাচাই করে আপনি সত্যিই কিছু override করছেন।
* **`super.method()`** override-এর ভেতর থেকে parent-এর সংস্করণ কল করে - আচরণ পুরো বদলে না ফেলে *বাড়িয়ে* নিতে কাজে লাগে।
* **`protected`** member subclass (এবং একই package) থেকে দেখা যায়; `private` member child অবজেক্টে থাকে ঠিকই, কিন্তু child-এর
  কোড সরাসরি ছুঁতে পারে না - parent-এর মেথড ব্যবহার করতে হয়।
* Java-তে ক্লাসের **single inheritance**: প্রতিটি ক্লাসের ঠিক একটি সরাসরি parent থাকে। (পরে interface দিয়ে অনেক type-এর সাথে
  contract ভাগ করতে পারবেন।)
* প্রতিটি ক্লাস শেষ পর্যন্ত **`java.lang.Object`**-কে extend করে, তাই প্রতিটি অবজেক্টের `toString()`, `equals()` আর
  `hashCode()` আছে।
* **`final`** চেইন থামিয়ে দেয়: `final class` extend করা যায় না (`String` final), `final` মেথড override করা যায় না।

**Is-a বনাম has-a।** প্রতিটি পরিস্থিতিতে "Child **হলো একটি** Parent" সত্য হলে তবেই inheritance ঠিক: `SavingsAccount` একটি
`BankAccount`। কোনো কিছুর যদি অন্য কিছু কেবল *থাকে* বা সে *ব্যবহার করে* - `Car`-এর একটি `Engine` আছে - তাহলে **composition**
ব্যবহার করুন: ক্লাসে ওই type-এর একটি ফিল্ড দিন। "inheritance-এর চেয়ে composition-কে প্রাধান্য দিন" একটি বিখ্যাত design
guideline, কারণ গভীর inheritance tree ভঙ্গুর হয়ে পড়ে।

## বাস্তব জীবনের উপমা

গাড়ির মডেলের কথা ভাবুন। একটি গাড়ি কোম্পানি একটি base platform design করে - chassis, steering, brake, dashboard। সেডান,
হ্যাচব্যাক আর SUV প্রত্যেকে সেই platform-এর *ওপর* তৈরি: তারা এর সবটা পায় এবং কয়েকটি জিনিস যোগ বা পরিবর্তন করে (বড় boot,
শক্তিশালী suspension)। Engineer-রা platform-এর brake উন্নত করলে প্রতিটি মডেল ভালো brake পায়। কিন্তু চাকা আছে বলেই আপনি কখনো
গাড়ির platform-এ *trailer* বানাবেন না - সেটি ভুল "is-a", আর inheritance এখানেই খারাপ পথে যায়।

## ছবিতে ব্যাখ্যা

```text
                 Object            toString(), equals(), hashCode()
                   ^
                   | extends
                 Person            name, describe()
                ^      ^
       extends  |      |  extends
          Student      Teacher     roll / subject
          describe()   describe()  <- @Override

 new Student("Ana", 7):
 +-----------------------------+
 | Object part                 |   built 1st
 | Person part:  name = "Ana"  |   built 2nd  (super(name))
 | Student part: roll = 7      |   built 3rd
 +-----------------------------+
```

## কোড উদাহরণ

```java
class Account {
    private final String owner;
    protected double balance;

    Account(String owner, double balance) {
        this.owner = owner;
        this.balance = balance;
    }

    String getOwner() { return owner; }

    boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance) {
            return false;
        }
        balance -= amount;
        return true;
    }

    String summary() {
        return getOwner() + ": " + balance;
    }
}

class SavingsAccount extends Account {
    private final double interestRate;

    SavingsAccount(String owner, double balance, double interestRate) {
        super(owner, balance);
        this.interestRate = interestRate;
    }

    void addMonthlyInterest() {
        balance += balance * interestRate / 12;
    }

    @Override
    String summary() {
        return super.summary() + " (savings, " + (interestRate * 100) + "% p.a.)";
    }
}

class CheckingAccount extends Account {
    private final double overdraftLimit;

    CheckingAccount(String owner, double balance, double overdraftLimit) {
        super(owner, balance);
        this.overdraftLimit = overdraftLimit;
    }

    @Override
    boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance + overdraftLimit) {
            return false;
        }
        balance -= amount;
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        SavingsAccount s = new SavingsAccount("Rina", 12000, 0.06);
        CheckingAccount c = new CheckingAccount("Karim", 1000, 500);

        s.addMonthlyInterest();
        System.out.println(s.summary());
        System.out.println("Savings withdraw 20000: " + s.withdraw(20000));

        System.out.println("Checking withdraw 1400: " + c.withdraw(1400));
        System.out.println(c.summary());
        System.out.println("Is c an Account? " + (c instanceof Account));
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `SavingsAccount` আর `CheckingAccount` দুটোই `Account`-কে extend করে, তাই `owner`, `balance`, `getOwner()`, `withdraw()`
   আর `summary()` আবার না লিখেই পেয়ে যায়।
2. প্রতিটি subclass constructor প্রথমে `super(owner, balance)` কল করে, যাতে `Account` অংশটি সেই ক্লাসই initialise করে যার
   ফিল্ডগুলো।
3. `addMonthlyInterest()` নতুন আচরণ যা কেবল savings account-এর আছে। `balance` `protected` বলে এটি সরাসরি ব্যবহার করতে পারে।
   `owner` `private`, তাই subclass `getOwner()` ব্যবহার করে।
4. `SavingsAccount.summary()` `super.summary()` দিয়ে parent-এর টেক্সট *বাড়িয়ে* নেয়: `Rina: 12060.0 (savings, 6.0% p.a.)`।
5. `CheckingAccount` overdraft অনুমোদনের জন্য `withdraw` *প্রতিস্থাপন* করে: সীমা 1000 + 500 বলে 1400 অনুমোদিত হয়, balance
   দাঁড়ায় `-400.0`। Savings account parent-এর কড়া নিয়মই রাখে এবং 20000 প্রত্যাখ্যান করে।
6. `c instanceof Account` হলো `true`: checking account **হলো একটি** account।

## আরেকটি উদাহরণ

একটি লাইব্রেরি দেরির জরিমানা নেয়। প্রতিটি item-এর রসিদের format একই হতে হবে, কিন্তু প্রতি ধরনের item-এর দৈনিক ফি আলাদা। Parent
একটি `final` মেথড দিয়ে format বেঁধে দেয় এবং subclass-কে শুধু ফি বদলাতে দেয়।

```java
class LibraryItem {
    private final String title;

    LibraryItem(String title) { this.title = title; }

    int feePerDay() { return 5; }

    final String receipt(int lateDays) {              // subclasses cannot change this
        return toString() + " late fee: " + (lateDays * feePerDay()) + " tk";
    }

    @Override
    public String toString() { return title; }        // replaces Object's version
}

class Dvd extends LibraryItem {
    Dvd(String title) { super(title); }

    @Override
    int feePerDay() { return 20; }
}

class NewReleaseDvd extends Dvd {                     // a third level
    NewReleaseDvd(String title) { super(title); }

    @Override
    int feePerDay() { return super.feePerDay() * 2; }

    @Override
    public String toString() { return super.toString() + " [new]"; }
}

public class Main {
    public static void main(String[] args) {
        LibraryItem[] items = { new LibraryItem("Java Book"), new Dvd("Matrix"), new NewReleaseDvd("Dune") };
        for (LibraryItem item : items) {
            System.out.println(item.receipt(3));
        }
    }
}
```

এখানে নতুন যা আছে:

* `toString()` আসে `Object` থেকে। Override করলে অবজেক্টটিকে স্ট্রিংয়ের সাথে জোড়ার সময় যা দেখা যায় তা বদলে যায়।
* `receipt` `final`, তাই কোনো subclass রসিদের format বদলাতে পারে না, তবু এটি তাদের `feePerDay()`-ই ব্যবহার করে।
* `NewReleaseDvd` `Dvd`-এর ওপর গড়া: `super.feePerDay()` 20 ফেরত দেয়, তাই তার নিজের ফি 40।
* প্রোগ্রামটি `Java Book late fee: 15 tk`, `Matrix late fee: 60 tk` আর `Dune [new] late fee: 120 tk` প্রিন্ট করে।

## সাধারণ ভুলগুলো

* **Override করতে গিয়ে overload করে ফেলা।** Child-এ `boolean withdraw(int amount)` লিখলে `withdraw(double)` override হয় *না*;
  দ্বিতীয় একটি মেথড যোগ হয়। `@Override` compile-এর সময়ই এটি ধরে।
* **`super(...)` ভুলে যাওয়া**, যখন parent-এর কোনো no-arg constructor নেই →
  `constructor Account in class Account cannot be applied to given types`।
* **Visibility কমানো।** `public` মেথডকে `protected` বা `private` হিসেবে override করা যায় না।
* **শুধু কোড পুনর্ব্যবহারের জন্য inherit করা।** `Stack extends ArrayList` (`java.util.Stack extends Vector` JDK-র একটি বাস্তব
  ভুল) এমন মেথড প্রকাশ করে যা stack-এর নিয়ম ভাঙে। সত্যিকারের "is-a" না হলে composition ব্যবহার করুন।
* **গভীর hierarchy।** পাঁচ স্তরের inheritance বোঝা আর বদলানো কঠিন। Tree অগভীর রাখুন।
* **Constructor থেকে overridable মেথড কল করা।** Child-এর ফিল্ড initialise হওয়ার আগেই child-এর override চলে যেতে পারে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **প্রথম subclass।** `"eating"` ফেরত দেওয়া `eat()` মেথডসহ `Animal`, আর নিজস্ব কোনো মেথড ছাড়া `Dog extends Animal` লিখুন।
   `new Dog().eat()` প্রিন্ট করুন। *প্রত্যাশিত:* `eating`।
2. **Parent constructor।** `Shape(String color)` এবং `super` কল করা `Circle(String color, int radius)` লিখুন।
   `Circle("red", 5)` থেকে দুটো মানই প্রিন্ট করুন। *প্রত্যাশিত:* `red 5`।
3. **বদলান না, বাড়ান।** `"Hello"` ফেরত দেওয়া `greet()` সহ `Greeter` লিখুন, এবং `PoliteGreeter` যা override করে parent-এর
   টেক্সটের সাথে `", sir"` যোগ করে ফেরত দেয়। *প্রত্যাশিত:* `Hello, sir`।

প্রতিটি override-এ `@Override` দিন এবং বানান যাচাই করার ভার compiler-কে দিন।

## ছোট অ্যাসাইনমেন্ট

একটি ছোট চিড়িয়াখানা model করুন: `name`, `age`, একটি সাধারণ টেক্সট ফেরত দেওয়া `String speak()` মেথড, আর `speak()` ব্যবহার করা
`String describe()` সহ `class Animal`। `speak()` override করে `Dog`, `Cat` আর `Cow` subclass বানান, এবং `Dog`-কে বাড়তি একটি
`fetch()` মেথড দিন। প্রতিটির একটি করে `Animal[]` অ্যারেতে রাখুন, লুপ চালিয়ে প্রত্যেকের `describe()` প্রিন্ট করুন। তারপর `Animal`
ভেরিয়েবল দিয়ে `fetch()` কল করার চেষ্টা করে compiler error পড়ুন - কেন এমন হয় তা পরের লেসন (polymorphism) ঠিকঠাক ব্যাখ্যা করবে।

## সারসংক্ষেপ

* `class Child extends Parent` parent-এর non-private member উত্তরাধিকার পায়; প্রতিটি ক্লাস `Object`-কে extend করে।
* Constructor চলে parent আগে; parent-এর argument দরকার হলে প্রথম statement হিসেবে `super(...)` কল করুন।
* একই signature দিয়ে override করুন এবং `@Override` দিন; parent-এর আচরণ বাড়াতে `super.method()` ব্যবহার করুন।
* `protected` subclass-এর সাথে ভাগ করে, `final` extend/override আটকায়, Java-তে ক্লাসের single inheritance।
* সত্যিকারের "is-a" সম্পর্কে inheritance ব্যবহার করুন; "has-a"-র জন্য composition বেছে নিন।
* এরপর: polymorphism - একটি parent type দিয়ে বিভিন্ন subclass সামলানো।
