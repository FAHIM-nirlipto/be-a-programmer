---
id: spring-boot-basics-configuration
title: "Configuring Spring Boot: application.yml, Profiles and Properties"
module: spring-boot-basics
order: 2
difficulty: intermediate
minutes: 35
language: java
prerequisites: [spring-boot-basics]
objectives:
  - Configure an application with application.yml and profile-specific files.
  - Bind settings to a type-safe @ConfigurationProperties record instead of scattering @Value.
  - Override any property with environment variables using relaxed binding.
  - Expose a health endpoint with Spring Boot Actuator.
challenges: [spring-boot-basics-ch-read-startup-log]
quiz:
  - type: choice
    question: Which environment variable overrides spring.datasource.url?
    options: ["spring.datasource.url", "SPRING_DATASOURCE_URL", "DATASOURCE_URL", "SPRING-DATASOURCE-URL"]
    answer: 1
    explanation: "Relaxed binding: upper-case, dots become underscores, dashes are removed."
  - type: choice
    question: The app runs with spring.profiles.active=prod. server.port is 8080 in application.yml and 8443 in application-prod.yml, and no other source sets it. Which port is used?
    options: ["8080", "8443", "Both - two connectors", "Startup fails because of the conflict"]
    answer: 1
    explanation: Profile-specific files override the default application.yml.
  - type: choice
    question: Why is @ConfigurationProperties usually better than many @Value annotations?
    options:
      - "It is the only way to read YAML"
      - "Related settings are grouped in one typed, validatable object that is easy to inject and test"
      - "@Value does not work with environment variables"
      - "@Value was removed in Spring Boot 3"
    answer: 1
    explanation: "@Value works, but a properties record documents the settings, converts types (Duration, DataSize...) and can be validated at startup."
  - type: output
    question: "This plain-Java code mimics relaxed binding. What does it print?"
    code: |
      String key = "library.loan.max-days";
      String env = key.toUpperCase().replace(".", "_").replace("-", "");
      System.out.println(env);
    answer: "LIBRARY_LOAN_MAXDAYS"
    explanation: Dots become underscores and dashes disappear - the same form Spring Boot expects for environment variables.
exercise:
  prompt: >
    Model Spring Boot's property precedence for a prod run: environment variables beat application-prod.yml,
    which beats application.yml, which beats code defaults. Environment variable names use relaxed binding
    (upper case, dots to underscores, dashes removed). Fix resolve() and envName() so the output matches -
    secrets must stay masked.
  language: java
  starter: |
    import java.util.List;
    import java.util.Map;

    public class Main {
        static final Map<String, String> ENV = Map.of(
                "SERVER_PORT", "9090",
                "SPRING_DATASOURCE_PASSWORD", "s3cret");
        static final Map<String, String> PROD_YML = Map.of(
                "server.port", "8443",
                "spring.datasource.url", "jdbc:postgresql://db:5432/library");
        static final Map<String, String> APP_YML = Map.of(
                "server.port", "8080",
                "spring.datasource.url", "jdbc:h2:mem:library",
                "library.loan.max-days", "14");
        static final Map<String, String> DEFAULTS = Map.of(
                "library.loan.max-renewals", "2");

        static String envName(String key) {
            return key; // TODO: relaxed binding name
        }

        static String[] resolve(String key) {
            // TODO: wrong order - environment first, then prod profile, then application.yml, then defaults
            if (APP_YML.containsKey(key)) return new String[] {APP_YML.get(key), "application.yml"};
            if (PROD_YML.containsKey(key)) return new String[] {PROD_YML.get(key), "application-prod.yml"};
            if (ENV.containsKey(envName(key))) return new String[] {ENV.get(envName(key)), "env " + envName(key)};
            return new String[] {DEFAULTS.get(key), "default"};
        }

        public static void main(String[] args) {
            List<String> keys = List.of("server.port", "spring.datasource.url", "spring.datasource.password",
                    "library.loan.max-days", "library.loan.max-renewals");
            for (String key : keys) {
                String[] r = resolve(key);
                String value = key.contains("password") ? "******" : r[0];
                System.out.println(key + " = " + value + " (from " + r[1] + ")");
            }
        }
    }
  expectedOutput: |
    server.port = 9090 (from env SERVER_PORT)
    spring.datasource.url = jdbc:postgresql://db:5432/library (from application-prod.yml)
    spring.datasource.password = ****** (from env SPRING_DATASOURCE_PASSWORD)
    library.loan.max-days = 14 (from application.yml)
    library.loan.max-renewals = 2 (from default)
  hint: "envName: key.toUpperCase().replace(\".\", \"_\").replace(\"-\", \"\"). Then check ENV first, PROD_YML second, APP_YML third."
  solution: |
    import java.util.List;
    import java.util.Map;

    public class Main {
        static final Map<String, String> ENV = Map.of(
                "SERVER_PORT", "9090",
                "SPRING_DATASOURCE_PASSWORD", "s3cret");
        static final Map<String, String> PROD_YML = Map.of(
                "server.port", "8443",
                "spring.datasource.url", "jdbc:postgresql://db:5432/library");
        static final Map<String, String> APP_YML = Map.of(
                "server.port", "8080",
                "spring.datasource.url", "jdbc:h2:mem:library",
                "library.loan.max-days", "14");
        static final Map<String, String> DEFAULTS = Map.of(
                "library.loan.max-renewals", "2");

        static String envName(String key) {
            return key.toUpperCase().replace(".", "_").replace("-", "");
        }

        static String[] resolve(String key) {
            String env = envName(key);
            if (ENV.containsKey(env)) return new String[] {ENV.get(env), "env " + env};
            if (PROD_YML.containsKey(key)) return new String[] {PROD_YML.get(key), "application-prod.yml"};
            if (APP_YML.containsKey(key)) return new String[] {APP_YML.get(key), "application.yml"};
            return new String[] {DEFAULTS.get(key), "default"};
        }

        public static void main(String[] args) {
            List<String> keys = List.of("server.port", "spring.datasource.url", "spring.datasource.password",
                    "library.loan.max-days", "library.loan.max-renewals");
            for (String key : keys) {
                String[] r = resolve(key);
                String value = key.contains("password") ? "******" : r[0];
                System.out.println(key + " = " + value + " (from " + r[1] + ")");
            }
        }
    }
---

## Why it matters

The same Library API JAR must run on your laptop (H2 database, debug logs), in the test pipeline and in production
(PostgreSQL, a real password, quiet logs). If those differences are hard-coded, you build a different artifact for
each environment - and "it worked in staging" stops meaning anything. Spring Boot's configuration system lets one
build behave differently per environment, with secrets supplied from outside the code. Knowing which value wins
when several sources disagree is a daily debugging skill.

## The simple explanation

Spring Boot reads **properties** - key/value pairs such as `server.port=8080` - from many places and merges them
into one `Environment`. The ones you use most, from **lowest** to **highest** priority:

1. Defaults in your code (for example a default value in a properties record).
2. `src/main/resources/application.yml` (or `.properties`).
3. Profile-specific files such as `application-prod.yml`, used when profile `prod` is active.
4. **Environment variables** (`SERVER_PORT=9090`).
5. Command-line arguments (`--server.port=9090`).

A higher source overrides a lower one key by key. A **profile** is a named set of settings you switch on with
`spring.profiles.active=prod` (or the `SPRING_PROFILES_ACTIVE` environment variable).

Environment variables cannot contain dots, so Boot uses **relaxed binding**: `spring.datasource.url` can be set as
`SPRING_DATASOURCE_URL`, and `library.loan.max-days` as `LIBRARY_LOAN_MAXDAYS`.

To read settings in code you have two tools: `@Value("${library.loan.max-days}")` for a single value, or
`@ConfigurationProperties(prefix = "library.loan")` to bind a whole group into a typed object. Prefer the second.

## Real-world analogy

Think of a recipe card in a restaurant chain. The **card** (`application.yml`) says "bake 20 minutes, 180 °C". The
branch in a mountain town has a **local note** clipped to it (`application-prod.yml`): "bake 25 minutes". Tonight
the head chef **tells** the cook "use 170 °C, the oven runs hot" (an environment variable) - and that spoken
instruction beats both pieces of paper. Nobody reprints the recipe book for one oven.

## Visual explanation

```text
  key: server.port                               winner
  ------------------------------------------------------------
  --server.port=7000          (command line)     highest
  SERVER_PORT=9090            (environment)        ^
  application-prod.yml: 8443  (active profile)     |
  application.yml: 8080       (packaged default)   |
  record default              (code)             lowest

  java -jar library.jar --spring.profiles.active=prod   with SERVER_PORT=9090   -> port 9090
```

## Code example

`src/main/resources/application.yml` - safe defaults for local development:

```yaml
spring:
  application:
    name: library
  datasource:
    url: jdbc:h2:mem:library
library:
  loan:
    max-days: 14
    max-active-loans: 3
    reminder-before: 2d
management:
  endpoints:
    web:
      exposure:
        include: health,info
```

`src/main/resources/application-prod.yml` - only what differs in production. The password is **not** here:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://db:5432/library
    username: library
logging:
  level:
    root: INFO
```

A type-safe properties record and a service that uses it:

```java norun
package com.example.library.loan;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "library.loan")
public record LoanProperties(
        @Min(1) @Max(60) int maxDays,
        @Min(1) int maxActiveLoans,
        Duration reminderBefore) {
}
```

```java norun
package com.example.library;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class LibraryApplication {
    public static void main(String[] args) {
        SpringApplication.run(LibraryApplication.class, args);
    }
}
```

```java norun
package com.example.library.loan;

import java.time.LocalDate;
import org.springframework.stereotype.Service;

@Service
public class DueDateCalculator {
    private final LoanProperties properties;

    public DueDateCalculator(LoanProperties properties) {
        this.properties = properties;
    }

    public LocalDate dueDate(LocalDate loanedAt) {
        return loanedAt.plusDays(properties.maxDays());
    }
}
```

Run in production mode with the secret from the environment:

```bash
export SPRING_PROFILES_ACTIVE=prod
export SPRING_DATASOURCE_PASSWORD='from-your-secret-store'
java -jar target/library-0.0.1-SNAPSHOT.jar
curl http://localhost:8080/actuator/health     # {"status":"UP"} (needs spring-boot-starter-actuator)
```

## Step-by-step walkthrough

1. `application.yml` holds defaults that make `./mvnw spring-boot:run` work with zero setup.
2. `application-prod.yml` is merged **on top** when the `prod` profile is active; keys it does not mention keep
   their default values.
3. `@ConfigurationProperties(prefix = "library.loan")` binds `library.loan.max-days` to `maxDays` - kebab-case
   in YAML, camelCase in Java. `2d` is converted to a `Duration` of two days automatically.
4. `@Validated` plus the constraint annotations make startup **fail** if someone sets `max-days: 0`. A bad config
   is caught before the first request (this needs `spring-boot-starter-validation`).
5. `@ConfigurationPropertiesScan` registers the record as a bean, so `DueDateCalculator` can receive it through
   its constructor like any other dependency - and a unit test can simply pass `new LoanProperties(14, 3,
   Duration.ofDays(2))`.
6. `SPRING_DATASOURCE_PASSWORD` comes from the environment, so the secret never enters Git.
7. Actuator's `/actuator/health` gives load balancers and container platforms a cheap "are you alive?" check.

## Common mistakes

* **Committing secrets** to `application.yml`. Anything in Git should be treated as public. Use environment
  variables or a secret manager.
* **Indentation errors in YAML.** A key indented with a tab or one space too few silently ends up under the wrong
  parent. If a setting seems ignored, check the indentation first.
* **Typos in property names.** `server.prot: 9090` is not an error - it is just a property nobody reads. With
  `@ConfigurationProperties` and `spring-boot-configuration-processor`, your IDE autocompletes and flags unknown keys.
* **Forgetting to activate the profile.** `application-prod.yml` does nothing unless `prod` is active - the startup
  log says `The following 1 profile is active: "prod"` or `No active profile set`.
* **Exposing every Actuator endpoint.** `management.endpoints.web.exposure.include: "*"` on a public server leaks
  environment details. Expose only what you need, and secure it.

## Mini assignment

In your Library project, create `LoanProperties` with `maxDays` and `maxActiveLoans`, a `dev` profile that sets
`max-days: 1` (handy for testing overdue logic) and the default of 14. Add a `GET /api/config/loan` endpoint that
returns the record. Start the app three times: with no profile, with `--spring.profiles.active=dev`, and with the
environment variable `LIBRARY_LOAN_MAXDAYS=30`. Record the three responses and explain each in one sentence.

## Summary

* Boot merges properties from code defaults, `application.yml`, profile files, environment variables and the
  command line - later sources win.
* Profiles (`application-<name>.yml`) hold environment-specific differences; activate them with
  `spring.profiles.active`.
* Environment variables use relaxed binding: `SPRING_DATASOURCE_URL` sets `spring.datasource.url`.
* Group related settings in a validated `@ConfigurationProperties` record; keep secrets out of Git.
* Next: Spring MVC - real controllers with path variables, request bodies and status codes.
