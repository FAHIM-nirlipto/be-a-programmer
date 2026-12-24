---
id: spring-api-docs
title: "API Documentation with OpenAPI and springdoc"
module: spring-api-docs
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [spring-pagination]
objectives:
  - Explain what an OpenAPI document is and who uses it.
  - Generate OpenAPI 3 docs and Swagger UI from a Spring Boot app with springdoc-openapi 2.8.
  - Improve the generated docs with @Tag, @Operation, @ApiResponse and @Schema.
  - Document JWT bearer security and decide whether docs are exposed in production.
challenges: [spring-api-docs-ch-read-annotations, spring-api-docs-ch-swagger-blocked]
quiz:
  - type: choice
    question: Which dependency adds OpenAPI generation and Swagger UI to a Spring Boot 3 MVC app?
    options:
      - "springfox-swagger2"
      - "org.springdoc:springdoc-openapi-starter-webmvc-ui"
      - "spring-boot-starter-swagger"
      - "io.swagger:swagger-annotations only"
    answer: 1
    explanation: Springfox is unmaintained and does not support Boot 3. springdoc's webmvc-ui starter is the standard choice.
  - type: choice
    question: Where is the machine-readable OpenAPI JSON served by default?
    options: ["/swagger.json", "/v3/api-docs", "/openapi", "/actuator/openapi"]
    answer: 1
    explanation: springdoc serves the spec at /v3/api-docs and the UI at /swagger-ui.html (redirecting to /swagger-ui/index.html).
  - type: choice
    question: Why is a generated, always-current OpenAPI spec better than a hand-written Word document?
    options:
      - "It is longer"
      - "It is produced from the code on every build, so it cannot drift, and tools can generate clients and tests from it"
      - "Word documents cannot contain JSON"
      - "OpenAPI replaces the need for tests"
    answer: 1
    explanation: Docs generated from the running code stay correct, and the JSON spec feeds client generators, Postman and contract tests.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      Map<String, List<String>> paths = new TreeMap<>();
      paths.computeIfAbsent("/api/books/{id}", k -> new ArrayList<>()).add("GET");
      paths.computeIfAbsent("/api/books", k -> new ArrayList<>()).add("GET");
      paths.computeIfAbsent("/api/books", k -> new ArrayList<>()).add("POST");
      System.out.println(paths);
    answer: "{/api/books=[GET, POST], /api/books/{id}=[GET]}"
    explanation: An OpenAPI document is organised exactly like this - operations grouped under their path.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      var codes = new java.util.TreeSet<>(java.util.List.of(409, 201));
      var documented = new java.util.TreeSet<>(java.util.List.of(201, 400));
      codes.removeAll(documented);
      documented.removeAll(java.util.List.of(201, 409));
      System.out.println(codes + " " + documented);
    answer: "[409] [400]"
    explanation: >
      The first set keeps what the code can return but the docs do not mention (409). The second keeps what the docs
      promise but the code never returns (400). Both are documentation bugs.
  - type: choice
    question: A method throws BookNotFoundException and a @RestControllerAdvice turns it into a 404. You want the 404 in the docs for that operation. What is the reliable way?
    options:
      - "Nothing, the generator reads every throw statement in the service"
      - "Declare it with @ApiResponse on the operation (or add it globally with an OpenApiCustomizer)"
      - "Rename the exception to NotFound404Exception"
      - "Add @NotBlank to the path variable"
    answer: 1
    explanation: >
      springdoc can describe what is visible in signatures and annotations, but it cannot know which requests will
      make deeper code throw. State the response yourself.
exercise:
  prompt: >
    Build a tiny, OpenAPI-style summary from a list of endpoints. Group operations by path (paths sorted
    alphabetically), order operations inside a path as GET, POST, PUT, DELETE, and append the security
    requirement in square brackets - [bearer] for secured endpoints, [bearer, ADMIN] for admin-only ones, nothing
    for public ones. The starter just prints the list in its original order.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        record Endpoint(String method, String path, String summary, boolean secured, boolean adminOnly) {}

        public static void main(String[] args) {
            List<Endpoint> endpoints = List.of(
                    new Endpoint("DELETE", "/api/books/{id}", "Delete a book", true, true),
                    new Endpoint("GET", "/api/books", "List books (paged)", true, false),
                    new Endpoint("POST", "/api/auth/login", "Log in and receive an access token", false, false),
                    new Endpoint("GET", "/api/books/{id}", "Get one book", true, false),
                    new Endpoint("POST", "/api/books", "Create a book", true, true),
                    new Endpoint("PUT", "/api/books/{id}", "Replace a book", true, true));
            // TODO: group by path (sorted), order methods GET, POST, PUT, DELETE, add security markers
            for (Endpoint e : endpoints) {
                System.out.println(e.method() + " " + e.path() + " - " + e.summary());
            }
        }
    }
  expectedOutput: |
    /api/auth/login
      POST   Log in and receive an access token
    /api/books
      GET    List books (paged) [bearer]
      POST   Create a book [bearer, ADMIN]
    /api/books/{id}
      GET    Get one book [bearer]
      PUT    Replace a book [bearer, ADMIN]
      DELETE Delete a book [bearer, ADMIN]
  hint: "Collect into a TreeMap<String, List<Endpoint>>, sort each list with Comparator.comparingInt(e -> List.of(\"GET\",\"POST\",\"PUT\",\"DELETE\").indexOf(e.method())), and print with String.format(\"  %-6s %s%s\", ...)."
  solution: |
    import java.util.*;

    public class Main {
        record Endpoint(String method, String path, String summary, boolean secured, boolean adminOnly) {}

        static final List<String> METHOD_ORDER = List.of("GET", "POST", "PUT", "DELETE");

        public static void main(String[] args) {
            List<Endpoint> endpoints = List.of(
                    new Endpoint("DELETE", "/api/books/{id}", "Delete a book", true, true),
                    new Endpoint("GET", "/api/books", "List books (paged)", true, false),
                    new Endpoint("POST", "/api/auth/login", "Log in and receive an access token", false, false),
                    new Endpoint("GET", "/api/books/{id}", "Get one book", true, false),
                    new Endpoint("POST", "/api/books", "Create a book", true, true),
                    new Endpoint("PUT", "/api/books/{id}", "Replace a book", true, true));

            Map<String, List<Endpoint>> byPath = new TreeMap<>();
            for (Endpoint e : endpoints) {
                byPath.computeIfAbsent(e.path(), k -> new ArrayList<>()).add(e);
            }
            for (Map.Entry<String, List<Endpoint>> entry : byPath.entrySet()) {
                System.out.println(entry.getKey());
                List<Endpoint> ops = entry.getValue();
                ops.sort(Comparator.comparingInt(e -> METHOD_ORDER.indexOf(e.method())));
                for (Endpoint e : ops) {
                    String security = !e.secured() ? "" : e.adminOnly() ? " [bearer, ADMIN]" : " [bearer]";
                    System.out.println(String.format("  %-6s %s%s", e.method(), e.summary(), security));
                }
            }
        }
    }
---

## Why it matters

Your Library API now has a dozen endpoints with validation rules, paging parameters, error formats and two roles.
The frontend team, a mobile developer, a tester and your future self all need to know exactly how to call it. A
README table goes out of date the week after you write it. **OpenAPI** is the industry-standard, machine-readable
description of an HTTP API, and in Spring Boot you can generate it from the code you already have - so it is
always current - plus an interactive **Swagger UI** page where anyone can try requests in the browser.

## The simple explanation

* **OpenAPI** (formerly "Swagger") is a specification for describing an API in JSON or YAML: paths, operations,
  parameters, request and response bodies, status codes, schemas and security.
* **Swagger UI** is a web page that reads an OpenAPI document and renders interactive documentation with "Try it out"
  buttons.
* **springdoc-openapi** is the library that inspects your Spring MVC controllers at runtime (mappings, parameter
  annotations, DTO records, validation constraints) and produces the OpenAPI document automatically.

Out of the box you get good documentation from your existing annotations: `@GetMapping`, `@PathVariable`,
`@RequestBody`, record fields, and even `@NotBlank` or `@Size` (which become `required` and `maxLength`). You then
add a few springdoc/Swagger annotations to fill in what the code cannot say: human-readable summaries, which errors
an operation can return, examples.

## Real-world analogy

OpenAPI is the **menu** of a restaurant written in a standard format. It lists each dish (endpoint), the ingredients
you must choose (parameters), what arrives on the plate (response) and the allergy warnings (errors). Because the
format is standard, a food-delivery app can import any restaurant's menu automatically - just as tools generate
TypeScript or Kotlin API clients from an OpenAPI file. And if the menu is printed directly from the kitchen's
recipe system (generated from code), it can never list a dish the kitchen stopped making.

## Visual explanation

```text
 Controllers + DTOs + annotations
        |   (springdoc scans at startup)
        v
 GET /v3/api-docs  ──>  {"openapi":"3.1.0","paths":{"/api/books":{"get":{...},"post":{...}}},
                         "components":{"schemas":{"BookResponse":{...}},"securitySchemes":{"bearerAuth":...}}}
        |
        +──> /swagger-ui.html      humans: read, click "Authorize", "Try it out"
        +──> openapi-generator     machines: typed clients for React, Android, other services
        +──> Postman / contract tests
```

## Code example

```xml
<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>2.8.9</version>
</dependency>
```

Global information and the JWT security scheme:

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

Describing a controller:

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

Examples on the DTO, and opening the docs paths in Spring Security:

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

## Step-by-step walkthrough

1. The starter dependency is all you need for a first version: start the app and open
   `http://localhost:8080/swagger-ui.html`. Every controller appears with its paths and DTO schemas.
2. The `OpenAPI` bean sets the title and description and declares a security scheme named `bearerAuth` of type HTTP
   bearer. `addSecurityItem` applies it to all operations, so Swagger UI shows an **Authorize** button where you paste
   a token from `/api/auth/login`.
3. `@Tag` groups operations under a heading. `@Operation(summary = ...)` gives each one a readable name.
4. `@ApiResponse` lists the status codes the operation can produce, including errors with the `ApiError` schema. The
   generator cannot discover these from code that throws exceptions, so this part is your job.
5. `@Schema(example = ...)` fills "Try it out" with realistic values. Validation annotations are translated into
   schema constraints automatically.
6. The docs endpoints must be reachable through Spring Security, otherwise the UI gets 401 when loading the spec.
7. In production, decide deliberately: a public API benefits from public docs; an internal admin API should not
   advertise its attack surface. Profiles make this a one-line switch.

## Another worked example

The first example added annotations. This one treats the spec as something you can **test**: compare what the API
really returns with what the documentation promises, operation by operation, so missing error responses are found by
a program instead of by an angry frontend developer.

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

What is new here:

* The documentation is compared as **data**. In a real project the `documented` sets come from `/v3/api-docs` and
  the `returned` sets from your tests.
* It checks both directions: a missing code surprises the client, and a promised code that never happens makes the
  client write dead code.
* `TreeSet` fixes the order, so the report is stable. The output is `GET /api/books/{id} -> OK`, then
  `POST /api/books -> missing 401, missing 403, missing 409`, then
  `DELETE /api/books/{id} -> never returned 200`.
* A check like this can run in CI and fail the build when the contract drifts.

## Common mistakes

* **Using Springfox** (`springfox-swagger2`) from old tutorials. It does not work with Spring Boot 3.
* **Mismatched versions.** springdoc 2.x is for Boot 3; 1.x was for Boot 2. Use a 2.8.x release with Boot 3.5.
* **Documenting only the happy path.** Clients need the 400/401/403/404/409 cases most.
* **Leaving `permitAll()` on the docs but forgetting they reveal every endpoint** of an internal service.
* **Annotation overload.** If an operation has more annotation lines than code, move common responses into a
  reusable meta-annotation or a global customiser (`OpenApiCustomizer`).
* **Exposing entities** - their internal fields then show up in the public schema. DTOs keep the docs clean.

## Try it yourself

Three drills on your Library project.

1. **Read the raw spec.** Download `/v3/api-docs` and list every path in it. *Expected:* one entry per mapped URL,
   with `get`, `post`, `put` or `delete` inside each.
2. **Document one error.** Add an `@ApiResponse` for 404 to `GET /api/authors/{id}` and restart. *Expected:* Swagger
   UI shows the 404 row with the `ApiError` schema.
3. **Watch validation appear.** Change `@Size(max = 200)` to `@Size(max = 120)` on the title and reload the spec.
   *Expected:* `maxLength` is now `120` without any change to documentation annotations.

Open the Swagger UI of your own API and use it as a stranger would - every question you have is a missing sentence.

## Mini assignment

Add springdoc to your Library project. Document `AuthController`, `BookController` and `LoanController` with tags,
summaries and their error responses. Then: (1) log in through Swagger UI, authorize with the token and create a
book; (2) download `/v3/api-docs` and open it in a text editor - find your `CreateBookRequest` schema and check that
`title` has `maxLength: 200`; (3) switch the docs off in the `prod` profile and verify that `/v3/api-docs` returns 404.

## Summary

* OpenAPI is the standard machine-readable description of an HTTP API; Swagger UI renders it interactively.
* `springdoc-openapi-starter-webmvc-ui` 2.8.x generates `/v3/api-docs` and `/swagger-ui.html` from your controllers.
* Add `@Tag`, `@Operation`, `@ApiResponse` and `@Schema` for what the code cannot express - especially errors.
* Declare the bearer security scheme, permit the docs paths, and decide per environment whether to expose them.
* Next: logging - seeing what your API does in development and production.
