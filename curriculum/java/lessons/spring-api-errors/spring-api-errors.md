---
id: spring-api-errors
title: "Exception Handling in REST APIs"
module: spring-api-errors
order: 1
difficulty: intermediate
minutes: 40
language: java
prerequisites: [spring-validation]
objectives:
  - Explain why an unhandled exception becomes 500 and why that is usually wrong for business errors.
  - Centralise error handling with @RestControllerAdvice and @ExceptionHandler.
  - Return a consistent error body, including field errors for validation failures, or RFC 9457 ProblemDetail.
  - Log unexpected errors once, without leaking stack traces to clients.
challenges: [spring-api-errors-ch-unhandled-500]
quiz:
  - type: choice
    question: Which status fits "a member tries to borrow a book that is already on loan"?
    options: ["400 Bad Request", "404 Not Found", "409 Conflict", "500 Internal Server Error"]
    answer: 2
    explanation: The request is well-formed and the resources exist, but it conflicts with the current state of the resource.
  - type: choice
    question: What does @RestControllerAdvice do?
    options:
      - "Adds advice comments to generated documentation"
      - "Declares a bean whose @ExceptionHandler methods apply to all controllers and whose return values are written as the response body"
      - "Retries failed requests"
      - "Validates request bodies"
    answer: 1
    explanation: It is @ControllerAdvice + @ResponseBody - a global place to turn exceptions into HTTP responses.
  - type: choice
    question: Why should the catch-all handler for Exception NOT return ex.getMessage() to the client?
    options:
      - "It is too long"
      - "Messages of unexpected exceptions can reveal internals (SQL, class names, file paths) that help attackers"
      - "Jackson cannot serialise messages"
      - "It would change the status to 200"
    answer: 1
    explanation: Log the details on the server with a correlation id; send a generic message to the client.
  - type: output
    question: "Exception handlers match by type hierarchy. What does this plain-Java code print?"
    code: |
      class NotFound extends RuntimeException {}
      class BookNotFound extends NotFound {}
      RuntimeException ex = new BookNotFound();
      System.out.println((ex instanceof NotFound) + " " + ex.getClass().getSuperclass().getSimpleName());
    answer: "true NotFound"
    explanation: A handler for NotFound also catches every subclass, the same way @ExceptionHandler(NotFound.class) does.
exercise:
  prompt: >
    Model a @RestControllerAdvice. Handlers are registered for base exception types (NotFoundException -> 404,
    ConflictException -> 409). Like Spring, a handler must also match subclasses: walk up getSuperclass() until you
    find a registered type. Anything unhandled is a 500 whose message is the generic "Unexpected error" - never
    the exception's own message. Fix resolve() so the four error bodies match.
  language: java
  starter: |
    import java.util.LinkedHashMap;
    import java.util.Map;

    public class Main {
        static class NotFoundException extends RuntimeException { NotFoundException(String m) { super(m); } }
        static class BookNotFoundException extends NotFoundException { BookNotFoundException(long id) { super("Book " + id + " not found"); } }
        static class AuthorNotFoundException extends NotFoundException { AuthorNotFoundException(long id) { super("Author " + id + " not found"); } }
        static class ConflictException extends RuntimeException { ConflictException(String m) { super(m); } }

        static final Map<Class<?>, Integer> HANDLERS = new LinkedHashMap<>();
        static final Map<Integer, String> REASONS = Map.of(404, "Not Found", 409, "Conflict", 500, "Internal Server Error");

        static String resolve(RuntimeException ex, String path) {
            Integer status = HANDLERS.get(ex.getClass());
            String message = ex.getMessage();
            if (status == null) status = 500;
            return "{\"status\":" + status + ",\"error\":\"" + REASONS.get(status) + "\",\"message\":\""
                    + message + "\",\"path\":\"" + path + "\"}";
        }

        public static void main(String[] args) {
            HANDLERS.put(NotFoundException.class, 404);
            HANDLERS.put(ConflictException.class, 409);
            System.out.println(resolve(new BookNotFoundException(42), "/api/books/42"));
            System.out.println(resolve(new AuthorNotFoundException(7), "/api/authors/7"));
            System.out.println(resolve(new ConflictException("Book 12 is already on loan"), "/api/loans"));
            System.out.println(resolve(new IllegalStateException("Connection to db-prod-3:5432 refused"), "/api/books"));
        }
    }
  expectedOutput: |
    {"status":404,"error":"Not Found","message":"Book 42 not found","path":"/api/books/42"}
    {"status":404,"error":"Not Found","message":"Author 7 not found","path":"/api/authors/7"}
    {"status":409,"error":"Conflict","message":"Book 12 is already on loan","path":"/api/loans"}
    {"status":500,"error":"Internal Server Error","message":"Unexpected error","path":"/api/books"}
  hint: "Loop: for (Class<?> c = ex.getClass(); c != null && status == null; c = c.getSuperclass()) status = HANDLERS.get(c); and if nothing matched, set status 500 AND message \"Unexpected error\"."
  solution: |
    import java.util.LinkedHashMap;
    import java.util.Map;

    public class Main {
        static class NotFoundException extends RuntimeException { NotFoundException(String m) { super(m); } }
        static class BookNotFoundException extends NotFoundException { BookNotFoundException(long id) { super("Book " + id + " not found"); } }
        static class AuthorNotFoundException extends NotFoundException { AuthorNotFoundException(long id) { super("Author " + id + " not found"); } }
        static class ConflictException extends RuntimeException { ConflictException(String m) { super(m); } }

        static final Map<Class<?>, Integer> HANDLERS = new LinkedHashMap<>();
        static final Map<Integer, String> REASONS = Map.of(404, "Not Found", 409, "Conflict", 500, "Internal Server Error");

        static String resolve(RuntimeException ex, String path) {
            Integer status = null;
            for (Class<?> c = ex.getClass(); c != null && status == null; c = c.getSuperclass()) {
                status = HANDLERS.get(c);
            }
            String message = ex.getMessage();
            if (status == null) {
                status = 500;
                message = "Unexpected error";      // details go to the server log, not to the client
            }
            return "{\"status\":" + status + ",\"error\":\"" + REASONS.get(status) + "\",\"message\":\""
                    + message + "\",\"path\":\"" + path + "\"}";
        }

        public static void main(String[] args) {
            HANDLERS.put(NotFoundException.class, 404);
            HANDLERS.put(ConflictException.class, 409);
            System.out.println(resolve(new BookNotFoundException(42), "/api/books/42"));
            System.out.println(resolve(new AuthorNotFoundException(7), "/api/authors/7"));
            System.out.println(resolve(new ConflictException("Book 12 is already on loan"), "/api/loans"));
            System.out.println(resolve(new IllegalStateException("Connection to db-prod-3:5432 refused"), "/api/books"));
        }
    }
---

## Why it matters

Errors are part of your API. A frontend developer needs to know, from the status code and a predictable JSON body,
whether to show "this book does not exist", highlight a form field, or display "please try again later". When a
business rule failure leaks out as a 500, three things go wrong at once: the client gets no useful message,
monitoring raises a false alarm, and real server failures drown in the noise. Clean error handling is one of the
clearest signs of a professional API.

## The simple explanation

When a controller (or anything it calls) throws an exception, Spring MVC asks its exception resolvers, in order,
"can you turn this into a response?":

1. Your `@ExceptionHandler` methods - first in the controller itself, then in `@ControllerAdvice` classes.
2. Exceptions annotated with `@ResponseStatus`, or `ResponseStatusException`.
3. Spring's own defaults for framework exceptions (validation 400, unsupported method 405, missing resource 404).

If nobody handles it, the exception escapes to the servlet container and the client gets a **500**.

A `@RestControllerAdvice` class is the standard home for error handling: one place that maps each **exception
type** to a **status code** and a **body**. Handlers match subclasses too, so one handler for a base class like
`NotFoundException` covers `BookNotFoundException` and `AuthorNotFoundException`.

For the body, you have two good options:

* Your own consistent format, such as the one used across this academy's projects:
  `{"status", "error", "message", "fieldErrors", "path"}`.
* The standard **`ProblemDetail`** (RFC 9457, previously RFC 7807), built into Spring 6. Setting
  `spring.mvc.problemdetails.enabled=true` makes Spring's own errors use it too.

Pick one and use it **everywhere**.

## Real-world analogy

A hospital's reception does not let every problem go straight to the emergency room. A missing appointment goes to
the scheduling desk ("we can't find your booking" - 404); a double booking goes to the supervisor ("that slot is
already taken" - 409); a form filled in wrong goes back to the patient with every mistake circled (400 with field
errors). Only genuine emergencies reach the ER (500) - and the ER does not hand the patient the internal medical
notes; it says "we are dealing with it" and writes the details in the file.

## Visual explanation

```text
 controller -> service throws BookAlreadyOnLoanException
      |
      v
 ExceptionHandlerExceptionResolver: any @ExceptionHandler for this type (or a superclass)?
      |-- ApiExceptionHandler.conflict(BookAlreadyOnLoanException) --> 409 {status, error, message, path}
      |-- ApiExceptionHandler.validation(MethodArgumentNotValidException) --> 400 {..., fieldErrors}
      |-- ApiExceptionHandler.unexpected(Exception)  --> log.error(...) --> 500 {"message":"Unexpected error"}
      v
 no handler at all --> servlet container --> 500 (and possibly an HTML or default JSON page)
```

## Code example

```java norun
// src/main/java/com/example/library/common/ApiError.java
package com.example.library.common;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiError(int status, String error, String message, Map<String, String> fieldErrors, String path) {
}
```

```java norun
// src/main/java/com/example/library/common/NotFoundException.java
package com.example.library.common;

public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) {
        super(message);
    }
}

// src/main/java/com/example/library/book/BookNotFoundException.java
public class BookNotFoundException extends NotFoundException {
    public BookNotFoundException(Long id) {
        super("Book " + id + " not found");
    }
}

// src/main/java/com/example/library/loan/BookAlreadyOnLoanException.java
public class BookAlreadyOnLoanException extends RuntimeException {
    private final Long bookId;

    public BookAlreadyOnLoanException(Long bookId) {
        super("Book " + bookId + " is already on loan");
        this.bookId = bookId;
    }

    public Long getBookId() {
        return bookId;
    }
}
```

```java norun
// src/main/java/com/example/library/common/ApiExceptionHandler.java
package com.example.library.common;

import com.example.library.loan.BookAlreadyOnLoanException;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import java.util.TreeMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {
    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(NotFoundException.class)
    ResponseEntity<ApiError> notFound(NotFoundException ex, HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, ex.getMessage(), null, request);
    }

    @ExceptionHandler(BookAlreadyOnLoanException.class)
    ResponseEntity<ApiError> conflict(BookAlreadyOnLoanException ex, HttpServletRequest request) {
        return build(HttpStatus.CONFLICT, ex.getMessage(), null, request);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ApiError> validation(MethodArgumentNotValidException ex, HttpServletRequest request) {
        Map<String, String> fieldErrors = new TreeMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(fe -> fieldErrors.putIfAbsent(fe.getField(), fe.getDefaultMessage()));
        return build(HttpStatus.BAD_REQUEST, "Validation failed", fieldErrors, request);
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ApiError> unexpected(Exception ex, HttpServletRequest request) {
        log.error("Unhandled error on {} {}", request.getMethod(), request.getRequestURI(), ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Unexpected error", null, request);
    }

    private ResponseEntity<ApiError> build(HttpStatus status, String message, Map<String, String> fieldErrors,
                                           HttpServletRequest request) {
        ApiError body = new ApiError(status.value(), status.getReasonPhrase(), message, fieldErrors,
                request.getRequestURI());
        return ResponseEntity.status(status).body(body);
    }
}
```

The same idea with the built-in standard type:

```java norun
@ExceptionHandler(BookAlreadyOnLoanException.class)
ProblemDetail onLoan(BookAlreadyOnLoanException ex) {
    ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, ex.getMessage());
    problem.setTitle("Book already on loan");
    problem.setProperty("bookId", ex.getBookId());   // extra fields are allowed
    return problem;
}
// -> 409, Content-Type: application/problem+json
//    {"type":"about:blank","title":"Book already on loan","status":409,"detail":"Book 12 is already on loan",
//     "instance":"/api/loans","bookId":12}
```

## Step-by-step walkthrough

1. `ApiError` is the one shape every error has. `@JsonInclude(NON_NULL)` omits `fieldErrors` when there are none.
2. Exceptions express **what** went wrong in business terms; they know nothing about HTTP. The advice class decides
   the status code - a clean separation.
3. `@ExceptionHandler(NotFoundException.class)` catches the base class and all subclasses. When several handlers
   match, Spring picks the **closest** type in the hierarchy.
4. The validation handler converts Spring's `BindingResult` into the simple `fieldErrors` map the frontend wants.
5. The catch-all `Exception` handler is the safety net: it logs the full stack trace once, on the server, and sends
   a generic message. The client never sees SQL or host names.
6. Spring Security exceptions (401/403) happen in filters **before** MVC, so they are not handled here - configure
   the `AuthenticationEntryPoint` and `AccessDeniedHandler` for their bodies.
7. Since Spring Framework 6.1, unmatched URLs raise `NoResourceFoundException`; a catch-all `Exception` handler would
   turn those 404s into 500s unless you extend `ResponseEntityExceptionHandler` or add a handler for it - a common
   surprise when upgrading.

## Common mistakes

* **Try/catch in every controller method.** Repetitive and inconsistent. Throw, and handle centrally.
* **Using `RuntimeException("...")` for everything.** Without specific types you cannot map statuses.
* **Returning 200 with `{"success": false}`.** Breaks HTTP semantics, caches, monitoring and client libraries.
* **Leaking stack traces** with `server.error.include-stacktrace=always` or `ex.toString()` in the body.
* **Logging the same exception at every layer.** Log once, where it is handled.
* **Two error formats** - your custom one and Spring's default - depending on which code path failed. Test the
  common failures (404, 400, 401, 403, 405, 409, 500) and make them look the same.

## Mini assignment

In your Library project add `ApiExceptionHandler` and the exception classes above, plus `DuplicateIsbnException` ->
409. Then write a table in your README with one row per failure: trigger (curl command), expected status, expected
`message`. Include an unknown URL, a wrong HTTP method (`PATCH /api/books/1`), and malformed JSON. Make every row
pass, extending the handler where Spring's default body does not match your format.

## Summary

* An exception nobody handles becomes 500; business failures deserve specific 4xx codes.
* Put `@ExceptionHandler` methods in one `@RestControllerAdvice`; handlers match the exception type and its subclasses.
* Use one consistent error body everywhere - a custom record or RFC 9457 `ProblemDetail`.
* Log unexpected errors once on the server and send clients a generic message.
* Next: returning big lists page by page with pagination and sorting.
