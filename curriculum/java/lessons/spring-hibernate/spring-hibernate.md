---
id: spring-hibernate
title: "Hibernate Under the Hood: Persistence Context, Dirty Checking and N+1"
module: spring-hibernate
order: 1
difficulty: advanced
minutes: 45
language: java
prerequisites: [spring-data-jpa-relationships]
objectives:
  - Describe the persistence context (first-level cache) and the entity states transient, managed, detached and removed.
  - Explain dirty checking and when Hibernate flushes SQL to the database.
  - Detect the N+1 select problem in SQL logs and fix it with fetch joins, entity graphs or batch fetching.
  - Turn on the right logging to see what Hibernate really does.
challenges: [spring-hibernate-ch-n-plus-one]
quiz:
  - type: choice
    question: "Inside a @Transactional method you load a Book, call book.rename(\"New title\") and never call save(). What happens at commit?"
    options:
      - "Nothing - without save() changes are lost"
      - "Hibernate detects the change (dirty checking) and issues an UPDATE when it flushes"
      - "An exception, because the entity was modified outside the repository"
      - "Hibernate inserts a second row"
    answer: 1
    explanation: A managed entity is compared with its snapshot at flush time; changed entities get an UPDATE automatically.
  - type: choice
    question: Within one transaction you call bookRepository.findById(1L) twice. How many SELECT statements run?
    options: ["0", "1", "2", "It depends on the second-level cache only"]
    answer: 1
    explanation: The second call is served from the persistence context (first-level cache), which guarantees one object per row per transaction.
  - type: choice
    question: Listing 50 loans with their book titles runs 1 + 50 queries. What is this called and what fixes it?
    options:
      - "A deadlock; fixed with a retry"
      - "The N+1 select problem; fixed by fetching the association in the same query (join fetch / @EntityGraph) or batch fetching"
      - "A cartesian product; fixed with DISTINCT"
      - "Optimistic locking; fixed with @Version"
    answer: 1
    explanation: Every lazy proxy loads separately. Tell Hibernate up front which associations the use case needs.
  - type: output
    question: "A plain-Java model of dirty checking. What does it print?"
    code: |
      String snapshot = "Clean Code";
      String current = "Clean Code";
      System.out.println(current.equals(snapshot) ? "no update" : "UPDATE");
      current = "Clean Code (2nd ed.)";
      System.out.println(current.equals(snapshot) ? "no update" : "UPDATE");
    answer: |
      no update
      UPDATE
    explanation: Hibernate compares each managed entity with the copy taken when it was loaded; only changed entities are written.
exercise:
  prompt: >
    This model of a persistence context keeps a snapshot of each loaded book. At flush, Hibernate writes an UPDATE
    only for entities whose state differs from the snapshot (by default the UPDATE sets all columns). The starter
    updates every managed entity. Fix flush() so only dirty books are written.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        static class Book {
            final long id; String title; int year;
            Book(long id, String title, int year) { this.id = id; this.title = title; this.year = year; }
        }

        static class PersistenceContext {
            private final Map<Long, Book> managed = new LinkedHashMap<>();
            private final Map<Long, List<Object>> snapshots = new HashMap<>();

            Book load(long id, String title, int year) {
                Book b = new Book(id, title, year);
                managed.put(id, b);
                snapshots.put(id, List.of(title, year));
                return b;
            }

            int flush() {
                int statements = 0;
                for (Book b : managed.values()) {
                    // TODO: only books whose current state differs from the snapshot are dirty
                    System.out.println("UPDATE book SET title='" + b.title + "', published_year=" + b.year + " WHERE id=" + b.id);
                    snapshots.put(b.id, List.of(b.title, b.year));
                    statements++;
                }
                return statements;
            }
        }

        public static void main(String[] args) {
            PersistenceContext pc = new PersistenceContext();
            pc.load(1, "Effective Java", 2018);
            Book cleanCode = pc.load(2, "Clean Code", 2008);
            Book refactoring = pc.load(3, "Refactoring", 2018);
            cleanCode.title = "Clean Code (2nd ed.)";
            refactoring.year = 2019;
            System.out.println("flushed " + pc.flush() + " statement(s)");
            System.out.println("flushed " + pc.flush() + " statement(s)");
        }
    }
  expectedOutput: |
    UPDATE book SET title='Clean Code (2nd ed.)', published_year=2008 WHERE id=2
    UPDATE book SET title='Refactoring', published_year=2019 WHERE id=3
    flushed 2 statement(s)
    flushed 0 statement(s)
  hint: "Build List.of(b.title, b.year) and compare it with snapshots.get(b.id) using equals(); skip the book (continue) when they are equal."
  solution: |
    import java.util.*;

    public class Main {
        static class Book {
            final long id; String title; int year;
            Book(long id, String title, int year) { this.id = id; this.title = title; this.year = year; }
        }

        static class PersistenceContext {
            private final Map<Long, Book> managed = new LinkedHashMap<>();
            private final Map<Long, List<Object>> snapshots = new HashMap<>();

            Book load(long id, String title, int year) {
                Book b = new Book(id, title, year);
                managed.put(id, b);
                snapshots.put(id, List.of(title, year));
                return b;
            }

            int flush() {
                int statements = 0;
                for (Book b : managed.values()) {
                    List<Object> current = List.of(b.title, b.year);
                    if (current.equals(snapshots.get(b.id))) continue;   // not dirty
                    System.out.println("UPDATE book SET title='" + b.title + "', published_year=" + b.year + " WHERE id=" + b.id);
                    snapshots.put(b.id, current);
                    statements++;
                }
                return statements;
            }
        }

        public static void main(String[] args) {
            PersistenceContext pc = new PersistenceContext();
            pc.load(1, "Effective Java", 2018);
            Book cleanCode = pc.load(2, "Clean Code", 2008);
            Book refactoring = pc.load(3, "Refactoring", 2018);
            cleanCode.title = "Clean Code (2nd ed.)";
            refactoring.year = 2019;
            System.out.println("flushed " + pc.flush() + " statement(s)");
            System.out.println("flushed " + pc.flush() + " statement(s)");
        }
    }
---

## Why it matters

Spring Data makes persistence look like calling methods on a collection. Underneath, Hibernate is making many
decisions: when to run SQL, which objects to cache, what to write back. As long as you treat it as magic, you will
meet surprises - updates that happen without `save()`, updates that do not happen, and pages that run hundreds of
queries. Backend interviews love these topics because they separate people who have used JPA from people who
understand it.

## The simple explanation

**The persistence context** is a per-transaction workspace that Hibernate keeps in memory. Think of it as a map
from "entity type + id" to the Java object. While your `@Transactional` method runs:

* Loading the same row twice returns the **same object** - the second time without SQL. This is the
  **first-level cache**.
* Every loaded entity is **managed**. Hibernate keeps a snapshot of its original values.

**Entity states:**

| State | Meaning |
|---|---|
| transient | `new Book(...)` - Hibernate does not know it |
| managed | loaded or saved in the current persistence context; changes are tracked |
| detached | was managed, but the context has closed (after the transaction) |
| removed | scheduled for deletion at flush |

**Dirty checking:** at **flush** time Hibernate compares each managed entity with its snapshot and issues an
`UPDATE` for every one that changed. So inside a transaction, `book.rename("...")` is enough - no `save()` needed.

**Flush** happens before commit, before a query that might be affected by pending changes, or when you call
`flush()`. Until then, SQL is queued, which is why a constraint violation sometimes appears at the end of a
method rather than on the line you suspect.

**The N+1 problem:** one query loads N rows, then each row's lazy association loads separately - N more
queries. It is the most common JPA performance bug.

## Real-world analogy

The persistence context is a **shopping cart with a receipt**. While you shop (the transaction), you put items
in, take them out, change quantities - nothing is charged yet. At the checkout (flush/commit), the cashier compares
the cart with what you picked up and charges the difference in one go. The N+1 problem is a shop assistant who
fetches every item from the warehouse in a separate trip instead of bringing the whole list at once.

## Visual explanation

```text
 @Transactional updateTitle(2, "Clean Code (2nd ed.)")
 ┌───────────────────────── persistence context ──────────────────────────┐
 │ findById(2)  -> SELECT ... WHERE id=2   -> Book#2 (managed)             │
 │                                          snapshot: ["Clean Code", 2008] │
 │ findById(2)  -> no SQL, same object (first-level cache)                 │
 │ book.rename(...)  -> only the Java object changes                       │
 │ flush (before commit): compare with snapshot -> dirty -> UPDATE book... │
 └────────────────────────────── commit ───────────────────────────────────┘
 after return: Book#2 is DETACHED - later changes are not tracked

 N+1:  SELECT * FROM loan                      (1)
       SELECT * FROM book WHERE id=?   x N     (N)   <- one per lazy proxy touched
 fix:  SELECT l, b FROM loan l JOIN FETCH l.book b   (1)
```

## Code example

```java norun
package com.example.library.book;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogMaintenanceService {

    private final BookRepository bookRepository;

    @PersistenceContext
    private EntityManager entityManager;

    public CatalogMaintenanceService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    @Transactional
    public void renameBook(Long id, String newTitle) {
        Book book = bookRepository.findById(id).orElseThrow();
        Book again = bookRepository.findById(id).orElseThrow();   // no SQL: same managed instance
        assert book == again;
        book.rename(newTitle);                                    // no save() needed
    }                                                             // flush + commit -> UPDATE book ...

    @Transactional(readOnly = true)
    public List<String> titlesWithAuthors() {
        // One query thanks to the entity graph declared on the repository method
        return bookRepository.findAllWithAuthor().stream()
                .map(b -> b.getTitle() + " - " + b.getAuthor().getName())
                .toList();
    }

    @Transactional
    public void importBooks(List<Book> books) {
        for (int i = 0; i < books.size(); i++) {
            entityManager.persist(books.get(i));
            if (i % 50 == 49) {          // keep the persistence context small in bulk jobs
                entityManager.flush();
                entityManager.clear();
            }
        }
    }
}
```

```java norun
// BookRepository.java
@EntityGraph(attributePaths = "author")
@Query("select b from Book b")
List<Book> findAllWithAuthor();
```

Seeing the SQL - put this in `application-dev.yml`:

```yaml
spring:
  jpa:
    properties:
      hibernate:
        format_sql: true
        default_batch_fetch_size: 50    # safety net: load lazy proxies 50 at a time with IN (...)
        jdbc:
          batch_size: 50                # group INSERTs in bulk imports
logging:
  level:
    org.hibernate.SQL: debug
    org.hibernate.orm.jdbc.bind: trace  # shows parameter values (Hibernate 6)
```

## Step-by-step walkthrough

1. `renameBook` runs in a transaction, so the first `findById` creates a managed `Book` and a snapshot.
2. The second `findById` returns the identical object from the persistence context - check the SQL log, there is
   only one `SELECT`.
3. `book.rename(newTitle)` changes a field. No repository call follows, yet when the method returns Spring commits,
   Hibernate flushes, sees the difference from the snapshot and sends `UPDATE book set ... where id=?`.
4. After the method the entity is **detached**. Changing it in the controller would do nothing - a classic "my update
   was ignored" bug.
5. `titlesWithAuthors` uses an entity graph so books and authors come back in one joined query - no N+1.
6. `default_batch_fetch_size` is a global net for associations you forgot: instead of N single-row selects,
   Hibernate loads proxies in groups with `where id in (?, ?, ...)`.
7. In `importBooks`, every persisted entity stays in memory until the transaction ends. Flushing and clearing
   every 50 rows keeps memory flat; `jdbc.batch_size` lets the driver send the INSERTs in batches. (Batching does
   not work with `IDENTITY` ids, because Hibernate must insert each row to learn its id - one reason large
   systems use sequences.)

## Common mistakes

* **Expecting `save()` to be necessary for updates** - and, worse, being surprised that an accidental setter call in
  a transactional method was written to the database. Managed means tracked.
* **Expecting changes to detached entities to be saved.** Load inside the transaction, change, let it commit.
* **Not reading the SQL log.** Turn on `org.hibernate.SQL` in development and count the queries per request.
* **"Fixing" N+1 with `FetchType.EAGER`.** Eager to-many associations still load with separate queries in many
  cases, and now every use case pays for them.
* **`join fetch` on two collections at once.** It produces a cartesian product and Hibernate throws
  `MultipleBagFetchException`. Fetch one collection per query, or use batch fetching for the second.
* **Huge transactions in batch jobs.** Thousands of managed entities slow dirty checking down; flush and clear.

## Mini assignment

In your Library project, enable SQL logging and write a test or `CommandLineRunner` that: (1) loads the same book
twice in one transaction and confirms one `SELECT`; (2) renames a book without `save()` and checks the change after
the transaction; (3) lists all loans with their book titles first naively, then with `join fetch`. Paste the SQL
counts for (3) into your notes - for 20 loans, how many statements did each version run?

## Summary

* The persistence context is a per-transaction identity map and first-level cache; managed entities are tracked.
* Dirty checking writes changes of managed entities at flush time - `save()` is only needed for new entities.
* Entities become detached when the transaction ends; changes after that are ignored.
* N+1 is one query plus one per lazy association; fix it with `join fetch`, `@EntityGraph` or batch fetching.
* Next: protecting the Library API with Spring Security.
