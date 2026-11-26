---
id: spring-validation
title: "Validating Requests with Bean Validation"
module: spring-validation
order: 1
difficulty: intermediate
minutes: 40
language: java
prerequisites: [spring-jwt]
objectives:
  - Add spring-boot-starter-validation and annotate request DTOs with jakarta.validation constraints.
  - Trigger validation with @Valid on @RequestBody and understand MethodArgumentNotValidException.
  - Validate path and query parameters with @Validated controllers.
  - Separate input validation from business rules that need the database.
challenges: [spring-validation-ch-read-400-log]
quiz:
  - type: choice
    question: "Which annotation rejects null, \"\" and \"   \" for a String?"
    options: ["@NotNull", "@NotEmpty", "@NotBlank", "@Size(min = 0)"]
    answer: 2
    explanation: "@NotNull allows empty strings; @NotEmpty allows whitespace; @NotBlank requires at least one non-whitespace character."
  - type: choice
    question: A record has @NotBlank on title, but POST with an empty title is saved anyway. What is the most likely cause?
    options:
      - "Records do not support constraints"
      - "The @RequestBody parameter is missing @Valid"
      - "The database is case-insensitive"
      - "@NotBlank only works on entities"
    answer: 1
    explanation: Constraints are only metadata until something triggers validation - @Valid on the controller parameter.
  - type: choice
    question: Where should the rule "ISBN must be unique" be checked?
    options:
      - "Only with a @Pattern annotation"
      - "In the service (and with a unique constraint in the database), because it needs to look at existing data"
      - "In the frontend only"
      - "It cannot be checked"
    answer: 1
    explanation: Bean Validation checks the shape of one request. Uniqueness depends on the database state, so it is a business rule.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      Map<String, String> errors = new TreeMap<>();
      errors.put("title", "must not be blank");
      errors.put("isbn", "must be a valid ISBN-13");
      System.out.println(errors.size() + " " + errors.keySet());
    answer: "2 [isbn, title]"
    explanation: A TreeMap keeps keys sorted, which gives clients a stable order of field errors.
exercise:
  prompt: >
    Validate CreateBookRequest by hand, the way Bean Validation would, collecting ALL field errors into a TreeMap
    (field -> message) instead of stopping at the first one. Rules - title: not blank; isbn: after removing
    dashes, 13 digits starting with 978 or 979, message "must be a valid ISBN-13"; publishedYear: between 1450 and
    2100; authorId: not null. The starter checks only the title.
  language: java
  starter: |
    import java.util.Map;
    import java.util.TreeMap;

    public class Main {
        record CreateBookRequest(String title, String isbn, int publishedYear, Long authorId) {}

        static Map<String, String> validate(CreateBookRequest r) {
            Map<String, String> errors = new TreeMap<>();
            if (r.title() == null || r.title().isBlank()) errors.put("title", "must not be blank");
            // TODO: isbn, publishedYear and authorId
            return errors;
        }

        public static void main(String[] args) {
            CreateBookRequest[] requests = {
                    new CreateBookRequest("Clean Code", "978-0-13-235088-4", 2008, 7L),
                    new CreateBookRequest("   ", "12345", 1200, null),
                    new CreateBookRequest("Refactoring", "9790134757599", 2101, 3L)
            };
            for (int i = 0; i < requests.length; i++) {
                Map<String, String> errors = validate(requests[i]);
                System.out.println("request " + (i + 1) + ": " + (errors.isEmpty() ? "valid" : "400 " + errors));
            }
        }
    }
  expectedOutput: |
    request 1: valid
    request 2: 400 {authorId=must not be null, isbn=must be a valid ISBN-13, publishedYear=must be between 1450 and 2100, title=must not be blank}
    request 3: 400 {publishedYear=must be between 1450 and 2100}
  hint: "For the ISBN: String digits = r.isbn() == null ? \"\" : r.isbn().replace(\"-\", \"\"); then digits.matches(\"97[89]\\\\d{10}\"). Add one if-statement per rule and never return early."
  solution: |
    import java.util.Map;
    import java.util.TreeMap;

    public class Main {
        record CreateBookRequest(String title, String isbn, int publishedYear, Long authorId) {}

        static Map<String, String> validate(CreateBookRequest r) {
            Map<String, String> errors = new TreeMap<>();
            if (r.title() == null || r.title().isBlank()) errors.put("title", "must not be blank");
            String digits = r.isbn() == null ? "" : r.isbn().replace("-", "");
            if (!digits.matches("97[89]\\d{10}")) errors.put("isbn", "must be a valid ISBN-13");
            if (r.publishedYear() < 1450 || r.publishedYear() > 2100) {
                errors.put("publishedYear", "must be between 1450 and 2100");
            }
            if (r.authorId() == null) errors.put("authorId", "must not be null");
            return errors;
        }

        public static void main(String[] args) {
            CreateBookRequest[] requests = {
                    new CreateBookRequest("Clean Code", "978-0-13-235088-4", 2008, 7L),
                    new CreateBookRequest("   ", "12345", 1200, null),
                    new CreateBookRequest("Refactoring", "9790134757599", 2101, 3L)
            };
            for (int i = 0; i < requests.length; i++) {
                Map<String, String> errors = validate(requests[i]);
                System.out.println("request " + (i + 1) + ": " + (errors.isEmpty() ? "valid" : "400 " + errors));
            }
        }
    }
---

## Why it matters

Every API is a door to the outside world, and the outside world sends rubbish: empty titles, negative years,
e-mail addresses without an `@`, JSON fields with the wrong type. If bad data gets past the controller, it either
crashes deep inside your code with a confusing 500 or - worse - gets saved and corrupts reports for months.
Validating at the edge, with clear messages, protects the system and makes life easy for the frontend developer
who needs to show "ISBN must be a valid ISBN-13" next to the right field.

## The simple explanation

**Bean Validation** (the `jakarta.validation` standard, implemented by Hibernate Validator) lets you describe rules
as annotations on fields:

| Annotation | Rule |
|---|---|
| `@NotNull` | not `null` |
| `@NotBlank` | String with at least one non-space character |
| `@Size(min, max)` | length of a String or size of a collection |
| `@Min`, `@Max`, `@Positive` | number limits |
| `@Email` | looks like an e-mail address |
| `@Past`, `@Future` | dates relative to today |
| `@Pattern(regexp = ...)` | matches a regular expression |

Rules do nothing on their own. In Spring MVC you **trigger** them by writing `@Valid` in front of a
`@RequestBody` parameter. If any rule fails, Spring throws `MethodArgumentNotValidException` before your method
runs, and the default response is **400 Bad Request**. In the next module you will format that response nicely.

Two kinds of validation exist and both matter:

* **Input validation** - the shape of one request: required fields, lengths, ranges. Annotations are perfect.
* **Business validation** - rules that need context or the database: "ISBN must be unique", "a member may have
  at most three active loans". These live in the service.

## Real-world analogy

At a passport office, the clerk at the first window checks your form: every box filled, date in the right format,
photo the right size. That is input validation - fast, needs no records, and you get a list of **all** the
problems at once so you can fix them in one go. Only then does an officer check the database: "Is there already a
valid passport for this person?" That is business validation. Nobody sends a form with an empty name box to the
officer.

## Visual explanation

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

## Code example

Add the starter (it is **not** included in `spring-boot-starter-web`):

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
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/books")
@Validated                                     // enables constraints on @PathVariable / @RequestParam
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

What the client sees with Boot's defaults (before you customise it):

```text
HTTP/1.1 400
WARN  .w.s.m.s.DefaultHandlerExceptionResolver : Resolved [org.springframework.web.bind.MethodArgumentNotValidException:
  Validation failed for argument [0] in public ResponseEntity<BookResponse> BookController.create(CreateBookRequest)
  with 2 errors: [Field error in object 'createBookRequest' on field 'title': rejected value []; ... default message
  [must not be blank]] [Field error in object 'createBookRequest' on field 'publishedYear': rejected value [1200]; ...]
```

## Step-by-step walkthrough

1. `spring-boot-starter-validation` adds Hibernate Validator; without it the annotations compile but nothing checks
   them.
2. Constraints sit on the record components. They are part of the **API contract**, so they belong on the DTO, not
   only on the entity.
3. `@Pattern` accepts an ISBN-13 with or without dashes. A custom `message` replaces the default "must match ...".
4. `int publishedYear` cannot be `null`; a missing field becomes `0`, which `@Min(1450)` then rejects. Use `Integer`
   plus `@NotNull` if "missing" should get its own message.
5. `@Valid @RequestBody` triggers validation of the whole object and reports **all** violations at once.
6. `@Validated` on the class enables constraints on simple parameters. Since Spring Framework 6.1 violations on
   those raise `HandlerMethodValidationException`, also answered with 400.
7. The service handles rules that need data: duplicate ISBN (409 Conflict) and unknown author (404). The database's
   unique constraint remains as the final guard against race conditions.

## Common mistakes

* **Forgetting `@Valid`.** The single most common validation bug; see this module's challenge.
* **Missing the validation starter.** No error, no validation.
* **`@NotNull` on Strings that must have content.** Use `@NotBlank`.
* **Validating only in the frontend.** Anyone can call your API with curl. The server must validate.
* **Putting database lookups in custom constraint validators.** Possible, but it hides queries inside annotations
  and complicates testing. Prefer explicit checks in the service.
* **Nested objects not validated.** A field of another record type needs its own `@Valid` to cascade.

## Mini assignment

Add a `CreateLoanRequest(@NotNull Long bookId, @NotBlank @Email String borrowerEmail, @Future LocalDate dueDate)`
and validate `POST /api/loans`. Send five broken requests with curl - missing body, wrong JSON type (`"bookId":
"abc"`), empty e-mail, invalid e-mail, due date in the past - and record the status code and the log line for each.
Which ones are reported by Jackson and which by Bean Validation?

## Summary

* Describe input rules with `jakarta.validation.constraints` annotations on request DTOs.
* Trigger them with `@Valid` on `@RequestBody`; violations become `MethodArgumentNotValidException` and 400.
* Use `@Validated` on the controller to check path variables and request parameters.
* Rules that need the database belong in the service; database constraints are the last line of defence.
* Next: turning exceptions into consistent, helpful JSON error responses.
