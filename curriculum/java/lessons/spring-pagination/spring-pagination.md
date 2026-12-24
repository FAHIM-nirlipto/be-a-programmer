---
id: spring-pagination
title: "Pagination and Sorting with Spring Data"
module: spring-pagination
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [spring-api-errors]
objectives:
  - Accept page, size and sort parameters with Pageable and @PageableDefault.
  - Use Page and Slice from Spring Data repositories and understand the count query.
  - Return a stable page response DTO instead of serialising PageImpl.
  - Protect the API with a maximum page size and whitelisted sort properties.
challenges: [spring-pagination-ch-page-math]
quiz:
  - type: choice
    question: "GET /api/books?page=2&size=20 - which rows does Spring Data return (zero-based pages)?"
    options: ["Rows 21-40", "Rows 41-60", "Rows 2-20", "Rows 40-59 counting from 1"]
    answer: 1
    explanation: "Page 2 skips 2 x 20 = 40 rows (OFFSET 40) and returns the next 20 - rows 41 to 60 when counting from 1."
  - type: choice
    question: What is the main difference between Page<T> and Slice<T>?
    options:
      - "Page is sorted, Slice is not"
      - "Page runs an extra COUNT query to know totalElements/totalPages; Slice only knows whether a next slice exists"
      - "Slice can only hold 10 elements"
      - "Page is for JPA, Slice is for JDBC"
    answer: 1
    explanation: Counting can be expensive on large tables. Infinite scrolling usually only needs hasNext, so Slice is cheaper.
  - type: choice
    question: Why map Page<Book> to your own PageResponse record before returning it?
    options:
      - "PageImpl cannot be serialised at all"
      - "The JSON of PageImpl is not a stable API (Spring Data warns about it) and it would expose entities"
      - "Records are required by Spring Data"
      - "To make the count query faster"
    answer: 1
    explanation: Since Spring Data 3.3 serialising PageImpl directly logs a warning; a DTO gives you a fixed contract.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      long total = 57;
      int size = 20;
      long totalPages = (total + size - 1) / size;
      System.out.println(totalPages + " " + (total - 2L * size));
    answer: "3 17"
    explanation: Ceiling division gives 3 pages, and the last page (page 2) holds the remaining 17 rows.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      var names = java.util.List.of("a", "b", "c", "d", "e", "f", "g");
      int size = 3;
      var fetched = names.stream().skip(3).limit(size + 1).toList();
      System.out.println((fetched.size() > size) + " " + fetched.subList(0, size));
    answer: "true [d, e, f]"
    explanation: >
      This is how a Slice works: it asks for size + 1 rows. Four rows came back (d, e, f, g), so there is a next
      slice, and only the first three are returned to the client.
  - type: choice
    question: >
      You show the newest posts first with page numbers. A user reads page 0, then someone adds a new post, then
      the user opens page 1. What happens with OFFSET paging?
    options:
      - "Nothing changes, each page is frozen at the first request"
      - "The last item of the old page 0 appears again at the top of page 1"
      - "The database returns an error"
      - "Page 1 is always empty"
    answer: 1
    explanation: >
      The new row is at the front, so every existing row moves one position down. OFFSET counts positions, not
      rows you have already seen. Keyset pagination ("older than the last one I saw") does not have this problem.
exercise:
  prompt: >
    Model what PageRequest.of(page, size, Sort.by(direction, property)) does on a list: sort by the given
    property in the given direction (ties broken by id ascending, as a stable secondary sort), then cut out the
    page. The starter ignores the direction, so "desc" sorts ascending. Fix sortedCopy() so the output matches.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        record Book(long id, String title, int publishedYear) {}

        static final List<Book> BOOKS = List.of(
                new Book(1, "Effective Java", 2018),
                new Book(2, "Clean Code", 2008),
                new Book(3, "Refactoring", 2018),
                new Book(4, "Domain-Driven Design", 2003),
                new Book(5, "The Pragmatic Programmer", 2019));

        static List<Book> sortedCopy(String property, String direction) {
            Comparator<Book> cmp = property.equals("title")
                    ? Comparator.comparing(Book::title)
                    : Comparator.comparingInt(Book::publishedYear);
            // TODO: honour "desc", and break ties by id ascending
            List<Book> copy = new ArrayList<>(BOOKS);
            copy.sort(cmp);
            return copy;
        }

        static void page(String sort, int page, int size) {
            String[] s = sort.split(",");
            List<Book> sorted = sortedCopy(s[0], s[1]);
            int from = Math.min(page * size, sorted.size());
            int to = Math.min(from + size, sorted.size());
            List<String> titles = sorted.subList(from, to).stream().map(Book::title).toList();
            int totalPages = (sorted.size() + size - 1) / size;
            System.out.println("sort=" + sort + " page=" + page + " totalPages=" + totalPages + " content=" + titles);
        }

        public static void main(String[] args) {
            page("title,asc", 0, 2);
            page("title,asc", 2, 2);
            page("publishedYear,desc", 0, 3);
            page("publishedYear,desc", 1, 3);
        }
    }
  expectedOutput: |
    sort=title,asc page=0 totalPages=3 content=[Clean Code, Domain-Driven Design]
    sort=title,asc page=2 totalPages=3 content=[The Pragmatic Programmer]
    sort=publishedYear,desc page=0 totalPages=2 content=[The Pragmatic Programmer, Effective Java, Refactoring]
    sort=publishedYear,desc page=1 totalPages=2 content=[Clean Code, Domain-Driven Design]
  hint: "if (direction.equals(\"desc\")) cmp = cmp.reversed(); then cmp = cmp.thenComparingLong(Book::id); - reverse BEFORE adding the tie-breaker so ids stay ascending."
  solution: |
    import java.util.*;

    public class Main {
        record Book(long id, String title, int publishedYear) {}

        static final List<Book> BOOKS = List.of(
                new Book(1, "Effective Java", 2018),
                new Book(2, "Clean Code", 2008),
                new Book(3, "Refactoring", 2018),
                new Book(4, "Domain-Driven Design", 2003),
                new Book(5, "The Pragmatic Programmer", 2019));

        static List<Book> sortedCopy(String property, String direction) {
            Comparator<Book> cmp = property.equals("title")
                    ? Comparator.comparing(Book::title)
                    : Comparator.comparingInt(Book::publishedYear);
            if (direction.equals("desc")) cmp = cmp.reversed();
            cmp = cmp.thenComparingLong(Book::id);
            List<Book> copy = new ArrayList<>(BOOKS);
            copy.sort(cmp);
            return copy;
        }

        static void page(String sort, int page, int size) {
            String[] s = sort.split(",");
            List<Book> sorted = sortedCopy(s[0], s[1]);
            int from = Math.min(page * size, sorted.size());
            int to = Math.min(from + size, sorted.size());
            List<String> titles = sorted.subList(from, to).stream().map(Book::title).toList();
            int totalPages = (sorted.size() + size - 1) / size;
            System.out.println("sort=" + sort + " page=" + page + " totalPages=" + totalPages + " content=" + titles);
        }

        public static void main(String[] args) {
            page("title,asc", 0, 2);
            page("title,asc", 2, 2);
            page("publishedYear,desc", 0, 3);
            page("publishedYear,desc", 1, 3);
        }
    }
---

## Why it matters

The Library API's `GET /api/books` returns every book. With 30 books that is fine; with 300,000 it loads the whole
table into memory, builds a JSON document of many megabytes and makes the frontend freeze. Every list endpoint in a
real API is paginated and usually sortable. It is a small amount of code with Spring Data, but there are details -
zero-based pages, count queries, maximum sizes, stable sorting - that separate a demo from production code.

## The simple explanation

**Pagination** means returning a list in chunks: "page 0 with 20 items, page 1 with the next 20...". **Sorting**
decides the order before the chunks are cut. In SQL this becomes `ORDER BY ... LIMIT 20 OFFSET 40`.

Spring Data models this with:

* `Pageable` - the request: page number (zero-based), page size and `Sort`. Create one with
  `PageRequest.of(page, size, Sort.by("title"))`, or let Spring MVC build it from `?page=0&size=20&sort=title,asc`.
* `Page<T>` - the result: the content plus `totalElements`, `totalPages`, `number`, `size`, `hasNext()`. To fill
  in the totals Spring Data runs a second **count query**.
* `Slice<T>` - a lighter result that only knows whether there is a next slice (it fetches `size + 1` rows). No count
  query - ideal for infinite scrolling.

Any repository method can take a `Pageable` parameter and return `Page<T>` or `Slice<T>`: `findAll(Pageable)` comes
from `JpaRepository`, and derived queries work too: `Page<Book> findByTitleContainingIgnoreCase(String q,
Pageable pageable)`.

## Real-world analogy

A search engine does not show you all 4 million results on one screen. It shows ten, says "about 4,000,000
results", and gives you page numbers. Counting "about 4 million" costs work - which is why some sites just show
"Next" (a slice). And when you choose "sort by date", the engine sorts **first** and **then** cuts page one - never
the other way around.

## Visual explanation

```text
 GET /api/books?page=1&size=3&sort=publishedYear,desc
        |
        v  PageableHandlerMethodArgumentResolver
 Pageable{page=1, size=3, sort=publishedYear: DESC}
        |
        v  bookRepository.findAll(pageable)
 SQL 1: select ... from book order by published_year desc, id asc offset 3 rows fetch first 3 rows only
 SQL 2: select count(*) from book                      (only for Page, not for Slice)
        |
        v
 sorted rows:  [P.Programmer 2019][Eff.Java 2018][Refactoring 2018] | [Clean Code 2008][DDD 2003]
                            page 0                                   |        page 1  <- returned
 PageResponse{content=[...2 items], page=1, size=3, totalElements=5, totalPages=2}
```

## Code example

A stable response format (the same shape as this academy's Student Management API contract):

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

## Step-by-step walkthrough

1. Spring MVC turns `page`, `size` and one or more `sort=property,direction` parameters into a `Pageable` and
   passes it to the controller. `@PageableDefault` supplies values when the client sends none.
2. The service whitelists sortable properties. Without that, `sort=author.passwordHash` style tricks or simply a
   typo would reach the database and produce a 500 instead of a clear 400.
3. Adding `Sort.by("id")` as the last order makes paging **stable**: rows with equal titles always come in the same
   order, so an item cannot appear on two pages or on none.
4. The repository returns `Page<Book>`; Spring Data runs the content query with `OFFSET/LIMIT` and a count query.
   For the entity-graph query an explicit, cheap `countQuery` avoids counting with an unnecessary join.
5. `PageResponse.from` maps entities to DTOs **inside** the read-only transaction and copies the metadata. The JSON
   shape is now yours and stable.
6. `max-page-size` caps what clients can ask for. Spring Boot's default cap is 2000.
7. Spring Data 3.3+ warns when a `PageImpl` is serialised directly. If you really want that, opt in with
   `@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)`, which gives a stable `PagedModel` format.

## Another worked example

The first example used page numbers. This one solves the **deep page** and **moving data** problems with keyset
pagination, the technique behind "Load more" feeds: instead of saying "skip 40 rows", the client says "give me the
rows older than the last id I saw". Here a list stands in for the table, newest first.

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

What is new here:

* There is no page number at all. The **cursor** is the id of the last row the client received, and `null` means
  "start from the newest".
* Loan `8` arrives between the two requests, yet nothing is repeated: the second call still starts below id `5`.
* Fetching `size + 1` rows answers "is there more?" without a count query. The output is
  `Slice[content=[7, 6, 5], hasNext=true, nextCursor=5]`, then `Slice[content=[4, 3, 2], hasNext=true,
  nextCursor=2]`, then `Slice[content=[1], hasNext=false, nextCursor=null]`.
* The price: the user cannot jump straight to "page 500", and the cursor column must be unique and indexed.

## Common mistakes

* **One-based thinking.** Spring's `page=1` is the **second** page. Document it, or configure
  `spring.data.web.pageable.one-indexed-parameters=true` - but pick one and keep the frontend in sync.
* **Sorting by an unstable column only.** Equal values plus OFFSET paging produces duplicates and gaps.
* **No upper limit on `size`.** A client - or an attacker - asks for a million rows.
* **`join fetch` of a collection with pagination.** Hibernate cannot limit rows in SQL and warns "firstResult/maxResults
  specified with collection fetch; applying in memory" - it loads everything. Page the parent, then batch-fetch the
  children.
* **Deep pages on huge tables.** `OFFSET 5000000` still reads five million rows. For very large data use keyset
  pagination (`where id > :lastSeenId order by id limit 20`).

## Try it yourself

Three drills. Do the first two with `jshell` or a `Main` class, the third on your Library API.

1. **Page maths.** Write `static long offset(int page, int size)` and `static long totalPages(long total, int size)`
   and print both for page 4, size 25 and total 101. *Expected:* `100` and `5`.
2. **Sort parser.** Turn the text `"publishedYear,desc"` into a property and a direction, and use `asc` when the
   direction is missing. Test with `"publishedYear,desc"` and `"title"`. *Expected:* `publishedYear DESC` and
   `title ASC`.
3. **Watch the SQL.** Set `logging.level.org.hibernate.SQL=debug` and call a `Page` endpoint, then a `Slice`
   endpoint. *Expected:* two statements for the page (content and count), one for the slice.

Read the generated SQL every time you add a list endpoint - that is where paging mistakes become visible.

## Mini assignment

Make `GET /api/loans` paged and sortable by `dueDate` and `loanedAt` (default: `dueDate,asc`, size 10, max 50). Add a
`Slice`-based endpoint `GET /api/loans/feed` for an infinite-scroll screen. Insert 25 loans in a `dev` profile
seeder and verify with curl: the first page, the last page, a page beyond the end (empty content, still 200), an
invalid sort property (400), and `size=1000` (capped).

## Summary

* `Pageable` carries page (zero-based), size and sort; Spring MVC builds it from `?page=&size=&sort=`.
* `Page<T>` adds totals through a count query; `Slice<T>` only knows `hasNext` and is cheaper.
* Return a stable `PageResponse` DTO, whitelist sort properties, add an `id` tie-breaker and cap the page size.
* For very deep paging, switch to keyset pagination.
* Next: documenting the API with OpenAPI and Swagger UI.
