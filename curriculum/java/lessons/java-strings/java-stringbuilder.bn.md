---
title: Immutability, String Pool ও StringBuilder
objectives:
  - String-এর বেলায় immutability মানে কী এবং জাভা কেন এভাবে ডিজাইন করেছে তা ব্যাখ্যা করতে পারবেন।
  - String pool কী এবং literal কেন কখনো কখনো == দিয়ে সমান হয় তা বর্ণনা করতে পারবেন।
  - StringBuilder দিয়ে দক্ষভাবে টেক্সট গড়তে এবং String.join দিয়ে মান জুড়তে পারবেন।
  - text block (Java 15+) দিয়ে একাধিক লাইনের টেক্সট লিখতে পারবেন।
quiz:
  - question: এটি কী প্রিন্ট করবে?
    explanation: StringBuilder mutable - append একই অবজেক্টে "s" যোগ করে, তারপর insert ইনডেক্স 0-তে "two " বসায়।
  - question: এটি কী প্রিন্ট করবে?
    explanation: হুবহু একই literal একটিই pooled অবজেক্ট ভাগ করে, তাই a == b। new String আলাদা অবজেক্ট বানায়, তাই a == c false, যদিও বিষয়বস্তু সমান।
  - question: লুপের ভেতরে += দিয়ে লম্বা String বানানো ধীর কেন?
    options:
      - "লুপের ভেতরে += ব্যবহার করা নিষেধ"
      - "প্রতিটি += একেবারে নতুন একটি String বানায় এবং আগের সব অক্ষর তাতে কপি করে"
      - "String মাত্র 255টি অক্ষর রাখতে পারে"
      - "এটি ধীর নয়; JVM লুপটি সরিয়ে দেয়"
    explanation: String immutable বলে প্রতিটি += নতুন অবজেক্ট বানিয়ে এ পর্যন্ত সবকিছু কপি করে। n ধাপে মোটামুটি n-এর বর্গ সংখ্যক অক্ষর কপি হয়। StringBuilder একটি বাড়তে থাকা buffer-এ জুড়তে থাকে।
  - question: এটি কী প্রিন্ট করবে?
    explanation: String.join separator বসায় element-গুলোর মাঝখানে, শেষেরটির পরে নয়।
  - question: এটি কী প্রিন্ট করবে?
    explanation: delete(1, 4) ইনডেক্স 1 থেকে 3 (bcd) সরিয়ে রাখে "aef"; reverse সেটিকে করে "fea"।
  - question: দুটি StringBuilder অবজেক্টেই "hi" আছে। তাদের টেক্সট একই কি না যাচাইয়ের নির্ভরযোগ্য উপায় কোনটি?
    options:
      - "a == b"
      - "a.toString().equals(b.toString())"
      - "a.equals(b)"
      - "a.length() == b.length()"
    explanation: StringBuilder equals override করে না, তাই a.equals(b) == এর মতোই অবজেক্ট তুলনা করে। বদলে String দুটো তুলনা করুন।
exercise:
  prompt: >
    StringBuilder ব্যবহার করে 1 থেকে 5 পর্যন্ত সংখ্যা কমা দিয়ে আলাদা করে প্রিন্ট করুন - `1,2,3,4,5`। starter প্রতিটি
    সংখ্যার পরে কমা দেয়, শেষেরটির পরেও।
  hint: builder ফাঁকা না থাকলে (sb.length() > 0) তবেই সংখ্যার আগে কমা দিন, অথবা লুপের পরে sb.setLength(sb.length() - 1) দিয়ে শেষ অক্ষরটি কেটে ফেলুন।
---

## কেন এটা গুরুত্বপূর্ণ

আগের লেসনে দেখেছেন, শুধু `s.trim();` কিছুই করে না। এটি সবাইকে একবার অবাক করে, আর এর কারণ - **immutability** - আরও কয়েকটি
বিষয় ব্যাখ্যা করে: String-এ `==` কেন কখনো কখনো কাজ করছে *বলে মনে হয়*, লুপে `+=` দিয়ে report বানালে প্রোগ্রাম কেন হামাগুড়ি
দিতে পারে, আর String কেন thread-দের মধ্যে ভাগ করা ও `HashMap`-এর key হিসেবে ব্যবহার করা নিরাপদ। CSV ফাইল, SQL statement,
HTML ইমেইল আর log লাইন তৈরি করা রোজকার কাজ, আর সেগুলো `StringBuilder` দিয়ে করাই শুধু-চলে কোড আর দ্রুত কোডের পার্থক্য।

## সহজ ব্যাখ্যা

**Immutable** মানে "তৈরি হওয়ার পর আর বদলানো যায় না"। একটি `String` অবজেক্টের অক্ষরগুলো চিরকালের জন্য স্থির।
`toUpperCase()` বা `replace()`-এর মতো মেথড একটি **নতুন** String বানিয়ে ফেরত দেয়। `s = s + "!";` লিখলে পুরোনো String বদলায়
না: নতুন একটি তৈরি হয় এবং `s` ভেরিয়েবলটি সেটিকে নির্দেশ করে। পুরোনো অবজেক্টটি আর কেউ ব্যবহার না করলে একসময়
garbage-collect হয়ে যায়।

জাভার ডিজাইনাররা কেন এটা বেছে নিলেন?

* **নিরাপত্তা** - কোনো মেথডে পাঠানো String আপনার অগোচরে বদলে ফেলা যায় না (ভাবুন file path, ব্যবহারকারীর নাম, security layer
  যে পাসওয়ার্ড যাচাই করে)।
* **ভাগাভাগি** - কেউ বদলাতে পারে না বলে অনেক ভেরিয়েবল নিশ্চিন্তে একই String অবজেক্ট ভাগ করতে পারে।
* **Hashing** - String-এর hash code কখনো বদলায় না, তাই `HashMap`-এর key হিসেবে এটি নির্ভরযোগ্য।

**String pool।** আপনার কোডে লেখা String *literal* (`"java"`) রাখা হয় **String pool** নামের একটি বিশেষ জায়গায়। একই literal
দুবার থাকলে দুটো ভেরিয়েবল *একই* pooled অবজেক্ট পায়, তাই `a == b` ঘটনাচক্রে `true` হয়। রানটাইমে তৈরি String -
`new String(...)` দিয়ে, ইনপুট পড়ে, বা ভেরিয়েবল জুড়ে - সাধারণত আলাদা অবজেক্ট, তাই `==` হয় `false`। এজন্যই `==` "আমার
টেস্টে কাজ করে কিন্তু production-এ করে না"। নিয়মটি সহজ: **সবসময় `equals` ব্যবহার করুন**।

**StringBuilder** হলো String-এর mutable জ্ঞাতিভাই। এর ভেতরে অক্ষরের একটি বাড়তে পারে এমন buffer থাকে:

| মেথড | কাজ |
|---|---|
| `append(x)` | শেষে টেক্সট/সংখ্যা/char যোগ করে (একই builder ফেরত দেয়, তাই কল chain করা যায়) |
| `insert(i, x)` | ইনডেক্স `i`-তে বসায় |
| `deleteCharAt(i)` / `delete(b, e)` | অক্ষর সরায় |
| `reverse()` | নিজের জায়গাতেই বিষয়বস্তু উল্টে দেয় |
| `setLength(n)` | `n` অক্ষরে কেটে ছোট করে (`setLength(0)` খালি করে) |
| `length()` / `toString()` | বর্তমান আকার / একটি immutable String কপি |

লুপে টেক্সট গড়ার সময় `StringBuilder` ব্যবহার করুন। একটি expression-এ হাতেগোনা কয়েকটা `+` থাকলে সাধারণ জোড়াই ঠিক আছে -
compiler আগে থেকেই সেটি optimise করে।

**মান জোড়া।** `String.join(", ", "a", "b", "c")` বা `String.join(", ", list)` element-গুলোর *মাঝখানে* separator বসায়, ফলে
"শেষে বাড়তি কমা" সমস্যা থাকে না।

**Text block (Java 15+)।** JSON, SQL বা HTML-এর মতো একাধিক লাইনের টেক্সটের জন্য তিনটি করে double quote ব্যবহার করুন:

```java norun
String json = """
    {
      "name": "Rina",
      "track": "java"
    }
    """;
```

সব লাইনে সাধারণ যে indentation থাকে তা আপনাআপনি বাদ যায়, আর `\n` বা escape করা quote লাগে না।

## বাস্তব জীবনের উপমা

`String` হলো ছাপিয়ে laminate করা সার্টিফিকেট - কেউ তা বদলাতে পারে না, আর সে কারণেই সবাই একে বিশ্বাস করে এবং আপনি *একই*
সার্টিফিকেটের কপি নিশ্চিন্তে বিলাতে পারেন। String pool হলো অফিসের standard template-এর শেয়ার করা ফোল্ডার: "Welcome" চিঠি
যে-ই চায়, ঠিক একই কাগজটি পায়। `StringBuilder` হলো whiteboard: একই বোর্ডে লিখছেন, মুছছেন, মাঝে ঢোকাচ্ছেন, আর দেখতে ঠিক
হলে একটি ছবি তুলে রাখছেন (`toString()`) - সেই ছবিটি আবার laminate করা সার্টিফিকেট।

## ছবিতে ব্যাখ্যা

```text
 String s = "Hi";   s = s + "!";             StringBuilder sb = new StringBuilder("Hi");
                                              sb.append("!");
 before:  s ---> [ "Hi" ]                     sb ---> [ H i _ _ _ _ _ _ ]  (buffer with spare room)
 after:   s ---> [ "Hi!" ]  (NEW object)      sb ---> [ H i ! _ _ _ _ _ ]  (SAME object, changed)
              [ "Hi" ]  (old, unchanged, garbage later)

 String pool:  "java" <--- a
                     <--- b        a == b   (same pooled literal)
 heap:         "java" <--- c       a != c   (new String("java"))
```

## কোড উদাহরণ

```java
public class Main {
    public static void main(String[] args) {
        // 1. Immutability
        String city = "dhaka";
        city.toUpperCase();                     // result thrown away
        System.out.println(city);               // still lower case
        city = city.toUpperCase();              // keep the new String
        System.out.println(city);

        // 2. String pool
        String a = "java";
        String b = "java";
        String c = new String("java");
        System.out.println("a == b: " + (a == b) + ", a == c: " + (a == c) + ", equals: " + a.equals(c));

        // 3. Building a receipt with StringBuilder
        String[] items = {"Rice", "Lentils", "Oil"};
        int[] prices = {420, 160, 310};
        StringBuilder receipt = new StringBuilder();
        int total = 0;
        for (int i = 0; i < items.length; i++) {
            receipt.append(i + 1).append(". ").append(items[i])
                   .append(" - ").append(prices[i]).append(" tk\n");
            total += prices[i];
        }
        receipt.append("TOTAL: ").append(total).append(" tk");
        System.out.println(receipt);

        // 4. Reverse and edit in place
        StringBuilder word = new StringBuilder("stressed");
        System.out.println(word.reverse());

        // 5. Joining and text blocks
        System.out.println(String.join(", ", items));
        String sql = """
            SELECT name, price
            FROM product
            WHERE price > 200
            """;
        System.out.print(sql);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `city.toUpperCase();` `"DHAKA"` বানায়, কিন্তু কেউ সেটি রাখে না, তাই `city` এখনও প্রিন্ট করে `dhaka`। ফলটি assign করলেই
   ঠিক হয়।
2. `a` আর `b` একই literal, তাই একটি pooled অবজেক্ট ভাগ করে (`a == b` হলো `true`)। `c` নতুন অবজেক্ট, তাই `a == c` হলো
   `false`, আর `equals` হলো `true`।
3. একটিমাত্র `StringBuilder` পুরো রসিদ জমা করে। `append` builder-টিকেই ফেরত দেয় বলে chain করে কল করা যায়। builder প্রিন্ট
   করলে তার `toString()` নিজে থেকেই কল হয়।
4. `reverse()` builder-কে নিজের জায়গাতেই বদলায়: `stressed` হয়ে যায় `desserts`।
5. `String.join` শুধু আইটেমগুলোর মাঝে `", "` বসায়: `Rice, Lentils, Oil`।
6. text block লাইন ভাঙাগুলো রাখে আর সব লাইনের সাধারণ indentation সরিয়ে দেয়। এটি নতুন লাইন দিয়ে শেষ হয়, তাই আমরা
   `println`-এর বদলে `print` ব্যবহার করি।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি রসিদ বানানো হয়েছিল। এবারেরটি পরপর থাকা একই অক্ষরকে **সংকুচিত** করে (`aaaabbb` হয়ে যায় `a4b3`), যা
ইন্টারভিউয়ের পরিচিত অনুশীলন, আর palindrome যাচাই করতে একই builder বারবার ব্যবহার করে।

```java
public class Main {

    static String compress(String text) {
        StringBuilder out = new StringBuilder();
        int count = 1;
        for (int i = 0; i < text.length(); i++) {
            boolean lastOfRun = i == text.length() - 1 || text.charAt(i) != text.charAt(i + 1);
            if (lastOfRun) {
                out.append(text.charAt(i)).append(count);
                count = 1;
            } else {
                count++;
            }
        }
        return out.toString();
    }

    public static void main(String[] args) {
        System.out.println(compress("aaaabccddd"));
        System.out.println("[" + compress("") + "]");

        StringBuilder sb = new StringBuilder();
        String[] words = {"madam", "java"};
        for (String word : words) {
            sb.setLength(0);                          // empty the builder and reuse it
            sb.append(word).reverse();
            System.out.println(word + " palindrome? " + word.equals(sb.toString()));
        }
    }
}
```

এখানে নতুন যা আছে:

* **এক অক্ষর সামনে তাকানো।** একটি run শেষ হয় শেষ ইনডেক্সে, অথবা যেখানে পরের অক্ষরটি আলাদা। `||`-এর short-circuit
  `charAt(i + 1)`-কে সীমার বাইরে যেতে দেয় না।
* **ফাঁকা String** বাড়তি কোড ছাড়াই কাজ করে: লুপ শূন্যবার চলে, তাই দ্বিতীয় লাইন `[]`।
* **`setLength(0)`** builder খালি করে, ফলে প্রতিটি শব্দের জন্য নতুন builder বানাতে হয় না।
* **আউটপুট:** `a4b1c2d3`, `[]`, `madam palindrome? true` এবং `java palindrome? false`।

## সাধারণ ভুলগুলো

* **ফল ব্যবহার না করে String মেথড কল করা।** `s.replace("a", "b");` - ফলটি assign করুন।
* **"টেস্টে কাজ করেছে" বলে `==`-এ ভরসা।** কাজ করেছিল শুধু দুটো মানই pooled literal ছিল বলে।
* **বড় লুপে `+=` ব্যবহার।** 100,000 iteration-এ সেটা শত কোটি অক্ষর কপি। `StringBuilder` ব্যবহার করুন।
* **`equals` দিয়ে StringBuilder তুলনা।** `StringBuilder` `equals` override করে না; `sb.toString().equals(...)` দিয়ে তুলনা
  করুন অথবা `sb.compareTo(other)` (Java 11+) ব্যবহার করুন।
* **শেষে বাড়তি separator।** `String.join` ব্যবহার করুন, অথবা builder ফাঁকা না থাকলে তবেই separator যোগ করুন।
* **text block-এ ভুল indentation।** শেষের `"""` কোথায় আছে তার ওপর নির্ভর করে কতটুকু indentation সরবে। সেটিকে বিষয়বস্তুর
  সঙ্গে সোজা রাখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখে প্রত্যাশিত ফলাফলের সঙ্গে মিলিয়ে দেখুন।

1. **আদ্যক্ষর।** অ্যারে `{"Abul", "Kalam", "Azad"}` থেকে `StringBuilder` দিয়ে আদ্যক্ষরগুলো বানান। *প্রত্যাশিত:* `AKA`।
2. **Separator।** একটিমাত্র মেথড কলে `{"a", "b", "c"}`-কে ` -> ` দিয়ে জুড়ুন। *প্রত্যাশিত:* `a -> b -> c`।
3. **ড্যাশ।** `"123456789"`-এর প্রতি তিন অঙ্কের পর একটি `-` বসান, শেষে কোনো ড্যাশ ছাড়া। *প্রত্যাশিত:* `123-456-789`।

debug করার সময় লুপের ভেতরে builder প্রিন্ট করুন - ধাপে ধাপে সেটিকে বড় হতে দেখবেন।

## ছোট অ্যাসাইনমেন্ট

1. `static String stars(int n)` নামে একটি মেথড লিখুন, যা `StringBuilder` দিয়ে `n`টি তারার একটি লাইন ফেরত দেয় (তারপর
   `"*".repeat(n)`-এর সঙ্গে তুলনা করুন)।
2. `StringBuilder` দিয়ে তিনজন শিক্ষার্থী ও তাদের নম্বরের একটি ছোট HTML table বানান, প্রতি শিক্ষার্থীর জন্য একটি `<tr>`, এবং
   প্রিন্ট করুন।
3. পার্থক্যটা নিজে মেপে দেখুন: 50,000টি `"x"` অক্ষরের একটি String একবার `+=` দিয়ে এবং একবার `StringBuilder` দিয়ে বানান,
   আর দুটোর জন্য `System.currentTimeMillis()`-এর ব্যবধান প্রিন্ট করুন। (এটি আপনার নিজের মেশিনে চালান, কোনো দ্রুত online
   runner-এ নয়।)

## সারসংক্ষেপ

* String immutable: মেথডগুলো নতুন String ফেরত দেয়, তাই ফলটি assign করুন।
* একই literal String pool-এর একটি অবজেক্ট ভাগ করে - কিন্তু তুলনা সবসময় `equals` দিয়ে।
* ধাপে ধাপে টেক্সট গড়ার জন্য `StringBuilder` mutable ও দক্ষ (`append`, `insert`, `reverse`, `setLength`)।
* `String.join` element-গুলোর মাঝে separator বসায়; text block (`"""`, Java 15+) একাধিক লাইনের টেক্সট সামলায়।
* এরপর: আপনি "Java core" পর্ব পেরিয়ে ক্লাস ও অবজেক্ট দিয়ে object-oriented programming শুরু করবেন।
