---
title: "Spring Framework: Container ও Bean"
objectives:
  - Inversion of Control এবং Spring container (ApplicationContext) কী করে তা ব্যাখ্যা করা।
  - "@Component দিয়ে এবং @Configuration + @Bean মেথড দিয়ে bean সংজ্ঞায়িত করা।"
  - singleton ও prototype scope-এর মধ্যে বেছে নেওয়া এবং bean কেন stateless হওয়া উচিত তা ব্যাখ্যা করা।
  - "@PostConstruct সহ bean lifecycle বর্ণনা করা।"
quiz:
  - question: Spring-এ "Inversion of Control" মানে কী?
    options:
      - "আপনার ক্লাস dependency পেতে Spring-এর static মেথড কল করে"
      - "প্রতিটি অবজেক্ট নিজের dependency নিজে না বানিয়ে, container অবজেক্ট তৈরি করে এবং dependency হাতে তুলে দেয়"
      - "Spring মেথড চলার ক্রম উল্টে দেয়"
      - "service-এর আগে controller কল হয়"
    explanation: অবজেক্ট তৈরি ও জোড়া লাগানোর নিয়ন্ত্রণ আপনার কোড থেকে container-এর হাতে চলে যায়। আপনার ক্লাস শুধু ঘোষণা করে তার কী দরকার।
  - question: একটি @Component ক্লাসে কোনো @Scope annotation নেই। একটি ApplicationContext কয়টি instance বানায়?
    options: ["প্রতিটি injection point-এ একটি", "প্রতিটি HTTP রিকোয়েস্টে একটি", "ঠিক একটি, যা সবাই ভাগ করে", "আপনি new কল না করা পর্যন্ত একটিও না"]
    explanation: default scope হলো singleton - প্রতি container-এ একটি instance, যা inject করা সবাই ভাগ করে নেয়।
  - question: কোন ক্লাসটি @Component-এর চেয়ে @Bean মেথডের জন্য বেশি মানানসই?
    options:
      - "আপনার নিজের BookService ক্লাস"
      - "third-party লাইব্রেরির এমন ক্লাস যাতে annotation দেওয়া যায় না, যেমন Clock বা ObjectMapper"
      - "একটি JPA entity"
      - "request body হিসেবে ব্যবহৃত একটি record"
    explanation: লাইব্রেরির কোডে @Component বসানো যায় না, তাই @Configuration ক্লাসের ভেতরে @Bean মেথডে সেটি তৈরি ও configure করেন।
  - question: "সাধারণ জাভার এই মডেলটি singleton container-এর মতো অবজেক্ট cache করে। এটি কী প্রিন্ট করে?"
    explanation: computeIfAbsent শুধু key না থাকলেই factory কল করে, তাই দ্বিতীয় কল cache করা অবজেক্টটিই ফেরত দেয়।
  - question: "একটি prototype একবার singleton-এ inject করা হলো, আর প্রতিবার provider-কে চেয়ে নেওয়ার সাথে তুলনা করা হলো। সাধারণ জাভার এই মডেল কী প্রিন্ট করে?"
    explanation: জমিয়ে রাখা মানটি একবারই তৈরি হয়ে বারবার ব্যবহৃত হয়, ঠিক singleton-এর constructor-এ inject করা prototype-এর মতো। প্রতিবার provider-কে চাইলে নতুন একটি তৈরি হয়, ObjectProvider এই কাজই করে।
  - question: "একটি singleton service-এ `private String currentMember;` নামে একটি field আছে, যা প্রতিটি রিকোয়েস্ট ব্যবহারের আগে সেট করে। একা টেস্ট করলে ঠিক চলে, কিন্তু production-এ ভুল নাম দেখায়। কেন?"
    options:
      - "Spring প্রতি রিকোয়েস্টে নতুন service বানায় এবং field হারিয়ে যায়"
      - "সব রিকোয়েস্ট একটি instance ভাগ করে, তাই অন্য রিকোয়েস্ট ব্যবহার করতে থাকা মানটি আরেকটি রিকোয়েস্ট লিখে বদলে দেয়"
      - "Spring bean-এ field রাখা নিষেধ"
      - "inject হতে হলে field-টিকে final করতে হবে"
    explanation: singleton সব thread ভাগ করে নেয়। রিকোয়েস্টের ডেটার জায়গা মেথডের parameter ও local ভেরিয়েবলে, field-এ নয়।
exercise:
  prompt: >
    এই ছোট্ট container-টির Spring-এর default singleton scope-এর মতো আচরণ করার কথা: প্রথম getBean কল অবজেক্ট বানায়,
    পরের প্রতিটি কল সেই একই অবজেক্ট ফেরত দেয়। এখন এটি প্রতি কলে নতুন অবজেক্ট বানায়। getBean ঠিক করুন, যাতে প্রোগ্রাম
    `same instance: true` এবং `objects created: 1` প্রিন্ট করে।
  hint: "আগে singletons map-এ খুঁজুন। Map.computeIfAbsent(type, t -> definitions.get(t).get()) এক ধাপেই তৈরি ও cache করে।"
---

## কেন এটা গুরুত্বপূর্ণ

যেকোনো আসল জাভা backend দেখলে ডজন ডজন ক্লাস পাবেন যাদের একে অন্যকে দরকার: controller-এর দরকার service, service-এর দরকার
repository ও একটি clock, repository-র দরকার ডেটাবেস connection pool। কাউকে না কাউকে এই সব অবজেক্ট সঠিক ক্রমে, সঠিক setting
সহ, ঠিক একবার বানাতে হবে - এবং অ্যাপ্লিকেশন থামার সময় পরিষ্কারভাবে বন্ধ করতে হবে।

এই জোড়া লাগানোর কোড `main`-এ হাতে লেখা যায়। পাঁচটি ক্লাসের জন্য তা ঠিক আছে। দুইশোটির জন্য এটি ভঙ্গুর, টেস্ট-অযোগ্য এক
জট হয়ে যায়। **Spring Framework**-এর জন্মই আপনার হাত থেকে এই কাজটি নেওয়ার জন্য। Spring জগতের প্রায় বাকি সবকিছু - Spring
Boot, Spring MVC, Spring Data, Spring Security - এই লেসনের একটিমাত্র ধারণার উপর তৈরি: একটি **container** যা আপনার অবজেক্ট
তৈরি করে ও জোড়ে। এই ধাপে আপনি একটি ছোট **Library API** (বই, লেখক ও ধার) বানাবেন, আর পরের প্রতিটি লেসন সেটিকে আরেকটু বড়
করবে।

## সহজ ব্যাখ্যা

সাধারণত আপনার কোডই কর্তা: `new BookService(new BookRepository())`। Spring-এ ব্যাপারটা উল্টে যায়। আপনি বর্ণনা করেন **কী কী**
অবজেক্ট আছে এবং **তাদের কী দরকার**, আর Spring সেগুলো তৈরি করে প্রত্যেকের হাতে তার dependency তুলে দেয়। এই উল্টে যাওয়াকে
বলে **Inversion of Control (IoC)**।

* **container** হলো Spring-এর সেই অংশ যা তৈরির কাজ করে। এর প্রধান interface হলো `ApplicationContext`।
* **bean** হলো স্রেফ এমন একটি অবজেক্ট যা container তৈরি ও পরিচালনা করে। ক্লাসটিতে জাদুর কিছু নেই - এটি সাধারণ জাভা।
* **bean definition** হলো রেসিপি: কোন ক্লাস, কোন constructor, কোন scope।

Spring-কে রেসিপি দেওয়ার প্রধান দুটি উপায়:

1. **Component scanning** - আপনার নিজের ক্লাসে `@Component` (বা তার বিশেষ রূপ `@Service`, `@Repository`, `@Controller`)
   বসান। Spring যে package গুলো scan করে, সেখানে এগুলো খুঁজে পায়।
2. **Java configuration** - `@Configuration` চিহ্নিত একটি ক্লাস লিখুন, যাতে `@Bean` চিহ্নিত মেথড থাকে। প্রতিটি মেথড একটি
   অবজেক্ট রিটার্ন করে, যা bean হয়ে যায়। লাইব্রেরির ক্লাসের মতো যেগুলোতে annotation দিতে পারেন না সেগুলোর জন্য এটি।

প্রতিটি bean-এর একটি **scope** থাকে। default হলো **singleton**: প্রতি container-এ ভাগ করা একটি instance। **Prototype** মানে
প্রতিবার bean চাইলে নতুন instance। web অ্যাপ্লিকেশন `request` ও `session` scope যোগ করে।

## বাস্তব জীবনের উপমা

একটি হোটেলের কথা ভাবুন। অতিথিরা (আপনার ক্লাস) নিজের তোয়ালে ধুতে লন্ড্রিতে বা রান্না করতে রান্নাঘরে যান না। তাঁরা শুধু
জানান কী দরকার - "দুটি তোয়ালে ও নাশতা সহ একটি রুম" - আর হোটেলের কর্মীরা (container) তা প্রস্তুত করে পৌঁছে দেয়।
**রিসেপশনিস্টের বুকিং সিস্টেম** হলো bean definition: প্রতিটি অতিথির কী লাগবে তা সেখানে লেখা। **সুইমিং পুল** একটি
singleton: একটিই পুল, সব অতিথির ভাগের। **নতুন তোয়ালে** হলো prototype: যে চায় সে নতুন একটি পায়। সরবরাহ হোটেলের নিয়ন্ত্রণে
বলে সে সকালে পুল খুলতে ও রাতে বন্ধ করতেও পারে - এটাই bean lifecycle।

## ছবিতে ব্যাখ্যা

```text
  আপনার কোড bean বর্ণনা করে          Spring container (ApplicationContext)
  -----------------------------      ------------------------------------------------
  @Configuration LibraryConfig  -->  1. definition পড়ে (scan + @Bean মেথড)
     @Bean BookCatalog                2. dependency মিটিয়ে singleton তৈরি করে
     @Bean LoanSlip (prototype)       3. @PostConstruct মেথড কল করে
  @Component LibraryGreeter     -->  4. bean তুলে দেয়:  getBean(...) / injection
                                      5. close()-এ: @PreDestroy কল, resource ছাড়ে

   singleton:  getBean(BookCatalog) ---> [ catalog#1 ] <--- getBean(BookCatalog)
   prototype:  getBean(LoanSlip)    ---> [ slip#1 ]     getBean(LoanSlip) ---> [ slip#2 ]
```

## কোড উদাহরণ

এটি Spring Boot ছাড়া সাধারণ Spring Framework ব্যবহার করে (`spring-context` dependency, আর `@PostConstruct`-এর জন্য
`jakarta.annotation-api`), যাতে আপনি container-টি সরাসরি দেখতে পান। পরের লেসনগুলোতে Spring Boot আপনার হয়ে context বানিয়ে
দেবে।

```java norun
package com.example.library;

import jakarta.annotation.PostConstruct;
import java.util.List;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Scope;
import org.springframework.stereotype.Component;

class BookCatalog {
    private final List<String> titles;

    BookCatalog(List<String> titles) {
        this.titles = titles;
    }

    List<String> titles() {
        return titles;
    }
}

class LoanSlip {
    private static int counter = 0;
    final int number = ++counter;
}

@Component
class LibraryGreeter {
    private final BookCatalog catalog;

    LibraryGreeter(BookCatalog catalog) {          // dependency handed in by the container
        this.catalog = catalog;
    }

    @PostConstruct
    void ready() {
        System.out.println("Greeter ready with " + catalog.titles().size() + " books");
    }

    String greet(String member) {
        return "Hello " + member + ", we have " + catalog.titles();
    }
}

@Configuration
@ComponentScan("com.example.library")
class LibraryConfig {

    @Bean
    BookCatalog bookCatalog() {
        return new BookCatalog(List.of("Effective Java", "Clean Code"));
    }

    @Bean
    @Scope("prototype")
    LoanSlip loanSlip() {
        return new LoanSlip();
    }
}

public class LibraryApp {
    public static void main(String[] args) {
        try (var context = new AnnotationConfigApplicationContext(LibraryConfig.class)) {
            LibraryGreeter greeter = context.getBean(LibraryGreeter.class);
            System.out.println(greeter.greet("Rina"));

            BookCatalog c1 = context.getBean(BookCatalog.class);
            BookCatalog c2 = context.getBean(BookCatalog.class);
            System.out.println("catalog shared: " + (c1 == c2));            // true

            LoanSlip s1 = context.getBean(LoanSlip.class);
            LoanSlip s2 = context.getBean(LoanSlip.class);
            System.out.println("slips: " + s1.number + ", " + s2.number);  // 1, 2
        }
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `new AnnotationConfigApplicationContext(LibraryConfig.class)` container চালু করে এবং configuration ক্লাসটি পড়ে।
2. `@ComponentScan("com.example.library")` Spring-কে ওই package-এ `@Component` ও তার সমগোত্রীয় annotation থাকা ক্লাস খুঁজতে
   বলে। সে `LibraryGreeter` খুঁজে পায়।
3. দুটি `@Bean` মেথডও রেসিপি। `bookCatalog()` একটি singleton তৈরি করে; `loanSlip()` `@Scope("prototype")` চিহ্নিত।
4. Spring দেখে `LibraryGreeter`-এর একমাত্র constructor-এর একটি `BookCatalog` দরকার। সে আগে catalog বানায়, তারপর সেটি দিয়ে
   constructor কল করে। আপনি কখনো `new LibraryGreeter(...)` লেখেননি।
5. greeter তৈরি ও wiring শেষে Spring তার `@PostConstruct` মেথড কল করে - "আমার dependency এসে গেছে, এবার প্রস্তুত হই" ধরনের
   logic-এর সঠিক জায়গা।
6. singleton গুলো startup-এই আগেভাগে তৈরি হয়। এজন্যই ভুল configure করা bean এক ঘণ্টা পরে নয়, সাথে সাথে পুরো অ্যাপ্লিকেশন
   fail করায়।
7. `getBean(BookCatalog.class)` দুবার একই অবজেক্ট দেয়, তাই `c1 == c2` `true`। `getBean(LoanSlip.class)` দুবার factory দুবার
   চালায়, তাই নম্বর 1 ও 2।
8. try-with-resources ব্লক শেষে context বন্ধ করে, যা singleton গুলো ধ্বংস করে (এবং `@PreDestroy` মেথড থাকলে কল করত)।
   prototype bean তৈরির পর **আর track করা হয় না** - সেগুলোর দায়িত্ব আপনার।

## আরেকটি উদাহরণ

প্রথম উদাহরণে দেখেছেন wiring। এবার দেখুন পরে মানুষকে চমকে দেয় এমন দুটি জিনিস: **singleton-এর ভেতরে prototype**, আর
**shutdown**-এর ক্রম। এটি সাধারণ জাভার একটি মডেল, তাই রান করে কৌশলটি নিজেই দেখতে পারবেন।

```java
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.function.Supplier;

public class Main {
    static int slipCounter = 0;

    record LoanSlip(int number) {}

    public static void main(String[] args) {
        Deque<String> destroyOrder = new ArrayDeque<>();
        Supplier<LoanSlip> slipPrototype = () -> new LoanSlip(++slipCounter);

        System.out.println("create pool");
        destroyOrder.push("pool");
        System.out.println("create desk (needs pool)");
        destroyOrder.push("desk");

        LoanSlip injected = slipPrototype.get();      // given to the desk once
        System.out.println("fixed field: " + injected.number() + ", " + injected.number());
        System.out.println("provider: " + slipPrototype.get().number() + ", " + slipPrototype.get().number());

        System.out.println("close context");
        while (!destroyOrder.isEmpty()) {
            System.out.println("destroy " + destroyOrder.pop());
        }
    }
}
```

এখানে নতুন যা আছে:

* singleton তার dependency পায় **একবারই**। তাই field-এ রাখা prototype singleton-এর পুরো জীবনকাল জুড়ে একই অবজেক্ট:
  `fixed field: 1, 1`।
* প্রতিবার factory-কে চাইলে নতুন অবজেক্ট আসে: `provider: 2, 3`। Spring-এ সেই factory হলো `ObjectProvider<LoanSlip>` আর কলটি
  `getObject()`।
* shutdown চলে তৈরির **উল্টো** ক্রমে: `destroy desk` আসে `destroy pool`-এর আগে, তাই desk বন্ধ হওয়ার সময়ও pool ব্যবহার করতে
  পারে। Spring যার উপর অন্যরা নির্ভরশীল তার আগে নির্ভরশীল bean গুলো ধ্বংস করে।
* prototype slip গুলো destroy-তালিকায় নেই। container সেগুলো হাতে দিয়েই ভুলে যায়।

## সাধারণ ভুলগুলো

* **bean ক্লাসে `new` কল করা।** `new LibraryGreeter(catalog)` এমন একটি সাধারণ অবজেক্ট বানায় যার কথা container কিছুই জানে
  না: কোনো injection নেই, `@PostConstruct` নেই, পরে transaction বা security proxy-ও নেই।
* **singleton-এ ব্যবহারকারীভিত্তিক ডেটা রাখা।** প্রতিটি রিকোয়েস্ট একই instance ভাগ করে। service-এ
  `private String currentMember;`-এর মতো field মানে ব্যবহারকারীদের মধ্যে ডেটা ফাঁস এবং race condition।
* **singleton-এর ভেতরের prototype নিজে থেকে নতুন হবে ভাবা।** singleton-এ inject করা prototype তৈরি হয় **একবারই**, singleton
  বানানোর সময়। প্রতিবার সত্যিই নতুন instance দরকার হলে `ObjectProvider<LoanSlip>` ব্যবহার করে `getObject()` কল করুন।
* **scan করা package-এর বাইরে ক্লাস রাখা।** scan না হওয়া package-এর `@Component` চুপচাপ উপেক্ষিত থাকে, যতক্ষণ না কারও
  সেটি লাগে - তখন `NoSuchBeanDefinitionException` দিয়ে startup fail করে।
* **`javax.annotation.PostConstruct` ব্যবহার।** Spring 6 / Boot 3 থেকে annotation গুলো `jakarta.*` namespace-এ।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। exercise-এর `Container` আর উপরের মডেলটি Playground-এ ব্যবহার করুন।

1. **দুটি singleton।** exercise-এর container-এ দ্বিতীয় একটি ক্লাস `ClockService` register করে দুবার আনুন।
   *প্রত্যাশিত:* দুটি reference তুলনা করলে `true`।
2. **prototype scope যোগ করুন।** container-এ এমন একটি `getNew(type)` মেথড দিন যা সবসময় factory কল করে, এবং (`getBean` ঠিক
   করার পর) সেটি দিয়ে `GreetingService` দুবার আনুন। *প্রত্যাশিত:* তুলনা করলে `false` প্রিন্ট হয়, আর `objects created` 2
   বাড়ে।
3. **একটি dependency জুড়ুন।** `Desk` register করুন, যার constructor একটি `GreetingService` নেয়, factory
   `() -> new Desk(context.getBean(GreetingService.class))`। desk ও service দুটোই আনুন।
   *প্রত্যাশিত:* desk-এর service আর আলাদা করে আনা service একই অবজেক্ট (`true`)। মনে রাখুন: factory-র ভেতরে `getBean` কল
   করতে হলে আগে `computeIfAbsent` বদলে `get` তারপর `put` লিখুন, কারণ `computeIfAbsent` চলার সময় সেই map বদলানো যায় না।

কোনো পরীক্ষার ফল চমকে দিলে প্রতিটি constructor-এর ভেতরে একটি লাইন প্রিন্ট করুন: লাইনগুলোর ক্রমই container কোন ক্রমে কাজ
করে তা দেখায়।

## ছোট অ্যাসাইনমেন্ট

উদাহরণটি কাগজে বা IDE-তে বাড়ান: `LibraryConfig`-এ একটি `Clock` bean যোগ করুন (`@Bean Clock clock() { return
Clock.systemDefaultZone(); }`) এবং একটি `@Component class LoanCalculator`, যার constructor `Clock` নেয় এবং আজ থেকে 14 দিন পরের
due date হিসাব করে। তারপর প্রতিটির উত্তর দুই বাক্যে দিন: `Clock` `@Component` না হয়ে `@Bean` কেন? `LoanCalculator` যদি তৈরির
সময় "আজ" একটি field-এ cache করত, কী গোলমাল হতো? শেষে `@ComponentScan` সরিয়ে `LibraryGreeter` চাইলে যে error আসে তা পড়ুন।

## সারসংক্ষেপ

* Spring-এর container আপনার অবজেক্ট (bean) তৈরি করে এবং dependency হাতে তুলে দেয় - Inversion of Control।
* নিজের ক্লাসে `@Component`/`@Service`/`@Repository` দিয়ে, অথবা যে কোড আপনার নয় তার জন্য `@Configuration` ক্লাসের `@Bean`
  মেথড দিয়ে bean ঘোষণা করুন।
* default scope singleton: ভাগ করা একটি instance, তাই bean stateless রাখুন। prototype প্রতিবার container-কে চাইলে নতুন
  instance দেয়।
* lifecycle: definition -> construction -> injection -> `@PostConstruct` -> ব্যবহার -> close-এ `@PreDestroy`।
* এরপর আপনি খুঁটিয়ে দেখবেন container কীভাবে ঠিক করে **কোন** bean inject করবে: dependency injection।
