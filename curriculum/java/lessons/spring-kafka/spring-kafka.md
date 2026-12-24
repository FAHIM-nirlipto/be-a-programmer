---
id: spring-kafka
title: Messaging with Kafka
module: spring-kafka
order: 1
difficulty: advanced
minutes: 65
language: java
prerequisites: [spring-caching]
objectives:
  - Explain topic, partition, key, offset and consumer group, and predict which consumer gets which record.
  - Send and receive events with KafkaTemplate and @KafkaListener.
  - Limit retries, sort out hopeless records into a dead-letter topic and read consumer lag.
  - Make a consumer idempotent, because Kafka delivers at least once.
challenges: [spring-kafka-ch-order-status, spring-kafka-ch-growing-lag]
quiz:
  - type: choice
    question: A topic has 4 partitions, and 6 consumers of the same consumer group subscribe to it. How many of them receive records?
    options:
      - "6, Kafka shares the records out evenly"
      - "4, each partition belongs to exactly one consumer of the group and two consumers stay idle"
      - "1, a group always has one active consumer"
      - "24, every consumer reads every partition"
    answer: 1
    explanation: Within one consumer group a partition is read by one consumer at a time. The number of partitions is therefore the upper limit for working in parallel.
  - type: choice
    question: The events of one order must be processed in the order in which they happened. What do you use as the record key?
    options:
      - "A random UUID, so that the load is spread well"
      - "The current time in milliseconds"
      - "The order id"
      - "The name of the topic"
    answer: 2
    explanation: Records with the same key go to the same partition, and Kafka keeps the order inside a partition. There is no guaranteed order between different partitions.
  - type: output
    question: What does this print?
    code: |
      Set<String> processed = new HashSet<>();
      int emails = 0;
      for (String eventId : List.of("e1", "e2", "e1", "e3", "e2")) {
          if (processed.add(eventId)) {
              emails++;
          }
      }
      System.out.println(emails);
    answer: "3"
    explanation: Set.add returns false for an id that is already known. Five deliveries lead to three e-mails, which is the idea of an idempotent consumer.
  - type: choice
    question: A consumer has saved the delivery in its database and crashes before the offset is committed. What happens after the restart?
    options:
      - "The record is lost"
      - "The record is delivered again, so the consumer must recognise that it was already handled"
      - "Kafka notices the database entry and skips the record"
      - "The producer sends the event again"
    answer: 1
    explanation: The group continues from the last committed offset, and that still points to this record. This is at-least-once delivery - nothing is lost, but duplicates are normal.
  - type: output
    question: A consumer group reads one partition. What is its lag?
    code: |
      long logEndOffset = 1250;      // the next offset the producer will write
      long committedOffset = 1190;   // the next offset the group will read
      System.out.println(logEndOffset - committedOffset);
    answer: "60"
    explanation: Lag is the number of records that are waiting. One number says little; a lag that grows over minutes means that the consumers are too slow or stuck.
  - type: choice
    question: A record contains a district that does not exist, so processing it fails every time. What is the best treatment?
    options:
      - "Retry without a limit until it works"
      - "Catch the exception and do nothing"
      - "Do not retry this kind of error, send the record to a dead-letter topic and raise an alarm"
      - "Delete the topic and start again"
    answer: 2
    explanation: A retry helps against temporary errors. Wrong data stays wrong, and an endless retry blocks all records behind it in the partition. In the dead-letter topic it can be examined and sent again.
  - type: choice
    question: The invoice service and the delivery service both need every OrderPlaced event. How do you configure them?
    options:
      - "Both use the same group id, so that they share the topic"
      - "Each service has its own group id"
      - "The producer sends every event twice"
      - "One service reads the event and forwards it by HTTP"
    answer: 1
    explanation: Each group has its own offsets and receives all records. With a common group id every event would reach only one of the two services.
exercise:
  prompt: >
    The events of three orders are spread over 3 partitions. `partitionFor` works like Kafka in principle: the same key always
    leads to the same partition. But the producer uses the event id as the key, so events of ONE order end up in different
    partitions and may be processed in the wrong order. Choose the right key in `main`, so that no order is split.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        record OrderEvent(String eventId, String orderId, String type) {}

        static int partitionFor(String key, int partitions) {
            return Math.floorMod(key.hashCode(), partitions);
        }

        public static void main(String[] args) {
            List<OrderEvent> events = List.of(
                    new OrderEvent("e1", "order-1", "PLACED"), new OrderEvent("e2", "order-2", "PLACED"),
                    new OrderEvent("e3", "order-1", "PAID"), new OrderEvent("e4", "order-3", "PLACED"),
                    new OrderEvent("e5", "order-2", "CANCELLED"), new OrderEvent("e6", "order-1", "SHIPPED"));

            Map<String, Set<Integer>> partitionsOfOrder = new TreeMap<>();
            for (OrderEvent event : events) {
                String key = event.eventId();
                int partition = partitionFor(key, 3);
                partitionsOfOrder.computeIfAbsent(event.orderId(), id -> new TreeSet<>()).add(partition);
            }
            long split = partitionsOfOrder.values().stream().filter(p -> p.size() > 1).count();
            System.out.println("orders: " + partitionsOfOrder.size());
            System.out.println("orders split over several partitions: " + split);
        }
    }
  expectedOutput: |
    orders: 3
    orders split over several partitions: 0
  hint: "Which value is the same for all events that must stay in order?"
  solution: |
    import java.util.*;

    public class Main {
        record OrderEvent(String eventId, String orderId, String type) {}

        static int partitionFor(String key, int partitions) {
            return Math.floorMod(key.hashCode(), partitions);
        }

        public static void main(String[] args) {
            List<OrderEvent> events = List.of(
                    new OrderEvent("e1", "order-1", "PLACED"), new OrderEvent("e2", "order-2", "PLACED"),
                    new OrderEvent("e3", "order-1", "PAID"), new OrderEvent("e4", "order-3", "PLACED"),
                    new OrderEvent("e5", "order-2", "CANCELLED"), new OrderEvent("e6", "order-1", "SHIPPED"));

            Map<String, Set<Integer>> partitionsOfOrder = new TreeMap<>();
            for (OrderEvent event : events) {
                String key = event.orderId();
                int partition = partitionFor(key, 3);
                partitionsOfOrder.computeIfAbsent(event.orderId(), id -> new TreeSet<>()).add(partition);
            }
            long split = partitionsOfOrder.values().stream().filter(p -> p.size() > 1).count();
            System.out.println("orders: " + partitionsOfOrder.size());
            System.out.println("orders split over several partitions: " + split);
        }
    }
---

## Why it matters

A customer places an order. The invoice, the delivery, the SMS and the statistics all want to know. If the order service calls
each of them over HTTP, the customer waits for the slowest, and when the SMS provider is down, nobody can order. With **Kafka**
the order service writes one event - "order 501 was placed" - and is finished. Every interested service reads it at its own
speed, even an hour later. That freedom has a price: events can arrive twice, wait, or fail for hours without a user noticing.
This lesson shows both sides, and the habits that make messaging reliable.

## The simple explanation

Kafka is a server (a **broker**, usually several of them) that stores events in the order in which they arrive. It is a **log**,
not a mailbox: reading an event does not remove it. How long events are kept is a setting of the topic.

| Term | Meaning |
|---|---|
| **Record** (event, message) | a key, a value and headers |
| **Topic** | the named log, e.g. `order-events` |
| **Partition** | a topic is split into partitions; each is an ordered log of its own |
| **Offset** | the number of a record inside its partition |
| **Key** | decides the partition: same key, same partition |
| **Consumer group** | consumers with the same group id that share the work |

Four rules explain most of the behaviour:

1. **Order exists only within a partition.** Everything that must stay in order needs the same key.
2. **Within a group, each partition belongs to one consumer.** More consumers than partitions are idle. (Kafka's newer *share
   groups* work differently; this lesson is about classic consumer groups.)
3. **Every group reads everything.** The groups `invoice` and `delivery` do not disturb each other, because each has its own
   offsets.
4. **A group remembers its position by committing the offset** of the next record it wants. After a crash it continues from
   there.

Rule 4 leads to the delivery guarantee. If you process first and commit afterwards, a crash in between causes a second delivery:
**at least once**. If you commit first, a crash loses the record: **at most once**. Spring processes first. So your consumer must
be **idempotent**: handling the same event twice has the same effect as handling it once.

**Errors** come in two kinds. *Temporary* ones (database not reachable) deserve a few **retries** with growing pauses.
*Permanent* ones (invalid data) never succeed; such a **poison pill** would block its partition. After the last attempt the
record goes to a **dead-letter topic** (DLT), where people can look at it.

## Real-world analogy

Think of the notice book of a large family business. The office writes every new order at the end of the book (the topic) and
gives each line a number (offset). Nobody tears out pages. The packers and the accountant both read the whole book, each with
their **own bookmark** (consumer group). Because there is a lot to do, the book has three volumes (partitions), and each packer is
responsible for one of them; a fourth packer would have nothing to read. All lines about the same customer go into the same
volume, so "ordered" always stands above "cancelled". A packer moves the bookmark **after** packing. If the light goes out in
between, he reads the same line again tomorrow - and first looks on the shelf whether the parcel is already there (idempotency).
A line that nobody can decipher is copied onto a red sheet for the boss (DLT), so that the work can go on.

## Visual explanation

```text
 order service                    topic order-events                        consumer groups

 key=order-501 --+     partition 0 | 0 | 1 | 2 | 3 | 4 |            group "delivery"
 key=order-502 --+-->  partition 1 | 0 | 1 | 2 |                      C1 <- partition 0
 key=order-503 --+     partition 2 | 0 | 1 | 2 | 3 |                  C2 <- partitions 1, 2
                                                                    group "invoice"
     same key -> same partition -> order is kept                      C1 <- partitions 0, 1, 2

 Partition 0 as seen by the group "delivery":

   | 0 | 1 | 2 | 3 | 4 |  <- new records arrive here (log end offset 5)
               ^
               committed offset 3   -> records 3 and 4 are waiting: lag = 2

 Failure path:

   record --> listener --error--> retry after 1 s, 2 s, 4 s --still failing--> order-events-dlt + alarm
                 |                                                                   |
                 ok --> offset is committed <-----------------------------------------+
```

## Code example

With the dependency `spring-kafka`, Spring Boot 3.5 configures the template and the listener containers for you.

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

## Step-by-step walkthrough

1. **Event.** `OrderPlaced` is in the past tense and carries its own `eventId`. This id is created once, when the event is
   created, not when it is sent. Otherwise a duplicate could not be recognised.
2. **Key.** The order id is the key. "Placed", "paid" and "cancelled" of one order will be read in this order.
3. **Sending is asynchronous.** `send` returns a `CompletableFuture`. Whoever ignores it never learns that the broker refused
   the record. Between commit and send the application can still crash; the **outbox pattern** closes this gap, and you will
   meet it in the microservices lesson.
4. **Reading.** Spring calls the listener once per record. By default it commits the offsets after all records of a poll have
   been processed. If the listener throws, the error handler takes over.
5. **`ErrorHandlingDeserializer`.** Unreadable JSON fails before your method is called. This wrapper hands the problem to the
   error handler; without it the consumer would trip over the same record again and again.
6. **Idempotency.** The primary key on `event_id` lets the insert succeed only once. (`on conflict do nothing` is PostgreSQL
   syntax.) Because the insert and the delivery share one transaction, either both exist or neither.
7. **Retries.** Without your own bean, Spring for Apache Kafka 3.3 tries a record ten times without a pause and then only logs
   it - the event is gone from your point of view. Here three growing pauses are followed by the dead-letter topic.
   `UnknownDistrictException` skips the retries, because waiting does not repair data.
8. **DLT.** By default the record goes to `<topic>-dlt`, into the partition with the same number, so the DLT needs at least as
   many partitions as the original topic.
9. These retries **block** the partition: the records behind wait up to seven seconds. `@RetryableTopic` moves retries into
   separate topics, so the others can pass - but then the order is lost. Choose what your business needs.

## Another worked example

This simulation runs without a broker. One partition, one consumer group: watch the committed offset during a crash, a retry and
a poison pill.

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

What is new here:

* In the first run `e2` is processed, but the commit never happens. After the restart the program prints
  `restart at offset 1, lag 3`, and `e2` arrives again: `duplicate e2 ignored`. Without the set a second parcel would leave.
* `e3` fails three times with `attempt 1 failed: unknown district` and so on. Then the record is put aside and the offset moves
  on, so `e4` is delivered. The last line is `committed 4, dead letters [e3]`.
* In a real consumer you would not retry this error at all; that is the job of `addNotRetryableExceptions`.
* The committed offset is the only thing the group remembers. "Which records failed" must be stored somewhere else - in the DLT.

## Common mistakes

* **Believing in "exactly once" everywhere.** Kafka offers it for reading from and writing to Kafka with transactions. As soon as
  an e-mail or your own database is involved, you need an idempotent consumer.
* **No key, or a random key, although the order matters.** It works in the test with one partition and fails in production.
* **Increasing the number of partitions later without thinking.** The same key may then lead to another partition, so old and new
  events of one order lie in different places.
* **Slow work in the listener.** A consumer that does not poll again in time is considered dead, its partitions are given to
  others and the records are delivered again.
* **`catch (Exception e) { log.error(...); }` in the listener.** For Spring the record was successful. The offset is committed and
  the event is lost.
* **A dead-letter topic that nobody reads.** Set an alarm on the first record in it, and on growing lag.
* **Changing the event format carelessly.** Old events are still in the log and old consumers are still running. Add optional
  fields; do not rename or remove any.

## Try it yourself

Three drills with the simulation.

1. **Crash elsewhere.** Call `run(0)` first instead of `run(1)`. *Expected:* `restart at offset 0, lag 4` and
   `duplicate e1 ignored`.
2. **At most once.** Move the line `committed = offset + 1;` to the beginning of the `for` loop body and use `run(1)`.
   *Expected:* `restart at offset 2, lag 2`, no duplicate. If the crash had come before `handle`, `e2` would have been lost.
3. **Plan the partitions.** One record takes 50 ms, and at peak time 100 records per second arrive. How many consumers are needed
   at least, and how many partitions? *Expected:* one consumer handles 20 per second, so 5 consumers and at least 5 partitions,
   better a few more as a reserve.

Before every run, say which offset is committed at which moment. That question solves most Kafka puzzles.

## Mini assignment

Let the Library API announce loans. Start a broker with the official `apache/kafka` Docker image.

1. Publish `LoanCreated` and `LoanReturned` with an `eventId` and a well-chosen key after the commit.
2. Write a second small application with its own group id that counts the open loans of each member. Make it idempotent with a
   `processed_event` table.
3. Send an event with invalid JSON and one with an unknown member. Show that both end up in the DLT and that the events behind
   them are still processed.
4. Stop the consumer, create twenty loans, look at the lag with `kafka-consumer-groups.sh --describe`, start it and watch the lag
   go back to 0.
5. Write a test with `@EmbeddedKafka` or Testcontainers that sends the same event **twice** and expects a count of 1.

## Summary

* Kafka is a log: topics are split into partitions, records have offsets and stay after they are read.
* The same key means the same partition, and only there is the order guaranteed.
* A group shares the partitions among its consumers; different groups each receive everything.
* Delivery is at least once, so store processed event ids in the same transaction as the effect.
* Retry temporary errors with a limit, send permanent ones to a dead-letter topic, and watch the lag.
* Next: design patterns - you have just used one of them, the observer, across process borders.
