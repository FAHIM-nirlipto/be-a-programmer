---
id: layered-and-clean-architecture
title: Layered and Clean Architecture for Spring Boot
category: architecture
tracks: [java]
languages: [java]
summary: How to structure a Spring Boot codebase - classic layers, package-by-feature, and clean/hexagonal ports and adapters - with package layouts, the dependency rule, trade-offs and a decision guide.
---
# Layered and Clean Architecture for Spring Boot

Architecture answers two questions: **where does this code live?** and **what may it depend on?** Good answers make
change cheap. This guide compares the two structures you will meet in Spring Boot jobs and tells you when to use
which.

## 1. Classic layered architecture

```text
 controller  (web: HTTP <-> DTOs, status codes)          @RestController
     |
     v
 service     (business rules, transactions)               @Service, @Transactional
     |
     v
 repository  (data access)                                Spring Data JpaRepository
     |
     v
 database
```

Rules:

* Each layer calls only the layer below. Controllers never call repositories directly.
* Controllers speak **DTOs** (records); entities stay inside the service layer.
* Business rules live in services, not in controllers and not in SQL scattered around.
* Cross-cutting concerns (errors, security, logging) live in `common`/`security` and are applied by Spring
  (`@RestControllerAdvice`, filters).

Strengths: simple, familiar, little code, perfect for CRUD-heavy applications.
Weakness: services depend on persistence technology (entities, repositories), so business rules are tied to JPA,
and tests of rules often need a database or many mocks.

## 2. Package by feature (do this in either style)

```text
 Package by layer (avoid as the system grows)     Package by feature (prefer)
 com.example.library                              com.example.library
 ├── controller/  Book, Author, Loan...           ├── book/     BookController, BookService, BookRepository, Book, dto/
 ├── service/     Book, Author, Loan...           ├── author/   ...
 ├── repository/  Book, Author, Loan...           ├── loan/     ...
 └── model/       Book, Author, Loan...           ├── common/   ApiExceptionHandler, PageResponse
                                                  └── security/ SecurityConfig, JwtService
```

Feature packages keep everything about one concept together, allow package-private classes (real encapsulation),
and make it obvious where a future module or service boundary would be.

## 3. Clean / hexagonal architecture (ports and adapters)

**The dependency rule:** source-code dependencies point **inwards**.

```text
     adapters (outer)            application                 domain (centre)
 ┌──────────────────────┐   ┌──────────────────────┐   ┌──────────────────────┐
 │ web: LoanController  │──>│ BorrowBookUseCase    │──>│ Loan, Member, rules  │
 │ messaging: listener  │──>│ ports (interfaces):  │   │ plain Java, no Spring│
 │ persistence: JPA     │   │  LoanRepositoryPort <┼───┼── implemented by     │
 │   adapter implements │───┼> ClockPort, MailPort │   │    outer adapters    │
 │   the port           │   └──────────────────────┘   └──────────────────────┘
 └──────────────────────┘
```

| Part | Contains | May depend on |
|---|---|---|
| domain | entities/value objects with behaviour, business rules | nothing but the JDK |
| application | use cases, port interfaces | domain |
| adapters | controllers, JPA entities and repositories, HTTP clients, mail, messaging | application, domain, frameworks |
| configuration | wiring, `@Configuration` | everything |

Package layout per feature:

```text
com.example.library.loan
├── domain/          Loan.java, LoanPolicy.java
├── application/     BorrowBookUseCase.java, ReturnBookUseCase.java
│   └── port/        LoanRepositoryPort.java, ClockPort.java, NotificationPort.java
└── adapter/
    ├── web/         LoanController.java, BorrowRequest.java, LoanResponse.java
    └── persistence/ LoanJpaEntity.java, LoanJpaRepository.java, LoanPersistenceAdapter.java
```

Key techniques:

* **Ports are designed from the use case's needs** (`isBookOnLoan`, `countActiveLoans`), not copied from Spring
  Data's generic CRUD methods.
* **Mapping at the edges:** `LoanJpaEntity <-> Loan` in the persistence adapter, `Loan -> LoanResponse` in the web
  adapter. This is the main cost of the style.
* **Time, randomness and I/O are ports** (`ClockPort`, `IdGenerator`, `MailPort`) so rules are deterministic in tests.
* **Pragmatism:** many teams allow `@Service` and `@Transactional` in the application layer. Keep the **domain**
  framework-free.

## 4. Enforce it with a test

```java
@AnalyzeClasses(packages = "com.example.library")
class ArchitectureTest {

    @ArchTest
    static final ArchRule domainHasNoFrameworks = noClasses()
            .that().resideInAPackage("..domain..")
            .should().dependOnClassesThat()
            .resideInAnyPackage("org.springframework..", "jakarta.persistence..", "..adapter..");

    @ArchTest
    static final ArchRule controllersDoNotUseRepositories = noClasses()
            .that().haveSimpleNameEndingWith("Controller")
            .should().dependOnClassesThat().haveSimpleNameEndingWith("Repository");
}
```

(ArchUnit: `com.tngtech.archunit:archunit-junit5`, test scope.) Rules written as tests survive deadlines; rules
written in a wiki do not.

## 5. Decision guide

| Situation | Recommendation |
|---|---|
| Learning project, admin CRUD, prototype | layered + package by feature |
| Typical company API with moderate rules | layered + package by feature, DTOs, thin controllers; extract ports where you need fakes (clock, mail, external APIs) |
| Rich, long-lived business rules (loans, pricing, scheduling), several entry points (REST + messaging + batch), integrations that may change | hexagonal for those modules |
| Several teams, independent release cycles | modular monolith with enforced module boundaries first; microservices only when the boundaries have proven themselves |

You can mix: a hexagonal `loan` module next to a simple layered `author` module is fine. Invest structure where the
business complexity is.

## 6. Smells and their fixes

| Smell | Fix |
|---|---|
| Controller with `if`s and repository calls | move rules to a service/use case |
| Entity returned from a controller | DTO record + mapper |
| Service with 30 methods and 12 dependencies | split by use case or feature |
| Domain class importing `jakarta.persistence` or `org.springframework` | separate JPA entity in the adapter, map at the edge |
| Tests need a database to check a business rule | introduce a port, test the rule with a fake |
| "util" or "helper" package growing forever | move each function next to the feature that uses it |
| Circular dependencies between feature packages | events, or a shared smaller module both depend on |

## 7. Summary

* Layered architecture: controller -> service -> repository. Simple; ties rules to persistence.
* Package by feature in every style.
* Clean/hexagonal: dependencies point inwards; the core owns ports; adapters implement them; map at the edges.
* Enforce boundaries with ArchUnit, and choose the amount of structure per module based on its complexity.
