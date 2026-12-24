---
title: "Microservices-এর মৌলিক ধারণা"
objectives:
  - monolith, modular monolith ও microservices-এর তুলনা করা এবং কখন ভাগ করা তার খরচের যোগ্য তা ব্যাখ্যা করা।
  - synchronous REST কল (RestClient) আর asynchronous messaging (Kafka, RabbitMQ)-এর মধ্যে বাছাই করা।
  - timeout, retry ও circuit breaker (Resilience4j) দিয়ে service কলকে resilient করা।
  - gateway, service discovery, database-per-service, eventual consistency ও distributed tracing বর্ণনা করা।
quiz:
  - question: ছোট টিম নিয়ে নতুন একটি product-এর জন্য সাধারণত সবচেয়ে ভালো শুরু কোনটি?
    options:
      - "প্রথম দিন থেকেই বিশটি microservice"
      - "সুসংগঠিত (modular) একটি monolith, পরে প্রমাণিত সীমানা ধরে ভাগ করা"
      - "প্রতি ডেটাবেস টেবিলে একটি করে service"
      - "প্রতিটি endpoint-এর জন্য serverless function"
    explanation: Microservices network, deployment ও ডেটার সামঞ্জস্যের খরচ যোগ করে; বড় টিম ও পরিষ্কার সীমানা থাকলে তার দাম ওঠে।
  - question: একটি downstream service বারবার ব্যর্থ হতে থাকলে circuit breaker কী করে?
    options:
      - "সফল না হওয়া পর্যন্ত অনন্তকাল retry করে"
      - "ব্যর্থতার একটি সীমা পেরোলে 'open' হয়ে কিছুক্ষণ সাথে সাথে ব্যর্থ করে, তারপর সেরে উঠেছে কি না দেখতে একটি পরীক্ষামূলক কল যেতে দেয়"
      - "downstream service রিস্টার্ট করে"
      - "ডেটাবেসকে read-only করে দেয়"
    explanation: দ্রুত ব্যর্থ করা আপনার thread-গুলোকে বাঁচায় এবং ধুঁকতে থাকা service-কে সেরে ওঠার সুযোগ দেয়।
  - question: প্রতিটি microservice-এর নিজের ডেটাবেস থাকা উচিত কেন?
    options:
      - "ডেটাবেস সস্তা"
      - "টেবিল ভাগাভাগি করলে service-গুলো এত শক্তভাবে জুড়ে যায় যে স্বাধীনভাবে বদলানো বা deploy করা যায় না"
      - "আইন অনুযায়ী service-এর মধ্যে SQL join নিষিদ্ধ"
      - "এতে service-এর মধ্যে transaction সহজ হয়"
    explanation: database-per-service স্বাধীনতা বজায় রাখে; এর দাম হলো service-গুলোর মধ্যে সামঞ্জস্য হয় eventual।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: মাঝের সফল কলটি গণনা শূন্য করে দেয়; শেষের পরপর তিনটি ব্যর্থতা সীমায় পৌঁছায়।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: >
      synchronous শিকলে প্রতিটি service-কে চালু থাকতে হয়, তাই availability গুণ হয়: 0.99 তিনবার গুণ করলে প্রায় 97.0%,
      যা যেকোনো একক service-এর চেয়ে খারাপ।
  - question: একটি broker একই LoanCreated event notification service-এ দুবার পৌঁছে দিল। consumer-এর কী করা উচিত?
    options:
      - "বিশেষ কিছু নয়, broker সবসময় ঠিক একবারই পৌঁছায়"
      - "idempotent হওয়া: event id মনে রাখা এবং আগে প্রক্রিয়া করা event বাদ দেওয়া"
      - "crash করা, যাতে কেউ টের পায়"
      - "loan service থেকে loan-টি মুছে ফেলা"
    explanation: >
      বেশিরভাগ broker at-least-once delivery-র প্রতিশ্রুতি দেয়, তাই ডুপ্লিকেট আসেই। একটি event দ্বিতীয়বার প্রক্রিয়া হলে
      দ্বিতীয় e-mail যাওয়া বা ডেটা আবার বদলানো চলবে না।
exercise:
  prompt: >
    একটি ন্যূনতম circuit breaker implement করুন। CLOSED: কল যেতে পারে; পরপর 3টি ব্যর্থতায় OPEN হয়। OPEN: কল সাথে সাথে
    fallback দিয়ে প্রত্যাখ্যান হয় (downstream কল হয় না); 2টি প্রত্যাখ্যানের পর breaker HALF_OPEN হয়। HALF_OPEN: একটি
    পরীক্ষামূলক কল যায় - সফল হলে breaker বন্ধ (CLOSED) হয়, ব্যর্থ হলে আবার OPEN হয়। results অ্যারের প্রতিটি মান হলো কল
    করলে downstream কী উত্তর দিত। Starter কোড কখনো OPEN হয় না।
  hint: "প্রথমে: state == OPEN হলে প্রত্যাখ্যানটি গুনুন, দ্বিতীয়টির পর HALF_OPEN-এ যান এবং fallback ফেরত দিন। সফল হলে state = CLOSED করুন। ব্যর্থ হলে, state == HALF_OPEN হলে বা failures 3-এ পৌঁছালে OPEN করুন (এবং counter reset করুন)।"
---

## কেন এটা গুরুত্বপূর্ণ

অসংখ্য Java চাকরির বিজ্ঞাপনে "Microservices" কথাটি থাকে, আর অনেক junior ধরে নেন সবকিছু বানানোর আধুনিক পদ্ধতি এটাই।
তা নয়। Microservices সত্যিকারের সাংগঠনিক সমস্যা মেটায় - অনেক টিমের স্বাধীনভাবে deploy করা, সিস্টেমের নানা অংশের
ভিন্নভাবে scale করা - আবার নতুন সমস্যাও তৈরি করে: network ব্যর্থতা, কয়েকটি ডেটাবেসে ছড়ানো ডেটা, কঠিনতর debugging। দুই
দিক আর service-গুলোকে নির্ভরযোগ্যভাবে কথা বলানোর প্রাথমিক টুল জানা থাকলে আপনি একটি microservice টিমে যোগ দিয়ে দিশেহারা
হবেন না, আর কেউ তিনজনের প্রজেক্টকে বারোটি service-এ ভাঙার প্রস্তাব দিলে যুক্তি দিয়ে কথা বলতে পারবেন।

## সহজ ব্যাখ্যা

* **monolith** হলো একটিমাত্র deploy করার মতো অ্যাপ্লিকেশন - আপনার বানানো Library API-র মতো। একটি codebase, একটি ডেটাবেস,
  একই process-এর ভেতরে মেথড কল। বানানো, টেস্ট করা ও deploy করা সহজ।
* **modular monolith** তবুও একটিই deployable, কিন্তু ভেতরে module-এর কড়া সীমানা (book, loan, member) - আগের লেসনের
  clean architecture ধারণা প্রতিটি feature-এ প্রয়োগ।
* **Microservices** হলো আলাদাভাবে deploy করা যায় এমন অ্যাপ্লিকেশন, যার প্রতিটির মালিকানায় একটি ব্যবসায়িক সক্ষমতা ও
  **নিজস্ব ডেটা**, আর কথা হয় network-এর উপর দিয়ে।

service-গুলো যেভাবে কথা বলে:

* **Synchronous** - HTTP/REST (Spring-এর `RestClient`) বা gRPC। যে কল করে সে উত্তরের জন্য অপেক্ষা করে। সহজ, কিন্তু অন্য
  service ধীর বা বন্ধ থাকলে কলকারীও ভোগে।
* **Asynchronous** - Kafka বা RabbitMQ-এর মতো broker-এর মাধ্যমে message বা event। loan service "LoanCreated" publish করে;
  notification service যখন পারে তখন consume করে। service-গুলো সময়ের দিক থেকে আলাদা হয়ে যায়, দাম হিসেবে আসে **eventual
  consistency**: কিছুক্ষণের জন্য সবার কাছে একই ছবি থাকে না।

network ব্যর্থ হয় বলে প্রতিটি remote কলের দরকার **resilience**: একটি **timeout** (কখনো অনন্ত অপেক্ষা নয়), সাময়িক error-এর
জন্য backoff সহ সীমিত **retry**, এবং একটি **circuit breaker**, যা ব্যর্থ হতে থাকা service-কে কিছুক্ষণ কল করা বন্ধ রেখে
fallback ফেরত দেয়। Spring Boot-এর জন্য এগুলো জোগায় **Resilience4j**।

service-গুলোর চারপাশে সাধারণত থাকে একটি **API gateway** (client-দের একটিমাত্র প্রবেশপথ: routing, auth, rate limit - যেমন
Spring Cloud Gateway), **service discovery** বা platform DNS (service-রা একে অন্যকে যেভাবে খুঁজে পায়), কেন্দ্রীয়
**configuration**, এবং **distributed tracing** (Micrometer Tracing + OpenTelemetry), যাতে একটি রিকোয়েস্টকে তার trace id
দিয়ে সব service জুড়ে অনুসরণ করা যায়।

## বাস্তব জীবনের উপমা

ছোট পারিবারিক একটি রেস্টুরেন্টে একটিই রান্নাঘর, সবাই চিৎকার করে একে অন্যকে বলে - এটাই monolith। চমৎকার চলে, যতক্ষণ না সেটি
চল্লিশটি stall-এর food court হয়ে যায়। তখন প্রতিটি stall-এর (service) নিজস্ব কর্মী, মজুত ও খোলার সময় (নিজস্ব ডেটাবেস ও
deployment), আর ক্রেতা অর্ডার দেন একটি কেন্দ্রীয় counter-এ (gateway)। stall-গুলো চিৎকারের বদলে অর্ডার টিকিট (message) দিয়ে
যোগাযোগ করে। পিৎজা ওভেন নষ্ট হলে counter কিছুক্ষণ পিৎজার অর্ডার পাঠানো বন্ধ রেখে স্যান্ডউইচ দেয় (circuit breaker ও
fallback), প্রতিটি ক্রেতাকে এমন লাইনে দাঁড় করিয়ে রাখে না যা কখনো এগোয় না। একটি রান্নাঘর চালানোর চেয়ে food court চালানো অনেক
কঠিন - অতগুলো রাঁধুনি থাকলে তবেই এটা করবেন।

## ছবিতে ব্যাখ্যা

```text
                         ┌──────────────── API gateway (auth, routing, rate limit) ───────────────┐
 client ── HTTPS ──────> │  /api/books/** -> catalog-service     /api/loans/** -> loan-service    │
                         └───────────┬──────────────────────────────────┬─────────────────────────┘
                                     v                                  v
                         catalog-service [catalog DB]        loan-service [loan DB]
                                     ^                                  │  RestClient GET /books/{id}
                                     └──── sync call, timeout 2s, ──────┘  circuit breaker + fallback
                                                                        │
                                                    publishes LoanCreated │
                                                                        v
                                                 [ Kafka topic: loan-events ]
                                                                        │ consumes (async)
                                                                        v
                                                     notification-service [own DB]
 trace id 4bf92f... follows the request through every hop (Micrometer Tracing)
```

## কোড উদাহরণ

loan service catalog service-এ একটি বই যাচাই করে, একটি timeout ও Resilience4j circuit breaker দিয়ে সুরক্ষিত (dependency
`io.github.resilience4j:resilience4j-spring-boot3` এবং `spring-boot-starter-aop`):

```java norun
package com.example.library.loan.adapter.catalog;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import java.time.Duration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class CatalogClient {
    private final RestClient restClient;

    public CatalogClient(RestClient.Builder builder) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(1));
        factory.setReadTimeout(Duration.ofSeconds(2));
        this.restClient = builder
                .baseUrl("http://catalog-service:8080")       // DNS name provided by Compose/Kubernetes
                .requestFactory(factory)
                .build();
    }

    public record BookSummary(Long id, String title, boolean lendable) {}

    @CircuitBreaker(name = "catalog", fallbackMethod = "unknownBook")
    public BookSummary findBook(Long bookId) {
        return restClient.get()
                .uri("/internal/books/{id}", bookId)
                .retrieve()
                .body(BookSummary.class);
    }

    // Same signature plus the exception: called when the call fails or the breaker is open
    private BookSummary unknownBook(Long bookId, Throwable cause) {
        return new BookSummary(bookId, "unavailable", false);
    }
}
```

```yaml
resilience4j:
  circuitbreaker:
    instances:
      catalog:
        sliding-window-size: 10
        failure-rate-threshold: 50              # open when half of the last 10 calls failed
        wait-duration-in-open-state: 30s        # then allow trial calls (half-open)
        permitted-number-of-calls-in-half-open-state: 3
management:
  tracing:
    sampling:
      probability: 1.0                          # trace everything in dev; lower it in production
```

notification service-কে সরাসরি কল না করে একটি event publish করা (Spring for Apache Kafka):

```java norun
@Component
class LoanEventsPublisher {
    private final KafkaTemplate<String, LoanCreated> kafka;

    LoanEventsPublisher(KafkaTemplate<String, LoanCreated> kafka) {
        this.kafka = kafka;
    }

    @TransactionalEventListener                 // only after the loan is committed
    void on(LoanCreated event) {
        kafka.send("loan-events", event.loanId().toString(), event);
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. loan service-এর এমন বইয়ের ডেটা দরকার যার মালিক সে নয়, তাই সে `RestClient` দিয়ে HTTP-তে catalog service কল করে।
2. connect ও read timeout-এর কারণে ঝুলে থাকা catalog service বড়জোর প্রায় তিন সেকেন্ড খরচ করায়, চিরকালের জন্য একটি thread
   আটকে রাখে না।
3. `@CircuitBreaker(name = "catalog")` একটি sliding window-তে ব্যর্থতা গোনে। ব্যর্থতার হার 50% পেরোলে breaker open হয়: 30
   সেকেন্ড কল service থেকে বেরই হয় না - `unknownBook` সাথে সাথে উত্তর দেয়।
4. অপেক্ষার পর কয়েকটি পরীক্ষামূলক কল যায় (half-open)। সফল হলে breaker বন্ধ হয়; না হলে আবার open হয়। exercise-এ ঠিক এই
   state machine-টিই implement করা হয়।
5. fallback অবশ্যই একটি নিরাপদ ব্যবসায়িক উত্তর হবে। এখানে loan service বইটিকে ধার দেওয়ার অযোগ্য ধরে সদস্যকে পরে চেষ্টা
   করতে বলে - কখনো "কাজ হয়ে গেছে বলে ভান" নয়।
6. Notification-এর তাৎক্ষণিক উত্তর লাগে না, তাই সেগুলো Kafka topic-এ event হিসেবে যায়। notification service বন্ধ থাকলে event
   topic-এ অপেক্ষা করে, সে ফিরলে প্রক্রিয়া হয়।
7. Micrometer Tracing log ও বাইরে যাওয়া কলে একটি trace id যোগ করে, তাই একটি borrow-কে gateway, loan service, catalog
   service ও Kafka consumer জুড়ে অনুসরণ করা যায়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি synchronous কল সুরক্ষিত করা হয়েছে। এবার asynchronous দিক এবং তার দুটি ক্লাসিক সমস্যা: একটি event
**নির্ভরযোগ্যভাবে** publish করা (outbox প্যাটার্ন) এবং সেটি **একবারের বেশি** পাওয়া (idempotent consumer)।

```java
import java.util.*;

public class Main {
    record Event(String id, String text) {}

    static final List<Event> outbox = new ArrayList<>();      // saved in the same transaction as the loan
    static final Set<String> processed = new HashSet<>();     // the consumer's own table

    static void borrow(int loanId) {
        outbox.add(new Event("evt-" + loanId, "LoanCreated " + loanId));
    }

    static void consume(Event e) {
        if (!processed.add(e.id())) {
            System.out.println("skip duplicate " + e.id());
            return;
        }
        System.out.println("send e-mail for " + e.text());
    }

    static void relay(boolean crashBeforeMarking) {            // reads the outbox and publishes
        for (Event e : new ArrayList<>(outbox)) {
            consume(e);
            if (crashBeforeMarking) {
                System.out.println("relay crashed");
                return;
            }
            outbox.remove(e);
        }
    }

    public static void main(String[] args) {
        borrow(1);
        borrow(2);
        relay(true);
        relay(false);
        System.out.println("left in outbox: " + outbox.size());
    }
}
```

এখানে নতুন যা আছে:

* event-টি loan-এর **সাথেই** সেভ হয়, তাই "commit হলো" আর "পাঠানো হলো"-র মাঝখানে হারাতে পারে না। আলাদা একটি relay পরে
  সেটি publish করে।
* relay event 1 পৌঁছে দেওয়ার পর কিন্তু সরানোর আগেই crash করে, তাই event 1 **আবার** পাঠায়। এটাই at-least-once delivery।
* consumer যেসব id সামলেছে তা মনে রাখে। পরিচিত id-র ক্ষেত্রে `Set.add` `false` ফেরত দেয়।
* আউটপুট `send e-mail for LoanCreated 1`, `relay crashed`, `skip duplicate evt-1`,
  `send e-mail for LoanCreated 2`, `left in outbox: 0`।

## সাধারণ ভুলগুলো

* **খুব আগেভাগে ভাগ করা**, অথবা ব্যবসায়িক সক্ষমতার বদলে কারিগরি layer ধরে ভাগ করা ("database service", "validation
  service") - ফল হয় distributed monolith, যাতে সব খরচ আছে, কোনো লাভ নেই।
* **service-গুলোর মধ্যে ভাগাভাগি করা ডেটাবেস।** যেকোনো schema পরিবর্তনে তখন সমন্বিত deploy লাগে।
* **synchronous কলের শিকল** (A -> B -> C -> D)। availability গুণ হয়ে কমে: 99.5%-এর চারটি service-এ পুরো শিকলের দাঁড়ায়
  প্রায় 98%।
* **সীমা বা backoff ছাড়া retry** - retry storm ছোট একটি বিভ্রাটকে বড় করে তোলে। শুধু idempotent operation retry করুন।
* **service জুড়ে distributed transaction।** local transaction ও event (এবং নির্ভরযোগ্য publishing-এর জন্য outbox প্যাটার্ন)
  ব্যবহার করুন, আর eventual consistency মাথায় রেখে ডিজাইন করুন।
* **tracing বা correlation id না থাকা।** পাঁচটি সম্পর্কহীন log ফাইল পড়ে পাঁচটি service জুড়ে debug করা বৃথা চেষ্টা।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন।

1. **idempotency ভাঙুন।** `processed` যাচাইটি সরিয়ে উপরের উদাহরণ আবার চালান। *প্রত্যাশিত:* loan 1-এর e-mail দুবার যায়।
2. **Backoff বিলম্ব।** 200 ms থেকে শুরু করে প্রতিবার দ্বিগুণ হওয়া 4টি retry-র অপেক্ষার সময় প্রিন্ট করুন। *প্রত্যাশিত:*
   `200`, `400`, `800`, `1600`।
3. **Sync নাকি async।** "ধার দেওয়ার আগে বই আছে কি না যাচাই" এবং "একটি welcome e-mail পাঠানো" - প্রতিটির জন্য একটি পদ্ধতি
   বেছে একটি কারণ দিন। *প্রত্যাশিত:* প্রথমটি synchronous (উত্তর এখনই দরকার), দ্বিতীয়টি asynchronous।

প্রতিটি remote কলের ব্যাপারে দুটি প্রশ্ন করুন: সে ধীর হলে কী হবে, আর কাজটি দুবার ঘটলে কী হবে?

## ছোট অ্যাসাইনমেন্ট

(কাগজে বা একটি `text` diagram সহ `.md` ফাইলে) আঁকুন Library সিস্টেমকে কীভাবে তিনটি service-এ ভাগ করা যায়: catalog, loans ও
notifications। প্রতিটির জন্য লিখুন সে কোন ডেটার মালিক, কোন API দেয় এবং কোন event publish বা consume করে। তারপর উত্তর দিন:
কোন operation-এ synchronous কল লাগে এবং কেন? catalog service বন্ধ থাকলে একজন সদস্য কী দেখবেন? সবশেষে পাঁচটি বাক্যে যুক্তি
দিন আপনার বর্তমান Library API-কে আদৌ ভাগ করা **উচিত** কি না - এবং কী কী বদলালে (টিমের আকার, load, release-এর ঘনত্ব) তা
যুক্তিযুক্ত হতো।

## সারসংক্ষেপ

* একটি (modular) monolith দিয়ে শুরু করুন; টিম ও scale দাবি করলে প্রমাণিত ব্যবসায়িক সীমানা ধরে microservices-এ ভাগ করুন।
* service তার নিজের ডেটার মালিক এবং কথা বলে synchronous (`RestClient` দিয়ে REST) বা asynchronous (Kafka/RabbitMQ event)
  পদ্ধতিতে।
* প্রতিটি remote কলে timeout, সতর্ক retry এবং যুক্তিসঙ্গত fallback সহ circuit breaker লাগে।
* gateway, discovery, কেন্দ্রীয় config ও distributed tracing অনেক service-কে সামলানোর উপযোগী করে; consistency হয়ে যায়
  eventual।
* এর সাথে Spring Boot backend stage শেষ হলো - আপনার Library API এখন portfolio-র উপযোগী, production ধাঁচের একটি service।
