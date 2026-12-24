---
title: "Spring Boot API-র performance ও optimisation"
objectives:
  - Actuator metrics, Micrometer timer ও SQL log ব্যবহার করে optimise করার আগে মাপা।
  - সবচেয়ে সাধারণ database bottleneck - N+1 query, বাদ পড়া index, সীমাহীন query - ঠিক করা এবং connection pool-এর আকার ঠিক করা।
  - eviction সহ @EnableCaching ও @Cacheable দিয়ে ব্যয়বহুল, কদাচিৎ বদলানো ফলাফল cache করা।
  - Java 21-এর virtual thread কখন একটি Spring Boot অ্যাপ্লিকেশনকে সাহায্য করে তা ব্যাখ্যা করা।
quiz:
  - question: ব্যবহারকারীরা বলছেন বই খোঁজা ধীর। প্রথমে কী করবেন?
    options:
      - "প্রতিটি service মেথডে @Cacheable যোগ করবেন"
      - "মাপবেন: রিকোয়েস্টের timing metric এবং ওই রিকোয়েস্টে যে SQL চলে তা দেখবেন"
      - "server-এর মেমরি দ্বিগুণ করবেন"
      - "service-টি অন্য ভাষায় আবার লিখবেন"
    explanation: পরিমাপ ছাড়া আপনি অনুমানকে optimise করেন। Metric ও SQL log দেখায় সময় আসলে কোথায় যাচ্ছে।
  - question: "@Cacheable কখন মানানসই?"
    options:
      - "যে ডেটা প্রতি রিকোয়েস্টে বদলায়"
      - "যে ব্যয়বহুল ফলাফল প্রায়ই পড়া হয় ও কদাচিৎ বদলায়, এবং যার পরিষ্কার eviction নিয়ম আছে"
      - "write operation-এর জন্য"
      - "ব্যবহারকারীভেদে security সিদ্ধান্তের জন্য"
    explanation: caching গতির বিনিময়ে টাটকা ভাব ছাড়ে। পড়া যেখানে বেশি আর বাসি হওয়া নিয়ন্ত্রণে, সেখানেই এর লাভ।
  - question: virtual thread (spring.threads.virtual.enabled=true) মূলত কী উন্নত করে?
    options:
      - "CPU-নির্ভর ভারী হিসাব"
      - "বড় platform thread pool ছাড়াই এমন request handling-এর throughput, যার বেশিরভাগ সময় কাটে I/O-র অপেক্ষায়"
      - "garbage collection-এর বিরতি"
      - "SQL query plan"
    explanation: virtual thread block হয়ে থাকা সস্তা। এটি I/O-নির্ভর কাজে সাহায্য করে; হিসাব দ্রুত করে না।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: computeIfAbsent ব্যয়বহুল ফাংশনটি শুধু সেসব key-র জন্য চালায় যেগুলো এখনো cache-এ নেই।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: >
      দশটি connection প্রতিটি 200 ms করে আটকে থাকলে সেকেন্ডে সর্বোচ্চ 50টি রিকোয়েস্ট সামলানো যায়। চার ভাগের এক ভাগ
      সময় আটকে রাখলে একটিও connection না বাড়িয়ে চারগুণ throughput পাওয়া যায়।
  - question: গড় response time 80 ms, কিন্তু ব্যবহারকারীরা অভিযোগ করছেন অ্যাপ "মাঝে মাঝে আটকে যায়"। কী দেখা উচিত?
    options:
      - "শুধু গড়, কারণ এটি সব রিকোয়েস্টের বর্ণনা দেয়"
      - "p95 ও p99-এর মতো উঁচু percentile এবং সর্বোচ্চ মান, যা গড়ের আড়ালে থাকা ধীর অংশটি দেখায়"
      - "JAR ফাইলের আকার"
      - "জাভা ক্লাসের সংখ্যা"
    explanation: >
      অনেক দ্রুত রিকোয়েস্ট গড়কে নিচে টেনে রাখে। অল্প কিছু খুব ধীর রিকোয়েস্ট গড়ে চোখে পড়ে না, কিন্তু যারা অপেক্ষা
      করছেন তাঁদের কাছে খুবই স্পষ্ট।
exercise:
  prompt: >
    বাইরের একটি catalogue থেকে বইয়ের metadata খোঁজা ধীর। এটিকে cache দিয়ে মুড়ে দিন, যাতে একই ISBN আবার এলে মেমরি
    থেকে দেওয়া হয়, এবং hit ও ধীর কল গুনুন। Starter কোড cache দেখে কিন্তু কখনো কিছু রাখে না, তাই প্রতিটি রিকোয়েস্টই
    ধীর। lookup() ঠিক করুন।
  hint: "slowCatalogLookup কল করার পর, ফেরত দেওয়ার আগে ফলাফলটি cache-এ রাখুন।"
---

## কেন এটা গুরুত্বপূর্ণ

যে feature সাড়া দিতে তিন সেকেন্ড নেয় সেটি ভাঙা feature, আর সকাল 9:00টায় একটি স্কুলের পুরো ক্লাস লগইন করলে যে server
পড়ে যায় সেটি ভাঙা product। performance-এর কাজেই developer-রা সবচেয়ে বেশি সময় নষ্ট করেন: যে কোড কখনো ধীর ছিল না তা
optimise করেন, আর আসল সমস্যা - একটি বাদ পড়া index, একটি N+1 লুপ - বসে থাকে অন্য জায়গায়। এই লেসন কাজের পেশাদার ক্রমটি
শেখায়: **মাপুন, bottleneck খুঁজুন, সবচেয়ে বড়টি ঠিক করুন, আবার মাপুন**।

## সহজ ব্যাখ্যা

সাধারণ একটি Spring Boot API-তে একটি রিকোয়েস্টের সময় যায়, সম্ভাবনার মোটামুটি এই ক্রমে:

1. **ডেটাবেস** - অতিরিক্ত query (N+1), উপযুক্ত index ছাড়া query, অথবা অনেক বেশি সারি লোড করা।
2. **অন্য সিস্টেমের অপেক্ষা** - timeout ছাড়া ধীর service-এ HTTP কল।
3. **resource-এর অপেক্ষা** - pool-এর সব database connection ব্যস্ত, তাই রিকোয়েস্ট সারিতে দাঁড়ায়।
4. **আপনার নিজের জাভা কোড** - কদাচিৎ সমস্যা, যদি না বড় লিস্টের উপর quadratic কিছু করে।

যে টুলগুলো আপনার হাতে আগে থেকেই আছে:

* **Actuator + Micrometer** প্রতিটি HTTP endpoint-এর জন্য একটি timer (`http.server.requests`) রাখে - count, total ও
  সর্বোচ্চ সময় সহ, সাথে connection pool-এর metric (`hikaricp.connections.active`, `...pending`)।
* development-এ **SQL logging** দেখায় একটি রিকোয়েস্টে কয়টি statement চলে।
* **ডেটাবেসের `EXPLAIN ANALYZE`** দেখায় query-টি index ব্যবহার করছে কি না।

কারণ অনুযায়ী সমাধান: N+1-এর জন্য fetch join বা entity graph; ধীর filter ও sort-এর জন্য index; বড় লিস্টের জন্য
pagination; শুধু দরকারি কলাম লোড করতে DTO projection; remote কলে timeout; কদাচিৎ বদলানো ব্যয়বহুল ডেটার জন্য
**caching**; এবং Java 21 থেকে, বেশিরভাগ সময় অপেক্ষায় থাকা অনেক concurrent রিকোয়েস্ট সামলাতে **virtual thread**।

## বাস্তব জীবনের উপমা

একটি রেস্টুরেন্টে খাবার আসতে দেরি হচ্ছে। নতুন ম্যানেজার দ্রুততর ওভেন কিনতে পারেন (বড় server) বা আরও ওয়েটার নিতে পারেন
(আরও thread)। ভালো ম্যানেজার আগে **stopwatch হাতে রান্নাঘরে দাঁড়ান** এবং দেখেন: শেফ প্রতিটি পেঁয়াজের জন্য আলাদা করে
ভাঁড়ারে যান (N+1), মসলার তাকে কোনো লেবেল নেই বলে প্রতিবার খুঁজতে কয়েক মিনিট লাগে (বাদ পড়া index), আর সারাদিন একই রুটি
হলেও প্রতিটি অর্ডারের জন্য নতুন করে সেঁকা হয় (cache থাকলেই চলত)। এর কোনো সমস্যাই দ্রুততর ওভেনে মেটে না।

## ছবিতে ব্যাখ্যা

```text
 GET /api/books?title=java      মোট 1840 ms   (http.server.requests max থেকে)
 ├─ pool থেকে connection-এর অপেক্ষা     620 ms   <- pool খুব ছোট / connection বেশিক্ষণ আটকে রাখা
 ├─ SQL: select ... from book where lower(title) like ?   (seq scan, 400k rows)   900 ms   <- index
 ├─ SQL: select ... from author where id=? x 20           200 ms   <- N+1
 └─ JSON serialisation                                     20 ms
 সমাধানের পরে: ~45 ms  (index + entity graph + load অনুযায়ী pool-এর আকার)
```

## কোড উদাহরণ

metric উন্মুক্ত করুন এবং যা নজরে রাখতে চান তার চারপাশে একটি custom timer যোগ করুন:

```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
spring:
  datasource:
    hikari:
      maximum-pool-size: 10          # default 10 - size from measurements and the DB's max_connections
      connection-timeout: 3000       # fail fast instead of queueing forever (ms)
  threads:
    virtual:
      enabled: true                  # Java 21 + Spring Boot 3.2+: Tomcat handles requests on virtual threads
```

```java norun
// src/main/java/com/example/library/book/BookCatalogClient.java
package com.example.library.book;

import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import java.time.Duration;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class BookCatalogClient {
    private final RestClient restClient;
    private final Timer timer;

    public BookCatalogClient(RestClient.Builder builder, MeterRegistry registry) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(2));
        factory.setReadTimeout(Duration.ofSeconds(3));          // never wait forever on another system
        this.restClient = builder.baseUrl("https://catalog.example.org").requestFactory(factory).build();
        this.timer = Timer.builder("library.catalog.lookup").register(registry);
    }

    @Cacheable(cacheNames = "bookMetadata", key = "#isbn", unless = "#result == null")
    public BookMetadata lookup(String isbn) {
        return timer.record(() -> restClient.get()
                .uri("/books/{isbn}", isbn)
                .retrieve()
                .body(BookMetadata.class));
    }

    public record BookMetadata(String isbn, String title, String coverUrl) {}
}
```

```java norun
// src/main/java/com/example/library/common/CacheConfig.java
package com.example.library.common;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableCaching
public class CacheConfig {
    // Without a cache library Boot uses a simple ConcurrentHashMap cache (no expiry).
    // Add com.github.ben-manes.caffeine:caffeine and set
    // spring.cache.caffeine.spec=maximumSize=10000,expireAfterWrite=1h for size and time limits.
}
```

```java norun
// Evict when the data changes
@CacheEvict(cacheNames = "bookMetadata", key = "#isbn")
public void refreshMetadata(String isbn) { }
```

যে search ধীর ছিল তার জন্য একটি index (নতুন Flyway migration হিসেবে):

```sql
-- V4__index_book_title.sql  (PostgreSQL: index on the lower-cased title for case-insensitive search)
CREATE INDEX idx_book_title_lower ON book (lower(title));
```

## ধাপে ধাপে বিশ্লেষণ

1. `http.server.requests` (`/actuator/metrics/http.server.requests?tag=uri:/api/books`-এ) বলে দেয় **কোন** endpoint ধীর
   এবং কতবার কল হচ্ছে। Prometheus endpoint (`micrometer-registry-prometheus` সহ) dashboard-কে ডেটা জোগায়।
2. Hikari metric দেখায় রিকোয়েস্ট connection-এর জন্য অপেক্ষা করছে কি না। বেশি connection মানেই ভালো নয় - ডেটাবেসের নিজের
   একটি সীমা আছে, অতিরিক্ত concurrent query-তে সে ধীর হয়ে যায়।
3. client-এ connect ও read **timeout** সেট করা আছে। নইলে ঝুলে থাকা একটি remote system thread আটকে রাখতে রাখতে পুরো
   API-র সাড়া দেওয়া বন্ধ করে দিত।
4. Micrometer `Timer` remote কলটিকে আলাদা করে মাপে, তাই "আমাদের কোড ধীর" আর "তাদের service ধীর" আলাদা করা যায়।
5. `@EnableCaching` ও `@Cacheable` প্রতি ISBN-এর ফলাফল রেখে দেয়। দ্বিতীয় কল network না ছুঁয়েই মেমরি থেকে ফিরে আসে।
   `unless = "#result == null"` ব্যর্থতাকে cache হওয়া থেকে বাঁচায়।
6. ডেটা বদলেছে জানলে `@CacheEvict` বাসি এন্ট্রি সরিয়ে দেয়। Caffeine দিলে সর্বোচ্চ আকার ও expiry-ও পান, তাই cache সীমা
   ছাড়িয়ে বাড়তে পারে না।
7. `lower(title)`-এর উপর functional index থাকলে PostgreSQL প্রতিটি সারি না ঘেঁটেই case-insensitive search-এর উত্তর দিতে
   পারে (খেয়াল করুন: শুরুতে wildcard থাকা `LIKE '%java%'` তবুও B-tree index ব্যবহার করতে পারে না - সেটির সমাধান
   full-text search বা trigram index)।
8. virtual thread দিলে Tomcat প্রতি রিকোয়েস্টে একটি সস্তা virtual thread ব্যবহার করতে পারে। ডেটাবেস বা HTTP-র অপেক্ষায়
   থাকা রিকোয়েস্ট আর দামি platform thread আটকে রাখে না - তবে ডেটাবেসের কাজে আসল সীমা connection pool-ই থাকে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে cache ও timeout যোগ করা হয়েছে। এবারেরটি **মাপা** নিয়ে: একই response time-এর তালিকা গড় হিসেবে আর
percentile হিসেবে খুব আলাদা দেখায়, সমাধানের আগে ও পরে।

```java
import java.util.*;

public class Main {
    static long percentile(List<Long> sorted, int p) {
        int rank = (int) Math.ceil(p / 100.0 * sorted.size());     // nearest-rank method
        return sorted.get(Math.max(rank, 1) - 1);
    }

    static void report(String label, List<Long> millis) {
        List<Long> sorted = millis.stream().sorted().toList();
        long average = Math.round(millis.stream().mapToLong(Long::longValue).average().orElse(0));
        System.out.println(label + ": avg=" + average + " p50=" + percentile(sorted, 50)
                + " p95=" + percentile(sorted, 95) + " max=" + sorted.get(sorted.size() - 1));
    }

    public static void main(String[] args) {
        List<Long> before = new ArrayList<>();
        for (int i = 0; i < 18; i++) before.add(40L);
        before.add(1500L);
        before.add(1800L);

        List<Long> after = new ArrayList<>(Collections.nCopies(18, 40L));
        after.add(70L);
        after.add(90L);

        report("before", before);
        report("after ", after);
    }
}
```

এখানে নতুন যা আছে:

* **p50** হলো সাধারণ একটি রিকোয়েস্ট, **p95** হলো সেই সময় যার নিচে 100টির মধ্যে 95টি রিকোয়েস্ট থাকে।
* সমাধানের আগে সাধারণ রিকোয়েস্ট 40 ms, অথচ গড় 201 ms আর p95 1500 ms: বিশটির মধ্যে দুটি ধীর রিকোয়েস্ট।
* আউটপুট `before: avg=201 p50=40 p95=1500 max=1800` এবং তারপর `after : avg=44 p50=40 p95=70 max=90`।
* median একটুও নড়েনি, তাই শুধু p50 দেখলে সমস্যা ও সাফল্য দুটোই আড়ালে থাকত। প্রতিটি "আগে ও পরে"-র সাথে একটি percentile
  আর সর্বোচ্চ মান জানান।

## সাধারণ ভুলগুলো

* **না মেপে optimise করা** - এবং আবার না মেপেই জয় ঘোষণা করা।
* **সবকিছু cache করা।** বাসি ডেটার বাগ, মেমরির চাপ, আর সবখানে ছড়িয়ে থাকা cache invalidation-এর লজিক।
* **Self-invocation।** একই ক্লাসের অন্য মেথড থেকে `@Cacheable` মেথড কল করলে proxy এড়িয়ে যায়, তাই কিছুই cache হয় না -
  `@Transactional`-এর মতো একই নিয়ম।
* "performance-এর জন্য" **বিশাল connection pool**। ভালোভাবে ব্যবহার হওয়া দশটি connection সাধারণত ডেটাবেস নিয়ে কাড়াকাড়ি
  করা একশটিকে হারিয়ে দেয়।
* **বাইরের কলে কোনো timeout না রাখা।**
* **virtual thread CPU-নির্ভর কাজ দ্রুত করবে ভাবা**, অথবা I/O ঘিরে লম্বা `synchronized` block রাখা, যা virtual thread-কে
  carrier thread-এ pin করে ফেলতে পারে (Java 24-এ অনেকটাই ঠিক হয়েছে, 21-এ এখনো প্রাসঙ্গিক)।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন।

1. **আরেকটি percentile।** report-এ `p99` যোগ করুন। *প্রত্যাশিত:* `before`-এ `p99=1800` এবং `after`-এ `p99=90`।
2. **statement গুনুন।** SQL logging চালু করে ভিন্ন ভিন্ন লেখকের 10টি বই সহ একটি list endpoint কল করুন। *প্রত্যাশিত:*
   entity graph ছাড়া 11টি statement, থাকলে 1টি।
3. **cache-কে কাজ করতে দেখুন।** একটি `@Cacheable` মেথডের ভেতরে log রেখে একই key দিয়ে দুবার কল করুন। *প্রত্যাশিত:*
   log লাইনটি মাত্র একবার দেখা যায়।

কিছু বদলানোর আগে প্রতিটি পরিমাপ লিখে রাখুন; নিজের optimisation-এর ব্যাপারে স্মৃতি বড্ড উদার।

## ছোট অ্যাসাইনমেন্ট

আপনার Library API-তে 10,000টি বই seed করে `hey`, `k6` বা JMeter-এর মতো টুল দিয়ে `GET /api/books?title=java` load test
করুন। p95 latency এবং প্রতি রিকোয়েস্টে SQL statement-এর সংখ্যা লিখে রাখুন। তারপর একটি একটি করে প্রয়োগ করুন এবং প্রতিটির পর
মাপুন: লেখকের জন্য entity graph, functional index, এবং সর্বোচ্চ size সহ pagination। আপনার README-তে "পরিবর্তন -> আগের p95
-> পরের p95" ধরনের ছোট একটি টেবিল লিখুন। সবশেষে লেখক তালিকার endpoint-এ 10 মিনিটের Caffeine expiry সহ `@Cacheable` যোগ
করুন এবং ব্যাখ্যা করুন নতুন যোগ করা একজন লেখক কখন দেখা যাবে।

## সারসংক্ষেপ

* আগে মাপুন: Actuator/Micrometer timer, pool metric ও SQL log দেখায় সময় আসলে কোথায় যায়।
* API-র ধীরগতির বেশিরভাগ ডেটাবেসে: N+1 ঠিক করুন, সঠিক index দিন, paginate করুন, শুধু দরকারি কলাম আনুন।
* remote কলে timeout দিন; `@Cacheable` ও পরিষ্কার eviction নিয়ম দিয়ে ব্যয়বহুল, কদাচিৎ বদলানো ডেটা cache করুন।
* virtual thread I/O-নির্ভর concurrency-তে সাহায্য করে; আসল সীমা থেকে যায় connection pool ও ডেটাবেস।
* এরপর: ক্লাসিক design pattern এবং Spring নিজে সেগুলো কীভাবে ব্যবহার করে।
