---
title: "Spring Boot: আপনার প্রথম Library API"
objectives:
  - Spring Initializr দিয়ে একটি Spring Boot 3.5 প্রজেক্ট তৈরি করা এবং এর কাঠামো বোঝা।
  - starter, @SpringBootApplication এবং auto-configuration কী করে তা ব্যাখ্যা করা।
  - embedded Tomcat সার্ভার দিয়ে অ্যাপ্লিকেশন রান করা এবং প্রথম endpoint কল করা।
  - startup log পড়ে বোঝা Boot আপনার জন্য কী কী কনফিগার করেছে।
quiz:
  - question: spring-boot-starter-web এর মতো একটি "starter" আপনাকে কী দেয়?
    options:
      - "একটি code generator, যা controller লিখে দেয়"
      - "একটি artifact এর নিচে পরস্পরের সাথে মানানসই বাছাই করা dependency-র সেট (Spring MVC, Jackson, embedded Tomcat...)"
      - "একটি গ্রাফিক্যাল অ্যাডমিন কনসোল"
      - "একটি ডেটাবেস"
    explanation: starter হলো একটি dependency descriptor। এর ভার্সনগুলো Spring Boot parent/BOM নিয়ন্ত্রণ করে, তাই সেগুলো একসাথে ঠিকমতো কাজ করে।
  - question: "@SpringBootApplication কোন তিনটি annotation একসাথে করে?"
    options:
      - "@Configuration, @EnableAutoConfiguration, @ComponentScan"
      - "@Component, @Service, @Repository"
      - "@RestController, @RequestMapping, @ResponseBody"
      - "@EnableWebMvc, @EnableJpaRepositories, @EnableCaching"
    explanation: এটি ক্লাসটিকে configuration ক্লাস হিসেবে চিহ্নিত করে, auto-configuration চালু করে এবং ক্লাসটির package ও তার sub-package গুলো scan করে।
  - question: আপনি নিজে একটি ObjectMapper @Bean সংজ্ঞায়িত করলেন। Jackson auto-configuration তখন কী করে?
    options:
      - "দ্বিতীয় একটি ObjectMapper বানায় এবং NoUniqueBeanDefinitionException দিয়ে ব্যর্থ হয়"
      - "সরে দাঁড়ায় এবং আপনারটিই ব্যবহার করে, কারণ তার bean টি বিদ্যমান bean না থাকার শর্তে তৈরি হয়"
      - "আপনারটিকে মুছে নিজেরটি বসায়"
      - "classpath থেকে Jackson মুছে ফেলে"
    explanation: বেশিরভাগ auto-configured bean এ @ConditionalOnMissingBean থাকে - আপনার সংজ্ঞাই সবসময় জেতে।
  - question: "auto-configuration এর একটি শর্তের সাধারণ জাভা মডেল। এটি কী প্রিন্ট করে?"
    explanation: class এর শর্তটি পূরণ হয় না (classpath এ hikari নেই), তাই auto-configuration টি বাদ পড়ে।
  - question: "component scanning এর একটি সাধারণ জাভা মডেল: কোনো package কি base package এর ভেতরে পড়ে? এটি কী প্রিন্ট করে?"
    explanation: শুধু base package এবং তার নিচের package গুলোই scan হয়। libraryutils কেবল একই অক্ষর দিয়ে শুরু হয়েছে - এটি sibling, sub-package নয় - আর com.example হলো parent, যা base package এর উপরে।
  - question: অ্যাপ কোনো error ছাড়াই চালু হয়, কিন্তু GET /api/books 404 দেয়। LibraryApplication আছে com.example.library তে, আর BookController (@RestController সহ) আছে com.example.catalog এ। কারণ কী?
    options:
      - "@RestController এর সাথে বাড়তি একটি @Component annotation লাগে"
      - "কোনো port কনফিগার করা হয়নি বলে Tomcat চালু হয়নি"
      - "controller টি scan করা package এর বাইরে, তাই এটি কখনো bean হয়নি এবং কোনো mapping রেজিস্টার হয়নি"
      - "Jackson record টিকে JSON বানাতে পারেনি"
    explanation: "@ComponentScan অ্যাপ্লিকেশন ক্লাসের package এবং তার নিচের সবকিছু কভার করে। com.example.catalog, com.example.library এর নিচে নয়, তাই Spring controller টি দেখতেই পায় না - কোনো error নেই, শুধু endpoint টিই নেই।"
exercise:
  prompt: >
    Spring Boot এর auto-configuration এর এই মডেলটি প্রতিটি প্রার্থীর জন্য দুটি শর্ত যাচাই করে: প্রয়োজনীয় library
    classpath এ থাকতে হবে (@ConditionalOnClass) এবং ব্যবহারকারী আগে থেকে সেই bean সংজ্ঞায়িত করেননি
    (@ConditionalOnMissingBean)। starter কোডটি দ্বিতীয় শর্তটি ভুলে গেছে। decide() ঠিক করুন যাতে আউটপুট মিলে যায়।
  hint: "classpath যাচাইয়ের পরে দ্বিতীয় একটি যাচাই যোগ করুন: userBeans এ c.bean() থাকলে \"skipped (user bean present)\" রিটার্ন করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

সাধারণ Spring Framework এ আপনি দেখেছেন container শক্তিশালী, কিন্তু অনেক setup চায়: কোন কোন library, কোন ভার্সন, একটি
web server, JSON conversion, প্রতিটি অংশের জন্য আলাদা configuration ক্লাস। **Spring Boot** এর প্রায় সবটাই সরিয়ে দেয়।
আজ প্রায় প্রতিটি নতুন Spring প্রজেক্ট এভাবেই শুরু হয়, আর "আপনি কি একটি Spring Boot REST API বানাতে পারেন?" জাভা
backend ইন্টারভিউয়ের একটি সাধারণ প্রশ্ন। এই লেসনে আপনি Library API প্রজেক্টটি তৈরি করবেন, রান করবেন এবং নিজের প্রায়
বিশ লাইন কোড দিয়ে প্রথম HTTP রিকোয়েস্টের উত্তর দেবেন।

## সহজ ব্যাখ্যা

Spring Boot হলো Spring Framework এর সাথে তিনটি সুবিধা:

1. **Starter** - প্রতিটি feature এর জন্য একটি dependency। `spring-boot-starter-web` নিয়ে আসে Spring MVC, Jackson (JSON)
   এবং একটি embedded Tomcat। `spring-boot-starter-data-jpa` নিয়ে আসে Hibernate ও Spring Data। Boot এর parent POM সব
   ভার্সন নিয়ন্ত্রণ করে, তাই জানা থাকে যে সেগুলো একসাথে কাজ করে।
2. **Auto-configuration** - Boot দেখে classpath এ কী আছে এবং আপনি আগে থেকে কী সংজ্ঞায়িত করেছেন, তারপর বাকিগুলোর জন্য
   যুক্তিসঙ্গত bean বানিয়ে দেয়। classpath এ Tomcat আছে আর কোনো server কনফিগার করা নেই? সে port 8080 এ Tomcat চালু করে।
   Jackson আছে কিন্তু আপনার নিজের `ObjectMapper` নেই? সে একটি বানায়। আপনার নিজের bean সবসময় জেতে।
3. **embedded server সহ executable JAR** - আপনি `java -jar library.jar` চালান এবং web server ভেতরেই থাকে। আলাদা করে
   Tomcat ইনস্টল করতে হয় না।

প্রবেশ বিন্দু হলো `@SpringBootApplication` দিয়ে চিহ্নিত একটি ক্লাস, যা নিজের package এর `@Configuration` +
`@EnableAutoConfiguration` + `@ComponentScan` এর সংক্ষিপ্ত রূপ।

## বাস্তব জীবনের উপমা

হাতে Spring অ্যাপ বানানো মানে খালি ফ্ল্যাট সাজানো: প্রতিটি চেয়ার, বাতি আর তার নিজে কিনতে হয় এবং প্লাগ ঠিকমতো লাগে
কিনা দেখতে হয়। Spring Boot হলো **সাজানো-গোছানো (furnished) ফ্ল্যাট**। মৌলিক জিনিসগুলো আগে থেকেই আছে এবং একসাথে কাজ
করে। আপনি নিজের সোফা আনলে বাড়িওয়ালা বসার ঘরে দুটি সোফা না রেখে তাঁরটি সরিয়ে নেন - সেটাই
`@ConditionalOnMissingBean`। আর একটি settings ফাইল (`application.yml`) দিয়ে আপনি দেয়ালের রংও বদলাতে পারেন, যা পরের
লেসনের বিষয়।

## ছবিতে ব্যাখ্যা

```text
 library/
 ├── pom.xml                          parent spring-boot-starter-parent 3.5.x, Java 21
 ├── mvnw, mvnw.cmd                   Maven wrapper - আলাদা Maven ইনস্টল লাগে না
 └── src/
     ├── main/java/com/example/library/
     │   ├── LibraryApplication.java  @SpringBootApplication + main()
     │   └── book/BookController.java com.example.library এর নিচে বলে scan হয়
     ├── main/resources/
     │   └── application.yml          configuration
     └── test/java/com/example/library/
         └── LibraryApplicationTests.java

 startup:  main() -> SpringApplication.run() -> context তৈরি -> component scan
           -> auto-configuration প্রয়োগ (শর্তসহ!) -> Tomcat :8080 চালু -> প্রস্তুত
```

## কোড উদাহরণ

**start.spring.io** থেকে প্রজেক্টটি বানান: Maven, Java 21, Spring Boot 3.5.x, group `com.example`, artifact `library`,
dependency **Spring Web**। তৈরি হওয়া `pom.xml` এর গুরুত্বপূর্ণ অংশ:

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

অ্যাপ্লিকেশন ক্লাস এবং প্রথম controller:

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

রান করে কল করুন:

```bash
./mvnw spring-boot:run            # Windows: mvnw.cmd spring-boot:run
curl http://localhost:8080/api/books
# [{"id":1,"title":"Effective Java","isbn":"978-0134685991","publishedYear":2018},{"id":2,...}]
```

## ধাপে ধাপে বিশ্লেষণ

1. parent POM শত শত library-র ভার্সন ঠিক করে দেয়, তাই starter গুলোতে কোনো `<version>` tag নেই।
2. `SpringApplication.run(...)` `ApplicationContext` তৈরি করে, ঠিক যেমন Spring Framework লেসনে আপনি হাতে context
   বানিয়েছিলেন - তবে classpath এ Spring MVC থাকায় Boot একটি web-aware context বেছে নেয়।
3. `@ComponentScan` (`@SpringBootApplication` এর ভেতরে) `com.example.library` এবং তার নিচের সবকিছু scan করে, তাই
   `book.BookController` পাওয়া যায়। `com.example.other` এর কোনো ক্লাস পাওয়া যেত **না**।
4. auto-configuration চলে: `DispatcherServletAutoConfiguration` front controller রেজিস্টার করে,
   `ServletWebServerFactoryAutoConfiguration` Tomcat তৈরি করে, `JacksonAutoConfiguration` একটি `ObjectMapper` তৈরি করে।
   প্রতিটি `@ConditionalOnClass` ও `@ConditionalOnMissingBean` এর মতো শর্তে পাহারা দেওয়া থাকে।
5. `@RestController` মানে "এই ক্লাস HTTP রিকোয়েস্ট সামলায় এবং এর method যা রিটার্ন করে তা response body তে লেখা হয়" -
   Jackson record এর লিস্টকে JSON বানায়।
6. `@GetMapping("/api/books")` `GET /api/books` কে `findAll()` এর সাথে জুড়ে দেয়।
7. log এর `Tomcat started on port 8080 (http) with context path '/'` লাইন এবং তারপর `Started LibraryApplication in 1.9
   seconds` জানায় যে অ্যাপ প্রস্তুত।
8. Boot এর সিদ্ধান্তগুলো দেখতে চান? `--debug` দিয়ে (অথবা `application.yml` এ `debug: true`) চালু করুন এবং **CONDITIONS
   EVALUATION REPORT** পড়ুন: "Positive matches" প্রয়োগ হয়েছে, "Negative matches" কেন বাদ পড়েছে তা-ও লেখা থাকে।

## আরেকটি উদাহরণ

exercise এ দেখা যায় Boot কীভাবে ঠিক করে কোন **auto-configuration** প্রয়োগ হবে। startup এর অন্য অর্ধেক হলো আপনার
**নিজের** কোন ক্লাসগুলো bean হবে তা ঠিক করা - component scanning। এই সাধারণ জাভা মডেলটি scan দুবার চালায়: একবার
অ্যাপ্লিকেশন ক্লাস root package এ রেখে, আরেকবার কেউ "গুছিয়ে" sub-package এ সরানোর পরে।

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

এখানে নতুন যা আছে:

* একটি ক্লাস bean হয় শুধু তখনই যখন **দুটি** শর্তই পূরণ হয়: সেটি base package বা তার নিচে থাকে, **এবং** তাতে একটি
  stereotype annotation (`@RestController`, `@Service`, `@Component`...) থাকে। `BookResponse` সঠিক package এ আছে কিন্তু
  সেটি সাধারণ record, তাই উপেক্ষিত - যা ঠিকই আছে, response object কোনো bean নয়।
* `basePackage + "."` গুরুত্বপূর্ণ: `com.example.libraryutils` এর শুরুর অক্ষর `com.example.library` এর মতোই, কিন্তু সেটি
  sibling package, sub-package নয়, তাই `LibraryHelper` উপেক্ষিত হয়।
* অ্যাপ্লিকেশন ক্লাস `com.example.library` তে থাকলে প্রথম ব্লক প্রিন্ট করে `BookController: bean`,
  `BookResponse: ignored (no stereotype annotation)`, `LoanService: bean`, এবং `AuditService` ও `LibraryHelper` এর জন্য
  `ignored (outside com.example.library)`।
* সেটিকে `com.example.library.app` এ সরালে দ্বিতীয় ব্লকের **পাঁচটি** লাইনই বলে
  `ignored (outside com.example.library.app)`। আসল অ্যাপ্লিকেশন তবুও কোনো error ছাড়াই চালু হতো - শুধু তাতে কোনো
  controller থাকত না, আর প্রতিটি রিকোয়েস্ট 404 দিত।

## সাধারণ ভুলগুলো

* **`LibraryApplication` কে sub-package এ রাখা**, যেমন `com.example.library.app`। তখন `com.example.library.book` আর এর
  নিচে থাকে না, আপনার controller গুলো কখনো scan হয় না - প্রতিটি রিকোয়েস্ট 404 দেয়।
* **starter dependency-তে ভার্সন যোগ করা।** Boot এর managed ভার্সনের সাথে নিজের বেছে নেওয়া Hibernate ভার্সন মেশালে
  runtime এ `NoSuchMethodError` হয়। জোরালো কারণ না থাকলে parent কেই ঠিক করতে দিন।
* **"যদি লাগে" ভেবে starter যোগ করা।** ডেটাবেস settings ছাড়া `spring-boot-starter-data-jpa` থাকলে startup "Failed to
  configure a DataSource" দিয়ে ব্যর্থ হয়। প্রতিটি starter auto-configuration চালু করে।
* **"Port 8080 was already in use"।** অন্য কোনো অ্যাপ (প্রায়ই আগের একটি রান যা আপনি ভুলে গেছেন) port টি ধরে রেখেছে।
  সেটি বন্ধ করুন, অথবা `server.port` অন্য কিছুতে সেট করুন।
* **পুরোনো tutorial থেকে `javax.*` import ব্যবহার।** Boot 3 তৈরি Jakarta EE 10 এর উপর: `jakarta.persistence`,
  `jakarta.validation`, `jakarta.servlet`।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটির উত্তর লেসনের কোড পড়েই দেওয়া যায়; তৃতীয়টি Playground এ রান করতে হবে।

1. **ভার্সন কে বেছেছে?** উপরের `pom.xml` এ `spring-boot-starter-web` এর কোনো `<version>` tag নেই। কোন element তার ভার্সন
   ঠিক করে, এবং আপনি starter এর কোন ভার্সন পান? *প্রত্যাশিত:* `<parent>` (`spring-boot-starter-parent`) এটি নিয়ন্ত্রণ
   করে, তাই starter এর ভার্সন `3.5.0` - parent এর মতোই।
2. **JSON আন্দাজ করুন।** `findAll()` এর লিস্টে
   `new BookResponse(3L, "Refactoring", "978-0134757599", 2018)` যোগ করুন। response এর তৃতীয় element টি লিখে ফেলুন।
   *প্রত্যাশিত:* `{"id":3,"title":"Refactoring","isbn":"978-0134757599","publishedYear":2018}` - Jackson record এর
   প্রতিটি component এর জন্য, ঘোষণার ক্রমে, একটি করে JSON field লেখে।
3. **আরেকটি ক্লাস scan করুন।** উপরের উদাহরণটি কপি করে লিস্টে
   `new Candidate("ReportJob", "com.example.library", true)` যোগ করুন। *প্রত্যাশিত:* প্রথম ব্লকে `ReportJob: bean`
   (base package নিজেও scan হয়), দ্বিতীয় ব্লকে `ReportJob: ignored (outside com.example.library.app)`।

আসল অ্যাপ্লিকেশন আপনার আন্দাজের থেকে আলাদা আচরণ করলে, কোনো কোড বদলানোর আগে `--debug` দিয়ে চালু করে conditions report
পড়ুন।

## ছোট অ্যাসাইনমেন্ট

নিজে `library` প্রজেক্টটি তৈরি করুন, উপরের `BookController` যোগ করে রান করুন। তারপর: (1) দ্বিতীয় একটি endpoint
`GET /api/books/count` যোগ করুন যা বইয়ের সংখ্যা রিটার্ন করে; (2) অ্যাপটি একই সময়ে দুবার চালু করে error টি পড়ুন;
(3) `--debug` দিয়ে আবার চালু করে conditions report এ `JacksonAutoConfiguration` ও `DataSourceAutoConfiguration`
খুঁজুন - কোনটি match করেছে এবং অন্যটি কেন করেনি? প্রতিটি উত্তরের জন্য প্রজেক্টের `NOTES.md` এ একটি করে বাক্য লিখুন।

## সারসংক্ষেপ

* Spring Boot = Spring + starter + auto-configuration + একটি executable JAR এর ভেতরে embedded server।
* `@SpringBootApplication` = নিজের package এর `@Configuration` + `@EnableAutoConfiguration` + `@ComponentScan`।
* auto-configuration শর্তসাপেক্ষ: এটি classpath দেখে সাড়া দেয় এবং আপনি নিজের bean সংজ্ঞায়িত করলে সরে দাঁড়ায়।
* অ্যাপ্লিকেশন ক্লাস root package এ রাখুন, যাতে নিচের প্রতিটি feature package scan হয়।
* এরপর: `application.yml`, profile এবং type-safe property দিয়ে অ্যাপ্লিকেশন কনফিগার করা।
