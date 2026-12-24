---
id: java-clean-architecture
title: "Layered, Clean and Hexagonal Architecture"
module: java-clean-architecture
order: 1
difficulty: advanced
minutes: 45
language: java
prerequisites: [java-design-patterns]
objectives:
  - Compare classic layered architecture with clean/hexagonal (ports and adapters) architecture.
  - Apply the dependency rule - source code dependencies point inwards, towards the domain.
  - Separate domain model, use cases, ports and adapters in a Spring Boot codebase, packaged by feature.
  - Decide when the extra structure pays off and enforce it with tests such as ArchUnit.
challenges: [java-clean-architecture-ch-dependency-rule, java-clean-architecture-ch-ports-adapters]
quiz:
  - type: choice
    question: What does the dependency rule say?
    options:
      - "Every class must depend on an interface"
      - "Source code dependencies point inwards: adapters depend on the application, the application on the domain - never the reverse"
      - "The database layer is the centre of the application"
      - "Controllers may only call repositories"
    answer: 1
    explanation: The domain and use cases must not know about web, database or framework details.
  - type: choice
    question: In ports and adapters, what is a port?
    options:
      - "A TCP port number"
      - "An interface owned by the application core that describes what it needs (outbound) or offers (inbound)"
      - "A Docker container"
      - "A Spring profile"
    answer: 1
    explanation: "Example: LoanRepositoryPort is declared by the core; a JPA adapter implements it."
  - type: choice
    question: When is full hexagonal architecture probably overkill?
    options:
      - "A long-lived system with complex business rules and several integrations"
      - "A small CRUD admin tool with almost no business logic"
      - "A system that must switch database vendors"
      - "A domain with many rules that need fast unit tests"
    answer: 1
    explanation: Extra layers and mappings cost effort; they pay off when business logic is rich and long-lived.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      interface Clock { int day(); }
      Clock fixed = () -> 10;
      int due = 5;
      System.out.println(fixed.day() > due ? "OVERDUE by " + (fixed.day() - due) : "on time");
    answer: "OVERDUE by 5"
    explanation: Depending on a small Clock port instead of the system clock makes time-based rules testable.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      interface Greeting { String text(); }
      Greeting real = () -> "Hello from SMTP";
      Greeting fake = () -> "recorded";
      java.util.function.Function<Greeting, String> useCase = g -> "sent: " + g.text();
      System.out.println(useCase.apply(fake));
    answer: "sent: recorded"
    explanation: >
      The use case only knows the interface (the port). Whichever adapter you pass in is used, so a test can pass a
      fake and never touch a real mail server.
  - type: choice
    question: The product team now wants loans to be created from a CSV upload as well as from the REST API. In a ports-and-adapters design, what do you add?
    options:
      - "A second copy of the borrowing rules inside the CSV reader"
      - "A new inbound adapter that reads the CSV and calls the same BorrowBookUseCase"
      - "A CSV column in the domain classes"
      - "A new database"
    answer: 1
    explanation: >
      The rules stay in one place. Only the way of getting into the application is new, so only an adapter is added.
exercise:
  prompt: >
    The OverdueReportUseCase reads the system clock directly, so its result changes every day and cannot be
    tested. Introduce the port it needs: make the use case receive a ClockPort through its constructor (next to the
    LoanRepositoryPort) and use clock.today(). Then wire the fixed clock in main so the report is deterministic.
  language: java
  starter: |
    import java.time.LocalDate;
    import java.time.temporal.ChronoUnit;
    import java.util.List;

    public class Main {
        // ----- domain -----
        record Loan(long id, String title, LocalDate dueDate) {
            long daysOverdue(LocalDate today) { return Math.max(0, ChronoUnit.DAYS.between(dueDate, today)); }
        }

        // ----- application: ports -----
        interface LoanRepositoryPort { List<Loan> findActive(); }
        interface ClockPort { LocalDate today(); }

        // ----- application: use case -----
        static class OverdueReportUseCase {
            private final LoanRepositoryPort loans;
            OverdueReportUseCase(LoanRepositoryPort loans) { this.loans = loans; }

            void print() {
                LocalDate today = LocalDate.now();          // TODO: use a ClockPort instead
                for (Loan l : loans.findActive()) {
                    long late = l.daysOverdue(today);
                    System.out.println("loan " + l.id() + " (" + l.title() + ") -> "
                            + (late > 0 ? "OVERDUE by " + late + " days" : "on time"));
                }
            }
        }

        // ----- adapter -----
        static class InMemoryLoans implements LoanRepositoryPort {
            public List<Loan> findActive() {
                return List.of(new Loan(1, "Clean Code", LocalDate.of(2030, 1, 5)),
                               new Loan(2, "Effective Java", LocalDate.of(2030, 1, 20)));
            }
        }

        public static void main(String[] args) {
            ClockPort fixedClock = () -> LocalDate.of(2030, 1, 10);
            new OverdueReportUseCase(new InMemoryLoans()).print();   // TODO: pass the clock
        }
    }
  expectedOutput: |
    loan 1 (Clean Code) -> OVERDUE by 5 days
    loan 2 (Effective Java) -> on time
  hint: "Add a ClockPort field and constructor parameter, replace LocalDate.now() with clock.today(), and call new OverdueReportUseCase(new InMemoryLoans(), fixedClock)."
  solution: |
    import java.time.LocalDate;
    import java.time.temporal.ChronoUnit;
    import java.util.List;

    public class Main {
        // ----- domain -----
        record Loan(long id, String title, LocalDate dueDate) {
            long daysOverdue(LocalDate today) { return Math.max(0, ChronoUnit.DAYS.between(dueDate, today)); }
        }

        // ----- application: ports -----
        interface LoanRepositoryPort { List<Loan> findActive(); }
        interface ClockPort { LocalDate today(); }

        // ----- application: use case -----
        static class OverdueReportUseCase {
            private final LoanRepositoryPort loans;
            private final ClockPort clock;
            OverdueReportUseCase(LoanRepositoryPort loans, ClockPort clock) { this.loans = loans; this.clock = clock; }

            void print() {
                LocalDate today = clock.today();
                for (Loan l : loans.findActive()) {
                    long late = l.daysOverdue(today);
                    System.out.println("loan " + l.id() + " (" + l.title() + ") -> "
                            + (late > 0 ? "OVERDUE by " + late + " days" : "on time"));
                }
            }
        }

        // ----- adapter -----
        static class InMemoryLoans implements LoanRepositoryPort {
            public List<Loan> findActive() {
                return List.of(new Loan(1, "Clean Code", LocalDate.of(2030, 1, 5)),
                               new Loan(2, "Effective Java", LocalDate.of(2030, 1, 20)));
            }
        }

        public static void main(String[] args) {
            ClockPort fixedClock = () -> LocalDate.of(2030, 1, 10);
            new OverdueReportUseCase(new InMemoryLoans(), fixedClock).print();
        }
    }
---

## Why it matters

Small projects survive any structure. A system that lives for years - with new rules every quarter, a second
database, a new frontend, an external payment provider - only stays changeable if business rules are protected from
technical details. Architecture is the set of decisions about **where code lives and what may depend on what**. You
do not need to design a large system yet, but you must be able to read one and explain the trade-offs: it comes up
in every mid-level interview and in the first code review of your first real feature.

## The simple explanation

**Layered architecture** is what you built in this stage: `controller -> service -> repository -> database`. Each
layer calls only the one below it. It is simple and perfect for many CRUD applications. Its weakness: the service
layer usually depends on the persistence layer (JPA entities, Spring Data interfaces), so the business rules are
tied to the database technology.

**Clean architecture** and **hexagonal architecture (ports and adapters)** fix that with one rule - the
**dependency rule**: dependencies point **inwards**.

* **Domain** (centre): entities and rules in plain Java - `Loan.isOverdue(today)`, "max three active loans".
  No Spring, no JPA, no HTTP.
* **Application**: use cases such as `BorrowBookUseCase` that orchestrate the domain. They declare **ports** -
  interfaces for what they need from the outside (`LoanRepositoryPort`, `ClockPort`, `NotificationPort`).
* **Adapters** (outside): the web controller (inbound adapter) calls the use case; a JPA class (outbound adapter)
  **implements** the repository port. Frameworks live here.

Because the adapter implements an interface owned by the core, the arrow points inward even though data flows out -
that is dependency inversion. The core can be tested with tiny fakes, and replacing PostgreSQL or adding a
message-queue entry point does not touch the rules.

A practical companion idea is **package by feature**: `book/`, `loan/`, `member/` at the top, each with its own
layers inside, instead of giant `controllers/`, `services/`, `repositories/` folders.

## Real-world analogy

Think of a laptop. The motherboard (domain and use cases) defines **ports**: USB-C, HDMI, a headphone jack. It does
not know or care which brand of monitor, mouse or charger you plug in - those are **adapters** that fit the port.
You can replace your monitor without re-soldering the motherboard. A badly designed device that hard-wires one
specific keyboard into the circuit board is the equivalent of business rules that import JPA classes.

## Visual explanation

```text
          inbound adapters                   core                         outbound adapters
  ┌──────────────────────────┐   ┌────────────────────────────────┐   ┌───────────────────────────────┐
  │ LoanController (REST)    │──>│ application                    │   │ LoanJpaAdapter                │
  │ LoanCommandListener (MQ) │──>│  BorrowBookUseCase             │   │   implements LoanRepositoryPort│
  └──────────────────────────┘   │  ports: LoanRepositoryPort  <──┼───│ SystemClockAdapter            │
                                 │         ClockPort           <──┼───│   implements ClockPort        │
                                 │ domain                         │   │ SmtpNotificationAdapter       │
                                 │  Loan, Member, rules (no Spring)│   └───────────────────────────────┘
                                 └────────────────────────────────┘
        all arrows point INTO the core; the core imports nothing from the outer ring
```

## Code example

Package layout for the loan feature:

```text
com.example.library.loan
├── domain/        Loan.java, LoanPolicy.java                (plain Java)
├── application/   BorrowBookUseCase.java, port/LoanRepositoryPort.java, port/ClockPort.java
└── adapter/
    ├── web/          LoanController.java, BorrowRequest.java
    └── persistence/  LoanJpaEntity.java, LoanJpaRepository.java, LoanPersistenceAdapter.java
```

```java norun
// domain/Loan.java - no framework imports
package com.example.library.loan.domain;

import java.time.LocalDate;

public record Loan(Long id, Long bookId, String borrowerEmail, LocalDate loanedAt, LocalDate dueDate) {
    public static final int MAX_ACTIVE_LOANS = 3;

    public static Loan start(Long bookId, String borrowerEmail, LocalDate today, int loanDays) {
        return new Loan(null, bookId, borrowerEmail, today, today.plusDays(loanDays));
    }

    public boolean isOverdue(LocalDate today) {
        return today.isAfter(dueDate);
    }
}
```

```java norun
// application/port/LoanRepositoryPort.java
package com.example.library.loan.application.port;

import com.example.library.loan.domain.Loan;

public interface LoanRepositoryPort {
    boolean isBookOnLoan(Long bookId);
    int countActiveLoans(String borrowerEmail);
    Loan save(Loan loan);
}
```

```java norun
// application/BorrowBookUseCase.java
package com.example.library.loan.application;

import com.example.library.loan.application.port.ClockPort;
import com.example.library.loan.application.port.LoanRepositoryPort;
import com.example.library.loan.domain.Loan;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BorrowBookUseCase {
    private final LoanRepositoryPort loans;
    private final ClockPort clock;

    public BorrowBookUseCase(LoanRepositoryPort loans, ClockPort clock) {
        this.loans = loans;
        this.clock = clock;
    }

    @Transactional
    public Loan borrow(Long bookId, String email) {
        if (loans.isBookOnLoan(bookId)) throw new BookAlreadyOnLoanException(bookId);
        if (loans.countActiveLoans(email) >= Loan.MAX_ACTIVE_LOANS) throw new LoanLimitReachedException(email);
        return loans.save(Loan.start(bookId, email, clock.today(), 14));
    }
}
```

```java norun
// adapter/persistence/LoanPersistenceAdapter.java - the only place that knows JPA
package com.example.library.loan.adapter.persistence;

import com.example.library.loan.application.port.LoanRepositoryPort;
import com.example.library.loan.domain.Loan;
import org.springframework.stereotype.Component;

@Component
class LoanPersistenceAdapter implements LoanRepositoryPort {
    private final LoanJpaRepository jpa;

    LoanPersistenceAdapter(LoanJpaRepository jpa) {
        this.jpa = jpa;
    }

    @Override
    public boolean isBookOnLoan(Long bookId) {
        return jpa.existsByBookIdAndReturnedAtIsNull(bookId);
    }

    @Override
    public int countActiveLoans(String email) {
        return (int) jpa.countByBorrowerEmailAndReturnedAtIsNull(email);
    }

    @Override
    public Loan save(Loan loan) {
        LoanJpaEntity saved = jpa.save(LoanJpaEntity.fromDomain(loan));
        return saved.toDomain();
    }
}
```

An architecture test with ArchUnit (`com.tngtech.archunit:archunit-junit5`, test scope) keeps the rule from eroding:

```java norun
@AnalyzeClasses(packages = "com.example.library")
class ArchitectureTest {
    @ArchTest
    static final ArchRule domainIsPure = noClasses()
            .that().resideInAPackage("..domain..")
            .should().dependOnClassesThat().resideInAnyPackage("org.springframework..", "jakarta.persistence..", "..adapter..");
}
```

## Step-by-step walkthrough

1. `Loan` is a record with behaviour (`start`, `isOverdue`) and imports only `java.time`. It can be unit-tested in
   microseconds.
2. `BorrowBookUseCase` expresses the business flow and depends only on ports. `@Service` and `@Transactional` are a
   pragmatic concession most teams accept in the application layer.
3. `ClockPort` replaces `LocalDate.now()`, so rules about dates are deterministic in tests - see the exercise.
4. `LoanPersistenceAdapter` implements the port with Spring Data, and maps between `LoanJpaEntity` (database shape)
   and `Loan` (domain shape). The mapping is the price you pay for independence.
5. `LoanController` (not shown) translates HTTP to a `borrow(bookId, email)` call and the result to a DTO - another
   adapter.
6. The ArchUnit test fails the build if anyone imports Spring, JPA or adapter classes into the domain.
7. For a CRUD-heavy module like "authors", a simple layered `controller -> service -> repository` package is fine.
   Architecture can differ per feature: invest where the business rules are.

## Another worked example

The first example moved the rules into a use case. This one shows the payoff: the **same use case** is driven by two
inbound adapters - a command-line one and a CSV import - while the loan limit is written only once.

```java
import java.util.*;

public class Main {
    // ----- domain -----
    static final int MAX_LOANS = 2;

    // ----- application: port and use case -----
    interface Loans { int count(String member); void add(String member, String book); }

    static class BorrowUseCase {
        private final Loans loans;
        BorrowUseCase(Loans loans) { this.loans = loans; }

        String borrow(String member, String book) {
            if (loans.count(member) >= MAX_LOANS) return "REJECTED " + member + " " + book;
            loans.add(member, book);
            return "OK " + member + " " + book;
        }
    }

    // ----- outbound adapter -----
    static class MemoryLoans implements Loans {
        private final Map<String, List<String>> data = new HashMap<>();
        public int count(String member) { return data.getOrDefault(member, List.of()).size(); }
        public void add(String member, String book) { data.computeIfAbsent(member, m -> new ArrayList<>()).add(book); }
    }

    public static void main(String[] args) {
        BorrowUseCase useCase = new BorrowUseCase(new MemoryLoans());

        String command = "borrow rafi Dune";                        // inbound adapter 1: a command line
        String[] p = command.split(" ");
        System.out.println(useCase.borrow(p[1], p[2]));

        for (String row : "rafi,Emma\nrafi,Ulysses\nnila,Dune".split("\n")) {   // inbound adapter 2: CSV
            String[] c = row.split(",");
            System.out.println(useCase.borrow(c[0], c[1]));
        }
    }
}
```

What is new here:

* Both inbound adapters only **translate text into a method call**. Neither knows what the limit is.
* The limit counts across both entry points, because they share one use case and one repository. The output is
  `OK rafi Dune`, `OK rafi Emma`, `REJECTED rafi Ulysses`, `OK nila Dune`.
* The example keeps no track of which books are already out, so `Dune` can be borrowed twice. Adding that rule
  means changing only the use case and the port, not either adapter.
* Swapping `MemoryLoans` for a database adapter changes one line in `main`, which plays the role of Spring's wiring.

## Common mistakes

* **Domain classes that are JPA entities and also API DTOs.** One class serving three masters changes for three reasons.
* **Ports that mirror Spring Data** (`findAll`, `findById`, `save`, `deleteById`...). Design ports around what the use
  case needs, not around a generic repository.
* **Interfaces for everything** "because clean architecture". An interface with one implementation and no test fake is
  often noise; ports at real boundaries are what count.
* **Business rules in controllers or adapters** - the rule "max three loans" belongs in the core.
* **Applying the full structure to a two-week prototype.** Start layered and package-by-feature; extract ports when
  the domain grows.

## Try it yourself

Three drills.

1. **Change the rule once.** Set `MAX_LOANS` to `3` and run again. *Expected:* all four lines start with `OK`.
2. **Add the missing rule.** Give `Loans` a method `boolean isOut(String book)` and reject a book that is already on
   loan. *Expected:* `REJECTED nila Dune` as the last line.
3. **Check your imports.** Open the domain package of your own project and list every import. *Expected:* only `java.`
   packages and your own domain classes.

If a business rule appears in two adapters, move it inward - that duplication is the signal.

## Mini assignment

Restructure the loan feature of your Library API into `domain`, `application` and `adapter` packages as shown.
Write unit tests for `BorrowBookUseCase` with an in-memory `LoanRepositoryPort` and a fixed `ClockPort` (no Spring,
no database), covering the three outcomes. Add the ArchUnit rule and break it once on purpose to see the failure
message. In your README, write five sentences on what became easier and what became more work.

## Summary

* Layered architecture is simple and fine for CRUD; it ties business logic to persistence details.
* Clean/hexagonal architecture applies the dependency rule: adapters -> application -> domain, never outwards.
* The core declares ports (interfaces); adapters implement or call them; mapping between models is the cost.
* Package by feature, keep the domain free of frameworks, and enforce the rule with ArchUnit.
* Next: when one application becomes several - microservices fundamentals.
