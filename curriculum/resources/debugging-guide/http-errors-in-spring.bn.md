---
title: "Spring Boot-এ 401, 403, 404 ও 500 অনুসন্ধান"
summary: "Spring Boot API-তে সবচেয়ে বেশি দেখা চারটি HTTP error-এর ধাপে ধাপে অনুসন্ধান গাইড - প্রতিটির আসল অর্থ কী, কোন log line চালু করবেন, সচরাচর মূল কারণ এবং সমাধান।"
---
# Spring Boot-এ 401, 403, 404 ও 500 অনুসন্ধান

status code আপনাকে বলে দেয় **কোন layer** রিকোয়েস্টটি ফিরিয়ে দিয়েছে। আন্দাজে না খুঁজে সেখান থেকেই শুরু করুন।

```text
request ──> Spring Security filters ──> DispatcherServlet ──> controller ──> service ──> database
             401 / 403 come from here    404 (no handler) here   400 here     500 / 4xx from exceptions here
```

## ধাপ 0 - রিকোয়েস্টটিকে পুনরুৎপাদনযোগ্য ও দৃশ্যমান করুন

1. `curl -i` (`-i` দিলে status ও header দেখা যায়) বা একটি `.http` ফাইল দিয়ে সমস্যাটি আবার ঘটান। সঠিক method, path,
   header ও body লিখে রাখুন।
2. সাময়িকভাবে সঠিক logger-গুলো চালু করুন (`application-dev.yml` বা `/actuator/loggers`):

```yaml
logging:
  level:
    org.springframework.security: DEBUG     # 401 / 403
    org.springframework.web: DEBUG          # 404 / 405 / 400, which handler was chosen
    org.hibernate.SQL: DEBUG                # what the database was asked
```

3. request id (`X-Request-Id`) বা timestamp দিয়ে log-এ রিকোয়েস্টটি খুঁজে বের করুন। যেকোনো stack trace-এর **শেষ**
   `Caused by:` অংশটি আগে পড়ুন - সেটিই মূল কারণ; তার ওপরের সবকিছু শুধু মোড়ক।

## 401 Unauthorized - "আপনি কে, আমি জানি না"

Authentication ব্যর্থ হয়েছে অথবা আদৌ হয়নি। রিকোয়েস্টটি আপনার controller পর্যন্ত পৌঁছায়ইনি।

| কী যাচাই করবেন | কীভাবে |
|---|---|
| header আদৌ আছে কি? | `curl -i -H "Authorization: Bearer $TOKEN" ...` - `Bearer ` prefix বাদ পড়া বা খালি `$TOKEN` ভেরিয়েবলই সবচেয়ে সাধারণ কারণ |
| token কি বৈধ? | মেয়াদ শেষ (`exp` অতীতে), অন্য secret দিয়ে sign করা (ভিন্ন environment), বদলে ফেলা হয়েছে বা কপি করার সময় কেটে গেছে |
| JWT filter কি চলছে? | আপনার filter-এর log line দেখুন; এটি কি `addFilterBefore(...)` দিয়ে যোগ করা হয়েছে? path-টি কি ভুল করে বাদ দেওয়া হয়েছে? |
| HTTP Basic-এ ভুল password? | Security DEBUG log-এ দেখাবে `Failed to authenticate since password does not match stored value` |
| সংরক্ষিত hash-টি কি BCrypt hash? | ডেটাবেসে plain-text password রাখলে কখনোই মিলবে না; `passwordEncoder.encode(...)` দিয়ে user seed করুন |

Log-এ যা দেখে চিনবেন: `ExceptionTranslationFilter : Sending AnonymousAuthenticationToken ... to authentication entry point
since access is denied` - অর্থাৎ রিকোয়েস্টটি anonymous ছিল।

একটি চমক: `httpBasic()` বা `formLogin()` ছাড়া stateless JWT সেটআপে anonymous রিকোয়েস্টের জবাবে Spring Security **403**
দেয়, যদি না আপনি
`.exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))` configure করেন।

## 403 Forbidden - "আপনাকে চিনি, কিন্তু অনুমতি নেই"

Authentication সফল হয়েছে; authorization (বা CSRF) ব্যর্থ হয়েছে।

| কী যাচাই করবেন | কীভাবে |
|---|---|
| user-এর কী কী authority আছে? | Security DEBUG log: `Granted Authorities=[...]`, অথবা `authentication.getAuthorities()` log করুন |
| rule কি `ROLE_` prefix আশা করছে? | `hasRole("ADMIN")`-এর জন্য `ROLE_ADMIN` authority লাগে। `new SimpleGrantedAuthority("ADMIN")` দিয়ে বানানো authority ব্যর্থ হবে। `"ROLE_" + role`, `User.roles(...)` অথবা `hasAuthority("ADMIN")` ব্যবহার করুন |
| কোন rule-টি মিলেছে? | `requestMatchers` ওপর থেকে নিচে যাচাই হয়; নির্দিষ্ট rule-এর ওপরে থাকা চওড়া rule-টিই জিতে যায় |
| এটা কি CSRF? | cookie/session ব্যবহার করা অ্যাপে GET চলে অথচ POST/PUT/DELETE 403 দেয়: CSRF token নেই। stateless token API-তে সাধারণত CSRF বন্ধ রাখা হয় |
| এটা কি method security? | কোনো `@PreAuthorize` মেথড থেকে `AccessDeniedException` ছোড়া হয়েছে; SpEL expression ও parameter-এর নাম যাচাই করুন |
| Ownership যাচাই | username যদি e-mail না হয়, তাহলে `@PreAuthorize("#email == authentication.name")` ব্যর্থ হয় |

Log-এ যা দেখে চিনবেন: `Sending UsernamePasswordAuthenticationToken [Principal=..., Granted Authorities=[...]] to access
denied handler since access is denied`।

## 404 Not Found - দুটি একেবারে ভিন্ন অর্থ

**A. কোনো handler মেলেনি** (controller কখনো চলেইনি)। Spring Framework 6.1 / Boot 3.2 থেকে body-তে লেখা থাকে
`No static resource api/books/3.` এবং log-এ দেখা যায় `NoResourceFoundException`।

| কী যাচাই করবেন | কীভাবে |
|---|---|
| path-এ বানান ভুল বা একবচন/বহুবচন | `@RequestMapping("/api/book")` বনাম `/api/books` |
| শেষের slash | Spring 6-এ ডিফল্টভাবে `/api/books/` আর `/api/books` মেলে না |
| Context path | `server.servlet.context-path=/library` থাকলে URL হবে `/library/api/books` |
| controller scan হয়নি | class-টি `@SpringBootApplication` package-এর বাইরে, বা `@RestController` নেই; startup log-এ এর কোনো mapping থাকে না |
| ভুল HTTP method | সেটি **405** (`HttpRequestMethodNotSupportedException`), 404 নয় - method যাচাই করুন |

Log-এ যা দেখে চিনবেন (`org.springframework.web=DEBUG` দিলে): `Mapped to com.example...Controller#method(...)`-এর বদলে
`Mapped to ResourceHttpRequestHandler [...]`।

**B. Handler চলেছে এবং বলেছে "পাওয়া যায়নি"** - আপনার কোড `BookNotFoundException` ছুড়েছে অথবা
`ResponseEntity.notFound()` ফেরত দিয়েছে। log-এ দেখাবে `Mapped to ...BookController#findById(Long)`। এবার ডেটা যাচাই করুন:
**এই** environment-এর ডেটাবেসে কি id 3 আছে? কোনো filter (soft-delete flag, tenant, owner check) কি সেটিকে আড়াল করছে?

আরও খেয়াল রাখুন: সবকিছু ধরে এমন `@ExceptionHandler(Exception.class)` একটি `NoResourceFoundException`-কে **500**-এ
বদলে দিতে পারে - এটিকে আলাদাভাবে handle করুন অথবা `ResponseEntityExceptionHandler` extend করুন।

## 500 Internal Server Error - যে exception কেউ handle করেনি

server log-এ stack trace সবসময়ই থাকে: `Servlet.service() for servlet [dispatcherServlet] ... threw exception
[Request processing failed: <ExceptionType>: <message>] with root cause`।

| log-এ থাকা মূল কারণ | সচরাচর কেন হয় | সমাধান |
|---|---|---|
| `NullPointerException ... because "x" is null` | ডেটা নেই বা validation নেই | ইনপুট validate করুন (`@Valid`), `Optional` ঠিকভাবে সামলান |
| `LazyInitializationException: could not initialize proxy - no session` | transaction-এর বাইরে lazy association ছোঁয়া হয়েছে | `@Transactional(readOnly = true)`-এর ভেতরে DTO-তে map করুন, অথবা `join fetch` / `@EntityGraph` |
| `DataIntegrityViolationException` (unique / not-null / FK) | duplicate বা অবৈধ ডেটা DB পর্যন্ত পৌঁছেছে | আগে service-এ যাচাই করে 409/400 ফেরত দিন; constraint-টি রেখে দিন |
| business rule থেকে আসা `IllegalStateException` / custom exception | প্রত্যাশিত পরিস্থিতি, অথচ কোনো handler নেই | আলাদা exception + `@ExceptionHandler` -> 409/422 |
| `HttpMessageNotWritableException` / অসীম recursion | দ্বিমুখী link-ওয়ালা entity Jackson serialise করছে | DTO ফেরত দিন |
| `JpaSystemException` / `SQLGrammarException` | entity আর schema মিলছে না, বা ভুল native SQL | Flyway migration, startup-এ `ddl-auto=validate` |
| `ResourceAccessException` / timeout | কোনো remote service ধীর বা বন্ধ | timeout, retry, circuit breaker, 503 রেসপন্স |
| `OptimisticLockingFailureException` | একই row-তে একযোগে update | retry করুন বা 409 দিন |

সুস্থ API-র নিয়ম: business failure কখনো 500 হবে না; একটি catch-all handler stack trace **একবারই** log করবে এবং একটি
সাধারণ বার্তা ফেরত দেবে; client কখনো stack trace দেখবে না (`server.error.include-stacktrace=never`, এটাই ডিফল্ট)।

## Startup failure (অ্যাপটি চালুই হয় না)

| বার্তা | অর্থ |
|---|---|
| `UnsatisfiedDependencyException ... No qualifying bean of type 'X'` | X কেউ সরবরাহ করছে না: scan হয়নি, annotation নেই, `@Profile`, বা auto-config বন্ধ |
| `NoUniqueBeanDefinitionException ... expected single matching bean but found 2` | `@Primary` বা `@Qualifier` যোগ করুন |
| `The dependencies of some of the beans form a cycle` | design নতুন করে ভাবুন; circular reference চালু করবেন না |
| `Failed to configure a DataSource: 'url' attribute is not specified` | DB setting বা embedded DB ছাড়াই JPA starter যোগ করা হয়েছে |
| `Port 8080 was already in use` | অন্য কোনো process (প্রায়ই আপনার আগের রানটি) port-টি ধরে রেখেছে |
| `FlywayValidateException ... checksum mismatch` | প্রয়োগ হয়ে যাওয়া একটি migration সম্পাদনা করা হয়েছে - আগের অবস্থায় ফিরিয়ে নতুন version যোগ করুন |
| `PropertyReferenceException: No property 'x' found for type 'Book'` | derived query method-এর নামে বানান ভুল |

## যেকোনো HTTP error-এর জন্য ছোট চেকলিস্ট

1. কোন status, কোন layer? (ওপরের ছকটি দেখুন)
2. `curl -i` দিয়ে পুনরুৎপাদন করুন; রিকোয়েস্টটি সংরক্ষণ করুন।
3. সংশ্লিষ্ট DEBUG logger চালু করুন; request id খুঁজে বের করুন।
4. সবচেয়ে গভীরের `Caused by:` পড়ুন।
5. উপসর্গ নয়, কারণটি ঠিক করুন - তারপর একটি টেস্ট যোগ করুন যা মূল রিকোয়েস্টটি পুনরুৎপাদন করে এবং সঠিক status
   assert করে।
