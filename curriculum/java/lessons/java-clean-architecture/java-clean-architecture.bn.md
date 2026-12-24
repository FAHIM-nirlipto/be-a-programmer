---
title: "Layered, Clean ও Hexagonal Architecture"
objectives:
  - ক্লাসিক layered architecture-এর সাথে clean/hexagonal (ports and adapters) architecture-এর তুলনা করা।
  - dependency rule প্রয়োগ করা - source code-এর dependency ভেতরের দিকে, domain-এর দিকে নির্দেশ করে।
  - একটি Spring Boot codebase-এ feature অনুযায়ী প্যাকেজ করে domain model, use case, port ও adapter আলাদা করা।
  - বাড়তি কাঠামো কখন লাভ দেয় তা ঠিক করা এবং ArchUnit-এর মতো টেস্ট দিয়ে তা বলবৎ রাখা।
quiz:
  - question: dependency rule কী বলে?
    options:
      - "প্রতিটি ক্লাসকে একটি interface-এর উপর নির্ভর করতে হবে"
      - "source code-এর dependency ভেতরের দিকে যায়: adapter নির্ভর করে application-এর উপর, application নির্ভর করে domain-এর উপর - উল্টোটা কখনো নয়"
      - "database layer হলো অ্যাপ্লিকেশনের কেন্দ্র"
      - "controller শুধু repository কল করতে পারে"
    explanation: domain ও use case-এর web, database বা framework-এর খুঁটিনাটি জানা চলবে না।
  - question: ports and adapters-এ port কী?
    options:
      - "একটি TCP port নম্বর"
      - "application core-এর মালিকানাধীন একটি interface, যা বলে তার কী দরকার (outbound) বা সে কী দেয় (inbound)"
      - "একটি Docker container"
      - "একটি Spring profile"
    explanation: "উদাহরণ: LoanRepositoryPort ঘোষণা করে core; একটি JPA adapter সেটি implement করে।"
  - question: পূর্ণ hexagonal architecture কখন সম্ভবত বাড়াবাড়ি?
    options:
      - "জটিল ব্যবসায়িক নিয়ম ও কয়েকটি integration সহ দীর্ঘজীবী একটি সিস্টেম"
      - "প্রায় কোনো ব্যবসায়িক লজিক নেই এমন ছোট একটি CRUD admin টুল"
      - "যে সিস্টেমকে database vendor বদলাতে হবে"
      - "অনেক নিয়মওয়ালা এমন domain যার দ্রুত unit test দরকার"
    explanation: বাড়তি layer ও mapping-এ খাটুনি লাগে; ব্যবসায়িক লজিক সমৃদ্ধ ও দীর্ঘজীবী হলে তবেই এর দাম ওঠে।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: system clock-এর বদলে ছোট একটি Clock port-এর উপর নির্ভর করলে সময়-নির্ভর নিয়ম টেস্ট করা যায়।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: >
      use case শুধু interface-টিকে (port) চেনে। আপনি যে adapter দেবেন সেটিই ব্যবহার হবে, তাই টেস্টে একটি fake দেওয়া যায়
      এবং আসল mail server ছোঁয়াই লাগে না।
  - question: product টিম এখন চায় REST API-র পাশাপাশি CSV upload থেকেও loan তৈরি হোক। ports-and-adapters ডিজাইনে আপনি কী যোগ করবেন?
    options:
      - "CSV reader-এর ভেতরে ধার নেওয়ার নিয়মগুলোর আরেকটি কপি"
      - "একটি নতুন inbound adapter, যা CSV পড়ে একই BorrowBookUseCase কল করে"
      - "domain ক্লাসে একটি CSV কলাম"
      - "একটি নতুন ডেটাবেস"
    explanation: >
      নিয়মগুলো এক জায়গাতেই থাকে। শুধু অ্যাপ্লিকেশনে ঢোকার পথটি নতুন, তাই যোগ হয় কেবল একটি adapter।
exercise:
  prompt: >
    OverdueReportUseCase সরাসরি system clock পড়ে, তাই এর ফলাফল প্রতিদিন বদলায় এবং টেস্ট করা যায় না। এর যে port দরকার
    তা যোগ করুন: use case-টি constructor-এর মাধ্যমে (LoanRepositoryPort-এর পাশে) একটি ClockPort গ্রহণ করবে এবং
    clock.today() ব্যবহার করবে। তারপর main-এ fixed clock-টি জুড়ে দিন যাতে রিপোর্ট নির্দিষ্ট (deterministic) হয়।
  hint: "একটি ClockPort field ও constructor প্যারামিটার যোগ করুন, LocalDate.now()-এর জায়গায় clock.today() বসান, এবং new OverdueReportUseCase(new InMemoryLoans(), fixedClock) কল করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

ছোট প্রজেক্ট যেকোনো কাঠামোতেই টিকে যায়। যে সিস্টেম বছরের পর বছর বাঁচে - প্রতি তিন মাসে নতুন নিয়ম, দ্বিতীয় একটি
ডেটাবেস, নতুন frontend, বাইরের payment provider - সেটি বদলযোগ্য থাকে কেবল তখনই, যখন ব্যবসায়িক নিয়মগুলো কারিগরি
খুঁটিনাটি থেকে সুরক্ষিত থাকে। Architecture হলো **কোন কোড কোথায় থাকবে এবং কে কার উপর নির্ভর করতে পারবে** সে বিষয়ে নেওয়া
সিদ্ধান্তগুলো। এখনই আপনাকে বড় সিস্টেম ডিজাইন করতে হবে না, তবে একটি পড়ে বুঝতে এবং trade-off ব্যাখ্যা করতে পারতে হবে:
প্রতিটি mid-level ইন্টারভিউয়ে এবং আপনার প্রথম সত্যিকারের feature-এর প্রথম code review-তে বিষয়টি আসে।

## সহজ ব্যাখ্যা

এই stage-এ আপনি যা বানিয়েছেন তা হলো **layered architecture**: `controller -> service -> repository -> database`।
প্রতিটি layer শুধু তার ঠিক নিচেরটিকে কল করে। এটি সহজ এবং অনেক CRUD অ্যাপ্লিকেশনের জন্য একদম ঠিক। দুর্বলতা হলো: service
layer সাধারণত persistence layer-এর (JPA entity, Spring Data interface) উপর নির্ভর করে, ফলে ব্যবসায়িক নিয়ম ডেটাবেস
প্রযুক্তির সাথে বাঁধা পড়ে।

**Clean architecture** ও **hexagonal architecture (ports and adapters)** একটি নিয়ম দিয়ে এটি ঠিক করে - **dependency
rule**: dependency নির্দেশ করে **ভেতরের দিকে**।

* **Domain** (কেন্দ্র): সাধারণ জাভায় entity ও নিয়ম - `Loan.isOverdue(today)`, "সর্বোচ্চ তিনটি সক্রিয় loan"। কোনো Spring,
  JPA বা HTTP নেই।
* **Application**: `BorrowBookUseCase`-এর মতো use case, যা domain-কে পরিচালনা করে। বাইরে থেকে তার যা দরকার তার জন্য সে
  **port** ঘোষণা করে - interface (`LoanRepositoryPort`, `ClockPort`, `NotificationPort`)।
* **Adapter** (বাইরে): web controller (inbound adapter) use case-কে কল করে; একটি JPA ক্লাস (outbound adapter) repository
  port-কে **implement** করে। framework থাকে এখানে।

adapter যেহেতু core-এর মালিকানাধীন একটি interface implement করে, তাই ডেটা বাইরের দিকে গেলেও তীরটি ভেতরের দিকে নির্দেশ
করে - এটাই dependency inversion। ছোট ছোট fake দিয়ে core টেস্ট করা যায়, আর PostgreSQL বদলানো বা message-queue দিয়ে ঢোকার
নতুন পথ যোগ করলেও নিয়মগুলোতে হাত পড়ে না।

সাথের একটি ব্যবহারিক ধারণা হলো **package by feature**: বিশাল `controllers/`, `services/`, `repositories/` ফোল্ডারের বদলে
উপরে থাকবে `book/`, `loan/`, `member/`, আর প্রতিটির ভেতরে নিজস্ব layer।

## বাস্তব জীবনের উপমা

একটি ল্যাপটপের কথা ভাবুন। motherboard (domain ও use case) কিছু **port** ঠিক করে দেয়: USB-C, HDMI, headphone jack। আপনি কোন
brand-এর monitor, mouse বা charger লাগাবেন তা সে জানে না, জানার দরকারও নেই - ওগুলো port-এ মানানসই **adapter**। motherboard
নতুন করে solder না করেই monitor বদলানো যায়। যে বাজে ডিজাইনের যন্ত্রে একটি নির্দিষ্ট keyboard সরাসরি circuit board-এ
জুড়ে দেওয়া, সেটি হলো JPA ক্লাস import করা ব্যবসায়িক নিয়মের সমতুল্য।

## ছবিতে ব্যাখ্যা

```text
          inbound adapters                   core                         outbound adapters
  ┌──────────────────────────┐   ┌────────────────────────────────┐   ┌───────────────────────────────┐
  │ LoanController (REST)    │──>│ application                    │   │ LoanJpaAdapter                │
  │ LoanCommandListener (MQ) │──>│  BorrowBookUseCase             │   │   implements LoanRepositoryPort│
  └──────────────────────────┘   │  ports: LoanRepositoryPort  <──┼───│ SystemClockAdapter            │
                                 │         ClockPort           <──┼───│   implements ClockPort        │
                                 │ domain                         │   │ SmtpNotificationAdapter       │
                                 │  Loan, Member, rules (no Spring)│   └───────────────────────────────┘
                                 └────────────────────────────────┘
        all arrows point INTO the core; the core imports nothing from the outer ring
```

## কোড উদাহরণ

loan feature-এর package বিন্যাস:

```text
com.example.library.loan
├── domain/        Loan.java, LoanPolicy.java                (plain Java)
├── application/   BorrowBookUseCase.java, port/LoanRepositoryPort.java, port/ClockPort.java
└── adapter/
    ├── web/          LoanController.java, BorrowRequest.java
    └── persistence/  LoanJpaEntity.java, LoanJpaRepository.java, LoanPersistenceAdapter.java
```

```java norun
// domain/Loan.java - no framework imports
package com.example.library.loan.domain;

import java.time.LocalDate;

public record Loan(Long id, Long bookId, String borrowerEmail, LocalDate loanedAt, LocalDate dueDate) {
    public static final int MAX_ACTIVE_LOANS = 3;

    public static Loan start(Long bookId, String borrowerEmail, LocalDate today, int loanDays) {
        return new Loan(null, bookId, borrowerEmail, today, today.plusDays(loanDays));
    }

    public boolean isOverdue(LocalDate today) {
        return today.isAfter(dueDate);
    }
}
```

```java norun
// application/port/LoanRepositoryPort.java
package com.example.library.loan.application.port;

import com.example.library.loan.domain.Loan;

public interface LoanRepositoryPort {
    boolean isBookOnLoan(Long bookId);
    int countActiveLoans(String borrowerEmail);
    Loan save(Loan loan);
}
```

```java norun
// application/BorrowBookUseCase.java
package com.example.library.loan.application;

import com.example.library.loan.application.port.ClockPort;
import com.example.library.loan.application.port.LoanRepositoryPort;
import com.example.library.loan.domain.Loan;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BorrowBookUseCase {
    private final LoanRepositoryPort loans;
    private final ClockPort clock;

    public BorrowBookUseCase(LoanRepositoryPort loans, ClockPort clock) {
        this.loans = loans;
        this.clock = clock;
    }

    @Transactional
    public Loan borrow(Long bookId, String email) {
        if (loans.isBookOnLoan(bookId)) throw new BookAlreadyOnLoanException(bookId);
        if (loans.countActiveLoans(email) >= Loan.MAX_ACTIVE_LOANS) throw new LoanLimitReachedException(email);
        return loans.save(Loan.start(bookId, email, clock.today(), 14));
    }
}
```

```java norun
// adapter/persistence/LoanPersistenceAdapter.java - the only place that knows JPA
package com.example.library.loan.adapter.persistence;

import com.example.library.loan.application.port.LoanRepositoryPort;
import com.example.library.loan.domain.Loan;
import org.springframework.stereotype.Component;

@Component
class LoanPersistenceAdapter implements LoanRepositoryPort {
    private final LoanJpaRepository jpa;

    LoanPersistenceAdapter(LoanJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public boolean isBookOnLoan(Long bookId) {
        return jpa.existsByBookIdAndReturnedAtIsNull(bookId);
    }

    @Override
    public int countActiveLoans(String email) {
        return (int) jpa.countByBorrowerEmailAndReturnedAtIsNull(email);
    }

    @Override
    public Loan save(Loan loan) {
        LoanJpaEntity saved = jpa.save(LoanJpaEntity.fromDomain(loan));
        return saved.toDomain();
    }
}
```

ArchUnit (`com.tngtech.archunit:archunit-junit5`, test scope) দিয়ে লেখা একটি architecture টেস্ট নিয়মটিকে ক্ষয় হতে দেয় না:

```java norun
@AnalyzeClasses(packages = "com.example.library")
class ArchitectureTest {
    @ArchTest
    static final ArchRule domainIsPure = noClasses()
            .that().resideInAPackage("..domain..")
            .should().dependOnClassesThat().resideInAnyPackage("org.springframework..", "jakarta.persistence..", "..adapter..");
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `Loan` হলো আচরণসহ (`start`, `isOverdue`) একটি record এবং শুধু `java.time` import করে। এটিকে মাইক্রোসেকেন্ডে unit test
   করা যায়।
2. `BorrowBookUseCase` ব্যবসায়িক প্রবাহটি প্রকাশ করে এবং শুধু port-এর উপর নির্ভর করে। application layer-এ `@Service` ও
   `@Transactional` রাখা একটি বাস্তববাদী ছাড়, যা বেশিরভাগ টিম মেনে নেয়।
3. `ClockPort` `LocalDate.now()`-এর জায়গা নেয়, তাই তারিখ নিয়ে নিয়মগুলো টেস্টে নির্দিষ্ট ফল দেয় - exercise দেখুন।
4. `LoanPersistenceAdapter` Spring Data দিয়ে port-টি implement করে, এবং `LoanJpaEntity` (ডেটাবেসের আকৃতি) ও `Loan`
   (domain-এর আকৃতি) এর মধ্যে map করে। এই mapping-ই স্বাধীনতার দাম।
5. `LoanController` (এখানে দেখানো হয়নি) HTTP-কে একটি `borrow(bookId, email)` কলে এবং ফলাফলকে DTO-তে অনুবাদ করে - আরেকটি
   adapter।
6. কেউ domain-এ Spring, JPA বা adapter ক্লাস import করলে ArchUnit টেস্ট build fail করায়।
7. "authors"-এর মতো CRUD-প্রধান module-এর জন্য সাধারণ layered `controller -> service -> repository` package-ই যথেষ্ট।
   feature অনুযায়ী architecture আলাদা হতে পারে: বিনিয়োগ করুন যেখানে ব্যবসায়িক নিয়ম আছে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে নিয়মগুলোকে একটি use case-এ সরানো হয়েছে। এবার তার লাভটা দেখুন: **একই use case** চালাচ্ছে দুটি inbound
adapter - একটি command-line, আরেকটি CSV import - আর loan limit লেখা হয়েছে মাত্র একবার।

```java
import java.util.*;

public class Main {
    // ----- domain -----
    static final int MAX_LOANS = 2;

    // ----- application: port and use case -----
    interface Loans { int count(String member); void add(String member, String book); }

    static class BorrowUseCase {
        private final Loans loans;
        BorrowUseCase(Loans loans) { this.loans = loans; }

        String borrow(String member, String book) {
            if (loans.count(member) >= MAX_LOANS) return "REJECTED " + member + " " + book;
            loans.add(member, book);
            return "OK " + member + " " + book;
        }
    }

    // ----- outbound adapter -----
    static class MemoryLoans implements Loans {
        private final Map<String, List<String>> data = new HashMap<>();
        public int count(String member) { return data.getOrDefault(member, List.of()).size(); }
        public void add(String member, String book) { data.computeIfAbsent(member, m -> new ArrayList<>()).add(book); }
    }

    public static void main(String[] args) {
        BorrowUseCase useCase = new BorrowUseCase(new MemoryLoans());

        String command = "borrow rafi Dune";                        // inbound adapter 1: a command line
        String[] p = command.split(" ");
        System.out.println(useCase.borrow(p[1], p[2]));

        for (String row : "rafi,Emma\nrafi,Ulysses\nnila,Dune".split("\n")) {   // inbound adapter 2: CSV
            String[] c = row.split(",");
            System.out.println(useCase.borrow(c[0], c[1]));
        }
    }
}
```

এখানে নতুন যা আছে:

* দুটি inbound adapter-ই শুধু **টেক্সটকে মেথড কলে অনুবাদ করে**। limit কত তা কেউই জানে না।
* দুই প্রবেশপথ মিলিয়েই limit গোনা হয়, কারণ তারা একটি use case ও একটি repository ভাগ করে। আউটপুট `OK rafi Dune`,
  `OK rafi Emma`, `REJECTED rafi Ulysses`, `OK nila Dune`।
* উদাহরণটি কোন বই আগেই বাইরে গেছে তার হিসাব রাখে না, তাই `Dune` দুবার ধার নেওয়া যায়। সেই নিয়ম যোগ করতে বদলাতে হবে শুধু
  use case ও port, কোনো adapter নয়।
* `MemoryLoans`-এর জায়গায় database adapter বসাতে `main`-এর একটি লাইন বদলায়, আর এখানে `main` Spring-এর wiring-এর ভূমিকা
  পালন করছে।

## সাধারণ ভুলগুলো

* **এমন domain ক্লাস যা একই সাথে JPA entity আবার API DTO-ও।** তিন মনিবের সেবা করা একটি ক্লাস তিন কারণে বদলায়।
* **Spring Data-র প্রতিচ্ছবি port** (`findAll`, `findById`, `save`, `deleteById`...)। use case-এর যা দরকার তা ঘিরে port
  ডিজাইন করুন, generic repository ঘিরে নয়।
* "clean architecture" বলে **সবকিছুর interface**। একটিমাত্র implementation এবং টেস্ট fake ছাড়া interface প্রায়ই কোলাহল;
  আসল সীমানার port-গুলোই গুরুত্বপূর্ণ।
* **controller বা adapter-এ ব্যবসায়িক নিয়ম** - "সর্বোচ্চ তিনটি loan" নিয়মটি থাকবে core-এ।
* **দুই সপ্তাহের prototype-এ পুরো কাঠামো চাপানো।** layered ও package-by-feature দিয়ে শুরু করুন; domain বড় হলে port বের করুন।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন।

1. **নিয়ম একবারই বদলান।** `MAX_LOANS` `3` করে আবার চালান। *প্রত্যাশিত:* চারটি লাইনই `OK` দিয়ে শুরু।
2. **বাদ পড়া নিয়মটি যোগ করুন।** `Loans`-এ `boolean isOut(String book)` মেথড দিন এবং যে বই আগেই ধারে আছে তা প্রত্যাখ্যান
   করুন। *প্রত্যাশিত:* শেষ লাইন `REJECTED nila Dune`।
3. **আপনার import যাচাই করুন।** নিজের প্রজেক্টের domain package খুলে প্রতিটি import-এর তালিকা করুন। *প্রত্যাশিত:* শুধু
   `java.` package আর আপনার নিজের domain ক্লাস।

কোনো ব্যবসায়িক নিয়ম দুটি adapter-এ দেখা গেলে সেটিকে ভেতরে সরান - ওই ডুপ্লিকেশনটাই সংকেত।

## ছোট অ্যাসাইনমেন্ট

আপনার Library API-র loan feature-কে উপরে দেখানো মতো `domain`, `application` ও `adapter` package-এ নতুন করে সাজান।
একটি in-memory `LoanRepositoryPort` ও স্থির `ClockPort` দিয়ে (Spring নেই, ডেটাবেস নেই) `BorrowBookUseCase`-এর unit test
লিখুন, তিনটি ফলাফলই কভার করে। ArchUnit নিয়মটি যোগ করুন এবং ইচ্ছে করে একবার ভেঙে failure message দেখুন। README-তে পাঁচটি
বাক্যে লিখুন কী সহজ হলো আর কোথায় খাটুনি বাড়ল।

## সারসংক্ষেপ

* Layered architecture সহজ এবং CRUD-এর জন্য ঠিক আছে; তবে এটি ব্যবসায়িক লজিককে persistence-এর খুঁটিনাটির সাথে বেঁধে ফেলে।
* Clean/hexagonal architecture dependency rule প্রয়োগ করে: adapter -> application -> domain, কখনো বাইরের দিকে নয়।
* core port (interface) ঘোষণা করে; adapter সেগুলো implement বা কল করে; model-এর মধ্যে mapping হলো এর খরচ।
* feature অনুযায়ী package করুন, domain-কে framework-মুক্ত রাখুন, এবং ArchUnit দিয়ে নিয়মটি বলবৎ রাখুন।
* এরপর: যখন একটি অ্যাপ্লিকেশন কয়েকটিতে পরিণত হয় - microservices-এর মৌলিক ধারণা।
