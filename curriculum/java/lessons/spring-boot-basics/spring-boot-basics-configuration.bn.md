---
title: "Spring Boot Configure করা: application.yml, Profile ও Property"
objectives:
  - application.yml ও profile-ভিত্তিক ফাইল দিয়ে একটি অ্যাপ্লিকেশন configure করা।
  - "চারদিকে @Value না ছড়িয়ে setting গুলো একটি type-safe @ConfigurationProperties record-এ bind করা।"
  - relaxed binding ব্যবহার করে environment variable দিয়ে যেকোনো property override করা।
  - Spring Boot Actuator দিয়ে একটি health endpoint উন্মুক্ত করা।
quiz:
  - question: কোন environment variable spring.datasource.url-কে override করে?
    options: ["spring.datasource.url", "SPRING_DATASOURCE_URL", "DATASOURCE_URL", "SPRING-DATASOURCE-URL"]
    explanation: "Relaxed binding: বড় হাতের অক্ষর, dot হয় underscore, আর dash বাদ যায়।"
  - question: অ্যাপটি spring.profiles.active=prod দিয়ে চলছে। server.port application.yml-এ 8080 এবং application-prod.yml-এ 8443, অন্য কোনো উৎস এটি সেট করেনি। কোন port ব্যবহার হবে?
    options: ["8080", "8443", "দুটোই - দুটি connector", "conflict-এর কারণে startup fail করবে"]
    explanation: profile-ভিত্তিক ফাইল default application.yml-কে override করে।
  - question: "অনেকগুলো @Value annotation-এর চেয়ে @ConfigurationProperties সাধারণত ভালো কেন?"
    options:
      - "YAML পড়ার এটিই একমাত্র উপায়"
      - "সম্পর্কিত setting গুলো একটি typed, যাচাইযোগ্য অবজেক্টে একত্র থাকে, যা inject ও টেস্ট করা সহজ"
      - "@Value environment variable-এর সাথে কাজ করে না"
      - "Spring Boot 3-এ @Value সরিয়ে ফেলা হয়েছে"
    explanation: "@Value কাজ করে, কিন্তু properties record setting গুলো document করে, type রূপান্তর করে (Duration, DataSize...) এবং startup-এ যাচাই করা যায়।"
  - question: "সাধারণ জাভার এই কোড relaxed binding অনুকরণ করে। এটি কী প্রিন্ট করে?"
    explanation: dot হয়ে যায় underscore আর dash উধাও - environment variable-এর জন্য Spring Boot ঠিক এই আকারই আশা করে।
  - question: "উৎসগুলো key ধরে ধরে একত্র হয়, পরেরটি আগেরটিকে override করে। এটি কী প্রিন্ট করে?"
    explanation: পরের উৎস শুধু সে যে key গুলো উল্লেখ করে সেগুলোই বদলায়। server.port উল্লেখ করা হয়নি, তাই তার মান থেকে যায়।
  - question: "production-এ port 9000 হওয়ার কথা। কেউ application-prod.yml-এ `server.prot: 9000` লিখলেন; অ্যাপ কোনো error ছাড়া চালু হলো কিন্তু 8080-তে শুনছে। কেন?"
    options:
      - "profile ফাইল port সেট করতে পারে না"
      - "ভুল বানানের key-টি কেবল একটি অব্যবহৃত property, তাই port কিছুই override করে না"
      - "profile active থাকলে YAML ফাইল উপেক্ষিত হয়"
      - "port 9000 সংরক্ষিত"
    explanation: Spring Boot যেকোনো key গ্রহণ করে। যে key কেউ পড়ে না সেটি কিছুই বদলায় না, তাই নিচের উৎসের মানটি থেকে যায়। কোনো setting উপেক্ষিত মনে হলে বানান যাচাই করুন।
exercise:
  prompt: >
    prod রানের জন্য Spring Boot-এর property অগ্রাধিকার মডেল করুন: environment variable হারায় application-prod.yml-কে, সেটি
    হারায় application.yml-কে, আর সেটি হারায় কোডের default-কে। environment variable-এর নামে relaxed binding (বড় হাতের
    অক্ষর, dot থেকে underscore, dash বাদ)। আউটপুট মেলাতে resolve() ও envName() ঠিক করুন - secret অবশ্যই ঢাকা (masked)
    থাকবে।
  hint: "envName: key.toUpperCase().replace(\".\", \"_\").replace(\"-\", \"\")। তারপর আগে ENV, দ্বিতীয়ত PROD_YML, তৃতীয়ত APP_YML যাচাই করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

একই Library API JAR চলতে হবে আপনার ল্যাপটপে (H2 ডেটাবেস, debug log), test pipeline-এ এবং production-এ (PostgreSQL, আসল
password, শান্ত log)। এই পার্থক্যগুলো hard-code করলে প্রতিটি environment-এর জন্য আলাদা artifact build করতে হয় - আর "staging-এ
তো চলেছিল" কথাটার কোনো অর্থ থাকে না। Spring Boot-এর configuration ব্যবস্থা একটিমাত্র build-কে environment ভেদে ভিন্ন আচরণ
করতে দেয়, আর secret আসে কোডের বাইরে থেকে। একাধিক উৎস যখন একমত হয় না তখন কোন মান জিতবে তা জানা প্রতিদিনের ডিবাগিং দক্ষতা।

## সহজ ব্যাখ্যা

Spring Boot **property** - `server.port=8080`-এর মতো key/value জোড়া - অনেক জায়গা থেকে পড়ে এবং একটি `Environment`-এ একত্র
করে। সবচেয়ে বেশি যেগুলো ব্যবহার করবেন, **সর্বনিম্ন** থেকে **সর্বোচ্চ** অগ্রাধিকার:

1. আপনার কোডের default (যেমন properties record-এর একটি default মান)।
2. `src/main/resources/application.yml` (বা `.properties`)।
3. `application-prod.yml`-এর মতো profile-ভিত্তিক ফাইল, `prod` profile active থাকলে ব্যবহার হয়।
4. **Environment variable** (`SERVER_PORT=9090`)।
5. command-line আর্গুমেন্ট (`--server.port=9090`)।

উঁচু উৎস নিচের উৎসকে key ধরে ধরে override করে। **profile** হলো নাম দেওয়া একগুচ্ছ setting, যা
`spring.profiles.active=prod` (বা `SPRING_PROFILES_ACTIVE` environment variable) দিয়ে চালু করেন।

environment variable-এ dot থাকতে পারে না, তাই Boot ব্যবহার করে **relaxed binding**: `spring.datasource.url`
`SPRING_DATASOURCE_URL` হিসেবে, আর `library.loan.max-days` `LIBRARY_LOAN_MAXDAYS` হিসেবে সেট করা যায়।

কোডে setting পড়ার দুটি উপায়: একটি মানের জন্য `@Value("${library.loan.max-days}")`, অথবা পুরো একটি গ্রুপকে typed অবজেক্টে
bind করতে `@ConfigurationProperties(prefix = "library.loan")`। দ্বিতীয়টি বেছে নিন।

## বাস্তব জীবনের উপমা

একটি রেস্টুরেন্ট chain-এর রেসিপি কার্ডের কথা ভাবুন। **কার্ডে** (`application.yml`) লেখা "20 মিনিট, 180 °C-এ bake করুন"। পাহাড়ি
শহরের শাখায় তার সাথে একটি **স্থানীয় নোট** আটকানো (`application-prod.yml`): "25 মিনিট bake করুন"। আজ রাতে প্রধান শেফ রাঁধুনিকে
**বললেন** "170 °C দাও, ওভেন বেশি গরম হয়" (একটি environment variable) - আর মুখের এই নির্দেশ দুটি কাগজকেই হারিয়ে দেয়। একটা
ওভেনের জন্য কেউ রেসিপি বই নতুন করে ছাপায় না।

## ছবিতে ব্যাখ্যা

```text
  key: server.port                               বিজয়ী
  ------------------------------------------------------------
  --server.port=7000          (command line)     সর্বোচ্চ
  SERVER_PORT=9090            (environment)        ^
  application-prod.yml: 8443  (active profile)     |
  application.yml: 8080       (packaged default)   |
  record default              (code)             সর্বনিম্ন

  java -jar library.jar --spring.profiles.active=prod   সাথে SERVER_PORT=9090   -> port 9090
```

## কোড উদাহরণ

`src/main/resources/application.yml` - লোকাল development-এর নিরাপদ default:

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

`src/main/resources/application-prod.yml` - শুধু production-এ যা ভিন্ন। password এখানে **নেই**:

```yaml
spring:
  datasource:
    url: jdbc:postgresql://db:5432/library
    username: library
logging:
  level:
    root: INFO
```

একটি type-safe properties record এবং সেটি ব্যবহার করা একটি service:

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

environment থেকে secret নিয়ে production mode-এ রান করুন:

```bash
export SPRING_PROFILES_ACTIVE=prod
export SPRING_DATASOURCE_PASSWORD='from-your-secret-store'
java -jar target/library-0.0.1-SNAPSHOT.jar
curl http://localhost:8080/actuator/health     # {"status":"UP"} (needs spring-boot-starter-actuator)
```

## ধাপে ধাপে বিশ্লেষণ

1. `application.yml`-এ এমন default থাকে যে কোনো setup ছাড়াই `./mvnw spring-boot:run` চলে।
2. `prod` profile active হলে `application-prod.yml` **উপরে** মিশে যায়; যে key সে উল্লেখ করে না সেগুলোর default মান থাকে।
3. `@ConfigurationProperties(prefix = "library.loan")` `library.loan.max-days`-কে `maxDays`-এ bind করে - YAML-এ kebab-case,
   জাভায় camelCase। `2d` আপনাআপনি দুই দিনের একটি `Duration`-এ রূপান্তরিত হয়।
4. `@Validated` আর constraint annotation থাকায় কেউ `max-days: 0` দিলে startup **fail** করে। ভুল config প্রথম রিকোয়েস্টের
   আগেই ধরা পড়ে (এর জন্য `spring-boot-starter-validation` লাগে)।
5. `@ConfigurationPropertiesScan` record-টিকে bean হিসেবে register করে, তাই `DueDateCalculator` অন্য যেকোনো dependency-র মতো
   constructor দিয়ে সেটি পায় - আর unit test স্রেফ `new LoanProperties(14, 3,
   Duration.ofDays(2))` পাঠিয়ে দিতে পারে।
6. `SPRING_DATASOURCE_PASSWORD` আসে environment থেকে, তাই secret কখনো Git-এ ঢোকে না।
7. Actuator-এর `/actuator/health` load balancer ও container platform-কে সস্তায় "বেঁচে আছ?" যাচাই করার সুযোগ দেয়।

## আরেকটি উদাহরণ

exercise-এর মতো প্রশ্নটি ছিল *কোন মান জিতবে*। পরের প্রশ্ন হলো জিতে যাওয়া **টেক্সটের** কী হয়: সেটিকে সঠিক জাভা type হতে হবে
এবং যাচাইয়ে পাস করতে হবে, আর খারাপ মান অ্যাপ্লিকেশনকে প্রথম ধার দেওয়ার সময় নয়, startup-এই থামাবে। যাচাই করা properties
record যা করে, সাধারণ জাভার এই মডেলটি তা-ই করে।

```java
import java.time.Duration;
import java.util.Map;

public class Main {
    record LoanProperties(int maxDays, int maxActiveLoans, Duration reminderBefore) {
        LoanProperties {
            if (maxDays < 1 || maxDays > 60) throw new IllegalArgumentException("max-days must be 1..60: " + maxDays);
            if (maxActiveLoans < 1) throw new IllegalArgumentException("max-active-loans must be at least 1");
        }
    }

    static Duration duration(String text) {
        long amount = Long.parseLong(text.substring(0, text.length() - 1));
        return text.endsWith("d") ? Duration.ofDays(amount) : Duration.ofHours(amount);
    }

    static void start(Map<String, String> config) {
        try {
            LoanProperties p = new LoanProperties(
                    Integer.parseInt(config.getOrDefault("max-days", "14")),
                    Integer.parseInt(config.getOrDefault("max-active-loans", "3")),
                    duration(config.getOrDefault("reminder-before", "2d")));
            System.out.println("started: days=" + p.maxDays() + " reminderHours=" + p.reminderBefore().toHours());
        } catch (IllegalArgumentException e) {
            System.out.println("startup failed: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        start(Map.of("reminder-before", "36h"));
        start(Map.of("max-days", "0"));
        start(Map.of("max-days", "two weeks"));
    }
}
```

এখানে নতুন যা আছে:

* configuration সবসময় আসে **টেক্সট** হিসেবে। কাউকে সেটি রূপান্তর করতে হয়: Spring `36h` বা `2d`-কে `Duration` বানায়, আর
  আমাদের ছোট `duration` মেথড দুটি একক নিয়ে সেটি অনুকরণ করে।
* record-এর compact constructor একবারই যাচাই করে, তাই অন্য কোনো কোড কখনো অবৈধ `LoanProperties` দেখে না। Spring `@Validated`
  ও `@Min`/`@Max` দিয়ে একই কাজ করে।
* key না থাকলে default ব্যবহার হয়, তাই খালি configuration-ও চলে।
* আউটপুট হলো `started: days=14 reminderHours=36`, তারপর `startup failed: max-days must be 1..60: 0`, তারপর
  `startup failed: For input string: "two weeks"` (`NumberFormatException` হলো `IllegalArgumentException`-এরই একটি ধরন)।

## সাধারণ ভুলগুলো

* `application.yml`-এ **secret commit করা**। Git-এ যা আছে তাকে public ধরে নিন। environment variable বা secret manager ব্যবহার
  করুন।
* **YAML-এ indentation ভুল।** tab দিয়ে বা একটি space কম দিয়ে indent করা key চুপচাপ ভুল parent-এর নিচে চলে যায়। কোনো setting
  উপেক্ষিত মনে হলে আগে indentation যাচাই করুন।
* **property-র নামে typo।** `server.prot: 9090` কোনো error নয় - এটি কেবল এমন একটি property যা কেউ পড়ে না।
  `@ConfigurationProperties` ও `spring-boot-configuration-processor` থাকলে IDE autocomplete করে এবং অচেনা key চিহ্নিত করে।
* **profile active করতে ভুলে যাওয়া।** `prod` active না হলে `application-prod.yml` কিছুই করে না - startup log-এ লেখা থাকে
  `The following 1 profile is active: "prod"` অথবা `No active profile set`।
* **Actuator-এর সব endpoint উন্মুক্ত করা।** public server-এ `management.endpoints.web.exposure.include: "*"` environment-এর
  খুঁটিনাটি ফাঁস করে। শুধু যা দরকার তা-ই উন্মুক্ত করুন এবং সুরক্ষিত রাখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। আগে অনুমান করুন, তারপর লেসনের সাথে মিলিয়ে দেখুন বা সাধারণ জাভার কোডটি Playground-এ চালান।

1. **variable-এর নাম বলুন।** `spring.datasource.username` ও `library.loan.max-active-loans`-এর environment variable নাম লিখুন।
   *প্রত্যাশিত:* `SPRING_DATASOURCE_USERNAME` এবং `LIBRARY_LOAN_MAXACTIVELOANS`।
2. **কে জিতবে?** `server.port` `application.yml`-এ `8080`, `application-prod.yml`-এ `8443`। `SERVER_PORT=9090` সেট আছে এবং অ্যাপ
   `--spring.profiles.active=prod --server.port=7000` দিয়ে চালু হলো। কোন port ব্যবহার হবে, আর `--server.port` আর্গুমেন্টটি
   সরালে কোনটি? *প্রত্যাশিত:* `7000`, তারপর `9090`।
3. **একটি নিয়ম যোগ করুন।** worked example-এ 7 দিনের বেশি reminder হলে `reminder too early` মেসেজ দিয়ে প্রত্যাখ্যান করুন এবং
   `start(Map.of("reminder-before", "10d"))` কল করুন।
   *প্রত্যাশিত:* `startup failed: reminder too early`।

কোনো setting আপনার অনুমানমতো আচরণ না করলে আগে startup log-এ active profile দেখুন, তারপর key-র বানান ও indentation যাচাই করুন।

## ছোট অ্যাসাইনমেন্ট

আপনার Library প্রজেক্টে `maxDays` ও `maxActiveLoans` সহ `LoanProperties` বানান, একটি `dev` profile যা `max-days: 1` সেট করে
(overdue logic টেস্ট করতে কাজে লাগে), আর default 14। record-টি রিটার্ন করা একটি `GET /api/config/loan` endpoint যোগ করুন।
অ্যাপটি তিনবার চালু করুন: কোনো profile ছাড়া, `--spring.profiles.active=dev` দিয়ে, এবং `LIBRARY_LOAN_MAXDAYS=30` environment
variable দিয়ে। তিনটি response লিখে রাখুন এবং প্রতিটি এক বাক্যে ব্যাখ্যা করুন।

## সারসংক্ষেপ

* Boot কোডের default, `application.yml`, profile ফাইল, environment variable ও command line থেকে property একত্র করে -
  পরের উৎস জেতে।
* profile (`application-<name>.yml`) environment-ভিত্তিক পার্থক্যগুলো রাখে; `spring.profiles.active` দিয়ে চালু করুন।
* environment variable relaxed binding ব্যবহার করে: `SPRING_DATASOURCE_URL` `spring.datasource.url` সেট করে।
* সম্পর্কিত setting গুলো যাচাই করা একটি `@ConfigurationProperties` record-এ রাখুন; secret Git-এর বাইরে রাখুন।
* এরপর: Spring MVC - path variable, request body ও status code সহ আসল controller।
