---
title: "Spring Data JPA: Entity এবং Repository"
objectives:
  - "@Entity, @Id ও @GeneratedValue দিয়ে একটি জাভা ক্লাসকে টেবিলে ম্যাপ করা।"
  - JpaRepository extend করে repository তৈরি করা এবং save, findById, findAll ও deleteById ব্যবহার করা।
  - derived query method এবং @Query JPQL query লেখা।
  - development এর জন্য H2 ও production এর জন্য PostgreSQL কনফিগার করা এবং নিরাপদ ddl-auto মান বাছাই করা।
quiz:
  - question: "JpaRepository<Book, Long> কী ঘোষণা করে?"
    options:
      - "Book কলাম সহ Long নামের একটি টেবিল"
      - "Book entity-র একটি repository, যার primary key এর type Long"
      - "সর্বোচ্চ Long.MAX_VALUE টি বইয়ের একটি লিস্ট"
      - "একটি JDBC connection pool"
    explanation: প্রথম type argument হলো entity, দ্বিতীয়টি তার @Id field এর type।
  - question: migration দিয়ে পরিচালিত একটি production ডেটাবেসের জন্য spring.jpa.hibernate.ddl-auto এর কোন মানটি নিরাপদ?
    options: ["create-drop", "create", "update", "validate"]
    explanation: validate শুধু যাচাই করে schema entity-র সাথে মেলে কিনা; ডেটাবেস কখনো বদলায় না। পরিবর্তন করে migration (Flyway)।
  - question: আগে থেকে id সেট করা এবং ডেটাবেসে থাকা একটি Book এর উপর save(book) কল করলেন। কী হয়?
    options:
      - "দ্বিতীয় একটি row insert হয়"
      - "বিদ্যমান row টি update হয় (merge)"
      - "exception হয়, কারণ save শুধু insert করে"
      - "কিছুই হয় না"
    explanation: save() নতুন entity (id null) persist করে এবং বিদ্যমানগুলো merge করে, যা UPDATE হয়ে যায়।
  - question: "Spring Data method এর নাম parse করে। এই সাধারণ জাভা snippet প্রথম ধাপটি করে। এটি কী প্রিন্ট করে?"
    explanation: By এর পরের অংশ property (title) এর নাম দেয়, আর ContainingIgnoreCase keyword টি case-insensitive LIKE '%...%' হয়ে যায়।
  - question: "save() এর একটি সাধারণ জাভা মডেল। এটি কী প্রিন্ট করে?"
    explanation: প্রথম save id 1 দেয়; একই id তে আবার save করলে নতুন row যোগ না হয়ে row টি প্রতিস্থাপিত হয়।
  - question: "একটি repository findByTittle(String title) ঘোষণা করে, কিন্তু entity-র field হলো title। আপনি কখন জানতে পারবেন?"
    options:
      - "method টি প্রথমবার কল করার সময়"
      - "অ্যাপ্লিকেশন startup এ, যখন Spring Data repository বানাতে গিয়ে property টি পায় না"
      - "কখনো না - এটি খালি লিস্ট রিটার্ন করে"
      - "শুধু টেবিল তৈরি হওয়ার সময়"
    explanation: Spring Data repository বানানোর সময় প্রতিটি derived method এর নাম যাচাই করে, তাই PropertyReferenceException দিয়ে startup ব্যর্থ হয়।
exercise:
  prompt: >
    এই in-memory repository টি JpaRepository.save() এর অনুকরণ করে: নতুন entity (id == null) পরের id পায়, বিদ্যমান entity
    নিজের জায়গায় update হয়। starter কোডটি প্রতিটি save করা বইকে নতুন id দেয়, তাই update করলে ডুপ্লিকেট তৈরি হয়। save() ঠিক
    করুন যাতে আউটপুট মিলে যায়।
  hint: "শুধু book.id == null হলে নতুন id দিন। নইলে বইটি তার বিদ্যমান id তেই আবার রেখে দিন।"
---

## কেন এটা গুরুত্বপূর্ণ

এখন পর্যন্ত Library API restart হলেই প্রতিটি বই ভুলে যায়। আসল অ্যাপ্লিকেশন ডেটা রাখে relational ডেটাবেসে, আর জাভা জগতে
এর প্রচলিত উপায় হলো **JPA** (Jakarta Persistence), যার implementation **Hibernate**, আর তার উপরে **Spring Data JPA**।
আপনি আগের মডিউলগুলো থেকে JDBC ও SQL জানেন: JPA বারবার লেখা mapping কোডের বেশিরভাগ সরিয়ে দেয়, আর Spring Data সরায়
repository কোডের বেশিরভাগ। প্রায় প্রতিটি Spring Boot চাকরির বিজ্ঞাপনে এর উল্লেখ থাকে।

## সহজ ব্যাখ্যা

তিনটি স্তর একসাথে কাজ করে:

* **JPA** একটি specification: `@Entity`, `@Id` এর মতো annotation এবং একটি API (`EntityManager`) যা বলে দেয় জাভা object
  কীভাবে টেবিলে ম্যাপ হবে।
* **Hibernate** হলো JPA-র implementation library। সে আপনার হয়ে SQL লেখে।
* **Spring Data JPA** আরও এক ধাপ এগোয়: আপনি একটি **interface** লেখেন, আর Spring startup এ তার implementation বানিয়ে দেয়।

**entity** হলো এমন ক্লাস যার instance গুলো একেকটি row। প্রতিটি field একটি কলাম; `@Id` field টি primary key।

**repository** হলো `JpaRepository<Entity, IdType>` extend করা একটি interface। আপনি সাথে সাথেই পান `save`, `findById`,
`findAll`, `count`, `existsById`, `deleteById` এবং আরও অনেক কিছু। আপনি এমন method যোগ করতে পারেন যার **নাম** নিজেই একটি
query বর্ণনা করে - `findByIsbn`, `findByTitleContainingIgnoreCase`, `findByPublishedYearBetween` - আর Spring Data নাম থেকে
query বানায়। নাম খুব লম্বা হয়ে গেলে `@Query` দিয়ে **JPQL** এ নিজে query লিখুন।

## বাস্তব জীবনের উপমা

লাইব্রেরির কার্ড ক্যাটালগের ড্রয়ার ভাবুন। প্রতিটি **কার্ড** একই ছাপা ছাঁচ (entity ক্লাস) অনুসরণ করে: title, ISBN, সাল।
**ড্রয়ার** হলো টেবিল। **লাইব্রেরিয়ান** (Spring Data) জানেন কীভাবে নতুন কার্ড রাখতে হয়, নম্বর দিয়ে কার্ড খুঁজতে হয়, বা
প্রচলিত ভাষায় চাইলে "2000 থেকে 2010 এর সব কার্ড" বের করতে হয় - আপনি নিজে কখনো ড্রয়ারে হাত দেন না। অস্বাভাবিক কিছু চাইলে
আপনি একটি অনুরোধ-স্লিপে নির্দেশনা লিখে দেন (`@Query`)।

## ছবিতে ব্যাখ্যা

```text
  Java                               Database (table: book)
  -------------------------------    ------------------------------------------------
  @Entity class Book                 id BIGINT PK (identity) | title VARCHAR(200)
    @Id Long id              <---->  isbn VARCHAR(20) UNIQUE | published_year INT
    String title
    String isbn
    int publishedYear

  bookRepository.findByPublishedYearBetween(2000, 2010)
     --(Spring Data parses the name)-->  select b from Book b where b.publishedYear between ?1 and ?2
     --(Hibernate generates SQL)----->   select ... from book b1_0 where b1_0.published_year between ? and ?
```

## কোড উদাহরণ

`pom.xml` এ starter ও driver যোগ করুন:

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
    <groupId>com.h2database</groupId>
    <artifactId>h2</artifactId>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>
```

entity:

```java norun
package com.example.library.book;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "book")
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, unique = true, length = 20)
    private String isbn;

    @Column(name = "published_year")
    private int publishedYear;

    protected Book() {
        // required by JPA
    }

    public Book(String title, String isbn, int publishedYear) {
        this.title = title;
        this.isbn = isbn;
        this.publishedYear = publishedYear;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getIsbn() { return isbn; }
    public int getPublishedYear() { return publishedYear; }

    public void rename(String newTitle) { this.title = newTitle; }
}
```

repository - শুধু একটি interface:

```java norun
package com.example.library.book;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookRepository extends JpaRepository<Book, Long> {

    Optional<Book> findByIsbn(String isbn);

    boolean existsByIsbn(String isbn);

    List<Book> findByTitleContainingIgnoreCase(String text);

    List<Book> findByPublishedYearBetweenOrderByTitleAsc(int from, int to);

    @Query("select b from Book b where b.publishedYear < :year order by b.publishedYear")
    List<Book> findClassicsOlderThan(@Param("year") int year);
}
```

service এখন map এর বদলে repository ব্যবহার করে:

```java norun
package com.example.library.book;

import com.example.library.book.BookDtos.BookResponse;
import com.example.library.book.BookDtos.CreateBookRequest;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class BookService {
    private final BookRepository bookRepository;

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    public List<BookResponse> findAll(String title) {
        List<Book> books = title == null ? bookRepository.findAll()
                : bookRepository.findByTitleContainingIgnoreCase(title);
        return books.stream().map(BookService::toResponse).toList();
    }

    public Optional<BookResponse> findById(Long id) {
        return bookRepository.findById(id).map(BookService::toResponse);
    }

    @Transactional
    public BookResponse create(CreateBookRequest request) {
        Book saved = bookRepository.save(new Book(request.title(), request.isbn(), request.publishedYear()));
        return toResponse(saved);
    }

    @Transactional
    public boolean delete(Long id) {
        if (!bookRepository.existsById(id)) return false;
        bookRepository.deleteById(id);
        return true;
    }

    static BookResponse toResponse(Book b) {
        return new BookResponse(b.getId(), b.getTitle(), b.getIsbn(), b.getPublishedYear());
    }
}
```

`application.yml` এ development settings:

```yaml
spring:
  datasource:
    url: jdbc:h2:mem:library
  jpa:
    hibernate:
      ddl-auto: create-drop     # dev only: build the schema from the entities, drop it on shutdown
    open-in-view: false
  h2:
    console:
      enabled: true             # http://localhost:8080/h2-console
logging:
  level:
    org.hibernate.SQL: debug    # print the generated SQL
```

## ধাপে ধাপে বিশ্লেষণ

1. `@Entity` `Book` কে persistent হিসেবে চিহ্নিত করে; `@Table(name = "book")` টেবিলের নাম ঠিক করে।
2. `@Id @GeneratedValue(strategy = GenerationType.IDENTITY)` key তৈরি করতে দেয় ডেটাবেসকে (identity কলাম), তাই save না
   হওয়া পর্যন্ত নতুন `Book` এর `id == null`।
3. `@Column(nullable = false, unique = true)` constraint গুলো নথিভুক্ত করে এবং development এ Hibernate schema বানানোর সময়
   ব্যবহার হয়। production schema আসে migration থেকে (Deployment লেসন)।
4. JPA-র একটি argument ছাড়া constructor লাগে; সেটি `protected` করলে অন্য কোড আধা-ফাঁকা বই বানাতে পারে না।
5. `BookRepository` কেবল একটি interface। startup এ Spring Data একটি proxy implementation বানায়, প্রতিটি method এর নাম parse
   করে, আর কোনো নাম না-থাকা property নির্দেশ করলে **startup ব্যর্থ** হয়।
6. `findByPublishedYearBetweenOrderByTitleAsc(2000, 2010)` হয়ে যায়
   `where published_year between ? and ? order by title asc`। `@Query` দিয়ে JPQL লেখা যায় - যে query চলে **entity ও
   field** এর উপর, টেবিল ও কলামের উপর নয়।
7. ক্লাসের উপর `@Transactional(readOnly = true)` পড়ার কাজকে দক্ষ করে; লেখার method গুলো `@Transactional` দিয়ে সেটি বদলে
   দেয়। প্রতিটি service call একটি ডেটাবেস transaction হয়।
8. `org.hibernate.SQL: debug` দিলে প্রতিটি statement দেখা যায়। আপনার কোড কী SQL তৈরি করছে তা সবসময় দেখুন।

## আরেকটি উদাহরণ

আপনার কোনো কোড ছাড়াই `findByIsbn` কাজ করে, যা জাদুর মতো লাগতে পারে। জাদু নয়: Spring Data method এর নাম পড়ে তা থেকে
query বানায়। এই ছোট মডেলটি কয়েকটি keyword এর জন্য একই কাজ করে, নামে বানান ভুল থাকলে কী হয় সেটাসহ।

```java
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public class Main {
    static final Set<String> PROPERTIES = Set.of("id", "title", "isbn", "publishedYear");

    static String derive(String method) {
        String criteria = method.substring("findBy".length());
        List<String> conditions = new ArrayList<>();
        int param = 1;
        for (String part : criteria.split("And")) {
            String keyword = part.endsWith("GreaterThan") ? "GreaterThan"
                    : part.endsWith("Containing") ? "Containing" : "";
            String name = part.substring(0, part.length() - keyword.length());
            String property = Character.toLowerCase(name.charAt(0)) + name.substring(1);
            if (!PROPERTIES.contains(property)) {
                return "startup fails: No property '" + property + "' found for type 'Book'";
            }
            conditions.add(switch (keyword) {
                case "GreaterThan" -> "b." + property + " > ?" + param++;
                case "Containing" -> "b." + property + " like %?" + param++ + "%";
                default -> "b." + property + " = ?" + param++;
            });
        }
        return "select b from Book b where " + String.join(" and ", conditions);
    }

    public static void main(String[] args) {
        for (String method : List.of("findByIsbn", "findByTitleContainingAndPublishedYearGreaterThan", "findByTittle")) {
            System.out.println(method);
            System.out.println("  " + derive(method));
        }
    }
}
```

এখানে নতুন যা আছে:

* নামটি `And` এ ভেঙে **condition** এ ভাগ হয়, আর প্রতিটি condition নিজের নম্বরওয়ালা parameter `?1`, `?2` পায়।
* `Containing` ও `GreaterThan` এর মতো keyword operator বদলে দেয়; keyword না থাকলে operator হয় `=`।
* property টি **entity** তে থাকতে হবে। `findByTittle` দেয়
  `startup fails: No property 'tittle' found for type 'Book'` - আসল অ্যাপ্লিকেশনও একই কারণে চালু হতে অস্বীকার করে, তাই
  ভুলটি production পর্যন্ত পৌঁছাতে পারে না।
* প্রথম দুটি method প্রিন্ট করে `select b from Book b where b.isbn = ?1` এবং
  `select b from Book b where b.title like %?1% and b.publishedYear > ?2`।
* মডেলটি ইচ্ছা করেই ছোট: আসল Spring Data তে আরও অনেক keyword আছে, যেমন `Between`, `Or` ও `OrderBy`।

## সাধারণ ভুলগুলো

* **production এ `ddl-auto: update` বা `create`।** `create` ডেটা মুছে ফেলে; `update` কখনো কলাম সরায় না এবং পরিবর্তন
  আধাআধি প্রয়োগ করতে পারে। migration ও `validate` ব্যবহার করুন।
* **`javax.persistence` ও `jakarta.persistence` মেশানো।** Boot 3 শুধু `jakarta.*` বোঝে; পুরোনো import হয় compile ই হয় না,
  নয়তো নীরবে উপেক্ষিত হয়।
* **controller থেকে entity রিটার্ন করা।** উপরের মতো service এই DTO তে রূপান্তর করুন।
* **বড় টেবিলে `findAll()`।** 20টি দেখানোর জন্য 100,000 row লোড করা ধীর। pagination আসছে তার নিজের মডিউলে।
* **primitive `long id`।** primitive `null` হতে পারে না, তাই Spring Data নতুন ও বিদ্যমান entity আলাদা করতে পারে না। wrapper
  `Long` ব্যবহার করুন।
* **derived query নামে বানান ভুল।** startup এ `PropertyReferenceException: No property 'tittle' found for type 'Book'`
  দিয়ে ব্যর্থ হয় - message এ property-র নামটি পড়ুন।

## নিজে চেষ্টা করুন

উপরের উদাহরণ নিয়ে তিনটি ছোট অনুশীলন।

1. **আগে আন্দাজ করুন।** লিস্টে `findByPublishedYearGreaterThanAndIsbn` যোগ করুন এবং রান করার আগে query টি লিখে ফেলুন।
   *প্রত্যাশিত:* `select b from Book b where b.publishedYear > ?1 and b.isbn = ?2`।
2. **নতুন keyword।** `derive` কে `LessThan` keyword শেখান এবং `findByPublishedYearLessThan` কল করুন। *প্রত্যাশিত:*
   `select b from Book b where b.publishedYear < ?1`।
3. **আরেকটি prefix।** `derive` কে `existsByIsbn` ও গ্রহণ করান। *প্রত্যাশিত:*
   `select count(b) > 0 from Book b where b.isbn = ?1`।

কোনো derived নাম জোরে পড়তে কষ্ট হলে থামুন এবং বরং একটি `@Query` লিখুন।

## ছোট অ্যাসাইনমেন্ট

`findByNameContainingIgnoreCase` সহ একটি `Author` entity (`id`, `name`) এবং `AuthorRepository` যোগ করুন। একটি
`CommandLineRunner` bean দিয়ে startup এ তিনজন author insert করুন, SQL logging চালু রেখে অ্যাপ রান করুন এবং H2 console
খুলে `author` টেবিলটি দেখুন। তারপর এমন একটি derived query লিখুন যা **ব্যর্থ** হবে (ভুল বানানের property), অ্যাপ চালু করুন
এবং error এর গুরুত্বপূর্ণ লাইনটি আপনার নোটে কপি করুন।

## সারসংক্ষেপ

* JPA ক্লাসকে টেবিলে ম্যাপ করে; Hibernate তা বাস্তবায়ন করে; Spring Data JPA interface থেকে repository বানায়।
* একটি entity-র লাগে `@Entity`, একটি `@Id` (সাধারণত `IDENTITY` সহ `Long`) এবং argument ছাড়া constructor।
* `JpaRepository<Book, Long>` বিনা খরচে CRUD দেয়; derived method এর নাম ও `@Query` নিজস্ব query যোগ করে।
* `save()` id null হলে insert করে, নইলে update করে।
* development এ H2 + `create-drop`; production এ PostgreSQL + migration + `validate`।
* এরপর: Book, Author ও Loan এর মধ্যে relationship এবং তার সাথে আসা lazy-loading এর ফাঁদ।
