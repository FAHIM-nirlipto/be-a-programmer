---
id: spring-data-jpa
title: "Spring Data JPA: Entities and Repositories"
module: spring-data-jpa
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [spring-mvc]
objectives:
  - Map a Java class to a table with @Entity, @Id and @GeneratedValue.
  - Create a repository by extending JpaRepository and use save, findById, findAll and deleteById.
  - Write derived query methods and @Query JPQL queries.
  - Configure H2 for development and PostgreSQL for production, and choose a safe ddl-auto value.
challenges: [spring-data-jpa-ch-derived-query]
quiz:
  - type: choice
    question: What does JpaRepository<Book, Long> declare?
    options:
      - "A table named Long with Book columns"
      - "A repository for the entity Book whose primary key type is Long"
      - "A list of at most Long.MAX_VALUE books"
      - "A JDBC connection pool"
    answer: 1
    explanation: The first type argument is the entity, the second the type of its @Id field.
  - type: choice
    question: Which spring.jpa.hibernate.ddl-auto value is the safe choice for a production database managed by migrations?
    options: ["create-drop", "create", "update", "validate"]
    answer: 3
    explanation: validate only checks that the schema matches the entities; it never changes the database. Migrations (Flyway) make the changes.
  - type: choice
    question: You call save(book) on a Book whose id is already set and exists in the database. What happens?
    options:
      - "A second row is inserted"
      - "The existing row is updated (merge)"
      - "An exception, because save only inserts"
      - "Nothing"
    answer: 1
    explanation: save() persists new entities (id null) and merges existing ones, which becomes an UPDATE.
  - type: output
    question: "Spring Data parses method names. This plain-Java snippet does the first step. What does it print?"
    code: |
      String method = "findByTitleContainingIgnoreCase";
      String afterBy = method.substring(method.indexOf("By") + 2);
      System.out.println(afterBy.replace("ContainingIgnoreCase", "") + " LIKE");
    answer: "Title LIKE"
    explanation: The part after By names the property (title) and the keyword ContainingIgnoreCase becomes a case-insensitive LIKE '%...%'.
  - type: output
    question: "A plain-Java model of save(). What does it print?"
    code: |
      Map<Long, String> table = new TreeMap<>();
      long sequence = 1;
      Long id = null;
      if (id == null) id = sequence++;
      table.put(id, "Clean Code");
      table.put(id, "Clean Code (2nd ed.)");
      System.out.println(table.size() + " " + table.get(1L));
    answer: "1 Clean Code (2nd ed.)"
    explanation: The first save assigns id 1; saving again under the same id replaces the row instead of adding one.
  - type: choice
    question: "A repository declares findByTittle(String title) but the entity field is title. When do you find out?"
    options:
      - "When the method is called for the first time"
      - "At application startup, when Spring Data creates the repository and cannot find the property"
      - "Never - it returns an empty list"
      - "Only when the table is created"
    answer: 1
    explanation: Spring Data checks every derived method name while building the repository, so startup fails with PropertyReferenceException.
exercise:
  prompt: >
    This in-memory repository imitates JpaRepository.save(): a new entity (id == null) gets the next id, an
    existing entity is updated in place. The starter gives every saved book a new id, so updating creates a
    duplicate. Fix save() so the output matches.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        static class Book {
            Long id;
            String title;
            String isbn;
            int year;
            Book(String title, String isbn, int year) { this.title = title; this.isbn = isbn; this.year = year; }
            public String toString() { return "Book[id=" + id + ", title=" + title + ", year=" + year + "]"; }
        }

        static class BookRepository {
            private final Map<Long, Book> table = new TreeMap<>();
            private long sequence = 1;

            Book save(Book book) {
                book.id = sequence++;
                table.put(book.id, book);
                return book;
            }

            Optional<Book> findById(Long id) { return Optional.ofNullable(table.get(id)); }
            long count() { return table.size(); }

            List<Book> findByYearBetween(int from, int to) {
                List<Book> result = new ArrayList<>();
                for (Book b : table.values()) if (b.year >= from && b.year <= to) result.add(b);
                return result;
            }

            boolean existsByIsbn(String isbn) {
                for (Book b : table.values()) if (b.isbn.equals(isbn)) return true;
                return false;
            }
        }

        public static void main(String[] args) {
            BookRepository repo = new BookRepository();
            System.out.println("saved " + repo.save(new Book("Effective Java", "978-0134685991", 2018)));
            System.out.println("saved " + repo.save(new Book("Clean Code", "978-0132350884", 2008)));
            Book first = repo.findById(1L).orElseThrow();
            first.title = "Effective Java (3rd ed.)";
            System.out.println("updated " + repo.save(first));
            System.out.println("count=" + repo.count());
            System.out.println("findByYearBetween(2000, 2010) -> " + repo.findByYearBetween(2000, 2010).size() + " book(s)");
            System.out.println("existsByIsbn -> " + repo.existsByIsbn("978-0132350884"));
        }
    }
  expectedOutput: |
    saved Book[id=1, title=Effective Java, year=2018]
    saved Book[id=2, title=Clean Code, year=2008]
    updated Book[id=1, title=Effective Java (3rd ed.), year=2018]
    count=2
    findByYearBetween(2000, 2010) -> 1 book(s)
    existsByIsbn -> true
  hint: "Only assign a new id when book.id == null. Otherwise just put the book back under its existing id."
  solution: |
    import java.util.*;

    public class Main {
        static class Book {
            Long id;
            String title;
            String isbn;
            int year;
            Book(String title, String isbn, int year) { this.title = title; this.isbn = isbn; this.year = year; }
            public String toString() { return "Book[id=" + id + ", title=" + title + ", year=" + year + "]"; }
        }

        static class BookRepository {
            private final Map<Long, Book> table = new TreeMap<>();
            private long sequence = 1;

            Book save(Book book) {
                if (book.id == null) {
                    book.id = sequence++;   // persist: new row
                }
                table.put(book.id, book);   // merge: replace the existing row
                return book;
            }

            Optional<Book> findById(Long id) { return Optional.ofNullable(table.get(id)); }
            long count() { return table.size(); }

            List<Book> findByYearBetween(int from, int to) {
                List<Book> result = new ArrayList<>();
                for (Book b : table.values()) if (b.year >= from && b.year <= to) result.add(b);
                return result;
            }

            boolean existsByIsbn(String isbn) {
                for (Book b : table.values()) if (b.isbn.equals(isbn)) return true;
                return false;
            }
        }

        public static void main(String[] args) {
            BookRepository repo = new BookRepository();
            System.out.println("saved " + repo.save(new Book("Effective Java", "978-0134685991", 2018)));
            System.out.println("saved " + repo.save(new Book("Clean Code", "978-0132350884", 2008)));
            Book first = repo.findById(1L).orElseThrow();
            first.title = "Effective Java (3rd ed.)";
            System.out.println("updated " + repo.save(first));
            System.out.println("count=" + repo.count());
            System.out.println("findByYearBetween(2000, 2010) -> " + repo.findByYearBetween(2000, 2010).size() + " book(s)");
            System.out.println("existsByIsbn -> " + repo.existsByIsbn("978-0132350884"));
        }
    }
---

## Why it matters

So far the Library API forgets every book when it restarts. Real applications store data in a relational
database, and in the Java world the standard way to do that is **JPA** (Jakarta Persistence) with **Hibernate**
as the implementation, wrapped by **Spring Data JPA**. You already know JDBC and SQL from earlier modules: JPA
removes most of the repetitive mapping code, and Spring Data removes most of the repository code. Almost every
Spring Boot job listing mentions it.

## The simple explanation

Three layers work together:

* **JPA** is a specification: annotations like `@Entity` and `@Id` and an API (`EntityManager`) that says how Java
  objects map to tables.
* **Hibernate** is the library that implements JPA. It writes the SQL for you.
* **Spring Data JPA** goes one step further: you write an **interface**, and Spring generates the implementation
  at startup.

An **entity** is a class whose instances are rows. Each field is a column; the `@Id` field is the primary key.

A **repository** is an interface extending `JpaRepository<Entity, IdType>`. You immediately get `save`,
`findById`, `findAll`, `count`, `existsById`, `deleteById` and more. You can add methods whose **names** describe a
query - `findByIsbn`, `findByTitleContainingIgnoreCase`, `findByPublishedYearBetween` - and Spring Data builds the
query from the name. When a name gets too long, write the query yourself in **JPQL** with `@Query`.

## Real-world analogy

Think of a library's card catalogue drawer. Each **card** follows the same printed template (the entity class):
title, ISBN, year. The **drawer** is the table. The **librarian** (Spring Data) knows how to file a new card, find a
card by number, or "find all cards from 2000 to 2010" when you ask in a standard phrase - you never touch the
drawer yourself. If you ask for something unusual, you write the instructions on a request slip (`@Query`).

## Visual explanation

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

## Code example

Add the starters and drivers to `pom.xml`:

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

The entity:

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

The repository - an interface only:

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

The service now uses the repository instead of a map:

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

Development settings in `application.yml`:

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

## Step-by-step walkthrough

1. `@Entity` marks `Book` as persistent; `@Table(name = "book")` fixes the table name.
2. `@Id @GeneratedValue(strategy = GenerationType.IDENTITY)` lets the database generate the key (an identity
   column), so a new `Book` has `id == null` until it is saved.
3. `@Column(nullable = false, unique = true)` documents constraints and is used when Hibernate generates the
   schema in development. Production schemas come from migrations (Deployment lesson).
4. JPA needs a no-argument constructor; making it `protected` stops other code from creating half-empty books.
5. `BookRepository` is just an interface. At startup Spring Data creates a proxy implementation, parses every
   method name, and **fails startup** if a name refers to a property that does not exist.
6. `findByPublishedYearBetweenOrderByTitleAsc(2000, 2010)` becomes `where published_year between ? and ? order by
   title asc`. `@Query` lets you write JPQL - queries over **entities and fields**, not tables and columns.
7. `@Transactional(readOnly = true)` on the class makes reads efficient; write methods override it with
   `@Transactional`. Each service call becomes one database transaction.
8. With `org.hibernate.SQL: debug` you see every statement. Always look at the SQL your code produces.

## Another worked example

`findByIsbn` works without any code from you, which can look like magic. It is not: Spring Data reads the method
name and builds a query from it. This small model does the same for a few keywords, including what happens when the
name contains a spelling mistake.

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

What is new here:

* A name is split at `And` into **conditions**, and every condition gets its own numbered parameter `?1`, `?2`.
* Keywords such as `Containing` and `GreaterThan` change the operator; without a keyword the operator is `=`.
* The property must exist on the **entity**. `findByTittle` produces
  `startup fails: No property 'tittle' found for type 'Book'` - the real application refuses to start for the same
  reason, so the mistake cannot reach production.
* The first two methods print `select b from Book b where b.isbn = ?1` and
  `select b from Book b where b.title like %?1% and b.publishedYear > ?2`.
* The model is deliberately small: real Spring Data has many more keywords, such as `Between`, `Or` and `OrderBy`.

## Common mistakes

* **`ddl-auto: update` or `create` in production.** `create` wipes data; `update` never removes columns and can
  half-apply changes. Use migrations and `validate`.
* **Mixing `javax.persistence` and `jakarta.persistence`.** Boot 3 only understands `jakarta.*`; old imports
  compile against nothing or are silently ignored.
* **Returning entities from controllers.** Map to DTOs in the service, as above.
* **Using `findAll()` on big tables.** Loading 100,000 rows to show 20 is slow. Pagination is coming in its own
  module.
* **Primitive `long id`.** A primitive cannot be `null`, so Spring Data cannot tell new from existing entities.
  Use the wrapper `Long`.
* **Typos in derived query names.** They fail at startup with `PropertyReferenceException: No property 'tittle'
  found for type 'Book'` - read the property name in the message.

## Try it yourself

Three short drills on the worked example.

1. **Predict first.** Add `findByPublishedYearGreaterThanAndIsbn` to the list and write down the query before you
   run it. *Expected:* `select b from Book b where b.publishedYear > ?1 and b.isbn = ?2`.
2. **A new keyword.** Teach `derive` the keyword `LessThan` and call `findByPublishedYearLessThan`. *Expected:*
   `select b from Book b where b.publishedYear < ?1`.
3. **Another prefix.** Make `derive` accept `existsByIsbn` too. *Expected:*
   `select count(b) > 0 from Book b where b.isbn = ?1`.

If a derived name becomes hard to read aloud, stop and write an `@Query` instead.

## Mini assignment

Add an `Author` entity (`id`, `name`) and an `AuthorRepository` with `findByNameContainingIgnoreCase`. Insert three
authors at startup with a `CommandLineRunner` bean, run the app with SQL logging on, and open the H2 console to see
the `author` table. Then write a derived query that would **fail** (a misspelt property), start the app, and copy
the important line of the error into your notes.

## Summary

* JPA maps classes to tables; Hibernate implements it; Spring Data JPA generates repositories from interfaces.
* An entity needs `@Entity`, an `@Id` (usually `Long` with `IDENTITY`), and a no-argument constructor.
* `JpaRepository<Book, Long>` gives CRUD for free; derived method names and `@Query` add custom queries.
* `save()` inserts when the id is null and updates otherwise.
* H2 + `create-drop` for development; PostgreSQL + migrations + `validate` for production.
* Next: relationships between Book, Author and Loan, and the lazy-loading traps that come with them.
