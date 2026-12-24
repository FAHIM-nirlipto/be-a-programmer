---
title: "Spring Data দিয়ে pagination ও sorting"
objectives:
  - Pageable ও @PageableDefault দিয়ে page, size ও sort প্যারামিটার গ্রহণ করা।
  - Spring Data repository থেকে Page ও Slice ব্যবহার করা এবং count query বোঝা।
  - PageImpl সিরিয়ালাইজ না করে একটি স্থিতিশীল page response DTO ফেরত দেওয়া।
  - সর্বোচ্চ page size এবং অনুমোদিত sort property-র whitelist দিয়ে API সুরক্ষিত করা।
quiz:
  - question: "GET /api/books?page=2&size=20 - Spring Data কোন সারিগুলো ফেরত দেয় (page শূন্য থেকে গোনা)?"
    options: ["Rows 21-40", "Rows 41-60", "Rows 2-20", "Rows 40-59 counting from 1"]
    explanation: "Page 2 প্রথমে 2 x 20 = 40টি সারি বাদ দেয় (OFFSET 40) এবং পরের 20টি ফেরত দেয় - 1 থেকে গুনলে 41 থেকে 60 নম্বর সারি।"
  - question: Page<T> আর Slice<T> এর মূল পার্থক্য কী?
    options:
      - "Page সাজানো থাকে, Slice থাকে না"
      - "Page totalElements/totalPages জানার জন্য বাড়তি একটি COUNT query চালায়; Slice শুধু জানে পরের slice আছে কি না"
      - "Slice-এ শুধু 10টি উপাদান রাখা যায়"
      - "Page হলো JPA-র জন্য, Slice হলো JDBC-র জন্য"
    explanation: বড় টেবিলে গণনা করা ব্যয়বহুল হতে পারে। Infinite scrolling-এ সাধারণত শুধু hasNext লাগে, তাই Slice সস্তা।
  - question: Page<Book> ফেরত দেওয়ার আগে কেন নিজের PageResponse record-এ map করবেন?
    options:
      - "PageImpl একেবারেই সিরিয়ালাইজ করা যায় না"
      - "PageImpl-এর JSON কোনো স্থিতিশীল API নয় (Spring Data নিজেই সতর্ক করে) এবং এতে entity বাইরে চলে যেত"
      - "Spring Data-তে record বাধ্যতামূলক"
      - "count query দ্রুত করার জন্য"
    explanation: Spring Data 3.3 থেকে PageImpl সরাসরি সিরিয়ালাইজ করলে warning লগ হয়; DTO আপনাকে একটি নির্দিষ্ট contract দেয়।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: উপরের দিকে পূর্ণ করা ভাগে (ceiling division) 3টি page হয়, আর শেষ page-এ (page 2) বাকি 17টি সারি থাকে।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: >
      Slice এভাবেই কাজ করে: এটি size + 1টি সারি চায়। চারটি সারি ফিরে এসেছে (d, e, f, g), অর্থাৎ পরের slice আছে,
      আর client-কে শুধু প্রথম তিনটি দেওয়া হয়।
  - question: >
      আপনি page number সহ নতুন পোস্টগুলো আগে দেখাচ্ছেন। একজন ব্যবহারকারী page 0 পড়ছেন, এর মধ্যে কেউ একটি নতুন পোস্ট
      যোগ করল, তারপর ব্যবহারকারী page 1 খুললেন। OFFSET paging-এ কী ঘটবে?
    options:
      - "কিছুই বদলাবে না, প্রতিটি page প্রথম রিকোয়েস্টের সময়ের অবস্থায় আটকে থাকে"
      - "আগের page 0-র শেষ আইটেমটি page 1-এর শুরুতে আবার দেখা যাবে"
      - "ডেটাবেস একটি error ফেরত দেবে"
      - "Page 1 সবসময় খালি থাকবে"
    explanation: >
      নতুন সারিটি একদম সামনে বসে, তাই আগের সব সারি এক ঘর করে নিচে নামে। OFFSET গোনে অবস্থান, আপনি কোন সারিগুলো আগেই
      দেখেছেন তা নয়। Keyset pagination-এ ("শেষ যেটা দেখেছি তার চেয়ে পুরোনো") এই সমস্যা হয় না।
exercise:
  prompt: >
    PageRequest.of(page, size, Sort.by(direction, property)) একটি লিস্টের উপর যা করে তা মডেল করুন: দেওয়া property ধরে
    দেওয়া দিকে সাজান (মান সমান হলে id ছোট থেকে বড় - এটি স্থিতিশীল দ্বিতীয় sort), তারপর page-টি কেটে নিন। Starter
    কোড দিকটি অগ্রাহ্য করে, তাই "desc" দিলেও ছোট থেকে বড় সাজায়। sortedCopy() ঠিক করুন যাতে আউটপুট মিলে যায়।
  hint: "if (direction.equals(\"desc\")) cmp = cmp.reversed(); তারপর cmp = cmp.thenComparingLong(Book::id); - tie-breaker যোগ করার আগে reverse করুন, তাহলে id ছোট থেকে বড়ই থাকবে।"
---

## কেন এটা গুরুত্বপূর্ণ

Library API-র `GET /api/books` সব বই ফেরত দেয়। 30টি বই থাকলে সমস্যা নেই; 3,00,000টি থাকলে এটি পুরো টেবিল মেমরিতে
তোলে, কয়েক মেগাবাইটের JSON বানায় এবং frontend জমে যায়। বাস্তব API-র প্রতিটি list endpoint-এ pagination থাকে এবং
সাধারণত sorting-ও করা যায়। Spring Data-তে এর কোড অল্প, কিন্তু কিছু খুঁটিনাটি আছে - শূন্য থেকে গোনা page, count query,
সর্বোচ্চ size, স্থিতিশীল sorting - যেগুলো একটি demo আর production কোডের পার্থক্য গড়ে দেয়।

## সহজ ব্যাখ্যা

**Pagination** মানে একটি তালিকা টুকরো টুকরো করে ফেরত দেওয়া: "page 0-তে 20টি আইটেম, page 1-এ পরের 20টি..."। টুকরো
করার আগে কোন ক্রমে সাজানো হবে তা ঠিক করে **sorting**। SQL-এ এটি দাঁড়ায় `ORDER BY ... LIMIT 20 OFFSET 40`।

Spring Data এটিকে যেভাবে মডেল করে:

* `Pageable` - রিকোয়েস্ট: page number (শূন্য থেকে গোনা), page size এবং `Sort`। বানাতে পারেন
  `PageRequest.of(page, size, Sort.by("title"))` দিয়ে, অথবা Spring MVC-কে `?page=0&size=20&sort=title,asc` থেকে
  বানিয়ে নিতে দিন।
* `Page<T>` - ফলাফল: content, সাথে `totalElements`, `totalPages`, `number`, `size`, `hasNext()`। মোট সংখ্যাগুলো
  পূরণ করতে Spring Data দ্বিতীয় একটি **count query** চালায়।
* `Slice<T>` - হালকা ফলাফল, যা শুধু জানে পরের slice আছে কি না (এটি `size + 1`টি সারি আনে)। কোনো count query নেই -
  infinite scrolling-এর জন্য আদর্শ।

Repository-র যেকোনো মেথড একটি `Pageable` প্যারামিটার নিয়ে `Page<T>` বা `Slice<T>` ফেরত দিতে পারে:
`findAll(Pageable)` আসে `JpaRepository` থেকে, আর derived query-তেও চলে:
`Page<Book> findByTitleContainingIgnoreCase(String q, Pageable pageable)`।

## বাস্তব জীবনের উপমা

সার্চ ইঞ্জিন 40 লাখ ফলাফল এক স্ক্রিনে দেখায় না। দশটি দেখায়, বলে "প্রায় 40,00,000টি ফলাফল", আর page number দেয়।
"প্রায় 40 লাখ" গুনতেও খরচ আছে - এজন্যই কিছু সাইট শুধু "Next" দেখায় (এটাই slice)। আর আপনি "তারিখ অনুযায়ী সাজাও"
বেছে নিলে ইঞ্জিন **আগে** সাজায়, **তারপর** প্রথম page কাটে - কখনোই উল্টোটা নয়।

## ছবিতে ব্যাখ্যা

```text
 GET /api/books?page=1&size=3&sort=publishedYear,desc
        |
        v  PageableHandlerMethodArgumentResolver
 Pageable{page=1, size=3, sort=publishedYear: DESC}
        |
        v  bookRepository.findAll(pageable)
 SQL 1: select ... from book order by published_year desc, id asc offset 3 rows fetch first 3 rows only
 SQL 2: select count(*) from book                      (শুধু Page-এর জন্য, Slice-এ লাগে না)
        |
        v
 সাজানো সারি:  [P.Programmer 2019][Eff.Java 2018][Refactoring 2018] | [Clean Code 2008][DDD 2003]
                            page 0                                   |        page 1  <- ফেরত গেল
 PageResponse{content=[...2 items], page=1, size=3, totalElements=5, totalPages=2}
```

## কোড উদাহরণ

একটি স্থিতিশীল response ফরম্যাট (এই একাডেমির Student Management API contract-এর মতোই আকৃতি):

```java norun
// src/main/java/com/example/library/common/PageResponse.java
package com.example.library.common;

import java.util.List;
import java.util.function.Function;
import org.springframework.data.domain.Page;

public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    public static <E, T> PageResponse<T> from(Page<E> page, Function<E, T> mapper) {
        return new PageResponse<>(
                page.getContent().stream().map(mapper).toList(),
                page.getNumber(),
                page.getSize(),
                page.getTotalElements(),
                page.getTotalPages());
    }
}
```

```java norun
// src/main/java/com/example/library/book/BookRepository.java (excerpt)
Page<Book> findByTitleContainingIgnoreCase(String title, Pageable pageable);

@EntityGraph(attributePaths = "author")
@Query(value = "select b from Book b", countQuery = "select count(b) from Book b")
Page<Book> findPageWithAuthor(Pageable pageable);
```

```java norun
// src/main/java/com/example/library/book/BookService.java (excerpt)
private static final Set<String> SORTABLE = Set.of("title", "publishedYear", "id");

@Transactional(readOnly = true)
public PageResponse<BookResponse> search(String title, Pageable pageable) {
    for (Sort.Order order : pageable.getSort()) {
        if (!SORTABLE.contains(order.getProperty())) {
            throw new BadRequestException("Cannot sort by " + order.getProperty());
        }
    }
    Pageable stable = PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(),
            pageable.getSort().and(Sort.by("id")));                 // tie-breaker for a stable order
    Page<Book> page = (title == null || title.isBlank())
            ? bookRepository.findPageWithAuthor(stable)
            : bookRepository.findByTitleContainingIgnoreCase(title, stable);
    return PageResponse.from(page, BookResponse::from);
}
```

```java norun
// src/main/java/com/example/library/book/BookController.java (excerpt)
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;

@GetMapping
public PageResponse<BookResponse> list(
        @RequestParam(required = false) String title,
        @PageableDefault(size = 20, sort = "title", direction = Sort.Direction.ASC) Pageable pageable) {
    return bookService.search(title, pageable);
}
```

```yaml
spring:
  data:
    web:
      pageable:
        max-page-size: 100      # ?size=100000 is silently reduced to 100
```

```bash
curl "localhost:8080/api/books?page=0&size=2&sort=publishedYear,desc&sort=title,asc" -H "Authorization: Bearer $TOKEN"
# {"content":[...],"page":0,"size":2,"totalElements":5,"totalPages":3}
```

## ধাপে ধাপে বিশ্লেষণ

1. Spring MVC `page`, `size` এবং এক বা একাধিক `sort=property,direction` প্যারামিটারকে একটি `Pageable`-এ রূপ দিয়ে
   controller-এ পাঠায়। client কিছু না পাঠালে `@PageableDefault` মান জোগায়।
2. Service sort করা যায় এমন property-গুলোর whitelist রাখে। এটি না থাকলে `sort=author.passwordHash` ধরনের চালাকি বা
   নিছক একটি টাইপো ডেটাবেস পর্যন্ত পৌঁছে যেত এবং পরিষ্কার 400-এর বদলে 500 দিত।
3. শেষ ক্রম হিসেবে `Sort.by("id")` যোগ করলে paging **স্থিতিশীল** হয়: একই title-এর সারিগুলো সবসময় একই ক্রমে আসে, তাই
   কোনো আইটেম দুই page-এ দেখা যায় না, আবার হারিয়েও যায় না।
4. Repository ফেরত দেয় `Page<Book>`; Spring Data `OFFSET/LIMIT` সহ content query এবং একটি count query চালায়।
   entity-graph query-র জন্য আলাদা করে লেখা সস্তা `countQuery` অপ্রয়োজনীয় join সহ গণনা এড়ায়।
5. `PageResponse.from` read-only transaction-এর **ভেতরেই** entity-কে DTO-তে map করে এবং metadata কপি করে। JSON-এর
   আকৃতি এখন আপনার নিয়ন্ত্রণে এবং স্থিতিশীল।
6. `max-page-size` client কতটা চাইতে পারবে তার সীমা বেঁধে দেয়। Spring Boot-এর ডিফল্ট সীমা 2000।
7. Spring Data 3.3+ `PageImpl` সরাসরি সিরিয়ালাইজ হলে সতর্ক করে। সত্যিই সেটা চাইলে
   `@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)` দিয়ে চালু করুন, যা একটি স্থিতিশীল `PagedModel`
   ফরম্যাট দেয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে page number ব্যবহার করা হয়েছে। এবারেরটি keyset pagination দিয়ে **গভীর page** আর **বদলে যাওয়া ডেটা**র
সমস্যা সমাধান করে - "Load more" ধরনের feed-এর পেছনের কৌশল এটাই: "40টি সারি বাদ দাও" না বলে client বলে "শেষ যে id
দেখেছি তার চেয়ে পুরোনো সারিগুলো দাও"। এখানে টেবিলের বদলে একটি লিস্ট, নতুনগুলো আগে।

```java
import java.util.*;

public class Main {
    record Slice(List<Integer> content, boolean hasNext, Integer nextCursor) {}

    // SQL: where id < :cursor order by id desc fetch first :size + 1 rows only
    static Slice after(List<Integer> ids, Integer cursor, int size) {
        List<Integer> rows = ids.stream()
                .sorted(Comparator.reverseOrder())
                .filter(id -> cursor == null || id < cursor)
                .limit(size + 1)
                .toList();
        boolean hasNext = rows.size() > size;
        List<Integer> content = hasNext ? rows.subList(0, size) : rows;
        return new Slice(content, hasNext, hasNext ? content.get(content.size() - 1) : null);
    }

    public static void main(String[] args) {
        List<Integer> loans = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6, 7));
        Slice first = after(loans, null, 3);
        System.out.println(first);
        loans.add(8); // a new loan arrives while the user is reading
        Slice second = after(loans, first.nextCursor(), 3);
        System.out.println(second);
        System.out.println(after(loans, second.nextCursor(), 3));
    }
}
```

এখানে নতুন যা আছে:

* কোনো page number-ই নেই। **cursor** হলো client যে শেষ সারিটি পেয়েছে তার id, আর `null` মানে "সবচেয়ে নতুন থেকে শুরু
  করো"।
* দুই রিকোয়েস্টের মাঝখানে loan `8` এসে যায়, তবুও কিছু পুনরাবৃত্তি হয় না: দ্বিতীয় কল তখনও id `5`-এর নিচ থেকেই শুরু করে।
* `size + 1`টি সারি আনলে count query ছাড়াই "আরও আছে কি?" প্রশ্নের উত্তর পাওয়া যায়। আউটপুট
  `Slice[content=[7, 6, 5], hasNext=true, nextCursor=5]`, তারপর `Slice[content=[4, 3, 2], hasNext=true,
  nextCursor=2]`, তারপর `Slice[content=[1], hasNext=false, nextCursor=null]`।
* এর দাম: ব্যবহারকারী সরাসরি "page 500"-এ লাফ দিতে পারেন না, এবং cursor কলামটি unique ও indexed হতে হবে।

## সাধারণ ভুলগুলো

* **1 থেকে গোনা ধরে নেওয়া।** Spring-এ `page=1` মানে **দ্বিতীয়** page। এটি ডকুমেন্ট করুন, অথবা
  `spring.data.web.pageable.one-indexed-parameters=true` কনফিগার করুন - তবে একটি বেছে নিন এবং frontend-কে মিলিয়ে রাখুন।
* **শুধু অস্থিতিশীল কলাম ধরে sorting।** সমান মান আর OFFSET paging মিলে ডুপ্লিকেট ও ফাঁক তৈরি করে।
* **`size`-এর কোনো ঊর্ধ্বসীমা না রাখা।** একটি client - বা কোনো আক্রমণকারী - দশ লাখ সারি চেয়ে বসে।
* **pagination-এর সাথে কোনো collection-এর `join fetch`।** Hibernate তখন SQL-এ সারি সীমিত করতে পারে না এবং সতর্ক করে
  "firstResult/maxResults specified with collection fetch; applying in memory" - সে সবকিছু লোড করে ফেলে। parent-কে page
  করুন, তারপর child-গুলো batch-fetch করুন।
* **বিশাল টেবিলে গভীর page।** `OFFSET 5000000` তবুও পঞ্চাশ লাখ সারি পড়ে। খুব বড় ডেটার জন্য keyset pagination ব্যবহার
  করুন (`where id > :lastSeenId order by id limit 20`)।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন। প্রথম দুটি `jshell` বা একটি `Main` ক্লাসে করুন, তৃতীয়টি আপনার Library API-তে।

1. **Page-এর অঙ্ক।** `static long offset(int page, int size)` এবং `static long totalPages(long total, int size)`
   লিখুন, তারপর page 4, size 25 ও total 101-এর জন্য দুটিই প্রিন্ট করুন। *প্রত্যাশিত:* `100` এবং `5`।
2. **Sort parser।** `"publishedYear,desc"` টেক্সটকে property ও direction-এ ভাগ করুন; direction না থাকলে `asc` ধরুন।
   `"publishedYear,desc"` এবং `"title"` দিয়ে পরীক্ষা করুন। *প্রত্যাশিত:* `publishedYear DESC` এবং `title ASC`।
3. **SQL দেখুন।** `logging.level.org.hibernate.SQL=debug` সেট করে একটি `Page` endpoint, তারপর একটি `Slice` endpoint
   কল করুন। *প্রত্যাশিত:* page-এর জন্য দুটি statement (content ও count), slice-এর জন্য একটি।

যখনই কোনো list endpoint যোগ করবেন, তৈরি হওয়া SQL পড়ে দেখুন - paging-এর ভুল সেখানেই ধরা পড়ে।

## ছোট অ্যাসাইনমেন্ট

`GET /api/loans`-কে paged করুন এবং `dueDate` ও `loanedAt` দিয়ে sort করার ব্যবস্থা দিন (ডিফল্ট: `dueDate,asc`, size 10,
সর্বোচ্চ 50)। infinite-scroll স্ক্রিনের জন্য `Slice`-ভিত্তিক একটি endpoint `GET /api/loans/feed` যোগ করুন। একটি `dev`
profile seeder দিয়ে 25টি loan ঢোকান এবং curl দিয়ে যাচাই করুন: প্রথম page, শেষ page, শেষ পেরিয়ে যাওয়া একটি page
(content খালি, তবুও 200), ভুল sort property (400), এবং `size=1000` (সীমায় আটকে যাবে)।

## সারসংক্ষেপ

* `Pageable` বহন করে page (শূন্য থেকে গোনা), size ও sort; Spring MVC এটি `?page=&size=&sort=` থেকে বানায়।
* `Page<T>` একটি count query দিয়ে মোট সংখ্যা যোগ করে; `Slice<T>` শুধু `hasNext` জানে এবং সস্তা।
* স্থিতিশীল `PageResponse` DTO ফেরত দিন, sort property-র whitelist রাখুন, `id` tie-breaker যোগ করুন এবং page size
  সীমিত করুন।
* খুব গভীর paging-এর জন্য keyset pagination-এ যান।
* এরপর: OpenAPI ও Swagger UI দিয়ে API ডকুমেন্ট করা।
