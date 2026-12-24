---
title: "Spring MVC: Library API এর জন্য REST Controller"
objectives:
  - DispatcherServlet কীভাবে একটি রিকোয়েস্টকে controller method এ পাঠায় তা ব্যাখ্যা করা।
  - "@GetMapping, @PostMapping, @PutMapping ও @DeleteMapping দিয়ে CRUD endpoint তৈরি করা।"
  - record কে DTO হিসেবে ব্যবহার করে @PathVariable, @RequestParam ও @RequestBody দিয়ে ইনপুট পড়া।
  - ResponseEntity দিয়ে সঠিক status code (200, 201, 204, 404) রিটার্ন করা।
quiz:
  - question: "mapping যখন @GetMapping(\"/{id}\"), তখন GET /api/books/42 থেকে 42 কোন annotation পড়ে?"
    options: ["@RequestParam", "@PathVariable", "@RequestBody", "@RequestHeader"]
    explanation: path variable URL path এর অংশ। @RequestParam পড়ে ?page=2 এর মতো query parameter।
  - question: বই তৈরি করা একটি সফল POST /api/books এর সবচেয়ে উপযুক্ত response কোনটি?
    options:
      - "খালি body সহ 200 OK"
      - "201 Created, নতুন বইটির দিকে নির্দেশ করা Location header সহ, এবং body তে বইটি"
      - "204 No Content"
      - "302 Found দিয়ে বইয়ের লিস্টে redirect"
    explanation: 201 জানায় একটি resource তৈরি হয়েছে; Location ক্লায়েন্টকে বলে সেটি কোথায় আছে।
  - question: "@RequestBody তে JPA entity না নিয়ে CreateBookRequest record কেন ব্যবহার করা হয়?"
    options:
      - "entity কে JSON বানানো যায় না"
      - "DTO শুধু সেই field গুলোই প্রকাশ করে যা ক্লায়েন্ট পাঠাতে পারে, তাই ক্লায়েন্ট id বা ভেতরের field সেট করতে পারে না, আর entity বদলালেও API স্থির থাকে"
      - "record দ্রুত serialise হয়"
      - "Spring MVC তে record বাধ্যতামূলক"
    explanation: API contract কে persistence model থেকে আলাদা রাখলে mass-assignment বাগ এবং অনিচ্ছাকৃত API পরিবর্তন ঠেকানো যায়।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: শুরুর slash একটি খালি প্রথম element তৈরি করে, তাই অংশগুলো হলো "", "api", "books", "42"।
  - question: "@RequestParam(defaultValue = \"0\") int page এর একটি সাধারণ জাভা মডেল। এটি কী প্রিন্ট করে?"
    explanation: ক্লায়েন্ট কোনো page parameter পাঠায়নি, তাই ডিফল্ট টেক্সট "0" ব্যবহার হয় এবং int এ রূপান্তরিত হয়।
  - question: "BookService একটি singleton, যা সাধারণ long কাউন্টার সহ একটি HashMap এ বই রাখে। web application এ এটি বাগ কেন?"
    options:
      - "singleton এ কোনো field থাকতে পারে না"
      - "HashMap কে JSON বানানো যায় না"
      - "অনেক request thread একই সময়ে একই object ব্যবহার করে, তাই update হারাতে পারে বা id ডুপ্লিকেট হতে পারে"
      - "Spring প্রতিটি রিকোয়েস্টে নতুন service বানায়, তাই বইগুলো হারিয়ে যায়"
    explanation: সব request thread একটি মাত্র service instance ভাগ করে নেয়। ConcurrentHashMap ও AtomicLong ঠিক এই কাজের জন্য।
exercise:
  prompt: >
    এই সাধারণ জাভা BookController টি ResponseEntity এর মতো Response(status, location, body) object রিটার্ন করে, কিন্তু
    প্রতিটি method 200 দেয়। ঠিক করুন: বই না থাকলে 404, বই তৈরি হলে Location=/api/books/{newId} সহ 201, সফল delete এ 204,
    আর না-থাকা বই delete করলে 404।
  hint: "200 দেওয়ার আগে books.get(id) null কিনা যাচাই করুন; 204 না 404 তা ঠিক করতে books.remove(id) এর রিটার্ন করা মান ব্যবহার করুন; location বানান \"/api/books/\" + id দিয়ে।"
---

## কেন এটা গুরুত্বপূর্ণ

REST API এর বেশিরভাগটাই হলো controller: ছোট ছোট ক্লাস, যেগুলো HTTP রিকোয়েস্টকে method call এ এবং method এর ফলাফলকে
HTTP response এ রূপান্তর করে। প্রতিটি Spring Boot backend চাকরিতে এগুলো লিখতে হয়, আর code reviewer রা খুঁটিনাটি মন
দিয়ে দেখেন - সঠিক HTTP method, সঠিক status code, পরিচ্ছন্ন request/response format। এগুলো ঠিকঠাক হলে frontend developer
ও mobile অ্যাপের কাছে আপনার API অনুমানযোগ্য হয়, আর এই stage এর বাকি অংশ (validation, security, docs, test) এর উপরেই
গড়ে ওঠে।

## সহজ ব্যাখ্যা

Spring MVC এর প্রবেশদ্বার একটিই: **DispatcherServlet**। প্রতিটি রিকোয়েস্ট প্রথমে এর কাছে যায়। সে তার handler mapping
গুলোকে জিজ্ঞেস করে "`GET /api/books/42` কে সামলায়?", মিলে যাওয়া controller method টি কল করে এবং Jackson দিয়ে ফলাফলকে
JSON বানায়।

route গুলো আপনি annotation দিয়ে বর্ণনা করেন:

| Annotation | অর্থ |
|---|---|
| `@RestController` | এই ক্লাস HTTP সামলায়; রিটার্ন মান response body হয় |
| `@RequestMapping("/api/books")` | ক্লাসের জন্য সাধারণ path prefix |
| `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping` | একটি method এর HTTP method + path |
| `@PathVariable Long id` | path এর একটি অংশ, `/api/books/{id}` |
| `@RequestParam String q` | একটি query parameter, `?q=java` |
| `@RequestBody CreateBookRequest body` | JSON body থেকে রূপান্তরিত object |
| `ResponseEntity<T>` | status, header ও body এর উপর পূর্ণ নিয়ন্ত্রণ |

যে আকৃতির ডেটা ভেতরে আসে ও বাইরে যায় সেগুলো হলো **DTO** (Data Transfer Object)। জাভার record DTO হিসেবে চমৎকার: ছোট,
immutable, আর Jackson এগুলো সমর্থন করে।

## বাস্তব জীবনের উপমা

একটি বড় পোস্ট অফিসে একটি বাছাই ডেস্ক থাকে (DispatcherServlet)। প্রতিটি পার্সেল সেখানে আসে। কর্মচারী ঠিকানা ও পার্সেলের
ধরন পড়েন - "Books বিভাগের চিঠি, রুম 42" - এবং সঠিক কাউন্টারে (controller method) দিয়ে দেন। কাউন্টার কাজটি করে সিলসহ
রসিদ ফেরত দেয়: "201 - নথিভুক্ত", "404 - এমন কোনো রুম নেই"। বাছাই ডেস্ক কখনো পার্সেল খোলে না; কাউন্টার কখনো বাছাই করে
না।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

আপাতত service টি বইগুলো memory তে রাখে; পরের মডিউলে Spring Data JPA controller না বদলেই এর জায়গা নেবে।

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

চেষ্টা করে দেখুন:

```bash
curl -i -X POST localhost:8080/api/books -H "Content-Type: application/json" \
     -d '{"title":"Refactoring","isbn":"978-0134757599","publishedYear":2018}'
# HTTP/1.1 201   Location: /api/books/1
curl -i localhost:8080/api/books/99        # HTTP/1.1 404
curl "localhost:8080/api/books?title=refac"
```

## ধাপে ধাপে বিশ্লেষণ

1. ক্লাসের উপর `@RequestMapping("/api/books")` প্রতিটি method এর path এর শুরুতে যোগ হয়। collection এর নাম হয় plural noun;
   কাজটি প্রকাশ করে HTTP method - `/createBook` ধরনের URL নয়।
2. `findAll` একটি **ঐচ্ছিক** `@RequestParam` ব্যবহার করে: `GET /api/books` সবকিছু দেয়, `?title=refac` ফিল্টার করে।
3. `findById` রিটার্ন করে `ResponseEntity.of(optional)`: থাকলে body সহ 200, খালি হলে 404।
4. `create` JSON গ্রহণ করে। `@RequestBody` এবং `Content-Type: application/json` header এর কারণে Jackson body থেকে
   `CreateBookRequest` record বানায়। method টি `Location` header সহ **201** দেয়।
5. `update` বইটি পুরোপুরি প্রতিস্থাপনের জন্য PUT ব্যবহার করে; id আসে path থেকে, body থেকে কখনো নয়।
6. `delete` রিটার্ন করে **204 No Content** - সফল, ফেরত পাঠানোর কিছু নেই - অথবা 404।
7. controller এ কোনো business logic নেই। এটি HTTP কে method call এ এবং উল্টোটা অনুবাদ করে, তাই service টি HTTP ছাড়াই
   পুনঃব্যবহার ও test করা যায়।
8. `ConcurrentHashMap` ও `AtomicLong` ব্যবহার করা হয়েছে, কারণ singleton service টিকে একসাথে অনেক request thread কল করে।

## আরেকটি উদাহরণ

exercise টি ছিল controller কী status **ফেরত পাঠায়** তা নিয়ে। এবারেরটি কী **ভেতরে আসে** তা নিয়ে: query parameter আসে
টেক্সট হিসেবে, আর আপনার method চলার আগে Spring MVC কে ঠিক করতে হয় সেগুলো আছে কিনা এবং রূপান্তর করতে হয়। নিচের মডেলটি
একটি search endpoint এর জন্য `@RequestParam` যা করে তা হাতে করে দেখায় - একটি বাধ্যতামূলক, একটি ডিফল্ট মানওয়ালা এবং
একটি ঐচ্ছিক parameter সহ।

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

এখানে নতুন যা আছে:

* `@RequestParam` ডিফল্টভাবে **বাধ্যতামূলক**। `?limit=5` এ কোনো `title` নেই, তাই Spring 400 দেয় এবং আপনার method কলই করে
  না।
* ক্লায়েন্ট কিছু না বললে `defaultValue = "10"` ফাঁকটি পূরণ করে, তাই `limit` নিশ্চিন্তে `int` হতে পারে।
* ঐচ্ছিক parameter এর এমন type লাগে যা `null` হতে পারে: `Integer year`, `int year` নয়।
* রূপান্তর ব্যর্থ হতে পারে। `limit=many` কোনো সংখ্যা নয়, যা ক্লায়েন্টের ভুল, তাই উত্তর 400, 500 নয়।
* প্রিন্ট হওয়া চারটি লাইনে, প্রতিটি query string এর পরে, থাকে `200 title=java limit=10 year=null`,
  `200 title=java limit=5 year=2018`, `400 missing parameter 'title'` এবং
  `400 type mismatch For input string: "many"`।

## সাধারণ ভুলগুলো

* **`@RequestBody` ভুলে যাওয়া।** এটি না থাকলে Spring query parameter থেকে record টি ভরার চেষ্টা করে, ফলে প্রতিটি field আসে
  `null` বা `0`।
* **সবকিছুতে 200 রিটার্ন করা।** ক্লায়েন্ট ও monitoring status code এর উপর ভরসা করে। 200 দিয়ে body তে error message সহ
  "Not found" দুটোকেই ভেঙে দেয়।
* **JPA entity সরাসরি প্রকাশ করা।** ক্লায়েন্ট `id` বা ভেতরের field পাঠাতে পারে, JSON লেখার সময় lazy association বিপদ ঘটায়,
  আর entity-র প্রতিটি পরিবর্তন API পরিবর্তন হয়ে যায়। DTO ব্যবহার করুন।
* **path না মেলা।** `@RequestMapping("/api/book")` থাকলে `/api/books` এ রিকোয়েস্ট Boot 3.2+ এ "No static resource" সহ 404
  দেয়। Spring Framework 6 এ trailing slash ও ডিফল্টভাবে match হয় না।
* **controller এ business logic।** কোনো controller method এ কয়েক লাইনের বেশি `if` থাকলে সেই logic এর জায়গা service এ।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। উপরের উদাহরণটি বদলান, Playground এ রান করুন এবং ফলাফল মিলিয়ে দেখুন।

1. **ভুল সাল।** array তে `title=java&year=abc` query টি যোগ করুন। *প্রত্যাশিত:* একটি লাইন যার শেষে
   `400 type mismatch For input string: "abc"`।
2. **আরেকটি ডিফল্ট।** `title` ডিফল্ট মান সহ `sort` নামের একটি parameter যোগ করুন এবং 200 ফলাফলের শেষে ` sort=...` জুড়ুন।
   *প্রত্যাশিত:* `title=java` এর লাইনটি শেষ হয় `200 title=java limit=10 year=null sort=title` দিয়ে।
3. **সীমা যাচাই।** `limit` ওই সীমার বাইরে হলে `400 limit must be between 1 and 100` উত্তর দিন, তারপর
   `title=java&limit=500` দিয়ে search করুন। *প্রত্যাশিত:* `400 limit must be between 1 and 100`।

আসল প্রজেক্টে `curl -i` দিয়ে একই তিনটি রিকোয়েস্ট পরীক্ষা করুন এবং status code গুলো মডেলের সাথে মেলান।

## ছোট অ্যাসাইনমেন্ট

একই pattern ও status code অনুসরণ করে `/api/authors` এ list, get-by-id ও create সহ একটি `AuthorController` যোগ করুন।
তারপর `GET /api/authors/{id}/books` যোগ করুন যা একজন লেখকের বইগুলো রিটার্ন করে (আপাতত বইয়ের DTO তে একটি `authorId`
রাখুন)। প্রতিটি endpoint `curl -i` দিয়ে test করুন এবং আপনি যে status code আশা করেছিলেন তা পাওয়া code এর পাশে লিখুন।

## সারসংক্ষেপ

* `DispatcherServlet` প্রতিটি রিকোয়েস্ট গ্রহণ করে এবং request mapping দিয়ে controller method এ পাঠায়।
* `@GetMapping`/`@PostMapping`/`@PutMapping`/`@DeleteMapping`, plural resource path এবং DTO হিসেবে record ব্যবহার করুন।
* `@PathVariable` পড়ে path, `@RequestParam` পড়ে query string, `@RequestBody` পড়ে JSON body।
* `ResponseEntity` দিয়ে সৎ status code দিন: 200, 201 + Location, 204, 404।
* এরপর: Spring Data JPA দিয়ে বইগুলো আসল ডেটাবেসে রাখা।
