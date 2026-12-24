---
title: "List, Set আর Map"
objectives:
  - List, Set আর Map-এর পার্থক্য ব্যাখ্যা করতে পারা।
  - দৈনন্দিন কাজে ArrayList, HashSet, TreeSet, HashMap আর TreeMap ব্যবহার করা।
  - Collection-এর ওপর iterate করা এবং removeIf বা Iterator দিয়ে নিরাপদে element মোছা।
  - Implementation নয়, interface (List, Set, Map)-এর বিপরীতে প্রোগ্রাম লেখা।
quiz:
  - question: আজ যারা একটি page দেখেছে তাদের username রাখতে হবে, কোনো পুনরাবৃত্তি ছাড়া। কোন interface সবচেয়ে মানানসই?
    options: ["List", "Set", "Map", "Array"]
    explanation: Set প্রতিটি element-এর বড়জোর একটি কপি রাখে - ঠিক "পুনরাবৃত্তি নেই"।
  - question: এটি কী প্রিন্ট করে?
    explanation: List duplicate রাখে (size 3)। TreeSet সেটি ফেলে দেয় এবং বাকিগুলো sorted ক্রমে রাখে।
  - question: এটি কী প্রিন্ট করে?
    explanation: বিদ্যমান key দিয়ে put করলে পুরোনো value প্রতিস্থাপিত হয়। "ink" না থাকায় getOrDefault 0 ফেরত দেয়।
  - question: "`ArrayList<String> names = new ArrayList<>();`-এর চেয়ে `List<String> names = new ArrayList<>();` কেন ভালো?"
    options:
      - "দ্রুত চলে"
      - "বাকি কোড শুধু List contract-এর ওপর নির্ভর করে, তাই পরে implementation বদলানো যায়"
      - "ArrayList ভেরিয়েবলের type হিসেবে ব্যবহার করা যায় না"
      - "এটি লিস্টটিকে immutable করে"
    explanation: Interface-এর বিপরীতে প্রোগ্রাম লিখলে কোড নমনীয় থাকে; পরে LinkedList বা immutable list নিলেও আর কিছু বদলাতে হয় না।
  - question: nums নামের একটি ArrayList<Integer> থেকে সব ঋণাত্মক সংখ্যা ConcurrentModificationException-এর ঝুঁকি ছাড়া কোনটি মুছে দেয়?
    options:
      - "for (Integer n : nums) if (n < 0) nums.remove(n);"
      - "nums.removeIf(n -> n < 0);"
      - "nums.forEach(n -> { if (n < 0) nums.remove(n); });"
      - "for (int i = 0; i < nums.size(); i++) nums.clear();"
    explanation: removeIf নিজের iterator দিয়ে লিস্ট পার হয় এবং নিরাপদে মোছে। for-each বা forEach-এর ভেতরে মুছলে iterator-এর পায়ের নিচে লিস্ট বদলে যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: remove(1) index 1-এর element (মান 20) মোছে। remove(Integer.valueOf(10)) মান 10 মোছে।
  - question: প্রতিটি department-এর সব কর্মীর নাম রাখতে চান। কোন type সবচেয়ে মানানসই?
    options:
      - "List<String>"
      - "Set<String>"
      - "Map<String, List<String>>"
      - "Map<String, String>"
    explanation: Department হলো key এবং প্রতিটি key-এর অনেক নাম দরকার, তাই value নিজেই একটি collection। Map<String, String> প্রতি department-এ একটি মাত্র নাম রাখতে পারত।
exercise:
  prompt: >
    প্রোগ্রামটি স্পেস দিয়ে আলাদা করা tag-এর একটি লাইন পড়ে (যেমন `java spring java sql spring`)। এটি আলাদা tag-এর সংখ্যা এবং তারপর
    tag-গুলো বর্ণানুক্রমে প্রিন্ট করবে, যেমন `3 [java, spring, sql]`। এখন এটি List ব্যবহার করছে, তাই duplicate থেকে যাচ্ছে এবং
    ক্রমও ভুল। সঠিক collection দিয়ে ঠিক করুন।
  hint: কোন Set implementation তার element sorted রাখে?
---

## কেন এটা গুরুত্বপূর্ণ

অ্যারের আকার স্থির, আগেই ঠিক করে দিতে হয়। বাস্তব প্রোগ্রাম সেই সংখ্যা প্রায় কখনোই জানে না: আজ কটি অর্ডার আসবে, কতজন ছাত্র ভর্তি
হবে, একটি document-এ কত শব্দ। **Java Collections Framework** (`java.util` package) আপনাকে তৈরি ও ভালোভাবে পরীক্ষিত container
দেয়, যা প্রয়োজনমতো বাড়ে-কমে, এবং প্রোগ্রাম সারাক্ষণ যেসব প্রশ্ন করে তার উত্তর দেয়: "এই item কি আগে থেকেই আছে?", "এই key-এর value
কী?", "সবকিছু sorted ক্রমে দাও"।

আক্ষরিক অর্থে প্রতিটি Java চাকরিতে আপনি এই ক্লাসগুলো ব্যবহার করবেন। Spring controller `List<Dto>` ফেরত দেয়, cache হলো `Map`,
permission check হলো `Set`। কোনটি নিতে হবে তা জানা ইন্টারভিউয়ার প্রথম যেসব জিনিস যাচাই করেন তার একটি।

## সহজ ব্যাখ্যা

Collection-এর তিনটি প্রধান আকৃতি:

| Interface | যেভাবে ভাববেন | Duplicate? | ক্রম | সাধারণ implementation |
|---|---|---|---|---|
| `List<E>` | item-এর নম্বর দেওয়া সারি | অনুমোদিত | যোগ করার ক্রম, index দিয়ে access | `ArrayList` |
| `Set<E>` | অনন্য item-এর একটি থলে | অনুমোদিত নয় | implementation-নির্ভর | `HashSet`, `TreeSet`, `LinkedHashSet` |
| `Map<K, V>` | অভিধান: key -> value | key অনন্য, value পুনরাবৃত্ত হতে পারে | implementation-নির্ভর | `HashMap`, `TreeMap`, `LinkedHashMap` |

**Interface** (`List`, `Set`, `Map`) বলে আপনি *কী* করতে পারবেন। **Implementation** (`ArrayList`, `HashSet`...) ঠিক করে *কীভাবে*
জমা থাকবে। `<E>` অংশটি একটি type parameter: `List<String>` এমন লিস্ট যা শুধু String নেয়। (Generics লেসনে এটি শিখবেন।)

একই interface-এর implementation-গুলো ক্রম আর গতিতে ভিন্ন:

* `HashSet` / `HashMap` - সবচেয়ে দ্রুত lookup, **ক্রমের কোনো নিশ্চয়তা নেই**।
* `LinkedHashSet` / `LinkedHashMap` - যোগ করার ক্রম মনে রাখে।
* `TreeSet` / `TreeMap` - element **sorted** রাখে (natural order বা একটি `Comparator`)।

`List.of(...)`, `Set.of(...)` আর `Map.of(...)` (Java 9+) ছোট **immutable** collection বানায় - এতে `add` কল করলে
`UnsupportedOperationException` হয়। বিষয়বস্তু বদলাতে হলে `new ArrayList<>(List.of(...))`-এ মুড়ে নিন।

## বাস্তব জীবনের উপমা

* **List** হলো ব্যাংক কাউন্টারের সারি: মানুষ ক্রমানুসারে দাঁড়ায়, একই মানুষ (তাত্ত্বিকভাবে) দুবার দাঁড়াতে পারে, আর আপনি বলতে পারেন
  "সারির তৃতীয়জন"।
* **Set** হলো বিয়েবাড়ির গেটের অতিথি তালিকা: নাম হয় আছে, নয়তো নেই। "Rahim" দুবার লিখলে তাঁকে দুবার দাওয়াত দেওয়া হয় না।
* **Map** হলো ফোনের contact list: আপনি *নাম* (key) দিয়ে খুঁজে *নম্বর* (value) পান। বিদ্যমান নামে নতুন নম্বর save করলে পুরোনোটি
  মুছে যায়।

## ছবিতে ব্যাখ্যা

```text
 List<String>                 Set<String>              Map<String, Integer>
 index: 0      1      2       +--------------+         key        value
 +------+------+------+       |  dhaka       |         +--------+-------+
 |dhaka |khulna|dhaka |       |  khulna      |         | pen    |  10   |
 +------+------+------+       +--------------+         | ink    |   0   |
 ক্রম থাকে, dup চলে           duplicate নেই             | paper  |  250  |
                                                       +--------+-------+
                                                       key অনন্য
```

## কোড উদাহরণ

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        // List: ordered, duplicates allowed
        List<String> visits = new ArrayList<>();
        visits.add("Dhaka");
        visits.add("Khulna");
        visits.add("Dhaka");
        System.out.println("Visits: " + visits + " first=" + visits.get(0));

        // Set: unique cities, sorted because it is a TreeSet
        Set<String> cities = new TreeSet<>(visits);
        System.out.println("Cities: " + cities + " has Sylhet? " + cities.contains("Sylhet"));

        // Map: count visits per city, keep insertion order
        Map<String, Integer> counts = new LinkedHashMap<>();
        for (String city : visits) {
            counts.merge(city, 1, Integer::sum);
        }
        System.out.println("Counts: " + counts);

        for (Map.Entry<String, Integer> e : counts.entrySet()) {
            System.out.println(e.getKey() + " -> " + e.getValue());
        }

        // Safe removal while iterating
        List<Integer> scores = new ArrayList<>(List.of(88, 35, 92, 20, 75));
        scores.removeIf(s -> s < 40);
        System.out.println("Passing scores: " + scores);

        Iterator<Integer> it = scores.iterator();
        while (it.hasNext()) {
            if (it.next() > 90) {
                it.remove();             // the iterator's own remove is safe
            }
        }
        System.out.println("Without top score: " + scores);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `List<String> visits = new ArrayList<>();` - ভেরিয়েবলের type হলো interface `List`, অবজেক্টটি `ArrayList`। ফাঁকা `<>`
   (*diamond*) দিয়ে Java নিজেই `String` অনুমান করে।
2. `add` শেষে যোগ করে; `get(0)` index দিয়ে পড়ে। দ্বিতীয় "Dhaka"-টি থেকে যায়।
3. `new TreeSet<>(visits)` লিস্টটি একটি sorted set-এ কপি করে। Duplicate উধাও হয় এবং ফলাফল `[Dhaka, Khulna]` হিসেবে প্রিন্ট হয়।
   Set-এর ওপর `contains`-ই সেই প্রশ্ন যার জন্য set বানানো।
4. `counts.merge(city, 1, Integer::sum)` মানে: "key না থাকলে 1 রাখো, নাহলে পুরোনো value-র সাথে 1 যোগ করো"। এটি চিরাচরিত
   `if (map.containsKey(k)) ... else ...`-এর জায়গা নেয়।
5. `entrySet()` key আর value একসাথে দেয় - map-এর ওপর লুপ চালানোর দক্ষ উপায়।
6. `removeIf(s -> s < 40)` শর্ত মেলা প্রতিটি element নিরাপদে মোছে।
7. স্পষ্ট `Iterator` লুপটি দেখায় `removeIf` ভেতরে কী করে: `it.remove()` iterator-এর এইমাত্র ফেরত দেওয়া element মোছে, আর iterator
   সামঞ্জস্যপূর্ণ থাকে।

## আরেকটি উদাহরণ

একটি coaching centre-এ দুটি batch। প্রতি batch-এর ছাত্রতালিকা দরকার, আর জানতে চায় কে দুটোতেই যায় এবং মোট ভিন্ন ছাত্র কতজন।

```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        String[] rows = {"math:Rina", "math:Karim", "english:Sumi", "english:Rina", "math:Nadia"};

        Map<String, List<String>> batches = new TreeMap<>();    // batch name -> students
        for (String row : rows) {
            String[] parts = row.split(":");
            batches.computeIfAbsent(parts[0], key -> new ArrayList<>()).add(parts[1]);
        }
        System.out.println(batches);

        Set<String> both = new TreeSet<>(batches.get("math"));
        both.retainAll(batches.get("english"));                  // intersection
        System.out.println("In both: " + both);

        Set<String> all = new TreeSet<>(batches.get("math"));
        all.addAll(batches.get("english"));                      // union
        System.out.println("Students: " + all.size() + " " + all);

        Set<String> onlyMath = new TreeSet<>(batches.get("math"));
        onlyMath.removeAll(batches.get("english"));              // difference
        System.out.println("Only math: " + onlyMath);
    }
}
```

এখানে নতুন যা আছে:

* Map-এর value একটি collection হতে পারে। `computeIfAbsent` কোনো key প্রথমবার এলে লিস্ট তৈরি করে এবং প্রতিবার সেটি ফেরত দেয়, তাই
  সরাসরি `add` কল করা যায়।
* `retainAll`, `addAll` আর `removeAll` দেয় intersection, union আর difference।
* প্রতিটি operation নতুন একটি কপির ওপর কাজ করে, তাই মূল লিস্ট অক্ষত থাকে।
* আউটপুট: `{english=[Sumi, Rina], math=[Rina, Karim, Nadia]}`, `In both: [Rina]`,
  `Students: 4 [Karim, Nadia, Rina, Sumi]` আর `Only math: [Karim, Nadia]`।

## সাধারণ ভুলগুলো

* **for-each লুপের ভেতরে মোছা।** `for (String s : list) if (...) list.remove(s);` `ConcurrentModificationException` throw করে,
  কারণ আড়ালের iterator টের পায় তার অগোচরে লিস্ট বদলেছে। `removeIf` বা `Iterator.remove()` ব্যবহার করুন।
* **HashMap/HashSet ক্রম রাখবে ভাবা।** ছোট সংখ্যার ক্ষেত্রে `HashSet`-এর প্রিন্ট ক্রম sorted মনে হতে পারে, পরে বদলে যায়। ক্রম
  জরুরি হলে ভেবেচিন্তে `LinkedHash*` বা `Tree*` বেছে নিন।
* **`List<Integer>`-এ `list.remove(1)`।** এটি *index* 1-এর element মোছে, মান 1 নয়। মান দিয়ে মুছতে
  `list.remove(Integer.valueOf(1))` ব্যবহার করুন।
* **`List.of(...)` বদলানো।** Immutable factory `add`/`remove`-এ `UnsupportedOperationException` দেয়।
* **Key আছে ধরে নিয়ে `get` ব্যবহার।** না থাকা key-র জন্য `map.get("x")` `null` ফেরত দেয়, আর সেই `null` `int`-এ unbox করলে
  `NullPointerException` হয়। `getOrDefault` ব্যবহার করুন বা `containsKey` পরীক্ষা করুন।
* **সবখানে implementation type ঘোষণা।** মেথডের প্যারামিটার আর return type সাধারণত `List`, `Set` বা `Map` হওয়া উচিত,
  `ArrayList` নয়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **লিস্ট বাড়ান।** একটি `ArrayList`-এ `"a"`, `"b"`, `"a"` যোগ করে তার size প্রিন্ট করুন। *প্রত্যাশিত:* `3`।
2. **অনন্য অক্ষর।** `"banana"`-র প্রতিটি অক্ষর একটি `TreeSet<Character>`-এ যোগ করে set প্রিন্ট করুন। *প্রত্যাশিত:* `[a, b, n]`।
3. **শব্দ গুনুন।** `merge` দিয়ে `"to be or not to be"`-র শব্দগুলো একটি `TreeMap<String, Integer>`-এ গুনে map প্রিন্ট করুন।
   *প্রত্যাশিত:* `{be=2, not=1, or=1, to=2}`।

ক্লাস বেছে নেওয়ার আগে নিজেকে জিজ্ঞেস করুন: duplicate, ক্রম, নাকি key দিয়ে খোঁজা?

## ছোট অ্যাসাইনমেন্ট

একটি ছোট "class register" বানান। কিছু duplicate থাকা একটি hard-coded `List<String>` থেকে নাম পড়ুন। প্রিন্ট করুন: (1) মোট entry
সংখ্যা, (2) `TreeSet` দিয়ে বর্ণানুক্রমে অনন্য নামগুলো, (3) `Map<String, Integer>` আর `merge` দিয়ে প্রতিটি নাম কতবার এসেছে, এবং
(4) `removeIf` দিয়ে চার অক্ষরের ছোট সব নাম মোছার পরের লিস্ট। তারপর `TreeSet`-এর জায়গায় `HashSet` আর `LinkedHashSet` দিয়ে আবার
রান করুন এবং প্রিন্টের ক্রম কীভাবে বদলাল তা নিয়ে এক বাক্য লিখুন।

## সারসংক্ষেপ

* `List` = ক্রমযুক্ত, duplicate চলে; `Set` = অনন্য element; `Map` = অনন্য key থেকে value।
* `ArrayList`, `HashSet` আর `HashMap` দৈনন্দিন default; `Tree*` sorted রাখে, `LinkedHash*` যোগ করার ক্রম রাখে।
* ভেরিয়েবল ঘোষণা করুন interface type দিয়ে, implementation বেছে নিন ডান পাশে।
* for-each লুপের ভেতরে কখনো collection থেকে মুছবেন না - `removeIf` বা `Iterator.remove()` ব্যবহার করুন।
* পরের লেসন: কাজ অনুযায়ী সঠিক collection কীভাবে বাছবেন, এবং কেন `equals` ও `hashCode` ঠিক করে একটি `HashSet`-এ সত্যিই "duplicate"
  আছে কি না।
