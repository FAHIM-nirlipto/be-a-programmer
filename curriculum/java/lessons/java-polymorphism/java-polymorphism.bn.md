---
title: Polymorphism - এক interface, বহু আচরণ
objectives:
  - Runtime polymorphism (dynamic dispatch) এবং compile-time polymorphism (overloading) ব্যাখ্যা করতে পারা।
  - Parent type-এর ভেরিয়েবল, অ্যারে বা প্যারামিটার দিয়ে অনেক subclass নিয়ে কাজ করা।
  - অবজেক্টের declared (static) type আর actual (runtime) type আলাদা করতে পারা।
  - instanceof pattern matching (Java 16+) দিয়ে নিরাপদে downcast করা।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতিটি কল অবজেক্টের ACTUAL ক্লাসের মেথডে যায়, যা runtime-এ ঠিক হয়।
  - question: '`Animal a = new Dog();` - Dog-এর একটি বাড়তি মেথড fetch() আছে। `a.fetch()` compile হয় না কেন?'
    options:
      - "কারণ Dog অবজেক্ট fetch করতে পারে না"
      - "কারণ compiler শুধু declared type Animal-এর মেথড অনুমোদন করে; a-তে যে Dog আছে তা সে জানে না"
      - "কারণ fetch() private"
      - "কারণ polymorphism শুধু interface দিয়ে কাজ করে"
    explanation: Compiler কল যাচাই করে declared (static) type দিয়ে। Runtime-এ অবজেক্টটি Dog, কিন্তু শুধু-Dog মেথড কল করতে আপনাকে (নিরাপদে) cast করতে হবে।
  - question: Method OVERLOADING কোন ধরনের polymorphism?
    options: ["Runtime polymorphism", "Compile-time (static) polymorphism", "এটা আদৌ polymorphism নয়", "Generic polymorphism"]
    explanation: Compiler compile-এর সময় argument type দেখে overload বেছে নেয়। Overriding ঠিক হয় runtime-এ।
  - question: এটি কী প্রিন্ট করে?
    explanation: instanceof-এর pattern matching (Java 16+) এক ধাপেই type পরীক্ষা করে এবং String-এ cast করা অবস্থায় ভেরিয়েবল s bind করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: hello() A থেকে উত্তরাধিকারে পাওয়া, কিন্তু এর ভেতরের who() কলটি actual অবজেক্টে dispatch হয়, যা একটি B।
  - question: "দুটি overload আছে, `print(Object o)` আর `print(String s)`। `Object x = \"hi\"; print(x);` লিখলে কোনটি চলবে?"
    options:
      - "print(String s), কারণ অবজেক্টটি String"
      - "print(Object o), কারণ overload বাছাই হয় declared type থেকে"
      - "দুটোই, একটির পর একটি"
      - "কোনোটিই না - compile error"
    explanation: Overload বাছাই হয় compile-এর সময় এবং compiler শুধু declared type Object দেখে। কেবল override করা instance মেথডই actual অবজেক্ট দেখে বাছাই হয়।
exercise:
  prompt: >
    একটি static মেথড `double totalArea(Shape[] shapes)` লিখুন যা type পরীক্ষা না করেই প্রতিটি shape-এর `area()` যোগ করবে, এবং
    মোটটি দুই দশমিক ঘরে প্রিন্ট করুন। দেওয়া shape-গুলোর জন্য আউটপুট `Total area: 34.00`। Starter কোড শুধু প্রথম shape গোনে।
  hint: "for (Shape s : shapes) দিয়ে অ্যারেতে লুপ চালিয়ে চলমান মোটে s.area() যোগ করুন। instanceof ব্যবহার করবেন না - dynamic dispatch-ই সঠিক area() বেছে নেয়।"
---

## কেন এটা গুরুত্বপূর্ণ

একটি payment service bKash, card আর bank transfer সমর্থন করে। আনাড়ি সংস্করণটি ভরা থাকে
`if (type.equals("card")) ... else if (type.equals("bkash")) ...` দিয়ে - আর প্রতিটি নতুন payment method মানে দশ জায়গায় সেই
chain এডিট করা। **Polymorphism** থাকলে service শুধু `payment.pay(amount)` কল করে, আর প্রতিটি payment type নিজের কাজ নিজে জানে।
Nagad যোগ করা মানে একটি ক্লাস যোগ করা, পুরোনো কোডে হাত দেওয়া নয়। এই ধারণা - কোড কাজ করে সাধারণ type নিয়ে, আচরণ জোগায়
নির্দিষ্ট অবজেক্ট - Spring-এর মতো framework (যা কোনো interface-এর "কোনো একটি implementation" inject করে), Collections API
(`List` বনাম `ArrayList`) এবং অধিকাংশ design pattern-এর কেন্দ্রে আছে।

## সহজ ব্যাখ্যা

*Poly-morph* মানে "বহু রূপ"। Java-তে এর অর্থ: **parent type-এর একটি ভেরিয়েবল অনেক subclass-এর অবজেক্টকে নির্দেশ করতে পারে, আর
তাতে মেথড কল করলে actual অবজেক্টের সংস্করণটিই চলে।**

```java norun
Animal a = new Dog();     // upcasting: a Dog IS an Animal, always allowed
a.speak();                // runs Dog's speak()  -> "Woof"
a = new Cat();
a.speak();                // same line of code, now runs Cat's speak() -> "Meow"
```

প্রতিটি ভেরিয়েবলের ক্ষেত্রে দুটি type গুরুত্বপূর্ণ:

* **Declared (static) type** - `Animal`। কোন কোন মেথড কল করা যাবে তা *compiler* এটি দেখে ঠিক করে।
* **Actual (runtime) type** - `Dog`, পরে `Cat`। কোন overridden সংস্করণটি চলবে তা *JVM* এটি দেখে ঠিক করে। একে বলে
  **dynamic dispatch** বা late binding।

তাই `a.speak()` compile হয় কারণ `Animal`-এর `speak()` আছে, আর চলে `Dog.speak()` কারণ অবজেক্টটি একটি `Dog`। কিন্তু শুধু `Dog`-এর
`fetch()` থাকলে `a.fetch()` compile হয় না - compiler শুধু জানে "কোনো একটি Animal"।

**Polymorphism-এর দুটি রূপ:**

| ধরন | পদ্ধতি | কে ঠিক করে |
|---|---|---|
| Compile-time (static) | method **overloading** - একই নাম, ভিন্ন প্যারামিটার | compiler |
| Runtime (dynamic) | method **overriding** + parent type-এর reference | চলার সময় JVM |

**Downcasting।** মাঝে মাঝে সত্যিই নির্দিষ্ট type-টি দরকার হয়। নিচের দিকে cast করা (`(Dog) a`) compiler অনুমোদন করে, কিন্তু
অবজেক্টটি আসলে `Dog` না হলে runtime-এ `ClassCastException` হয়। আগে `instanceof` দিয়ে পরীক্ষা করুন। Java 16 থেকে **pattern
matching** দুটো কাজ এক ধাপে করে:

```java norun
if (a instanceof Dog d) {   // test + cast + new variable d
    d.fetch();
}
```

অনেক `instanceof` পরীক্ষা লিখতে হলে সাধারণত বুঝতে হবে আচরণটি আসলে একটি overridden মেথড হওয়া উচিত। (Java 21 `switch`-এও pattern
matching সমর্থন করে, যা sealed hierarchy-তে কাজে লাগে - পরে দেখবেন।)

## বাস্তব জীবনের উপমা

একটি universal TV remote-এ **Power** বোতাম আছে। Samsung TV, LG TV বা projector-এর দিকে তাক করে চাপুন, প্রতিটি যন্ত্র নিজের মতো
করে চালু হয় - ভেতরের circuit আলাদা, বোতাম একই। Remote (আপনার কোড) শুধু সাধারণ contract-টি জানে "যন্ত্রের power বোতাম আছে" (parent
type)। চাপ দিলে তার মানে কী হবে তা ঠিক করে যন্ত্রটি নিজে (actual অবজেক্ট)। Projector-এর *keystone* সুবিধা ব্যবহার করতে চাইলে সাধারণ
remote দিয়ে হবে না - আগে যাচাই করতে হবে আপনি projector-এর দিকেই তাক করেছেন কি না (instanceof), তারপর তার নিজস্ব control ব্যবহার
করতে হবে।

## ছবিতে ব্যাখ্যা

```text
 Payment p = <কোনো অবজেক্ট>;   p.pay(500);

 declared type:  Payment  ---- compiler: "Payment-এর pay(double) আছে?"  আছে -> compile হয়
                    |
 actual object:     +--> CardPayment   --> CardPayment.pay()    "charged card"
 (ঠিক হয়             +--> BkashPayment  --> BkashPayment.pay()   "sent bKash request"
  runtime-এ)        +--> CashPayment   --> Payment.pay()        (override করেনি -> parent-এর সংস্করণ)
```

## কোড উদাহরণ

```java
class Payment {
    protected final double amount;

    Payment(double amount) { this.amount = amount; }

    double fee() { return 0; }

    String pay() {
        return "Paid " + amount + " (fee " + fee() + ")";
    }
}

class CardPayment extends Payment {
    CardPayment(double amount) { super(amount); }

    @Override
    double fee() { return amount * 0.02; }
}

class BkashPayment extends Payment {
    private final String phone;

    BkashPayment(double amount, String phone) {
        super(amount);
        this.phone = phone;
    }

    @Override
    double fee() { return amount * 0.0185; }

    @Override
    String pay() {
        return "bKash " + phone + ": " + super.pay();
    }

    String phone() { return phone; }
}

public class Main {

    static double totalFees(Payment[] payments) {
        double total = 0;
        for (Payment p : payments) {
            total += p.fee();                  // dynamic dispatch
        }
        return total;
    }

    static String label(int count) { return count + " payments"; }           // overload 1
    static String label(String name) { return "Payment batch " + name; }    // overload 2

    public static void main(String[] args) {
        Payment[] batch = {
            new CardPayment(1000),
            new BkashPayment(2000, "017xxxxxxxx"),
            new Payment(500)                   // cash: base behaviour
        };

        for (Payment p : batch) {
            System.out.println(p.pay());
        }
        System.out.printf("Total fees: %.2f%n", totalFees(batch));

        System.out.println(label(batch.length));
        System.out.println(label("Nov-19"));

        for (Payment p : batch) {
            if (p instanceof BkashPayment b) {
                System.out.println("SMS receipt to " + b.phone());
            }
        }
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. অ্যারের declared element type `Payment`, কিন্তু এতে তিনটি ভিন্ন actual type আছে - বৈধ, কারণ প্রতিটি subclass **হলো একটি**
   `Payment` (upcasting স্বয়ংক্রিয়)।
2. প্রথম লুপে `CardPayment`-এর ওপর `p.pay()` উত্তরাধিকারে পাওয়া `Payment.pay()` চালায়, যা `fee()` কল করে - আর *সেই* কলটি
   `CardPayment.fee()`-তে dispatch হয় (20.0)। Parent ক্লাসের ভেতর থেকে কল করলেও overridden মেথড actual অবজেক্ট দেখে বাছাই হয়।
3. `BkashPayment`-এর ক্ষেত্রে তার নিজের `pay()` override চলে এবং `super.pay()` দিয়ে parent-এর টেক্সট পুনর্ব্যবহার করে ফোন নম্বর
   যোগ করে; এর fee 37.0।
4. সাধারণ `Payment` base `fee()` অর্থাৎ 0 ব্যবহার করে।
5. `totalFees` কখনো type পরীক্ষা করে না, তবু 20 + 37 + 0 = `57.00` যোগ করে। নতুন payment subclass যোগ করলে এখানে কিছু বদলাতে হয়
   না - এটাই আসল লাভ।
6. `label(3)` আর `label("Nov-19")` হলো overload - compiler argument type দেখে একটি বেছে নেয় (compile-time polymorphism)।
7. শেষ লুপটি `instanceof` pattern matching দিয়ে এমন মেথড কল করে যা শুধু bKash payment-এর আছে।

## আরেকটি উদাহরণ

একটি অনলাইন দোকানে ভিন্ন ভিন্ন ধরনের গ্রাহক ভিন্ন discount পান। এই উদাহরণ সেই ফাঁদটিও দেখায় যেখানে overloading আর overriding
মুখোমুখি হয়।

```java
class Customer {
    int discount(int total) { return 0; }
}

class Member extends Customer {
    @Override
    int discount(int total) { return total / 20; }    // 5 percent
}

class Vip extends Member {
    @Override
    int discount(int total) { return total / 10; }    // 10 percent
}

public class Main {
    static String greet(Customer c) { return "Welcome"; }
    static String greet(Vip v) { return "Welcome back, VIP"; }

    static int payable(Customer c, int total) {       // works for every customer type
        return total - c.discount(total);
    }

    public static void main(String[] args) {
        Customer someone = new Vip();                 // declared Customer, actually Vip
        Vip vip = new Vip();

        System.out.println(payable(new Customer(), 2000));
        System.out.println(payable(new Member(), 2000));
        System.out.println(payable(someone, 2000));
        System.out.println(greet(someone));
        System.out.println(greet(vip));
    }
}
```

এখানে নতুন যা আছে:

* Parent type-এর একটি মেথড **প্যারামিটার** যেকোনো subclass গ্রহণ করে, তাই `payable` কখনো বদলাতে হয় না।
* `someone.discount(total)` হলো overridden আচরণ: actual অবজেক্ট (`Vip`) সিদ্ধান্ত নেয়, ফলে 10 percent।
* `greet(someone)` হলো overloading: compiler দেখে declared type `Customer`, তাই অবজেক্টটি `Vip` হলেও সাধারণ অভিবাদনটি বেছে নেয়।
* প্রোগ্রামটি প্রতি লাইনে একটি করে `2000`, `1900`, `1800`, `Welcome` আর `Welcome back, VIP` প্রিন্ট করে।

## সাধারণ ভুলগুলো

* **ফিল্ড polymorphic হবে ভাবা।** শুধু *মেথড* dynamically dispatch হয়। Subclass parent-এর ফিল্ডের নামে ফিল্ড ঘোষণা করলে সেটি
  *আড়াল (hide)* করে - বিভ্রান্তিকর; এড়িয়ে চলুন।
* **Static মেথড override হয় না।** Subclass-এ একই signature-এর static মেথড parent-এরটি hide করে; কোনটি চলবে তা declared type-এর
  ওপর নির্ভর করে। Polymorphism-এর জন্য instance মেথড লাগে।
* **অনিরাপদ downcast।** Card payment-এর ওপর `(BkashPayment) p` `ClassCastException` দেয়। `instanceof` pattern matching
  ব্যবহার করুন।
* **Type পরীক্ষার chain।** সবখানে `if (p instanceof Card) ... else if (p instanceof Bkash) ...` পুরো উদ্দেশ্যটাই নষ্ট করে।
  আচরণটি একটি overridden মেথডে সরিয়ে নিন।
* **Overloading আর overriding গুলিয়ে ফেলা।** Overloading = একই নাম, ভিন্ন প্যারামিটার, একই ক্লাস, compile time। Overriding =
  একই signature, subclass, runtime।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **দুই কণ্ঠ।** `sound()` সহ `Animal` এবং `Meow` আর `Moo` ফেরত দেওয়া subclass `Cat` ও `Cow` বানান। দুটোকে একটি `Animal[]`-এ
   রেখে প্রতিটির sound প্রিন্ট করুন। *প্রত্যাশিত:* `Meow` তারপর `Moo`।
2. **মোট বেতন।** 100 ফেরত দেওয়া `pay()` সহ `Worker` এবং 150 ফেরত দিতে override করা `Lead` বানান। `static int total(Worker[] team)`
   লিখে প্রত্যেকের একটি করে দিয়ে কল করুন। *প্রত্যাশিত:* `250`।
3. **নিরাপদ cast।** একটি `Animal[]`-এ একটি `Cat` আর একটি `Cow` রাখুন। শুধু `Cow`-কে `"milk"` ফেরত দেওয়া `milk()` মেথড দিন, আর
   `instanceof` pattern matching দিয়ে সেটি প্রিন্ট করুন। *প্রত্যাশিত:* `milk`, একবার।

রান করার আগে মুখে বলুন প্রতিটি মেথডের কোন সংস্করণটি চলবে - তারপর মিলিয়ে দেখুন।

## ছোট অ্যাসাইনমেন্ট

`String send(String message)` মেথডসহ একটি `Notification` parent ক্লাস এবং subclass `EmailNotification`, `SmsNotification` (যা
20 অক্ষরের বেশি লম্বা message কেটে দেয়) ও `PushNotification` বানান। `static void broadcast(Notification[] channels, String
message)` লিখুন যা কোনো `instanceof` ছাড়াই প্রতিটি channel দিয়ে message পাঠায়। তারপর চতুর্থ একটি channel ক্লাস যোগ করে নিশ্চিত
হোন যে `broadcast`-এ কিছু বদলাতে হয় না। শেষে এমন একটি জায়গা যোগ করুন যেখানে কোনো channel-এর নিজস্ব সুবিধা দরকার, এবং সেখানে
`instanceof` pattern matching ব্যবহার করুন।

## সারসংক্ষেপ

* Polymorphism: parent type-এর একটি reference, অনেক actual অবজেক্ট type, প্রত্যেকের নিজস্ব আচরণ।
* Compiler কল যাচাই করে **declared** type দিয়ে; JVM চালায় **actual** type-এর সংস্করণ।
* Overriding = runtime polymorphism; overloading = compile-time polymorphism।
* Upcasting স্বয়ংক্রিয়; downcast করুন কেবল `instanceof` পরীক্ষার পর - pattern matching ব্যবহার করুন (`instanceof Dog d`)।
* Parent type-এর ওপর নির্ভরশীল কোডে পরিবর্তন ছাড়াই নতুন subclass যোগ করা যায়।
* এরপর: abstraction - ইচ্ছাকৃতভাবে অসম্পূর্ণ রাখা parent ক্লাস।
