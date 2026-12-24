---
id: spring-data-jpa-relationships
title: "Relationships: Book, Author and Loan"
module: spring-data-jpa
order: 2
difficulty: intermediate
minutes: 45
language: java
prerequisites: [spring-data-jpa]
objectives:
  - Map @ManyToOne and @OneToMany(mappedBy) associations between entities.
  - Choose fetch types deliberately and explain lazy loading proxies.
  - Explain and fix LazyInitializationException with transactions, fetch joins and DTOs.
  - Explain why spring.jpa.open-in-view should be false in an API.
challenges: [spring-data-jpa-ch-lazy-init, spring-data-jpa-ch-derived-query]
quiz:
  - type: choice
    question: In a bidirectional Author 1..* Book relationship, which side owns the foreign key column author_id?
    options:
      - "Author, through @OneToMany(mappedBy = \"author\")"
      - "Book, through @ManyToOne @JoinColumn(name = \"author_id\")"
      - "Both sides equally"
      - "Neither - JPA creates a join table"
    answer: 1
    explanation: The many side holds the foreign key. mappedBy marks the other side as the inverse (read-only mirror).
  - type: choice
    question: What is the default fetch type of @ManyToOne in JPA?
    options: ["LAZY", "EAGER", "BATCH", "There is no default"]
    answer: 1
    explanation: To-one associations are EAGER by default, which is why you should write fetch = FetchType.LAZY explicitly.
  - type: choice
    question: Which change does NOT properly fix a LazyInitializationException in a REST endpoint?
    options:
      - "Map the entity to a DTO inside a @Transactional(readOnly = true) service method"
      - "Load the association with a JOIN FETCH query or @EntityGraph"
      - "Turn spring.jpa.open-in-view back on so the session stays open while JSON is written"
      - "Use a DTO projection query that selects exactly the needed columns"
    answer: 2
    explanation: Open-in-view hides the problem by holding a database connection for the whole request, and invites N+1 queries in the view layer.
  - type: output
    question: "Plain Java: a lazy reference counts its loads. What does this print?"
    code: |
      int[] loads = {0};
      Supplier<String> author = () -> { loads[0]++; return "Robert C. Martin"; };
      String cached = null;
      for (int i = 0; i < 3; i++) {
          if (cached == null) cached = author.get();
      }
      System.out.println(cached + " " + loads[0]);
    answer: "Robert C. Martin 1"
    explanation: Like a Hibernate proxy, the value is loaded on first access and then reused.
  - type: output
    question: "A plain-Java model: only the owning side is written to the database. What does it print?"
    code: |
      class Book { String author; }
      List<Book> authorBooks = new ArrayList<>();
      Book book = new Book();
      authorBooks.add(book);
      System.out.println(authorBooks.size() + " " + book.author);
    answer: "1 null"
    explanation: The book is in the author's list, but its author field (the owning side, the foreign key) was never set.
  - type: choice
    question: "A repository method uses join fetch on a book's author. Why does book.getAuthor().getName() then work even after the transaction has ended?"
    options:
      - "The author was loaded by the same query, so the field holds real data and nothing has to be loaded later"
      - "The session stays open after a join fetch"
      - "join fetch turns the association into EAGER for the whole application"
      - "getName() never needs the database"
    answer: 0
    explanation: LazyInitializationException happens only when something still has to be loaded. A join fetch loads it while the session is open.
exercise:
  prompt: >
    This model of Hibernate lazy loading has a Session that is only open inside inTransaction(...), and a LazyRef
    proxy that can only load while the session is open. The starter reads book.author after the transaction ended,
    which throws the model's "no session" error. Move the DTO mapping inside the transaction so it prints the
    expected output.
  language: java
  starter: |
    import java.util.function.Supplier;

    public class Main {
        static class Session { boolean open; int queries; }

        static class LazyRef<T> {
            private final Session session;
            private final Supplier<T> loader;
            private T value;
            LazyRef(Session session, Supplier<T> loader) { this.session = session; this.loader = loader; }
            T get() {
                if (value == null) {
                    if (!session.open) throw new IllegalStateException("could not initialize proxy - no session");
                    session.queries++;
                    value = loader.get();
                }
                return value;
            }
        }

        record Author(long id, String name) {}

        static class Book {
            final long id; final String title; final LazyRef<Author> author;
            Book(long id, String title, LazyRef<Author> author) { this.id = id; this.title = title; this.author = author; }
        }

        static <T> T inTransaction(Session s, Supplier<T> work) {
            s.open = true;
            try { return work.get(); } finally { s.open = false; }
        }

        static Book loadBook(Session s) {
            s.queries++;
            return new Book(1, "Clean Code", new LazyRef<>(s, () -> new Author(7, "Robert C. Martin")));
        }

        public static void main(String[] args) {
            Session session = new Session();
            Book book = inTransaction(session, () -> loadBook(session));
            try {
                String dto = book.title + " by " + book.author.get().name();
                System.out.println(dto);
            } catch (IllegalStateException e) {
                System.out.println("LazyInitializationException: " + e.getMessage());
            }
            System.out.println("queries=" + session.queries);
        }
    }
  expectedOutput: |
    Clean Code by Robert C. Martin
    queries=2
  hint: "Return the String from inside the transaction: inTransaction(session, () -> { Book b = loadBook(session); return b.title + \" by \" + b.author.get().name(); })"
  solution: |
    import java.util.function.Supplier;

    public class Main {
        static class Session { boolean open; int queries; }

        static class LazyRef<T> {
            private final Session session;
            private final Supplier<T> loader;
            private T value;
            LazyRef(Session session, Supplier<T> loader) { this.session = session; this.loader = loader; }
            T get() {
                if (value == null) {
                    if (!session.open) throw new IllegalStateException("could not initialize proxy - no session");
                    session.queries++;
                    value = loader.get();
                }
                return value;
            }
        }

        record Author(long id, String name) {}

        static class Book {
            final long id; final String title; final LazyRef<Author> author;
            Book(long id, String title, LazyRef<Author> author) { this.id = id; this.title = title; this.author = author; }
        }

        static <T> T inTransaction(Session s, Supplier<T> work) {
            s.open = true;
            try { return work.get(); } finally { s.open = false; }
        }

        static Book loadBook(Session s) {
            s.queries++;
            return new Book(1, "Clean Code", new LazyRef<>(s, () -> new Author(7, "Robert C. Martin")));
        }

        public static void main(String[] args) {
            Session session = new Session();
            String dto = inTransaction(session, () -> {
                Book b = loadBook(session);
                return b.title + " by " + b.author.get().name();   // mapped while the session is open
            });
            System.out.println(dto);
            System.out.println("queries=" + session.queries);
        }
    }
---

## Why it matters

A library is not a pile of unrelated rows. A book is written by an author, and a loan connects a book to a
member. JPA lets you navigate those links as Java references - `book.getAuthor().getName()` - instead of writing
joins by hand. That convenience has a famous price: lazy loading. More Spring developers lose a day to
`LazyInitializationException` and silent extra queries than to almost anything else. This lesson gives you the
mental model to avoid both.

## The simple explanation

The three Library entities and how they relate:

* Many **books** belong to one **author** -> on `Book`: `@ManyToOne Author author`.
* One author has many books -> on `Author`: `@OneToMany(mappedBy = "author") List<Book> books` (optional mirror).
* Many **loans** refer to one book -> on `Loan`: `@ManyToOne Book book`.

In the database only the **many** side has a column: `book.author_id`, `loan.book_id`. That side is the **owner**
of the relationship. The `mappedBy` side is just a read-only view of the same foreign key.

**Fetching** decides when the related object is loaded:

* `EAGER` - always loaded together with the owner. Default for `@ManyToOne` and `@OneToOne`.
* `LAZY` - Hibernate puts a **proxy** in the field: a stand-in object that knows only the id. The real `SELECT`
  runs the first time you call a method on it. Default for `@OneToMany` and `@ManyToMany`.

The rule of thumb used by experienced teams: make **every** association `LAZY` and load what each use case needs
explicitly. A lazy proxy can only load while the **persistence context** (Hibernate session) is open - in a Spring
app, while the `@Transactional` method is running. Touch it afterwards and you get
`LazyInitializationException: could not initialize proxy - no session`.

## Real-world analogy

A lazy proxy is like a **coat-check ticket**. The ticket (proxy) has the number of your coat (the id) but not the
coat. As long as the cloakroom is open (the transaction), you can exchange it for the coat. Once the cloakroom
closes for the night, the ticket is just paper - asking for your coat now is the exception. Either collect the coat
before closing (map to a DTO inside the transaction) or ask for the coat to be handed over together with your bag
when you leave (a fetch join).

## Visual explanation

```text
   author                    book                              loan
  +----+---------+          +----+-------------+-----------+  +----+---------+----------------+------------+
  | id | name    |  1    *  | id | title       | author_id |  | id | book_id | borrower_email | due_date   |
  +----+---------+ -------> +----+-------------+-----------+  +----+---------+----------------+------------+
  | 7  | R.Martin|          | 1  | Clean Code  |     7     |  | 3  |    1    | karim@lib.org  | 2026-12-03 |

  bookRepository.findById(1) inside @Transactional:
     SELECT ... FROM book WHERE id=1         -> Book{author = Proxy(Author#7)}
     book.getAuthor().getName()              -> SELECT ... FROM author WHERE id=7   (session open: OK)
  ...after the method returned:
     book.getAuthor().getName()              -> LazyInitializationException (session closed)
```

## Code example

```java norun
// src/main/java/com/example/library/author/Author.java
package com.example.library.author;

import com.example.library.book.Book;
import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Author {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @OneToMany(mappedBy = "author")
    private List<Book> books = new ArrayList<>();

    protected Author() {}

    public Author(String name) { this.name = name; }

    public Long getId() { return id; }
    public String getName() { return name; }
    public List<Book> getBooks() { return books; }
}
```

```java norun
// src/main/java/com/example/library/book/Book.java (association added)
@ManyToOne(fetch = FetchType.LAZY, optional = false)
@JoinColumn(name = "author_id", nullable = false)
private Author author;

public Book(String title, String isbn, int publishedYear, Author author) {
    this.title = title;
    this.isbn = isbn;
    this.publishedYear = publishedYear;
    this.author = author;
}

public Author getAuthor() { return author; }
```

```java norun
// src/main/java/com/example/library/loan/Loan.java
package com.example.library.loan;

import com.example.library.book.Book;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class Loan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Column(name = "borrower_email", nullable = false)
    private String borrowerEmail;

    @Column(name = "loaned_at", nullable = false)
    private LocalDate loanedAt;

    @Column(name = "due_date", nullable = false)
    private LocalDate dueDate;

    @Column(name = "returned_at")
    private LocalDate returnedAt;

    protected Loan() {}

    public Loan(Book book, String borrowerEmail, LocalDate loanedAt, LocalDate dueDate) {
        this.book = book;
        this.borrowerEmail = borrowerEmail;
        this.loanedAt = loanedAt;
        this.dueDate = dueDate;
    }

    public void markReturned(LocalDate day) { this.returnedAt = day; }
    public Long getId() { return id; }
    public Book getBook() { return book; }
    public String getBorrowerEmail() { return borrowerEmail; }
    public LocalDate getDueDate() { return dueDate; }
    public LocalDate getReturnedAt() { return returnedAt; }
}
```

Loading what the use case needs, in one query, inside a read-only transaction:

```java norun
// BookRepository.java
@EntityGraph(attributePaths = "author")
Optional<Book> findWithAuthorById(Long id);

@Query("select b from Book b join fetch b.author where b.author.id = :authorId")
List<Book> findByAuthorIdWithAuthor(@Param("authorId") Long authorId);
```

```java norun
// BookService.java
public record BookDetails(Long id, String title, String isbn, String authorName) {}

@Transactional(readOnly = true)
public Optional<BookDetails> findDetails(Long id) {
    return bookRepository.findWithAuthorById(id)
            .map(b -> new BookDetails(b.getId(), b.getTitle(), b.getIsbn(), b.getAuthor().getName()));
}
```

And in `application.yml`: `spring.jpa.open-in-view: false`.

## Step-by-step walkthrough

1. `Book.author` is the owning side: `@JoinColumn(name = "author_id")` names the foreign key column.
2. `Author.books` uses `mappedBy = "author"` - "the column is managed by the `author` field over on `Book`". Adding
   a book only to `author.getBooks()` without setting `book.author` saves **nothing**.
3. `fetch = FetchType.LAZY` overrides the eager default of `@ManyToOne`, so loading a page of loans does not drag
   every book and author along.
4. `optional = false` together with `nullable = false` tells Hibernate the relationship always exists, which also
   lets it create better SQL (inner joins).
5. `@EntityGraph(attributePaths = "author")` turns `findWithAuthorById` into one SQL statement with a join; the
   author is a real object, not a proxy.
6. The service maps to a DTO **inside** `@Transactional(readOnly = true)`. Nothing lazy escapes to the controller
   or to Jackson.
7. `open-in-view: false` stops Spring from keeping the session open during JSON rendering. Boot logs a warning
   when you leave it enabled, because it hides exactly the mistakes this lesson is about.

## Another worked example

The most confusing relationship bug is silent: the code runs, no exception appears, and `author_id` is `NULL` in the
database. This model shows why. It has both sides of the `Author`-`Book` association, and its `insert` method does
what Hibernate does - it looks only at the **owning** side.

```java
import java.util.ArrayList;
import java.util.List;

public class Main {
    static class Author {
        final String name;
        final List<Book> books = new ArrayList<>();   // inverse side: mappedBy = "author"
        Author(String name) { this.name = name; }

        void addBook(Book b) {                        // helper: keeps BOTH sides in sync
            books.add(b);
            b.author = this;
        }
    }

    static class Book {
        final String title;
        Author author;                                // owning side: the author_id column
        Book(String title) { this.title = title; }
    }

    // what Hibernate writes to the book table: it reads ONLY the owning side
    static String insert(Book b) {
        return "INSERT book(title, author_id) = (" + b.title + ", "
                + (b.author == null ? "null" : b.author.name) + ")";
    }

    public static void main(String[] args) {
        Author martin = new Author("R.Martin");

        Book wrong = new Book("Clean Code");
        martin.books.add(wrong);                      // only the inverse side
        System.out.println(insert(wrong));

        Book right = new Book("Clean Architecture");
        martin.addBook(right);
        System.out.println(insert(right));

        Book quiet = new Book("The Clean Coder");
        quiet.author = martin;                        // only the owning side
        System.out.println(insert(quiet));
        System.out.println("books in memory: " + martin.books.size());
    }
}
```

What is new here:

* Adding a book only to `author.books` (the `mappedBy` side) changes a list in memory and nothing in the database:
  the first line is `INSERT book(title, author_id) = (Clean Code, null)`.
* The helper `addBook` sets both sides, so the objects in memory and the row agree:
  `INSERT book(title, author_id) = (Clean Architecture, R.Martin)`.
* Setting only `book.author` saves the right row, `(The Clean Coder, R.Martin)`, but the author's list in memory does
  not know about the book until it is loaded again.
* That is why the last line is `books in memory: 2` although three books were created: the third never entered the
  list.

## Common mistakes

* **Leaving `@ManyToOne` eager.** Every query for loans also loads books and authors, often one by one.
* **Returning entities with bidirectional links to Jackson.** `Author -> books -> author -> books ...` recurses until
  `StackOverflowError`, or triggers lazy loading outside the session. DTOs solve both.
* **Updating only the inverse side.** `author.getBooks().add(book)` alone does not set `author_id`. Set the owning
  side (`book.author`), and keep both sides in sync with a helper method if you keep the collection.
* **Fixing lazy errors with `EAGER` everywhere.** It trades one exception for slow pages and huge object graphs.
* **`CascadeType.ALL` on `@ManyToOne`.** Deleting a loan would try to delete the book. Cascade belongs on
  parent-to-child relations that share a lifecycle, if anywhere.

## Try it yourself

Three short drills. Each one extends the worked example.

1. **Repair the list.** At the end call `martin.addBook(quiet)` and print `martin.books.size()`. *Expected:* `3`.
2. **Unlink both sides.** Write `removeBook(Book b)` that removes the book from the list and sets `b.author = null`.
   Call it for `right`, then print `insert(right)`. *Expected:*
   `INSERT book(title, author_id) = (Clean Architecture, null)`.
3. **A second association.** Add a class `Loan` with a `Book book` field and a `String email`, plus an `insert`
   method for it. Create a loan of `right` for `karim@lib.org`. *Expected:*
   `INSERT loan(book, borrower) = (Clean Architecture, karim@lib.org)`.

When a foreign key is unexpectedly `NULL`, the first question is always: did anyone set the owning side?

## Mini assignment

Add `LoanRepository` with `List<Loan> findByBorrowerEmailAndReturnedAtIsNull(String email)` and a service method
`List<LoanSummary> activeLoans(String email)` returning `record LoanSummary(Long loanId, String bookTitle, String
authorName, LocalDate dueDate)`. First write it naively and call it **outside** a transaction from a test or a
`CommandLineRunner` to see the exception. Then fix it twice: once with `@Transactional(readOnly = true)`, once
with a `join fetch` query that loads loan, book and author together. Compare the SQL logs.

## Summary

* `@ManyToOne` + `@JoinColumn` is the owning side with the foreign key; `@OneToMany(mappedBy=...)` is its mirror.
* Make associations `LAZY` explicitly and load what each use case needs with `@EntityGraph` or `join fetch`.
* A lazy proxy can only load while the transaction (persistence context) is open.
* Map to DTOs inside `@Transactional(readOnly = true)` service methods and keep `open-in-view` off.
* Next: what Hibernate does behind the repository - persistence context, dirty checking and the N+1 problem.
