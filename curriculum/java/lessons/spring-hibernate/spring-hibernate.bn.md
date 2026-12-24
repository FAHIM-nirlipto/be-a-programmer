---
title: "Hibernate এর ভেতরে: Persistence Context, Dirty Checking এবং N+1"
objectives:
  - persistence context (first-level cache) এবং entity-র transient, managed, detached ও removed অবস্থা বর্ণনা করা।
  - dirty checking এবং Hibernate কখন ডেটাবেসে SQL flush করে তা ব্যাখ্যা করা।
  - SQL log এ N+1 select সমস্যা ধরা এবং fetch join, entity graph বা batch fetching দিয়ে ঠিক করা।
  - Hibernate আসলে কী করে তা দেখতে সঠিক logging চালু করা।
quiz:
  - question: "@Transactional method এর ভেতরে আপনি একটি Book লোড করে book.rename(\"New title\") কল করলেন এবং কখনো save() ডাকলেন না। commit এর সময় কী হয়?"
    options:
      - "কিছুই না - save() ছাড়া পরিবর্তন হারিয়ে যায়"
      - "Hibernate পরিবর্তনটি ধরে ফেলে (dirty checking) এবং flush করার সময় UPDATE চালায়"
      - "exception হয়, কারণ entity টি repository-র বাইরে বদলানো হয়েছে"
      - "Hibernate দ্বিতীয় একটি row insert করে"
    explanation: managed entity কে flush এর সময় তার snapshot এর সাথে তুলনা করা হয়; বদলানো entity স্বয়ংক্রিয়ভাবে UPDATE পায়।
  - question: একটি transaction এর ভেতরে আপনি bookRepository.findById(1L) দুবার কল করলেন। কয়টি SELECT চলে?
    options: ["0", "1", "2", "শুধু second-level cache এর উপর নির্ভর করে"]
    explanation: দ্বিতীয় call টি persistence context (first-level cache) থেকে পরিবেশিত হয়, যা প্রতি transaction এ প্রতি row এর জন্য একটি object নিশ্চিত করে।
  - question: বইয়ের নাম সহ 50টি loan দেখাতে 1 + 50টি query চলে। একে কী বলে এবং কী দিয়ে ঠিক হয়?
    options:
      - "deadlock; retry দিয়ে ঠিক হয়"
      - "N+1 select সমস্যা; একই query তে association fetch করে (join fetch / @EntityGraph) অথবা batch fetching দিয়ে ঠিক হয়"
      - "cartesian product; DISTINCT দিয়ে ঠিক হয়"
      - "optimistic locking; @Version দিয়ে ঠিক হয়"
    explanation: প্রতিটি lazy proxy আলাদাভাবে লোড হয়। use case এর কোন association লাগবে তা Hibernate কে আগেই জানিয়ে দিন।
  - question: "dirty checking এর একটি সাধারণ জাভা মডেল। এটি কী প্রিন্ট করে?"
    explanation: Hibernate প্রতিটি managed entity কে লোডের সময় নেওয়া কপির সাথে তুলনা করে; শুধু বদলানো entity লেখা হয়।
  - question: "first-level cache এর একটি সাধারণ জাভা মডেল। এটি কী প্রিন্ট করে?"
    explanation: প্রতিটি id-র শুধু প্রথম অনুরোধ ডেটাবেস পর্যন্ত যায়; পুনরাবৃত্তিগুলোর উত্তর persistence context থেকে আসে।
  - question: "একটি controller একটি @Transactional service থেকে entity পায়, তাতে setter কল করে রিটার্ন করে। পরিবর্তনটি ডেটাবেসে নেই কেন?"
    options:
      - "setter কখনো ডেটাবেসে প্রভাব ফেলে না"
      - "dirty checking শুধু insert এ কাজ করে"
      - "transaction শেষ হয়ে গেছে, তাই entity টি detached এবং আর dirty-check হয় না"
      - "controller ডিফল্টভাবে read-only"
    explanation: dirty checking প্রযোজ্য persistence context এর ভেতরের managed entity-র জন্য। পরিবর্তনটি transactional method এর ভেতরে করুন।
exercise:
  prompt: >
    persistence context এর এই মডেলটি প্রতিটি লোড করা বইয়ের snapshot রাখে। flush এর সময় Hibernate শুধু সেই entity-র জন্য
    UPDATE লেখে যার অবস্থা snapshot থেকে আলাদা (ডিফল্টভাবে UPDATE সব কলাম সেট করে)। starter কোডটি প্রতিটি managed entity
    update করে। flush() ঠিক করুন যাতে শুধু dirty বইগুলো লেখা হয়।
  hint: "List.of(b.title, b.year) বানিয়ে equals() দিয়ে snapshots.get(b.id) এর সাথে তুলনা করুন; সমান হলে বইটি বাদ দিন (continue)।"
---

## কেন এটা গুরুত্বপূর্ণ

Spring Data persistence কে এমন দেখায় যেন একটি collection এর method কল করছেন। আড়ালে Hibernate অনেক সিদ্ধান্ত নেয়: কখন
SQL চালাবে, কোন object cache করবে, কী ফেরত লিখবে। একে জাদু ভাবলে আপনি চমকে যাবেন - `save()` ছাড়াই update হচ্ছে, কোথাও
update হচ্ছে না, আর একটি page শত শত query চালাচ্ছে। backend ইন্টারভিউয়ে এই বিষয়গুলো খুব প্রিয়, কারণ যিনি JPA ব্যবহার
করেছেন আর যিনি বোঝেন, তাদের আলাদা করা যায়।

## সহজ ব্যাখ্যা

**persistence context** হলো প্রতি transaction এর একটি কাজের জায়গা, যা Hibernate memory তে রাখে। একে "entity type + id"
থেকে জাভা object এর একটি map ভাবুন। আপনার `@Transactional` method চলাকালীন:

* একই row দুবার লোড করলে **একই object** ফেরত আসে - দ্বিতীয়বার কোনো SQL ছাড়া। এটাই **first-level cache**।
* লোড করা প্রতিটি entity **managed**। Hibernate তার মূল মানগুলোর একটি snapshot রাখে।

**Entity-র অবস্থা:**

| অবস্থা | অর্থ |
|---|---|
| transient | `new Book(...)` - Hibernate একে চেনে না |
| managed | বর্তমান persistence context এ লোড বা save হয়েছে; পরিবর্তন নজরে রাখা হয় |
| detached | managed ছিল, কিন্তু context বন্ধ হয়ে গেছে (transaction এর পরে) |
| removed | flush এ delete করার জন্য নির্ধারিত |

**Dirty checking:** **flush** এর সময় Hibernate প্রতিটি managed entity কে তার snapshot এর সাথে তুলনা করে এবং যা যা বদলেছে
তার জন্য `UPDATE` চালায়। তাই transaction এর ভেতরে `book.rename("...")` ই যথেষ্ট - `save()` লাগে না।

**Flush** হয় commit এর আগে, জমে থাকা পরিবর্তনে প্রভাবিত হতে পারে এমন query-র আগে, বা আপনি `flush()` কল করলে। ততক্ষণ SQL
সারিতে অপেক্ষা করে, তাই constraint violation অনেক সময় সন্দেহের লাইনে নয়, method এর শেষে গিয়ে দেখা দেয়।

**N+1 সমস্যা:** একটি query N টি row লোড করে, তারপর প্রতিটি row এর lazy association আলাদা করে লোড হয় - আরও N টি query।
এটি JPA-র সবচেয়ে সাধারণ performance বাগ।

## বাস্তব জীবনের উপমা

persistence context হলো **রসিদ সহ একটি বাজারের ট্রলি**। কেনাকাটার সময় (transaction) আপনি জিনিস তোলেন, নামান, পরিমাণ
বদলান - তখনও কোনো বিল হয় না। কাউন্টারে (flush/commit) ক্যাশিয়ার ট্রলির সাথে শুরুর হিসাব মিলিয়ে পার্থক্যটা একবারে চার্জ
করেন। N+1 সমস্যা হলো এমন দোকান সহকারী যিনি পুরো তালিকা একবারে না এনে প্রতিটি জিনিসের জন্য আলাদা করে গুদামে যান।

## ছবিতে ব্যাখ্যা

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
 fix:  SELECT l FROM Loan l JOIN FETCH l.book       (1)
```

## কোড উদাহরণ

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

SQL দেখতে - এটি `application-dev.yml` এ রাখুন:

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

## ধাপে ধাপে বিশ্লেষণ

1. `renameBook` একটি transaction এ চলে, তাই প্রথম `findById` একটি managed `Book` ও তার snapshot তৈরি করে।
2. দ্বিতীয় `findById` persistence context থেকে হুবহু একই object ফেরত দেয় - SQL log দেখুন, `SELECT` মাত্র একটি।
3. `book.rename(newTitle)` একটি field বদলায়। এরপর কোনো repository call নেই, তবু method শেষ হলে Spring commit করে,
   Hibernate flush করে, snapshot থেকে পার্থক্য দেখে এবং `UPDATE book set ... where id=?` পাঠায়।
4. method এর পরে entity টি **detached**। controller এ এটি বদলালে কিছুই হবে না - "আমার update উপেক্ষিত হলো" ধরনের
   চিরচেনা বাগ।
5. `titlesWithAuthors` একটি entity graph ব্যবহার করে, তাই বই ও লেখক একটি joined query তে আসে - কোনো N+1 নেই।
6. `default_batch_fetch_size` হলো ভুলে যাওয়া association এর জন্য সার্বিক জাল: N টি একক-row select এর বদলে Hibernate
   `where id in (?, ?, ...)` দিয়ে proxy গুলো দলে দলে লোড করে।
7. `importBooks` এ persist করা প্রতিটি entity transaction শেষ না হওয়া পর্যন্ত memory তে থাকে। প্রতি 50 row পরপর flush ও
   clear করলে memory স্থির থাকে; `jdbc.batch_size` driver কে INSERT গুলো batch করে পাঠাতে দেয়। (`IDENTITY` id তে batching
   কাজ করে না, কারণ id জানতে Hibernate কে প্রতিটি row আলাদা insert করতে হয় - বড় সিস্টেম sequence ব্যবহার করার একটি কারণ।)

## আরেকটি উদাহরণ

N+1 কতটা খারাপ তা আপনার ডেটার উপর নির্ভর করে, তাই developer এর মেশিনে এটি প্রায়ই চোখ এড়িয়ে যায়। এই মডেলটি বইয়ের নাম
সহ 100টি loan দেখাতে লাগা `SELECT` এর সংখ্যা দুই পরিস্থিতিতে গোনে: প্রতিটি loan এর বই আলাদা, অথবা loan গুলো মাত্র 8টি
বই ভাগ করে নেয়।

```java
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    // 'bookIds' is the foreign key of each loan; the result is how many SELECTs run
    static int naive(List<Long> bookIds) {
        Set<Long> inContext = new HashSet<>();   // the first-level cache
        int selects = 1;                         // SELECT * FROM loan
        for (Long id : bookIds) {
            if (inContext.add(id)) selects++;    // a new proxy is initialised
        }
        return selects;
    }

    static int batched(List<Long> bookIds, int batchSize) {
        int distinct = new HashSet<>(bookIds).size();
        return 1 + (distinct + batchSize - 1) / batchSize;   // IN (...) with up to batchSize ids
    }

    static int joinFetch() {
        return 1;                                // loans and books in one statement
    }

    static List<Long> loans(int count, int differentBooks) {
        List<Long> ids = new ArrayList<>();
        for (int i = 0; i < count; i++) ids.add((long) (i % differentBooks));
        return ids;
    }

    public static void main(String[] args) {
        for (int[] shape : new int[][] {{100, 100}, {100, 8}}) {
            List<Long> ids = loans(shape[0], shape[1]);
            System.out.println(shape[0] + " loans, " + shape[1] + " different books: naive=" + naive(ids)
                    + " batch(50)=" + batched(ids, 50) + " joinFetch=" + joinFetch());
        }
    }
}
```

এখানে নতুন যা আছে:

* Hibernate একটি proxy **প্রতি persistence context এ একবারই** লোড করে। 8টি আলাদা বই হলে সরল version 101টি নয়, 9টি query
  চালায় - ছোট test ডেটা সমস্যাটি লুকিয়ে রাখে।
* batch fetching বাড়তি query সরায় না, id গুলো দলবদ্ধ করে: `1 + ceil(distinct / batchSize)` টি statement।
* ডেটা যেমনই হোক, join fetch এর একটি statement ই লাগে।
* আউটপুট হলো `100 loans, 100 different books: naive=101 batch(50)=3 joinFetch=1` এবং
  `100 loans, 8 different books: naive=9 batch(50)=2 joinFetch=1`।

## সাধারণ ভুলগুলো

* **update এর জন্য `save()` লাগবে ভাবা** - আরও খারাপ, transactional method এ ভুলবশত ডাকা একটি setter ডেটাবেসে লেখা হয়ে
  গেলে অবাক হওয়া। managed মানেই নজরবন্দি।
* **detached entity-র পরিবর্তন save হবে আশা করা।** transaction এর ভেতরে লোড করুন, বদলান, তারপর commit হতে দিন।
* **SQL log না পড়া।** development এ `org.hibernate.SQL` চালু করুন এবং প্রতি রিকোয়েস্টে query গুনুন।
* **`FetchType.EAGER` দিয়ে N+1 "ঠিক" করা।** অনেক ক্ষেত্রে eager to-many association তবুও আলাদা query তে লোড হয়, আর এখন
  প্রতিটি use case এর মাশুল দেয়।
* **একসাথে দুটি collection এ `join fetch`।** দুটি `List` হলে Hibernate `MultipleBagFetchException` দেয়; `Set` হলে query
  চলে কিন্তু cartesian product রিটার্ন করে। প্রতি query তে একটি collection fetch করুন, অথবা দ্বিতীয়টির জন্য batch
  fetching ব্যবহার করুন।
* **batch job এ বিশাল transaction।** হাজার হাজার managed entity dirty checking ধীর করে; flush ও clear করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রোগ্রাম রান করার আগে সংখ্যাগুলো আন্দাজ করুন।

1. **ডেটা বাড়ান।** `{1000, 1000}` shape টি যোগ করুন। *প্রত্যাশিত:* `naive=1001 batch(50)=21 joinFetch=1`।
2. **বড় batch।** মূল দুটি shape এর জন্য `batched(ids, 100)` কল করে ফলাফল প্রিন্ট করুন। *প্রত্যাশিত:* `2` এবং `2`।
3. **খালি লিস্ট।** loan এর খালি লিস্ট দিয়ে তিনটি method কল করুন। *প্রত্যাশিত:* `1`, `1` এবং `1` - loan এর query টি তবুও
   চলে।

আসল প্রজেক্টে একই গণনা করা হয় SQL log পড়ে: একটি রিকোয়েস্ট, এক নজর, `select` গুলো গুনুন।

## ছোট অ্যাসাইনমেন্ট

আপনার Library প্রজেক্টে SQL logging চালু করুন এবং একটি test বা `CommandLineRunner` লিখুন যা: (1) একটি transaction এ একই
বই দুবার লোড করে নিশ্চিত করে যে `SELECT` একটিই; (2) `save()` ছাড়া একটি বইয়ের নাম বদলায় এবং transaction এর পরে
পরিবর্তনটি যাচাই করে; (3) বইয়ের নাম সহ সব loan প্রথমে সরল ভাবে, তারপর `join fetch` দিয়ে দেখায়। (3) এর SQL সংখ্যা নোটে
লিখুন - 20টি loan এর জন্য প্রতিটি version কয়টি statement চালাল?

## সারসংক্ষেপ

* persistence context হলো প্রতি transaction এর identity map ও first-level cache; managed entity নজরে রাখা হয়।
* dirty checking flush এর সময় managed entity-র পরিবর্তন লেখে - `save()` লাগে শুধু নতুন entity-র জন্য।
* transaction শেষে entity detached হয়; পরের পরিবর্তন উপেক্ষিত হয়।
* N+1 হলো একটি query আর প্রতিটি lazy association এর জন্য আরও একটি; `join fetch`, `@EntityGraph` বা batch fetching দিয়ে ঠিক
  করুন।
* এরপর: Spring Security দিয়ে Library API সুরক্ষিত করা।
