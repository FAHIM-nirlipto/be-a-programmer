---
id: spring-testing
title: "Testing Spring Boot Applications"
module: spring-testing
order: 1
difficulty: intermediate
minutes: 50
language: java
prerequisites: [spring-logging]
objectives:
  - Choose the right test type - plain unit test, @WebMvcTest, @DataJpaTest or @SpringBootTest.
  - Test controllers with MockMvc and @MockitoBean, including validation and security.
  - Test repositories against a real PostgreSQL with Testcontainers and @ServiceConnection.
  - Keep a fast, reliable test suite shaped like a pyramid.
challenges: [spring-testing-ch-slice-annotations]
quiz:
  - type: choice
    question: Which annotation replaces the deprecated @MockBean in Spring Boot 3.4+?
    options: ["@Mock", "@MockitoBean", "@InjectMocks", "@SpyBean"]
    answer: 1
    explanation: Spring Framework 6.2 introduced @MockitoBean (and @MockitoSpyBean); Boot 3.4 deprecated @MockBean/@SpyBean.
  - type: choice
    question: What does @DataJpaTest load?
    options:
      - "The whole application including controllers"
      - "Only JPA components - entities, repositories, a DataSource - and runs each test in a transaction that is rolled back"
      - "Only Mockito mocks"
      - "Nothing; it is for plain JUnit"
    answer: 1
    explanation: It is a slice for the persistence layer; by default it also replaces the DataSource with an embedded one unless told otherwise.
  - type: choice
    question: Why use Testcontainers instead of H2 for repository tests?
    options:
      - "H2 cannot store strings"
      - "Tests then run against the same database engine as production, so SQL dialect, constraints and migrations behave identically"
      - "Testcontainers is faster than H2"
      - "Spring Boot no longer supports H2"
    answer: 1
    explanation: H2 in compatibility mode still differs from PostgreSQL. A real database in Docker catches those differences.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      int passed = 0, failed = 0;
      boolean[] results = {true, false, true, true};
      for (boolean r : results) { if (r) passed++; else failed++; }
      System.out.println(passed + " passed, " + failed + " failed");
    answer: "3 passed, 1 failed"
    explanation: A test runner simply counts the outcome of each test method.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      java.util.List<String> saved = new java.util.ArrayList<>();
      java.util.function.Consumer<String> sender = saved::add;
      for (int stock : new int[] {3, 0, 5, 0}) {
          if (stock == 0) sender.accept("restock");
      }
      System.out.println(saved.size() + " " + saved);
    answer: "2 [restock, restock]"
    explanation: >
      The list acts as a spy: it records every call, so the test can check how many messages were sent and what they
      said.
  - type: choice
    question: A test passes when run alone but fails when the whole suite runs. What is the most likely cause?
    options:
      - "JUnit runs tests too fast"
      - "Tests share state (database rows, a static field, the clock) and one leaves data behind for another"
      - "AssertJ cannot be used in more than one class"
      - "The test class has too few methods"
    answer: 1
    explanation: >
      A test must create what it needs and must not depend on what ran before it. Shared mutable state is the usual
      reason for order-dependent failures.
exercise:
  prompt: >
    The tiny test runner below exercises BookService with a hand-written fake repository - the plain-unit-test
    level of the pyramid. One test fails because the service treats "978-0132350884" and "9780132350884" as
    different ISBNs. Fix the production code (BookService), not the test, so all three tests pass.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        interface BookRepository {
            boolean existsByIsbn(String isbn);
            void save(String isbn, String title);
        }

        static class FakeBookRepository implements BookRepository {
            final Map<String, String> rows = new HashMap<>();
            public boolean existsByIsbn(String isbn) { return rows.containsKey(isbn); }
            public void save(String isbn, String title) { rows.put(isbn, title); }
        }

        static class DuplicateIsbnException extends RuntimeException {}

        static class BookService {
            private final BookRepository repo;
            BookService(BookRepository repo) { this.repo = repo; }

            void create(String isbn, String title) {
                if (repo.existsByIsbn(isbn)) throw new DuplicateIsbnException();
                repo.save(isbn, title);
            }
        }

        static int passed = 0, failed = 0;

        static void test(String name, Runnable body) {
            try { body.run(); passed++; System.out.println("PASS " + name); }
            catch (AssertionError | RuntimeException e) { failed++; System.out.println("FAIL " + name); }
        }

        static void expectThrows(Runnable r) {
            try { r.run(); } catch (DuplicateIsbnException e) { return; }
            throw new AssertionError("expected DuplicateIsbnException");
        }

        public static void main(String[] args) {
            test("creates a new book", () -> {
                FakeBookRepository repo = new FakeBookRepository();
                new BookService(repo).create("978-0134685991", "Effective Java");
                if (repo.rows.size() != 1) throw new AssertionError("expected 1 row");
            });
            test("rejects duplicate isbn", () -> {
                BookService service = new BookService(new FakeBookRepository());
                service.create("9780132350884", "Clean Code");
                expectThrows(() -> service.create("9780132350884", "Clean Code"));
            });
            test("rejects duplicate isbn written with dashes", () -> {
                BookService service = new BookService(new FakeBookRepository());
                service.create("9780132350884", "Clean Code");
                expectThrows(() -> service.create("978-0132350884", "Clean Code"));
            });
            System.out.println(passed + " passed, " + failed + " failed");
        }
    }
  expectedOutput: |
    PASS creates a new book
    PASS rejects duplicate isbn
    PASS rejects duplicate isbn written with dashes
    3 passed, 0 failed
  hint: "Normalise the ISBN at the start of create(): String normalized = isbn.replace(\"-\", \"\"); and use it for both existsByIsbn and save."
  solution: |
    import java.util.*;

    public class Main {
        interface BookRepository {
            boolean existsByIsbn(String isbn);
            void save(String isbn, String title);
        }

        static class FakeBookRepository implements BookRepository {
            final Map<String, String> rows = new HashMap<>();
            public boolean existsByIsbn(String isbn) { return rows.containsKey(isbn); }
            public void save(String isbn, String title) { rows.put(isbn, title); }
        }

        static class DuplicateIsbnException extends RuntimeException {}

        static class BookService {
            private final BookRepository repo;
            BookService(BookRepository repo) { this.repo = repo; }

            void create(String isbn, String title) {
                String normalized = isbn.replace("-", "");
                if (repo.existsByIsbn(normalized)) throw new DuplicateIsbnException();
                repo.save(normalized, title);
            }
        }

        static int passed = 0, failed = 0;

        static void test(String name, Runnable body) {
            try { body.run(); passed++; System.out.println("PASS " + name); }
            catch (AssertionError | RuntimeException e) { failed++; System.out.println("FAIL " + name); }
        }

        static void expectThrows(Runnable r) {
            try { r.run(); } catch (DuplicateIsbnException e) { return; }
            throw new AssertionError("expected DuplicateIsbnException");
        }

        public static void main(String[] args) {
            test("creates a new book", () -> {
                FakeBookRepository repo = new FakeBookRepository();
                new BookService(repo).create("978-0134685991", "Effective Java");
                if (repo.rows.size() != 1) throw new AssertionError("expected 1 row");
            });
            test("rejects duplicate isbn", () -> {
                BookService service = new BookService(new FakeBookRepository());
                service.create("9780132350884", "Clean Code");
                expectThrows(() -> service.create("9780132350884", "Clean Code"));
            });
            test("rejects duplicate isbn written with dashes", () -> {
                BookService service = new BookService(new FakeBookRepository());
                service.create("9780132350884", "Clean Code");
                expectThrows(() -> service.create("978-0132350884", "Clean Code"));
            });
            System.out.println(passed + " passed, " + failed + " failed");
        }
    }
---

## Why it matters

The Library API now has validation, security rules, error handling, paging and database queries. Every change can
break one of them silently: a renamed property disables a derived query, a reordered security rule opens an admin
endpoint, a missing `@Valid` lets rubbish through. Automated tests are how professional teams change code without
fear, and they are a hiring signal - a portfolio project with a real test suite stands out immediately. Spring Boot
gives you tools for every level of testing; the skill is choosing the right one.

## The simple explanation

Think of tests as a **pyramid**:

* **Unit tests** (wide base, many, milliseconds): plain JUnit 5 + Mockito, no Spring. Test a service by passing
  fakes or mocks into its constructor - possible because you used constructor injection.
* **Slice tests** (middle): start only one layer of Spring.
  * `@WebMvcTest(BookController.class)` - controllers, JSON, validation, exception handlers and security filters,
    with `MockMvc` to send fake HTTP requests. Services are replaced with `@MockitoBean`.
  * `@DataJpaTest` - entities, repositories and the database; each test is rolled back.
* **Integration tests** (narrow top, few, seconds): `@SpringBootTest` starts the whole application, ideally with a
  real PostgreSQL started by **Testcontainers** in Docker.

`spring-boot-starter-test` bundles JUnit 5, Mockito, AssertJ, Spring Test and JSONPath. Add
`spring-security-test` for `@WithMockUser`, and the Testcontainers modules for real databases.

## Real-world analogy

A car manufacturer tests in layers. Each bolt and sensor is tested on a bench (unit tests) - thousands of cheap,
fast checks. Whole subsystems such as the braking system are tested on a rig without the rest of the car (slice
tests). A few complete cars are driven on a test track (integration tests) - slow and expensive, but the only way to
catch problems between subsystems. Nobody tests a single sensor by driving the whole car around the track.

## Visual explanation

```text
                 /\        @SpringBootTest + Testcontainers PostgreSQL     few, ~seconds each
                /  \       full context, real HTTP or MockMvc, Flyway migrations
               /----\
              /      \     @WebMvcTest (web slice, MockMvc, @MockitoBean services)
             /        \    @DataJpaTest (JPA slice, real DB via Testcontainers)
            /----------\
           /            \  plain JUnit 5 + Mockito: services, mappers, policies
          /______________\ many, milliseconds each - no Spring at all
```

## Code example

A web-slice test - validation, the error format and security, with no database:

```java norun
// src/test/java/com/example/library/book/BookControllerTest.java
package com.example.library.book;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.library.security.SecurityConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(BookController.class)
@Import(SecurityConfig.class)
class BookControllerTest {

    @Autowired
    MockMvc mockMvc;

    @MockitoBean
    BookService bookService;

    @MockitoBean
    com.example.library.security.JwtService jwtService;      // needed by SecurityConfig

    @Test
    @WithMockUser(roles = "ADMIN")
    void rejectsEmptyTitle() throws Exception {
        mockMvc.perform(post("/api/books")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"","isbn":"978-0134757599","publishedYear":2018,"authorId":3}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.title").value("must not be blank"));
        verify(bookService, never()).create(any());
    }

    @Test
    @WithMockUser(roles = "USER")
    void membersCannotCreateBooks() throws Exception {
        mockMvc.perform(post("/api/books").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void anonymousGets401() throws Exception {
        mockMvc.perform(get("/api/books/1")).andExpect(status().isUnauthorized());
    }

    @Test
    @WithMockUser
    void returnsBook() throws Exception {
        when(bookService.findById(1L)).thenReturn(new BookResponse(1L, "Clean Code", "9780132350884", 2008, "Robert C. Martin"));
        mockMvc.perform(get("/api/books/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Clean Code"));
    }
}
```

A repository test against real PostgreSQL (dependencies: `org.springframework.boot:spring-boot-testcontainers`,
`org.testcontainers:junit-jupiter`, `org.testcontainers:postgresql`, all test scope):

```java norun
// src/test/java/com/example/library/book/BookRepositoryTest.java
package com.example.library.book;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.library.author.Author;
import com.example.library.author.AuthorRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

@DataJpaTest
@Testcontainers
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)   // keep our container
class BookRepositoryTest {

    @Container
    @ServiceConnection                      // Boot reads URL, user and password from the container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired BookRepository books;
    @Autowired AuthorRepository authors;

    @Test
    void findsByTitleIgnoringCase() {
        Author martin = authors.save(new Author("Robert C. Martin"));
        books.save(new Book("Clean Code", "9780132350884", 2008, martin));

        assertThat(books.findByTitleContainingIgnoreCase("clean"))
                .extracting(Book::getIsbn)
                .containsExactly("9780132350884");
    }
}
```

Run everything with `./mvnw test` (Docker must be running for the Testcontainers tests).

## Step-by-step walkthrough

1. `@WebMvcTest(BookController.class)` starts only the web layer for that controller - plus `@RestControllerAdvice`
   classes and the security filter chain. `@Import(SecurityConfig.class)` makes sure your real rules are used.
2. `@MockitoBean` puts Mockito mocks into the Spring context for every dependency outside the slice.
3. `@WithMockUser(roles = "ADMIN")` puts an authenticated user with `ROLE_ADMIN` into the security context, so you
   can test each role without real tokens.
4. `MockMvc.perform(...)` sends a request through the real `DispatcherServlet` - JSON parsing, `@Valid`, exception
   handling - without opening a port. `jsonPath` asserts on the response body.
5. `verify(bookService, never()).create(any())` proves that invalid input never reached the service.
6. The repository test uses `@DataJpaTest`, but `Replace.NONE` stops Boot from swapping in an embedded database.
   `@Container` starts PostgreSQL once for the class and `@ServiceConnection` wires its connection details into the
   `DataSource` - no properties to write.
7. AssertJ's fluent assertions (`assertThat(...).extracting(...).containsExactly(...)`) give readable failure
   messages.

## Another worked example

The first example used a fake repository. Here the thing that makes testing hard is **time**: a fine depends on
today's date, so a test that uses the real clock gives a different answer every day. Passing a `Clock` into the
service solves it, and the tests cover the boundary values.

```java
import java.time.*;

public class Main {
    static class FineService {
        private final Clock clock;
        FineService(Clock clock) { this.clock = clock; }

        int fineFor(LocalDate dueDate) {
            long lateDays = LocalDate.now(clock).toEpochDay() - dueDate.toEpochDay();
            return lateDays <= 0 ? 0 : (int) Math.min(lateDays * 5, 100);
        }
    }

    static void check(String name, int expected, int actual) {
        System.out.println((expected == actual ? "PASS " : "FAIL ") + name + " -> " + actual);
    }

    public static void main(String[] args) {
        Clock fixed = Clock.fixed(Instant.parse("2026-03-10T08:00:00Z"), ZoneOffset.UTC);
        FineService service = new FineService(fixed);
        check("due today", 0, service.fineFor(LocalDate.of(2026, 3, 10)));
        check("one day late", 5, service.fineFor(LocalDate.of(2026, 3, 9)));
        check("not due yet", 0, service.fineFor(LocalDate.of(2026, 3, 20)));
        check("capped at 100", 100, service.fineFor(LocalDate.of(2026, 1, 1)));
    }
}
```

What is new here:

* `Clock.fixed` freezes "now". In Spring you declare a `Clock` bean for production and give tests a fixed one.
* The cases sit on the **edges**: due today, one day late, far beyond the cap. That is where off-by-one bugs live.
* The output is `PASS due today -> 0`, `PASS one day late -> 5`, `PASS not due yet -> 0`,
  `PASS capped at 100 -> 100`.
* No Spring, no database: four checks that run in milliseconds, the base of the pyramid.

## Common mistakes

* **`@SpringBootTest` for everything.** Each slow full-context test adds seconds; a suite of 300 becomes a coffee break,
  and people stop running it.
* **Testing the mock.** If a test only checks that `when(...).thenReturn(x)` returns `x`, it tests Mockito.
* **No security tests.** Every role on every protected endpoint deserves an allowed and a denied test.
* **Tests that depend on order or shared data.** Each test should create what it needs; `@DataJpaTest` rolls back
  for you.
* **H2-only repository tests** for a PostgreSQL production database - dialect differences slip through.
* **Many different `@MockitoBean` combinations.** Each unique combination creates a new Spring context; reuse a
  common setup so the context cache works.

## Try it yourself

Three drills.

1. **One more edge.** Add a case to the worked example for exactly 20 days late. *Expected:* `100`, the first day the
   cap is reached.
2. **Break it on purpose.** Change `<= 0` to `< 0` and run again. *Expected:* every check still passes, because 0 days
   times 5 is 0. Then explain in one sentence whether the change matters.
3. **A security test.** In your `@WebMvcTest`, send `DELETE /api/books/1` as `@WithMockUser(roles = "USER")`.
   *Expected:* status `403`, and `verify(bookService, never()).delete(any())` passes.

A test you have never seen fail has not yet proved anything: break the code once and watch it turn red.

## Mini assignment

For your Library API write: (1) three plain unit tests for `LoanService` with Mockito - successful borrow, book
already on loan, member at the loan limit; (2) a `@WebMvcTest` for `LoanController` covering 201, 400, 401, 403 and
409; (3) a `@DataJpaTest` with Testcontainers for `findByBorrowerEmailAndReturnedAtIsNull`; (4) one
`@SpringBootTest` that logs in, borrows a book and lists the member's loans. Time each group with `./mvnw test` and
note the difference.

## Summary

* Build a test pyramid: many plain unit tests, a middle layer of slices, a few full integration tests.
* `@WebMvcTest` + `MockMvc` + `@MockitoBean` test controllers, validation, errors and security without a database.
* `@DataJpaTest` with Testcontainers and `@ServiceConnection` tests repositories against real PostgreSQL.
* `@WithMockUser` tests each role; `@MockitoBean` replaces the deprecated `@MockBean` since Boot 3.4.
* Next: packaging the Library API into a Docker image.
