---
id: java-design-patterns
title: "Design Patterns in Everyday Spring Code"
module: java-design-patterns
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [spring-performance]
objectives:
  - Recognise Strategy, Factory, Builder, Template Method, Observer, Adapter and Singleton in Java code.
  - Apply Strategy and Builder to real Library API requirements.
  - Explain why Spring beans replace hand-written singletons and how Spring itself uses these patterns.
  - Judge when a pattern helps and when it is over-engineering.
challenges: [java-design-patterns-ch-strategy-refactor, java-design-patterns-ch-builder]
quiz:
  - type: choice
    question: A method has a growing if/else chain choosing a fee formula by membership type. Which pattern fits best?
    options: ["Singleton", "Strategy", "Builder", "Adapter"]
    answer: 1
    explanation: Each formula becomes a strategy object behind one interface; adding a type means adding a class, not editing the chain.
  - type: choice
    question: Why do Spring developers rarely write the classic Singleton pattern (private constructor + static getInstance())?
    options:
      - "Singletons are forbidden in Java 21"
      - "Spring beans are singletons by default, and they can be injected and replaced in tests, unlike static getInstance() calls"
      - "Static methods are slow"
      - "Spring cannot load classes with private constructors"
    answer: 1
    explanation: The container manages the single instance, so you get one object without hard-wired static access.
  - type: choice
    question: Which Spring feature is an implementation of the Observer pattern?
    options: ["@Transactional", "ApplicationEventPublisher with @EventListener", "@Value", "JpaRepository"]
    answer: 1
    explanation: A publisher announces an event; any number of listeners react without the publisher knowing them.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      Map<String, Function<Integer, Integer>> fees = Map.of(
              "STANDARD", d -> d * 10,
              "STUDENT", d -> Math.min(100, d * 5));
      System.out.println(fees.get("STUDENT").apply(30) + " " + fees.get("STANDARD").apply(3));
    answer: "100 30"
    explanation: A map of functions is a lightweight Strategy registry - the key selects the algorithm.
exercise:
  prompt: >
    Implement the Observer pattern the way Spring's ApplicationEventPublisher works: when a loan is created, the
    publisher must notify EVERY registered listener in registration order. The starter only notifies the first one,
    so the statistics and audit listeners never hear about the loan. Fix publish().
  language: java
  starter: |
    import java.util.ArrayList;
    import java.util.List;

    public class Main {
        record LoanCreated(long loanId, String isbn) {}

        interface LoanListener {
            void on(LoanCreated event);
        }

        static class EventPublisher {
            private final List<LoanListener> listeners = new ArrayList<>();
            void register(LoanListener l) { listeners.add(l); }
            void publish(LoanCreated event) {
                if (!listeners.isEmpty()) listeners.get(0).on(event);   // TODO: notify everyone
            }
        }

        static int loansToday = 0;

        public static void main(String[] args) {
            EventPublisher publisher = new EventPublisher();
            publisher.register(e -> System.out.println("email: reminder scheduled for loan " + e.loanId()));
            publisher.register(e -> System.out.println("stats: loans today = " + (++loansToday)));
            publisher.register(e -> System.out.println("audit: " + e));
            publisher.publish(new LoanCreated(7, "9780132350884"));
        }
    }
  expectedOutput: |
    email: reminder scheduled for loan 7
    stats: loans today = 1
    audit: LoanCreated[loanId=7, isbn=9780132350884]
  hint: "Replace the single call with a loop: for (LoanListener l : listeners) l.on(event);"
  solution: |
    import java.util.ArrayList;
    import java.util.List;

    public class Main {
        record LoanCreated(long loanId, String isbn) {}

        interface LoanListener {
            void on(LoanCreated event);
        }

        static class EventPublisher {
            private final List<LoanListener> listeners = new ArrayList<>();
            void register(LoanListener l) { listeners.add(l); }
            void publish(LoanCreated event) {
                for (LoanListener l : listeners) l.on(event);
            }
        }

        static int loansToday = 0;

        public static void main(String[] args) {
            EventPublisher publisher = new EventPublisher();
            publisher.register(e -> System.out.println("email: reminder scheduled for loan " + e.loanId()));
            publisher.register(e -> System.out.println("stats: loans today = " + (++loansToday)));
            publisher.register(e -> System.out.println("audit: " + e));
            publisher.publish(new LoanCreated(7, "9780132350884"));
        }
    }
---

## Why it matters

Design patterns are named, proven solutions to problems that keep coming back: "choose one of several algorithms",
"build an object with many optional parts", "tell several parts of the system that something happened". Knowing
the names gives you a shared vocabulary with colleagues ("let's make the fee rules a strategy") and helps you read
framework code - Spring is built from these patterns. Interviewers ask about them constantly, usually with a twist:
"where have you used one, and where would it be overkill?"

## The simple explanation

The patterns you will meet most in Spring backends:

| Pattern | Problem it solves | Library example |
|---|---|---|
| **Strategy** | several interchangeable algorithms | late-fee policy per membership type |
| **Factory** | hide which concrete class gets created | create the right `NotificationSender` for a channel |
| **Builder** | objects with many optional parts | building a `Book` or an HTTP client step by step |
| **Template Method** | fixed algorithm skeleton, variable steps | an import job: read -> validate -> save, with a different reader per file type |
| **Observer** | notify many parties of an event | "loan created" -> email, statistics, audit |
| **Adapter** | make an incompatible interface fit | wrap an external catalogue API behind your own `BookCatalog` interface |
| **Singleton** | exactly one instance | every default Spring bean |

A pattern is a **shape**, not a library. You implement it with interfaces, classes - and in modern Java often
with lambdas and records.

## Real-world analogy

Patterns are like standard building elements in architecture: an arch, a staircase, a fire exit. Architects do not
invent a new way to climb floors for every house; they say "a staircase here" and everyone understands. But a
garden shed does not need a fire-escape staircase. Patterns help when the problem really exists; added "just in
case", they turn a simple shed into a maze.

## Visual explanation

```text
 Strategy                          Observer (Spring events)
 LateFeeService                    LoanService --publishEvent(LoanCreated)--> ApplicationEventPublisher
   | uses                                                                  |        |        |
   v                                                                       v        v        v
 <<interface>> LateFeePolicy                                       ReminderListener  Stats  AuditListener
   ^         ^          ^                                          (LoanService knows none of them)
 Standard  Student   FreeDays(3, 8)

 Builder                                     Adapter
 Book.builder().title(..).isbn(..).build()   OpenLibraryAdapter implements BookCatalog
                     validates once ^           translates their JSON -> our BookMetadata
```

## Code example

In the snippets below, each public type lives in its own file in a real project; they are shown together for
brevity. Strategy with Spring - every policy is a bean, and Spring injects all of them as a map keyed by bean name:

```java norun
package com.example.library.loan.fee;

import java.util.Map;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

public interface LateFeePolicy {
    long fee(long daysLate);
}

@Component("STANDARD")
class StandardFeePolicy implements LateFeePolicy {
    public long fee(long daysLate) { return Math.max(0, daysLate) * 10; }
}

@Component("STUDENT")
class StudentFeePolicy implements LateFeePolicy {
    public long fee(long daysLate) { return Math.min(100, Math.max(0, daysLate) * 5); }
}

@Service
public class LateFeeService {
    private final Map<String, LateFeePolicy> policies;     // {"STANDARD": ..., "STUDENT": ...}

    public LateFeeService(Map<String, LateFeePolicy> policies) {
        this.policies = policies;
    }

    public long feeFor(String membershipType, long daysLate) {
        LateFeePolicy policy = policies.get(membershipType);
        if (policy == null) throw new IllegalArgumentException("Unknown membership " + membershipType);
        return policy.fee(daysLate);
    }
}
```

Observer with Spring events:

```java norun
package com.example.library.loan;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;

public record LoanCreated(Long loanId, String borrowerEmail) {}

@Service
class LoanService {
    private final LoanRepository loans;
    private final ApplicationEventPublisher events;

    LoanService(LoanRepository loans, ApplicationEventPublisher events) {
        this.loans = loans;
        this.events = events;
    }

    @Transactional
    public Loan borrow(Loan loan) {
        Loan saved = loans.save(loan);
        events.publishEvent(new LoanCreated(saved.getId(), saved.getBorrowerEmail()));
        return saved;
    }
}

@Component
class ReminderListener {
    @TransactionalEventListener          // runs only after the transaction committed successfully
    void on(LoanCreated event) {
        // schedule the reminder e-mail
    }
}
```

Adapter - keep an external API's shape out of your code:

```java norun
public interface BookCatalog {
    Optional<BookMetadata> findByIsbn(String isbn);
}

@Component
class OpenLibraryAdapter implements BookCatalog {
    private final RestClient client;

    OpenLibraryAdapter(RestClient.Builder builder) {
        this.client = builder.baseUrl("https://openlibrary.org").build();
    }

    @Override
    public Optional<BookMetadata> findByIsbn(String isbn) {
        OpenLibraryBook raw = client.get().uri("/isbn/{isbn}.json", isbn).retrieve().body(OpenLibraryBook.class);
        return Optional.ofNullable(raw).map(r -> new BookMetadata(isbn, r.title(), r.number_of_pages()));
    }

    record OpenLibraryBook(String title, Integer number_of_pages) {}   // their naming stays in here
}
```

## Step-by-step walkthrough

1. `LateFeePolicy` is the strategy interface. Each implementation is a small `@Component` whose bean name equals the
   membership type.
2. Spring can inject `Map<String, LateFeePolicy>`: it collects every bean of that type, keyed by bean name. Adding
   `SeniorFeePolicy` is one new class - `LateFeeService` never changes (Open/Closed principle).
3. `LoanService` publishes a `LoanCreated` record and knows nothing about e-mails, statistics or audits. Listeners
   can be added or removed without touching it.
4. `@TransactionalEventListener` waits until the transaction commits, so no reminder is sent for a loan that was
   rolled back. A plain `@EventListener` runs immediately, inside the transaction.
5. The adapter translates an external JSON shape (`number_of_pages`) into your own record. If the provider changes,
   only the adapter changes - and tests can use a fake `BookCatalog`.
6. Builder appears all over Spring's API: `RestClient.builder()`, `ResponseEntity.status(..).body(..)`,
   `Jwts.builder()`. Template Method lives in `JdbcTemplate` and `OncePerRequestFilter` (you implemented its
   `doFilterInternal` step in the JWT lesson). Every default bean is a Singleton - managed by the container instead of a
   static field.

## Common mistakes

* **Pattern hunting.** A `FeeStrategyFactoryProvider` for one formula is worse than one `if`. Wait until the second
  or third variation appears.
* **Hand-written singletons with static state** in a Spring app - untestable and invisible to the container.
* **Observer for core logic.** If a step must happen for the operation to be correct (saving the loan), call it
  directly. Events suit side effects that may be added, removed or delayed.
* **Leaking the adaptee.** Returning the external API's DTO from your adapter defeats its purpose.
* **Mutable builders shared between threads** - a builder is a short-lived local object.

## Mini assignment

In your Library API: (1) turn the late-fee calculation into Spring-managed strategies with a `Map` injection;
(2) publish `LoanCreated` and `LoanReturned` events and add an `AuditListener` that writes one log line per event;
(3) write an adapter for any public book API (or a fake one) behind a `BookCatalog` interface. For each, write one
sentence in your README explaining which change the pattern makes easier.

## Summary

* Patterns are named solutions: Strategy, Factory, Builder, Template Method, Observer, Adapter, Singleton.
* In Spring, Strategy is often "all beans of an interface injected as a Map or List"; Observer is application events.
* Adapters keep external APIs at the edge; builders create valid objects step by step.
* Spring beans are singletons managed by the container - prefer them over static singletons.
* Apply a pattern when the variation is real, not in advance. Next: organising a whole codebase with clean architecture.
