---
title: "Spring Boot অ্যাপ্লিকেশন টেস্ট করা"
objectives:
  - সঠিক ধরনের টেস্ট বাছাই করা - সাধারণ unit test, @WebMvcTest, @DataJpaTest নাকি @SpringBootTest।
  - MockMvc ও @MockitoBean দিয়ে validation ও security সহ controller টেস্ট করা।
  - Testcontainers ও @ServiceConnection দিয়ে আসল PostgreSQL-এর বিপরীতে repository টেস্ট করা।
  - pyramid আকৃতির দ্রুত ও নির্ভরযোগ্য test suite বজায় রাখা।
quiz:
  - question: Spring Boot 3.4+-এ deprecated @MockBean-এর জায়গায় কোন annotation এসেছে?
    options: ["@Mock", "@MockitoBean", "@InjectMocks", "@SpyBean"]
    explanation: Spring Framework 6.2 নিয়ে এসেছে @MockitoBean (এবং @MockitoSpyBean); Boot 3.4 @MockBean/@SpyBean-কে deprecated করেছে।
  - question: "@DataJpaTest কী লোড করে?"
    options:
      - "controller সহ পুরো অ্যাপ্লিকেশন"
      - "শুধু JPA component - entity, repository, একটি DataSource - এবং প্রতিটি টেস্ট এমন transaction-এ চালায় যা rollback হয়ে যায়"
      - "শুধু Mockito mock"
      - "কিছুই না; এটি সাধারণ JUnit-এর জন্য"
    explanation: এটি persistence layer-এর একটি slice; আলাদা করে না বললে ডিফল্টভাবে এটি DataSource-কেও একটি embedded ডেটাবেস দিয়ে বদলে দেয়।
  - question: repository টেস্টে H2-এর বদলে Testcontainers কেন ব্যবহার করবেন?
    options:
      - "H2 স্ট্রিং রাখতে পারে না"
      - "টেস্ট তখন production-এর একই database engine-এ চলে, তাই SQL dialect, constraint ও migration হুবহু একই আচরণ করে"
      - "Testcontainers H2-এর চেয়ে দ্রুত"
      - "Spring Boot আর H2 সাপোর্ট করে না"
    explanation: compatibility mode-এও H2 PostgreSQL থেকে আলাদা। Docker-এ চলা আসল ডেটাবেস সেই পার্থক্যগুলো ধরে ফেলে।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: একটি test runner কেবল প্রতিটি test মেথডের ফলাফল গোনে।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: >
      লিস্টটি একটি spy-এর কাজ করছে: প্রতিটি কল সে রেকর্ড করে, তাই টেস্ট যাচাই করতে পারে কয়টি message পাঠানো হয়েছে এবং
      সেগুলোতে কী ছিল।
  - question: একটি টেস্ট একা চালালে pass করে, কিন্তু পুরো suite চালালে fail করে। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "JUnit টেস্ট খুব দ্রুত চালায়"
      - "টেস্টগুলো state ভাগাভাগি করে (ডেটাবেসের সারি, static field, ঘড়ি) এবং একটি আরেকটির জন্য ডেটা ফেলে যায়"
      - "AssertJ একাধিক ক্লাসে ব্যবহার করা যায় না"
      - "test ক্লাসে মেথড খুব কম"
    explanation: >
      একটি টেস্টের যা দরকার তা তাকে নিজেই তৈরি করতে হবে এবং আগে কী চলেছে তার উপর নির্ভর করা চলবে না। ক্রম-নির্ভর
      ব্যর্থতার সাধারণ কারণ হলো ভাগাভাগি করা পরিবর্তনযোগ্য state।
exercise:
  prompt: >
    নিচের ছোট test runner-টি হাতে লেখা একটি fake repository দিয়ে BookService পরীক্ষা করে - pyramid-এর সাধারণ unit test
    স্তর। একটি টেস্ট fail করে, কারণ service "978-0132350884" আর "9780132350884"-কে আলাদা ISBN ধরে। টেস্ট নয়,
    production কোড (BookService) ঠিক করুন যাতে তিনটি টেস্টই pass করে।
  hint: "create()-এর শুরুতে ISBN-কে normalise করুন: String normalized = isbn.replace(\"-\", \"\"); এবং existsByIsbn ও save দুই জায়গাতেই এটি ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

Library API-তে এখন validation, security rule, error handling, paging ও database query আছে। প্রতিটি পরিবর্তন এর যেকোনো
একটিকে নিঃশব্দে ভেঙে দিতে পারে: একটি property-র নাম বদলালে derived query অচল হয়, security rule-এর ক্রম বদলালে admin
endpoint খুলে যায়, `@Valid` বাদ পড়লে আবর্জনা ঢুকে পড়ে। Automated test-এর জোরেই পেশাদার টিম ভয় ছাড়া কোড বদলায়, আর
চাকরির ক্ষেত্রেও এটি একটি বড় সংকেত - সত্যিকারের test suite সহ একটি portfolio প্রজেক্ট সাথে সাথে চোখে পড়ে। Spring Boot
প্রতিটি স্তরের টেস্টিংয়ের জন্য টুল দেয়; দক্ষতাটা হলো সঠিকটি বেছে নেওয়া।

## সহজ ব্যাখ্যা

টেস্টগুলোকে একটি **pyramid** হিসেবে ভাবুন:

* **Unit test** (চওড়া ভিত্তি, সংখ্যায় অনেক, মিলিসেকেন্ডে চলে): সাধারণ JUnit 5 + Mockito, কোনো Spring নেই। constructor-এ
  fake বা mock পাঠিয়ে service টেস্ট করুন - constructor injection ব্যবহার করেছেন বলেই এটি সম্ভব।
* **Slice test** (মাঝখান): Spring-এর শুধু একটি layer চালু হয়।
  * `@WebMvcTest(BookController.class)` - controller, JSON, validation, exception handler ও security filter, সাথে নকল
    HTTP রিকোয়েস্ট পাঠানোর জন্য `MockMvc`। service-গুলোর জায়গায় বসে `@MockitoBean`।
  * `@DataJpaTest` - entity, repository ও ডেটাবেস; প্রতিটি টেস্ট rollback হয়ে যায়।
* **Integration test** (সরু চূড়া, সংখ্যায় কম, সেকেন্ড লাগে): `@SpringBootTest` পুরো অ্যাপ্লিকেশন চালু করে, আদর্শভাবে
  Docker-এ **Testcontainers** দিয়ে চালু করা আসল PostgreSQL সহ।

`spring-boot-starter-test`-এর ভেতরে থাকে JUnit 5, Mockito, AssertJ, Spring Test ও JSONPath। `@WithMockUser`-এর জন্য
`spring-security-test` এবং আসল ডেটাবেসের জন্য Testcontainers module-গুলো যোগ করুন।

## বাস্তব জীবনের উপমা

গাড়ি নির্মাতা স্তরে স্তরে পরীক্ষা করে। প্রতিটি বল্টু ও sensor বেঞ্চে পরীক্ষা হয় (unit test) - হাজার হাজার সস্তা, দ্রুত
যাচাই। brake system-এর মতো পুরো subsystem বাকি গাড়ি ছাড়াই একটি rig-এ পরীক্ষা হয় (slice test)। অল্প কয়েকটি পুরো গাড়ি
test track-এ চালানো হয় (integration test) - ধীর ও ব্যয়বহুল, কিন্তু subsystem-গুলোর মাঝখানের সমস্যা ধরার এটাই একমাত্র
উপায়। একটি sensor পরীক্ষা করতে কেউ পুরো গাড়ি track-এ ঘোরায় না।

## ছবিতে ব্যাখ্যা

```text
                 /\        @SpringBootTest + Testcontainers PostgreSQL     অল্প, প্রতিটি ~কয়েক সেকেন্ড
                /  \       full context, আসল HTTP বা MockMvc, Flyway migration
               /----\
              /      \     @WebMvcTest (web slice, MockMvc, @MockitoBean service)
             /        \    @DataJpaTest (JPA slice, Testcontainers দিয়ে আসল DB)
            /----------\
           /            \  সাধারণ JUnit 5 + Mockito: service, mapper, policy
          /______________\ অনেক, প্রতিটি মিলিসেকেন্ডে - Spring একেবারেই নেই
```

## কোড উদাহরণ

একটি web-slice টেস্ট - validation, error format ও security, কোনো ডেটাবেস ছাড়াই:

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

আসল PostgreSQL-এর বিপরীতে একটি repository টেস্ট (dependency: `org.springframework.boot:spring-boot-testcontainers`,
`org.testcontainers:junit-jupiter`, `org.testcontainers:postgresql`, সবগুলো test scope):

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

সবকিছু চালান `./mvnw test` দিয়ে (Testcontainers টেস্টগুলোর জন্য Docker চালু থাকতে হবে)।

## ধাপে ধাপে বিশ্লেষণ

1. `@WebMvcTest(BookController.class)` শুধু ওই controller-এর web layer চালু করে - সাথে `@RestControllerAdvice` ক্লাস এবং
   security filter chain। `@Import(SecurityConfig.class)` নিশ্চিত করে যে আপনার আসল rule-গুলো ব্যবহার হচ্ছে।
2. `@MockitoBean` slice-এর বাইরের প্রতিটি dependency-র জন্য Spring context-এ Mockito mock বসায়।
3. `@WithMockUser(roles = "ADMIN")` security context-এ `ROLE_ADMIN` সহ একজন authenticated user বসায়, তাই আসল token ছাড়াই
   প্রতিটি role টেস্ট করা যায়।
4. `MockMvc.perform(...)` কোনো port না খুলেই আসল `DispatcherServlet`-এর ভেতর দিয়ে রিকোয়েস্ট পাঠায় - JSON parsing,
   `@Valid`, exception handling সহ। `jsonPath` response body যাচাই করে।
5. `verify(bookService, never()).create(any())` প্রমাণ করে যে অবৈধ ইনপুট service পর্যন্ত পৌঁছায়ইনি।
6. repository টেস্ট `@DataJpaTest` ব্যবহার করে, তবে `Replace.NONE` Boot-কে embedded ডেটাবেস বসাতে বাধা দেয়। `@Container`
   ক্লাসের জন্য একবার PostgreSQL চালু করে, আর `@ServiceConnection` তার connection-এর তথ্য `DataSource`-এ জুড়ে দেয় - কোনো
   property লিখতে হয় না।
7. AssertJ-এর fluent assertion (`assertThat(...).extracting(...).containsExactly(...)`) পড়ার মতো failure message দেয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি fake repository ব্যবহার করা হয়েছে। এবার যে জিনিস টেস্ট করা কঠিন করে তোলে তা হলো **সময়**: জরিমানা
আজকের তারিখের উপর নির্ভর করে, তাই আসল ঘড়ি ব্যবহার করা টেস্ট প্রতিদিন আলাদা উত্তর দেয়। service-এ একটি `Clock` পাঠিয়ে
দিলেই সমস্যার সমাধান, আর টেস্টগুলো সীমানার মানগুলো যাচাই করে।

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

এখানে নতুন যা আছে:

* `Clock.fixed` "এখন"-কে স্থির করে দেয়। Spring-এ production-এর জন্য একটি `Clock` bean ঘোষণা করেন এবং টেস্টে দেন স্থির
  একটি।
* কেসগুলো বসানো হয়েছে **কিনারায়**: আজই জমা দেওয়ার দিন, একদিন দেরি, সীমার অনেক বাইরে। off-by-one বাগ ঠিক সেখানেই লুকিয়ে
  থাকে।
* আউটপুট `PASS due today -> 0`, `PASS one day late -> 5`, `PASS not due yet -> 0`,
  `PASS capped at 100 -> 100`।
* Spring নেই, ডেটাবেস নেই: মিলিসেকেন্ডে চলা চারটি যাচাই - pyramid-এর ভিত্তি।

## সাধারণ ভুলগুলো

* **সবকিছুতে `@SpringBootTest`।** প্রতিটি ধীর full-context টেস্ট কয়েক সেকেন্ড যোগ করে; 300টির suite হয়ে যায় চা-বিরতির
  সমান, আর মানুষ সেটি চালানো বন্ধ করে দেয়।
* **mock-কেই টেস্ট করা।** কোনো টেস্ট যদি শুধু যাচাই করে যে `when(...).thenReturn(x)` `x` ফেরত দেয়, তাহলে সেটি Mockito-কে
  টেস্ট করছে।
* **কোনো security টেস্ট না থাকা।** প্রতিটি সুরক্ষিত endpoint-এ প্রতিটি role-এর একটি অনুমোদিত ও একটি প্রত্যাখ্যাত টেস্ট
  প্রাপ্য।
* **ক্রম বা ভাগাভাগি করা ডেটার উপর নির্ভরশীল টেস্ট।** প্রতিটি টেস্টের যা দরকার তা নিজেই তৈরি করবে; `@DataJpaTest` আপনার
  হয়ে rollback করে দেয়।
* **PostgreSQL production ডেটাবেসের জন্য শুধু H2-ভিত্তিক repository টেস্ট** - dialect-এর পার্থক্য ফাঁক গলে বেরিয়ে যায়।
* **`@MockitoBean`-এর অনেক রকম সমন্বয়।** প্রতিটি আলাদা সমন্বয় নতুন একটি Spring context তৈরি করে; একটি সাধারণ setup
  পুনরায় ব্যবহার করুন যাতে context cache কাজ করে।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন।

1. **আরও একটি কিনারা।** উপরের উদাহরণে ঠিক 20 দিন দেরির একটি কেস যোগ করুন। *প্রত্যাশিত:* `100`, সীমায় পৌঁছানোর প্রথম দিন।
2. **ইচ্ছে করে ভাঙুন।** `<= 0` বদলে `< 0` করে আবার চালান। *প্রত্যাশিত:* সব যাচাই তবুও pass করে, কারণ 0 দিন গুণ 5 হলো
   0। তারপর এক বাক্যে ব্যাখ্যা করুন পরিবর্তনটির কোনো প্রভাব আছে কি না।
3. **একটি security টেস্ট।** আপনার `@WebMvcTest`-এ `@WithMockUser(roles = "USER")` হিসেবে `DELETE /api/books/1` পাঠান।
   *প্রত্যাশিত:* status `403`, এবং `verify(bookService, never()).delete(any())` pass করে।

যে টেস্টকে কখনো fail হতে দেখেননি সেটি এখনো কিছু প্রমাণ করেনি: কোড একবার ভেঙে দিন এবং টেস্টটিকে লাল হতে দেখুন।

## ছোট অ্যাসাইনমেন্ট

আপনার Library API-র জন্য লিখুন: (1) Mockito দিয়ে `LoanService`-এর তিনটি সাধারণ unit test - সফল ধার, বই আগেই ধারে, সদস্য
loan limit-এ পৌঁছে গেছে; (2) `LoanController`-এর একটি `@WebMvcTest`, যা 201, 400, 401, 403 ও 409 কভার করে;
(3) `findByBorrowerEmailAndReturnedAtIsNull`-এর জন্য Testcontainers সহ একটি `@DataJpaTest`; (4) একটি `@SpringBootTest`, যা
লগইন করে, একটি বই ধার নেয় এবং সদস্যের loan-গুলোর তালিকা আনে। `./mvnw test` দিয়ে প্রতিটি দলের সময় মাপুন এবং পার্থক্যটা
লিখে রাখুন।

## সারসংক্ষেপ

* একটি test pyramid বানান: অনেক সাধারণ unit test, মাঝে slice-এর একটি স্তর, অল্প কয়েকটি পূর্ণ integration test।
* `@WebMvcTest` + `MockMvc` + `@MockitoBean` ডেটাবেস ছাড়াই controller, validation, error ও security টেস্ট করে।
* Testcontainers ও `@ServiceConnection` সহ `@DataJpaTest` আসল PostgreSQL-এর বিপরীতে repository টেস্ট করে।
* `@WithMockUser` প্রতিটি role টেস্ট করে; Boot 3.4 থেকে deprecated `@MockBean`-এর জায়গা নিয়েছে `@MockitoBean`।
* এরপর: Library API-কে একটি Docker image-এ প্যাকেজ করা।
