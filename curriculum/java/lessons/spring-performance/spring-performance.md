---
id: spring-performance
title: "Performance and Optimisation for Spring Boot APIs"
module: spring-performance
order: 1
difficulty: advanced
minutes: 45
language: java
prerequisites: [spring-deployment]
objectives:
  - Measure before optimising, using Actuator metrics, Micrometer timers and SQL logs.
  - Fix the most common database bottlenecks - N+1 queries, missing indexes, unbounded queries - and size the connection pool.
  - Cache expensive, rarely changing results with @EnableCaching and @Cacheable, including eviction.
  - Explain when Java 21 virtual threads help a Spring Boot application.
challenges: [spring-performance-ch-predict-query-count, spring-performance-ch-pool-bottleneck]
quiz:
  - type: choice
    question: Users report a slow book search. What should you do first?
    options:
      - "Add @Cacheable to every service method"
      - "Measure: check the request timing metrics and the SQL that runs for that request"
      - "Double the server's memory"
      - "Rewrite the service in another language"
    answer: 1
    explanation: Without measurements you optimise guesses. Metrics and SQL logs show where the time actually goes.
  - type: choice
    question: When is @Cacheable a good fit?
    options:
      - "For data that changes on every request"
      - "For expensive results that are read often and change rarely, with a clear eviction rule"
      - "For write operations"
      - "For per-user security decisions"
    answer: 1
    explanation: Caching trades freshness for speed. It pays off when reads dominate and staleness is controlled.
  - type: choice
    question: What do virtual threads (spring.threads.virtual.enabled=true) mainly improve?
    options:
      - "CPU-heavy calculations"
      - "Throughput of request handling that spends most of its time waiting on I/O, without large platform-thread pools"
      - "Garbage collection pauses"
      - "SQL query plans"
    answer: 1
    explanation: Virtual threads are cheap to block. They help I/O-bound workloads; they do not make computation faster.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      Map<String, Integer> cache = new HashMap<>();
      int[] computed = {0};
      for (String k : List.of("a", "b", "a", "a")) {
          cache.computeIfAbsent(k, key -> { computed[0]++; return key.length(); });
      }
      System.out.println(computed[0] + " " + cache.size());
    answer: "2 2"
    explanation: computeIfAbsent only runs the expensive function for keys that are not cached yet.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      int pool = 10;
      int holdMillis = 200;
      int perSecond = pool * 1000 / holdMillis;
      System.out.println(perSecond + " " + pool * 1000 / (holdMillis / 4));
    answer: "50 200"
    explanation: >
      Ten connections held 200 ms each can serve at most 50 requests per second. Holding them for a quarter of the
      time gives four times the throughput without adding a single connection.
  - type: choice
    question: The average response time is 80 ms but users complain that the app "sometimes hangs". What should you look at?
    options:
      - "Only the average, because it describes all requests"
      - "High percentiles such as p95 and p99, and the maximum, which show the slow tail that the average hides"
      - "The size of the JAR file"
      - "The number of Java classes"
    answer: 1
    explanation: >
      Many fast requests pull the average down. A few very slow ones are invisible in it but very visible to the
      people who wait for them.
exercise:
  prompt: >
    A lookup of book metadata from an external catalogue is slow. Wrap it in a cache so repeated ISBNs are served
    from memory, and count hits and slow calls. The starter checks the cache but never stores anything in it, so
    every request is slow. Fix lookup().
  language: java
  starter: |
    import java.util.*;

    public class Main {
        static int slowCalls = 0;
        static int hits = 0;
        static final Map<String, String> cache = new HashMap<>();

        static String slowCatalogLookup(String isbn) {
            slowCalls++;                       // imagine 300 ms of network time here
            return switch (isbn) {
                case "9780132350884" -> "Clean Code";
                case "9780134685991" -> "Effective Java";
                default -> "Unknown";
            };
        }

        static String lookup(String isbn) {
            String cached = cache.get(isbn);
            if (cached != null) {
                hits++;
                return cached;
            }
            return slowCatalogLookup(isbn);   // TODO: remember the result
        }

        public static void main(String[] args) {
            List<String> requests = List.of("9780132350884", "9780134685991", "9780132350884",
                    "9780132350884", "9999999999999", "9780134685991");
            for (String isbn : requests) lookup(isbn);
            System.out.println("first result: " + lookup("9780132350884"));
            System.out.println("requests=" + (requests.size() + 1) + " slowCalls=" + slowCalls + " hits=" + hits);
        }
    }
  expectedOutput: |
    first result: Clean Code
    requests=7 slowCalls=3 hits=4
  hint: "After calling slowCatalogLookup, put the result into the cache before returning it."
  solution: |
    import java.util.*;

    public class Main {
        static int slowCalls = 0;
        static int hits = 0;
        static final Map<String, String> cache = new HashMap<>();

        static String slowCatalogLookup(String isbn) {
            slowCalls++;                       // imagine 300 ms of network time here
            return switch (isbn) {
                case "9780132350884" -> "Clean Code";
                case "9780134685991" -> "Effective Java";
                default -> "Unknown";
            };
        }

        static String lookup(String isbn) {
            String cached = cache.get(isbn);
            if (cached != null) {
                hits++;
                return cached;
            }
            String value = slowCatalogLookup(isbn);
            cache.put(isbn, value);
            return value;
        }

        public static void main(String[] args) {
            List<String> requests = List.of("9780132350884", "9780134685991", "9780132350884",
                    "9780132350884", "9999999999999", "9780134685991");
            for (String isbn : requests) lookup(isbn);
            System.out.println("first result: " + lookup("9780132350884"));
            System.out.println("requests=" + (requests.size() + 1) + " slowCalls=" + slowCalls + " hits=" + hits);
        }
    }
---

## Why it matters

A feature that takes three seconds to respond is a broken feature, and a server that falls over when a school's
whole class logs in at 9:00 is a broken product. Performance work is also where developers waste the most time:
optimising code that was never slow while the real problem - one missing index, one N+1 loop - sits elsewhere. This
lesson teaches the professional order of operations: **measure, find the bottleneck, fix the biggest one,
measure again**.

## The simple explanation

For a typical Spring Boot API the time of a request goes to, in roughly this order of likelihood:

1. **The database** - too many queries (N+1), queries without a suitable index, or loading far too many rows.
2. **Waiting for other systems** - HTTP calls to slow services, without timeouts.
3. **Waiting for resources** - all database connections in the pool are busy, so requests queue.
4. **Your own Java code** - rarely the problem, unless it does something quadratic over big lists.

Tools you already have:

* **Actuator + Micrometer** record a timer for every HTTP endpoint (`http.server.requests`) with count, total and
  max time, plus connection-pool metrics (`hikaricp.connections.active`, `...pending`).
* **SQL logging** in development shows how many statements one request runs.
* **The database's `EXPLAIN ANALYZE`** shows whether a query uses an index.

Fixes, matched to causes: fetch joins or entity graphs for N+1; indexes for slow filters and sorts; pagination for
big lists; DTO projections to load only needed columns; timeouts for remote calls; **caching** for expensive data
that changes rarely; and, since Java 21, **virtual threads** to handle many concurrent requests that mostly wait.

## Real-world analogy

A restaurant's food is late. The new manager could buy faster ovens (a bigger server) or hire more waiters (more
threads). A good manager first **stands in the kitchen with a stopwatch** and finds that the chef walks to the
storeroom for every single onion (N+1), that the spice shelf has no labels so every search takes minutes (missing
index), and that the bread is baked fresh for each order although it is the same bread all day (a cache would do).
None of those problems is solved by a faster oven.

## Visual explanation

```text
 GET /api/books?title=java      total 1840 ms   (from http.server.requests max)
 ├─ waiting for a pooled connection     620 ms   <- pool too small / connections held too long
 ├─ SQL: select ... from book where lower(title) like ?   (seq scan, 400k rows)   900 ms   <- index
 ├─ SQL: select ... from author where id=? x 20           200 ms   <- N+1
 └─ JSON serialisation                                     20 ms
 after fixes: ~45 ms  (index + entity graph + pool sized for the load)
```

## Code example

Expose metrics and add a custom timer around something you want to watch:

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

An index for the search that was slow (as a new Flyway migration):

```sql
-- V4__index_book_title.sql  (PostgreSQL: index on the lower-cased title for case-insensitive search)
CREATE INDEX idx_book_title_lower ON book (lower(title));
```

## Step-by-step walkthrough

1. `http.server.requests` (at `/actuator/metrics/http.server.requests?tag=uri:/api/books`) tells you **which**
   endpoint is slow and how often it is called. The Prometheus endpoint (with `micrometer-registry-prometheus`)
   feeds dashboards.
2. Hikari metrics show whether requests wait for connections. More connections is not automatically better - the
   database has its own limit and slows down with too many concurrent queries.
3. The client sets connect and read **timeouts**. A remote system that hangs would otherwise tie up threads until the
   whole API stops responding.
4. A Micrometer `Timer` measures the remote call separately, so you can tell "our code is slow" from "their service is
   slow".
5. `@EnableCaching` plus `@Cacheable` store results per ISBN. The second call returns from memory without touching
   the network. `unless = "#result == null"` avoids caching failures.
6. `@CacheEvict` removes stale entries when you know the data changed. With Caffeine you also get a maximum size and
   expiry, so the cache cannot grow without bound.
7. A functional index on `lower(title)` lets PostgreSQL answer the case-insensitive search without scanning every row
   (note: a leading-wildcard `LIKE '%java%'` still cannot use a B-tree index - full-text search or trigram indexes
   solve that).
8. Virtual threads let Tomcat use a cheap virtual thread per request. Requests that wait on the database or HTTP no
   longer hold an expensive platform thread - but the connection pool remains the real limit for database work.

## Another worked example

The first example added a cache and timeouts. This one is about **measuring**: the same list of response times looks
very different as an average and as percentiles, before and after a fix.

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

What is new here:

* **p50** is the typical request, **p95** is the time that 95 of 100 requests stay under.
* Before the fix the typical request is 40 ms, yet the average is 201 ms and p95 is 1500 ms: two slow requests out
  of twenty.
* The output is `before: avg=201 p50=40 p95=1500 max=1800` and then `after : avg=44 p50=40 p95=70 max=90`.
* The median did not move at all, so looking only at p50 would hide both the problem and the success. Report a
  percentile and the maximum with every "before and after".

## Common mistakes

* **Optimising without measuring** - and declaring victory without measuring again.
* **Caching everything.** Stale data bugs, memory pressure, and cache invalidation logic spread everywhere.
* **Self-invocation.** Calling a `@Cacheable` method from another method in the same class bypasses the proxy, so
  nothing is cached - the same rule as `@Transactional`.
* **Huge connection pools** "for performance". Ten well-used connections usually beat a hundred fighting for the
  database.
* **No timeouts on outgoing calls.**
* **Expecting virtual threads to speed up CPU-heavy work** or long `synchronized` blocks around I/O, which can pin
  virtual threads to carrier threads (largely fixed in Java 24, still relevant on 21).

## Try it yourself

Three drills.

1. **Another percentile.** Add `p99` to the report. *Expected:* `before` shows `p99=1800` and `after` shows `p99=90`.
2. **Count the statements.** Enable SQL logging and call one list endpoint with 10 books by different authors.
   *Expected:* 11 statements without an entity graph, 1 with it.
3. **See the cache work.** Call a `@Cacheable` method twice with the same key and log inside the method.
   *Expected:* the log line appears only once.

Write every measurement down before you change anything; memory is kind to your own optimisations.

## Mini assignment

Load-test `GET /api/books?title=java` in your Library API with 10,000 seeded books using a tool such as `hey`,
`k6` or JMeter. Record the p95 latency and the number of SQL statements per request. Then apply, one at a time and
measuring after each: an entity graph for the author, the functional index, and pagination with a maximum size.
Write a short table "change -> p95 before -> p95 after" in your README. Finally add `@Cacheable` to the author list
endpoint with a Caffeine expiry of 10 minutes and explain when a newly added author becomes visible.

## Summary

* Measure first: Actuator/Micrometer timers, pool metrics and SQL logs show where time really goes.
* Most API slowness is in the database: fix N+1, add the right indexes, paginate, select only needed columns.
* Set timeouts on remote calls; cache expensive, rarely changing data with `@Cacheable` and clear eviction rules.
* Virtual threads help I/O-bound concurrency; the connection pool and the database stay the real limits.
* Next: classic design patterns and how Spring itself uses them.
