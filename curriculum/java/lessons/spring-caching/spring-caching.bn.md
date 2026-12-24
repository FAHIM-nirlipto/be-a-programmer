---
title: "Spring-এ Caching"
objectives:
  - cache-aside ব্যাখ্যা করা এবং একটি hit, miss, expiry ও eviction ট্রেস করা।
  - ফলাফল যা যা কিছুর উপর নির্ভর করে তার সবটা key-তে রেখে @Cacheable, @CachePut ও @CacheEvict ব্যবহার করা।
  - "\"এই মান কত পুরোনো হলে চলবে?\" প্রশ্ন থেকে expiry ঠিক করা এবং commit-এর পরে evict করা।"
  - stampede থেকে ডেটাবেসকে রক্ষা করা, আর local cache ও Redis-এর মধ্যে বেছে নেওয়া।
quiz:
  - question: cache-aside প্যাটার্নে cache miss হলে কী ঘটে?
    options:
      - "কলকারী একটি error পায় এবং পরে আবার চেষ্টা করে"
      - "অ্যাপ্লিকেশন মূল উৎস থেকে মানটি আনে, cache-এ রাখে এবং ফেরত দেয়"
      - "cache ডেটাবেস থেকে পুরো টেবিলটি কপি করে"
      - "ডেটাবেস নিজেই মানটি cache-এ লিখে দেয়"
    explanation: অ্যাপ্লিকেশন cache-এর পাশে দাঁড়িয়ে কাজটি নিজে করে - দেখা, আনা, রাখা। আপনার মেথডকে ঘিরে @Cacheable ঠিক এটুকুই করে।
  - question: "`price(long productId, String customerGroup)` মেথডে `@Cacheable(cacheNames = \"prices\", key = \"#productId\")` দেওয়া আছে। কী সমস্যা হবে?"
    options:
      - "কিছুই না, product id তো unique"
      - "যে গ্রাহক-দল প্রথমে জিজ্ঞেস করবে, এন্ট্রিটি না যাওয়া পর্যন্ত বাকি সব দল তারই দাম দেখবে"
      - "শুরুর সময়েই Spring জানাবে key-র একটি অংশ নেই"
      - "মানটি কখনো রাখা হবে না, কারণ একটি parameter বাদ পড়েছে"
    explanation: ফলাফল যা যা কিছুর উপর নির্ভর করে, key-তে তার সবই থাকতে হয়। এখানে একজন খুচরা ক্রেতা পাইকারি দাম দেখে ফেলতে পারেন। key attribute না দিলে Spring দুটি parameter-ই ব্যবহার করত।
  - question: এটি কী প্রিন্ট করে?
    explanation: ডেটাবেসের পরিবর্তন cache পর্যন্ত পৌঁছায় না, তাই পুরোনো দাম 20-ই দেখানো হয়। eviction-এর পর পরের কলটি miss হয় এবং 25 নিয়ে আসে।
  - question: কোন মানটি শুধু দশ মিনিটের expiry দিয়ে, আর কিছু না করেই, নিশ্চিন্তে cache করা যায়?
    options:
      - "বুকিং চলার সময় কয়টি আসন বাকি আছে"
      - "যে balance দেখে ঠিক হয় টাকা পাঠানো যাবে কি না"
      - "ঠিকানার ফর্মে দেখানো 64 জেলার তালিকা"
      - "এইমাত্র block করা একজন ব্যবহারকারীর permission"
    explanation: যে তালিকা প্রায় কখনোই বদলায় না, তা দশ মিনিট পিছিয়ে থাকলে ক্ষতি নেই। বাকি তিনটিতে মানটি দিয়ে একটি সিদ্ধান্ত নেওয়া হয়, আর পুরোনো মান সেই সিদ্ধান্তকে ভুল করে দেয়।
  - question: জনপ্রিয় একটি এন্ট্রির মেয়াদ যে মুহূর্তে শেষ হলো, ঠিক তখনই অনেক রিকোয়েস্ট এসে সবাই একই ব্যয়বহুল query চালাল। একে কী বলে, আর কীসে কাজ হয়?
    options:
      - "Deadlock; সব transaction ছোট করুন"
      - "Cache stampede; একজন কলকারীকে আনতে দিন, বাকিরা ফলাফলের অপেক্ষায় থাকুক, যেমন sync = true দিয়ে"
      - "N+1 সমস্যা; fetch join ব্যবহার করুন"
      - "Self-invocation; মেথডটি অন্য ক্লাসে নিন"
    explanation: এন্ট্রিটি যতক্ষণ আছে, cache ততক্ষণই মূল উৎসকে রক্ষা করে। প্রতি key-তে একজন loader থাকলে অপেক্ষমাণ সবার জন্য একটি query-ই যথেষ্ট।
  - question: তিনটি product 600 সেকেন্ডের expiry পায়, সাথে id-র উপর নির্ভর করে সামান্য বাড়তি সময়। এটি কী প্রিন্ট করে?
    explanation: "7 % 10 হলো 7, 14 % 10 হলো 4, 21 % 10 হলো 1। এন্ট্রিগুলোর মেয়াদ আর একই সেকেন্ডে শেষ হয় না, তাই আবার আনার কাজটিও ছড়িয়ে যায়। এই বাড়তি সময়কে বলে jitter।"
  - question: আপনার অ্যাপ্লিকেশনের চারটি instance চলে, প্রতিটিতে নিজস্ব Caffeine cache। একজন অ্যাডমিন একটি দাম বদলালেন, আর @CacheEvict দেওয়া মেথডটি চলল। গ্রাহকরা কী দেখবেন?
    options:
      - "সবখানে নতুন দাম, কারণ Caffeine অন্য instance-গুলোকে জানিয়ে দেয়"
      - "একটি instance-এ নতুন দাম; বাকি তিনটি মেয়াদ শেষ না হওয়া পর্যন্ত পুরোনোটি দেখাতে পারে"
      - "একটি error, কারণ Caffeine শুধু একটি instance-এ চলে"
      - "সব instance-এ চিরকাল পুরোনো দাম"
    explanation: Caffeine থাকে একটি JVM-এর মেমরিতে, আর eviction হয়েছে সেই instance-এ যেটি রিকোয়েস্টটি সামলেছে। এতটুকু দেরি চললে ছোট expiry দিন, না চললে Redis-এর মতো shared cache নিন।
exercise:
  prompt: >
    ডেলিভারি ফি জেলা এবং ডেলিভারির ধরন - দুটোর উপরই নির্ভর করে। নিচের cache-এ key হিসেবে আছে শুধু জেলা, তাই কেউ একবার
    `express` চাইলে তারপর সবাই express ফি পায়। `fee`-তে key ঠিক করুন, যাতে প্রতিটি সমন্বয়ের নিজস্ব এন্ট্রি থাকে। ধীর হিসাবটি
    প্রতি সমন্বয়ে একবারই চলতে পারবে।
  hint: "record FeeKey(String district, String type) {}-এর মতো একটি record দুই অংশের নিরাপদ key, কারণ equals ও hashCode এর সাথেই আসে।"
---

## কেন এটা গুরুত্বপূর্ণ

আগের লেসনে একটি লাইন, `@Cacheable`, একটি ধীর lookup-কে দ্রুত করে দিয়েছিল। ওই লাইনটি সহজ। কঠিন অংশ শুরু হয় পরদিন: একজন গ্রাহক
গতকালের দাম দেখছেন, block করা একজন ব্যবহারকারী চারটির একটি server-এ এখনো ঢুকতে পারছেন, আর ঠিক 10:00টায় সবচেয়ে জনপ্রিয়
এন্ট্রিটির মেয়াদ শেষ হতেই ডেটাবেস একসাথে পাঁচশ একই query পাচ্ছে। cache হলো **সত্যের দ্বিতীয় একটি কপি**, আর যেকোনো কপিই
পুরোনো হতে পারে। এই লেসন সেটি নিয়ন্ত্রণে রাখা নিয়ে: কী cache করা যায়, কোন key দিয়ে, কত সময়ের জন্য, কে সরায়, আর যে মুহূর্তে
সেটি থাকে না তখন কী হয়।

## সহজ ব্যাখ্যা

`@Cacheable`-এর পেছনের প্যাটার্নটি হলো **cache-aside**। অ্যাপ্লিকেশন আগে cache-এ দেখে। **hit** হলে সেটিই ফেরত দেয়। **miss**
হলে মূল উৎসকে জিজ্ঞেস করে, উত্তরটি রেখে দেয়, তারপর ফেরত দেয়। cache নিজে ডেটাবেসকে চেনেই না।

Spring আপনাকে annotation দেয়, আর রাখার কাজটি ছেড়ে দেয় একটি provider-এর হাতে:

| Annotation | মেথডের ভেতরের কোড চলে | cache-এর উপর প্রভাব |
|---|---|---|
| `@Cacheable` | শুধু miss হলে | ফলাফলটি রাখে |
| `@CachePut` | সবসময় | এন্ট্রির জায়গায় ফলাফলটি বসায় |
| `@CacheEvict` | সবসময় | একটি এন্ট্রি সরায়, `allEntries = true` হলে সব |

এগুলোর কোনোটি যোগ করার আগে পাঁচটি প্রশ্নের উত্তর দিন:

1. **লাভ আছে কি?** পড়া হয় প্রায়ই, বদলায় কদাচিৎ, আনতে খরচ বেশি।
2. **key কী?** ফলাফল যা যা কিছুর উপর নির্ভর করে তার সব: id, ভাষা, গ্রাহক-দল, page। `key` attribute না দিলে Spring সব parameter
   ব্যবহার করে।
3. **মানটি কত পুরোনো হলে চলবে?** এই ব্যবসায়িক প্রশ্ন থেকেই আসে **expiry** (TTL, time to live)। "সর্বোচ্চ দশ মিনিট" একটি উত্তর;
   "নির্ভর করে" কোনো উত্তর নয়।
4. **কে evict করবে?** যে যে পথে ডেটা বদলায় তার প্রতিটি: অ্যাডমিন পেজ, রাতের import, support-এর script।
5. **চাপের মধ্যে miss হলে কী হবে?** একসাথে একশ কলকারী এলে কয়টি query শুরু হবে?

**Expiry আর eviction একে অন্যের পরিপূরক।** eviction পরিবর্তনকে দ্রুত চোখে আনে, কিন্তু কোনো না কোনো পথ কেউ ভুলে যাবেই। expiry
হলো নিরাপত্তা জাল: একটি ভুল কতক্ষণ বাঁচতে পারবে তার সীমা বেঁধে দেয়।

**Cache stampede** হয় যখন জনপ্রিয় একটি এন্ট্রি উধাও হয় আর সব কলকারী একসাথে সেটি আবার আনতে যায়। প্রতিকার তিনটি: প্রতি key-তে একজন
loader (`sync = true`), প্রতিটি expiry-র সাথে সামান্য random বাড়তি সময় (**jitter**) যাতে সব এন্ট্রির মেয়াদ একসাথে শেষ না হয়,
আর মেয়াদ শেষের আগেই নতুন করে আনা।

**Local না shared?** *Caffeine* এন্ট্রি রাখে আপনার JVM-এর মেমরিতে: ভীষণ দ্রুত, কিন্তু প্রতিটি instance-এর নিজস্ব কপি। *Redis*
আলাদা একটি server: সব instance-এর জন্য একটিই কপি, বিনিময়ে একটি network কল আর এমন আরেকটি সিস্টেম যা বিকল হতে পারে।

## বাস্তব জীবনের উপমা

একজন দোকানকর্মী বারবার অফিসে না গিয়ে জনপ্রিয় পণ্যের দাম কাউন্টারের একটি কার্ডে লিখে রাখেন। এটাই cache। কার্ডে চাই **নিখুঁত
লেবেল**: শুধু "চাল" নয়, "চাল, 5 kg বস্তা" (key)। সন্ধ্যায় কার্ডটি ফেলে দেওয়া হয় (expiry)। অফিস দাম বদলালে কাউকে কার্ডের পুরোনো
দামটি কেটে দিতে হয় (eviction) - আর কাউন্টার চারটি হলে **চারটি** কার্ডে (local cache)। সবাই দেখতে পায় এমন একটি বড় বোর্ড (Redis)
থাকলে এ ঝামেলা থাকে না, তবে দাম পড়তে ঘুরে তাকাতে হয়। আর ভিড়ের মধ্যে কার্ডটি হারিয়ে গেলে নয়জন কর্মী যেন একসাথে অফিসে না দৌড়ান:
একজন যাবেন, আটজন অপেক্ষা করবেন (একজন loader)।

## ছবিতে ব্যাখ্যা

```text
 GET product 7
      |
      v
 +---------+   hit: কপিটি ফেরত (1 ms-এরও কম)
 |  cache  |-------------------------------------------> কলকারী
 +---------+
      | miss
      v
 +----------+  query (40 ms)   TTL 10 min দিয়ে রাখা
 | database |-----------------> cache -----------------> কলকারী
 +----------+

 commit-এর আগে evict করলে একটি ফাঁক তৈরি হয়:

  admin  (transaction)      cache                 গ্রাহকের রিকোয়েস্ট
  UPDATE price 90
  evict product 7  -------> (ফাঁকা)
                                      <---------- miss, ডেটাবেস পড়ে: এখনো 100
                            100 রাখে  <----------
  COMMIT (এখন 90)
                            100 পুরোনো, তবু TTL শেষ না হওয়া পর্যন্ত থাকে

 commit-এর পরে evict করলে: পরের miss পড়ে 90।
```

## কোড উদাহরণ

লাগবে `spring-boot-starter-cache` ও একটি provider, এখানে `com.github.ben-manes.caffeine:caffeine`। নিচের configuration প্রতিটি
cache-কে আকারের সীমা আর একটি expiry দেয়:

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

## ধাপে ধাপে বিশ্লেষণ

1. আগের লেসনের মতোই `@EnableCaching` থাকে ছোট একটি configuration ক্লাসে। Spring Boot-এর documentation এটি main ক্লাসে না রাখার
   পরামর্শ দেয়, কারণ তাহলে প্রতিটি test slice-এও caching বাধ্যতামূলক হয়ে যায়।
2. classpath-এ Caffeine থাকলে Spring Boot তার cache manager সাজিয়ে দেয়। `spec` আকারের সীমা ও expiry ঠিক করে। কোনো provider না
   থাকলে পাবেন মেমরিতে রাখা সাধারণ একটি map, **expiry ছাড়া** - পরীক্ষা করে দেখার জন্য ঠিক, production-এর জন্য নয়।
3. `ProductView` ছোট, immutable একটি record, JPA entity নয়। cache-এ রাখা entity detached থাকে, lazy field-এ গিয়ে ব্যর্থ হতে
   পারে, আর কোনো কলকারী সেটি বদলালে বাকি সবার কপিও বদলে যায়।
4. `sync = true` provider-কে বলে, অনুপস্থিত একটি key-র মান যেন একটিমাত্র thread হিসাব করে। এর সাথে `unless` ও একাধিক cache নাম
   চলে না। lock-টি একটি application instance-এর ভেতরের; এটি আপনার সব server-কে সমন্বয় করবে, এমন আশা করবেন না।
5. অচেনা product হলে exception ছোড়া হয়, আর exception cache হয় না। আক্রমণকারীরা লক্ষ লক্ষ অস্তিত্বহীন id চাইলে প্রতিটি রিকোয়েস্টই
   ডেটাবেসে পৌঁছাবে। তেমন হলে `Optional` ফেরত দিন এবং "নেই" উত্তরটিও অল্প সময়ের জন্য cache করুন।
6. `changePrice` cache ছোঁয় না। এটি একটি event প্রকাশ করে, আর `@TransactionalEventListener` চলে কেবল transaction commit হলে।
   rollback হলে কিছুই evict হয় না - দরকারও নেই। সাবধান: transaction-এর **বাইরে** প্রকাশ করলে এমন event নিঃশব্দে হারিয়ে যায়, যদি না
   `fallbackExecution = true` দেন।
7. ছোট্ট একটি ফাঁক থেকেই যায়: যে রিকোয়েস্ট commit-এর আগে পুরোনো সারিটি পড়েছে, সে eviction-এর ঠিক পরেই সেটি cache-এ রেখে দিতে
   পারে। এমনটি কদাচিৎ হয়, আর দশ মিনিটের expiry ক্ষতির সীমা টেনে দেয়। দুটি ব্যবস্থাই থাকার কারণ এটাই।
8. তিনটি annotation-ই কাজ করে Spring proxy-র মাধ্যমে। তাই মেথডগুলো public হতে হবে, আর কল আসতে হবে **অন্য** একটি bean থেকে।

একাধিক instance হলে provider বদলান, জাভা কোড একই থাকবে। তখন মানগুলোকে serialisable হতে হবে:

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

## আরেকটি উদাহরণ

একটি stampede-এর খরচ কত, আর প্রতিকারে লাভ কতটা? ছোট এই simulation-এ Spring বা thread কিছুই লাগে না। আধা সেকেন্ডের মধ্যে 50টি
রিকোয়েস্ট এলে ডেটাবেস থেকে আনার কাজ কয়বার শুরু হয়, আর সবচেয়ে খারাপ সেকেন্ডটিতে কয়টি এন্ট্রির মেয়াদ শেষ হয় - এটি তা-ই গোনে।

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

এখানে নতুন যা আছে:

* প্রথম আনার কাজটি শেষ হতে 300 ms লাগে, ততক্ষণ প্রতিটি রিকোয়েস্ট ফাঁকা cache পায়। ফলাফল `everyone loads: 30 queries`, বিপরীতে
  `one loader:     1 query`।
* বাস্তবে অবস্থা আরও খারাপ: 30টি সমান্তরাল query একে অন্যকে ধীর করে, তাই আনতে আরও সময় লাগে, আর miss-ও আরও বাড়ে।
* restart বা import-এর পর সব এন্ট্রি একই সময়ে রাখা হয়। expiry একই হলে `1200 entries in one second` একসাথে বিদায় নেয়; সর্বোচ্চ এক
  মিনিটের jitter দিলে মাত্র `20`।
* দুটি প্রতিকার আলাদা দুটি সমস্যার জন্য। একজন loader রক্ষা করে **একটি** জনপ্রিয় key-র বেলায়, আর jitter রক্ষা করে যখন **অনেকগুলো**
  key-র মেয়াদ একসাথে শেষ হয়।

## সাধারণ ভুলগুলো

* **প্রয়োজনের চেয়ে ছোট key।** ভাষা, গ্রাহক-দল বা page বাদ পড়ে, আর একজন আরেকজনের ডেটা দেখে। সবচেয়ে বিপজ্জনক রূপ: key-তে user id
  না রেখে ব্যক্তিগত ডেটা cache করা।
* **Expiry নেই, আকারের সীমা নেই।** cache তখন memory leak হয়ে যায়, আর ভুলে যাওয়া একটি ভুল পরের restart পর্যন্ত বেঁচে থাকে।
* **একই জিনিসের দুটি আলাদা key।** রাখার সময় `key = "#id"`, আর সরানোর সময় `"'product-' + #id"`: eviction সফল হয়, কিন্তু কিছুই
  সরায় না।
* **Cache-এ থাকা অবজেক্ট বদলানো।** Caffeine-এ সব কলকারী একই অবজেক্ট পায়। immutable record ও বদলানো যায় না এমন লিস্ট cache করুন।
* **ধীর query আড়াল করতে cache করা।** প্রথম কলকারী আর প্রতিটি miss তবুও অপেক্ষা করে। আগে বাদ পড়া index-টি ঠিক করুন।
* **Redis-এর সাথে দোকানও মরে যাওয়া।** timeout ছোট রাখুন, আর cache বন্ধ থাকলে কী হয় টেস্ট করুন। স্বাভাবিকভাবে cache-এর error কলকারী
  পর্যন্ত পৌঁছায়; একটি `CacheErrorHandler` সেটি log করে মেথডটিকে চলতে দিতে পারে।
* **Cache দেখে সিদ্ধান্ত নেওয়া।** product পেজে cache করা stock দেখান, কিন্তু অর্ডার নেওয়ার সময় আসলটি যাচাই করুন।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন। প্রথম দুটির জন্য উদাহরণের প্রোগ্রামটিই যথেষ্ট।

1. **আরও ধীর ডেটাবেস।** `LOAD_MS` করুন `450`। *প্রত্যাশিত:* `everyone loads: 45 queries`, আর একজন loader হলে এখনো `1 query`।
2. **কম jitter।** `worstSecond(10)` কল করুন। *প্রত্যাশিত:* `120`, কারণ 1200টি এন্ট্রি 10টি আলাদা সেকেন্ডে ছড়ায়।
3. **সবচেয়ে বেশি কত পুরোনো?** TTL 10 মিনিট, রাতের import কিছুই evict করে না, আর সেটি 02:00টায় একটি দাম বদলায়। এন্ট্রিটি 01:59-এ
   রাখা হয়ে থাকলে একজন গ্রাহক সর্বশেষ কখন পর্যন্ত পুরোনো দাম দেখতে পারেন? *প্রত্যাশিত:* 02:09। এন্ট্রিটি 02:01-এ রাখা হলে তাতে
   নতুন দামই থাকত।

3 নম্বরে একটি সময়রেখা এঁকে নিলে সুবিধা হয়। নতুন প্রতিটি cache-এর বেলায় এটি করুন।

## ছোট অ্যাসাইনমেন্ট

আপনার নিজের API-র category তালিকা ও একটি করে product দেখানোর endpoint-এ caching যোগ করুন।

1. দুটির জন্যই পাঁচটি উত্তর (লাভ, key, বয়স, eviction, চাপের মধ্যে miss) README-র একটি টেবিলে লিখুন।
2. দুটিই Caffeine দিয়ে বানান। commit-এর পরে evict করুন, আর যেসব পথে ডেটা বদলায় তার সবগুলোর তালিকা করুন।
3. এমন একটি টেস্ট লিখুন যা service-কে দুবার কল করে এবং mock repository দিয়ে যাচাই করে যে ডেটাবেসে মাত্র একটি কল গেছে। দ্বিতীয় একটি
   টেস্ট দাম বদলাবে এবং নতুন মানটি আশা করবে।
4. cache-এর metric প্রকাশ করুন, আর load tool দিয়ে 1,000 রিকোয়েস্টের পর **hit ratio** লিখে রাখুন। Caffeine হলে spec-এ
   `recordStats` যোগ করুন, যাতে hit ও miss গোনা হয়।
5. `spring.cache.type=none` দিয়ে cache বন্ধ করে load test আবার চালান। cache-টি রাখা কি সার্থক ছিল?

## সারসংক্ষেপ

* Cache-aside: দেখা, miss হলে আনা, রাখা। Spring একটি proxy-র মাধ্যমে আপনার মেথডকে ঘিরে এটি করে।
* ফলাফল যা যা কিছুর উপর নির্ভর করে key-তে তার সবই থাকে; TTL উত্তর দেয় "কত পুরোনো হলে চলবে?"
* ডেটা বদলায় এমন প্রতিটি পথে commit-এর পরে evict করুন, আর নিরাপত্তা জাল হিসেবে expiry রাখুন।
* প্রতি key-তে একজন loader আর jitter ডেটাবেসকে stampede থেকে রক্ষা করে।
* Local cache সবচেয়ে দ্রুত, shared cache সব instance-কে একমত রাখে; দুটোই পুরোনো হতে পারে, তাই এগুলো দেখে কখনো সিদ্ধান্ত নেবেন
  না।
* এরপর: Kafka দিয়ে messaging, যেখানে service-গুলো নতুন দামের মতো পরিবর্তনের কথা একে অন্যকে জানায়।
