---
title: "Relationship: Book, Author এবং Loan"
objectives:
  - entity গুলোর মধ্যে @ManyToOne ও @OneToMany(mappedBy) association ম্যাপ করা।
  - ভেবেচিন্তে fetch type বাছাই করা এবং lazy loading proxy ব্যাখ্যা করা।
  - transaction, fetch join ও DTO দিয়ে LazyInitializationException ব্যাখ্যা করা ও ঠিক করা।
  - একটি API তে spring.jpa.open-in-view কেন false হওয়া উচিত তা ব্যাখ্যা করা।
quiz:
  - question: দ্বিমুখী Author 1..* Book relationship এ foreign key কলাম author_id এর মালিক কোন পক্ষ?
    options:
      - "Author, @OneToMany(mappedBy = \"author\") এর মাধ্যমে"
      - "Book, @ManyToOne @JoinColumn(name = \"author_id\") এর মাধ্যমে"
      - "দুই পক্ষ সমানভাবে"
      - "কোনোটিই নয় - JPA একটি join table বানায়"
    explanation: many পক্ষ foreign key ধরে রাখে। mappedBy অন্য পক্ষটিকে inverse (শুধু পড়ার আয়না) হিসেবে চিহ্নিত করে।
  - question: JPA তে @ManyToOne এর ডিফল্ট fetch type কী?
    options: ["LAZY", "EAGER", "BATCH", "কোনো ডিফল্ট নেই"]
    explanation: to-one association ডিফল্টভাবে EAGER, তাই আপনার স্পষ্ট করে fetch = FetchType.LAZY লেখা উচিত।
  - question: একটি REST endpoint এ কোন পরিবর্তনটি LazyInitializationException ঠিকভাবে সমাধান করে না?
    options:
      - "@Transactional(readOnly = true) service method এর ভেতরে entity কে DTO তে রূপান্তর করা"
      - "JOIN FETCH query বা @EntityGraph দিয়ে association লোড করা"
      - "spring.jpa.open-in-view আবার চালু করা, যাতে JSON লেখার সময় session খোলা থাকে"
      - "ঠিক যে কলামগুলো লাগবে সেগুলো select করা DTO projection query ব্যবহার করা"
    explanation: open-in-view পুরো রিকোয়েস্ট জুড়ে একটি ডেটাবেস connection ধরে রেখে সমস্যাটি আড়াল করে, আর view layer এ N+1 query ডেকে আনে।
  - question: "সাধারণ জাভা: একটি lazy reference তার load গোনে। এটি কী প্রিন্ট করে?"
    explanation: Hibernate proxy এর মতো, মানটি প্রথম access এ লোড হয় এবং তারপর পুনঃব্যবহার হয়।
  - question: "একটি সাধারণ জাভা মডেল: শুধু owning পক্ষই ডেটাবেসে লেখা হয়। এটি কী প্রিন্ট করে?"
    explanation: বইটি লেখকের লিস্টে আছে, কিন্তু তার author field (owning পক্ষ, foreign key) কখনো সেট করা হয়নি।
  - question: "একটি repository method বইয়ের author কে join fetch করে। transaction শেষ হওয়ার পরেও book.getAuthor().getName() তাহলে কাজ করে কেন?"
    options:
      - "author একই query তে লোড হয়ে গেছে, তাই field এ আসল ডেটা আছে এবং পরে কিছু লোড করতে হয় না"
      - "join fetch এর পরে session খোলা থাকে"
      - "join fetch পুরো অ্যাপ্লিকেশনের জন্য association টিকে EAGER বানিয়ে দেয়"
      - "getName() এর কখনো ডেটাবেস লাগে না"
    explanation: LazyInitializationException হয় শুধু তখনই যখন কিছু লোড করা বাকি থাকে। join fetch সেটি session খোলা থাকতেই লোড করে।
exercise:
  prompt: >
    Hibernate এর lazy loading এর এই মডেলে একটি Session আছে যা শুধু inTransaction(...) এর ভেতরে খোলা থাকে, আর একটি
    LazyRef proxy যা session খোলা থাকলেই লোড করতে পারে। starter কোডটি transaction শেষ হওয়ার পরে book.author পড়ে, ফলে
    মডেলের "no session" error হয়। DTO mapping টি transaction এর ভেতরে সরান যাতে প্রত্যাশিত আউটপুট প্রিন্ট হয়।
  hint: "transaction এর ভেতর থেকেই String টি রিটার্ন করুন: inTransaction(session, () -> { Book b = loadBook(session); return b.title + \" by \" + b.author.get().name(); })"
---

## কেন এটা গুরুত্বপূর্ণ

library মানে সম্পর্কহীন কিছু row এর স্তূপ নয়। একটি বই একজন লেখক লেখেন, আর একটি loan একটি বইকে একজন সদস্যের সাথে জোড়ে।
JPA এই সংযোগগুলো জাভা reference হিসেবে ঘুরে দেখতে দেয় - `book.getAuthor().getName()` - হাতে join লেখার বদলে। এই সুবিধার
একটি বিখ্যাত মূল্য আছে: lazy loading। `LazyInitializationException` আর নীরব বাড়তি query-র পেছনে যত Spring developer পুরো
একটা দিন খুইয়েছেন, প্রায় অন্য কিছুতে ততটা খোয়ান না। এই লেসন দুটোই এড়ানোর মানসিক মডেল দেয়।

## সহজ ব্যাখ্যা

Library-র তিনটি entity এবং তাদের সম্পর্ক:

* অনেক **book** এর **author** একজন -> `Book` এ: `@ManyToOne Author author`।
* একজন author এর অনেক বই -> `Author` এ: `@OneToMany(mappedBy = "author") List<Book> books` (ঐচ্ছিক আয়না)।
* অনেক **loan** একটি বইকে নির্দেশ করে -> `Loan` এ: `@ManyToOne Book book`।

ডেটাবেসে শুধু **many** পক্ষেরই কলাম থাকে: `book.author_id`, `loan.book_id`। সেই পক্ষ relationship এর **owner**।
`mappedBy` পক্ষটি একই foreign key এর শুধু পড়ার একটি view।

**Fetching** ঠিক করে সম্পর্কিত object টি কখন লোড হবে:

* `EAGER` - সবসময় owner এর সাথে লোড হয়। `@ManyToOne` ও `@OneToOne` এর ডিফল্ট।
* `LAZY` - Hibernate field এ একটি **proxy** রাখে: একটি প্রতিনিধি object যে শুধু id জানে। আপনি প্রথমবার তার কোনো method
  কল করলে আসল `SELECT` চলে। `@OneToMany` ও `@ManyToMany` এর ডিফল্ট।

অভিজ্ঞ দলগুলোর নিয়ম: **প্রতিটি** association `LAZY` করুন এবং প্রতিটি use case এর যা লাগে তা স্পষ্ট করে লোড করুন। lazy
proxy শুধু তখনই লোড করতে পারে যখন **persistence context** (Hibernate session) খোলা থাকে - Spring অ্যাপে, যতক্ষণ
`@Transactional` method চলছে। পরে হাত দিলে পাবেন `LazyInitializationException: could not initialize proxy - no session`।

## বাস্তব জীবনের উপমা

lazy proxy হলো **ক্লোকরুমের টোকেন**। টোকেনে (proxy) আপনার কোটের নম্বর (id) আছে, কিন্তু কোট নেই। ক্লোকরুম খোলা থাকা পর্যন্ত
(transaction) টোকেন দিয়ে কোট নিতে পারেন। রাতে ক্লোকরুম বন্ধ হয়ে গেলে টোকেনটি নিছক এক টুকরো কাগজ - তখন কোট চাওয়াটাই
exception। হয় বন্ধ হওয়ার আগে কোট তুলে নিন (transaction এর ভেতরেই DTO তে রূপান্তর করুন), নয়তো বলে রাখুন বেরোনোর সময়
ব্যাগের সাথে কোটটিও হাতে দিতে (fetch join)।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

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

একটি query তে, একটি read-only transaction এর ভেতরে, use case এর যা লাগে ততটুকু লোড করা:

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

এবং `application.yml` এ: `spring.jpa.open-in-view: false`।

## ধাপে ধাপে বিশ্লেষণ

1. `Book.author` হলো owning পক্ষ: `@JoinColumn(name = "author_id")` foreign key কলামের নাম দেয়।
2. `Author.books` ব্যবহার করে `mappedBy = "author"` - অর্থাৎ "কলামটি `Book` এর `author` field নিয়ন্ত্রণ করে"। `book.author`
   সেট না করে শুধু `author.getBooks()` এ বই যোগ করলে **কিছুই** save হয় না।
3. `fetch = FetchType.LAZY` `@ManyToOne` এর eager ডিফল্টকে বদলে দেয়, তাই loan এর একটি page লোড করলে প্রতিটি বই আর লেখক
   টেনে আনে না।
4. `optional = false` এবং `nullable = false` একসাথে Hibernate কে জানায় সম্পর্কটি সবসময় থাকে, ফলে সে ভালো SQL (inner join)
   বানাতে পারে।
5. `@EntityGraph(attributePaths = "author")` `findWithAuthorById` কে join সহ একটি SQL statement বানায়; author হয় আসল
   object, proxy নয়।
6. service টি `@Transactional(readOnly = true)` এর **ভেতরেই** DTO তে রূপান্তর করে। কোনো lazy জিনিস controller বা Jackson
   পর্যন্ত বেরোয় না।
7. `open-in-view: false` JSON render করার সময় Spring কে session খোলা রাখা থেকে বিরত রাখে। এটি চালু রাখলে Boot একটি
   warning লেখে, কারণ এটি ঠিক সেই ভুলগুলোই লুকায় যা নিয়ে এই লেসন।

## আরেকটি উদাহরণ

relationship এর সবচেয়ে বিভ্রান্তিকর বাগটি নীরব: কোড চলে, কোনো exception আসে না, অথচ ডেটাবেসে `author_id` থাকে `NULL`।
এই মডেল দেখায় কেন। এতে `Author`-`Book` association এর দুই পক্ষই আছে, আর এর `insert` method টি Hibernate এর মতোই কাজ
করে - সে শুধু **owning** পক্ষটি দেখে।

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

এখানে নতুন যা আছে:

* শুধু `author.books` (`mappedBy` পক্ষ) এ বই যোগ করলে memory-র একটি লিস্ট বদলায়, ডেটাবেসের কিছুই না: প্রথম লাইনটি
  `INSERT book(title, author_id) = (Clean Code, null)`।
* সহায়ক method `addBook` দুই পক্ষই সেট করে, তাই memory-র object আর row একমত থাকে:
  `INSERT book(title, author_id) = (Clean Architecture, R.Martin)`।
* শুধু `book.author` সেট করলে সঠিক row save হয়, `(The Clean Coder, R.Martin)`, কিন্তু আবার লোড না করা পর্যন্ত memory-র
  লেখকের লিস্ট বইটির কথা জানে না।
* তাই তিনটি বই তৈরি হলেও শেষ লাইনটি `books in memory: 2`: তৃতীয়টি কখনো লিস্টে ঢোকেনি।

## সাধারণ ভুলগুলো

* **`@ManyToOne` eager রেখে দেওয়া।** loan এর প্রতিটি query বই ও লেখকও লোড করে, প্রায়ই একটা একটা করে।
* **দ্বিমুখী সংযোগওয়ালা entity Jackson কে দেওয়া।** `Author -> books -> author -> books ...` ঘুরতে ঘুরতে
  `StackOverflowError` হয়, অথবা session এর বাইরে lazy loading ঘটে। DTO দুটোই সমাধান করে।
* **শুধু inverse পক্ষ update করা।** শুধু `author.getBooks().add(book)` দিলে `author_id` সেট হয় না। owning পক্ষ
  (`book.author`) সেট করুন, আর collection রাখলে একটি সহায়ক method দিয়ে দুই পক্ষ মিলিয়ে রাখুন।
* **সব জায়গায় `EAGER` দিয়ে lazy error ঠিক করা।** এতে একটি exception এর বদলে আসে ধীর page আর বিশাল object graph।
* **`@ManyToOne` এ `CascadeType.ALL`।** একটি loan delete করলে বইটিও delete করার চেষ্টা হবে। cascade দিলে দিন এমন
  parent-থেকে-child সম্পর্কে যাদের জীবনচক্র একসাথে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি উপরের উদাহরণটিকে আরেকটু বাড়ায়।

1. **লিস্টটি ঠিক করুন।** শেষে `martin.addBook(quiet)` কল করে `martin.books.size()` প্রিন্ট করুন। *প্রত্যাশিত:* `3`।
2. **দুই পক্ষ থেকে বিচ্ছিন্ন করুন।** `removeBook(Book b)` লিখুন যা লিস্ট থেকে বইটি সরায় এবং `b.author = null` সেট করে।
   `right` এর জন্য কল করে `insert(right)` প্রিন্ট করুন। *প্রত্যাশিত:*
   `INSERT book(title, author_id) = (Clean Architecture, null)`।
3. **দ্বিতীয় association।** `Book book` ও `String email` field সহ একটি `Loan` ক্লাস এবং তার জন্য একটি `insert` method যোগ
   করুন। `karim@lib.org` এর জন্য `right` এর একটি loan বানান। *প্রত্যাশিত:*
   `INSERT loan(book, borrower) = (Clean Architecture, karim@lib.org)`।

কোনো foreign key অপ্রত্যাশিতভাবে `NULL` হলে প্রথম প্রশ্ন সবসময়: owning পক্ষটি কি কেউ সেট করেছিল?

## ছোট অ্যাসাইনমেন্ট

`List<Loan> findByBorrowerEmailAndReturnedAtIsNull(String email)` সহ `LoanRepository` এবং `List<LoanSummary>
activeLoans(String email)` নামে একটি service method যোগ করুন, যা `record LoanSummary(Long loanId, String bookTitle, String
authorName, LocalDate dueDate)` রিটার্ন করে। প্রথমে সরল ভাবে লিখে একটি test বা `CommandLineRunner` থেকে transaction এর
**বাইরে** কল করে exception টি দেখুন। তারপর দুভাবে ঠিক করুন: একবার `@Transactional(readOnly = true)` দিয়ে, আরেকবার এমন
`join fetch` query দিয়ে যা loan, book ও author একসাথে লোড করে। SQL log দুটো তুলনা করুন।

## সারসংক্ষেপ

* `@ManyToOne` + `@JoinColumn` হলো foreign key সহ owning পক্ষ; `@OneToMany(mappedBy=...)` তার আয়না।
* association গুলো স্পষ্ট করে `LAZY` করুন এবং প্রতিটি use case এর যা লাগে তা `@EntityGraph` বা `join fetch` দিয়ে লোড করুন।
* lazy proxy শুধু transaction (persistence context) খোলা থাকতেই লোড করতে পারে।
* `@Transactional(readOnly = true)` service method এর ভেতরে DTO তে রূপান্তর করুন এবং `open-in-view` বন্ধ রাখুন।
* এরপর: repository-র আড়ালে Hibernate কী করে - persistence context, dirty checking এবং N+1 সমস্যা।
