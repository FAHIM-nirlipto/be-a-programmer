---
title: "REST API তে Exception Handling"
objectives:
  - unhandled exception কেন 500 হয়ে যায় এবং business error এর জন্য তা কেন সাধারণত ভুল, তা ব্যাখ্যা করা।
  - "@RestControllerAdvice ও @ExceptionHandler দিয়ে error handling এক জায়গায় আনা।"
  - validation ব্যর্থতার field error সহ একটি সামঞ্জস্যপূর্ণ error body, অথবা RFC 9457 ProblemDetail রিটার্ন করা।
  - অপ্রত্যাশিত error একবার log করা, ক্লায়েন্টের কাছে stack trace ফাঁস না করে।
quiz:
  - question: "\"একজন সদস্য আগে থেকে loan এ থাকা একটি বই ধার নিতে চাইল\" - কোন status মানানসই?"
    options: ["400 Bad Request", "404 Not Found", "409 Conflict", "500 Internal Server Error"]
    explanation: রিকোয়েস্টটি সুগঠিত এবং resource গুলো আছে, কিন্তু resource এর বর্তমান অবস্থার সাথে সংঘাত হচ্ছে।
  - question: "@RestControllerAdvice কী করে?"
    options:
      - "generated documentation এ উপদেশমূলক মন্তব্য যোগ করে"
      - "এমন একটি bean ঘোষণা করে যার @ExceptionHandler method গুলো সব controller এ প্রযোজ্য এবং রিটার্ন মান response body হিসেবে লেখা হয়"
      - "ব্যর্থ রিকোয়েস্ট আবার চেষ্টা করে"
      - "request body যাচাই করে"
    explanation: এটি @ControllerAdvice + @ResponseBody - exception কে HTTP response বানানোর একটি সার্বিক জায়গা।
  - question: Exception এর catch-all handler কেন ক্লায়েন্টকে ex.getMessage() রিটার্ন করা উচিত নয়?
    options:
      - "এটি খুব লম্বা"
      - "অপ্রত্যাশিত exception এর message ভেতরের তথ্য (SQL, ক্লাসের নাম, ফাইল path) ফাঁস করতে পারে, যা আক্রমণকারীর কাজে লাগে"
      - "Jackson message serialise করতে পারে না"
      - "এতে status বদলে 200 হয়ে যায়"
    explanation: correlation id সহ বিস্তারিত সার্ভারে log করুন; ক্লায়েন্টকে সাধারণ message পাঠান।
  - question: "exception handler type hierarchy অনুযায়ী মেলে। এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: NotFound এর handler প্রতিটি subclass ও ধরে, ঠিক যেমন @ExceptionHandler(NotFound.class) করে।
  - question: "দুটি handler মেলে। এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: NumberFormatException extend করে IllegalArgumentException কে, যা hierarchy তে RuntimeException এর চেয়ে কাছে।
  - question: "আপনার @RestControllerAdvice এ Exception এর একটি handler আছে, তবু token ছাড়া রিকোয়েস্ট Spring Security-র 401 body ই পায়। কেন?"
    options:
      - "handler টি আগে ঘোষণা করতে হবে"
      - "401 এর body থাকতে পারে না"
      - "security filter রিকোয়েস্টটি Spring MVC তে পৌঁছানোর আগেই প্রত্যাখ্যান করে, তাই controller advice exception টি দেখেই না"
      - "Exception এর মধ্যে security exception পড়ে না"
    explanation: filter চলে DispatcherServlet এর আগে। সেই response গুলোর জন্য AuthenticationEntryPoint ও AccessDeniedHandler কনফিগার করুন।
exercise:
  prompt: >
    একটি @RestControllerAdvice এর মডেল বানান। handler রেজিস্টার করা আছে base exception type এর জন্য (NotFoundException ->
    404, ConflictException -> 409)। Spring এর মতো handler কে subclass ও ধরতে হবে: রেজিস্টার করা type না পাওয়া পর্যন্ত
    getSuperclass() ধরে উপরে উঠুন। যা কিছু সামলানো হয়নি তা 500, যার message সাধারণ "Unexpected error" - কখনো exception এর
    নিজের message নয়। resolve() ঠিক করুন যাতে চারটি error body মিলে যায়।
  hint: "Loop: for (Class<?> c = ex.getClass(); c != null && status == null; c = c.getSuperclass()) status = HANDLERS.get(c); আর কিছু না মিললে status 500 সেট করুন এবং message ও \"Unexpected error\" করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

error আপনার API-র অংশ। status code ও একটি অনুমানযোগ্য JSON body দেখে frontend developer কে জানতে হয় "এই বইটি নেই" দেখাবেন,
কোনো form field হাইলাইট করবেন, নাকি "পরে আবার চেষ্টা করুন" দেখাবেন। business rule এর ব্যর্থতা 500 হয়ে বেরোলে একসাথে তিনটি
ক্ষতি হয়: ক্লায়েন্ট কোনো কাজের message পায় না, monitoring মিথ্যা alarm বাজায়, আর আসল সার্ভার ব্যর্থতা হট্টগোলে ডুবে যায়।
পরিচ্ছন্ন error handling একটি professional API-র সবচেয়ে স্পষ্ট লক্ষণগুলোর একটি।

## সহজ ব্যাখ্যা

কোনো controller (বা তার কল করা কিছু) exception ছুড়লে Spring MVC তার exception resolver গুলোকে ক্রমে জিজ্ঞেস করে, "তুমি কি
একে response বানাতে পারো?":

1. আপনার `@ExceptionHandler` method - আগে controller এর নিজেরগুলো, তারপর `@ControllerAdvice` ক্লাসেরগুলো।
2. `@ResponseStatus` দিয়ে চিহ্নিত exception, অথবা `ResponseStatusException`।
3. framework exception এর জন্য Spring এর নিজের ডিফল্ট (validation 400, অসমর্থিত method 405, অনুপস্থিত resource 404)।

কেউ না সামলালে exception টি servlet container পর্যন্ত বেরিয়ে যায় এবং ক্লায়েন্ট পায় **500**।

`@RestControllerAdvice` ক্লাস হলো error handling এর প্রচলিত ঠিকানা: এক জায়গায় প্রতিটি **exception type** কে একটি **status
code** ও একটি **body** তে ম্যাপ করা হয়। handler subclass ও ধরে, তাই `NotFoundException` এর মতো base ক্লাসের একটি handler
`BookNotFoundException` ও `AuthorNotFoundException` দুটোই কভার করে।

body-র জন্য দুটি ভালো বিকল্প:

* নিজের একটি সামঞ্জস্যপূর্ণ format, যেমন এই academy-র প্রজেক্টগুলোতে ব্যবহৃত:
  `{"status", "error", "message", "fieldErrors", "path"}`।
* standard **`ProblemDetail`** (RFC 9457, আগে RFC 7807), যা Spring 6 এ বিল্ট-ইন। `spring.mvc.problemdetails.enabled=true`
  দিলে Spring এর নিজের error ও এটি ব্যবহার করে।

একটি বেছে নিন এবং **সব জায়গায়** সেটি ব্যবহার করুন।

## বাস্তব জীবনের উপমা

হাসপাতালের রিসেপশন প্রতিটি সমস্যা সোজা জরুরি বিভাগে পাঠায় না। অ্যাপয়েন্টমেন্ট না পাওয়া গেলে যায় শিডিউল ডেস্কে ("আপনার বুকিং
পাচ্ছি না" - 404); ডাবল বুকিং যায় সুপারভাইজারের কাছে ("ওই সময়টি আগেই নেওয়া" - 409); ভুল পূরণ করা ফর্ম রোগীর কাছে ফেরত যায়
প্রতিটি ভুল গোল দাগ দিয়ে (field error সহ 400)। শুধু সত্যিকার জরুরি অবস্থাই ER তে পৌঁছায় (500) - আর ER রোগীর হাতে ভেতরের
চিকিৎসা নোট ধরিয়ে দেয় না; বলে "আমরা দেখছি" এবং বিস্তারিত ফাইলে লেখে।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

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

বিল্ট-ইন standard type দিয়ে একই ধারণা:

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

## ধাপে ধাপে বিশ্লেষণ

1. `ApiError` হলো প্রতিটি error এর একমাত্র আকৃতি। `@JsonInclude(NON_NULL)` কোনো field error না থাকলে `fieldErrors` বাদ দেয়।
2. exception বলে **কী** ভুল হলো, business এর ভাষায়; HTTP সম্পর্কে সে কিছুই জানে না। status code ঠিক করে advice ক্লাস -
   পরিচ্ছন্ন বিভাজন।
3. `@ExceptionHandler(NotFoundException.class)` base ক্লাস ও সব subclass ধরে। একাধিক handler মিললে Spring hierarchy তে
   **সবচেয়ে কাছের** type টি বেছে নেয়।
4. validation handler Spring এর `BindingResult` কে frontend যা চায় সেই সরল `fieldErrors` map এ রূপান্তর করে।
5. catch-all `Exception` handler হলো নিরাপত্তা জাল: সার্ভারে একবার পুরো stack trace log করে এবং সাধারণ message পাঠায়।
   ক্লায়েন্ট কখনো SQL বা host নাম দেখে না।
6. Spring Security exception (401/403) ঘটে MVC-র **আগে** filter এ, তাই এখানে সামলানো হয় না - তাদের body-র জন্য
   `AuthenticationEntryPoint` ও `AccessDeniedHandler` কনফিগার করুন।
7. Spring Framework 6.1 থেকে মিল না পাওয়া URL এ `NoResourceFoundException` ওঠে; `ResponseEntityExceptionHandler` extend বা
   তার জন্য আলাদা handler না দিলে catch-all `Exception` handler সেই 404 গুলোকে 500 বানিয়ে ফেলবে - upgrade করার সময় একটি
   সাধারণ চমক।

## আরেকটি উদাহরণ

catch-all `Exception` handler ভালো নিরাপত্তা জাল, কিন্তু একা থাকলে সে বেশি ধরে ফেলে: যে framework exception গুলোর 404, 405 বা
400 হওয়ার কথা সেগুলোও 500 হয়ে যায়। এই মডেলটি চারটি ব্যর্থতা দুবার সমাধান করে - একবার শুধু catch-all দিয়ে, আরেকবার নির্দিষ্ট
handler যোগ করে। তিনটি ছোট ক্লাস Spring এর `NoResourceFoundException`, `HttpRequestMethodNotSupportedException` ও
`HttpMessageNotReadableException` এর প্রতিনিধি।

```java
import java.util.LinkedHashMap;
import java.util.Map;

public class Main {
    static class NoResourceFound extends Exception {}
    static class MethodNotSupported extends Exception {}
    static class UnreadableBody extends Exception {}

    static String handle(Map<Class<?>, Integer> handlers, Exception ex) {
        for (Class<?> c = ex.getClass(); c != null; c = c.getSuperclass()) {
            Integer status = handlers.get(c);                  // closest type is found first
            if (status != null) {
                return status + (status >= 500 ? " (logged with stack trace)" : "");
            }
        }
        return "500 (container default)";
    }

    public static void main(String[] args) {
        Map<Class<?>, Integer> catchAllOnly = new LinkedHashMap<>();
        catchAllOnly.put(Exception.class, 500);

        Map<Class<?>, Integer> complete = new LinkedHashMap<>(catchAllOnly);
        complete.put(NoResourceFound.class, 404);
        complete.put(MethodNotSupported.class, 405);
        complete.put(UnreadableBody.class, 400);

        Map<String, Exception> failures = new LinkedHashMap<>();
        failures.put("GET /api/boks", new NoResourceFound());
        failures.put("PATCH /api/books/1", new MethodNotSupported());
        failures.put("POST with broken JSON", new UnreadableBody());
        failures.put("NullPointerException", new NullPointerException());

        failures.forEach((name, ex) -> System.out.println(
                name + ": before=" + handle(catchAllOnly, ex) + " after=" + handle(complete, ex)));
    }
}
```

এখানে নতুন যা আছে:

* **সবচেয়ে কাছের type** এর handler জেতে। exception এর ক্লাস থেকে superclass ধরে উপরে উঠলে `Exception` পর্যন্ত পৌঁছানোর আগেই
  সেটি পাওয়া যায়।
* শুধু catch-all থাকলে ভুল টাইপ করা URL, ভুল method আর ভাঙা JSON সবই সার্ভার crash এর মতো দেখায় এবং log ভরে ওঠে stack
  trace এ।
* তিনটি handler যোগ করার পর সেগুলো উত্তর দেয় `404`, `405` ও `400`, আর শুধু `NullPointerException` - সত্যিকার বাগ - তখনও
  `500 (logged with stack trace)`।
* আসল প্রজেক্টে `ResponseEntityExceptionHandler` extend করলে এই framework ক্ষেত্রগুলোর বেশিরভাগ একবারেই পেয়ে যান।

## সাধারণ ভুলগুলো

* **প্রতিটি controller method এ try/catch।** পুনরাবৃত্তিমূলক ও অসামঞ্জস্যপূর্ণ। ছুড়ে দিন, আর কেন্দ্রীয়ভাবে সামলান।
* **সবকিছুর জন্য `RuntimeException("...")`।** নির্দিষ্ট type ছাড়া status ম্যাপ করা যায় না।
* **`{"success": false}` সহ 200 রিটার্ন।** HTTP semantics, cache, monitoring ও client library সব ভাঙে।
* `server.error.include-stacktrace=always` বা body তে `ex.toString()` দিয়ে **stack trace ফাঁস করা**।
* **একই exception প্রতিটি স্তরে log করা।** যেখানে সামলানো হয় সেখানে একবার log করুন।
* **দুই রকম error format** - আপনার নিজেরটা আর Spring এর ডিফল্ট - কোন code path ব্যর্থ হলো তার উপর নির্ভর করে। সাধারণ
  ব্যর্থতাগুলো (404, 400, 401, 403, 405, 409, 500) test করুন এবং সেগুলো একই রকম দেখান।

## নিজে চেষ্টা করুন

উপরের উদাহরণ নিয়ে তিনটি ছোট অনুশীলন।

1. **নতুন ব্যর্থতা।** `AccessDenied` নামে একটি ক্লাস এবং সেটি ছোড়ে এমন একটি ব্যর্থতা যোগ করুন। *প্রত্যাশিত:*
   `before=500 (logged with stack trace) after=500 (logged with stack trace)`; `complete` এ তার জন্য 403 রেজিস্টার করার পর
   `after=403`।
2. **উত্তরাধিকারে পাওয়া handler।** `class NoSuchPage extends NoResourceFound {}` এবং সেটি ছোড়ে এমন একটি ব্যর্থতা যোগ করুন,
   নতুন কিছু রেজিস্টার না করে। *প্রত্যাশিত:* `after=404`।
3. **কোনো advice নেই।** খালি map দিয়ে `handle` কল করুন। *প্রত্যাশিত:* `500 (container default)`।

API-র সাফল্যগুলোর মতোই যত্ন নিয়ে ব্যর্থতাগুলো test করুন: প্রতিটি হলো ক্লায়েন্টকে দেওয়া একটি প্রতিশ্রুতি।

## ছোট অ্যাসাইনমেন্ট

আপনার Library প্রজেক্টে উপরের `ApiExceptionHandler` ও exception ক্লাসগুলো যোগ করুন, সাথে `DuplicateIsbnException` -> 409।
তারপর README তে প্রতিটি ব্যর্থতার জন্য এক সারি করে একটি টেবিল লিখুন: trigger (curl command), প্রত্যাশিত status, প্রত্যাশিত
`message`। একটি অজানা URL, ভুল HTTP method (`PATCH /api/books/1`) ও বিকৃত JSON অন্তর্ভুক্ত করুন। যেখানে Spring এর ডিফল্ট
body আপনার format এর সাথে মেলে না সেখানে handler বাড়িয়ে প্রতিটি সারি পাস করান।

## সারসংক্ষেপ

* কেউ না সামলানো exception হয় 500; business ব্যর্থতার প্রাপ্য নির্দিষ্ট 4xx code।
* `@ExceptionHandler` method গুলো একটি `@RestControllerAdvice` এ রাখুন; handler exception type ও তার subclass ধরে।
* সব জায়গায় একটি সামঞ্জস্যপূর্ণ error body ব্যবহার করুন - নিজস্ব record অথবা RFC 9457 `ProblemDetail`।
* অপ্রত্যাশিত error সার্ভারে একবার log করুন এবং ক্লায়েন্টকে সাধারণ message পাঠান।
* এরপর: pagination ও sorting দিয়ে বড় list page ধরে ধরে ফেরত দেওয়া।
