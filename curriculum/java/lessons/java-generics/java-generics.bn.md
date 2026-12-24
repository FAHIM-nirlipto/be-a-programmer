---
title: Generics
objectives:
  - Type parameter কী এবং generics কেন cast ও ClassCastException দূর করে তা ব্যাখ্যা করা।
  - একটি generic ক্লাস আর একটি generic মেথড লেখা।
  - <T extends Comparable<T>>-এর মতো bounded type ব্যবহার করা।
  - Wildcard (? extends T, ? super T) পড়তে পারা এবং type erasure সম্পর্কে জানা।
quiz:
  - question: Raw List-এর তুলনায় List<String>-এর প্রধান সুবিধা কী?
    options:
      - "কম মেমোরি লাগে"
      - "Compiler String নয় এমন element প্রত্যাখ্যান করে এবং পড়ার সময় cast লাগে না"
      - "Runtime-এ দ্রুত"
      - "সরাসরি primitive রাখতে পারে"
    explanation: Generics type পরীক্ষাকে compile time-এ নিয়ে আসে। Element পড়লে সরাসরি String পাওয়া যায়, cast ছাড়াই।
  - question: কোন ঘোষণাটি compile হয় না?
    options: ["List<Integer> a = new ArrayList<>();", "List<int> b = new ArrayList<>();", "Map<String, List<Double>> c = new HashMap<>();", "Box<String> d = new Box<>(\"x\");"]
    explanation: Type argument অবশ্যই reference type হতে হবে। int-এর বদলে wrapper Integer ব্যবহার করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথম কলটি ফাঁকা লিস্টের জন্য fallback ফেরত দেয়; দ্বিতীয়টি T = Integer অনুমান করে প্রথম element ফেরত দেয়।
  - question: একটি মেথডকে List<Integer>, List<Double> আর List<Long> গ্রহণ করে যোগ করতে হবে। কোন প্যারামিটার type কাজ করে?
    options: ["List<Number>", "List<? extends Number>", "List<? super Number>", "List<Object>"]
    explanation: List<Integer> কোনো List<Number> নয়। ? extends Number wildcard পড়ার জন্য যেকোনো Number subtype-এর লিস্ট গ্রহণ করে।
  - question: Type erasure মানে কী?
    options:
      - "Generic type-এর তথ্য compiler যাচাই করে এবং bytecode থেকে বেশিরভাগই সরিয়ে দেওয়া হয়"
      - "JVM অব্যবহৃত generic ক্লাস মুছে ফেলে"
      - "Generic ভেরিয়েবল আগে garbage collect হয়"
      - "toString কল করলে type parameter মুছে যায়"
    explanation: Compile-এর পর List<String> আর List<Integer> দুটোই runtime-এ শুধু List, তাই আপনি new T() বা instanceof List<String> লিখতে পারেন না।
  - question: এটি কী প্রিন্ট করে?
    explanation: Type erasure-এর কারণে দুটো অবজেক্টই runtime-এ সাধারণ ArrayList। Type argument থাকে শুধু compiler-এর জন্য।
  - question: একটি মেথডকে caller-এর দেওয়া লিস্টে নতুন Integer মান রাখতে হবে। সবচেয়ে নমনীয় সঠিক প্যারামিটার type কোনটি?
    options: ["List<? extends Integer>", "List<? super Integer>", "List<?>", "List<Integer[]>"]
    explanation: লিস্টটি মান গ্রহণ (consume) করে, তাই super (PECS)। এটি List<Integer>, List<Number> আর List<Object> গ্রহণ করে। ? extends বা ? দিয়ে compiler add অনুমোদন করতে পারে না।
exercise:
  prompt: >
    `Box` ক্লাসটিকে generic করুন যাতে যেকোনো type রাখতে পারে। প্রোগ্রাম `Box[42] Box[hello]` প্রিন্ট করবে। `Box`-কে `Box<T>`
    বানান এবং `main` ঠিক করুন যাতে cast ছাড়াই compile হয়।
  hint: T type-এর ফিল্ডসহ class Box<T> ঘোষণা করুন, তারপর next হিসাব করে new Box<>(next) তৈরি করুন।
---

## কেন এটা গুরুত্বপূর্ণ

Java 5-এর আগে `List` সাধারণ `Object` রাখত। আপনি একটি `String` ঢোকাতেন, বের হতো `Object`, আর আবার cast করতে হতো। কেউ ভুল করে
লিস্টে একটি `Integer` ঢুকিয়ে রাখলে runtime-এ `ClassCastException` দিয়ে cast ফেটে যেত - সাধারণত যে লাইনে ভুল হয়েছিল সেখান থেকে
অনেক দূরে। **Generics** আপনাকে বলতে দেয় "এই লিস্টে String থাকে", তাই প্রোগ্রাম চলার আগেই *compiler* ভুল type প্রত্যাখ্যান করে।

প্রতিটি collection, প্রতিটি `Optional`, Spring-এর প্রতিটি `ResponseEntity<T>` আর `JpaRepository<User, Long>` generic। এটি ছাড়া
আধুনিক Java পড়াই যায় না।

## সহজ ব্যাখ্যা

**Type parameter** হলো angle bracket-এ লেখা একটি type-এর placeholder। `T` সাধারণ নাম ("Type"), element-এর জন্য `E`, key/value-র
জন্য `K`/`V`।

* `class Box<T>` - একটি **generic ক্লাস**। `Box<String>` আর `Box<Integer>` একই কোডের দুটি ব্যবহার।
* `static <T> T firstOr(List<T> list, T fallback)` - একটি **generic মেথড**। Return type-এর আগের `<T>` প্যারামিটারটি ঘোষণা করে;
  Java argument থেকে এটি *অনুমান* করে।
* `<T extends Comparable<T>>` - একটি **bounded type**: "যেকোনো T, যদি T-কে T-এর সাথে তুলনা করা যায়"। মেথডের ভেতরে আপনি
  `compareTo` কল করতে পারেন।

"সম্পর্কিত কোনো type-এর কোনো একটি লিস্ট" গ্রহণ করতে প্যারামিটারে wildcard ব্যবহার হয়:

* `List<? extends Number>` - *কোনো* Number subtype-এর লিস্ট। এখান থেকে Number **পড়া** যায়। (Producer)
* `List<? super Integer>` - এমন লিস্ট যা Integer গ্রহণ করে (`List<Number>` বা `List<Object>` হতে পারে)। এতে Integer **লেখা** যায়।
  (Consumer)

মনে রাখার কৌশল: **PECS** - *Producer Extends, Consumer Super*।

Generics শুধু **reference type** নিয়ে কাজ করে: `List<Integer>`, কখনো `List<int>` নয়। Java আপনার হয়ে নিজেই box আর unbox করে।

## বাস্তব জীবনের উপমা

Generic ক্লাস হলো দোকানে বিক্রি হওয়া টিফিন বক্সের মতো: সবার জন্য একই design, কিন্তু প্রত্যেক মালিক ঢাকনায় লিখে রাখেন ভেতরে কী
যাবে - "ভাত", "ফল"। ঢাকনায় "ফল" লেখা থাকলে স্কুলের ক্যান্টিন (compiler) তাতে স্যুপ ঢালতে রাজি হবে না, আর যে খুলবে সে চেখে না
দেখেই জানবে কী পাবে (কোনো casting নেই)।

## ছবিতে ব্যাখ্যা

```text
 Generics ছাড়া                            Generics সহ
 List  ---------------------------+       List<String> ----------------------+
 | "Rina" | 42 | "Karim" |        |       | "Rina" | "Karim" |               |
 +--------------------------------+       +----------------------------------+
 String s = (String) list.get(1);         list.add(42);   <-- compile error
            ^ রান করার সময় ClassCastException   String s = list.get(1);  <-- cast লাগে না
```

## কোড উদাহরণ

```java
import java.util.*;

class Pair<A, B> {
    private final A first;
    private final B second;

    Pair(A first, B second) {
        this.first = first;
        this.second = second;
    }

    A first() { return first; }
    B second() { return second; }

    @Override
    public String toString() { return "(" + first + ", " + second + ")"; }
}

public class Main {
    // generic method with a bound: T must be comparable to itself
    static <T extends Comparable<T>> T maxOf(List<T> items) {
        T best = items.get(0);
        for (T item : items) {
            if (item.compareTo(best) > 0) {
                best = item;
            }
        }
        return best;
    }

    // wildcard: accepts List<Integer>, List<Double>, ...
    static double sum(List<? extends Number> numbers) {
        double total = 0;
        for (Number n : numbers) {
            total += n.doubleValue();
        }
        return total;
    }

    public static void main(String[] args) {
        Pair<String, Integer> score = new Pair<>("Ayesha", 95);
        System.out.println(score + " -> " + score.first().toUpperCase());

        System.out.println(maxOf(List.of(3, 9, 4)));
        System.out.println(maxOf(List.of("pear", "apple", "zucchini")));

        System.out.println(sum(List.of(1, 2, 3)) + " " + sum(List.of(1.5, 2.5)));
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `class Pair<A, B>` দুটি type parameter ঘোষণা করে। ক্লাসের ভেতরে `A` আর `B` সাধারণ type-এর মতো ব্যবহার হয়।
2. `new Pair<>("Ayesha", 95)` - diamond ভেরিয়েবলের type থেকে `A = String`, `B = Integer` অনুমান করে।
3. Compiler জানে `first()` String ফেরত দেয়, তাই `score.first().toUpperCase()` cast ছাড়াই compile হয়।
4. `maxOf` একটি generic মেথড। `T extends Comparable<T>` bound-ই `item.compareTo(best)` অনুমোদন করে। Integer আর String দুটোই
   `Comparable` implement করে, তাই একই মেথড `9` আর `zucchini` খুঁজে পায়।
5. `sum(List<? extends Number>)` প্রতিটি element `Number` হিসেবে পড়ে `doubleValue()` কল করে। `List<Number>` type-এর প্যারামিটার
   `List<Integer>` গ্রহণ করত *না* - generics **invariant**।
6. আউটপুট: `(Ayesha, 95) -> AYESHA`, `9`, `zucchini`, `6.0 4.0`।

## আরেকটি উদাহরণ

একটি ছোট অ্যাপ user আর product মেমোরিতে রাখে। দুটোরই "save" আর "id দিয়ে খোঁজা" দরকার, তাই একটি generic repository দুটোর কাজ
করে। দ্বিতীয় একটি generic মেথড এক লিস্টের item আরও সাধারণ type-এর লিস্টে কপি করে।

```java
import java.util.*;

interface Identifiable {
    int id();
}

record User(int id, String name) implements Identifiable {}
record Product(int id, String title) implements Identifiable {}

class Repository<T extends Identifiable> {                // T must have an id()
    private final Map<Integer, T> rows = new LinkedHashMap<>();

    void save(T item) { rows.put(item.id(), item); }

    T find(int id) { return rows.get(id); }

    List<T> all() { return new ArrayList<>(rows.values()); }
}

public class Main {
    static <T> void copyInto(List<? extends T> source, List<? super T> target) {
        for (T item : source) {
            target.add(item);
        }
    }

    public static void main(String[] args) {
        Repository<User> users = new Repository<>();
        users.save(new User(1, "Rina"));
        users.save(new User(1, "Rina Akter"));            // same id: replaces
        Repository<Product> products = new Repository<>();
        products.save(new Product(7, "Keyboard"));

        System.out.println(users.find(1).name());
        System.out.println(products.find(7).title());

        List<Object> report = new ArrayList<>();
        copyInto(users.all(), report);
        copyInto(products.all(), report);
        System.out.println(report.size() + " rows");
    }
}
```

এখানে নতুন যা আছে:

* Bound আপনার নিজের interface-ও হতে পারে। `T extends Identifiable` বলেই `Repository`-র ভেতরে `item.id()` compile হয়।
* `find` user repository থেকে `User` আর product repository থেকে `Product` ফেরত দেয়, কোনো cast ছাড়াই।
* `copyInto` দুটো wildcard-ই ব্যবহার করে: source **produce** করে (`extends`), target **consume** করে (`super`)।
* প্রোগ্রামটি `Rina Akter`, `Keyboard` আর `2 rows` প্রিন্ট করে।

## সাধারণ ভুলগুলো

* **Raw type।** `List list = new ArrayList();` warning দিয়ে compile হয় এবং সব নিরাপত্তা ফেলে দেয়। সবসময় type argument (বা diamond
  `<>`) দিন।
* **Type argument হিসেবে primitive।** `List<int>` compile হয় না; `List<Integer>` ব্যবহার করুন। সাবধান, `null` Integer unbox করলে
  `NullPointerException` হয়।
* **`List<Integer>`-কে `List<Number>` ভাবা।** তা নয়। হলে আপনি Integer-এর লিস্টে `Double` ঢোকাতে পারতেন। শুধু পড়ার জন্য
  `List<? extends Number>` ব্যবহার করুন।
* **`new T()` বা `new T[10]`।** **Type erasure**-এর কারণে অনুমোদিত নয়: runtime-এ JVM আর জানে না `T` কী ছিল। বদলে
  `Supplier<T>` বা `Class<T>` পাঠান।
* **অতিরিক্ত generic কোড।** সবখানে `<T, U, V, W>` কোডকে অপাঠ্য করে তোলে। কোড সত্যিই অনেক type নিয়ে কাজ করলেই কেবল type parameter
  যোগ করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **Generic box।** Constructor আর `get()` সহ `class Holder<T>` লিখুন। এতে `"java"` রেখে cast ছাড়া মানটির length প্রিন্ট করুন।
   *প্রত্যাশিত:* `4`।
2. **Generic মেথড।** `static <T> T last(List<T> list)` লিখে `List.of(1, 2, 3)` দিয়ে কল করুন। *প্রত্যাশিত:* `3`।
3. **Bounded minimum।** `static <T extends Comparable<T>> T min(T a, T b)` লিখে `min("pear", "apple")` আর `min(8, 3)` প্রিন্ট
   করুন। *প্রত্যাশিত:* `apple` তারপর `3`।

ইচ্ছা করে ভুল type দিয়ে দেখুন, প্রোগ্রাম চলার আগেই compiler আপনাকে থামাবে।

## ছোট অ্যাসাইনমেন্ট

`ArrayList<T>`-এর ওপর `push`, `pop`, `peek` আর `isEmpty` সহ একটি generic ক্লাস `Stack<T>` লিখুন। একবার `String` দিয়ে (text editor-এর
undo history) এবং একবার `Integer` দিয়ে ব্যবহার করুন। তারপর একটি generic মেথড `static <T> void swap(List<T> list, int i, int j)`
এবং `static void addNumbers(List<? super Integer> target)` লিখুন যা 1, 2 আর 3 যোগ করে - একটি `List<Number>` আর একটি
`List<Object>` দিয়ে কল করুন এবং comment-এ ব্যাখ্যা করুন কেন সেখানে `List<? extends Integer>` কাজ করত না।

## সারসংক্ষেপ

* Generics type-কে angle bracket-এ রাখে, তাই compiler যাচাই করে এবং আপনাকে কখনো cast করতে হয় না।
* Generic ক্লাস (`Box<T>`), generic মেথড (`<T> T first(...)`) আর bound (`<T extends Comparable<T>>`) - এই তিনটি হাতিয়ারই
  সবচেয়ে বেশি লাগবে।
* Wildcard: পড়তে `? extends`, লিখতে `? super` (PECS)। Generics invariant।
* Type erasure runtime-এ type argument সরিয়ে দেয়, যা generics যে কয়েকটি কাজ পারে না তার ব্যাখ্যা।
* পরের মডিউল: **Streams**, যেখানে generics, collection আর lambda একসাথে মেলে।
