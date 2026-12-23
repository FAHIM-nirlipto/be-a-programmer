---
id: spring-boot-basics
title: "Spring Boot: Your First Library API"
module: spring-boot-basics
order: 1
difficulty: intermediate
minutes: 40
language: java
prerequisites: [spring-di]
objectives:
  - Generate a Spring Boot 3.5 project with Spring Initializr and understand its layout.
  - Explain what starters, @SpringBootApplication and auto-configuration do.
  - Run the application with the embedded Tomcat server and call a first endpoint.
  - Read the startup log to see what Boot configured for you.
challenges: [spring-boot-basics-ch-read-startup-log]
quiz:
  - type: choice
    question: What does a "starter" such as spring-boot-starter-web give you?
    options:
      - "A code generator that writes controllers"
      - "A curated set of compatible dependencies (Spring MVC, Jackson, embedded Tomcat...) under one artifact"
      - "A graphical admin console"
      - "A database"
    answer: 1
    explanation: A starter is a dependency descriptor. Its versions are managed by the Spring Boot parent/BOM so they work together.
  - type: choice
    question: "@SpringBootApplication combines which three annotations?"
    options:
      - "@Configuration, @EnableAutoConfiguration, @ComponentScan"
      - "@Component, @Service, @Repository"
      - "@RestController, @RequestMapping, @ResponseBody"
      - "@EnableWebMvc, @EnableJpaRepositories, @EnableCaching"
    answer: 0
    explanation: It marks a configuration class, switches on auto-configuration, and scans the class's package and sub-packages.
  - type: choice
    question: You defined your own ObjectMapper @Bean. What does Jackson auto-configuration do?
    options:
      - "Creates a second ObjectMapper and fails with NoUniqueBeanDefinitionException"
      - "Backs off and uses yours, because its bean is conditional on a missing bean"
      - "Overwrites yours"
      - "Deletes Jackson from the classpath"
    answer: 1
    explanation: Most auto-configured beans carry @ConditionalOnMissingBean - your definition always wins.
  - type: output
    question: "A plain-Java model of an auto-configuration condition. What does it print?"
    code: |
      Set<String> classpath = Set.of("tomcat", "spring-webmvc");
      Set<String> userBeans = Set.of();
      boolean configure = classpath.contains("hikari") && !userBeans.contains("dataSource");
      System.out.println("DataSource configured: " + configure);
    answer: "DataSource configured: false"
    explanation: The class condition fails (no hikari on the classpath), so the auto-configuration is skipped.
  - type: output
    question: "A plain-Java model of component scanning: is a package inside the base package? What does it print?"
    code: |
      String base = "com.example.library";
      for (String pkg : List.of("com.example.library.book", "com.example.libraryutils", "com.example")) {
          System.out.println(pkg + " -> " + (pkg.equals(base) || pkg.startsWith(base + ".")));
      }
    answer: |
      com.example.library.book -> true
      com.example.libraryutils -> false
      com.example -> false
    explanation: Only the base package and the packages below it are scanned. libraryutils merely starts with the same letters - it is a sibling, not a sub-package - and com.example is the parent, which is above the base package.
  - type: choice
    question: The app starts without any error, but GET /api/books answers 404. LibraryApplication is in com.example.library and BookController (with @RestController) is in com.example.catalog. What is the cause?
    options:
      - "@RestController needs an extra @Component annotation"
      - "Tomcat was not started because no port was configured"
      - "The controller is outside the scanned package, so it never became a bean and no mapping was registered"
      - "Jackson could not convert the record to JSON"
    answer: 2
    explanation: "@ComponentScan covers the application class's package and everything below it. com.example.catalog is not below com.example.library, so Spring never sees the controller - there is no error, just no endpoint."
exercise:
  prompt: >
    This model of Spring Boot's auto-configuration checks two conditions for each candidate: the required library
    must be on the classpath (@ConditionalOnClass) and the user must not have defined that bean already
    (@ConditionalOnMissingBean). The starter forgets the second condition. Fix decide() so the output matches.
  language: java
  starter: |
    import java.util.List;
    import java.util.Set;

    public class Main {
        record AutoConfig(String bean, String requiredClass) {}

        static String decide(AutoConfig c, Set<String> classpath, Set<String> userBeans) {
            if (!classpath.contains(c.requiredClass())) return "skipped (class missing)";
            // TODO: back off when the user already defined this bean
            return "configured";
        }

        public static void main(String[] args) {
            Set<String> classpath = Set.of("spring-webmvc", "tomcat", "jackson");
            Set<String> userBeans = Set.of("objectMapper");
            List<AutoConfig> candidates = List.of(
                    new AutoConfig("dispatcherServlet", "spring-webmvc"),
                    new AutoConfig("tomcatWebServer", "tomcat"),
                    new AutoConfig("objectMapper", "jackson"),
                    new AutoConfig("dataSource", "hikari"));
            for (AutoConfig c : candidates) {
                System.out.println(c.bean() + ": " + decide(c, classpath, userBeans));
            }
        }
    }
  expectedOutput: |
    dispatcherServlet: configured
    tomcatWebServer: configured
    objectMapper: skipped (user bean present)
    dataSource: skipped (class missing)
  hint: "Add a second check after the classpath check: if userBeans contains c.bean(), return \"skipped (user bean present)\"."
  solution: |
    import java.util.List;
    import java.util.Set;

    public class Main {
        record AutoConfig(String bean, String requiredClass) {}

        static String decide(AutoConfig c, Set<String> classpath, Set<String> userBeans) {
            if (!classpath.contains(c.requiredClass())) return "skipped (class missing)";
            if (userBeans.contains(c.bean())) return "skipped (user bean present)";
            return "configured";
        }

        public static void main(String[] args) {
            Set<String> classpath = Set.of("spring-webmvc", "tomcat", "jackson");
            Set<String> userBeans = Set.of("objectMapper");
            List<AutoConfig> candidates = List.of(
                    new AutoConfig("dispatcherServlet", "spring-webmvc"),
                    new AutoConfig("tomcatWebServer", "tomcat"),
                    new AutoConfig("objectMapper", "jackson"),
                    new AutoConfig("dataSource", "hikari"));
            for (AutoConfig c : candidates) {
                System.out.println(c.bean() + ": " + decide(c, classpath, userBeans));
            }
        }
    }
---

## Why it matters

With plain Spring Framework you saw that the container is powerful but needs a lot of setup: which libraries,
which versions, a web server, JSON conversion, a configuration class for each piece. **Spring Boot** removes almost
all of that. It is how nearly every new Spring project starts today, and "can you build a Spring Boot REST API?"
is a standard question in Java backend interviews. In this lesson you create the Library API project, run it, and
answer your first HTTP request - in about twenty lines of your own code.

## The simple explanation

Spring Boot is Spring Framework plus three conveniences:

1. **Starters** - one dependency per feature. `spring-boot-starter-web` brings Spring MVC, Jackson (JSON) and an
   embedded Tomcat. `spring-boot-starter-data-jpa` brings Hibernate and Spring Data. The Boot parent POM manages all
   versions, so they are known to work together.
2. **Auto-configuration** - Boot looks at what is on the classpath and what you have already defined, and creates
   sensible beans for the rest. Tomcat on the classpath and no server configured? It starts Tomcat on port 8080.
   Jackson present and no `ObjectMapper` of your own? It creates one. Your own bean always wins.
3. **Executable JARs with an embedded server** - you run `java -jar library.jar` and the web server is inside. No
   separate Tomcat installation.

The entry point is a class annotated with `@SpringBootApplication`, which is shorthand for `@Configuration` +
`@EnableAutoConfiguration` + `@ComponentScan` of its own package.

## Real-world analogy

Building a Spring app by hand is like furnishing an empty flat: you buy every chair, lamp and cable yourself and
check that the plugs fit. Spring Boot is a **furnished apartment**. The basics are already there and work
together. If you bring your own sofa, the landlord takes theirs out instead of putting two sofas in the living room
- that is `@ConditionalOnMissingBean`. And you can still repaint the walls through a settings file
(`application.yml`), which is the next lesson.

## Visual explanation

```text
 library/
 ├── pom.xml                          parent spring-boot-starter-parent 3.5.x, Java 21
 ├── mvnw, mvnw.cmd                   Maven wrapper - no global Maven needed
 └── src/
     ├── main/java/com/example/library/
     │   ├── LibraryApplication.java  @SpringBootApplication + main()
     │   └── book/BookController.java scanned because it is BELOW com.example.library
     ├── main/resources/
     │   └── application.yml          configuration
     └── test/java/com/example/library/
         └── LibraryApplicationTests.java

 startup:  main() -> SpringApplication.run() -> create context -> scan components
           -> apply auto-configurations (conditions!) -> start Tomcat :8080 -> ready
```

## Code example

Create the project at **start.spring.io**: Maven, Java 21, Spring Boot 3.5.x, group `com.example`, artifact
`library`, dependency **Spring Web**. The important part of the generated `pom.xml`:

```xml
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.5.0</version>
</parent>
<properties>
    <java.version>21</java.version>
</properties>
<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-test</artifactId>
        <scope>test</scope>
    </dependency>
</dependencies>
```

The application class and a first controller:

```java norun
// src/main/java/com/example/library/LibraryApplication.java
package com.example.library;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class LibraryApplication {
    public static void main(String[] args) {
        SpringApplication.run(LibraryApplication.class, args);
    }
}
```

```java norun
// src/main/java/com/example/library/book/BookController.java
package com.example.library.book;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BookController {

    public record BookResponse(Long id, String title, String isbn, int publishedYear) {}

    @GetMapping("/api/books")
    public List<BookResponse> findAll() {
        return List.of(
                new BookResponse(1L, "Effective Java", "978-0134685991", 2018),
                new BookResponse(2L, "Clean Code", "978-0132350884", 2008));
    }
}
```

Run and call it:

```bash
./mvnw spring-boot:run            # Windows: mvnw.cmd spring-boot:run
curl http://localhost:8080/api/books
# [{"id":1,"title":"Effective Java","isbn":"978-0134685991","publishedYear":2018},{"id":2,...}]
```

## Step-by-step walkthrough

1. The parent POM fixes the versions of hundreds of libraries, so the starters have no `<version>` tags.
2. `SpringApplication.run(...)` creates the `ApplicationContext`, exactly like the context you created by hand in
   the Spring Framework lesson - but Boot chooses a web-aware context because Spring MVC is on the classpath.
3. `@ComponentScan` (inside `@SpringBootApplication`) scans `com.example.library` and everything beneath it, so
   `book.BookController` is found. A class in `com.example.other` would **not** be.
4. Auto-configuration runs: `DispatcherServletAutoConfiguration` registers the front controller,
   `ServletWebServerFactoryAutoConfiguration` creates Tomcat, `JacksonAutoConfiguration` creates an
   `ObjectMapper`. Each is guarded by conditions such as `@ConditionalOnClass` and `@ConditionalOnMissingBean`.
5. `@RestController` means "this class handles HTTP requests and whatever its methods return is written to the
   response body" - Jackson converts the list of records to JSON.
6. `@GetMapping("/api/books")` maps `GET /api/books` to `findAll()`.
7. The log line `Tomcat started on port 8080 (http) with context path '/'` followed by `Started
   LibraryApplication in 1.9 seconds` tells you it is ready.
8. Want to see Boot's decisions? Start with `--debug` (or `debug: true` in `application.yml`) and read the
   **CONDITIONS EVALUATION REPORT**: "Positive matches" were applied, "Negative matches" were skipped and why.

## Another worked example

The exercise models how Boot decides which **auto-configurations** apply. The other half of startup is deciding
which of **your own** classes become beans - component scanning. This plain-Java model runs the scan twice: once
with the application class in the root package, and once after someone "tidied" it into a sub-package.

```java
import java.util.List;

public class Main {
    record Candidate(String className, String pkg, boolean stereotype) {}

    static String scan(String basePackage, Candidate c) {
        boolean below = c.pkg().equals(basePackage) || c.pkg().startsWith(basePackage + ".");
        if (!below) return "ignored (outside " + basePackage + ")";
        if (!c.stereotype()) return "ignored (no stereotype annotation)";
        return "bean";
    }

    public static void main(String[] args) {
        List<Candidate> classes = List.of(
                new Candidate("BookController", "com.example.library.book", true),
                new Candidate("BookResponse", "com.example.library.book", false),
                new Candidate("LoanService", "com.example.library.loan", true),
                new Candidate("AuditService", "com.example.audit", true),
                new Candidate("LibraryHelper", "com.example.libraryutils", true));

        for (String base : List.of("com.example.library", "com.example.library.app")) {
            System.out.println("@SpringBootApplication in " + base);
            for (Candidate c : classes) {
                System.out.println("  " + c.className() + ": " + scan(base, c));
            }
        }
    }
}
```

What is new here:

* A class becomes a bean only when **both** conditions hold: it lives in the base package or below it, **and** it
  carries a stereotype annotation (`@RestController`, `@Service`, `@Component`...). `BookResponse` is in the right
  package but is a plain record, so it is ignored - which is correct, a response object is not a bean.
* `basePackage + "."` matters: `com.example.libraryutils` starts with the same letters as `com.example.library`
  but is a sibling package, not a sub-package, so `LibraryHelper` is ignored.
* With the application class in `com.example.library` the first block prints `BookController: bean`,
  `BookResponse: ignored (no stereotype annotation)`, `LoanService: bean`, and
  `ignored (outside com.example.library)` for `AuditService` and `LibraryHelper`.
* After moving it to `com.example.library.app`, **all five** lines of the second block say
  `ignored (outside com.example.library.app)`. The real application would still start without an error - it would
  simply have no controllers, and every request would answer 404.

## Common mistakes

* **Putting `LibraryApplication` in a sub-package** such as `com.example.library.app`. Then `com.example.library.book`
  is no longer below it and your controllers are never scanned - every request answers 404.
* **Adding versions to starter dependencies.** Mixing a hand-picked Hibernate version with Boot's managed one causes
  `NoSuchMethodError` at runtime. Let the parent decide unless you have a strong reason.
* **Adding a starter "just in case".** `spring-boot-starter-data-jpa` without database settings makes startup fail
  with "Failed to configure a DataSource". Every starter triggers auto-configuration.
* **"Port 8080 was already in use".** Another app (often a previous run you forgot) holds the port. Stop it, or set
  `server.port` to something else.
* **Using `javax.*` imports from old tutorials.** Boot 3 is built on Jakarta EE 10: `jakarta.persistence`,
  `jakarta.validation`, `jakarta.servlet`.

## Try it yourself

Three short drills. The first two are answered by reading the lesson's code; the third runs in the Playground.

1. **Who chose the version?** In the `pom.xml` above, `spring-boot-starter-web` has no `<version>` tag. Which
   element decides its version, and which version of the starter do you get? *Expected:* the `<parent>`
   (`spring-boot-starter-parent`) manages it, so the starter is `3.5.0` - the same as the parent.
2. **Predict the JSON.** Add `new BookResponse(3L, "Refactoring", "978-0134757599", 2018)` to the list in
   `findAll()`. Write down the third element of the response. *Expected:*
   `{"id":3,"title":"Refactoring","isbn":"978-0134757599","publishedYear":2018}` - Jackson writes one JSON field
   per record component, in the order they are declared.
3. **Scan one more class.** Copy the worked example and add
   `new Candidate("ReportJob", "com.example.library", true)` to the list. *Expected:* in the first block
   `ReportJob: bean` (the base package itself is scanned too), in the second block
   `ReportJob: ignored (outside com.example.library.app)`.

When a real application behaves differently from your prediction, start it with `--debug` and read the conditions
report before changing any code.

## Mini assignment

Generate the `library` project yourself, add the `BookController` above and run it. Then: (1) add a second endpoint
`GET /api/books/count` that returns the number of books; (2) start the app twice at the same time and read the
error; (3) restart with `--debug` and find `JacksonAutoConfiguration` and `DataSourceAutoConfiguration` in the
conditions report - which one matched and why did the other not? Write one sentence for each answer in your
project's `NOTES.md`.

## Summary

* Spring Boot = Spring + starters + auto-configuration + an embedded server in an executable JAR.
* `@SpringBootApplication` = `@Configuration` + `@EnableAutoConfiguration` + `@ComponentScan` of its package.
* Auto-configuration is conditional: it reacts to the classpath and backs off when you define your own bean.
* Keep the application class in the root package so every feature package below it is scanned.
* Next: configuring the application with `application.yml`, profiles and type-safe properties.
