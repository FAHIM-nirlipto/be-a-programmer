---
id: spring-microservices
title: "Microservices Fundamentals"
module: spring-microservices
order: 1
difficulty: advanced
minutes: 50
language: java
prerequisites: [java-clean-architecture]
objectives:
  - Compare a monolith, a modular monolith and microservices, and explain when splitting is worth its cost.
  - Choose between synchronous REST calls (RestClient) and asynchronous messaging (Kafka, RabbitMQ).
  - Make service calls resilient with timeouts, retries and circuit breakers (Resilience4j).
  - Describe gateways, service discovery, database-per-service, eventual consistency and distributed tracing.
challenges: [spring-microservices-ch-retry-backoff, spring-microservices-ch-sync-or-async]
quiz:
  - type: choice
    question: What is usually the best starting point for a new product with a small team?
    options:
      - "Twenty microservices from day one"
      - "A well-structured (modular) monolith, split later along boundaries that have proven themselves"
      - "One service per database table"
      - "Serverless functions for every endpoint"
    answer: 1
    explanation: Microservices add network, deployment and data-consistency costs; they pay off for large teams and clear boundaries.
  - type: choice
    question: What does a circuit breaker do when a downstream service keeps failing?
    options:
      - "Retries forever until it succeeds"
      - "After a threshold of failures it 'opens' and fails fast for a while, then lets a trial call through to test recovery"
      - "Restarts the downstream service"
      - "Switches the database to read-only"
    answer: 1
    explanation: Failing fast protects your threads and gives the struggling service room to recover.
  - type: choice
    question: Why should each microservice own its database?
    options:
      - "Databases are cheap"
      - "Sharing tables couples services so tightly that they cannot change or deploy independently"
      - "SQL joins are forbidden across services by law"
      - "It makes transactions across services easy"
    answer: 1
    explanation: Database-per-service keeps autonomy; the price is that cross-service consistency becomes eventual.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      int failures = 0, threshold = 3;
      String state = "CLOSED";
      for (boolean ok : new boolean[] {false, false, true, false, false, false}) {
          failures = ok ? 0 : failures + 1;
          if (failures >= threshold) state = "OPEN";
      }
      System.out.println(state + " " + failures);
    answer: "OPEN 3"
    explanation: The success in the middle resets the count; the last three failures in a row reach the threshold.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      double chain = 1;
      for (double availability : new double[] {0.99, 0.99, 0.99}) chain *= availability;
      System.out.println(Math.round(chain * 1000) / 10.0);
    answer: "97.0"
    explanation: >
      In a synchronous chain every service must be up, so availabilities multiply: 0.99 three times is about 97.0%,
      worse than any single service.
  - type: choice
    question: A broker delivers the same LoanCreated event twice to the notification service. What should the consumer do?
    options:
      - "Nothing special, brokers always deliver exactly once"
      - "Be idempotent: remember the event id and skip an event it has already processed"
      - "Crash, so that someone notices"
      - "Delete the loan in the loan service"
    answer: 1
    explanation: >
      Most brokers promise at-least-once delivery, so duplicates happen. Processing an event a second time must not
      send a second e-mail or change the data again.
exercise:
  prompt: >
    Implement a minimal circuit breaker. CLOSED: calls go through; 3 consecutive failures switch to OPEN. OPEN:
    calls are rejected immediately with a fallback (the downstream is not called); after 2 rejected calls the
    breaker becomes HALF_OPEN. HALF_OPEN: one trial call goes through - success closes the breaker, failure opens
    it again. Each tick in the results array is what the downstream WOULD answer if called. The starter never opens.
  language: java
  starter: |
    public class Main {
        enum State { CLOSED, OPEN, HALF_OPEN }

        static State state = State.CLOSED;
        static int failures = 0;
        static int rejected = 0;

        static String call(boolean downstreamOk) {
            // TODO: reject while OPEN, open after 3 consecutive failures,
            //       go HALF_OPEN after 2 rejected calls, and handle the trial call
            if (downstreamOk) {
                failures = 0;
                return "success";
            }
            failures++;
            return "failure";
        }

        public static void main(String[] args) {
            boolean[] results = {false, false, false, true, true, false, true, true, true};
            for (int i = 0; i < results.length; i++) {
                String outcome = call(results[i]);
                System.out.println("call " + (i + 1) + ": " + outcome + " state=" + state);
            }
        }
    }
  expectedOutput: |
    call 1: failure state=CLOSED
    call 2: failure state=CLOSED
    call 3: failure state=OPEN
    call 4: rejected (fallback) state=OPEN
    call 5: rejected (fallback) state=HALF_OPEN
    call 6: failure state=OPEN
    call 7: rejected (fallback) state=OPEN
    call 8: rejected (fallback) state=HALF_OPEN
    call 9: success state=CLOSED
  hint: "First: if state == OPEN, count the rejection, switch to HALF_OPEN after the 2nd one, and return the fallback. On success set state = CLOSED. On failure, open when state == HALF_OPEN or failures reach 3 (and reset the counters)."
  solution: |
    public class Main {
        enum State { CLOSED, OPEN, HALF_OPEN }

        static State state = State.CLOSED;
        static int failures = 0;
        static int rejected = 0;

        static String call(boolean downstreamOk) {
            if (state == State.OPEN) {
                rejected++;
                if (rejected >= 2) {
                    state = State.HALF_OPEN;
                    rejected = 0;
                }
                return "rejected (fallback)";
            }
            if (downstreamOk) {
                failures = 0;
                state = State.CLOSED;
                return "success";
            }
            failures++;
            if (state == State.HALF_OPEN || failures >= 3) {
                state = State.OPEN;
                failures = 0;
            }
            return "failure";
        }

        public static void main(String[] args) {
            boolean[] results = {false, false, false, true, true, false, true, true, true};
            for (int i = 0; i < results.length; i++) {
                String outcome = call(results[i]);
                System.out.println("call " + (i + 1) + ": " + outcome + " state=" + state);
            }
        }
    }
---

## Why it matters

"Microservices" appears in a huge number of Java job adverts, and many juniors assume it is simply the modern way
to build everything. It is not. Microservices solve real organisational problems - many teams deploying
independently, parts of a system scaling differently - and they create new ones: network failures, data spread
across databases, harder debugging. Knowing both sides, and the basic tools for making services talk reliably,
lets you join a microservice team without being lost and argue sensibly when someone proposes splitting a
three-person project into twelve services.

## The simple explanation

* A **monolith** is one deployable application - like the Library API you built. One codebase, one database,
  in-process method calls. Simple to develop, test and deploy.
* A **modular monolith** is still one deployable, but with strict internal module boundaries (books, loans,
  members) - the clean-architecture ideas from the last lesson applied per feature.
* **Microservices** are separately deployable applications, each owning one business capability and **its own
  data**, talking over the network.

How services talk:

* **Synchronous** - HTTP/REST (Spring's `RestClient`) or gRPC. The caller waits for the answer. Simple, but if
  the other service is slow or down, the caller suffers too.
* **Asynchronous** - messages or events via a broker such as Kafka or RabbitMQ. The loan service publishes
  "LoanCreated"; the notification service consumes it whenever it can. Services are decoupled in time, at the cost
  of **eventual consistency**: for a moment, not everyone has the same view.

Because the network fails, every remote call needs **resilience**: a **timeout** (never wait forever), a limited
**retry** with backoff for temporary errors, and a **circuit breaker** that stops calling a failing service for a
while and returns a fallback. **Resilience4j** provides these for Spring Boot.

Around the services you typically find an **API gateway** (one entry point for clients: routing, auth, rate
limits - e.g. Spring Cloud Gateway), **service discovery** or platform DNS (how services find each other), central
**configuration**, and **distributed tracing** (Micrometer Tracing + OpenTelemetry) so one request can be followed
across services by its trace id.

## Real-world analogy

A small family restaurant has one kitchen where everyone shouts to each other - a monolith. It works brilliantly
until it becomes a food court with forty stalls. Then each stall (service) has its own staff, stock and opening
hours (its own database and deployment), and customers order through a central counter (the gateway). Stalls
communicate through order tickets (messages) instead of shouting. If the pizza oven breaks, the counter stops
sending pizza orders for a while and offers sandwiches instead (circuit breaker and fallback) rather than letting
every customer stand in a queue that never moves. Running a food court is much harder than running one kitchen -
you only do it when you have that many cooks.

## Visual explanation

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

## Code example

The loan service checks a book in the catalog service, protected by a timeout and a Resilience4j circuit breaker
(dependency `io.github.resilience4j:resilience4j-spring-boot3` plus `spring-boot-starter-aop`):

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

Publishing an event instead of calling the notification service directly (Spring for Apache Kafka):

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

## Step-by-step walkthrough

1. The loan service needs book data it does not own, so it calls the catalog service over HTTP with `RestClient`.
2. Connect and read timeouts make a hanging catalog service cost at most about three seconds instead of a blocked
   thread forever.
3. `@CircuitBreaker(name = "catalog")` counts failures in a sliding window. When the failure rate crosses 50%, the
   breaker opens: for 30 seconds calls do not even leave the service - `unknownBook` answers instantly.
4. After the wait, a few trial calls go through (half-open). If they succeed the breaker closes; if not, it opens
   again. The exercise implements exactly this state machine.
5. The fallback must be a safe business answer. Here the loan service treats the book as not lendable and tells the
   member to try later - never "pretend it worked".
6. Notifications do not need an immediate answer, so they travel as an event on a Kafka topic. If the notification
   service is down, events wait in the topic and are processed when it returns.
7. Micrometer Tracing adds a trace id to logs and outgoing calls, so a single borrow can be followed through
   gateway, loan service, catalog service and the Kafka consumer.

## Another worked example

The first example protected a synchronous call. This one shows the asynchronous side and its two classic problems:
publishing an event **reliably** (the outbox pattern) and receiving it **more than once** (an idempotent consumer).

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

What is new here:

* The event is stored **with** the loan, so it cannot be lost between "committed" and "sent". A separate relay
  publishes it afterwards.
* The relay crashes after delivering event 1 but before removing it, so it delivers event 1 **again**. That is
  at-least-once delivery.
* The consumer remembers ids it has handled. `Set.add` returns `false` for a known id.
* The output is `send e-mail for LoanCreated 1`, `relay crashed`, `skip duplicate evt-1`,
  `send e-mail for LoanCreated 2`, `left in outbox: 0`.

## Common mistakes

* **Splitting too early** or along technical layers ("database service", "validation service") instead of business
  capabilities - you get a distributed monolith with all the costs and none of the benefits.
* **Shared database between services.** Any schema change now needs coordinated deploys.
* **Chains of synchronous calls** (A -> B -> C -> D). Availability multiplies down: four services at 99.5% give
  about 98% for the chain.
* **Retries without limits or backoff** - a retry storm turns a small outage into a large one. Only retry idempotent
  operations.
* **Distributed transactions across services.** Use local transactions plus events (and the outbox pattern for
  reliable publishing) and design for eventual consistency.
* **No tracing or correlation ids.** Debugging across five services by reading five unrelated log files is hopeless.

## Try it yourself

Three drills.

1. **Break idempotency.** Remove the `processed` check and run the worked example again. *Expected:* the e-mail for
   loan 1 is sent twice.
2. **Backoff delays.** Print the waiting times for 4 retries starting at 200 ms and doubling each time. *Expected:*
   `200`, `400`, `800`, `1600`.
3. **Sync or async.** For "check the book exists before lending" and "send a welcome e-mail", choose a style and give
   one reason. *Expected:* synchronous for the first (the answer is needed now), asynchronous for the second.

For every remote call ask two questions: what if it is slow, and what if it happens twice?

## Mini assignment

Draw (on paper or in a `.md` file with a `text` diagram) how the Library system could be split into three services:
catalog, loans and notifications. For each, list the data it owns, the APIs it exposes and the events it publishes
or consumes. Then answer: which operation needs a synchronous call and why? What does a member see while the
catalog service is down? Finally, argue in five sentences whether your current Library API **should** be split at
all - and what would have to change (team size, load, release frequency) to make it worth it.

## Summary

* Start with a (modular) monolith; split into microservices along proven business boundaries when teams and scale
  demand it.
* Services own their data and talk synchronously (REST with `RestClient`) or asynchronously (Kafka/RabbitMQ events).
* Every remote call needs timeouts, careful retries and a circuit breaker with a sensible fallback.
* Gateways, discovery, central config and distributed tracing make many services manageable; consistency becomes
  eventual.
* This completes the Spring Boot backend stage - your Library API is now a portfolio-ready, production-style service.
