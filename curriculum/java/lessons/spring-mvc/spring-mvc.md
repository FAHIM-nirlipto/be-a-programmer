---
id: spring-mvc
title: "Spring MVC: REST Controllers for the Library API"
module: spring-mvc
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [spring-boot-basics-configuration]
objectives:
  - Explain how DispatcherServlet routes a request to a controller method.
  - Build CRUD endpoints with @GetMapping, @PostMapping, @PutMapping and @DeleteMapping.
  - Read input with @PathVariable, @RequestParam and @RequestBody, using records as DTOs.
  - Return correct status codes (200, 201, 204, 404) with ResponseEntity.
challenges: [spring-mvc-ch-router, spring-mvc-ch-no-handler-404, spring-mvc-ch-request-journey]
quiz:
  - type: choice
    question: "Which annotation reads the 42 from GET /api/books/42 when the mapping is @GetMapping(\"/{id}\")?"
    options: ["@RequestParam", "@PathVariable", "@RequestBody", "@RequestHeader"]
    answer: 1
    explanation: A path variable is part of the URL path. @RequestParam reads query parameters such as ?page=2.
  - type: choice
    question: What is the most appropriate response to a successful POST /api/books that created a book?
    options:
      - "200 OK with an empty body"
      - "201 Created with a Location header pointing at the new book, and the book in the body"
      - "204 No Content"
      - "302 Found redirecting to the book list"
    answer: 1
    explanation: 201 says a resource was created; Location tells the client where it lives.
  - type: choice
    question: Why use a CreateBookRequest record instead of accepting the JPA entity in @RequestBody?
    options:
      - "Entities cannot be converted to JSON"
      - "The DTO exposes only the fields a client may send, so clients cannot set ids or internal fields, and the API stays stable when the entity changes"
      - "Records are faster to serialise"
      - "Spring MVC requires records"
    answer: 1
    explanation: Separating the API contract from the persistence model prevents mass-assignment bugs and accidental API changes.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      String path = "/api/books/42";
      String[] parts = path.split("/");
      System.out.println(parts.length + " " + parts[3]);
    answer: "4 42"
    explanation: The leading slash produces an empty first element, so the parts are "", "api", "books", "42".
  - type: output
    question: "A plain-Java model of @RequestParam(defaultValue = \"0\") int page. What does it print?"
    code: |
      Map<String, String> params = Map.of("title", "java");
      int page = Integer.parseInt(params.getOrDefault("page", "0"));
      System.out.println("page=" + page + " title=" + params.get("title"));
    answer: "page=0 title=java"
    explanation: The client sent no page parameter, so the default text "0" is used and converted to an int.
  - type: choice
    question: "BookService is a singleton that stores books in a HashMap with a plain long counter. Why is this a bug in a web application?"
    options:
      - "A singleton cannot have fields"
      - "HashMap cannot be converted to JSON"
      - "Many request threads use the same object at once, so updates can be lost or ids duplicated"
      - "Spring creates a new service for every request, so the books disappear"
    answer: 2
    explanation: There is one service instance shared by all request threads. ConcurrentHashMap and AtomicLong are made for that.
exercise:
  prompt: >
    This plain-Java BookController returns Response(status, location, body) objects like ResponseEntity does,
    but every method answers 200. Fix it: a missing book is 404, a created book is 201 with
    Location=/api/books/{newId}, a successful delete is 204, and deleting a missing book is 404.
  language: java
  starter: |
    import java.util.LinkedHashMap;
    import java.util.Map;

    public class Main {
        record Response(int status, String location, String body) {
            @Override public String toString() {
                return status + (location != null ? " Location=" + location : "") + (body != null ? " " + body : "");
            }
        }

        static class BookController {
            private final Map<Long, String> books = new LinkedHashMap<>();
            private long nextId = 1;

            BookController() {
                create("Effective Java");
                create("Clean Code");
            }

            Response findById(long id) {
                return new Response(200, null, books.get(id));
            }

            Response create(String title) {
                long id = nextId++;
                books.put(id, title);
                return new Response(200, null, title);
            }

            Response delete(long id) {
                books.remove(id);
                return new Response(200, null, null);
            }
        }

        public static void main(String[] args) {
            BookController c = new BookController();
            System.out.println("GET /api/books/1 -> " + c.findById(1));
            System.out.println("GET /api/books/9 -> " + c.findById(9));
            System.out.println("POST /api/books -> " + c.create("Refactoring"));
            System.out.println("DELETE /api/books/2 -> " + c.delete(2));
            System.out.println("DELETE /api/books/2 -> " + c.delete(2));
        }
    }
  expectedOutput: |
    GET /api/books/1 -> 200 Effective Java
    GET /api/books/9 -> 404
    POST /api/books -> 201 Location=/api/books/3 Refactoring
    DELETE /api/books/2 -> 204
    DELETE /api/books/2 -> 404
  hint: "Check books.get(id) for null before answering 200; use the value returned by books.remove(id) to choose 204 or 404; build the location as \"/api/books/\" + id."
  solution: |
    import java.util.LinkedHashMap;
    import java.util.Map;

    public class Main {
        record Response(int status, String location, String body) {
            @Override public String toString() {
                return status + (location != null ? " Location=" + location : "") + (body != null ? " " + body : "");
            }
        }

        static class BookController {
            private final Map<Long, String> books = new LinkedHashMap<>();
            private long nextId = 1;

            BookController() {
                create("Effective Java");
                create("Clean Code");
            }

            Response findById(long id) {
                String title = books.get(id);
                return title == null ? new Response(404, null, null) : new Response(200, null, title);
            }

            Response create(String title) {
                long id = nextId++;
                books.put(id, title);
                return new Response(201, "/api/books/" + id, title);
            }

            Response delete(long id) {
                return books.remove(id) == null ? new Response(404, null, null) : new Response(204, null, null);
            }
        }

        public static void main(String[] args) {
            BookController c = new BookController();
            System.out.println("GET /api/books/1 -> " + c.findById(1));
            System.out.println("GET /api/books/9 -> " + c.findById(9));
            System.out.println("POST /api/books -> " + c.create("Refactoring"));
            System.out.println("DELETE /api/books/2 -> " + c.delete(2));
            System.out.println("DELETE /api/books/2 -> " + c.delete(2));
        }
    }
---

## Why it matters

A REST API is mostly controllers: small classes that turn HTTP requests into method calls and method results into
HTTP responses. Every Spring Boot backend job involves writing them, and code reviewers look closely at the
details - the right HTTP method, the right status code, a clean request/response format. Getting these right makes
your API predictable for frontend developers and mobile apps, and it is what the rest of this stage (validation,
security, docs, tests) builds on.

## The simple explanation

Spring MVC has one entry point: the **DispatcherServlet**. Every request goes to it first. It asks its handler
mappings "who handles `GET /api/books/42`?", calls the matching controller method, and converts the result to JSON
with Jackson.

You describe the routes with annotations:

| Annotation | Meaning |
|---|---|
| `@RestController` | this class handles HTTP; return values become the response body |
| `@RequestMapping("/api/books")` | common path prefix for the class |
| `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping` | HTTP method + path for a method |
| `@PathVariable Long id` | a piece of the path, `/api/books/{id}` |
| `@RequestParam String q` | a query parameter, `?q=java` |
| `@RequestBody CreateBookRequest body` | JSON body converted into an object |
| `ResponseEntity<T>` | full control over status, headers and body |

The data shapes going in and out are **DTOs** (Data Transfer Objects). Java records are perfect DTOs: short,
immutable, and Jackson supports them.

## Real-world analogy

A large post office has one sorting desk (the DispatcherServlet). Every parcel arrives there. The clerk reads the
address and the parcel type - "letter to Books department, room 42" - and hands it to the right counter (the
controller method). The counter does the work and hands back a receipt with a stamp: "201 - registered", "404 - no
such room". The clerk never opens parcels; the counters never sort them.

## Visual explanation

```text
 HTTP  POST /api/books  {"title":"Refactoring","isbn":"978-0134757599","publishedYear":2018}
   |
   v
 DispatcherServlet --> HandlerMapping: POST + /api/books -> BookController#create
   |                   HttpMessageConverter (Jackson): JSON -> CreateBookRequest
   v
 BookController.create(request) --> BookService.create(...) --> BookResponse
   |
   v
 ResponseEntity 201, Location: /api/books/3, body BookResponse --(Jackson)--> JSON
```

## Code example

The service keeps books in memory for now; Spring Data JPA replaces it in the next module without changing the
controller.

```java norun
// src/main/java/com/example/library/book/BookDtos.java
package com.example.library.book;

public final class BookDtos {
    private BookDtos() {}

    public record CreateBookRequest(String title, String isbn, int publishedYear) {}

    public record BookResponse(Long id, String title, String isbn, int publishedYear) {}
}
```

```java norun
// src/main/java/com/example/library/book/BookService.java
package com.example.library.book;

import com.example.library.book.BookDtos.BookResponse;
import com.example.library.book.BookDtos.CreateBookRequest;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Service;

@Service
public class BookService {
    private final Map<Long, BookResponse> books = new ConcurrentHashMap<>();
    private final AtomicLong ids = new AtomicLong();

    public List<BookResponse> findAll(String titleContains) {
        List<BookResponse> result = new ArrayList<>();
        for (BookResponse b : books.values()) {
            if (titleContains == null || b.title().toLowerCase().contains(titleContains.toLowerCase())) {
                result.add(b);
            }
        }
        return result;
    }

    public Optional<BookResponse> findById(Long id) {
        return Optional.ofNullable(books.get(id));
    }

    public BookResponse create(CreateBookRequest request) {
        long id = ids.incrementAndGet();
        BookResponse book = new BookResponse(id, request.title(), request.isbn(), request.publishedYear());
        books.put(id, book);
        return book;
    }

    public Optional<BookResponse> update(Long id, CreateBookRequest request) {
        if (!books.containsKey(id)) return Optional.empty();
        BookResponse updated = new BookResponse(id, request.title(), request.isbn(), request.publishedYear());
        books.put(id, updated);
        return Optional.of(updated);
    }

    public boolean delete(Long id) {
        return books.remove(id) != null;
    }
}
```

```java norun
// src/main/java/com/example/library/book/BookController.java
package com.example.library.book;

import com.example.library.book.BookDtos.BookResponse;
import com.example.library.book.BookDtos.CreateBookRequest;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/books")
public class BookController {
    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping
    public List<BookResponse> findAll(@RequestParam(required = false) String title) {
        return bookService.findAll(title);
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookResponse> findById(@PathVariable Long id) {
        return ResponseEntity.of(bookService.findById(id));          // 200 with body, or 404
    }

    @PostMapping
    public ResponseEntity<BookResponse> create(@RequestBody CreateBookRequest request) {
        BookResponse created = bookService.create(request);
        return ResponseEntity.created(URI.create("/api/books/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<BookResponse> update(@PathVariable Long id, @RequestBody CreateBookRequest request) {
        return ResponseEntity.of(bookService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        return bookService.delete(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
```

Try it:

```bash
curl -i -X POST localhost:8080/api/books -H "Content-Type: application/json" \
     -d '{"title":"Refactoring","isbn":"978-0134757599","publishedYear":2018}'
# HTTP/1.1 201   Location: /api/books/1
curl -i localhost:8080/api/books/99        # HTTP/1.1 404
curl "localhost:8080/api/books?title=refac"
```

## Step-by-step walkthrough

1. `@RequestMapping("/api/books")` on the class prefixes every method's path. Collections are plural nouns; the
   HTTP method expresses the action - no `/createBook` URLs.
2. `findAll` uses an **optional** `@RequestParam`: `GET /api/books` returns everything, `?title=refac` filters.
3. `findById` returns `ResponseEntity.of(optional)`: 200 with the body if present, 404 if empty.
4. `create` receives JSON. Jackson builds the `CreateBookRequest` record from the body because of `@RequestBody`
   and the `Content-Type: application/json` header. The method answers **201** with a `Location` header.
5. `update` uses PUT for a full replacement of the book; the id comes from the path, never from the body.
6. `delete` returns **204 No Content** - success, nothing to send back - or 404.
7. The controller contains no business logic. It translates HTTP to method calls and back, so the service can be
   reused and tested without HTTP.
8. `ConcurrentHashMap` and `AtomicLong` are used because the singleton service is called by many request threads
   at once.

## Another worked example

The exercise is about the status a controller **sends back**. This one is about what comes **in**: query parameters
arrive as text, and Spring MVC has to decide whether they are present and convert them before your method runs. The
model below does by hand what `@RequestParam` does for a search endpoint with one required, one defaulted and one
optional parameter.

```java
import java.util.HashMap;
import java.util.Map;

public class Main {
    static Map<String, String> parse(String query) {
        Map<String, String> params = new HashMap<>();
        for (String pair : query.split("&")) {
            String[] kv = pair.split("=", 2);
            if (kv.length == 2) params.put(kv[0], kv[1]);
        }
        return params;
    }

    // GET /api/books/search
    //   @RequestParam String title                        (required)
    //   @RequestParam(defaultValue = "10") int limit      (has a default)
    //   @RequestParam(required = false) Integer year      (optional)
    static String search(String query) {
        Map<String, String> p = parse(query);
        String title = p.get("title");
        if (title == null) return "400 missing parameter 'title'";
        try {
            int limit = Integer.parseInt(p.getOrDefault("limit", "10"));
            Integer year = p.containsKey("year") ? Integer.valueOf(p.get("year")) : null;
            return "200 title=" + title + " limit=" + limit + " year=" + year;
        } catch (NumberFormatException e) {
            return "400 type mismatch " + e.getMessage();
        }
    }

    public static void main(String[] args) {
        String[] queries = {"title=java", "title=java&limit=5&year=2018", "limit=5", "title=java&limit=many"};
        for (String q : queries) {
            System.out.println("?" + q + " -> " + search(q));
        }
    }
}
```

What is new here:

* A `@RequestParam` is **required** by default. `?limit=5` has no `title`, so Spring answers 400 and never calls your
  method.
* `defaultValue = "10"` fills the gap when the client says nothing, so `limit` can safely be an `int`.
* An optional parameter needs a type that can be `null`: `Integer year`, not `int year`.
* Conversion can fail. `limit=many` is not a number, which is the client's mistake, so the answer is 400 and not 500.
* The four lines printed are `200 title=java limit=10 year=null`, `200 title=java limit=5 year=2018`,
  `400 missing parameter 'title'` and `400 type mismatch For input string: "many"`, each after its query string.

## Common mistakes

* **Forgetting `@RequestBody`.** Without it Spring tries to bind query parameters to the record and every field
  arrives `null` or `0`.
* **Returning 200 for everything.** Clients and monitoring rely on status codes. "Not found" with 200 and an error
  message in the body breaks both.
* **Exposing JPA entities directly.** Clients could send an `id` or internal fields, lazy associations explode
  during JSON writing, and every entity change becomes an API change. Use DTOs.
* **Mismatched paths.** `@RequestMapping("/api/book")` versus a request to `/api/books` gives a 404 with "No static
  resource" in Boot 3.2+. Trailing slashes are not matched by default in Spring Framework 6 either.
* **Business logic in controllers.** If a controller method has more than a few lines of `if`s, the logic belongs
  in a service.

## Try it yourself

Three short drills. Change the worked example, run it in the Playground and check your result.

1. **A bad year.** Add the query `title=java&year=abc` to the array. *Expected:* a line ending in
   `400 type mismatch For input string: "abc"`.
2. **Another default.** Add a parameter `sort` with the default value `title` and append ` sort=...` to the 200
   result. *Expected:* for `title=java` the line ends in `200 title=java limit=10 year=null sort=title`.
3. **A range check.** Answer `400 limit must be between 1 and 100` when `limit` is outside that range, then search
   with `title=java&limit=500`. *Expected:* `400 limit must be between 1 and 100`.

In the real project, test the same three requests with `curl -i` and compare the status codes with your model.

## Mini assignment

Add an `AuthorController` at `/api/authors` with list, get-by-id and create, following the same pattern and status
codes. Then add `GET /api/authors/{id}/books` that returns the books of one author (store an `authorId` in the book
DTOs for now). Test every endpoint with `curl -i` and write the status code you expected next to the one you got.

## Summary

* `DispatcherServlet` receives every request and routes it to a controller method via request mappings.
* Use `@GetMapping`/`@PostMapping`/`@PutMapping`/`@DeleteMapping`, plural resource paths, and records as DTOs.
* `@PathVariable` reads the path, `@RequestParam` the query string, `@RequestBody` the JSON body.
* Return honest status codes with `ResponseEntity`: 200, 201 + Location, 204, 404.
* Next: store the books in a real database with Spring Data JPA.
