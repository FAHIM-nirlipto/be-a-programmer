---
title: Encapsulation - অবজেক্টের state রক্ষা করা
objectives:
  - Encapsulation এবং চারটি access modifier (private, default, protected, public) ব্যাখ্যা করতে পারা।
  - ফিল্ড private দিয়ে লুকানো এবং কাঁচা setter-এর বদলে নিরাপদ operation প্রকাশ করা।
  - Getter এবং যাচাইসহ setter লেখা, এবং ক্লাসের invariant সবসময় সত্য রাখা।
  - কখন একটি অবজেক্ট immutable হওয়া উচিত তা চিনতে পারা।
quiz:
  - question: কোন access modifier একটি ফিল্ডকে শুধু তার নিজের ক্লাসের ভেতরেই দৃশ্যমান করে?
    options: ["public", "protected", "private", "কোনো modifier নেই (package-private)"]
    explanation: private member শুধু যে ক্লাসে ঘোষণা করা হয়েছে তার ভেতর থেকেই ব্যবহার করা যায়।
  - question: ক্লাসের "invariant" কী?
    options:
      - "এমন ভেরিয়েবল যার নাম কখনো বদলায় না"
      - "অবজেক্টের state সম্পর্কে একটি নিয়ম যা সবসময় সত্য থাকতে হবে, যেমন balance কখনো ঋণাত্মক হবে না"
      - "এমন মেথড যার কোনো প্যারামিটার নেই"
      - "static final দিয়ে ঘোষণা করা একটি constant"
    explanation: Encapsulation আছেই invariant রক্ষার জন্য। প্রতিটি public মেথডকে অবজেক্টটি এমন অবস্থায় রেখে যেতে হবে যেখানে নিয়মগুলো তখনও বহাল থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: শুধু 25 setter-এর যাচাই পার হয়। 45 আর 10 উপেক্ষিত হয়, তাই target 25-ই থাকে।
  - question: "`account.setBalance(account.getBalance() + 500)`-এর চেয়ে `account.deposit(500)` সাধারণত ভালো design কেন?"
    options:
      - "টাইপ করতে ছোট, এর বেশি কিছু না"
      - "প্রতিটি caller নিজে নিয়মটি আবার না লিখে ক্লাসই নিয়মের নিয়ন্ত্রণ রাখে (amount ধনাত্মক হতে হবে, transaction log করা যায়)"
      - "Java-তে setter ব্যবহার করা নিষেধ"
      - "getBalance() ধীর"
    explanation: কাঁচা ডেটা access নয়, অর্থবহ operation প্রকাশ করুন। তাহলে নিয়মগুলো ঠিক এক জায়গায় থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: private ফিল্ডের নামটিকে রক্ষা করে, আর final এটিকে অন্য অ্যারের দিকে তাক করা থেকে আটকায়, কিন্তু getter অ্যারেটিই হাতে দিয়ে দেয়, তাই বাইরের কোড এর ভেতরের মান বদলাতে পারে। এটা ঠেকাতে marks.clone() ফেরত দিন।
  - question: একটি `Meeting` ক্লাসে `start` ও `end` ঘণ্টা আছে, এবং `end` সবসময় `start`-এর পরে হতে হবে। কোন design এই নিয়মটি সবচেয়ে ভালোভাবে রক্ষা করে?
    options:
      - "Public ফিল্ড, সাথে নিয়মটি বর্ণনা করা একটি comment"
      - "কোনো যাচাই ছাড়া আলাদা setStart ও setEnd মেথড"
      - "Private ফিল্ড, দুটোই যাচাই করে এমন constructor, এবং দুটো একসাথে যাচাই করে এমন reschedule(start, end) মেথড"
      - "শুধু getter সহ private ফিল্ড, constructor-এ কোনো যাচাই নেই"
    explanation: নিয়মটিতে দুটো মান জড়িত, তাই একটি মেথড দিয়েই দুটো একসাথে বদলানো ও যাচাই করা উচিত। Constructor-কেও যাচাই করতে হবে, নাহলে অবৈধ meeting তখনও তৈরি করা যাবে।
exercise:
  prompt: >
    `Temperature` ক্লাস কখনো absolute zero (-273.15)-এর নিচের মান রাখতে পারবে না। ফিল্ডটি private করুন এবং
    `setCelsius` যেন অবৈধ মান উপেক্ষা করে সেই ব্যবস্থা করুন। তাহলে প্রোগ্রাম `20.0` প্রিন্ট করবে। এখন অবৈধ মানটি জমা হয়ে
    যাচ্ছে।
  hint: ফিল্ডের আগে private যোগ করুন, আর setCelsius-এ কেবল value >= -273.15 হলে assign করুন।
---

## কেন এটা গুরুত্বপূর্ণ

Constructor একটি অবজেক্টকে জন্মের সময় বৈধ করে। কিন্তু ফিল্ডগুলো public হলে যেকোনো জায়গার যেকোনো একটি লাইন পরের মুহূর্তেই
সেটি নষ্ট করে দিতে পারে: `account.balance = -1_000_000;`। 200টি ক্লাস আর পাঁচজন developer-এর একটি প্রজেক্টে তখন আর জানার
উপায় থাকে না কে কী বদলাচ্ছে। **Encapsulation** মানে অবজেক্ট তার ডেটা private রাখে এবং শুধু এমন মেথডের মাধ্যমে পরিবর্তন করতে
দেয় যেগুলো নিয়ম মানতে বাধ্য করে। এটি "OOP-এর চার স্তম্ভ"-এর প্রথমটি (বাকি তিনটি inheritance, polymorphism আর abstraction),
ইন্টারভিউয়ের নিশ্চিত একটি বিষয়, এবং Spring entity, DTO আর domain ক্লাসগুলো দেখতে যেমন, তার কারণ।

## সহজ ব্যাখ্যা

Encapsulation = **ডেটা লুকিয়ে রাখুন, নিরাপদ operation প্রকাশ করুন**।

1. ফিল্ডগুলো `private` করুন - শুধু ক্লাসের ভেতরের কোডই সেগুলো ছুঁতে পারবে।
2. অবজেক্ট যা *করতে* পারে তার প্রতিনিধি হিসেবে public মেথড দিন (`deposit`, `withdraw`, `rename`), প্রতিটি নিয়ম যাচাই করবে।
3. বাইরের কোডের কোনো মান পড়া দরকার হলে একটি **getter** যোগ করুন (`getBalance()`)। মানটি সরাসরি বদলানো সত্যিই অর্থবহ হলেই কেবল
   **setter** দিন - এবং তার ভেতরে যাচাই করুন।

Java-তে চার স্তরের access আছে:

| Modifier | একই ক্লাস | একই package | Subclass | সবখানে |
|---|---|---|---|---|
| `private` | হ্যাঁ | না | না | না |
| *(কিছু না)* package-private | হ্যাঁ | হ্যাঁ | না | না |
| `protected` | হ্যাঁ | হ্যাঁ | হ্যাঁ | না |
| `public` | হ্যাঁ | হ্যাঁ | হ্যাঁ | হ্যাঁ |

সহজ নিয়ম: ফিল্ডের ক্ষেত্রে `private` দিয়ে শুরু করুন, আর মেথডকে ততটুকুই দৃশ্যমান করুন যতটুকু দরকার।

**Invariant** হলো এমন নিয়ম যা একটি অবজেক্টের জন্য সবসময় সত্য থাকতে হবে - "balance কখনো ঋণাত্মক হবে না", "email-এ `@`
থাকবে", "শেষের তারিখ শুরুর তারিখের আগে নয়"। Constructor invariant-গুলো প্রতিষ্ঠা করে; প্রতিটি public মেথডকে সেগুলো অক্ষুণ্ণ
রাখতে হয়। ফিল্ডগুলো private হলে নিয়মটি সবখানে বহাল আছে কি না জানতে আপনাকে শুধু *এই একটি ক্লাস* দেখলেই চলে।

**Getter/setter-এর নামকরণ**: `getX()` / `setX(value)`, আর boolean-এর জন্য `isX()` (`isActive()`)। Jackson ও Hibernate-এর মতো
framework এই convention-এর ওপর নির্ভর করে।

**Immutability** হলো encapsulation-এর চূড়ান্ত রূপ: `private final` ফিল্ড, কোনো setter নেই, সব মান constructor-এ দেওয়া।
Immutable অবজেক্ট (যেমন `String`, `LocalDate` বা record) তৈরির পর আর কখনো ভাঙা যায় না এবং নিশ্চিন্তে ভাগাভাগি করা যায়। এমন
অবজেক্ট "বদলানো" মানে একটি নতুন অবজেক্ট তৈরি করা।

## বাস্তব জীবনের উপমা

ATM হলো encapsulation-এর নিখুঁত উদাহরণ। নগদ টাকা আর আপনার balance ভেতরে তালাবদ্ধ (private ফিল্ড)। আপনি মেশিন খুলে নোট তুলে
নিতে পারেন না; শুধু যে বোতামগুলো সে দেয় সেগুলোই ব্যবহার করতে পারেন (public মেথড): *balance দেখা*, *টাকা তোলা*, *জমা দেওয়া*।
কিছু বদলানোর আগে প্রতিটি বোতাম নিয়ম যাচাই করে - সঠিক PIN, যথেষ্ট টাকা, দৈনিক সীমার ভেতরে। ব্যাংক বোতাম না বদলে ভেতরের পুরো
যন্ত্রপাতি পাল্টে ফেলতে পারে, গ্রাহক কিছুই টের পাবে না। এই শেষ কথাটিই লুকানো সুপারপাওয়ার: caller নির্ভর করে মেথডের ওপর,
ভেতরের ফিল্ডের ওপর নয়।

## ছবিতে ব্যাখ্যা

```text
             বাইরের কোড
                  |
     deposit(500) | withdraw(200) | getBalance()        public "বোতাম"
  +---------------v---------------v--------------v--+
  | BankAccount                                     |
  |   যাচাই: amount > 0? টাকা যথেষ্ট? frozen নয় তো? |
  |  +-------------------------------------------+  |
  |  | private String owner                      |  |   ভেতরে তালাবদ্ধ
  |  | private double balance   (কখনো < 0 নয়)    |  |
  |  +-------------------------------------------+  |
  +-------------------------------------------------+
   account.balance = -5;   --> compile error: balance has private access
```

## কোড উদাহরণ

```java
class BankAccount {
    private final String accountNumber;
    private String owner;
    private double balance;
    private int transactionCount;

    BankAccount(String accountNumber, String owner) {
        this.accountNumber = accountNumber;
        setOwner(owner);              // reuse the validation
    }

    public String getAccountNumber() { return accountNumber; }
    public String getOwner() { return owner; }
    public double getBalance() { return balance; }
    public int getTransactionCount() { return transactionCount; }

    public void setOwner(String owner) {
        if (owner == null || owner.isBlank()) {
            throw new IllegalArgumentException("owner must not be blank");
        }
        this.owner = owner.strip();
    }

    public void deposit(double amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("deposit must be positive");
        }
        balance += amount;
        transactionCount++;
    }

    public boolean withdraw(double amount) {
        if (amount <= 0 || amount > balance) {
            return false;             // refuse - the invariant balance >= 0 is protected
        }
        balance -= amount;
        transactionCount++;
        return true;
    }
}

public class Main {
    public static void main(String[] args) {
        BankAccount acc = new BankAccount("AC-1001", "  Rina Akter ");
        acc.deposit(3000);
        System.out.println("Withdraw 1000: " + acc.withdraw(1000));
        System.out.println("Withdraw 5000: " + acc.withdraw(5000));
        System.out.println(acc.getOwner() + " (" + acc.getAccountNumber() + ") balance "
                + acc.getBalance() + " after " + acc.getTransactionCount() + " transactions");

        try {
            acc.deposit(-50);
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        }
        // acc.balance = 1_000_000;   // does not compile: balance has private access
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. চারটি ফিল্ডই `private`। `accountNumber` আবার `final`-ও - তৈরির পর আর বদলানো যায় না, তাই এর getter আছে কিন্তু setter নেই।
2. Constructor `setOwner` কল করে, তাই "owner ফাঁকা হতে পারবে না" নিয়মটি ঠিক এক জায়গায় থাকে। এটি স্পেসও ছেঁটে ফেলে: owner হয়
   `Rina Akter`।
3. **কোনো `setBalance` নেই**। Balance বদলানোর একমাত্র পথ `deposit` আর `withdraw`, যারা amount যাচাই করে এবং transaction গোনে।
   কাঁচা setter থাকলে caller দুটোই এড়িয়ে যেতে পারত।
4. `withdraw(1000)` সফল হয় (balance 2000); `withdraw(5000)` `false` ফেরত দেয় এবং কিছুই বদলায় না।
5. Getter দিয়ে `main` প্রদর্শনের জন্য state পড়ে: `balance 2000.0 after 2 transactions`।
6. `deposit(-50)` `IllegalArgumentException` throw করে; balance অক্ষত থাকে। Comment করা লাইনটি দেখায় compiler কী আটকায়: বাইরে
   থেকে সরাসরি ফিল্ড access।

## আরেকটি উদাহরণ

একটি দোকান gift card-এর মান অবজেক্টে রাখে। টাকা-সংক্রান্ত বাগ খুব ব্যয়বহুল, তাই এই ক্লাসটি **immutable**: তৈরির পর কার্ডের মান
কিছুই বদলাতে পারে না, আর "খরচ করা" একটি নতুন অবজেক্ট ফেরত দেয়।

```java
final class Money {
    private final long poisha;                        // store money as whole poisha, not double

    Money(long poisha) {
        if (poisha < 0) {
            throw new IllegalArgumentException("money cannot be negative");
        }
        this.poisha = poisha;
    }

    Money minus(Money other) {
        return new Money(poisha - other.poisha);      // the constructor re-checks the rule
    }

    String text() {
        return String.format("%d.%02d taka", poisha / 100, poisha % 100);
    }
}

public class Main {
    public static void main(String[] args) {
        Money card = new Money(50000);
        Money afterLunch = card.minus(new Money(12550));
        System.out.println("Original: " + card.text());
        System.out.println("Left: " + afterLunch.text());
        try {
            afterLunch.minus(new Money(100000));
        } catch (IllegalArgumentException e) {
            System.out.println("Refused: " + e.getMessage());
        }
    }
}
```

এখানে নতুন যা আছে:

* কোনো setter নেই, `poisha` বদলায় এমন কোনো মেথডও নেই। `minus` একটি **নতুন** `Money` বানিয়ে ফেরত দেয়।
* প্রতিটি নতুন মান constructor দিয়ে যায় বলে "কখনো ঋণাত্মক নয়" নিয়মটি একবারই লিখতে হয়েছে।
* ভেতরে কীভাবে রাখা হচ্ছে (`long` হিসেবে পয়সা) তা লুকানো। Caller শুধু `text()` দেখে, তাই পরে এটি বদলানো যাবে।
* প্রোগ্রামটি `Original: 500.00 taka`, `Left: 374.50 taka` এবং `Refused: money cannot be negative` প্রিন্ট করে।

## সাধারণ ভুলগুলো

* **Private ফিল্ড, অথচ সবকিছুর জন্য public setter।** এটা বাড়তি টাইপিং সহ public ফিল্ডই। প্রতি ফিল্ডে setter generate না করে
  জিজ্ঞেস করুন "এই অবজেক্ট কী কী operation সমর্থন করে?"
* **যাচাই ছাড়া setter।** `setAge(-5)` গ্রহণ করা হলে ফিল্ডটি public থাকলেও কিছু যেত-আসত না।
* **ভেতরের mutable অবজেক্ট ফেরত দেওয়া।** যে getter ভেতরের `int[]` বা `List` ফেরত দেয়, সে caller-কে আপনার অগোচরে সেটি বদলাতে
  দেয়। একটি কপি বা unmodifiable view ফেরত দিন (`List.copyOf(items)`)।
* **Constructor-এ নিজের যাচাই এড়িয়ে যাওয়া।** Constructor-এ সরাসরি ফিল্ডে assign করে কেবল setter-এ যাচাই করলে অবৈধ অবজেক্ট তখনও
  বানানো যায়। দুই জায়গাতেই যাচাই করুন, অথবা setter কল করুন।
* **"টেস্টিংয়ের জন্য" সবকিছু public করা।** বরং public আচরণের মাধ্যমে টেস্ট করুন।
* **যেখানে immutable চলে সেখানে mutable অবজেক্ট।** টাকার পরিমাণ বা তারিখের range-এর মতো মান immutable ক্লাস বা record হিসেবে বেশি
  নিরাপদ।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **Private counter।** `private int count`, একটি `increment()` মেথড আর একটি getter সহ `Counter` লিখুন। `increment()` তিনবার কল
   করে count প্রিন্ট করুন। *প্রত্যাশিত:* `3`।
2. **যাচাইসহ setter।** এমন একটি `Player` লিখুন যার private `health` শুরু হয় 100 থেকে এবং `setHealth` শুধু 0 থেকে 100 গ্রহণ করে।
   `setHealth(150)`, তারপর `setHealth(40)` কল করে health প্রিন্ট করুন। *প্রত্যাশিত:* `40`।
3. **নিরাপদ কপি।** `private int[] scores = {1, 2, 3}` আর কপি ফেরত দেওয়া getter সহ একটি ক্লাস লিখুন। ফেরত পাওয়া অ্যারের
   element 0 বদলান, তারপর নতুন করে ফেরত নেওয়া অ্যারের element 0 প্রিন্ট করুন। *প্রত্যাশিত:* `1`।

প্রতিটি অনুশীলনে `main` থেকে সরাসরি ফিল্ডটি access করার চেষ্টা করুন এবং compiler কী বলে পড়ে দেখুন।

## ছোট অ্যাসাইনমেন্ট

`private` ফিল্ড `id` (final), `name` এবং 3 আকারের একটি `int[] marks` সহ একটি encapsulated `Student` ক্লাস লিখুন।
`setMark(int subject, int mark)` দিন যা শুধু subject 0-2 আর mark 0-100 গ্রহণ করে (নাহলে `IllegalArgumentException` throw করুন),
`getAverage()`, এবং `getMarks()` যা অ্যারের একটি **কপি** ফেরত দেয়। `main`-এ প্রমাণ করুন কপিটি কাজ করছে: ফেরত পাওয়া অ্যারেটি
বদলান এবং দেখান যে student-এর average বদলায়নি।

## সারসংক্ষেপ

* Encapsulation: ফিল্ড `private` রাখুন, নিয়ম মানতে বাধ্য করে এমন operation প্রকাশ করুন।
* Access স্তর: `private` < package-private < `protected` < `public` - কাজ চলে এমন সবচেয়ে ছোটটি বেছে নিন।
* Invariant হলো সবসময় বহাল থাকা নিয়ম; constructor সেগুলো প্রতিষ্ঠা করে, public মেথড সেগুলো রক্ষা করে।
* কাঁচা setter (`setBalance`)-এর চেয়ে অর্থবহ operation (`deposit`) বেছে নিন; প্রতিটি পরিবর্তন যাচাই করুন।
* Immutable অবজেক্ট (`private final` ফিল্ড, কোনো setter নেই) তৈরির পর আর ভাঙা যায় না।
* এরপর: inheritance - বিদ্যমান ক্লাসের ওপর নতুন ক্লাস গড়া।
