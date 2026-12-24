---
id: spring-caching
title: Caching with Spring
module: spring-caching
order: 1
difficulty: advanced
minutes: 60
language: java
prerequisites: [spring-performance]
objectives:
  - Explain cache-aside and trace a hit, a miss, an expiry and an eviction.
  - Use @Cacheable, @CachePut and @CacheEvict with keys that contain everything the result depends on.
  - Choose an expiry time from the question "how old may this value be?" and evict after the commit.
  - Protect the database from a stampede and decide between a local cache and Redis.
challenges: [spring-caching-ch-ttl-simulator, spring-caching-ch-stale-price-mission]
quiz:
  - type: choice
    question: In the cache-aside pattern, what happens on a cache miss?
    options:
      - "The caller gets an error and tries again later"
      - "The application loads the value from the source, stores it in the cache and returns it"
      - "The cache copies the complete table from the database"
      - "The database writes the value into the cache by itself"
    answer: 1
    explanation: The application stands beside the cache and does the work itself - look, load, store. That is exactly what @Cacheable does around your method.
  - type: choice
    question: "A method `price(long productId, String customerGroup)` is annotated with `@Cacheable(cacheNames = \"prices\", key = \"#productId\")`. What goes wrong?"
    options:
      - "Nothing, the product id is unique"
      - "The first customer group that asks decides the price that all other groups see until the entry goes away"
      - "Spring reports a missing key component at startup"
      - "The value is never stored, because one parameter is missing"
    answer: 1
    explanation: The key must contain everything the result depends on. Here a wholesale price can be shown to a retail customer. Without the key attribute Spring would have used both parameters.
  - type: output
    question: What does this print?
    code: |
      Map<String, Integer> cache = new HashMap<>();
      Map<String, Integer> database = new HashMap<>(Map.of("pen", 20));
      cache.computeIfAbsent("pen", database::get);
      database.put("pen", 25);
      System.out.println(cache.computeIfAbsent("pen", database::get));
      cache.remove("pen");
      System.out.println(cache.computeIfAbsent("pen", database::get));
    answer: |
      20
      25
    explanation: The change in the database does not reach the cache, so the old price 20 is still served. After the eviction the next call is a miss and loads 25.
  - type: choice
    question: Which value may be cached with an expiry of ten minutes and nothing else, without harm?
    options:
      - "The number of seats left while people are booking"
      - "The balance that decides whether a transfer is allowed"
      - "The list of the 64 districts shown in an address form"
      - "The permissions of a user who has just been blocked"
    answer: 2
    explanation: Being ten minutes behind does no damage to a list that almost never changes. In the other three cases a decision is made with the value, and an old value makes it wrong.
  - type: choice
    question: Many requests arrive in the same moment in which a popular entry expires, and all of them run the same expensive query. What is this called and what helps?
    options:
      - "Deadlock; shorten all transactions"
      - "Cache stampede; let one caller load while the others wait for the result, for example with sync = true"
      - "N+1 problem; use a fetch join"
      - "Self-invocation; move the method to another class"
    answer: 1
    explanation: The cache protects the source only as long as the entry exists. With a single loader per key, one query is enough for all the waiting callers.
  - type: output
    question: Three products get an expiry of 600 seconds plus a small extra that depends on the id. What does this print?
    code: |
      for (int id = 1; id <= 3; id++) {
          int extra = id * 7 % 10;
          System.out.println(600 + extra);
      }
    answer: |
      607
      604
      601
    explanation: "7 % 10 is 7, 14 % 10 is 4, 21 % 10 is 1. The entries no longer expire in the same second, so their reloads are spread out. This extra is called jitter."
  - type: choice
    question: Your application runs as four instances with a Caffeine cache in each. An administrator changes a price, and the method with @CacheEvict runs. What do customers see?
    options:
      - "The new price everywhere, because Caffeine informs the other instances"
      - "The new price on one instance; the other three may show the old one until their entry expires"
      - "An error, because Caffeine allows only one instance"
      - "The old price forever on all instances"
    answer: 1
    explanation: Caffeine lives in the memory of one JVM, and the eviction happened in the instance that handled the request. Use a short expiry if that is acceptable, or a shared cache such as Redis.
exercise:
  prompt: >
    Delivery fees depend on the district AND on the delivery type. The cache below uses only the district as the key, so
    after somebody asks for `express` everyone gets the express fee. Correct the key in `fee` so that each combination
    has its own entry. The slow calculation may run only once per combination.
  language: java
  starter: |
    import java.util.HashMap;
    import java.util.Map;

    public class Main {
        static final Map<String, Integer> cache = new HashMap<>();
        static int slowCalls = 0;

        static int calculate(String district, String type) {
            slowCalls++;
            int base = district.equals("Dhaka") ? 60 : 120;
            return type.equals("express") ? base * 2 : base;
        }

        static int fee(String district, String type) {
            return cache.computeIfAbsent(district, key -> calculate(district, type));
        }

        public static void main(String[] args) {
            System.out.println(fee("Dhaka", "express"));
            System.out.println(fee("Dhaka", "normal"));
            System.out.println(fee("Khulna", "normal"));
            System.out.println(fee("Dhaka", "normal"));
            System.out.println("slow calls: " + slowCalls);
        }
    }
  expectedOutput: |
    120
    60
    120
    60
    slow calls: 3
  hint: "A record such as record FeeKey(String district, String type) {} is a safe key with two parts, because it brings equals and hashCode along."
  solution: |
    import java.util.HashMap;
    import java.util.Map;

    public class Main {
        record FeeKey(String district, String type) {}

        static final Map<FeeKey, Integer> cache = new HashMap<>();
        static int slowCalls = 0;

        static int calculate(String district, String type) {
            slowCalls++;
            int base = district.equals("Dhaka") ? 60 : 120;
            return type.equals("express") ? base * 2 : base;
        }

        static int fee(String district, String type) {
            return cache.computeIfAbsent(new FeeKey(district, type), key -> calculate(district, type));
        }

        public static void main(String[] args) {
            System.out.println(fee("Dhaka", "express"));
            System.out.println(fee("Dhaka", "normal"));
            System.out.println(fee("Khulna", "normal"));
            System.out.println(fee("Dhaka", "normal"));
            System.out.println("slow calls: " + slowCalls);
        }
    }
---

## Why it matters

In the last lesson `@Cacheable` made a slow lookup fast with one line. That line is easy. The difficult part begins the day
after: a customer sees yesterday's price, a blocked user can still log in on one server of four, and at 10:00 exactly, when
the most popular entry expires, the database receives five hundred identical queries. A cache is a **second copy of the
truth**, and every copy can be old. This lesson is about controlling that: what may be cached, under which key, for how long,
who removes it, and what happens at the moment it is missing.

## The simple explanation

**Cache-aside** is the pattern behind `@Cacheable`. The application looks into the cache first. A **hit** is returned. On a
**miss** it asks the source, stores the answer and returns it. The cache itself does not know the database.

Spring gives you annotations and leaves the storage to a provider:

| Annotation | Method body runs | Effect on the cache |
|---|---|---|
| `@Cacheable` | only on a miss | stores the result |
| `@CachePut` | always | replaces the entry with the result |
| `@CacheEvict` | always | removes one entry, or everything with `allEntries = true` |

Before you add one of them, answer five questions:

1. **Is it worth it?** Read often, changed rarely, expensive to get.
2. **What is the key?** Everything the result depends on: id, language, customer group, page. Without a `key` attribute,
   Spring uses all parameters.
3. **How old may the value be?** This business question gives the **expiry** (TTL, time to live). "At most ten minutes" is an
   answer, "it depends" is not.
4. **Who evicts it?** Every path that changes the data: the admin page, the import at night, the support script.
5. **What happens on a miss under load?** If a hundred callers arrive together, how many queries start?

**Expiry and eviction complement each other.** Eviction makes changes visible quickly, but someone will forget a path. The
expiry is the safety net: it limits how long a mistake can live.

**A cache stampede** occurs when a popular entry disappears and all callers reload it at once. Three remedies: one loader per
key (`sync = true`), a little random extra time for each expiry (**jitter**) so that entries do not expire together, and
reloading before the expiry.

**Local or shared?** *Caffeine* keeps entries in the memory of your JVM: extremely fast, but each instance has its own copy.
*Redis* is a separate server: one copy for all instances, at the price of a network call and one more system that can fail.

## Real-world analogy

A shop assistant writes the prices of popular products on a card at the counter instead of walking to the office each time.
That is a cache. The card needs a **precise label**: "Rice, 5 kg bag", not just "rice" (key). In the evening it is thrown
away (expiry). When the office changes a price, someone must cross out the old one on the card (eviction) - and if there are
four counters, on **four** cards (local caches). One large board that everybody can see (Redis) solves that, but you have to
turn round to read it. And when the card gets lost during the rush, nine assistants must not run to the office together: one
goes, eight wait (single loader).

## Visual explanation

```text
 GET product 7
      |
      v
 +---------+   hit: return the copy (under 1 ms)
 |  cache  |-------------------------------------------> caller
 +---------+
      | miss
      v
 +----------+  query (40 ms)   store with TTL 10 min
 | database |-----------------> cache -----------------> caller
 +----------+

 Evicting BEFORE the commit opens a gap:

  admin  (transaction)      cache                 customer request
  UPDATE price 90
  evict product 7  -------> (empty)
                                      <---------- miss, reads the database: still 100
                            stores 100 <---------
  COMMIT (now 90)
                            100 is old and stays until the TTL ends

 Evicting AFTER the commit: the next miss reads 90.
```

## Code example

You need `spring-boot-starter-cache` and a provider, here `com.github.ben-manes.caffeine:caffeine`. The configuration gives
every cache a size limit and an expiry:

```yaml
spring:
  cache:
    cache-names: products, categories
    caffeine:
      spec: maximumSize=10000,expireAfterWrite=10m
```

```java norun
// src/main/java/com/example/shop/product/ProductCatalog.java
package com.example.shop.product;

import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductCatalog {
    private final ProductRepository products;

    public ProductCatalog(ProductRepository products) {
        this.products = products;
    }

    @Cacheable(cacheNames = "products", key = "#id", sync = true)     // one loader per key
    @Transactional(readOnly = true)
    public ProductView find(long id) {
        return products.findById(id)
                .map(p -> new ProductView(p.getId(), p.getName(), p.getPriceTaka()))
                .orElseThrow(() -> new ProductNotFoundException(id));
    }
}
```

```java norun
// src/main/java/com/example/shop/product/ProductAdmin.java
package com.example.shop.product;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;

@Service
public class ProductAdmin {
    private final ProductRepository products;
    private final ApplicationEventPublisher events;

    public ProductAdmin(ProductRepository products, ApplicationEventPublisher events) {
        this.products = products;
        this.events = events;
    }

    @Transactional
    public void changePrice(long id, int priceTaka) {
        Product product = products.findById(id).orElseThrow(() -> new ProductNotFoundException(id));
        product.setPriceTaka(priceTaka);
        events.publishEvent(new PriceChanged(id));               // announced now, handled after the commit
    }
}

record PriceChanged(long productId) {}

@Component
class ProductCacheCleaner {
    @TransactionalEventListener                                  // default phase: AFTER_COMMIT
    @CacheEvict(cacheNames = "products", key = "#event.productId()")
    public void on(PriceChanged event) {
        // the annotation does the work
    }
}
```

## Step-by-step walkthrough

1. `@EnableCaching` stands on a small configuration class, as in the last lesson. The Spring Boot documentation recommends
   keeping it off the main class, because caching would then be mandatory in every test slice as well.
2. With Caffeine on the classpath Spring Boot configures its cache manager. `spec` sets the size limit and the expiry.
   Without any provider you get a plain in-memory map **without expiry**, which is fine for trying out but not for production.
3. `ProductView` is a small immutable record and not the JPA entity. An entity in a cache is detached, may fail on lazy
   fields, and a caller who changes it changes the copy of everyone else.
4. `sync = true` asks the provider to let only one thread compute a missing key. With it, `unless` and several cache names
   are not supported. The lock counts for one application instance; do not expect it to coordinate all your servers.
5. An unknown product throws an exception, and exceptions are not cached. If attackers request millions of ids that do not
   exist, every request reaches the database. In that case return an `Optional` and cache the "not there" for a short time.
6. `changePrice` does not touch the cache. It publishes an event, and `@TransactionalEventListener` runs only when the
   transaction has been committed. If it rolls back, nothing is evicted - and nothing needs to be. Beware: published **outside** a
   transaction, such an event is silently dropped, unless you set `fallbackExecution = true`.
7. A tiny gap remains: a request that read the old row before the commit may store it just after the eviction. That is rare,
   and the expiry of ten minutes limits the damage. This is why both mechanisms are there.
8. All three annotations work through the Spring proxy. The methods must be public and called from **another** bean.

For several instances, change the provider and keep the Java code. Values must then be serialisable:

```yaml
spring:
  data:
    redis:
      host: redis
      timeout: 500ms                # a slow cache must not block the shop
  cache:
    cache-names: products, categories
    redis:
      time-to-live: 10m
```

## Another worked example

What does a stampede cost, and what do the remedies bring? This small simulation needs no Spring and no threads. It counts how
many database loads start when 50 requests arrive within half a second, and how many entries expire in the worst second.

```java
import java.util.HashMap;
import java.util.Map;

public class Main {
    static final int LOAD_MS = 300;                               // one database load takes 300 ms

    static int loads(boolean oneLoaderPerKey) {
        int started = 0;
        int readyAt = Integer.MAX_VALUE;                          // when the value is in the cache
        for (int time = 0; time < 500; time += 10) {              // a request every 10 ms
            if (time >= readyAt) continue;                        // hit
            if (oneLoaderPerKey && started > 0) continue;         // wait for the load that is running
            started++;
            readyAt = Math.min(readyAt, time + LOAD_MS);
        }
        return started;
    }

    static int worstSecond(int jitterSeconds) {
        Map<Integer, Integer> expiring = new HashMap<>();
        for (int key = 0; key < 1200; key++) {                    // 1200 entries stored at second 0
            int expiry = 600 + (jitterSeconds == 0 ? 0 : key % jitterSeconds);
            expiring.merge(expiry, 1, Integer::sum);
        }
        return expiring.values().stream().mapToInt(Integer::intValue).max().orElse(0);
    }

    public static void main(String[] args) {
        System.out.println("everyone loads: " + loads(false) + " queries");
        System.out.println("one loader:     " + loads(true) + " query");
        System.out.println("same expiry:    " + worstSecond(0) + " entries in one second");
        System.out.println("60 s jitter:    " + worstSecond(60) + " entries in one second");
    }
}
```

What is new here:

* Until the first load is finished after 300 ms, every request finds an empty cache. The result is
  `everyone loads: 30 queries` against `one loader:     1 query`.
* In real life it is worse: 30 parallel queries slow each other down, so the load takes longer and even more requests miss.
* After a restart or an import all entries are stored at the same time. With the same expiry, `1200 entries in one second`
  leave together; with up to a minute of jitter only `20`.
* The two remedies solve different problems. One loader protects **one** popular key, jitter protects against **many** keys
  that expire together.

## Common mistakes

* **A key that is too small.** Language, customer group or page is missing, and users see each other's data. The most
  dangerous form: caching personal data without the user id in the key.
* **No expiry, no size limit.** The cache becomes a memory leak and keeps a forgotten error alive until the next restart.
* **Two different keys for the same thing.** `key = "#id"` when storing and `"'product-' + #id"` when evicting: the eviction
  succeeds and removes nothing.
* **Changing a cached object.** With Caffeine all callers receive the same object. Cache immutable records and unmodifiable
  lists.
* **Caching in order to hide a slow query.** The first caller and every miss still wait. Repair the missing index first.
* **A shop that dies together with Redis.** Set short timeouts, and test what happens when the cache is off. By default an
  error of the cache reaches the caller; a `CacheErrorHandler` can log it and let the method run instead.
* **Using the cache to decide.** Show the cached stock on the product page, but check the real one when the order is placed.

## Try it yourself

Three drills. The first two need only the example program.

1. **A slower database.** Set `LOAD_MS` to `450`. *Expected:* `everyone loads: 45 queries`, still `1 query` with one loader.
2. **Less jitter.** Call `worstSecond(10)`. *Expected:* `120`, because 1200 entries spread over 10 different seconds.
3. **How old at worst?** The TTL is 10 minutes, the night import does not evict anything, and it changes a price at 02:00.
   Until when can a customer see the old price at the latest, if the entry was stored at 01:59? *Expected:* 02:09. If the
   entry had been stored at 02:01, it would already hold the new price.

For drill 3 it helps to draw a time line. Do this for every cache you introduce.

## Mini assignment

Add caching to the list of categories and to the single product of your own API.

1. Write the five answers (worth it, key, age, eviction, miss under load) for both in a table in your README.
2. Implement both with Caffeine. Evict after the commit, and list every path that changes the data.
3. Write a test that calls the service twice and checks with a mock repository that only one call reached the database. A
   second test changes the price and expects the new value.
4. Expose the metrics of the cache and note the **hit ratio** after 1,000 requests with a load tool. With Caffeine, add
   `recordStats` to the spec so that hits and misses are counted.
5. Switch the cache off with `spring.cache.type=none` and run the load test again. Was the cache worth it?

## Summary

* Cache-aside: look, load on a miss, store. Spring does it around your method through a proxy.
* The key contains everything the result depends on; the TTL answers "how old may it be?".
* Evict after the commit on every path that changes the data, and keep the expiry as the safety net.
* One loader per key and jitter protect the database from a stampede.
* A local cache is fastest, a shared cache keeps instances consistent; both can be old, so never decide with them.
* Next: messaging with Kafka, where services tell each other about changes such as a new price.
