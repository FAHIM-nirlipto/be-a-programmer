---
id: http-errors-in-spring
title: Investigating 401, 403, 404 and 500 in Spring Boot
category: debugging-guide
tracks: [java]
languages: [java]
summary: A step-by-step investigation guide for the four HTTP errors you will see most in a Spring Boot API - what each really means, which log lines to turn on, the usual root causes and how to fix them.
---
# Investigating 401, 403, 404 and 500 in Spring Boot

The status code tells you **which layer** rejected the request. Start there instead of guessing.

```text
request ──> Spring Security filters ──> DispatcherServlet ──> controller ──> service ──> database
             401 / 403 come from here    404 (no handler) here   400 here     500 / 4xx from exceptions here
```

## Step 0 - make the request reproducible and visible

1. Reproduce with `curl -i` (the `-i` shows status and headers) or an `.http` file. Note the exact method, path,
   headers and body.
2. Turn on the right loggers temporarily (`application-dev.yml` or `/actuator/loggers`):

```yaml
logging:
  level:
    org.springframework.security: DEBUG     # 401 / 403
    org.springframework.web: DEBUG          # 404 / 405 / 400, which handler was chosen
    org.hibernate.SQL: DEBUG                # what the database was asked
```

3. Find the request in the log by its request id (`X-Request-Id`) or timestamp. Read the **last** `Caused by:`
   of any stack trace first - it is the root cause; everything above it is wrapping.

## 401 Unauthorized - "I do not know who you are"

Authentication failed or never happened. The request never reached your controller.

| Check | How |
|---|---|
| Is the header there at all? | `curl -i -H "Authorization: Bearer $TOKEN" ...` - a missing `Bearer ` prefix or an empty `$TOKEN` variable is the most common cause |
| Is the token valid? | expired (`exp` in the past), signed with another secret (different environment), tampered or truncated when copied |
| Does the JWT filter run? | log line from your filter; is it added with `addFilterBefore(...)`? Is the path excluded by mistake? |
| Wrong password with HTTP Basic? | Security DEBUG log shows `Failed to authenticate since password does not match stored value` |
| Is the stored hash a BCrypt hash? | a plain-text password in the database never matches; seed users with `passwordEncoder.encode(...)` |

Log signature: `ExceptionTranslationFilter : Sending AnonymousAuthenticationToken ... to authentication entry point
since access is denied` - the request was anonymous.

Surprise: in a stateless JWT setup without `httpBasic()` or `formLogin()`, Spring Security answers **403** for
anonymous requests unless you configure
`.exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))`.

## 403 Forbidden - "I know you, but no"

Authentication worked; authorization (or CSRF) failed.

| Check | How |
|---|---|
| What authorities does the user have? | Security DEBUG log: `Granted Authorities=[...]`, or log `authentication.getAuthorities()` |
| Does the rule expect a `ROLE_` prefix? | `hasRole("ADMIN")` needs the authority `ROLE_ADMIN`. Authorities built as `new SimpleGrantedAuthority("ADMIN")` will fail. Use `"ROLE_" + role`, `User.roles(...)`, or `hasAuthority("ADMIN")` |
| Which rule matched? | `requestMatchers` are evaluated top-down; a broad rule above a specific one wins |
| Is it CSRF? | a POST/PUT/DELETE that fails with 403 while GET works, in an app using cookies/sessions: the CSRF token is missing. Stateless token APIs usually disable CSRF |
| Is it method security? | `AccessDeniedException` thrown from a `@PreAuthorize` method; check the SpEL expression and parameter names |
| Ownership checks | `@PreAuthorize("#email == authentication.name")` fails if the username is not the e-mail |

Log signature: `Sending UsernamePasswordAuthenticationToken [Principal=..., Granted Authorities=[...]] to access
denied handler since access is denied`.

## 404 Not Found - two very different meanings

**A. No handler matched** (the controller never ran). Since Spring Framework 6.1 / Boot 3.2 the body says
`No static resource api/books/3.` and the log shows `NoResourceFoundException`.

| Check | How |
|---|---|
| Path typo or singular/plural | `@RequestMapping("/api/book")` vs `/api/books` |
| Trailing slash | `/api/books/` does not match `/api/books` by default in Spring 6 |
| Context path | `server.servlet.context-path=/library` means the URL is `/library/api/books` |
| Controller not scanned | class outside the `@SpringBootApplication` package, or missing `@RestController`; the startup log has no mapping for it |
| Wrong HTTP method | that is **405** (`HttpRequestMethodNotSupportedException`), not 404 - check the method |

Log signature (with `org.springframework.web=DEBUG`): `Mapped to ResourceHttpRequestHandler [...]` instead of
`Mapped to com.example...Controller#method(...)`.

**B. The handler ran and said "not found"** - your code threw `BookNotFoundException` or returned
`ResponseEntity.notFound()`. The log shows `Mapped to ...BookController#findById(Long)`. Now check the data: does
id 3 exist in **this** environment's database? Is a filter (soft-delete flag, tenant, owner check) hiding it?

Also note: a catch-all `@ExceptionHandler(Exception.class)` can turn `NoResourceFoundException` into a **500** -
handle it explicitly or extend `ResponseEntityExceptionHandler`.

## 500 Internal Server Error - an exception nobody handled

The server log always has the stack trace: `Servlet.service() for servlet [dispatcherServlet] ... threw exception
[Request processing failed: <ExceptionType>: <message>] with root cause`.

| Root cause in the log | Typical reason | Fix |
|---|---|---|
| `NullPointerException ... because "x" is null` | missing data or missing validation | validate input (`@Valid`), handle `Optional` properly |
| `LazyInitializationException: could not initialize proxy - no session` | lazy association touched outside a transaction | map to DTOs inside `@Transactional(readOnly = true)`, or `join fetch` / `@EntityGraph` |
| `DataIntegrityViolationException` (unique / not-null / FK) | duplicate or invalid data reached the DB | check in the service first and return 409/400; keep the constraint |
| `IllegalStateException` / custom exception from a business rule | expected situation without a handler | dedicated exception + `@ExceptionHandler` -> 409/422 |
| `HttpMessageNotWritableException` / infinite recursion | entity with bidirectional links serialised by Jackson | return DTOs |
| `JpaSystemException` / `SQLGrammarException` | entity and schema disagree, bad native SQL | Flyway migration, `ddl-auto=validate` at startup |
| `ResourceAccessException` / timeouts | a remote service is slow or down | timeouts, retries, circuit breaker, a 503 response |
| `OptimisticLockingFailureException` | concurrent update of the same row | retry or answer 409 |

Rules for a healthy API: business failures never become 500; one catch-all handler logs the stack trace **once**
and returns a generic message; clients never see stack traces (`server.error.include-stacktrace=never`, the default).

## Startup failures (the app does not even run)

| Message | Meaning |
|---|---|
| `UnsatisfiedDependencyException ... No qualifying bean of type 'X'` | nobody provides X: not scanned, missing annotation, `@Profile`, disabled auto-config |
| `NoUniqueBeanDefinitionException ... expected single matching bean but found 2` | add `@Primary` or `@Qualifier` |
| `The dependencies of some of the beans form a cycle` | redesign; do not enable circular references |
| `Failed to configure a DataSource: 'url' attribute is not specified` | JPA starter without DB settings or embedded DB |
| `Port 8080 was already in use` | another process (often your previous run) holds the port |
| `FlywayValidateException ... checksum mismatch` | an applied migration was edited - revert it, add a new version |
| `PropertyReferenceException: No property 'x' found for type 'Book'` | typo in a derived query method name |

## A short checklist for any HTTP error

1. Which status, which layer? (table at the top)
2. Reproduce with `curl -i`; save the request.
3. Turn on the matching DEBUG logger; find the request id.
4. Read the deepest `Caused by:`.
5. Fix the cause, not the symptom - then add a test that reproduces the original request and asserts the
   correct status.
