---
title: "ফাইল হ্যান্ডলিং"
objectives:
  - "java.nio.file.Path এবং Files দিয়ে path নিয়ে কাজ করা।"
  - "স্পষ্ট charset দিয়ে টেক্সট ফাইল পড়া ও লেখা।"
  - "BufferedReader বা Files.lines দিয়ে বড় ফাইল লাইন ধরে ধরে প্রসেস করা।"
  - "try-with-resources দিয়ে নির্ভরযোগ্যভাবে resource বন্ধ করা এবং IOException সামলানো।"
quiz:
  - question: জাভায় ফাইল নিয়ে কাজ করার আধুনিক, সুপারিশকৃত API কোনটি?
    options: ["শুধু java.io.File", "java.nio.file.Path এবং Files", "System.in", "java.net.URL"]
    explanation: NIO.2 API (Java 7+) অবস্থানের জন্য Path আর অপারেশনের জন্য Files দেয়, যার error message java.io.File এর চেয়ে ভালো।
  - question: BufferedReader এর চারপাশে try-with-resources কেন ব্যবহার করবেন?
    options:
      - "এতে পড়া দ্রুত হয়"
      - "exception হলেও close() ডাকা নিশ্চিত হয়"
      - "এটি IOException কে RuntimeException এ বদলে দেয়"
      - "প্রতিটি reader এর জন্য compiler এটি বাধ্যতামূলক করে"
    explanation: try header এ ঘোষিত যেকোনো AutoCloseable স্বয়ংক্রিয়ভাবে, উল্টো ক্রমে বন্ধ হয় - ব্লকে যা-ই ঘটুক।
  - question: আপনাকে 4 GB এর একটি log ফাইল প্রসেস করতে হবে। কোন পদ্ধতি সবচেয়ে নিরাপদ?
    options: ["Files.readString(path)", "Files.readAllLines(path)", "Files.lines(path) অথবা একটি BufferedReader লুপ", "new String(Files.readAllBytes(path))"]
    explanation: প্রথম, দ্বিতীয় আর চতুর্থটি পুরো ফাইল মেমোরিতে তোলে। লাইন ধরে ধরে প্রসেস করলে মেমোরি খরচ কম থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: getFileName হলো শেষ অংশ, parent হলো reports/2025 যার শেষ অংশ 2025, আর path এ তিনটি নাম-অংশ আছে।
  - question: এটি কী প্রিন্ট করে?
    explanation: normalize() "uploads/.." জোড়াটি সরিয়ে দেয়, থাকে শুধু secret.txt, যা আর uploads এর ভেতরে নেই। path traversal আটকানোর এটাই যাচাই।
  - question: "একটি প্রোগ্রাম দশ লাইনের একটি ফাইলে কোনো বাড়তি option ছাড়া `Files.writeString(path, \"new\\n\")` ডাকল। এরপর ফাইলে কী থাকবে?"
    options:
      - "আগের দশ লাইন, তারপর new"
      - "শুধু new লাইনটি, কারণ পুরোনো বিষয়বস্তু প্রতিস্থাপিত হয়"
      - "আগে new, তারপর আগের দশ লাইন"
      - "কিছুই বদলাবে না, ফাইল আগে থেকে আছে বলে exception হবে"
    explanation: ডিফল্টভাবে writeString ফাইল তৈরি করে অথবা থাকা ফাইলকে খালি করে নতুন করে লেখে। শেষে যোগ করতে StandardOpenOption.APPEND ব্যবহার করুন।
exercise:
  prompt: >
    sandbox নিরাপদ রাখতে এই অনুশীলনে BufferedReader দিয়ে standard input থেকে "ফাইলের বিষয়বস্তু" পড়া হয় -
    `Files.newBufferedReader(path)` এর সাথেও আপনি হুবহু একই কোড লিখতেন। প্রতিটি লাইন `name,amount` (header ছাড়া CSV)।
    কিছু লাইন খালি বা ভাঙা। সঠিক row এর সংখ্যা আর মোট amount প্রিন্ট করুন, যেমন `rows=3 total=750`। খালি লাইন এবং যে
    লাইনের amount সংখ্যা নয় সেগুলো বাদ দিন। try-with-resources ব্যবহার করুন।
  hint: parts.length == 2 যাচাই করুন, Integer.parseInt কে try/catch NumberFormatException এ রাখুন, আর reader টি try ( ... ) এর ভেতরে রাখুন।
---

## কেন এটা গুরুত্বপূর্ণ

আগে হোক পরে হোক, প্রতিটি প্রোগ্রামই ফাইল ছোঁয়: accounts টিমের CSV export পড়া, দৈনিক রিপোর্ট লেখা, configuration লোড করা,
log এ যোগ করা, spreadsheet থেকে 50,000 ছাত্র import করা। ফাইলের কোডেই নতুনরা resource leak করে (ফাইল খোলা পড়ে থাকে
যতক্ষণ না OS আর খুলতে দেয় না), ভুল encoding দিয়ে বাংলা লেখা নষ্ট করে, কিংবা 4 GB ফাইল মেমোরিতে তুলে সার্ভার ক্র্যাশ
করায়। ঠিকভাবে করতে জ্ঞান লাগে অল্প, লাভ অনেক।

## সহজ ব্যাখ্যা

আধুনিক জাভার ফাইল হ্যান্ডলিং থাকে `java.nio.file` এ (NIO.2, Java 7+):

* **`Path`** - ফাইল *কোথায়* আছে। `Path.of("data", "students.csv")` অপারেটিং সিস্টেম অনুযায়ী সঠিক separator দিয়ে একটি
  path বানায় (Windows এ `\`, Linux এ `/`)। Path কেবল একটি ঠিকানা; ফাইলটি না-ও থাকতে পারে।
* **`Files`** - static method যেগুলো কাজ *করে*: `exists`, `createDirectories`, `readString`, `writeString`,
  `readAllLines`, `lines`, `newBufferedReader`, `newBufferedWriter`, `copy`, `move`, `delete`, `size`।
* **Charset** - ডিস্কের byte কেবল একটি encoding এর মাধ্যমেই অক্ষর হয়। সবসময় UTF-8 ব্যবহার করুন
  (`StandardCharsets.UTF_8`)। Java 18 থেকে UTF-8-ই ডিফল্ট charset, তবু স্পষ্ট করে লিখলে আপনার উদ্দেশ্য বোঝা যায় এবং
  পুরোনো JVM এ চলা কোডও সুরক্ষিত থাকে।
* **try-with-resources** - `try (var reader = ...) { ... }` exception হলেও reader স্বয়ংক্রিয়ভাবে বন্ধ করে।
* **`IOException`** - একটি checked exception: ডিস্ক ভরে যেতে পারে, ফাইল না থাকতে পারে (`NoSuchFileException`) বা lock
  করা থাকতে পারে। আপনাকে হয় এটি ধরতে হবে, নয়তো `throws IOException` ঘোষণা করতে হবে।

ছোট ফাইল? `Files.readString` / `Files.writeString`। বড় ফাইল? `BufferedReader` বা `Files.lines` দিয়ে **লাইন ধরে ধরে**
পড়ুন (`Files.lines` একটি lazy `Stream<String>` দেয়, সেটিও বন্ধ করতে হয়)।

## বাস্তব জীবনের উপমা

`Path` হলো কাগজে লেখা একটি রাস্তার ঠিকানা - লিখলেই বাড়ি তৈরি হয় না। `Files` হলো সেই courier যে সত্যিই সেখানে গিয়ে
ডেলিভারি দেয় বা নিয়ে আসে। `BufferedReader` হলো পুরো বই আগে ফটোকপি না করে লম্বা বইটি এক পাতা করে পড়া। আর
try-with-resources হলো লাইব্রেরির "বের হওয়ার সময় বই ফেরত দিন" নিয়ম, যা দরজা নিজেই কার্যকর করে: ভেতরে যা-ই ঘটুক, আপনি বই
হাতে নিয়ে বের হতে পারবেন না।

## ছবিতে ব্যাখ্যা

```text
 আপনার কোড         java.nio.file                 operating system
 +---------+     +-----------------------+      +-------------------+
 | Path.of | --> | Files.newBufferedReader| -->  | data/students.csv |
 +---------+     +-----------+-----------+      +-------------------+
                             |  bytes --(UTF-8 decoder)--> chars
                             v
                 readLine() "Rina,Dhaka,9"   একবারে এক লাইন
                             |
                 try-with-resources: শেষে close() সবসময় চলে
```

## কোড উদাহরণ

এই উদাহরণ ফোল্ডার ও ফাইল তৈরি করে, তাই ব্রাউজার sandbox এ এটি `norun`। আপনার IDE তে কপি করে সেখানে রান করুন।

```java norun
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.List;
import java.util.stream.Stream;

public class Main {
    public static void main(String[] args) {
        Path dir = Path.of("reports");
        Path file = dir.resolve("students.csv");

        try {
            Files.createDirectories(dir);                                   // no error if it exists
            Files.writeString(file, "name,city,score\nRina,Dhaka,88\nOmar,Khulna,72\n",
                    StandardCharsets.UTF_8);

            // 1. small file: read everything at once
            List<String> lines = Files.readAllLines(file, StandardCharsets.UTF_8);
            System.out.println("Lines: " + lines.size());

            // 2. large file: stream it lazily, and close the stream
            try (Stream<String> stream = Files.lines(file, StandardCharsets.UTF_8)) {
                double avg = stream.skip(1)                                 // skip the header
                        .mapToInt(l -> Integer.parseInt(l.split(",")[2]))
                        .average().orElse(0);
                System.out.println("Average score: " + avg);
            }

            // 3. append with a BufferedWriter
            try (BufferedWriter out = Files.newBufferedWriter(file, StandardCharsets.UTF_8,
                    StandardOpenOption.APPEND)) {
                out.write("Mim,Sylhet,95");
                out.newLine();
            }

            // 4. classic line-by-line loop
            try (BufferedReader in = Files.newBufferedReader(file, StandardCharsets.UTF_8)) {
                String line;
                while ((line = in.readLine()) != null) {
                    System.out.println("> " + line);
                }
            }
            System.out.println("Size: " + Files.size(file) + " bytes");
        } catch (NoSuchFileException e) {
            System.err.println("Missing file: " + e.getFile());
        } catch (IOException e) {
            System.err.println("I/O problem: " + e.getMessage());
        }
    }
}
```

Path নিজে কেবল একটি মান, তাই নিচের অংশটি যেকোনো জায়গায় চলে:

```java
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) {
        Path p = Path.of("reports", "2025", "march.csv");
        System.out.println(p.getFileName());
        System.out.println(p.getParent().getFileName());
        System.out.println(p.resolveSibling("april.csv").getFileName());
        System.out.println(p.toString().endsWith(".csv"));
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `dir.resolve("students.csv")` দুটি path নিরাপদে জোড়া দেয় - কখনো `+ "/" +` দিয়ে path জুড়বেন না।
2. `Files.createDirectories` ফোল্ডার ও অনুপস্থিত parent গুলো তৈরি করে, আর আগে থেকে থাকলে কিছুই করে না।
3. `Files.writeString` দেওয়া লেখা সহ UTF-8 এ ফাইল তৈরি করে (বা overwrite করে)।
4. `Files.readAllLines` একটি `List<String>` ফেরত দেয় - সুবিধাজনক, তবে পুরো ফাইল মেমোরিতে থাকে।
5. `Files.lines` একটি lazy stream দেয়। এটি একটি খোলা file handle ধরে রাখে, তাই এটি try-with-resources ব্লকে আছে।
   `skip(1)` header বাদ দেয়, বাকিটা সাধারণ stream কোড।
6. `StandardOpenOption.APPEND` overwrite না করে শেষে যোগ করে। `newLine()` প্ল্যাটফর্মের line separator লেখে।
7. `while ((line = in.readLine()) != null)` রীতিটি ফাইলের শেষ পর্যন্ত পড়ে, শেষে `readLine` `null` ফেরত দেয়।
8. সাধারণ `IOException` এর আগে নির্দিষ্ট `NoSuchFileException` ধরা হয়েছে - catch ব্লক নির্দিষ্ট থেকে সাধারণের দিকে যায়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে নিজের বানানো একটি ফাইল নিয়ে কাজ করেছিলাম। বাস্তবে খুব চেনা একটি কাজ অন্যরকম: **একটি ফোল্ডারে অনেক ফাইল
জমা হয়** (প্রতি শাখার একটি করে বিক্রির CSV), আর আপনাকে সেগুলো মিলিয়ে একটি রিপোর্ট বানাতে হবে, অর্ধেক-লেখা রিপোর্ট ফেলে না
রেখে। এর জন্যও আসল file system লাগে, তাই IDE তে রান করুন। এটি একটি temporary ফোল্ডার ব্যবহার করে, তাই আপনার প্রজেক্ট
অগোছালো হয় না।

```java norun
import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Stream;

public class Main {
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("sales");
        Files.writeString(dir.resolve("dhaka.csv"), "rice,5\noil,2\n");
        Files.writeString(dir.resolve("sylhet.csv"), "rice,3\ndal,4\n");
        Files.writeString(dir.resolve("notes.txt"), "not a sales file\n");

        List<Path> csvFiles;
        try (Stream<Path> entries = Files.list(dir)) {              // must be closed, like Files.lines
            csvFiles = entries.filter(p -> p.toString().endsWith(".csv")).sorted().toList();
        }

        Map<String, Integer> totals = new TreeMap<>();
        for (Path csv : csvFiles) {
            for (String line : Files.readAllLines(csv)) {
                String[] parts = line.split(",");
                totals.merge(parts[0], Integer.parseInt(parts[1]), Integer::sum);
            }
        }

        Path temp = dir.resolve("report.tmp");
        Files.write(temp, totals.entrySet().stream().map(e -> e.getKey() + "=" + e.getValue()).toList());
        Path report = Files.move(temp, dir.resolve("report.txt"), StandardCopyOption.REPLACE_EXISTING);

        System.out.println("Files read: " + csvFiles.size());
        System.out.println(Files.readAllLines(report));
        System.out.println("Temp left? " + Files.exists(temp));
    }
}
```

এখানে নতুন যা আছে:

* `Files.list` একটি ফোল্ডারের এন্ট্রিগুলো lazy stream হিসেবে দেয়। filter শুধু `.csv` ফাইল রাখে, তাই `notes.txt` বাদ পড়ে,
  আর `sorted()` ক্রমটি অনুমানযোগ্য করে।
* `Map.merge` আগে থেকে থাকা পণ্যের পরিমাণ যোগ করে, আর নতুন হলে ঢুকিয়ে দেয়।
* রিপোর্টটি আগে `report.tmp` এ লেখা হয়, তারপর **rename** করা হয়। লেখার মাঝখানে প্রোগ্রাম ক্র্যাশ করলেও পাঠক কখনো
  অর্ধেক-লেখা `report.txt` দেখে না।
* আউটপুট হলো `Files read: 2`, তারপর `[dal=4, oil=2, rice=8]`, তারপর `Temp left? false`।

## সাধারণ ভুলগুলো

* **stream/reader বন্ধ না করা।** Windows এ বন্ধ না করা ফাইল মোছা বা rename করা যায় না, আর যে সার্ভার handle leak করে
  সেটি একসময় "Too many open files" দিয়ে ব্যর্থ হয়। প্রতিবার try-with-resources ব্যবহার করুন।
* **প্ল্যাটফর্মের charset এর উপর ভরসা।** এক মেশিনে লেখা টেক্সট আরেক মেশিনে পড়লে `বাংলা` আবোলতাবোল হয়ে যায়।
  `StandardCharsets.UTF_8` স্পষ্ট করে দিন।
* **hard-code করা separator ও absolute path।** `"C:\\Users\\rina\\data.csv"` কেবল একটি ল্যাপটপে চলে। `Path.of(...)`,
  `resolve`, আর configure করা যায় এমন base directory থেকে relative path ব্যবহার করুন।
* **`readAllLines` দিয়ে বিশাল ফাইল পড়া।** বরং stream করুন।
* **`IOException` গিলে ফেলা।** খালি `catch` রিপোর্ট হারিয়ে যাওয়ার কারণটা লুকিয়ে রাখে। অন্তত বার্তা আর path টি log করুন।
* **Path traversal।** ইউজার ফাইলের নাম দিলে `base.resolve(userInput)` `../../` দিয়ে ফোল্ডারের বাইরে চলে যেতে পারে।
  ব্যবহারের আগে normalize করে `resolved.startsWith(base)` যাচাই করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথমটি Playground-এ চলে; বাকি দুটি ফাইল তৈরি করে বলে IDE লাগবে।

1. **path ভেঙে দেখুন।** `Path.of("home", "mim", "notes", "todo.txt")` এর ফাইলের নাম, parent এর ফাইলের নাম আর
   `getNameCount()` আলাদা আলাদা লাইনে প্রিন্ট করুন। *প্রত্যাশিত:* `todo.txt`, `notes`, `4`।
2. **লাইন গুনুন।** একটি ফাইলে `"one\ntwo\n\nfour\n"` লিখুন, তারপর try-with-resources এর ভেতরে `Files.lines` দিয়ে খালি নয়
   এমন লাইনগুলো গুনুন। *প্রত্যাশিত:* `3`।
3. **দুইবার append।** ফাইলটি থাকলে মুছে ফেলুন, তারপর
   `Files.writeString(path, "hello\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND)` দিয়ে দুইবার `hello` লাইনটি
   যোগ করুন এবং `Files.readAllLines(path)` প্রিন্ট করুন। *প্রত্যাশিত:* `[hello, hello]`, যতবারই প্রোগ্রামটি চালান।

যেখানে আশা করেছিলেন সেখানে ফাইল না পেলে `path.toAbsolutePath()` প্রিন্ট করুন - relative path গণনা হয় যে ফোল্ডার থেকে
প্রোগ্রামটি চালু করা হয়েছে সেখান থেকে।

## ছোট অ্যাসাইনমেন্ট

আপনার IDE তে এমন একটি প্রোগ্রাম লিখুন যা `scores.csv` পড়ে (header আর `name,subject,score` এর দশটি row দিয়ে নিজে বানান),
ভুল row গুলো বাদ দেয়, এবং বিষয়ভিত্তিক গড় স্কোর সহ `summary.txt` লেখে (একটি `Map` আর stream ব্যবহার করুন), বিষয় অনুযায়ী
সাজানো। এই অবস্থাগুলো স্পষ্ট বার্তা দিয়ে সামলান: ইনপুট ফাইল নেই, কোনো row তে কলাম কম, কোনো score সংখ্যা নয়। দুইবার রান
করে নিশ্চিত হন যে দ্বিতীয়বার `summary.txt` তে append না হয়ে overwrite হয়।

## সারসংক্ষেপ

* `Path` একটি অবস্থান বর্ণনা করে; `Files` অপারেশনগুলো করে।
* সবসময় UTF-8 উল্লেখ করুন এবং সবসময় try-with-resources দিয়ে resource বন্ধ করুন।
* ছোট ফাইল: `readString`/`writeString`। বড় ফাইল: `BufferedReader` বা `Files.lines`, লাইন ধরে ধরে।
* `IOException` checked - কাজের একটি বার্তা দিয়ে সামলান।
* পরের মডিউল: **Date and Time API**, কারণ আপনি যে ফাইল পড়বেন তার প্রায় প্রতিটিতেই একটি তারিখের কলাম থাকে।
