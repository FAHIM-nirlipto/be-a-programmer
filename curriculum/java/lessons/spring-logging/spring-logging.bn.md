---
title: "SLF4J ও Logback দিয়ে Spring Boot-এ logging"
objectives:
  - level এবং parameterised message ব্যবহার করে SLF4J দিয়ে log লেখা।
  - application.yml-এ প্রতি package-এর log level কনফিগার করা এবং level inheritance বোঝা।
  - MDC দিয়ে প্রতিটি log লাইনে একটি request id যোগ করা।
  - structured JSON log-এ যাওয়া এবং গোপন তথ্য log-এর বাইরে রাখা।
quiz:
  - question: একটি মান log করার সবচেয়ে ভালো উপায় কোনটি?
    options:
      - "log.debug(\"Loaded book \" + book.getId());"
      - "log.debug(\"Loaded book {}\", book.getId());"
      - "System.out.println(\"Loaded book \" + book.getId());"
      - "log.error(\"Loaded book {}\", book.getId());"
    explanation: DEBUG বন্ধ থাকলে placeholder স্ট্রিং বানানোর খরচ বাঁচায়, আর level-টিও message-এর অর্থের সাথে মেলে।
  - question: "কনফিগ: root=WARN, com.example.library=INFO। com.example.library.book.BookService-এর কার্যকর level কী?"
    options: ["WARN", "INFO", "DEBUG", "OFF"]
    explanation: একটি logger তার সবচেয়ে কাছের কনফিগার করা পূর্বসূরির level পায় - com.example.library।
  - question: MDC কী কাজে লাগে?
    options:
      - "log ফাইল এনক্রিপ্ট করা"
      - "বর্তমান thread যত log লাইন লেখে তার প্রতিটিতে key/value context (যেমন request id) জুড়ে দেওয়া"
      - "আকার অনুযায়ী log ফাইল rotate করা"
      - "log ডেটাবেসে পাঠানো"
    explanation: Mapped Diagnostic Context দিয়ে একটি রিকোয়েস্টের সব লাইন মেলানো যায়, ক্লাস আলাদা হলেও।
  - question: "Level-গুলো সংখ্যায়: TRACE=0, DEBUG=1, INFO=2, WARN=3, ERROR=4। এটি কী প্রিন্ট করে?"
    explanation: INFO threshold পার হয় INFO, ERROR ও WARN; DEBUG ও TRACE বাদ পড়ে।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: pattern-টি পরের & বা space পর্যন্ত মানটি বদলে দেয়, তাই গোপন অংশ ঢাকা পড়ে আর বাকিটা পড়া যায়।
  - question: "একটি catch block `log.error(\"Import failed\", e); throw e;` করে, আর একটি global exception handler-ও stack trace সহ এটি log করে। সমস্যা কী?"
    options:
      - "দ্বিতীয় log কলটি চুপচাপ অগ্রাহ্য হয়"
      - "একটি failure দুবার দেখা যায়, ফলে মনে হয় দুটি জিনিস ভেঙেছে এবং error alert ফুলে ওঠে"
      - "log.error কোনো exception নিতে পারে না"
      - "log করার পর আবার থ্রো করার অনুমতি নেই"
    explanation: >
      একটি exception একবারই log করুন, যেখানে সেটি সামলানো হয়। নিচের স্তরগুলো হয় exception-এ context যোগ করবে, নয়তো
      সেটিকে পার হয়ে যেতে দেবে।
exercise:
  prompt: >
    একটি logging framework-এর মূল অংশ বানান: প্রতিটি logger-এর কার্যকর level আসে সবচেয়ে কাছের কনফিগার করা পূর্বসূরি
    package থেকে (না পেলে "root"), এবং message তখনই প্রিন্ট হয় যখন তার level অন্তত সেই কার্যকর level-এর সমান। Starter
    কোড সবসময় root level ব্যবহার করে। effectiveLevel() ঠিক করুন যাতে আউটপুট মিলে যায়।
  hint: "name = loggerName দিয়ে শুরু করুন; name-এ যতক্ষণ dot আছে: CONFIG-এ name থাকলে সেটি ফেরত দিন; নইলে name = name.substring(0, name.lastIndexOf('.'))। শেষ অংশটিও যাচাই করুন, তারপর root-এ ফিরে যান।"
---

## কেন এটা গুরুত্বপূর্ণ

কোনো সদস্য যখন লেখেন "গতকাল 14:32-এ আমি বই ধার নিতে পারিনি", তখন কী ঘটেছিল তার একমাত্র প্রমাণ প্রায়ই log। ভালো log
দিয়ে হাজারো রিকোয়েস্টের ভিড় থেকে একটির পুরো ঘটনা সাজিয়ে তোলা যায়; খারাপ log হয় আসল মুহূর্তে নীরব থাকে, নয়তো এত
কোলাহল করে যে দরকারি লাইনটি হারিয়ে যায়। log-এর একটি অন্ধকার দিকও আছে: log ফাইলে password বা token লেখা হয়ে যাওয়া
একটি security incident। পেশাদার logging আসলে অল্প কিছু অভ্যাস, আর সেগুলো গড়ার জন্য Spring Boot চমৎকার ডিফল্ট দেয়।

## সহজ ব্যাখ্যা

Spring Boot logging API হিসেবে **SLF4J** (আপনার কোড যা কল করে) এবং implementation হিসেবে **Logback** (যা আসলে লাইনগুলো
লেখে) ব্যবহার করে। প্রতি ক্লাসে একটি logger তৈরি করেন:

```java norun
private static final Logger log = LoggerFactory.getLogger(LoanService.class);
```

প্রতিটি message-এর একটি **level** থাকে, সবচেয়ে বিস্তারিত থেকে সবচেয়ে গুরুতর:

| Level | কখন ব্যবহার করবেন |
|---|---|
| `TRACE` | খুব সূক্ষ্ম ধাপ, প্রায় কখনোই চালু থাকে না |
| `DEBUG` | অনুসন্ধানে কাজে লাগে এমন বিস্তারিত: id, সিদ্ধান্ত, SQL |
| `INFO` | গুরুত্বপূর্ণ ব্যবসায়িক ঘটনা: "book 12 borrowed", "application started" |
| `WARN` | অস্বাভাবিক কিছু যা সিস্টেম সামলে নিয়েছে: retry, ধীর query, প্রত্যাখ্যাত লগইন |
| `ERROR` | কিছু ব্যর্থ হয়েছে এবং নজর দিতে হবে: ধরা না পড়া exception, ভেঙে যাওয়া integration |

একটি logger তার **কার্যকর level ও তার উপরের** message প্রিন্ট করে। level কনফিগার করা হয় package ধরে, আর logger তার
সবচেয়ে কাছের কনফিগার করা parent থেকে উত্তরাধিকার পায় - `com.example.library.loan.LoanService` সেট করা থাকলে
`com.example.library.loan`-এর level নেয়, না থাকলে `com.example.library`, তাও না থাকলে `root`।

message লিখুন `{}` placeholder দিয়ে: `log.info("Book {} borrowed by {}", id, email)`। level চালু থাকলে তবেই স্ট্রিংটি
বানানো হয়, আর শেষে একটি exception আর্গুমেন্ট দিলে তার stack trace সহ প্রিন্ট হয়।

## বাস্তব জীবনের উপমা

logging level অনেকটা একটি বিল্ডিংয়ের ঘোষণা ব্যবস্থার ভলিউম সেটিংয়ের মতো। ফায়ার অ্যালার্ম (ERROR) সবখানে সবসময় জোরে
বাজে। "Lift 2 বন্ধ" (WARN) প্রতিটি করিডোরে শোনা যায়। নিয়মিত ঘোষণা (INFO) বাজে লবিতে। রক্ষণাবেক্ষণের খুঁটিনাটি
কথাবার্তা (DEBUG) চালু হয় শুধু বয়লার রুমে, যখন টেকনিশিয়ান সেখানে কাজ করছেন - তারপর আবার বন্ধ, কারণ সারাক্ষণ বকবকের
মধ্যে কেউ কাজ করতে পারে না। অন্য ঘরে হাত না দিয়ে একটি ঘরের আওয়াজ বাড়ানোটাই হলো প্রতি package-এর log level।

## ছবিতে ব্যাখ্যা

```text
 logging.level:  root=WARN   com.example.library=INFO   com.example.library.loan=DEBUG

 logger name                               effective   log.debug(..)   log.info(..)
 com.example.library.loan.LoanService      DEBUG       printed         printed
 com.example.library.book.BookService      INFO        dropped         printed
 org.springframework.web.DispatcherServlet WARN        dropped         dropped

 2026-11-19T10:15:02.114+06:00  INFO 4120 --- [library] [nio-8080-exec-3] [req=7f3a9c] c.e.library.loan.LoanService : Book 12 borrowed
 └ timestamp                     └level └pid   └app      └thread           └MDC          └logger                       └message
```

## কোড উদাহরণ

```java norun
// src/main/java/com/example/library/loan/LoanService.java (excerpt)
package com.example.library.loan;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoanService {
    private static final Logger log = LoggerFactory.getLogger(LoanService.class);

    // constructor and fields omitted

    @Transactional
    public LoanResponse borrow(Long bookId, String email) {
        log.debug("Borrow requested: bookId={}, member={}", bookId, email);
        if (loanRepository.existsByBookIdAndReturnedAtIsNull(bookId)) {
            log.info("Borrow rejected: book {} already on loan", bookId);
            throw new BookAlreadyOnLoanException(bookId);
        }
        Loan loan = loanRepository.save(newLoan(bookId, email));
        log.info("Book {} borrowed, loan {} due {}", bookId, loan.getId(), loan.getDueDate());
        return LoanResponse.from(loan);
    }
}
```

একটি filter যা প্রতিটি রিকোয়েস্টকে একটি id দেয়, সেটি MDC-তে রাখে এবং client-কে ফেরত পাঠায়:

```java norun
// src/main/java/com/example/library/common/RequestIdFilter.java
package com.example.library.common;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class RequestIdFilter extends OncePerRequestFilter {
    private static final String HEADER = "X-Request-Id";

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String requestId = request.getHeader(HEADER);
        if (requestId == null || !requestId.matches("[A-Za-z0-9-]{1,64}")) {
            requestId = UUID.randomUUID().toString().substring(0, 8);
        }
        MDC.put("requestId", requestId);
        response.setHeader(HEADER, requestId);
        try {
            chain.doFilter(request, response);
        } finally {
            MDC.remove("requestId");          // threads are reused - always clean up
        }
    }
}
```

```yaml
# application.yml
logging:
  level:
    root: INFO
    com.example.library: INFO
  pattern:
    correlation: "[req=%X{requestId:-}] "
---
# application-dev.yml
logging:
  level:
    com.example.library: DEBUG
    org.hibernate.SQL: DEBUG
---
# application-prod.yml - one JSON object per line for Loki / ELK / CloudWatch (Spring Boot 3.4+)
logging:
  structured:
    format:
      console: ecs
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রতি ক্লাসে একটি `static final Logger`, ক্লাসের নামে, যাতে package-এর স্তরবিন্যাস দিয়ে এটি নিয়ন্ত্রণ করা যায়।
2. `DEBUG` অনুসন্ধানে কাজে লাগা রিকোয়েস্টের বিস্তারিত রাখে; `INFO` রাখে ব্যবসায়িক ফলাফল। ধার প্রত্যাখ্যান হওয়া স্বাভাবিক
   ব্যবসা, তাই এটি INFO, ERROR নয় - exception handler 409 ফেরত দেয়, কিছুই ভাঙেনি।
3. placeholder বন্ধ থাকা DEBUG কলকে প্রায় বিনা খরচের করে এবং কোড পড়ার উপযোগী রাখে।
4. `RequestIdFilter` প্রতিটি রিকোয়েস্টে সবার আগে চলে, নিরাপদ একটি incoming `X-Request-Id` থাকলে সেটি ব্যবহার করে, নইলে
   নতুন বানায়, এবং MDC-তে রাখে। ওই রিকোয়েস্টের thread যত log লাইন লেখে, সবগুলোতে এখন এটি দেখানো যায়।
5. `logging.pattern.correlation` (Boot 3.2+) MDC-র মানটি ডিফল্ট console pattern-এ যোগ করে। client কোনো সমস্যা জানানোর
   সময় response header থেকে id-টি উল্লেখ করতে পারে।
6. `finally { MDC.remove(...) }` জরুরি: servlet container thread পুনরায় ব্যবহার করে, আর থেকে যাওয়া পুরোনো id পরের
   রিকোয়েস্টের লাইনগুলোকে ভুলভাবে চিহ্নিত করত।
7. `logging.structured.format.console: ecs` (Spring Boot 3.4+) দিলে প্রতিটি লাইন level, logger, message ও MDC মানের field
   সহ একটি JSON document হয়ে যায় - log platform-এ খোঁজা সহজ, ভঙ্গুর regex parsing লাগে না।

## আরেকটি উদাহরণ

প্রথম উদাহরণে প্রতি package-এর level সেট করা হয়েছে। এবার দেখা যাক **MDC** আসলে কী: বর্তমান thread-এর নিজস্ব ছোট একটি
map। সাথে এটাও বোঝা যাবে, thread pool যখন thread পুনরায় ব্যবহার করে তখন `finally` block কেন গুরুত্বপূর্ণ।

```java
import java.util.concurrent.*;

public class Main {
    static final ThreadLocal<String> REQUEST_ID = new ThreadLocal<>();

    static void log(String message) {
        String id = REQUEST_ID.get();
        System.out.println("[req=" + (id == null ? "-" : id) + "] " + message);
    }

    static void handle(String id, String action, boolean cleanUp) {
        if (id != null) REQUEST_ID.set(id);
        try {
            log(action);
        } finally {
            if (cleanUp) REQUEST_ID.remove();
        }
    }

    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor(); // one thread, reused
        for (boolean cleanUp : new boolean[] {true, false}) {
            System.out.println("cleanUp=" + cleanUp);
            pool.submit(() -> handle("a1", "borrow book 12", cleanUp)).get();
            pool.submit(() -> handle(null, "nightly job", cleanUp)).get();
        }
        pool.shutdown();
    }
}
```

এখানে নতুন যা আছে:

* `ThreadLocal` প্রতিটি thread-কে নিজস্ব একটি মান দেয়। SLF4J-এর `MDC` একইভাবে কাজ করে, key ও value-এর একটি map দিয়ে।
* nightly job কোনো id সেট করে না। clean-up থাকলে এটি প্রিন্ট করে `[req=-] nightly job`।
* clean-up ছাড়া একই job প্রিন্ট করে `[req=a1] nightly job`: সে অন্য রিকোয়েস্টের id পেয়ে গেছে, যা অনুসন্ধানকারীকে ভুল
  পথে পাঠাত।
* পুরো আউটপুট: `cleanUp=true`, `[req=a1] borrow book 12`, `[req=-] nightly job`, `cleanUp=false`,
  `[req=a1] borrow book 12`, `[req=a1] nightly job`।

## সাধারণ ভুলগুলো

* **`System.out.println` ও `e.printStackTrace()`।** level নেই, timestamp নেই, নিয়ন্ত্রণ নেই। logger ব্যবহার করুন।
* **গোপন তথ্য log করা।** password, JWT, `Authorization` header, পুরো কার্ড নম্বর বা অপ্রয়োজনীয় ব্যক্তিগত তথ্য কখনো
  log করবেন না। পুরো request DTO-কে `toString()` দিয়ে log করা এসব ফাঁস হওয়ার একটি সাধারণ পথ।
* **প্রতি স্তরে log করে আবার থ্রো করা।** একই stack trace পাঁচবার দেখা যায়। যেখানে exception সামলানো হয় সেখানে log করুন।
* **প্রত্যাশিত পরিস্থিতিতে ERROR।** ভুল password বড়জোর WARN; validation ব্যর্থতা server-এর কোনো error নয়। ERROR ধরে
  alert তখনই কাজ করে, যখন ERROR মানে "কাউকে কিছু করতে হবে"।
* **hot loop-এর DEBUG কলে string concatenation।** DEBUG বন্ধ থাকলেও স্ট্রিং বানানো হয়।
* **production-এ `root`-এ DEBUG।** গিগাবাইট পরিমাণ framework-এর কোলাহল, সম্ভবত সংবেদনশীল তথ্যসহ।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন।

1. **একটি package-কে জোরে করুন।** আপনার Library API-তে `org.springframework.web`-কে `DEBUG` করে একটি রিকোয়েস্ট পাঠান।
   *প্রত্যাশিত:* mapped controller মেথড দেখানো বাড়তি লাইন, আর অন্য package-গুলো চুপ।
2. **Stack trace আসে কি না।** `jshell` বা একটি টেস্টে `log.error("Failed for {}", 7, new RuntimeException("boom"))`
   কল করুন। *প্রত্যাশিত:* message শেষ হয় `Failed for 7` দিয়ে, তারপর আসে stack trace।
3. **একটি রিকোয়েস্ট অনুসরণ করুন।** `X-Request-Id: demo-1` header সহ রিকোয়েস্ট পাঠিয়ে log-এ সেটি খুঁজুন। *প্রত্যাশিত:*
   ওই রিকোয়েস্টের প্রতিটি লাইনে `[req=demo-1]` এবং response-এ একই header।

কোনো log লাইন যোগ করার আগে নিজেকে জিজ্ঞেস করুন, কে এটি পড়বে এবং পড়ে কী করবে।

## ছোট অ্যাসাইনমেন্ট

আপনার `LoanService` ও `ApiExceptionHandler`-এ `RequestIdFilter` এবং logging যোগ করুন। তারপর: (1) একটি বই ধার নিন এবং id
দিয়ে ওই রিকোয়েস্টের সব log লাইন খুঁজে বের করুন; (2) একটি 409 ও একটি 500 ঘটান এবং যাচাই করুন যে শুধু 500-টি ERROR level-এ,
একবার, stack trace সহ log হয়েছে; (3) একটি `prod` profile-এ structured ECS logging চালু করে আউটপুটকে `jq`-তে pipe করে
`log.level` দিয়ে filter করুন। সবশেষে, আপনার codebase-এ এমন কোনো log statement খুঁজুন যা password বা token প্রিন্ট করতে
পারে।

## সারসংক্ষেপ

* SLF4J logger (`LoggerFactory.getLogger(MyClass.class)`) ব্যবহার করুন, নিচে Logback - Boot-এর ডিফল্ট।
* অর্থ দেখে level বাছুন: DEBUG বিস্তারিত, INFO ব্যবসায়িক ঘটনা, WARN সামলে নেওয়া অস্বাভাবিকতা, ERROR পদক্ষেপ দরকার এমন
  ব্যর্থতা।
* `application.yml`-এ package ধরে level কনফিগার করুন; logger সবচেয়ে কাছের কনফিগার করা পূর্বসূরি থেকে উত্তরাধিকার পায়।
* `{}` placeholder, MDC-তে request id, production-এ structured JSON ব্যবহার করুন - আর কখনো গোপন তথ্য log করবেন না।
* এরপর: Spring অ্যাপ্লিকেশন টেস্ট করা, দ্রুত slice টেস্ট থেকে Testcontainers সহ পূর্ণ integration টেস্ট পর্যন্ত।
