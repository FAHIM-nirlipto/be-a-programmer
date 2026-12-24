---
title: Interface - ক্লাসগুলোর মধ্যে contract
objectives:
  - Interface ঘোষণা করা এবং এক বা একাধিক ক্লাসে তা implement করা।
  - একটি ক্লাসকে একাধিক interface implement করানো এবং interface type-এর বিপরীতে প্রোগ্রাম লেখা।
  - Interface-এ default ও static মেথড (Java 8+) সঠিকভাবে ব্যবহার করা।
  - Interface আর abstract ক্লাসের মধ্যে বেছে নেওয়া, এবং functional interface চিনতে পারা।
quiz:
  - question: Java-তে কোন ঘোষণাটি বৈধ?
    options:
      - "class Duck extends Animal, Bird {}"
      - "class Duck implements Swimmer, Flyer {}"
      - "interface Swimmer implements Movable {}"
      - "class Duck implements Animal extends Bird {}"
    explanation: একটি ক্লাস যতগুলো ইচ্ছা interface implement করতে পারে, কিন্তু extend করতে পারে কেবল একটি ক্লাস। Interface অন্য interface-কে extend করে (implement করে না), আর extends অবশ্যই implements-এর আগে আসে।
  - question: এটি কী প্রিন্ট করে?
    explanation: Bot default মেথড greet() উত্তরাধিকারে পায়, যা Bot-এর implement করা abstract name() কল করে।
  - question: ক্লাসে implement করা মেথডটি `public` ঘোষণা করতে হয় কেন?
    options:
      - "কারণ interface মেথড implicitly public, আর implementation visibility কমাতে পারে না"
      - "কারণ Java-র সব মেথড public হতে হয়"
      - "কারণ ক্লাসটি অন্য ফাইলে থাকে"
      - "public হওয়ার দরকার নেই"
    explanation: Abstract interface মেথড implicitly public। public ছাড়া implementation লিখলে সেটি package-private হয়, যা দুর্বল access - compile error।
  - question: কোনটি functional interface?
    options:
      - "ঠিক একটি abstract মেথডযুক্ত interface, যেমন Comparator বা Runnable"
      - "অন্তত একটি default মেথডযুক্ত যেকোনো interface"
      - "কোনো মেথড নেই এমন interface"
      - "একটিমাত্র constructor-যুক্ত abstract ক্লাস"
    explanation: Functional interface-এ ঠিক একটি abstract মেথড থাকে (default ও static গোনা হয় না), তাই lambda দিয়ে implement করা যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: Sq default মেথডটি override করে, তাই ভেরিয়েবলের type Shape হলেও তার সংস্করণই চলে। এর ভেতরে Shape.super.info() interface-এর default কল করে, যা Sq-এর area() ব্যবহার করে।
  - question: "`OrderService`-কে একটি confirmation পাঠাতে হবে। আছে `EmailNotifier`, `SmsNotifier` এবং টেস্টে এমন একটি fake যা কিছুই পাঠায় না। তিনটিই `Notifier` implement করে। `OrderService`-এর কোন ফিল্ড ঘোষণা করা উচিত?"
    options:
      - "private final EmailNotifier notifier;"
      - "private final Notifier notifier;"
      - "তিনটি ক্লাসের প্রতিটির জন্য আলাদা ফিল্ড"
      - "private final Object notifier;"
    explanation: Interface-এর ওপর নির্ভর করলে যেকোনো implementation দেওয়া যায় - production-এ email, অন্য গ্রাহকের জন্য SMS, টেস্টে fake - OrderService না বদলেই। Object compile হতো, কিন্তু তখন cast ছাড়া send() কল করা যেত না।
exercise:
  prompt: >
    `Rectangle`-কে `Measurable` interface implement করান যাতে প্রোগ্রাম `Total: 30.0` প্রিন্ট করে (বাহু 3 এর বর্গের
    ক্ষেত্রফল 9, আর 3 x 7 rectangle-এর 21)। Rectangle interface-টি implement না করায় starter কোড compile হয় না।
  hint: "`class Rectangle implements Measurable` লিখুন এবং w * h ফেরত দেওয়া `public double area()` যোগ করুন। public ভুলবেন না।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রায় যেকোনো পেশাদার Java code base খুললে দেখবেন `List<Order> orders = new ArrayList<>();`, `OrderRepository`,
`PaymentGateway`, `Comparator`, `Runnable`। এগুলো সবই **interface**। এগুলো সিস্টেমের এক অংশকে অন্য অংশ *কী* করতে পারে তার ওপর
নির্ভর করতে দেয়, *কোন ক্লাস* করছে তার ওপর নয়। এই কারণেই আপনি এক লাইনে `ArrayList` বদলে `LinkedList` করতে পারেন, Spring আপনার
service-কে production-এ আসল database repository আর টেস্টে নকল একটি দিতে পারে, এবং তুলনা করা যায় এমন যেকোনো ক্লাস sort করা
যায়। Interface সম্ভবত Java-র সবচেয়ে গুরুত্বপূর্ণ design হাতিয়ার।

## সহজ ব্যাখ্যা

**Interface** হলো একটি নামযুক্ত **contract**: একটি ক্লাস যেসব মেথড দেওয়ার প্রতিশ্রুতি দেয় তার তালিকা।

```java norun
interface Notifier {
    void send(String to, String message);   // implicitly public and abstract
}

class EmailNotifier implements Notifier {
    @Override
    public void send(String to, String message) {
        System.out.println("Email to " + to + ": " + message);
    }
}
```

* ক্লাস **`implements`** ব্যবহার করে এবং সব abstract মেথডের **public** implementation দিতে বাধ্য।
* একটি ক্লাস **অনেকগুলো interface** implement করতে পারে: `class Duck implements Swimmer, Flyer`। (তবে extend করতে পারে একটি
  ক্লাসই।)
* Interface একটি **type**: `Notifier n = new EmailNotifier();` - `n` ব্যবহার করা কোড *যেকোনো* implementation-এর সাথে কাজ করে।
  এটাই interface-এর মাধ্যমে polymorphism।
* Interface-এ **কোনো instance ফিল্ড বা constructor নেই**। এতে ঘোষিত যেকোনো ভেরিয়েবল constant (`public static final`)।
* একটি interface অন্য interface-কে **extend** করতে পারে: `interface SmartNotifier extends Notifier { ... }`।

**Default মেথড (Java 8+)**-এর body থাকে এবং প্রতিটি implementing ক্লাস তা উত্তরাধিকারে পায়, চাইলে override করতে পারে। এগুলো দিয়ে
interface তার abstract মেথডের ওপর ভিত্তি করে সুবিধাজনক আচরণ দিতে পারে, এবং library লেখকরা বিদ্যমান implementation না ভেঙে পুরোনো
interface-এ মেথড যোগ করতে পারেন। Interface-এর **static মেথড** হলো helper, interface-এর নাম ধরে কল করা হয়:
`Comparator.naturalOrder()`। Java 9+ interface-এর ভেতরে `private` helper মেথডও অনুমোদন করে।

**Functional interface**-এ ঠিক **একটি** abstract মেথড থাকে (`Runnable`, `Comparator<T>`, `Predicate<T>`)। এগুলো ছোট একটি
**lambda** দিয়ে implement করা যায়: `Comparator<String> byLength = (a, b) -> a.length() - b.length();`। Lambda নিয়ে পরে পুরো
একটি মডিউল আছে; আপাতত ধারণাটি চিনে রাখুন।

**Interface বনাম abstract ক্লাস:**

| | Interface | Abstract ক্লাস |
|---|---|---|
| একটি ক্লাসের থাকতে পারে | অনেকগুলো | একটি |
| Instance ফিল্ড (state) | না (শুধু constant) | হ্যাঁ |
| Constructor | না | হ্যাঁ |
| Body-সহ মেথড | `default`, `static`, `private` | যেকোনো |
| কোথায় মানায় | সম্পর্কহীন ক্লাসগুলোর ভাগ করা একটি ক্ষমতা/contract | কোড ভাগাভাগি করা ঘনিষ্ঠ ক্লাসের একটি পরিবার |

আধুনিক পরামর্শ: **interface দিয়ে শুরু করুন**; implementation-গুলো সত্যিকারের state আর কোড ভাগ করলেই কেবল abstract ক্লাস যোগ করুন।

## বাস্তব জীবনের উপমা

দেয়ালের socket হলো একটি interface। Socket contract-টি ঠিক করে দেয় - pin-এর আকার আর voltage। Contract মানা যেকোনো যন্ত্র (ফোনের
charger, ফ্যান, ল্যাপটপের adapter) লাগানো যায়, আর বিদ্যুৎ কোম্পানিকে কখনো জানতে হয় না যন্ত্রটি কী। একটি যন্ত্র একসাথে একাধিক
contract পূরণ করতে পারে: ল্যাপটপে power plug, USB port আর HDMI port আছে। আর contract স্থির বলে পুরোনো ফ্যান বদলে সম্পূর্ণ ভিন্ন
brand-এর ফ্যান লাগাতে বাড়ির wiring বদলাতে হয় না।

## ছবিতে ব্যাখ্যা

```text
      <<interface>>              <<interface>>
        Payable                    Refundable
     pay(amount)                refund(amount)
     default receipt()
          ^      ^                    ^
          |      +-------------+      |
          |                    |      |
     CashPayment          CardPayment (Payable আর Refundable দুটোই implement করে)

  Payable p = new CardPayment();      // কোড নির্ভর করে শুধু contract-এর ওপর
  p.pay(500);   p.receipt();
  if (p instanceof Refundable r) r.refund(100);
```

## কোড উদাহরণ

```java
interface Payable {
    String pay(double amount);

    default String receipt(double amount) {           // shared behaviour built on pay()
        return "RECEIPT | " + pay(amount);
    }

    static Payable cash() {                            // static factory helper
        return amount -> "cash " + amount;             // lambda: Payable has one abstract method
    }
}

interface Refundable {
    String refund(double amount);
}

class CardPayment implements Payable, Refundable {
    private final String last4;

    CardPayment(String last4) { this.last4 = last4; }

    @Override
    public String pay(double amount) {
        return "card ****" + last4 + " charged " + amount;
    }

    @Override
    public String refund(double amount) {
        return "card ****" + last4 + " refunded " + amount;
    }
}

class Checkout {
    private final Payable method;                      // depends on the interface only

    Checkout(Payable method) { this.method = method; }

    String complete(double total) {
        return method.receipt(total);
    }
}

public class Main {
    public static void main(String[] args) {
        Payable card = new CardPayment("4821");
        Payable cash = Payable.cash();

        System.out.println(new Checkout(card).complete(1500));
        System.out.println(new Checkout(cash).complete(320));

        if (card instanceof Refundable r) {
            System.out.println(r.refund(200));
        }
        System.out.println("cash refundable? " + (cash instanceof Refundable));
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `Payable` একটি abstract মেথড `pay`, `pay` *ব্যবহার করা* একটি default মেথড `receipt`, আর একটি static factory `cash()` ঘোষণা
   করে।
2. `CardPayment` **দুটি** interface implement করে এবং দুটো abstract মেথডেরই `public` সংস্করণ দেয়। `receipt` বিনা পরিশ্রমেই পায়।
3. `Payable.cash()` একটি lambda ফেরত দেয়। `Payable`-এ ঠিক একটি abstract মেথড বলে `amount -> "cash " + amount` lambda-টিই
   `pay`-এর implementation।
4. `Checkout` শুধু `Payable` contract-টি জানে। এটি card, cash lambda বা ভবিষ্যতের যেকোনো payment type-এর সাথে কাজ করে - একে বলে
   **programming to an interface**, আর Spring-এর dependency injection এভাবেই কাজ করে।
5. `complete(1500)` default `receipt` কল করে, যা card-এর `pay` কল করে: `RECEIPT | card ****4821 charged 1500.0`।
6. শুধু card-ই `Refundable`; `instanceof` দিয়ে pattern matching নিরাপদে `refund` কল করে, আর cash payment `false` জানায়।

## আরেকটি উদাহরণ

একটি accounting অ্যাপের invoice-কে প্রিন্টও করা যাবে, export-ও করা যাবে। দুই interface-ই একই নামের default মেথড দেয়, তাই
ক্লাসটিকে নিজেই দ্বন্দ্বটি মেটাতে হয়।

```java
interface Printable {
    String title();

    default String describe() { return "Printable " + title(); }
}

interface Exportable {
    String toCsv();

    default String describe() { return "CSV " + toCsv(); }
}

interface Document extends Printable, Exportable {    // an interface can extend many interfaces
    String COMPANY = "Acme Ltd";                      // implicitly public static final

    @Override
    default String describe() {                       // resolve the clash once
        return Printable.super.describe() + " | " + Exportable.super.describe();
    }
}

class Invoice implements Document {
    private final int number;
    private final int amount;

    Invoice(int number, int amount) {
        this.number = number;
        this.amount = amount;
    }

    @Override
    public String title() { return "Invoice #" + number; }

    @Override
    public String toCsv() { return number + "," + amount; }
}

public class Main {
    public static void main(String[] args) {
        Document doc = new Invoice(7, 4500);
        System.out.println(Document.COMPANY);
        System.out.println(doc.describe());
        Exportable export = doc;
        System.out.println(export.toCsv());
    }
}
```

এখানে নতুন যা আছে:

* `Document extends Printable, Exportable` দুটি contract-কে একটিতে মেলায়। `Invoice` শুধু `Document` implement করে, কিন্তু
  `title()` আর `toCsv()` তাকে দিতেই হয়।
* একই signature-এর দুটি default উত্তরাধিকারে এলে কোনো একটি type মেথডটি override না করা পর্যন্ত compile error থাকে।
  `Printable.super.describe()` নির্দিষ্ট একটি parent-এর সংস্করণ বেছে নেয়।
* `COMPANY` একটি constant, interface-এর নাম ধরে ব্যবহার করা হয়।
* প্রোগ্রামটি `Acme Ltd`, `Printable Invoice #7 | CSV 7,4500` আর `7,4500` প্রিন্ট করে।

## সাধারণ ভুলগুলো

* **Implementation-এ `public` ভুলে যাওয়া** → `attempting to assign weaker access privileges; was public`।
* **সব abstract মেথড implement না করা** → `CardPayment is not abstract and does not override abstract method
  refund(double)`।
* **Interface-এ state যোগ করার চেষ্টা।** Interface-এর ফিল্ড constant। State রাখুন ক্লাসে।
* **সবখানে ক্লাস type দিয়ে ভেরিয়েবল ঘোষণা।** `ArrayList<String> list = new ArrayList<>()` কোডকে একটি implementation-এ বেঁধে
  ফেলে; `List<String> list = ...` নমনীয় রাখে।
* **একই signature-এর দুটি default।** কোনো ক্লাস এমন দুটি interface implement করলে যাদের দুটোতেই `default String describe()` আছে,
  তাকে `describe()` override করতে হবে, এবং `Payable.super.describe()` দিয়ে একটি বেছে নিতে পারে।
* **সবকিছুর জন্য interface।** ঠিক একটি implementation আছে এবং বাস্তবসম্মত দ্বিতীয়টি (বা test double) নেই, এমন interface অকারণ
  আনুষ্ঠানিকতা হতে পারে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **প্রথম contract।** `interface Speaker { String speak(); }` ঘোষণা করুন, `"beep"` ফেরত দেওয়া `Robot`-এ implement করুন, আর
   `Speaker` ভেরিয়েবল দিয়ে কল করুন। *প্রত্যাশিত:* `beep`।
2. **Default মেথড।** `Speaker`-এ `default String shout() { return speak().toUpperCase() + "!"; }` যোগ করুন এবং `Robot` না বদলেই
   তার `shout()` প্রিন্ট করুন। *প্রত্যাশিত:* `BEEP!`।
3. **দুটি contract।** `Phone`-কে `Speaker` আর নতুন `interface Chargeable { int battery(); }` দুটোই implement করান। `"ring"` আর
   `80` ফেরত দিয়ে এক লাইনে প্রিন্ট করুন। *প্রত্যাশিত:* `ring 80`।

Compiler "weaker access privileges" বললে বুঝবেন `public` ভুলে গেছেন।

## ছোট অ্যাসাইনমেন্ট

একটি text editor-এর ছোট plugin সিস্টেম design করুন: `String apply(String text)` সহ `TextFilter` interface এবং
`TextFilter then(TextFilter next)` নামের একটি default মেথড, যা এমন filter ফেরত দেয় যেটি আগে `this` এবং পরে `next` প্রয়োগ করে
(hint: একটি lambda ফেরত দিন)। `UpperCaseFilter`, `TrimFilter` আর `CensorFilter` (একটি খারাপ শব্দ `***` দিয়ে বদলায়) implement
করুন। `then` দিয়ে সেগুলো chain করে `"  this darn code works  "`-এর ওপর প্রয়োগ করুন। তারপর সরাসরি `main`-এ lambda হিসেবে আরও
একটি filter লিখুন।

## সারসংক্ষেপ

* Interface একটি contract; ক্লাস তা `implements` করে এবং public implementation দিতে বাধ্য।
* একটি ক্লাস অনেক interface implement করতে পারে কিন্তু extend করে একটি ক্লাস; interface-এ instance state বা constructor নেই।
* `default` মেথড ভাগ করা আচরণ যোগ করে, `static` মেথড helper দেয়; functional interface-এ একটি abstract মেথড থাকে এবং lambda-র
  সাথে কাজ করে।
* কোড নমনীয় ও টেস্টযোগ্য রাখতে interface-এর বিপরীতে প্রোগ্রাম লিখুন (`List`, `Payable`)।
* Contract-এর জন্য interface বেছে নিন; implementation-গুলো state আর কোড ভাগ করলে abstract ক্লাস।
* এরপর: exception - কিছু ভুল হলে Java কীভাবে জানায় ও সামলায়।
