---
title: "Kafka দিয়ে Messaging"
objectives:
  - topic, partition, key, offset ও consumer group ব্যাখ্যা করা এবং কোন record কোন consumer পাবে তা আগেভাগে বলা।
  - KafkaTemplate ও @KafkaListener দিয়ে event পাঠানো ও গ্রহণ করা।
  - retry-র সীমা বেঁধে দেওয়া, যেসব record কখনো সফল হবে না সেগুলো dead-letter topic-এ সরানো এবং consumer lag পড়া।
  - consumer-কে idempotent বানানো, কারণ Kafka প্রতিটি record অন্তত একবার পৌঁছায়, একাধিকবারও পৌঁছাতে পারে।
quiz:
  - question: একটি topic-এ 4টি partition, আর একই consumer group-এর 6টি consumer সেটি subscribe করেছে। কয়টি consumer record পাবে?
    options:
      - "6টি, Kafka record-গুলো সমানভাবে ভাগ করে দেয়"
      - "4টি, প্রতিটি partition group-এর ঠিক একটি consumer-এর, আর দুটি consumer বসে থাকে"
      - "1টি, একটি group-এ সবসময় একটিই সক্রিয় consumer থাকে"
      - "24টি, প্রতিটি consumer প্রতিটি partition পড়ে"
    explanation: একটি consumer group-এর ভেতরে একটি partition এক সময়ে একটি consumer-ই পড়ে। তাই সমান্তরালে কাজ করার সর্বোচ্চ সীমা হলো partition-এর সংখ্যা।
  - question: একটি অর্ডারের event-গুলো যে ক্রমে ঘটেছে, সেই ক্রমেই প্রক্রিয়া করতে হবে। record-এর key কী দেবেন?
    options:
      - "random একটি UUID, যাতে চাপ ভালোভাবে ছড়ায়"
      - "মিলিসেকেন্ডে এখনকার সময়"
      - "অর্ডারের id"
      - "topic-এর নাম"
    explanation: একই key-র record একই partition-এ যায়, আর partition-এর ভেতরে Kafka ক্রম ঠিক রাখে। আলাদা partition-এর মধ্যে ক্রমের কোনো নিশ্চয়তা নেই।
  - question: এটি কী প্রিন্ট করে?
    explanation: আগে থেকে জানা id হলে Set.add false ফেরত দেয়। পাঁচবার পৌঁছানো থেকে ই-মেইল যায় তিনটি; idempotent consumer-এর ভাবনাটি এটাই।
  - question: একটি consumer ডেলিভারিটি নিজের ডেটাবেসে রাখল, কিন্তু offset commit হওয়ার আগেই crash করল। restart-এর পর কী হবে?
    options:
      - "record-টি হারিয়ে যাবে"
      - "record-টি আবার আসবে, তাই consumer-কে চিনতে হবে যে এটি আগেই সামলানো হয়েছে"
      - "Kafka ডেটাবেসের এন্ট্রিটি দেখে record-টি বাদ দেবে"
      - "producer event-টি আবার পাঠাবে"
    explanation: group শেষ commit করা offset থেকে চালিয়ে যায়, আর সেটি এখনো এই record-কেই দেখাচ্ছে। এর নাম at-least-once delivery - কিছু হারায় না, তবে duplicate আসা স্বাভাবিক।
  - question: একটি consumer group একটি partition পড়ছে। তার lag কত?
    explanation: Lag হলো কয়টি record অপেক্ষায় আছে। একটিমাত্র সংখ্যা তেমন কিছু বলে না; কিন্তু কয়েক মিনিট ধরে lag বাড়তে থাকলে বুঝবেন consumer খুব ধীর, নয়তো আটকে গেছে।
  - question: একটি record-এ এমন একটি জেলার নাম আছে যার অস্তিত্ব নেই, তাই প্রতিবারই এটি ব্যর্থ হয়। সবচেয়ে ভালো ব্যবস্থা কোনটি?
    options:
      - "কাজ না হওয়া পর্যন্ত সীমাহীনভাবে retry করা"
      - "exception ধরে চুপচাপ থাকা"
      - "এ ধরনের error-এ retry না করা, record-টি dead-letter topic-এ পাঠানো এবং alarm দেওয়া"
      - "topic মুছে আবার শুরু করা"
    explanation: Retry সাময়িক error-এ কাজে লাগে। ভুল ডেটা ভুলই থাকে, আর অশেষ retry ওই partition-এ তার পেছনের সব record আটকে দেয়। dead-letter topic-এ রাখলে সেটি পরীক্ষা করে আবার পাঠানো যায়।
  - question: invoice service আর delivery service - দুটিরই প্রতিটি OrderPlaced event দরকার। কীভাবে configure করবেন?
    options:
      - "দুটিতেই একই group id, যাতে তারা topic-টি ভাগ করে নেয়"
      - "প্রতিটি service-এর নিজস্ব group id"
      - "producer প্রতিটি event দুবার পাঠাবে"
      - "একটি service event পড়ে HTTP দিয়ে অন্যটিকে পাঠাবে"
    explanation: প্রতিটি group-এর নিজস্ব offset থাকে এবং সে সব record পায়। group id এক হলে প্রতিটি event দুই service-এর মাত্র একটিতে পৌঁছাত।
exercise:
  prompt: >
    তিনটি অর্ডারের event 3টি partition-এ ছড়ানো হচ্ছে। `partitionFor` মূলত Kafka-র মতোই কাজ করে: একই key সবসময় একই
    partition-এ নিয়ে যায়। কিন্তু producer key হিসেবে দিচ্ছে event id, তাই একই অর্ডারের event আলাদা আলাদা partition-এ গিয়ে পড়ছে
    এবং ভুল ক্রমে প্রক্রিয়া হতে পারে। `main`-এ সঠিক key বেছে নিন, যাতে কোনো অর্ডার ভাগ হয়ে না যায়।
  hint: "যেসব event-এর ক্রম ঠিক থাকতে হবে, তাদের সবার মধ্যে কোন মানটি একই?"
---

## কেন এটা গুরুত্বপূর্ণ

একজন গ্রাহক অর্ডার দিলেন। invoice, ডেলিভারি, SMS, পরিসংখ্যান - সবাই খবরটি চায়। order service যদি প্রত্যেককে HTTP দিয়ে কল করে,
গ্রাহককে সবচেয়ে ধীরটির জন্য অপেক্ষা করতে হয়, আর SMS provider বন্ধ থাকলে কেউই অর্ডার দিতে পারেন না। **Kafka** থাকলে order
service একটি event লেখে - "অর্ডার 501 দেওয়া হয়েছে" - আর তার কাজ শেষ। আগ্রহী প্রতিটি service নিজের গতিতে সেটি পড়ে, এক ঘণ্টা পরে
হলেও। এই স্বাধীনতার দাম আছে: event দুবার আসতে পারে, অপেক্ষায় পড়ে থাকতে পারে, বা কোনো ব্যবহারকারী টের পাওয়ার আগেই ঘণ্টার পর ঘণ্টা
ব্যর্থ হতে পারে। এই লেসন দুই দিকই দেখায়, আর দেখায় সেই অভ্যাসগুলো যা messaging-কে নির্ভরযোগ্য করে।

## সহজ ব্যাখ্যা

Kafka একটি server (**broker**, সাধারণত কয়েকটি একসাথে), যা event-গুলো আসার ক্রমেই জমা রাখে। এটি একটি **log**, ডাকবাক্স নয়: পড়লে
event সরে যায় না। কতদিন রাখা হবে তা topic-এর একটি setting।

| শব্দ | অর্থ |
|---|---|
| **Record** (event, message) | একটি key, একটি value ও কিছু header |
| **Topic** | নাম দেওয়া log, যেমন `order-events` |
| **Partition** | একটি topic কয়েকটি partition-এ ভাগ করা; প্রতিটি নিজেই ক্রম মেনে চলা একটি log |
| **Offset** | নিজের partition-এর ভেতরে একটি record-এর নম্বর |
| **Key** | partition ঠিক করে: একই key, একই partition |
| **Consumer group** | একই group id-র consumer-রা, যারা কাজ ভাগ করে নেয় |

চারটি নিয়মেই বেশিরভাগ আচরণের ব্যাখ্যা মেলে:

1. **ক্রম থাকে শুধু একটি partition-এর ভেতরে।** যাদের ক্রম ঠিক থাকতে হবে, তাদের key এক হতে হবে।
2. **একটি group-এ প্রতিটি partition একটি consumer-এর।** partition-এর চেয়ে বেশি consumer থাকলে বাড়তিরা বসে থাকে। (Kafka-র নতুন
   *share group* অন্যভাবে কাজ করে; এই লেসন ক্লাসিক consumer group নিয়ে।)
3. **প্রতিটি group সবকিছু পড়ে।** `invoice` ও `delivery` group একে অন্যকে বিরক্ত করে না, কারণ প্রত্যেকের নিজস্ব offset আছে।
4. **একটি group নিজের অবস্থান মনে রাখে**, এরপর যে record চায় তার **offset commit করে**। crash-এর পর সেখান থেকেই চলতে থাকে।

4 নম্বর নিয়ম থেকেই আসে পৌঁছানোর নিশ্চয়তা। আগে কাজ, পরে commit করলে মাঝখানের crash-এ record দ্বিতীয়বার আসে: **at least once**। আগে
commit করলে crash-এ record হারায়: **at most once**। Spring আগে কাজ করে। তাই আপনার consumer-কে **idempotent** হতে হবে: একই event
দুবার সামলানোর ফল আর একবার সামলানোর ফল যেন একই হয়।

**Error** দুই রকম। *সাময়িক* error (ডেটাবেসে পৌঁছানো যাচ্ছে না) কয়েকবার **retry** পাওয়ার যোগ্য, প্রতিবার আগের চেয়ে লম্বা বিরতিতে।
*স্থায়ী* error (ভুল ডেটা) কখনো সফল হয় না; এমন একটি **poison pill** তার partition আটকে দিতে পারে। শেষ চেষ্টার পর record-টি যায়
**dead-letter topic**-এ (DLT), যেখানে মানুষ সেটি দেখতে পারে।

## বাস্তব জীবনের উপমা

বড় একটি পারিবারিক ব্যবসার হিসাবের খাতার কথা ভাবুন। অফিস প্রতিটি নতুন অর্ডার খাতার শেষে লেখে (topic) এবং প্রতিটি লাইনে একটি নম্বর
দেয় (offset)। কেউ পাতা ছেঁড়ে না। প্যাকিংয়ের লোক আর হিসাবরক্ষক দুজনেই পুরো খাতা পড়েন, যার যার **নিজের বুকমার্ক** দিয়ে (consumer
group)। কাজ অনেক, তাই খাতা তিন খণ্ডে (partition), আর প্যাকিংয়ের প্রতিটি কর্মীর দায়িত্বে একটি খণ্ড; চতুর্থ কর্মীর পড়ার কিছু থাকত
না। একই গ্রাহকের সব লাইন একই খণ্ডে যায়, তাই "অর্ডার দিয়েছেন" সবসময় "বাতিল করেছেন"-এর উপরে থাকে। কর্মী বুকমার্ক সরান প্যাক করার
**পরে**। মাঝখানে বিদ্যুৎ গেলে কাল তিনি একই লাইন আবার পড়বেন - আর আগে তাকে দেখে নেবেন পার্সেলটি তৈরি আছে কি না (idempotency)। যে
লাইন কেউ পড়তে পারে না সেটি একটি লাল কাগজে টুকে মালিকের কাছে দেওয়া হয় (DLT), যাতে বাকি কাজ চলতে পারে।

## ছবিতে ব্যাখ্যা

```text
 order service                    topic order-events                        consumer group

 key=order-501 --+     partition 0 | 0 | 1 | 2 | 3 | 4 |            group "delivery"
 key=order-502 --+-->  partition 1 | 0 | 1 | 2 |                      C1 <- partition 0
 key=order-503 --+     partition 2 | 0 | 1 | 2 | 3 |                  C2 <- partition 1, 2
                                                                    group "invoice"
     একই key -> একই partition -> ক্রম ঠিক থাকে                          C1 <- partition 0, 1, 2

 "delivery" group-এর চোখে partition 0:

   | 0 | 1 | 2 | 3 | 4 |  <- নতুন record আসে এখানে (log end offset 5)
               ^
               committed offset 3   -> record 3 ও 4 অপেক্ষায়: lag = 2

 ব্যর্থতার পথ:

   record --> listener --error--> 1 s, 2 s, 4 s পরে retry --তবুও ব্যর্থ--> order-events-dlt + alarm
                 |                                                                   |
                 ok --> offset commit হয় <--------------------------------------------+
```

## কোড উদাহরণ

`spring-kafka` dependency থাকলে Spring Boot 3.5 template ও listener container আপনার হয়ে সাজিয়ে দেয়।

```yaml
spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
      acks: all                                   # wait until the in-sync replicas have the record
    consumer:
      group-id: delivery
      auto-offset-reset: earliest                 # a NEW group starts at the beginning
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        "[spring.deserializer.value.delegate.class]": org.springframework.kafka.support.serializer.JsonDeserializer
        "[spring.json.trusted.packages]": com.example.shop.events
```

```java norun
// Producer side: the event and the class that sends it
package com.example.shop.events;

import java.util.UUID;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

public record OrderPlaced(UUID eventId, long orderId, String district, int totalTaka) {}

@Component
class OrderEventPublisher {
    private final KafkaTemplate<String, Object> kafka;

    OrderEventPublisher(KafkaTemplate<String, Object> kafka) {
        this.kafka = kafka;
    }

    @TransactionalEventListener                                   // only after the order is committed
    void on(OrderPlaced event) {
        kafka.send("order-events", String.valueOf(event.orderId()), event)      // topic, key, value
                .whenComplete((result, error) -> {
                    if (error != null) {
                        System.err.println("not sent: " + event.eventId() + " " + error.getMessage());
                    }
                });
    }
}
```

```java norun
// Consumer side: create the delivery exactly once in effect
@Component
class DeliveryListener {
    private final JdbcTemplate jdbc;
    private final DeliveryService deliveries;

    DeliveryListener(JdbcTemplate jdbc, DeliveryService deliveries) {
        this.jdbc = jdbc;
        this.deliveries = deliveries;
    }

    @KafkaListener(topics = "order-events", concurrency = "3")    // up to three partitions in parallel
    @Transactional
    public void on(OrderPlaced event) {
        int inserted = jdbc.update(
                "insert into processed_event (event_id) values (?) on conflict do nothing", event.eventId());
        if (inserted == 0) {
            return;                                               // seen before: nothing to do
        }
        deliveries.create(event.orderId(), event.district());     // same transaction as the insert
    }
}
```

```java norun
@Configuration
class KafkaConfig {
    @Bean
    NewTopic orderEvents() {
        return TopicBuilder.name("order-events").partitions(3).build();
    }

    @Bean
    NewTopic orderEventsDlt() {
        return TopicBuilder.name("order-events-dlt").partitions(3).build();
    }

    @Bean
    DefaultErrorHandler errorHandler(KafkaTemplate<?, ?> template) {
        var backOff = new ExponentialBackOffWithMaxRetries(3);    // three retries after the first attempt
        backOff.setInitialInterval(1_000);
        backOff.setMultiplier(2);                                 // 1 s, 2 s, 4 s
        var handler = new DefaultErrorHandler(new DeadLetterPublishingRecoverer(template), backOff);
        handler.addNotRetryableExceptions(UnknownDistrictException.class);
        return handler;                                           // Boot attaches it to the listeners
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. **Event।** `OrderPlaced` নামটি অতীত কাল বোঝায়, আর এর নিজস্ব `eventId` আছে। id-টি একবারই তৈরি হয়, event তৈরির সময়, পাঠানোর
   সময় নয়। নইলে duplicate চেনার উপায় থাকত না।
2. **Key।** key হলো অর্ডারের id। একটি অর্ডারের "placed", "paid" ও "cancelled" এই ক্রমেই পড়া হবে।
3. **পাঠানো হয় asynchronous ভাবে।** `send` ফেরত দেয় একটি `CompletableFuture`। এটি উপেক্ষা করলে কোনোদিন জানবেন না broker
   record-টি নেয়নি। commit আর send-এর মাঝখানে অ্যাপ্লিকেশন তবুও crash করতে পারে; এই ফাঁক বন্ধ করে **outbox pattern**, যার দেখা
   পাবেন microservices-এর লেসনে।
4. **পড়া।** Spring প্রতি record-এ একবার listener কল করে। স্বাভাবিক নিয়মে, এক poll-এ আসা সব record-এর কাজ শেষ হলে সে offset commit
   করে। listener exception ছুড়লে দায়িত্ব নেয় error handler।
5. **`ErrorHandlingDeserializer`।** পড়া যায় না এমন JSON আপনার মেথড কল হওয়ার আগেই ব্যর্থ হয়। এই wrapper সমস্যাটি error
   handler-এর হাতে দেয়; এটি না থাকলে consumer বারবার একই record-এ হোঁচট খেত।
6. **Idempotency।** `event_id`-র উপর primary key থাকায় insert সফল হতে পারে একবারই। (`on conflict do nothing` হলো PostgreSQL-এর
   syntax।) insert আর ডেলিভারি একই transaction-এ, তাই হয় দুটোই থাকে, নয় কোনোটিই না।
7. **Retry।** আপনার নিজের bean না থাকলে Spring for Apache Kafka 3.3 কোনো বিরতি ছাড়াই একটি record মোট দশবার চেষ্টা করে, তারপর শুধু
   log করে - আপনার দিক থেকে event-টি হারিয়ে গেল। এখানে বাড়তে থাকা তিনটি বিরতির পর আসে dead-letter topic।
   `UnknownDistrictException` হলে retry বাদ, কারণ অপেক্ষা করলে ডেটা ঠিক হয় না।
8. **DLT।** স্বাভাবিক নিয়মে record যায় `<topic>-dlt`-এ, একই নম্বরের partition-এ। তাই DLT-তে অন্তত মূল topic-এর সমান partition থাকতে
   হবে।
9. এই retry-গুলো partition-কে **আটকে রাখে**: পেছনের record-রা সাত সেকেন্ড পর্যন্ত অপেক্ষা করে। `@RetryableTopic` retry-গুলো আলাদা
   topic-এ সরিয়ে নেয়, তাই বাকিরা এগোতে পারে - কিন্তু তখন ক্রম হারিয়ে যায়। ব্যবসার যা দরকার সেটিই বাছুন।

## আরেকটি উদাহরণ

এই simulation চলে কোনো broker ছাড়াই। একটি partition, একটি consumer group: crash, retry আর poison pill-এর সময় committed offset-এর
কী হয় দেখুন।

```java
import java.util.*;

public class Main {
    record Event(String id, String district) {}

    static final List<Event> log = List.of(new Event("e1", "Dhaka"), new Event("e2", "Sylhet"),
            new Event("e3", "Atlantis"), new Event("e4", "Khulna"));
    static final Set<String> processed = new HashSet<>();      // the table processed_event
    static final List<String> deadLetters = new ArrayList<>();
    static int committed = 0;                                  // next offset to read

    static void handle(Event event) {
        if (event.district().equals("Atlantis")) throw new IllegalArgumentException("unknown district");
        System.out.println(processed.add(event.id())
                ? "  delivery created for " + event.id()
                : "  duplicate " + event.id() + " ignored");
    }

    static void run(int crashBeforeCommitOf) {
        for (int offset = committed; offset < log.size(); offset++) {
            Event event = log.get(offset);
            for (int attempt = 1; attempt <= 3; attempt++) {
                try {
                    handle(event);
                    break;
                } catch (IllegalArgumentException e) {
                    System.out.println("  attempt " + attempt + " failed: " + e.getMessage());
                    if (attempt == 3) deadLetters.add(event.id());
                }
            }
            if (offset == crashBeforeCommitOf) {
                System.out.println("  crash before the commit");
                return;
            }
            committed = offset + 1;
        }
    }

    public static void main(String[] args) {
        System.out.println("first start");
        run(1);
        System.out.println("restart at offset " + committed + ", lag " + (log.size() - committed));
        run(-1);
        System.out.println("committed " + committed + ", dead letters " + deadLetters);
    }
}
```

এখানে নতুন যা আছে:

* প্রথমবার চালানোর সময় `e2`-র কাজ হয়, কিন্তু commit আর হয় না। restart-এর পর প্রোগ্রাম প্রিন্ট করে
  `restart at offset 1, lag 3`, আর `e2` আবার আসে: `duplicate e2 ignored`। set-টি না থাকলে দ্বিতীয় একটি পার্সেল রওনা দিত।
* `e3` তিনবার ব্যর্থ হয়, `attempt 1 failed: unknown district` এভাবে। তারপর record-টি একপাশে সরিয়ে রেখে offset এগোয়, তাই `e4`
  পৌঁছে যায়। শেষ লাইন `committed 4, dead letters [e3]`।
* আসল consumer-এ এই error-এ আপনি একবারও retry করতেন না; সেই কাজটি করে `addNotRetryableExceptions`।
* group শুধু committed offset-টিই মনে রাখে। "কোন record-গুলো ব্যর্থ হয়েছে" তা রাখতে হবে অন্য কোথাও - DLT-তে।

## সাধারণ ভুলগুলো

* **সবখানে "exactly once" আছে ভাবা।** transaction দিয়ে Kafka থেকে পড়ে আবার Kafka-তেই লেখার বেলায় Kafka এটি দেয়। কিন্তু একটি ই-মেইল
  বা আপনার নিজের ডেটাবেস জড়ালেই idempotent consumer দরকার।
* **ক্রমের গুরুত্ব আছে, অথচ key নেই বা key random।** এক partition-এর টেস্টে চলে, production-এ ব্যর্থ হয়।
* **না ভেবে পরে partition-এর সংখ্যা বাড়ানো।** তখন একই key অন্য partition-এ যেতে পারে, ফলে একটি অর্ডারের পুরোনো ও নতুন event আলাদা
  জায়গায় পড়ে।
* **Listener-এ ধীর কাজ।** যে consumer সময়মতো আবার poll করে না তাকে মৃত ধরা হয়, তার partition অন্যদের দেওয়া হয়, আর record-গুলো আবার
  আসে।
* **Listener-এ `catch (Exception e) { log.error(...); }`।** Spring-এর কাছে record-টি তখন সফল। offset commit হয়ে যায়, event হারিয়ে
  যায়।
* **এমন dead-letter topic, যা কেউ পড়ে না।** সেখানে প্রথম record এলেই alarm দিন, আর lag বাড়তে থাকলেও।
* **অসাবধানে event-এর গঠন বদলানো।** পুরোনো event এখনো log-এ আছে, পুরোনো consumer-ও চলছে। ঐচ্ছিক field যোগ করুন; কোনো field-এর
  নাম বদলাবেন না, মুছবেনও না।

## নিজে চেষ্টা করুন

simulation-টি নিয়ে তিনটি অনুশীলন।

1. **অন্য জায়গায় crash।** প্রথমে `run(1)`-এর বদলে `run(0)` কল করুন। *প্রত্যাশিত:* `restart at offset 0, lag 4` ও
   `duplicate e1 ignored`।
2. **At most once।** `committed = offset + 1;` লাইনটি `for` লুপের ভেতরে একেবারে শুরুতে আনুন এবং `run(1)` ব্যবহার করুন।
   *প্রত্যাশিত:* `restart at offset 2, lag 2`, কোনো duplicate নেই। crash-টি `handle`-এর আগে হলে `e2` হারিয়ে যেত।
3. **Partition-এর পরিকল্পনা।** একটি record-এ লাগে 50 ms, আর ব্যস্ত সময়ে প্রতি সেকেন্ডে 100টি record আসে। অন্তত কয়টি consumer আর কয়টি
   partition লাগবে? *প্রত্যাশিত:* একটি consumer সেকেন্ডে 20টি সামলায়, তাই 5টি consumer ও অন্তত 5টি partition; হাতে রাখতে আরও
   কয়েকটি হলে ভালো।

প্রতিবার চালানোর আগে বলুন কোন মুহূর্তে কোন offset commit হচ্ছে। Kafka-র বেশিরভাগ ধাঁধার সমাধান এই এক প্রশ্নেই।

## ছোট অ্যাসাইনমেন্ট

Library API-কে দিয়ে বই ধার দেওয়ার খবর ঘোষণা করান। অফিসিয়াল `apache/kafka` Docker image দিয়ে একটি broker চালু করুন।

1. commit-এর পরে `eventId` ও ভেবেচিন্তে বাছা key-সহ `LoanCreated` ও `LoanReturned` প্রকাশ করুন।
2. নিজস্ব group id-সহ ছোট দ্বিতীয় একটি অ্যাপ্লিকেশন লিখুন, যা প্রতিটি সদস্যের কাছে কয়টি বই ধার আছে গোনে। `processed_event` টেবিল
   দিয়ে এটিকে idempotent বানান।
3. ভুল JSON-সহ একটি event ও অচেনা সদস্যসহ একটি event পাঠান। দেখান যে দুটিই DLT-তে গিয়ে পড়ে এবং তাদের পেছনের event-গুলোর কাজ তবুও
   হয়।
4. consumer বন্ধ করুন, বিশটি loan তৈরি করুন, `kafka-consumer-groups.sh --describe` দিয়ে lag দেখুন, তারপর আবার চালু করে দেখুন lag
   কীভাবে 0-তে ফেরে।
5. `@EmbeddedKafka` বা Testcontainers দিয়ে এমন একটি টেস্ট লিখুন যা একই event **দুবার** পাঠায় এবং গণনা 1 আশা করে।

## সারসংক্ষেপ

* Kafka একটি log: topic ভাগ হয় partition-এ, record-এর offset থাকে, আর পড়ার পরেও record থেকে যায়।
* একই key মানে একই partition, আর ক্রমের নিশ্চয়তা শুধু সেখানেই।
* একটি group তার consumer-দের মধ্যে partition ভাগ করে দেয়; আলাদা group প্রত্যেকে সবকিছু পায়।
* পৌঁছানো হয় at least once, তাই প্রক্রিয়া করা event-এর id রাখুন মূল কাজের সাথে একই transaction-এ।
* সাময়িক error-এ সীমা রেখে retry করুন, স্থায়ীগুলো dead-letter topic-এ পাঠান, আর lag-এর দিকে নজর রাখুন।
* এরপর: design pattern - তার একটি, observer, আপনি এইমাত্র ব্যবহার করলেন, এক process থেকে আরেক process-এ।
