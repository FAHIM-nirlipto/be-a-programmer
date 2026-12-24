---
title: "OpenAPI ও springdoc দিয়ে API documentation"
objectives:
  - OpenAPI document কী এবং কারা এটি ব্যবহার করে তা ব্যাখ্যা করা।
  - springdoc-openapi 2.8 দিয়ে একটি Spring Boot অ্যাপ থেকে OpenAPI 3 docs ও Swagger UI তৈরি করা।
  - "@Tag, @Operation, @ApiResponse ও @Schema দিয়ে তৈরি হওয়া docs উন্নত করা।"
  - JWT bearer security ডকুমেন্ট করা এবং production-এ docs উন্মুক্ত থাকবে কি না তা ঠিক করা।
quiz:
  - question: কোন dependency একটি Spring Boot 3 MVC অ্যাপে OpenAPI তৈরি এবং Swagger UI যোগ করে?
    options:
      - "springfox-swagger2"
      - "org.springdoc:springdoc-openapi-starter-webmvc-ui"
      - "spring-boot-starter-swagger"
      - "শুধু io.swagger:swagger-annotations"
    explanation: Springfox-এর আর রক্ষণাবেক্ষণ হয় না এবং এটি Boot 3 সাপোর্ট করে না। springdoc-এর webmvc-ui starter-ই প্রচলিত পছন্দ।
  - question: যন্ত্রে পড়ার উপযোগী OpenAPI JSON ডিফল্টভাবে কোথায় পাওয়া যায়?
    options: ["/swagger.json", "/v3/api-docs", "/openapi", "/actuator/openapi"]
    explanation: springdoc spec দেয় /v3/api-docs-এ এবং UI দেয় /swagger-ui.html-এ (যা /swagger-ui/index.html-এ redirect করে)।
  - question: হাতে লেখা Word ডকুমেন্টের চেয়ে স্বয়ংক্রিয়ভাবে তৈরি, সবসময় হালনাগাদ OpenAPI spec কেন ভালো?
    options:
      - "এটি বেশি লম্বা"
      - "প্রতিটি build-এ কোড থেকে তৈরি হয় বলে এটি কোড থেকে সরে যেতে পারে না, আর টুল দিয়ে এখান থেকে client ও টেস্ট বানানো যায়"
      - "Word ডকুমেন্টে JSON রাখা যায় না"
      - "OpenAPI থাকলে আর টেস্ট লাগে না"
    explanation: চলমান কোড থেকে তৈরি docs সঠিক থাকে, আর JSON spec দিয়ে client generator, Postman ও contract test চলে।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: একটি OpenAPI document ঠিক এভাবেই সাজানো থাকে - path-এর নিচে operation-গুলো গুচ্ছ করা।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: >
      প্রথম set-এ থাকে কোড যা ফেরত দিতে পারে কিন্তু docs-এ নেই (409)। দ্বিতীয়টিতে থাকে docs যা প্রতিশ্রুতি দেয় কিন্তু
      কোড কখনো ফেরত দেয় না (400)। দুটিই documentation-এর বাগ।
  - question: একটি মেথড BookNotFoundException থ্রো করে এবং একটি @RestControllerAdvice সেটিকে 404 বানায়। আপনি চান ওই operation-এর docs-এ 404 থাকুক। নির্ভরযোগ্য উপায় কোনটি?
    options:
      - "কিছুই করতে হবে না, generator service-এর প্রতিটি throw statement পড়ে নেয়"
      - "operation-এ @ApiResponse দিয়ে ঘোষণা করা (অথবা OpenApiCustomizer দিয়ে সবখানে যোগ করা)"
      - "exception-টির নাম বদলে NotFound404Exception রাখা"
      - "path variable-এ @NotBlank যোগ করা"
    explanation: >
      signature ও annotation-এ যা দেখা যায় springdoc তা বর্ণনা করতে পারে, কিন্তু কোন রিকোয়েস্টে ভেতরের কোড থ্রো করবে তা
      সে জানতে পারে না। response-টি আপনাকেই বলে দিতে হবে।
exercise:
  prompt: >
    endpoint-এর একটি লিস্ট থেকে OpenAPI ধাঁচের ছোট একটি সারাংশ তৈরি করুন। operation-গুলো path অনুযায়ী গুচ্ছ করুন (path
    বর্ণানুক্রমে), একটি path-এর ভেতরে GET, POST, PUT, DELETE ক্রমে সাজান, এবং শেষে বর্গাকার বন্ধনীতে security
    requirement যোগ করুন - সুরক্ষিত endpoint-এ [bearer], শুধু admin-এর জন্য হলে [bearer, ADMIN], public হলে কিছুই না।
    Starter কোড লিস্টটি শুধু আসল ক্রমেই প্রিন্ট করে।
  hint: "TreeMap<String, List<Endpoint>>-এ জমা করুন, প্রতিটি লিস্ট Comparator.comparingInt(e -> List.of(\"GET\",\"POST\",\"PUT\",\"DELETE\").indexOf(e.method())) দিয়ে সাজান, এবং String.format(\"  %-6s %s%s\", ...) দিয়ে প্রিন্ট করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

আপনার Library API-তে এখন বারোটির মতো endpoint, সাথে validation rule, paging প্যারামিটার, error format এবং দুটি role।
frontend টিম, mobile developer, tester এবং ভবিষ্যতের আপনি - সবারই ঠিকঠাক জানা দরকার এটি কীভাবে কল করতে হয়। README-র
টেবিল লেখার এক সপ্তাহ পরেই পুরোনো হয়ে যায়। **OpenAPI** হলো একটি HTTP API বর্ণনা করার industry-standard, যন্ত্রে
পড়ার উপযোগী ফরম্যাট, আর Spring Boot-এ আপনার আগে থেকে থাকা কোড থেকেই এটি তৈরি করা যায় - তাই সবসময় হালনাগাদ থাকে - সাথে
পাওয়া যায় ইন্টার‌্যাকটিভ **Swagger UI** পেজ, যেখানে যে কেউ ব্রাউজার থেকেই রিকোয়েস্ট পাঠিয়ে দেখতে পারে।

## সহজ ব্যাখ্যা

* **OpenAPI** (আগের নাম "Swagger") হলো JSON বা YAML-এ একটি API বর্ণনা করার specification: path, operation, প্যারামিটার,
  request ও response body, status code, schema এবং security।
* **Swagger UI** হলো একটি ওয়েব পেজ, যা OpenAPI document পড়ে "Try it out" বাটনসহ ইন্টার‌্যাকটিভ documentation দেখায়।
* **springdoc-openapi** হলো সেই library যা runtime-এ আপনার Spring MVC controller পরীক্ষা করে (mapping, প্যারামিটার
  annotation, DTO record, validation constraint) এবং স্বয়ংক্রিয়ভাবে OpenAPI document তৈরি করে।

কিছু না করেই আপনার বিদ্যমান annotation থেকে ভালো documentation পাওয়া যায়: `@GetMapping`, `@PathVariable`,
`@RequestBody`, record field, এমনকি `@NotBlank` বা `@Size` (যেগুলো হয়ে যায় `required` ও `maxLength`)। এরপর কোড যা
বলতে পারে না তা পূরণ করতে কয়েকটি springdoc/Swagger annotation যোগ করেন: মানুষের পড়ার মতো summary, কোন operation কী
কী error দিতে পারে, উদাহরণ।

## বাস্তব জীবনের উপমা

OpenAPI হলো একটি রেস্টুরেন্টের **মেনু**, যা নির্দিষ্ট একটি ফরম্যাটে লেখা। এতে থাকে প্রতিটি পদ (endpoint), আপনাকে কী কী
বেছে দিতে হবে (প্যারামিটার), প্লেটে কী আসবে (response) এবং অ্যালার্জির সতর্কতা (error)। ফরম্যাটটি নির্দিষ্ট বলে একটি
ফুড ডেলিভারি অ্যাপ যেকোনো রেস্টুরেন্টের মেনু স্বয়ংক্রিয়ভাবে ইমপোর্ট করতে পারে - ঠিক যেমন বিভিন্ন টুল OpenAPI ফাইল
থেকে TypeScript বা Kotlin API client বানিয়ে ফেলে। আর মেনু যদি সরাসরি রান্নাঘরের রেসিপি সিস্টেম থেকে ছাপা হয় (কোড থেকে
তৈরি), তাহলে রান্নাঘর যে পদ বানানো বন্ধ করেছে তা কখনোই মেনুতে থাকবে না।

## ছবিতে ব্যাখ্যা

```text
 Controllers + DTOs + annotations
        |   (চালুর সময় springdoc স্ক্যান করে)
        v
 GET /v3/api-docs  ──>  {"openapi":"3.1.0","paths":{"/api/books":{"get":{...},"post":{...}}},
                         "components":{"schemas":{"BookResponse":{...}},"securitySchemes":{"bearerAuth":...}}}
        |
        +──> /swagger-ui.html      মানুষ: পড়ে, "Authorize" চাপে, "Try it out" করে
        +──> openapi-generator     যন্ত্র: React, Android ও অন্য service-এর জন্য typed client
        +──> Postman / contract test
```

## কোড উদাহরণ

```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>2.8.9</version>
</dependency>
```

সাধারণ তথ্য এবং JWT security scheme:

```java norun
// src/main/java/com/example/library/common/OpenApiConfig.java
package com.example.library.common;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    OpenAPI libraryOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Library API")
                        .version("1.0")
                        .description("Books, authors and loans. Writes on books require role ADMIN."))
                .components(new Components().addSecuritySchemes("bearerAuth",
                        new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"));
    }
}
```

একটি controller-এর বর্ণনা:

```java norun
// src/main/java/com/example/library/book/BookController.java (excerpt)
import com.example.library.common.ApiError;
import com.example.library.common.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Books", description = "The catalogue")
@RestController
@RequestMapping("/api/books")
public class BookController {

    @Operation(summary = "Get one book")
    @ApiResponse(responseCode = "200", description = "The book")
    @ApiResponse(responseCode = "404", description = "No book with this id",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @GetMapping("/{id}")
    public BookResponse findById(@Parameter(description = "Book id", example = "1") @PathVariable Long id) {
        return bookService.findById(id);
    }

    @Operation(summary = "Create a book", description = "Requires role ADMIN.")
    @ApiResponse(responseCode = "201", description = "Created; Location header points at the new book")
    @ApiResponse(responseCode = "400", description = "Validation failed",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @ApiResponse(responseCode = "409", description = "ISBN already exists",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @PostMapping
    public ResponseEntity<BookResponse> create(@Valid @RequestBody CreateBookRequest request) {
        // ...
    }
}
```

DTO-তে উদাহরণ, এবং Spring Security-তে docs-এর path খুলে দেওয়া:

```java norun
public record CreateBookRequest(
        @Schema(example = "Refactoring") @NotBlank @Size(max = 200) String title,
        @Schema(example = "978-0134757599") @NotBlank String isbn,
        @Schema(example = "2018") @Min(1450) @Max(2100) int publishedYear,
        @Schema(example = "3") @NotNull Long authorId) {
}

// SecurityConfig
.requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
```

```yaml
# application-prod.yml - public API? keep docs. Internal API on the internet? switch them off:
springdoc:
  api-docs:
    enabled: false
  swagger-ui:
    enabled: false
```

## ধাপে ধাপে বিশ্লেষণ

1. প্রথম সংস্করণের জন্য শুধু starter dependency-ই যথেষ্ট: অ্যাপ চালু করে `http://localhost:8080/swagger-ui.html` খুলুন।
   প্রতিটি controller তার path ও DTO schema সহ দেখা যাবে।
2. `OpenAPI` bean title ও description দেয় এবং HTTP bearer টাইপের `bearerAuth` নামে একটি security scheme ঘোষণা করে।
   `addSecurityItem` এটিকে সব operation-এ প্রয়োগ করে, তাই Swagger UI-তে একটি **Authorize** বাটন আসে, যেখানে
   `/api/auth/login` থেকে পাওয়া token পেস্ট করেন।
3. `@Tag` operation-গুলোকে একটি শিরোনামের নিচে গুচ্ছ করে। `@Operation(summary = ...)` প্রতিটিকে পড়ার মতো একটি নাম দেয়।
4. `@ApiResponse` operation যেসব status code দিতে পারে তা তালিকাভুক্ত করে, `ApiError` schema সহ error-গুলোও। যে কোড
   exception থ্রো করে, সেখান থেকে generator এগুলো খুঁজে বের করতে পারে না, তাই এই অংশটি আপনার দায়িত্ব।
5. `@Schema(example = ...)` "Try it out"-এ বাস্তবসম্মত মান বসিয়ে দেয়। Validation annotation স্বয়ংক্রিয়ভাবে schema
   constraint-এ রূপান্তরিত হয়।
6. docs endpoint-গুলো Spring Security পেরিয়ে পৌঁছানোর মতো হতে হবে, নইলে spec লোড করতে গিয়ে UI 401 পাবে।
7. production-এ ভেবেচিন্তে সিদ্ধান্ত নিন: public API-র public docs থাকলে লাভ; অভ্যন্তরীণ admin API-র নিজের attack
   surface বিজ্ঞাপন করা উচিত নয়। Profile দিয়ে এটি এক লাইনেই বদলানো যায়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে annotation যোগ করা হয়েছে। এবার spec-কে এমন কিছু হিসেবে দেখা যাক যা **টেস্ট** করা যায়: API আসলে কী ফেরত
দেয় আর documentation কী প্রতিশ্রুতি দেয়, তা operation ধরে ধরে মেলানো - যাতে বাদ পড়া error response ধরে একটি প্রোগ্রাম,
ক্ষুব্ধ frontend developer নয়।

```java
import java.util.*;

public class Main {
    record Operation(String name, Set<Integer> returned, Set<Integer> documented) {}

    static List<String> audit(Operation op) {
        List<String> problems = new ArrayList<>();
        for (int code : new TreeSet<>(op.returned())) {
            if (!op.documented().contains(code)) problems.add("missing " + code);
        }
        for (int code : new TreeSet<>(op.documented())) {
            if (!op.returned().contains(code)) problems.add("never returned " + code);
        }
        return problems;
    }

    public static void main(String[] args) {
        List<Operation> operations = List.of(
                new Operation("GET /api/books/{id}", Set.of(200, 404, 401), Set.of(200, 404, 401)),
                new Operation("POST /api/books", Set.of(201, 400, 401, 403, 409), Set.of(201, 400)),
                new Operation("DELETE /api/books/{id}", Set.of(204, 401, 403, 404), Set.of(200, 204, 401, 403, 404)));
        for (Operation op : operations) {
            List<String> problems = audit(op);
            System.out.println(op.name() + " -> " + (problems.isEmpty() ? "OK" : String.join(", ", problems)));
        }
    }
}
```

এখানে নতুন যা আছে:

* documentation-কে **ডেটা** হিসেবে তুলনা করা হচ্ছে। বাস্তব প্রজেক্টে `documented` set আসে `/v3/api-docs` থেকে আর
  `returned` set আসে আপনার টেস্ট থেকে।
* দুই দিকই যাচাই করা হয়: বাদ পড়া code client-কে অবাক করে, আর প্রতিশ্রুত অথচ কখনো না-ঘটা code দিয়ে client অকেজো কোড
  লেখে।
* `TreeSet` ক্রম ঠিক রাখে, তাই রিপোর্ট স্থিতিশীল। আউটপুট `GET /api/books/{id} -> OK`, তারপর
  `POST /api/books -> missing 401, missing 403, missing 409`, তারপর
  `DELETE /api/books/{id} -> never returned 200`।
* এমন একটি check CI-তে চালানো যায় এবং contract সরে গেলে build fail করানো যায়।

## সাধারণ ভুলগুলো

* পুরোনো tutorial দেখে **Springfox** (`springfox-swagger2`) ব্যবহার করা। এটি Spring Boot 3-এ চলে না।
* **বেমানান ভার্সন।** springdoc 2.x হলো Boot 3-এর জন্য; 1.x ছিল Boot 2-এর। Boot 3.5-এর সাথে একটি 2.8.x release নিন।
* **শুধু সফল পথটি ডকুমেন্ট করা।** client-দের সবচেয়ে বেশি লাগে 400/401/403/404/409 কেসগুলো।
* **docs-এ `permitAll()` রেখে দেওয়া, অথচ ভুলে যাওয়া যে** এতে অভ্যন্তরীণ service-এর প্রতিটি endpoint প্রকাশ হয়ে যায়।
* **Annotation-এর বাড়াবাড়ি।** কোনো operation-এ কোডের চেয়ে annotation-এর লাইন বেশি হলে, সাধারণ response-গুলো
  পুনঃব্যবহারযোগ্য meta-annotation বা একটি global customiser-এ (`OpenApiCustomizer`) সরিয়ে নিন।
* **entity উন্মুক্ত করা** - তখন সেগুলোর অভ্যন্তরীণ field public schema-তে দেখা যায়। DTO docs পরিষ্কার রাখে।

## নিজে চেষ্টা করুন

আপনার Library প্রজেক্টে তিনটি অনুশীলন।

1. **কাঁচা spec পড়ুন।** `/v3/api-docs` ডাউনলোড করে এর প্রতিটি path-এর তালিকা করুন। *প্রত্যাশিত:* প্রতিটি mapped URL-এর
   জন্য একটি এন্ট্রি, যার ভেতরে `get`, `post`, `put` বা `delete`।
2. **একটি error ডকুমেন্ট করুন।** `GET /api/authors/{id}`-এ 404-এর জন্য একটি `@ApiResponse` যোগ করে রিস্টার্ট দিন।
   *প্রত্যাশিত:* Swagger UI-তে `ApiError` schema সহ 404-এর সারি দেখা যাবে।
3. **validation ফুটে উঠতে দেখুন।** title-এর `@Size(max = 200)` বদলে `@Size(max = 120)` করে spec আবার লোড করুন।
   *প্রত্যাশিত:* documentation-এর কোনো annotation না বদলেই `maxLength` এখন `120`।

নিজের API-র Swagger UI খুলে একজন অচেনা মানুষের মতো ব্যবহার করে দেখুন - আপনার মনে আসা প্রতিটি প্রশ্ন মানে একটি করে বাদ
পড়া বাক্য।

## ছোট অ্যাসাইনমেন্ট

আপনার Library প্রজেক্টে springdoc যোগ করুন। `AuthController`, `BookController` ও `LoanController`-কে tag, summary এবং
তাদের error response সহ ডকুমেন্ট করুন। তারপর: (1) Swagger UI দিয়ে লগইন করুন, token দিয়ে authorize করে একটি বই তৈরি
করুন; (2) `/v3/api-docs` ডাউনলোড করে text editor-এ খুলুন - আপনার `CreateBookRequest` schema খুঁজে দেখুন `title`-এ
`maxLength: 200` আছে কি না; (3) `prod` profile-এ docs বন্ধ করে যাচাই করুন যে `/v3/api-docs` 404 দেয়।

## সারসংক্ষেপ

* OpenAPI হলো একটি HTTP API-র প্রচলিত, যন্ত্রে পড়ার উপযোগী বর্ণনা; Swagger UI এটিকে ইন্টার‌্যাকটিভভাবে দেখায়।
* `springdoc-openapi-starter-webmvc-ui` 2.8.x আপনার controller থেকে `/v3/api-docs` ও `/swagger-ui.html` তৈরি করে।
* কোড যা প্রকাশ করতে পারে না - বিশেষ করে error - তার জন্য `@Tag`, `@Operation`, `@ApiResponse` ও `@Schema` যোগ করুন।
* bearer security scheme ঘোষণা করুন, docs-এর path অনুমতি দিন, এবং environment অনুযায়ী ঠিক করুন সেগুলো উন্মুক্ত থাকবে কি না।
* এরপর: logging - development ও production-এ আপনার API কী করছে তা দেখা।
