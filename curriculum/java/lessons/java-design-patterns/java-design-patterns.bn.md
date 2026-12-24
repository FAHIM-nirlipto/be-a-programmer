---
title: "দৈনন্দিন Spring কোডে design pattern"
objectives:
  - জাভা কোডে Strategy, Factory, Builder, Template Method, Observer, Adapter ও Singleton চিনতে পারা।
  - Library API-র বাস্তব চাহিদায় Strategy ও Builder প্রয়োগ করা।
  - Spring bean কেন হাতে লেখা singleton-এর জায়গা নেয় এবং Spring নিজে এই প্যাটার্নগুলো কীভাবে ব্যবহার করে তা ব্যাখ্যা করা।
  - কখন একটি প্যাটার্ন সাহায্য করে আর কখন তা over-engineering, তা বিচার করা।
quiz:
  - question: একটি মেথডে if/else-এর শিকল ক্রমেই লম্বা হচ্ছে, যা membership type অনুযায়ী fee-এর সূত্র বেছে নেয়। কোন প্যাটার্ন সবচেয়ে মানানসই?
    options: ["Singleton", "Strategy", "Builder", "Adapter"]
    explanation: প্রতিটি সূত্র হয়ে যায় একটি interface-এর পেছনের একটি strategy object; নতুন type মানে নতুন ক্লাস যোগ করা, শিকল সম্পাদনা নয়।
  - question: Spring developer-রা কেন ক্লাসিক Singleton প্যাটার্ন (private constructor + static getInstance()) কদাচিৎ লেখেন?
    options:
      - "Java 21-এ singleton নিষিদ্ধ"
      - "Spring bean ডিফল্টভাবেই singleton, এবং static getInstance() কলের মতো না হয়ে এগুলো inject করা যায় ও টেস্টে বদলানো যায়"
      - "static মেথড ধীর"
      - "Spring private constructor-ওয়ালা ক্লাস লোড করতে পারে না"
    explanation: container একটিমাত্র instance পরিচালনা করে, তাই hard-wired static access ছাড়াই একটি object পান।
  - question: Spring-এর কোন feature Observer প্যাটার্নের একটি implementation?
    options: ["@Transactional", "ApplicationEventPublisher with @EventListener", "@Value", "JpaRepository"]
    explanation: publisher একটি event ঘোষণা করে; যত listener-ই থাকুক সাড়া দেয়, publisher তাদের চেনেই না।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: ফাংশনের একটি map হলো হালকা ধরনের Strategy registry - key দিয়ে algorithm বাছাই হয়।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: >
      প্রতিটি ফাংশন আগেরটির ফলাফলের উপর কাজ করে: trim, তারপর বড় হাতের অক্ষর, তারপর বন্ধনী যোগ। এক interface-এর পেছনের
      ছোট ছোট ধাপ ইচ্ছেমতো জোড়া যায় - Strategy ও Decorator-এর মূল ভাবনা এটাই।
  - question: একটি টিম এমন একটি discount rule-এর চারপাশে factory, interface ও abstract class যোগ করল, যার দুই বছর ধরে ঠিক একটিই সূত্র আছে। code review-তে সবচেয়ে ভালো মন্তব্য কোনটি?
    options:
      - "ভালো, প্রতিটি ক্লাসের একটি factory দরকার"
      - "আপাতত একটি সাধারণ মেথড রাখুন, দ্বিতীয় সূত্র সত্যিই এলে তখন Strategy আনুন"
      - "সাথে একটি Singleton-ও যোগ করুন"
      - "rule-টি controller-এ সরিয়ে নিন"
    explanation: >
      সত্যিকারের বৈচিত্র্য থাকলেই একটি প্যাটার্ন নিজের দাম উসুল করে। না থাকলে বাড়তি type-গুলো শুধু পড়ার খরচ বাড়ায়।
exercise:
  prompt: >
    Spring-এর ApplicationEventPublisher যেভাবে কাজ করে সেভাবে Observer প্যাটার্ন implement করুন: একটি loan তৈরি হলে
    publisher অবশ্যই নিবন্ধিত প্রতিটি listener-কে নিবন্ধনের ক্রমে জানাবে। Starter কোড শুধু প্রথমটিকে জানায়, তাই
    statistics ও audit listener loan-টির খবরই পায় না। publish() ঠিক করুন।
  hint: "একটিমাত্র কলের জায়গায় লুপ বসান: for (LoanListener l : listeners) l.on(event);"
---

## কেন এটা গুরুত্বপূর্ণ

Design pattern হলো বারবার ফিরে আসা সমস্যার নাম দেওয়া, পরীক্ষিত সমাধান: "কয়েকটি algorithm থেকে একটি বেছে নাও", "অনেক
ঐচ্ছিক অংশওয়ালা একটি object বানাও", "সিস্টেমের কয়েকটি অংশকে জানাও যে কিছু একটা ঘটেছে"। নামগুলো জানলে সহকর্মীদের সাথে
একটি সাধারণ শব্দভাণ্ডার পান ("fee rule-গুলোকে strategy বানাই") এবং framework-এর কোড পড়তে সুবিধা হয় - Spring এই
প্যাটার্নগুলো দিয়েই গড়া। ইন্টারভিউয়াররা সবসময় এগুলো নিয়ে জিজ্ঞেস করেন, সাধারণত একটি মোচড় দিয়ে: "কোথায় ব্যবহার
করেছেন, আর কোথায় এটি বাড়াবাড়ি হতো?"

## সহজ ব্যাখ্যা

Spring backend-এ যে প্যাটার্নগুলো সবচেয়ে বেশি দেখবেন:

| প্যাটার্ন | কোন সমস্যার সমাধান | Library-র উদাহরণ |
|---|---|---|
| **Strategy** | একে অন্যের জায়গায় বসানো যায় এমন কয়েকটি algorithm | membership type অনুযায়ী late-fee policy |
| **Factory** | কোন concrete ক্লাস তৈরি হবে তা আড়াল করা | channel অনুযায়ী সঠিক `NotificationSender` বানানো |
| **Builder** | অনেক ঐচ্ছিক অংশওয়ালা object | ধাপে ধাপে একটি `Book` বা HTTP client বানানো |
| **Template Method** | algorithm-এর কাঠামো স্থির, ধাপগুলো বদলায় | import job: read -> validate -> save, ফাইলের ধরন অনুযায়ী আলাদা reader |
| **Observer** | একটি event অনেক পক্ষকে জানানো | "loan created" -> email, statistics, audit |
| **Adapter** | বেমানান একটি interface-কে মানানসই করা | বাইরের catalogue API-কে নিজের `BookCatalog` interface-এর পেছনে মোড়ানো |
| **Singleton** | ঠিক একটি instance | প্রতিটি ডিফল্ট Spring bean |

প্যাটার্ন হলো একটি **আকৃতি**, কোনো library নয়। এটি implement করেন interface ও ক্লাস দিয়ে - আর আধুনিক জাভায় প্রায়ই
lambda ও record দিয়ে।

## বাস্তব জীবনের উপমা

প্যাটার্ন হলো স্থাপত্যের প্রচলিত নির্মাণ উপাদানের মতো: খিলান, সিঁড়ি, ফায়ার এক্সিট। স্থপতি প্রতিটি বাড়ির জন্য তলা
ওঠার নতুন উপায় আবিষ্কার করেন না; বলেন "এখানে একটা সিঁড়ি", আর সবাই বুঝে যায়। তবে বাগানের একটি ছোট ছাউনিতে ফায়ার-এস্কেপ
সিঁড়ি লাগে না। সমস্যা সত্যিই থাকলে প্যাটার্ন সাহায্য করে; "যদি লাগে" ভেবে যোগ করলে সহজ একটি ছাউনি গোলকধাঁধা হয়ে যায়।

## ছবিতে ব্যাখ্যা

```text
 Strategy                          Observer (Spring events)
 LateFeeService                    LoanService --publishEvent(LoanCreated)--> ApplicationEventPublisher
   | ব্যবহার করে                                                            |        |        |
   v                                                                       v        v        v
 <<interface>> LateFeePolicy                                       ReminderListener  Stats  AuditListener
   ^         ^          ^                                          (LoanService এদের কাউকেই চেনে না)
 Standard  Student   FreeDays(3, 8)

 Builder                                     Adapter
 Book.builder().title(..).isbn(..).build()   OpenLibraryAdapter implements BookCatalog
                     একবার validate করে ^    ওদের JSON -> আমাদের BookMetadata-তে অনুবাদ করে
```

## কোড উদাহরণ

নিচের snippet-গুলোতে বাস্তব প্রজেক্টে প্রতিটি public type নিজের আলাদা ফাইলে থাকে; সংক্ষেপে বোঝাতে এখানে একসাথে দেখানো
হলো। Spring দিয়ে Strategy - প্রতিটি policy একটি bean, আর Spring সবগুলোকে bean-এর নাম key করে একটি map হিসেবে inject করে:

```java norun
package com.example.library.loan.fee;

import java.util.Map;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

public interface LateFeePolicy {
    long fee(long daysLate);
}

@Component("STANDARD")
class StandardFeePolicy implements LateFeePolicy {
    public long fee(long daysLate) { return Math.max(0, daysLate) * 10; }
}

@Component("STUDENT")
class StudentFeePolicy implements LateFeePolicy {
    public long fee(long daysLate) { return Math.min(100, Math.max(0, daysLate) * 5); }
}

@Service
public class LateFeeService {
    private final Map<String, LateFeePolicy> policies;     // {"STANDARD": ..., "STUDENT": ...}

    public LateFeeService(Map<String, LateFeePolicy> policies) {
        this.policies = policies;
    }

    public long feeFor(String membershipType, long daysLate) {
        LateFeePolicy policy = policies.get(membershipType);
        if (policy == null) throw new IllegalArgumentException("Unknown membership " + membershipType);
        return policy.fee(daysLate);
    }
}
```

Spring event দিয়ে Observer:

```java norun
package com.example.library.loan;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;

public record LoanCreated(Long loanId, String borrowerEmail) {}

@Service
class LoanService {
    private final LoanRepository loans;
    private final ApplicationEventPublisher events;

    LoanService(LoanRepository loans, ApplicationEventPublisher events) {
        this.loans = loans;
        this.events = events;
    }

    @Transactional
    public Loan borrow(Loan loan) {
        Loan saved = loans.save(loan);
        events.publishEvent(new LoanCreated(saved.getId(), saved.getBorrowerEmail()));
        return saved;
    }
}

@Component
class ReminderListener {
    @TransactionalEventListener          // runs only after the transaction committed successfully
    void on(LoanCreated event) {
        // schedule the reminder e-mail
    }
}
```

Adapter - বাইরের API-র আকৃতিকে আপনার কোডের বাইরে রাখুন:

```java norun
public interface BookCatalog {
    Optional<BookMetadata> findByIsbn(String isbn);
}

@Component
class OpenLibraryAdapter implements BookCatalog {
    private final RestClient client;

    OpenLibraryAdapter(RestClient.Builder builder) {
        this.client = builder.baseUrl("https://openlibrary.org").build();
    }

    @Override
    public Optional<BookMetadata> findByIsbn(String isbn) {
        OpenLibraryBook raw = client.get().uri("/isbn/{isbn}.json", isbn).retrieve().body(OpenLibraryBook.class);
        return Optional.ofNullable(raw).map(r -> new BookMetadata(isbn, r.title(), r.number_of_pages()));
    }

    record OpenLibraryBook(String title, Integer number_of_pages) {}   // their naming stays in here
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `LateFeePolicy` হলো strategy interface। প্রতিটি implementation একটি ছোট `@Component`, যার bean নাম membership
   type-এর সমান।
2. Spring `Map<String, LateFeePolicy>` inject করতে পারে: সে ওই type-এর সব bean জড়ো করে, bean নাম key করে।
   `SeniorFeePolicy` যোগ করা মানে একটি নতুন ক্লাস - `LateFeeService` কখনো বদলায় না (Open/Closed নীতি)।
3. `LoanService` একটি `LoanCreated` record publish করে এবং e-mail, statistics বা audit-এর কিছুই জানে না। একে না ছুঁয়ে
   listener যোগ বা বাদ দেওয়া যায়।
4. `@TransactionalEventListener` transaction commit হওয়া পর্যন্ত অপেক্ষা করে, তাই rollback হয়ে যাওয়া loan-এর জন্য
   কোনো reminder যায় না। সাধারণ `@EventListener` সাথে সাথে, transaction-এর ভেতরেই চলে।
5. adapter বাইরের JSON-এর আকৃতিকে (`number_of_pages`) আপনার নিজের record-এ অনুবাদ করে। provider বদলালে শুধু adapter
   বদলায় - আর টেস্টে একটি fake `BookCatalog` ব্যবহার করা যায়।
6. Spring-এর API-তে সবখানে Builder দেখা যায়: `RestClient.builder()`, `ResponseEntity.status(..).body(..)`,
   `Jwts.builder()`। Template Method থাকে `JdbcTemplate` ও `OncePerRequestFilter`-এ (JWT লেসনে আপনি তার
   `doFilterInternal` ধাপটি implement করেছিলেন)। প্রতিটি ডিফল্ট bean একটি Singleton - static field-এর বদলে container
   এটি পরিচালনা করে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে Strategy দিয়ে একটি algorithm বেছে নেওয়া হয়েছে। এবার ধাপে ধাপে বিশ্লেষণে শুধু নাম নেওয়া আরও দুটি
প্যাটার্ন একসাথে দেখুন: **Template Method** (একটি import job-এর স্থির কাঠামো) এবং **Factory** (ফাইলের নাম দেখে সঠিক
importer বাছাই)।

```java
import java.util.*;

public class Main {
    static abstract class Importer {
        final String run(List<String> lines) {                  // template method: the order never changes
            int saved = 0, skipped = 0;
            for (String line : lines) {
                String title = parseTitle(line);                // the step that varies
                if (title.isBlank()) skipped++; else saved++;
            }
            return "saved=" + saved + " skipped=" + skipped;
        }

        protected abstract String parseTitle(String line);
    }

    static class CsvImporter extends Importer {
        protected String parseTitle(String line) { return line.split(",", -1)[0].trim(); }
    }

    static class PipeImporter extends Importer {
        protected String parseTitle(String line) { return line.substring(line.indexOf('|') + 1).trim(); }
    }

    static Importer importerFor(String fileName) {              // factory: hides the concrete class
        if (fileName.endsWith(".csv")) return new CsvImporter();
        if (fileName.endsWith(".txt")) return new PipeImporter();
        throw new IllegalArgumentException("Unsupported file: " + fileName);
    }

    public static void main(String[] args) {
        System.out.println(importerFor("books.csv").run(List.of("Clean Code,2008", ",2001", "Refactoring,2018")));
        System.out.println(importerFor("books.txt").run(List.of("1|Effective Java", "2|")));
        try {
            importerFor("books.xml");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

এখানে নতুন যা আছে:

* `run` হলো `final`: subclass ধাপের ক্রম বদলাতে পারে না, শুধু `parseTitle` পূরণ করে।
* যে কল করছে সে কখনো `new CsvImporter()` লেখে না। নতুন ধরনের ফাইল মানে একটি নতুন subclass আর factory-তে একটি লাইন।
* আউটপুট `saved=2 skipped=1`, তারপর `saved=1 skipped=1`, তারপর `Unsupported file: books.xml`।
* Template Method ব্যবহার করে inheritance, Strategy ব্যবহার করে composition। শুধু একটি ধাপ বদলালে একটি ফাংশন
  (strategy) পাঠানো প্রায়ই হালকা সমাধান।

## সাধারণ ভুলগুলো

* **প্যাটার্ন শিকার করা।** একটি সূত্রের জন্য `FeeStrategyFactoryProvider` একটি `if`-এর চেয়ে খারাপ। দ্বিতীয় বা তৃতীয়
  রূপটি আসা পর্যন্ত অপেক্ষা করুন।
* Spring অ্যাপে **static state সহ হাতে লেখা singleton** - টেস্ট করা যায় না এবং container-এর চোখের আড়ালে থাকে।
* **মূল লজিকে Observer।** operation সঠিক হওয়ার জন্য যে ধাপ ঘটতেই হবে (loan সেভ করা), সেটি সরাসরি কল করুন। Event মানায়
  এমন side effect-এ, যা যোগ, বাদ বা দেরি করা যায়।
* **adaptee ফাঁস করা।** আপনার adapter থেকে বাইরের API-র DTO ফেরত দিলে এর উদ্দেশ্যই ব্যর্থ হয়।
* **thread-এর মধ্যে ভাগাভাগি করা mutable builder** - builder হলো অল্পক্ষণের একটি local object।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন।

1. **একটি importer যোগ করুন।** `.tsv` ফাইল সাপোর্ট করুন (title হলো tab দিয়ে আলাদা করা প্রথম মান)। *প্রত্যাশিত:*
   `importerFor("x.tsv").run(List.of("Dune\t1965"))` ফেরত দেয় `saved=1 skipped=0`।
2. **হাতে Builder।** `title`, `isbn` ও `year` সহ একটি `Book.Builder` লিখুন, যেখানে title না থাকলে `build()` exception
   থ্রো করে। *প্রত্যাশিত:* `title` বাদ দিলে আপনার বার্তাসহ একটি exception।
3. **প্যাটার্নের নাম বলুন।** `JdbcTemplate`, `ResponseEntity.ok()` ও `@EventListener` - প্রতিটি কোন প্যাটার্ন দেখায় এবং
   কেন, তা লিখুন। *প্রত্যাশিত:* Template Method, Builder বা factory method, এবং Observer।

কোনো প্যাটার্নের দিকে refactor করুন শুধু তখনই, যখন আঙুল দিয়ে দেখাতে পারবেন এটি কোন পরিবর্তনকে সস্তা করছে।

## ছোট অ্যাসাইনমেন্ট

আপনার Library API-তে: (1) late-fee হিসাবকে `Map` injection সহ Spring-পরিচালিত strategy-তে রূপ দিন; (2) `LoanCreated` ও
`LoanReturned` event publish করুন এবং প্রতিটি event-এর জন্য এক লাইন log লেখে এমন একটি `AuditListener` যোগ করুন;
(3) যেকোনো public book API-র (বা নকল একটির) জন্য `BookCatalog` interface-এর পেছনে একটি adapter লিখুন। প্রতিটির জন্য
README-তে এক বাক্যে লিখুন প্যাটার্নটি কোন পরিবর্তনকে সহজ করে।

## সারসংক্ষেপ

* প্যাটার্ন হলো নাম দেওয়া সমাধান: Strategy, Factory, Builder, Template Method, Observer, Adapter, Singleton।
* Spring-এ Strategy প্রায়ই "একটি interface-এর সব bean, Map বা List হিসেবে inject করা"; Observer হলো application event।
* Adapter বাইরের API-কে কিনারায় রাখে; builder ধাপে ধাপে বৈধ object বানায়।
* Spring bean হলো container-পরিচালিত singleton - static singleton-এর চেয়ে এগুলোই বেছে নিন।
* বৈচিত্র্যটি বাস্তব হলে তবেই প্যাটার্ন প্রয়োগ করুন, আগেভাগে নয়। এরপর: clean architecture দিয়ে পুরো codebase সাজানো।
