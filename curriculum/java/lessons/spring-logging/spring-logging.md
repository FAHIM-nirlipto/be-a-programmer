---
id: spring-logging
title: "Logging in Spring Boot with SLF4J and Logback"
module: spring-logging
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [spring-api-docs]
objectives:
  - Log with SLF4J using levels and parameterised messages.
  - Configure log levels per package in application.yml and understand level inheritance.
  - Add a request id to every log line with MDC.
  - Switch to structured JSON logs and keep secrets out of logs.
challenges: [spring-logging-ch-log-levels]
quiz:
  - type: choice
    question: Which call is the best way to log a value?
    options:
      - "log.debug(\"Loaded book \" + book.getId());"
      - "log.debug(\"Loaded book {}\", book.getId());"
      - "System.out.println(\"Loaded book \" + book.getId());"
      - "log.error(\"Loaded book {}\", book.getId());"
    answer: 1
    explanation: Placeholders avoid building the string when DEBUG is off, and the level matches the meaning of the message.
  - type: choice
    question: "Config: root=WARN, com.example.library=INFO. What is the effective level of com.example.library.book.BookService?"
    options: ["WARN", "INFO", "DEBUG", "OFF"]
    answer: 1
    explanation: A logger inherits the level of its closest configured ancestor - com.example.library.
  - type: choice
    question: What is MDC used for?
    options:
      - "Encrypting log files"
      - "Attaching key/value context (such as a request id) to every log line written by the current thread"
      - "Rotating log files by size"
      - "Sending logs to the database"
    answer: 1
    explanation: The Mapped Diagnostic Context lets you correlate all lines of one request, even across classes.
  - type: output
    question: "Levels as numbers: TRACE=0, DEBUG=1, INFO=2, WARN=3, ERROR=4. What does this print?"
    code: |
      int threshold = 2;
      int[] calls = {1, 2, 4, 0, 3};
      int printed = 0;
      for (int level : calls) if (level >= threshold) printed++;
      System.out.println(printed);
    answer: "3"
    explanation: INFO, ERROR and WARN pass an INFO threshold; DEBUG and TRACE are dropped.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      String line = "GET /reset?token=abc123&user=rafi";
      System.out.println(line.replaceAll("token=[^&\\s]+", "token=***"));
    answer: "GET /reset?token=***&user=rafi"
    explanation: The pattern replaces the value up to the next & or space, so the secret is masked and the rest stays readable.
  - type: choice
    question: "A catch block does `log.error(\"Import failed\", e); throw e;` and a global exception handler also logs it with a stack trace. What is the problem?"
    options:
      - "The second log call is silently ignored"
      - "One failure appears twice, which makes people think two things broke and inflates error alerts"
      - "log.error cannot take an exception"
      - "Rethrowing is not allowed after logging"
    answer: 1
    explanation: >
      Log an exception once, at the place that handles it. Lower layers either add context to the exception or let
      it pass through.
exercise:
  prompt: >
    Build the core of a logging framework: each logger's effective level comes from the closest configured
    ancestor package (falling back to "root"), and a message is printed only if its level is at least that
    effective level. The starter always uses the root level. Fix effectiveLevel() so the output matches.
  language: java
  starter: |
    import java.util.List;
    import java.util.Map;

    public class Main {
        enum Level { TRACE, DEBUG, INFO, WARN, ERROR }

        static final Map<String, Level> CONFIG = Map.of(
                "root", Level.WARN,
                "com.example.library", Level.INFO,
                "com.example.library.loan", Level.DEBUG);

        static Level effectiveLevel(String loggerName) {
            // TODO: walk up the package hierarchy: a.b.c -> a.b -> a -> root
            return CONFIG.get("root");
        }

        static void log(String logger, Level level, String message) {
            if (level.compareTo(effectiveLevel(logger)) >= 0) {
                System.out.println(level + " [" + logger + "] " + message);
            }
        }

        public static void main(String[] args) {
            log("com.example.library.loan.LoanService", Level.TRACE, "borrow() called with bookId=12");
            log("com.example.library.loan.LoanService", Level.DEBUG, "Checking active loans for book 12");
            log("com.example.library.book.BookService", Level.DEBUG, "Marking book 12 as borrowed");
            log("com.example.library.book.BookService", Level.INFO, "Book 12 borrowed, due 2026-12-03");
            log("org.hibernate.SQL", Level.DEBUG, "select b1_0.id from book b1_0 where b1_0.id=?");
            log("org.hibernate.SQL", Level.WARN, "Query took 2140 ms");
        }
    }
  expectedOutput: |
    DEBUG [com.example.library.loan.LoanService] Checking active loans for book 12
    INFO [com.example.library.book.BookService] Book 12 borrowed, due 2026-12-03
    WARN [org.hibernate.SQL] Query took 2140 ms
  hint: "Start with name = loggerName; while name contains a dot: if CONFIG has name, return it; else name = name.substring(0, name.lastIndexOf('.')). Check the last segment too, then fall back to root."
  solution: |
    import java.util.List;
    import java.util.Map;

    public class Main {
        enum Level { TRACE, DEBUG, INFO, WARN, ERROR }

        static final Map<String, Level> CONFIG = Map.of(
                "root", Level.WARN,
                "com.example.library", Level.INFO,
                "com.example.library.loan", Level.DEBUG);

        static Level effectiveLevel(String loggerName) {
            String name = loggerName;
            while (true) {
                Level configured = CONFIG.get(name);
                if (configured != null) return configured;
                int dot = name.lastIndexOf('.');
                if (dot < 0) return CONFIG.get("root");
                name = name.substring(0, dot);
            }
        }

        static void log(String logger, Level level, String message) {
            if (level.compareTo(effectiveLevel(logger)) >= 0) {
                System.out.println(level + " [" + logger + "] " + message);
            }
        }

        public static void main(String[] args) {
            log("com.example.library.loan.LoanService", Level.TRACE, "borrow() called with bookId=12");
            log("com.example.library.loan.LoanService", Level.DEBUG, "Checking active loans for book 12");
            log("com.example.library.book.BookService", Level.DEBUG, "Marking book 12 as borrowed");
            log("com.example.library.book.BookService", Level.INFO, "Book 12 borrowed, due 2026-12-03");
            log("org.hibernate.SQL", Level.DEBUG, "select b1_0.id from book b1_0 where b1_0.id=?");
            log("org.hibernate.SQL", Level.WARN, "Query took 2140 ms");
        }
    }
---

## Why it matters

When a member writes "I could not borrow a book at 14:32 yesterday", logs are often the only evidence of what
happened. Good logs let you reconstruct one request out of thousands; bad logs are either silent at the crucial
moment or so noisy that the important line drowns. Logs also have a dark side: passwords and tokens written to a
log file are a security incident. Professional logging is a small set of habits, and Spring Boot gives you
excellent defaults to build them on.

## The simple explanation

Spring Boot uses **SLF4J** as the logging API (what your code calls) and **Logback** as the implementation (what
writes the lines). You create one logger per class:

```java norun
private static final Logger log = LoggerFactory.getLogger(LoanService.class);
```

Every message has a **level**, from most detailed to most serious:

| Level | Use for |
|---|---|
| `TRACE` | very fine-grained steps, almost never enabled |
| `DEBUG` | details useful while investigating: ids, decisions, SQL |
| `INFO` | important business events: "book 12 borrowed", "application started" |
| `WARN` | something unusual that the system handled: a retry, a slow query, a rejected login |
| `ERROR` | something failed and needs attention: an unhandled exception, a broken integration |

A logger prints messages at its **effective level and above**. Levels are configured per package, and a logger
inherits from its closest configured parent - `com.example.library.loan.LoanService` uses the level of
`com.example.library.loan` if set, else `com.example.library`, else `root`.

Write messages with `{}` placeholders: `log.info("Book {} borrowed by {}", id, email)`. The string is only built if
the level is enabled, and a final exception argument is printed with its stack trace.

## Real-world analogy

Logging levels are like the volume settings of a building's announcement system. The fire alarm (ERROR) is always
loud everywhere. "Lift 2 is out of service" (WARN) plays in every hallway. Routine announcements (INFO) play in the
lobby. Detailed maintenance chatter (DEBUG) is only switched on in the boiler room while a technician is working
there - and switched off again afterwards, because nobody can work with constant chatter. Turning up one room
without touching the others is exactly per-package log levels.

## Visual explanation

```text
 logging.level:  root=WARN   com.example.library=INFO   com.example.library.loan=DEBUG

 logger name                               effective   log.debug(..)   log.info(..)
 com.example.library.loan.LoanService      DEBUG       printed         printed
 com.example.library.book.BookService      INFO        dropped         printed
 org.springframework.web.DispatcherServlet WARN        dropped         dropped

 2026-11-19T10:15:02.114+06:00  INFO 4120 --- [library] [nio-8080-exec-3] [req=7f3a9c] c.e.library.loan.LoanService : Book 12 borrowed
 └ timestamp                     └level └pid   └app      └thread           └MDC          └logger                       └message
```

## Code example

```java norun
// src/main/java/com/example/library/loan/LoanService.java (excerpt)
package com.example.library.loan;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LoanService {
    private static final Logger log = LoggerFactory.getLogger(LoanService.class);

    // constructor and fields omitted

    @Transactional
    public LoanResponse borrow(Long bookId, String email) {
        log.debug("Borrow requested: bookId={}, member={}", bookId, email);
        if (loanRepository.existsByBookIdAndReturnedAtIsNull(bookId)) {
            log.info("Borrow rejected: book {} already on loan", bookId);
            throw new BookAlreadyOnLoanException(bookId);
        }
        Loan loan = loanRepository.save(newLoan(bookId, email));
        log.info("Book {} borrowed, loan {} due {}", bookId, loan.getId(), loan.getDueDate());
        return LoanResponse.from(loan);
    }
}
```

A filter that gives every request an id, puts it into the MDC and returns it to the client:

```java norun
// src/main/java/com/example/library/common/RequestIdFilter.java
package com.example.library.common;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.UUID;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class RequestIdFilter extends OncePerRequestFilter {
    private static final String HEADER = "X-Request-Id";

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String requestId = request.getHeader(HEADER);
        if (requestId == null || !requestId.matches("[A-Za-z0-9-]{1,64}")) {
            requestId = UUID.randomUUID().toString().substring(0, 8);
        }
        MDC.put("requestId", requestId);
        response.setHeader(HEADER, requestId);
        try {
            chain.doFilter(request, response);
        } finally {
            MDC.remove("requestId");          // threads are reused - always clean up
        }
    }
}
```

```yaml
# application.yml
logging:
  level:
    root: INFO
    com.example.library: INFO
  pattern:
    correlation: "[req=%X{requestId:-}] "
---
# application-dev.yml
logging:
  level:
    com.example.library: DEBUG
    org.hibernate.SQL: DEBUG
---
# application-prod.yml - one JSON object per line for Loki / ELK / CloudWatch (Spring Boot 3.4+)
logging:
  structured:
    format:
      console: ecs
```

## Step-by-step walkthrough

1. One `static final Logger` per class, named after the class, so the package hierarchy controls it.
2. `DEBUG` records the request details useful while investigating; `INFO` records the business outcome. A rejected
   borrow is normal business, so it is INFO, not ERROR - the exception handler returns 409, nothing is broken.
3. Placeholders keep disabled DEBUG calls almost free and the code readable.
4. `RequestIdFilter` runs first for every request, reuses a safe incoming `X-Request-Id` or creates one, and stores
   it in the MDC. Every log line written by that request's thread can now show it.
5. `logging.pattern.correlation` (Boot 3.2+) adds the MDC value to the default console pattern. Clients can quote the
   id from the response header when they report a problem.
6. `finally { MDC.remove(...) }` matters: servlet containers reuse threads, and a stale id would mark the next
   request's lines wrongly.
7. With `logging.structured.format.console: ecs` (Spring Boot 3.4+), each line becomes a JSON document with fields for
   level, logger, message and MDC values - easy for log platforms to search, no fragile regex parsing.

## Another worked example

The first example set levels per package. This one shows what the **MDC** really is: a small map that belongs to
the current thread. It also shows why the `finally` block matters when a thread pool reuses threads.

```java
import java.util.concurrent.*;

public class Main {
    static final ThreadLocal<String> REQUEST_ID = new ThreadLocal<>();

    static void log(String message) {
        String id = REQUEST_ID.get();
        System.out.println("[req=" + (id == null ? "-" : id) + "] " + message);
    }

    static void handle(String id, String action, boolean cleanUp) {
        if (id != null) REQUEST_ID.set(id);
        try {
            log(action);
        } finally {
            if (cleanUp) REQUEST_ID.remove();
        }
    }

    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor(); // one thread, reused
        for (boolean cleanUp : new boolean[] {true, false}) {
            System.out.println("cleanUp=" + cleanUp);
            pool.submit(() -> handle("a1", "borrow book 12", cleanUp)).get();
            pool.submit(() -> handle(null, "nightly job", cleanUp)).get();
        }
        pool.shutdown();
    }
}
```

What is new here:

* `ThreadLocal` gives every thread its own value. SLF4J's `MDC` works the same way, with a map of keys and values.
* The nightly job sets no id. With clean-up it prints `[req=-] nightly job`.
* Without clean-up the same job prints `[req=a1] nightly job`: it inherited another request's id, which would send
  an investigator in the wrong direction.
* The full output is `cleanUp=true`, `[req=a1] borrow book 12`, `[req=-] nightly job`, `cleanUp=false`,
  `[req=a1] borrow book 12`, `[req=a1] nightly job`.

## Common mistakes

* **`System.out.println` and `e.printStackTrace()`.** No levels, no timestamps, no control. Use the logger.
* **Logging secrets.** Never log passwords, JWTs, `Authorization` headers, full card numbers or personal data you
  do not need. Logging an entire request DTO with `toString()` is a common way to leak them.
* **Log and rethrow at every layer.** The same stack trace appears five times. Log where the exception is handled.
* **ERROR for expected situations.** A wrong password is WARN at most; a validation failure is not an error of
  the server. Alerting on ERROR only works if ERROR means "someone must act".
* **String concatenation in DEBUG calls in hot loops.** It builds strings even when DEBUG is off.
* **DEBUG on `root` in production.** Gigabytes of framework noise and possibly sensitive data.

## Try it yourself

Three drills.

1. **One package louder.** In your Library API set `org.springframework.web` to `DEBUG` and send one request.
   *Expected:* extra lines showing the mapped controller method, while other packages stay quiet.
2. **Stack trace or not.** In `jshell` or a test, call `log.error("Failed for {}", 7, new RuntimeException("boom"))`.
   *Expected:* the message ends with `Failed for 7` and the stack trace follows.
3. **Follow one request.** Send a request with the header `X-Request-Id: demo-1` and search the log for it.
   *Expected:* every line of that request shows `[req=demo-1]` and the response carries the same header.

Before you add a log line, ask who will read it and what they will do with it.

## Mini assignment

Add `RequestIdFilter` and logging to your `LoanService` and `ApiExceptionHandler`. Then: (1) borrow a book and find all
log lines of that request by its id; (2) trigger a 409 and a 500 and check that only the 500 is logged at ERROR, once,
with a stack trace; (3) enable structured ECS logging in a `prod` profile and pipe the output through `jq` to filter
by `log.level`. Finally, search your codebase for any log statement that could print a password or token.

## Summary

* Use SLF4J loggers (`LoggerFactory.getLogger(MyClass.class)`) with Logback underneath - Boot's default.
* Choose levels by meaning: DEBUG details, INFO business events, WARN handled anomalies, ERROR failures needing action.
* Configure levels per package in `application.yml`; loggers inherit from the closest configured ancestor.
* Use `{}` placeholders, a request id in the MDC, structured JSON in production - and never log secrets.
* Next: testing Spring applications, from fast slices to full integration tests with Testcontainers.
