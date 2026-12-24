---
title: "Bean Validation দিয়ে রিকোয়েস্ট যাচাই"
objectives:
  - spring-boot-starter-validation যোগ করা এবং request DTO তে jakarta.validation constraint বসানো।
  - "@RequestBody তে @Valid দিয়ে validation চালু করা এবং MethodArgumentNotValidException বোঝা।"
  - method parameter এ constraint দিয়ে path ও query parameter যাচাই করা, এবং @Validated কী বদলায় তা জানা।
  - ইনপুট validation কে ডেটাবেস-নির্ভর business rule থেকে আলাদা করা।
quiz:
  - question: "কোন annotation একটি String এর জন্য null, \"\" এবং \"   \" তিনটিই প্রত্যাখ্যান করে?"
    options: ["@NotNull", "@NotEmpty", "@NotBlank", "@Size(min = 0)"]
    explanation: "@NotNull খালি string অনুমোদন করে; @NotEmpty শুধু ফাঁকা জায়গা অনুমোদন করে; @NotBlank অন্তত একটি non-whitespace অক্ষর চায়।"
  - question: একটি record এর title এ @NotBlank আছে, তবু খালি title সহ POST save হয়ে যায়। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "record constraint সমর্থন করে না"
      - "@RequestBody parameter এ @Valid নেই"
      - "ডেটাবেস case-insensitive"
      - "@NotBlank শুধু entity তে কাজ করে"
    explanation: কিছু একটা validation চালু না করা পর্যন্ত constraint শুধুই metadata - সেটি controller parameter এর @Valid।
  - question: "\"ISBN অবশ্যই unique হবে\" rule টি কোথায় যাচাই করা উচিত?"
    options:
      - "শুধু একটি @Pattern annotation দিয়ে"
      - "service এ (এবং ডেটাবেসে unique constraint দিয়ে), কারণ বিদ্যমান ডেটা দেখতে হয়"
      - "শুধু frontend এ"
      - "এটি যাচাই করা যায় না"
    explanation: Bean Validation একটি রিকোয়েস্টের আকৃতি যাচাই করে। uniqueness ডেটাবেসের অবস্থার উপর নির্ভর করে, তাই এটি business rule।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: TreeMap key গুলো সাজানো রাখে, ফলে ক্লায়েন্ট field error গুলো স্থির ক্রমে পায়।
  - question: "error গুলো putIfAbsent দিয়ে একটি TreeMap এ জমা হয়। এটি কী প্রিন্ট করে?"
    explanation: putIfAbsent একটি field এর প্রথম message টি রাখে, আর TreeMap field গুলো সাজানো ক্রমে প্রিন্ট করে।
  - question: "একই নতুন ISBN সহ দুটি রিকোয়েস্ট একই মুহূর্তে এলো এবং দুটিই existsByIsbn পাস করল। ডুপ্লিকেট row কে আটকায়?"
    options:
      - "ডেটাবেসের unique constraint"
      - "request body তে @Valid"
      - "@Pattern annotation"
      - "কোনো কিছুই আটকাতে পারে না"
    explanation: service এর যাচাই অন্য রিকোয়েস্টের সাথে race করতে পারে। ডেটাবেস constraint প্রতিটি insert এ একে একে প্রয়োগ হয়।
exercise:
  prompt: >
    CreateBookRequest কে হাতে যাচাই করুন, Bean Validation যেভাবে করত সেভাবে, প্রথম ভুলে না থেমে সব field error একটি
    TreeMap (field -> message) এ জমা করুন। Rule - title: ফাঁকা নয়; isbn: dash সরানোর পর 978 বা 979 দিয়ে শুরু হওয়া 13টি
    অঙ্ক, message "must be a valid ISBN-13"; publishedYear: 1450 থেকে 2100 এর মধ্যে; authorId: null নয়। starter কোডটি
    শুধু title যাচাই করে।
  hint: "ISBN এর জন্য: String digits = r.isbn() == null ? \"\" : r.isbn().replace(\"-\", \"\"); তারপর digits.matches(\"97[89]\\\\d{10}\")। প্রতিটি rule এর জন্য একটি করে if যোগ করুন এবং আগেভাগে return করবেন না।"
---

## কেন এটা গুরুত্বপূর্ণ

প্রতিটি API বাইরের জগতের দিকে একটি দরজা, আর বাইরের জগৎ আবর্জনা পাঠায়: খালি title, ঋণাত্মক সাল, `@` ছাড়া e-mail ঠিকানা,
ভুল type এর JSON field। খারাপ ডেটা controller পেরোলে হয় আপনার কোডের গভীরে বিভ্রান্তিকর 500 দিয়ে ভেঙে পড়ে, নয়তো - আরও
খারাপ - save হয়ে মাসের পর মাস report নষ্ট করে। প্রান্তেই পরিষ্কার message দিয়ে যাচাই করলে সিস্টেম রক্ষা পায়, আর যে frontend
developer কে সঠিক field এর পাশে "ISBN must be a valid ISBN-13" দেখাতে হবে তার কাজ সহজ হয়।

## সহজ ব্যাখ্যা

**Bean Validation** (`jakarta.validation` standard, যার implementation Hibernate Validator) field এর উপর annotation হিসেবে
rule বর্ণনা করতে দেয়:

| Annotation | Rule |
|---|---|
| `@NotNull` | `null` নয় |
| `@NotBlank` | অন্তত একটি non-space অক্ষর সহ String |
| `@Size(min, max)` | String এর দৈর্ঘ্য বা collection এর আকার |
| `@Min`, `@Max`, `@Positive` | সংখ্যার সীমা |
| `@Email` | দেখতে e-mail ঠিকানার মতো |
| `@Past`, `@Future` | আজকের সাপেক্ষে তারিখ |
| `@Pattern(regexp = ...)` | একটি regular expression এর সাথে মেলে |

rule নিজে থেকে কিছু করে না। Spring MVC তে `@RequestBody` parameter এর আগে `@Valid` লিখে সেগুলো **চালু** করেন। কোনো rule
ব্যর্থ হলে আপনার method চলার আগেই Spring `MethodArgumentNotValidException` ছোড়ে, আর ডিফল্ট response **400 Bad Request**।
পরের মডিউলে সেই response টি সুন্দর করে সাজাবেন।

validation দুই ধরনের এবং দুটোই দরকার:

* **ইনপুট validation** - একটি রিকোয়েস্টের আকৃতি: বাধ্যতামূলক field, দৈর্ঘ্য, সীমা। annotation এর জন্য আদর্শ।
* **Business validation** - প্রসঙ্গ বা ডেটাবেস লাগে এমন rule: "ISBN unique হতে হবে", "একজন সদস্যের সর্বোচ্চ তিনটি সক্রিয়
  loan থাকতে পারে"। এগুলোর জায়গা service।

## বাস্তব জীবনের উপমা

পাসপোর্ট অফিসে প্রথম কাউন্টারের কর্মচারী আপনার ফর্ম দেখেন: প্রতিটি ঘর পূরণ করা, তারিখ সঠিক format এ, ছবির মাপ ঠিক। এটি
ইনপুট validation - দ্রুত, কোনো রেকর্ড লাগে না, আর আপনি **সব** সমস্যার তালিকা একবারে পান যাতে একবারেই ঠিক করতে পারেন। তারপরই
একজন কর্মকর্তা ডেটাবেস দেখেন: "এই ব্যক্তির কি আগে থেকে বৈধ পাসপোর্ট আছে?" এটি business validation। নামের ঘর খালি রাখা ফর্ম
কেউ কর্মকর্তার কাছে পাঠায় না।

## ছবিতে ব্যাখ্যা

```text
 POST /api/books {"title":"","isbn":"12345","publishedYear":1200}
        |
        v
 Jackson: JSON -> CreateBookRequest          (wrong JSON type -> HttpMessageNotReadableException -> 400)
        |
        v
 @Valid: Hibernate Validator checks constraints
        |-- violations? --> MethodArgumentNotValidException --> 400 + field errors
        v
 BookController.create()  -> BookService.create()
                                 |-- isbn already exists? --> DuplicateIsbnException --> 409
                                 v
                              repository.save()          (DB constraints = last line of defence)
```

## কোড উদাহরণ

starter টি যোগ করুন (এটি `spring-boot-starter-web` এ **নেই**):

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
</dependency>
```

```java norun
// src/main/java/com/example/library/book/CreateBookRequest.java
package com.example.library.book;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateBookRequest(
        @NotBlank @Size(max = 200)
        String title,

        @NotBlank
        @Pattern(regexp = "97[89]-?(\\d-?){9}\\d", message = "must be a valid ISBN-13")
        String isbn,

        @Min(1450) @Max(2100)
        int publishedYear,

        @NotNull
        Long authorId) {
}
```

```java norun
// src/main/java/com/example/library/book/BookController.java (excerpt)
package com.example.library.book;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/books")
public class BookController {
    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @PostMapping
    public ResponseEntity<BookResponse> create(@Valid @RequestBody CreateBookRequest request) {
        BookResponse created = bookService.create(request);
        return ResponseEntity.created(URI.create("/api/books/" + created.id())).body(created);
    }

    @GetMapping("/published-after/{year}")
    public List<BookResponse> publishedAfter(@PathVariable @Min(1450) @Max(2100) int year) {
        return bookService.publishedAfter(year);
    }
}
```

```java norun
// src/main/java/com/example/library/book/BookService.java (excerpt) - business validation
@Transactional
public BookResponse create(CreateBookRequest request) {
    String isbn = request.isbn().replace("-", "");
    if (bookRepository.existsByIsbn(isbn)) {
        throw new DuplicateIsbnException(isbn);                 // mapped to 409 in the next module
    }
    Author author = authorRepository.findById(request.authorId())
            .orElseThrow(() -> new AuthorNotFoundException(request.authorId()));   // 404
    Book saved = bookRepository.save(new Book(request.title().trim(), isbn, request.publishedYear(), author));
    return BookResponse.from(saved);
}
```

Boot এর ডিফল্টে (আপনি customize করার আগে) ক্লায়েন্ট যা দেখে:

```text
HTTP/1.1 400
WARN  .w.s.m.s.DefaultHandlerExceptionResolver : Resolved [org.springframework.web.bind.MethodArgumentNotValidException:
  Validation failed for argument [0] in public ResponseEntity<BookResponse> BookController.create(CreateBookRequest)
  with 2 errors: [Field error in object 'createBookRequest' on field 'title': rejected value []; ... default message
  [must not be blank]] [Field error in object 'createBookRequest' on field 'publishedYear': rejected value [1200]; ...]
```

## ধাপে ধাপে বিশ্লেষণ

1. `spring-boot-starter-validation` Hibernate Validator যোগ করে; এটি ছাড়া annotation গুলো compile হয় কিন্তু কিছুই সেগুলো
   যাচাই করে না।
2. constraint বসে record component এর উপর। এগুলো **API contract** এর অংশ, তাই শুধু entity নয়, DTO তে থাকা উচিত।
3. `@Pattern` dash সহ বা ছাড়া ISBN-13 গ্রহণ করে। নিজের `message` ডিফল্ট "must match ..." এর জায়গা নেয়।
4. `int publishedYear` `null` হতে পারে না; অনুপস্থিত field হয়ে যায় `0`, যা তখন `@Min(1450)` প্রত্যাখ্যান করে। "অনুপস্থিত" এর
   আলাদা message চাইলে `Integer` ও `@NotNull` ব্যবহার করুন।
5. `@Valid @RequestBody` পুরো object এর validation চালু করে এবং **সব** violation একবারে জানায়।
6. `@PathVariable @Min(1450) int year` এর মতো সাধারণ parameter এর constraint এর জন্য বাড়তি annotation লাগে না: Spring
   Framework 6.1 থেকে MVC নিজেই সেগুলো যাচাই করে, আর violation এ `HandlerMethodValidationException` ওঠে, তার উত্তরও 400।
   controller ক্লাসে `@Validated` **দেবেন না**। তাতে পুরোনো proxy-ভিত্তিক validation চালু হয়, যা
   `ConstraintViolationException` ছোড়ে - আপনি না সামলালে 500।
7. ডেটা লাগে এমন rule সামলায় service: ডুপ্লিকেট ISBN (409 Conflict) ও অজানা author (404)। race condition এর বিরুদ্ধে শেষ
   প্রহরী থাকে ডেটাবেসের unique constraint।

## আরেকটি উদাহরণ

exercise টি field error জমা করে। আসল endpoint এর এরপর একটি **দ্বিতীয় ধাপ** থাকে: যে rule গুলোর জন্য সংরক্ষিত ডেটা লাগে। এই
মডেলটি সেই ক্রমে একটি loan রিকোয়েস্ট যাচাই করে এবং কোন ব্যর্থতার কোন status প্রাপ্য তা দেখায়।

```java
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;

public class Main {
    record LoanRequest(Long bookId, String email) {}

    static final Set<Long> BOOKS = Set.of(1L, 2L, 3L, 4L);
    static final Set<Long> ON_LOAN = Set.of(2L);
    static final Map<String, Integer> ACTIVE_LOANS = Map.of("mitu@lib.org", 3);

    static Map<String, String> checkInput(LoanRequest r) {
        Map<String, String> errors = new TreeMap<>();
        if (r.bookId() == null) errors.put("bookId", "must not be null");
        if (r.email() == null || r.email().isBlank()) errors.put("email", "must not be blank");
        else if (!r.email().contains("@")) errors.put("email", "must be a well-formed email address");
        return errors;
    }

    static String create(LoanRequest r) {
        Map<String, String> errors = checkInput(r);            // stage 1: no database needed
        if (!errors.isEmpty()) return "400 " + errors;
        if (!BOOKS.contains(r.bookId())) return "404 book not found";      // stage 2: needs data
        if (ON_LOAN.contains(r.bookId())) return "409 book already on loan";
        if (ACTIVE_LOANS.getOrDefault(r.email(), 0) >= 3) return "409 loan limit reached";
        return "201 created";
    }

    public static void main(String[] args) {
        LoanRequest[] requests = {
                new LoanRequest(null, "  "), new LoanRequest(99L, "karim"),
                new LoanRequest(99L, "karim@lib.org"), new LoanRequest(2L, "karim@lib.org"),
                new LoanRequest(3L, "mitu@lib.org"), new LoanRequest(3L, "karim@lib.org")};
        for (LoanRequest r : requests) {
            System.out.println(r.bookId() + " '" + r.email() + "' -> " + create(r));
        }
    }
}
```

এখানে নতুন যা আছে:

* **ধাপ 1** শুধু রিকোয়েস্টটি দেখে। তার সব error একসাথে জমা হয় এবং একটি 400 দিয়ে উত্তর দেওয়া হয়।
* **ধাপ 2** চলে শুধু ইনপুট সুগঠিত হলে, আর প্রথম ভাঙা rule এই থামে: অজানা বই 404, আগে থেকে loan এ থাকা বই বা তিনটি loan এর
  সীমায় পৌঁছানো সদস্য 409।
* বই `99` ও e-mail `karim` সহ রিকোয়েস্টটি পায় 400, 404 নয় - যে রিকোয়েস্ট সুগঠিতই নয় তার জন্য ডেটাবেসকে প্রশ্ন করার মানে
  নেই।
* ছয়টি রিকোয়েস্টের status হলো `400`, `400`, `404`, `409`, `409` এবং `201`।

## সাধারণ ভুলগুলো

* **`@Valid` ভুলে যাওয়া।** সবচেয়ে সাধারণ validation বাগ; এই মডিউলের চ্যালেঞ্জটি দেখুন।
* **validation starter না থাকা।** কোনো error নেই, কোনো validation ও নেই।
* **content থাকা আবশ্যক এমন String এ `@NotNull`।** `@NotBlank` ব্যবহার করুন।
* **শুধু frontend এ যাচাই।** যে কেউ curl দিয়ে আপনার API কল করতে পারে। সার্ভারকে অবশ্যই যাচাই করতে হবে।
* **custom constraint validator এ ডেটাবেস lookup রাখা।** সম্ভব, কিন্তু query গুলো annotation এর আড়ালে লুকায় এবং testing জটিল
  করে। service এ স্পষ্ট যাচাই ভালো।
* **nested object যাচাই না হওয়া।** অন্য record type এর field এ cascade করতে তার নিজের `@Valid` লাগে।

## নিজে চেষ্টা করুন

উপরের উদাহরণ নিয়ে তিনটি ছোট অনুশীলন।

1. **শুধু একটি error।** `new LoanRequest(null, "karim@lib.org")` পাঠান। *প্রত্যাশিত:* `400 {bookId=must not be null}`।
2. **ধাপের ক্রম।** `karim` e-mail সহ বই `2` (আগে থেকে loan এ) পাঠান। *প্রত্যাশিত:*
   `400 {email=must be a well-formed email address}`, 409 নয়।
3. **নতুন ইনপুট rule।** 1 থেকে 30 এর মধ্যে থাকতে হবে এমন `int days` field যোগ করুন, বিদ্যমান রিকোয়েস্টগুলোতে `14` দিন, আর
   `days = 90` সহ একটি বাকি সব দিক থেকে বৈধ রিকোয়েস্ট পাঠান। *প্রত্যাশিত:* `400 {days=must be between 1 and 30}`।

প্রতিটি rule এর জন্য একটি প্রশ্ন করুন: শুধু এই রিকোয়েস্ট দেখেই কি সিদ্ধান্ত নেওয়া যায়? উত্তরই বলে দেয় rule টির জায়গা কোথায়।

## ছোট অ্যাসাইনমেন্ট

`CreateLoanRequest(@NotNull Long bookId, @NotBlank @Email String borrowerEmail, @Future LocalDate dueDate)` যোগ করুন এবং
`POST /api/loans` যাচাই করুন। curl দিয়ে পাঁচটি ভাঙা রিকোয়েস্ট পাঠান - body নেই, ভুল JSON type (`"bookId": "abc"`), খালি
e-mail, অবৈধ e-mail, অতীতের due date - আর প্রতিটির status code ও log লাইন লিখে রাখুন। কোনগুলো Jackson জানায় আর কোনগুলো Bean
Validation?

## সারসংক্ষেপ

* request DTO তে `jakarta.validation.constraints` annotation দিয়ে ইনপুট rule বর্ণনা করুন।
* `@RequestBody` তে `@Valid` দিয়ে সেগুলো চালু করুন; violation হয় `MethodArgumentNotValidException` ও 400।
* path variable ও request parameter এ সরাসরি constraint বসান; controller ক্লাসে `@Validated` দেবেন না।
* ডেটাবেস লাগে এমন rule এর জায়গা service; ডেটাবেস constraint শেষ প্রতিরক্ষা।
* এরপর: exception কে সামঞ্জস্যপূর্ণ, সহায়ক JSON error response এ রূপান্তর।
