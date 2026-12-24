---
title: "Collection বাছাই, equals আর hashCode"
objectives:
  - Duplicate, ক্রম আর lookup-এর ধরন নিয়ে প্রশ্ন করে collection বেছে নেওয়া।
  - ArrayList, HashMap আর TreeMap-এর সাধারণ operation-এর খরচ (Big-O) ব্যাখ্যা করা।
  - equals/hashCode contract বলা এবং HashSet ও HashMap কেন এর ওপর নির্ভরশীল তা বোঝা।
  - Record দিয়ে বিনা পরিশ্রমে সঠিক equals ও hashCode পাওয়া, এবং mutable key এড়ানো।
quiz:
  - question: একটি ক্লাস equals() override করেছে কিন্তু hashCode() করেনি। দুটি সমান অবজেক্ট HashSet-এ যোগ করা হলো। সাধারণত কী হয়?
    options:
      - "Set-এ 1টি element থাকে"
      - "Set-এ 2টি element থাকে, কারণ অবজেক্ট দুটি ভিন্ন bucket-এ পড়ে"
      - "কোড compile হয় না"
      - "HashSet একটি exception throw করে"
    explanation: HashSet প্রথমে hashCode দিয়ে bucket খোঁজে। ভিন্ন অবজেক্টের default hashCode ভিন্ন হয়, তাই equals-এর সাথে পরামর্শই করা হয় না।
  - question: এটি কী প্রিন্ট করে?
    explanation: Record সব component থেকে equals আর hashCode তৈরি করে, তাই দুটি point সমান এবং set একটি রাখে।
  - question: লক্ষ লক্ষ বার email দিয়ে গ্রাহক খুঁজতে হবে এবং ক্রম জরুরি নয়। সবচেয়ে উপযুক্ত কোনটি?
    options: ["ArrayList<Customer> আর একটি লুপ", "HashMap<String, Customer>", "TreeSet<Customer>", "LinkedList<Customer>"]
    explanation: HashMap-এ key দিয়ে খোঁজা গড়ে O(1); লিস্ট স্ক্যান প্রতি lookup-এ O(n)।
  - question: Contract সম্পর্কে কোন কথাটি সত্য?
    options:
      - "দুটি অবজেক্টের hashCode একই হলে সেগুলো অবশ্যই সমান"
      - "দুটি অবজেক্ট সমান হলে তাদের hashCode অবশ্যই একই হতে হবে"
      - "প্রতিটি অবজেক্টের hashCode অনন্য হতে হবে"
      - "equals-কে মেমোরি ঠিকানা তুলনা করতে হবে"
    explanation: সমান অবজেক্টের hash code এক হতেই হবে। উল্টোটা বাধ্যতামূলক নয় - ভিন্ন অবজেক্ট একই hash code-এ collide করতে পারে।
  - question: এটি কী প্রিন্ট করে?
    explanation: TreeMap তার key natural (বর্ণানুক্রমিক) order-এ sorted রাখে।
  - question: এটি কী প্রিন্ট করে?
    explanation: element নতুন হলে add true ফেরত দেয়, আর সমান element আগেই থাকলে false।
  - question: একটি ক্লাসের `hashCode()` সবসময় constant 1 ফেরত দেয়, আর `equals` সঠিক। এমন অবজেক্টের বড় HashSet-এ কী হয়?
    options:
      - "Duplicate রাখে"
      - "ফলাফল সঠিক থাকে কিন্তু অনেক ধীর হয়ে যায়, কারণ সব এক bucket-এ collide করে"
      - "Compile হয় না"
      - "শুধু একটি element রাখে"
    explanation: সমান অবজেক্টের hash code তখনও সমান, তাই contract ভাঙেনি। কিন্তু hash আর element-গুলো bucket-এ ছড়ায় না, তাই lookup তার O(1) গতি হারায়।
exercise:
  prompt: >
    একই id-র `Student` অবজেক্টকে একই ছাত্র ধরতে হবে। প্রোগ্রামটি একই ছাত্রকে HashSet-এ দুবার যোগ করে এবং `1` প্রিন্ট করার কথা, কিন্তু
    করছে `2`। `Student`-এ সঠিক `equals` ও `hashCode` মেথড যোগ করুন (শুধু `id`-র ভিত্তিতে), যাতে প্রোগ্রাম `1` প্রিন্ট করে।
  hint: দুটো মেথডই override করুন। equals ক্লাস যাচাই করে id তুলনা করবে; hashCode ফেরত দেবে Integer.hashCode(id) বা Objects.hash(id)।
---

## কেন এটা গুরুত্বপূর্ণ

ভুল collection বাছলে দশটি record নিয়ে আপনার laptop-এ প্রোগ্রাম সাধারণত ভাঙে না। ভাঙে production-এ এক কোটি record নিয়ে: লুপের
ভেতরে লিস্টের `contains` এক সেকেন্ডের কাজকে এক ঘণ্টার কাজ বানিয়ে দেয়। আর `hashCode` বাদ পড়া ক্লাস `HashSet`-কে চুপচাপ "duplicate"
রাখতে দেয়, যা পরে হয়ে ওঠে duplicate email, দুবার charge, বা একজন গ্রাহককে দুবার গোনা রিপোর্ট। দুটো সমস্যাই code review আর
ইন্টারভিউতে বারবার আসে।

## সহজ ব্যাখ্যা

### Collection বাছাই

তিনটি প্রশ্ন করুন, এই ক্রমে:

1. **আমি কি key দিয়ে কিছু খুঁজি?** হ্যাঁ -> একটি `Map`।
2. **প্রতিটি element কি অনন্য হতে হবে?** হ্যাঁ -> একটি `Set`।
3. নাহলে -> একটি `List`।

তারপর ক্রম ঠিক করুন: কোনোটি দরকার নেই (`Hash*`), যোগ করার ক্রম (`LinkedHash*`), sorted (`Tree*`)।

| Operation | ArrayList | HashSet / HashMap | TreeSet / TreeMap |
|---|---|---|---|
| শেষে যোগ / put | O(1) amortised | O(1) গড়ে | O(log n) |
| index দিয়ে get | O(1) | - | - |
| contains / key দিয়ে get | O(n) | O(1) গড়ে | O(log n) |
| remove | O(n) | O(1) গড়ে | O(log n) |
| iteration-এর ক্রম | যোগ করার ক্রম | অনির্দিষ্ট | sorted |

O(1) মানে "যত বড়ই হোক প্রায় একই সময়"; O(n) মানে "আকারের সাথে সময় বাড়ে"; O(log n) বাড়ে খুব ধীরে। আধুনিক Java-তে `LinkedList`
খুব কমই সঠিক উত্তর - `ArrayList` (বা queue-র জন্য `ArrayDeque`) প্রায় সব বাস্তব benchmark-এ দ্রুত, কারণ এর ডেটা মেমোরিতে পাশাপাশি
থাকে।

### equals আর hashCode

`==` জিজ্ঞেস করে "এটি কি *একই অবজেক্ট*?"। `equals` জিজ্ঞেস করে "এই অবজেক্টগুলো কি একই *অর্থ* বহন করে?"। Default-এ `Object` থেকে
পাওয়া `equals` `==`-এর মতোই আচরণ করে।

`HashSet` (আর `HashMap`-এর key) দুই ধাপে element খোঁজে:

1. `hashCode()` কল করে একটি **bucket** বেছে নেয়;
2. সেই bucket-এর ভেতরে `equals()` কল করে আগে থেকে থাকা element-এর সাথে তুলনা করে।

তাই **contract** বলে: *`a.equals(b)` true হলে `a.hashCode() == b.hashCode()`-ও true হতে হবে।* `equals` override করে `hashCode`
না করলে দুটি সমান অবজেক্ট ভিন্ন bucket-এ পড়ে এবং ধাপ 2 আর কখনো ঘটে না।

## বাস্তব জীবনের উপমা

একটি লাইব্রেরি লেখকের নামের প্রথম অক্ষর অনুযায়ী তাকে বই রাখে (এটাই hash code)। "Clean Code" আগে থেকে আছে কি না দেখতে
librarian তাক **M** (Martin)-এ যান এবং শুধু সেখানে title মেলান (এটাই equals)। একই বইয়ের দুটি কপি ভিন্ন অক্ষরের তাকে রাখা হলে
librarian কখনো টের পাবেন না যে দ্বিতীয়টি duplicate - `hashCode` বাদ পড়লে ঠিক এটাই হয়।

## ছবিতে ব্যাখ্যা

```text
 HashSet<Student>  (hashCode দিয়ে bucket বাছাই)

 bucket 0  | 
 bucket 1  | Student(7,"Ayesha")      <- hashCode(id=7) -> bucket 1
 bucket 2  |
 bucket 3  | Student(7,"Ayesha")      <- default hashCode -> অন্য কোনো bucket!
           ^ equals() কল হয় শুধু একই bucket-এর অবজেক্টের মধ্যে
```

## কোড উদাহরণ

```java
import java.util.*;

class Book {
    private final String isbn;
    private final String title;

    Book(String isbn, String title) {
        this.isbn = isbn;
        this.title = title;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Book other)) return false;
        return isbn.equals(other.isbn);            // identity of a book = its ISBN
    }

    @Override
    public int hashCode() {
        return Objects.hash(isbn);                 // same field(s) as equals
    }

    @Override
    public String toString() {
        return title;
    }
}

record Seat(char row, int number) {}               // equals/hashCode/toString generated

public class Main {
    public static void main(String[] args) {
        Set<Book> shelf = new HashSet<>();
        shelf.add(new Book("978-1", "Clean Code"));
        shelf.add(new Book("978-1", "Clean Code (2nd copy)"));
        System.out.println("Books: " + shelf.size());

        Map<Seat, String> booking = new HashMap<>();
        booking.put(new Seat('A', 3), "Rina");
        System.out.println("A3 belongs to " + booking.get(new Seat('A', 3)));

        Map<String, Integer> sorted = new TreeMap<>(Map.of("pear", 3, "apple", 5, "fig", 1));
        System.out.println("Sorted: " + sorted);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `Book.equals` প্রথমে `this == o` দেখে (সস্তা shortcut), তারপর pattern-matching `instanceof` দিয়ে নিশ্চিত হয় অন্য অবজেক্টটি
   `Book`, তারপর বইয়ের পরিচয় ঠিক করে এমন ফিল্ড তুলনা করে: ISBN।
2. `Book.hashCode` **একই ফিল্ড** ব্যবহার করে। `equals` যে ফিল্ড উপেক্ষা করে (যেমন `title`) সেটি `hashCode`-এ ব্যবহার করলে contract
   ভাঙে।
3. দুটি বইয়ের ISBN একই, তাই set শুধু প্রথমটি রাখে: `Books: 1`।
4. `record Seat(char row, int number)` একটি Java 16+ record। Compiler সব component থেকে `equals`, `hashCode` আর `toString`
   লিখে দেয়, তাই নতুন `Seat('A', 3)` বিদ্যমান map entry খুঁজে পায়।
5. `new TreeMap<>(Map.of(...))` একটি ক্রমহীন map-কে sorted map-এ কপি করে, প্রিন্ট হয় `{apple=5, fig=1, pear=3}`।

## আরেকটি উদাহরণ

একটি newsletter form একই email ঠিকানা ভিন্ন ভিন্নভাবে টাইপ করা অবস্থায় পায়। দোকান চায় প্রত্যেক মানুষ একবার, আর প্রতি শহর ও মাসের
অর্ডার গুনতে।

```java
import java.util.*;

record Email(String address) {
    Email {                                               // compact constructor: clean the value first
        address = address.strip().toLowerCase();
    }
}

record CityMonth(String city, String month) {}             // a key made of two values

public class Main {
    public static void main(String[] args) {
        String[] typed = {"Rina@Mail.com", " rina@mail.com ", "karim@mail.com"};
        Set<Email> subscribers = new LinkedHashSet<>();
        for (String text : typed) {
            if (!subscribers.add(new Email(text))) {
                System.out.println("duplicate: '" + text + "'");
            }
        }
        System.out.println(subscribers.size() + " subscribers");

        Map<CityMonth, Integer> orders = new LinkedHashMap<>();
        orders.merge(new CityMonth("Dhaka", "May"), 1, Integer::sum);
        orders.merge(new CityMonth("Sylhet", "May"), 1, Integer::sum);
        orders.merge(new CityMonth("Dhaka", "May"), 1, Integer::sum);
        System.out.println("Dhaka in May: " + orders.get(new CityMonth("Dhaka", "May")));
        System.out.println("keys: " + orders.size());
    }
}
```

এখানে নতুন যা আছে:

* Record-এর **compact constructor** ডেটা normalise করতে পারে, তাই `equals` আর `hashCode` পরিষ্কার করা মান তুলনা করে।
* আগে থেকে থাকা element-এর জন্য `add` `false` ফেরত দেয় - সস্তা একটি duplicate শনাক্তকারী।
* দুই component-এর record একটি নিরাপদ composite key। `city + "-" + month`-এর মতো স্ট্রিং জোড়া লাগাতে হয় না।
* প্রোগ্রামটি `duplicate: ' rina@mail.com '`, `2 subscribers`, `Dhaka in May: 2` আর `keys: 2` প্রিন্ট করে।

## সাধারণ ভুলগুলো

* **hashCode ছাড়া equals override করা** (বা উল্টোটা)। IntelliJ-র *Generate -> equals() and hashCode()* দুটো একসাথে লেখে -
  সেটি ব্যবহার করুন, বা record।
* **ভুল signature।** `public boolean equals(Book other)` override না করে *overload* করে; collection `equals(Object)` কল করে,
  এটি কখনো দেখেই না। সবসময় `@Override` দিন যাতে compiler ধরে।
* **Mutable key।** `HashSet`-এ রাখার পর `hashCode`-এ ব্যবহৃত ফিল্ড বদলালে অবজেক্টটি ভুল bucket-এ বসে থাকে এবং `contains` তার জন্য
  `false` দেয়। Immutable key বেছে নিন (final ফিল্ড, record, String)।
* **লুপের ভেতরে লিস্টের `contains`।** লিস্টটি একবার `HashSet`-এ বদলে নিলে O(n x m) হয়ে যায় O(n + m)।
* **`==` দিয়ে String তুলনা।** `equals` ব্যবহার করুন। দুটো স্ট্রিং string pool থেকে এলেই কেবল `==` কাকতালীয়ভাবে কাজ করে।
* **equals-এর সাথে অমিল Comparator সহ TreeSet।** `TreeSet` duplicate শনাক্ত করে `compareTo`/`compare` দিয়ে (`equals` নয়), তাই
  দুটি ভিন্ন অবজেক্টের তুলনা 0 দিলে একটি ধরা হয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **সমান নাকি একই।** `new String("hi")` দুবার তৈরি করে `==` আর `equals`-এর ফলাফল প্রিন্ট করুন। *প্রত্যাশিত:* `false` তারপর
   `true`।
2. **Record key।** `record Id(int value) {}` ঘোষণা করে `new Id(1)`, `new Id(1)` আর `new Id(2)` একটি `HashSet`-এ যোগ করে তার size
   প্রিন্ট করুন। *প্রত্যাশিত:* `2`।
3. **সাধারণ ক্লাস।** অনুশীলন 2-এর record-এর বদলে `equals` বা `hashCode` ছাড়া একটি সাধারণ ক্লাস দিন এবং আবার size প্রিন্ট করুন।
   *প্রত্যাশিত:* `3`। তারপর দুটো মেথড যোগ করে `2`-এ ফিরে যান।

কোনো set বা map কোনো অবজেক্ট "খুঁজে পাচ্ছে না" হলে `equals`, `hashCode` এবং key বদলেছে কি না দেখুন।

## ছোট অ্যাসাইনমেন্ট

`sku`, `name` আর `price` সহ একটি `Product` ক্লাস লিখুন। কোন ফিল্ড(গুলো) পরিচয় ঠিক করবে তা স্থির করে হাতে `equals` ও `hashCode`
implement করুন। একটি `HashSet`-এ তিনটি product রাখুন, যার দুটির SKU একই, এবং size প্রিন্ট করুন। এরপর `Product`-কে `record`
হিসেবে আবার লিখুন এবং লক্ষ্য করুন এখন *সব* ফিল্ড সমতায় অংশ নেয় - আপনার দোকান কি তা-ই চায়? শেষে একটি mutable key `HashSet`-এ
রাখুন, key-র ফিল্ড বদলান, আর আগে ও পরে `contains` প্রিন্ট করে নিজের চোখে বাগটি দেখুন।

## সারসংক্ষেপ

* প্রশ্ন করে বাছুন: key দিয়ে খোঁজা? -> Map। অনন্য? -> Set। নাহলে List। তারপর ক্রম বাছুন: hash, linked বা tree।
* Hash-ভিত্তিক collection `hashCode` দিয়ে bucket খোঁজে এবং `equals` দিয়ে মিল নিশ্চিত করে।
* সমান অবজেক্টের hash code সমান হতেই হবে; সবসময় দুটোই একই ফিল্ড দিয়ে override করুন, আর `@Override` দিন।
* Record বিনা পরিশ্রমে সঠিক `equals`/`hashCode` দেয়; key immutable হওয়া উচিত।
* পরের মডিউল: **Generics**, সেই `<T>` যা এই সব collection-কে type-safe করে।
