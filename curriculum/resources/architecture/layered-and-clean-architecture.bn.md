---
title: Spring Boot এর জন্য Layered এবং Clean Architecture
summary: Spring Boot কোডবেস কীভাবে সাজাবেন - প্রচলিত লেয়ার, package-by-feature, এবং clean/hexagonal ports and adapters - প্যাকেজ লেআউট, dependency rule, সুবিধা-অসুবিধা ও সিদ্ধান্ত নেওয়ার গাইডসহ।
---
# Spring Boot এর জন্য Layered এবং Clean Architecture

আর্কিটেকচার দুটি প্রশ্নের উত্তর দেয়: **এই কোডটি কোথায় থাকবে?** এবং **এটি কিসের উপর নির্ভর করতে পারে?** ভালো উত্তর পরিবর্তনকে
সস্তা করে। Spring Boot এর চাকরিতে যে দুটি কাঠামো আপনি দেখবেন, এই গাইড সেগুলোর তুলনা করে এবং কখন কোনটি ব্যবহার করবেন তা
জানায়।

## 1. প্রচলিত layered architecture

```text
 controller  (web: HTTP <-> DTO, status code)            @RestController
     |
     v
 service     (business rule, transaction)                 @Service, @Transactional
     |
     v
 repository  (ডেটা অ্যাক্সেস)                                 Spring Data JpaRepository
     |
     v
 database
```

নিয়ম:

* প্রতিটি লেয়ার শুধু তার নিচের লেয়ারকে কল করে। Controller কখনো সরাসরি repository কল করে না।
* Controller কথা বলে **DTO** (record) দিয়ে; entity গুলো service লেয়ারের ভেতরেই থাকে।
* Business rule থাকে service এ, controller এ নয়, আবার এখানে-সেখানে ছড়ানো SQL এও নয়।
* Cross-cutting বিষয়গুলো (error, security, logging) থাকে `common`/`security` তে এবং Spring সেগুলো প্রয়োগ করে
  (`@RestControllerAdvice`, filter)।

শক্তি: সরল, পরিচিত, কম কোড, CRUD-নির্ভর অ্যাপ্লিকেশনের জন্য চমৎকার।
দুর্বলতা: service গুলো persistence technology র (entity, repository) উপর নির্ভর করে, ফলে business rule JPA র সাথে বাঁধা পড়ে,
আর rule টেস্ট করতে প্রায়ই ডেটাবেস বা অনেকগুলো mock লাগে।

## 2. Package by feature (দুই ধরনের স্টাইলেই এটি করুন)

```text
 Package by layer (avoid as the system grows)     Package by feature (prefer)
 com.example.library                              com.example.library
 ├── controller/  Book, Author, Loan...           ├── book/     BookController, BookService, BookRepository, Book, dto/
 ├── service/     Book, Author, Loan...           ├── author/   ...
 ├── repository/  Book, Author, Loan...           ├── loan/     ...
 └── model/       Book, Author, Loan...           ├── common/   ApiExceptionHandler, PageResponse
                                                  └── security/ SecurityConfig, JwtService
```

Feature প্যাকেজ একটি ধারণার সবকিছু একসাথে রাখে, package-private ক্লাসের সুযোগ দেয় (আসল encapsulation), এবং ভবিষ্যতের module
বা service এর সীমানা কোথায় হবে তা স্পষ্ট করে দেয়।

## 3. Clean / hexagonal architecture (ports and adapters)

**Dependency rule:** সোর্স কোডের dependency **ভেতরের দিকে** নির্দেশ করে।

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

| অংশ | কী থাকে | কিসের উপর নির্ভর করতে পারে |
|---|---|---|
| domain | আচরণসহ entity/value object, business rule | JDK ছাড়া আর কিছু নয় |
| application | use case, port interface | domain |
| adapters | controller, JPA entity ও repository, HTTP client, mail, messaging | application, domain, framework |
| configuration | wiring, `@Configuration` | সবকিছু |

প্রতিটি feature এর প্যাকেজ লেআউট:

```text
com.example.library.loan
├── domain/          Loan.java, LoanPolicy.java
├── application/     BorrowBookUseCase.java, ReturnBookUseCase.java
│   └── port/        LoanRepositoryPort.java, ClockPort.java, NotificationPort.java
└── adapter/
    ├── web/         LoanController.java, BorrowRequest.java, LoanResponse.java
    └── persistence/ LoanJpaEntity.java, LoanJpaRepository.java, LoanPersistenceAdapter.java
```

মূল কৌশল:

* **Port ডিজাইন করা হয় use case এর প্রয়োজন থেকে** (`isBookOnLoan`, `countActiveLoans`), Spring Data র generic CRUD মেথড থেকে
  কপি করে নয়।
* **প্রান্তে mapping:** persistence adapter এ `LoanJpaEntity <-> Loan`, web adapter এ `Loan -> LoanResponse`। এই স্টাইলের
  প্রধান খরচ এটিই।
* **সময়, randomness এবং I/O হলো port** (`ClockPort`, `IdGenerator`, `MailPort`), যাতে টেস্টে rule গুলো deterministic থাকে।
* **বাস্তববাদী হোন:** অনেক টিম application লেয়ারে `@Service` ও `@Transactional` রাখতে দেয়। **domain** কে framework থেকে
  মুক্ত রাখুন।

## 4. একটি টেস্ট দিয়ে নিয়ম বাধ্য করুন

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

(ArchUnit: `com.tngtech.archunit:archunit-junit5`, test scope।) টেস্ট হিসেবে লেখা নিয়ম deadline এর চাপেও টিকে থাকে; wiki তে
লেখা নিয়ম টেকে না।

## 5. সিদ্ধান্ত নেওয়ার গাইড

| পরিস্থিতি | পরামর্শ |
|---|---|
| শেখার প্রজেক্ট, admin CRUD, prototype | layered + package by feature |
| মাঝারি মাত্রার rule সহ সাধারণ কোম্পানি API | layered + package by feature, DTO, পাতলা controller; যেখানে fake দরকার (clock, mail, external API) সেখানে port বের করুন |
| সমৃদ্ধ ও দীর্ঘস্থায়ী business rule (loan, pricing, scheduling), একাধিক entry point (REST + messaging + batch), বদলাতে পারে এমন integration | ওই module গুলোর জন্য hexagonal |
| কয়েকটি টিম, স্বাধীন release cycle | আগে enforce করা module boundary সহ modular monolith; boundary গুলো নিজেদের প্রমাণ করলে তবেই microservices |

মিশিয়েও ব্যবহার করতে পারেন: সরল layered `author` module এর পাশে একটি hexagonal `loan` module থাকা একদম ঠিক আছে। যেখানে
business complexity, সেখানেই কাঠামোতে বিনিয়োগ করুন।

## 6. সতর্কসংকেত এবং সেগুলোর সমাধান

| Smell | সমাধান |
|---|---|
| Controller এ `if` আর repository কল | rule গুলো service/use case এ সরান |
| Controller থেকে entity রিটার্ন | DTO record + mapper |
| 30টি মেথড ও 12টি dependency সহ service | use case বা feature অনুযায়ী ভাগ করুন |
| Domain ক্লাস `jakarta.persistence` বা `org.springframework` import করছে | adapter এ আলাদা JPA entity, প্রান্তে map করুন |
| একটি business rule যাচাই করতে টেস্টে ডেটাবেস লাগে | একটি port আনুন, fake দিয়ে rule টেস্ট করুন |
| "util" বা "helper" প্যাকেজ অনবরত বড় হচ্ছে | প্রতিটি ফাংশন যে feature এটি ব্যবহার করে তার পাশে সরান |
| feature প্যাকেজগুলোর মধ্যে circular dependency | event, অথবা দুটিই নির্ভর করে এমন একটি ছোট shared module |

## 7. সারসংক্ষেপ

* Layered architecture: controller -> service -> repository। সরল; rule গুলোকে persistence এর সাথে বেঁধে ফেলে।
* প্রতিটি স্টাইলে package by feature করুন।
* Clean/hexagonal: dependency ভেতরের দিকে; port এর মালিক core; adapter সেগুলো implement করে; প্রান্তে map করুন।
* ArchUnit দিয়ে boundary বাধ্য করুন, এবং প্রতিটি module এর complexity দেখে কতটা কাঠামো দেবেন তা ঠিক করুন।
