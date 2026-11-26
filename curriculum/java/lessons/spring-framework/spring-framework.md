---
id: spring-framework
title: "The Spring Framework: Containers and Beans"
module: spring-framework
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [java-rest-fundamentals]
objectives:
  - Explain Inversion of Control and what the Spring container (ApplicationContext) does.
  - Define beans with @Component and with @Configuration + @Bean methods.
  - Choose between the singleton and prototype scopes and explain why beans should be stateless.
  - Describe the bean lifecycle, including @PostConstruct.
challenges: [spring-framework-ch-bean-scope-choice]
quiz:
  - type: choice
    question: What does "Inversion of Control" mean in Spring?
    options:
      - "Your classes call Spring's static methods to get their dependencies"
      - "The container creates objects and hands them their dependencies, instead of each object creating its own"
      - "Spring reverses the order in which methods are executed"
      - "Controllers are called before services"
    answer: 1
    explanation: Control over object creation and wiring moves from your code to the container. Your class only declares what it needs.
  - type: choice
    question: A @Component class has no @Scope annotation. How many instances does one ApplicationContext create?
    options: ["One per injection point", "One per HTTP request", "Exactly one, shared", "None until you call new"]
    answer: 2
    explanation: The default scope is singleton - one instance per container, shared by everyone who injects it.
  - type: choice
    question: Which class is the best fit for a @Bean method rather than @Component?
    options:
      - "Your own BookService class"
      - "A class from a third-party library that you cannot annotate, such as a Clock or an ObjectMapper"
      - "A JPA entity"
      - "A record used as a request body"
    answer: 1
    explanation: You cannot put @Component on library code, so you create and configure it in a @Bean method inside a @Configuration class.
  - type: output
    question: "This plain-Java model caches objects like a singleton container. What does it print?"
    code: |
      Map<String, Object> beans = new HashMap<>();
      Object a = beans.computeIfAbsent("clock", k -> new Object());
      Object b = beans.computeIfAbsent("clock", k -> new Object());
      System.out.println((a == b) + " " + beans.size());
    answer: "true 1"
    explanation: computeIfAbsent only calls the factory when the key is missing, so the second call returns the cached object.
exercise:
  prompt: >
    This tiny container should behave like Spring's default singleton scope: the first getBean call creates the
    object, every later call returns the same one. Right now it creates a new object on every call. Fix getBean
    so the program prints `same instance: true` and `objects created: 1`.
  language: java
  starter: |
    import java.util.HashMap;
    import java.util.Map;
    import java.util.function.Supplier;

    class Container {
        private final Map<Class<?>, Supplier<?>> definitions = new HashMap<>();
        private final Map<Class<?>, Object> singletons = new HashMap<>();

        <T> void register(Class<T> type, Supplier<T> factory) {
            definitions.put(type, factory);
        }

        <T> T getBean(Class<T> type) {
            // TODO: return the cached instance if there is one; otherwise create it, cache it and return it
            return type.cast(definitions.get(type).get());
        }
    }

    class GreetingService {
        private static int created = 0;
        GreetingService() { created++; }
        static int created() { return created; }
        String greet(String name) { return "Welcome to the library, " + name + "!"; }
    }

    public class Main {
        public static void main(String[] args) {
            Container context = new Container();
            context.register(GreetingService.class, GreetingService::new);
            GreetingService a = context.getBean(GreetingService.class);
            GreetingService b = context.getBean(GreetingService.class);
            System.out.println(a.greet("Rina"));
            System.out.println("same instance: " + (a == b));
            System.out.println("objects created: " + GreetingService.created());
        }
    }
  expectedOutput: |
    Welcome to the library, Rina!
    same instance: true
    objects created: 1
  hint: "Look in the singletons map first. Map.computeIfAbsent(type, t -> definitions.get(t).get()) creates and caches in one step."
  solution: |
    import java.util.HashMap;
    import java.util.Map;
    import java.util.function.Supplier;

    class Container {
        private final Map<Class<?>, Supplier<?>> definitions = new HashMap<>();
        private final Map<Class<?>, Object> singletons = new HashMap<>();

        <T> void register(Class<T> type, Supplier<T> factory) {
            definitions.put(type, factory);
        }

        <T> T getBean(Class<T> type) {
            Object bean = singletons.computeIfAbsent(type, t -> definitions.get(t).get());
            return type.cast(bean);
        }
    }

    class GreetingService {
        private static int created = 0;
        GreetingService() { created++; }
        static int created() { return created; }
        String greet(String name) { return "Welcome to the library, " + name + "!"; }
    }

    public class Main {
        public static void main(String[] args) {
            Container context = new Container();
            context.register(GreetingService.class, GreetingService::new);
            GreetingService a = context.getBean(GreetingService.class);
            GreetingService b = context.getBean(GreetingService.class);
            System.out.println(a.greet("Rina"));
            System.out.println("same instance: " + (a == b));
            System.out.println("objects created: " + GreetingService.created());
        }
    }
---

## Why it matters

Look at any real Java backend and you will find dozens of classes that need each other: a controller needs a
service, the service needs a repository and a clock, the repository needs a database connection pool. Somebody
has to create all those objects, in the right order, with the right settings, exactly once - and then close them
cleanly when the application stops.

You could write that wiring code by hand in `main`. For five classes that is fine. For two hundred classes it
becomes a fragile, untestable tangle. The **Spring Framework** exists to take that job away from you. Almost
everything else in the Spring world - Spring Boot, Spring MVC, Spring Data, Spring Security - is built on top of
the one idea in this lesson: a **container** that creates and connects your objects. In this stage you will build
a small **Library API** (books, authors and loans) and every later lesson grows it a little further.

## The simple explanation

Normally your code is in charge: `new BookService(new BookRepository())`. With Spring you flip that around. You
describe **what** objects exist and **what they need**, and Spring creates them and hands each one its
dependencies. This flip is called **Inversion of Control (IoC)**.

* The **container** is the part of Spring that does the creating. Its main interface is `ApplicationContext`.
* A **bean** is simply an object that the container creates and manages. There is nothing magic about the class
  itself - it is ordinary Java.
* A **bean definition** is the recipe: which class, which constructor, which scope.

You give Spring recipes in two main ways:

1. **Component scanning** - put `@Component` (or its specialised forms `@Service`, `@Repository`,
   `@Controller`) on your own classes. Spring finds them in the packages it scans.
2. **Java configuration** - write a class marked `@Configuration` with methods marked `@Bean`. Each method returns
   an object that becomes a bean. Use this for classes you cannot annotate, such as library classes.

Every bean has a **scope**. The default, **singleton**, means one shared instance per container. **Prototype**
means a new instance every time the bean is requested. Web applications add `request` and `session` scopes.

## Real-world analogy

Think of a hotel. Guests (your classes) do not go to the laundry to wash their own towels or to the kitchen to cook.
They state what they need - "a room with two towels and breakfast" - and the hotel's staff (the container)
prepares it and delivers it. The **receptionist's booking system** is the bean definition: it records what each
guest needs. The **swimming pool** is a singleton: one pool, shared by all guests. A **fresh towel** is a
prototype: everyone who asks gets a new one. Because the hotel controls the supply, it can also open the pool in
the morning and close it at night - that is the bean lifecycle.

## Visual explanation

```text
  Your code describes beans          Spring container (ApplicationContext)
  -----------------------------      ------------------------------------------------
  @Configuration LibraryConfig  -->  1. read definitions (scan + @Bean methods)
     @Bean BookCatalog                2. create singletons, resolving dependencies
     @Bean LoanSlip (prototype)       3. call @PostConstruct methods
  @Component LibraryGreeter     -->  4. hand out beans:  getBean(...) / injection
                                      5. on close(): call @PreDestroy, release resources

   singleton:  getBean(BookCatalog) ---> [ catalog#1 ] <--- getBean(BookCatalog)
   prototype:  getBean(LoanSlip)    ---> [ slip#1 ]     getBean(LoanSlip) ---> [ slip#2 ]
```

## Code example

This uses plain Spring Framework (the `spring-context` dependency plus `jakarta.annotation-api` for
`@PostConstruct`), without Spring Boot, so you can see the container directly. In the next lessons Spring Boot
will create the context for you.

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

## Step-by-step walkthrough

1. `new AnnotationConfigApplicationContext(LibraryConfig.class)` starts the container and reads the
   configuration class.
2. `@ComponentScan("com.example.library")` tells Spring to look through that package for classes annotated with
   `@Component` and friends. It finds `LibraryGreeter`.
3. The two `@Bean` methods are also recipes. `bookCatalog()` produces a singleton; `loanSlip()` is marked
   `@Scope("prototype")`.
4. Spring sees that `LibraryGreeter`'s only constructor needs a `BookCatalog`. It creates the catalog first, then
   calls the constructor with it. You never wrote `new LibraryGreeter(...)`.
5. After the greeter is constructed and wired, Spring calls its `@PostConstruct` method - the right place for
   "now that my dependencies are here, prepare yourself" logic.
6. Singletons are created eagerly at startup. That is why a misconfigured bean fails the whole application
   immediately instead of an hour later.
7. `getBean(BookCatalog.class)` twice returns the same object, so `c1 == c2` is `true`. `getBean(LoanSlip.class)`
   twice runs the factory twice, so the numbers are 1 and 2.
8. The try-with-resources block closes the context at the end, which destroys the singletons (and would call any
   `@PreDestroy` methods). Prototype beans are **not** tracked after creation - you own them.

## Common mistakes

* **Calling `new` on a bean class.** `new LibraryGreeter(catalog)` creates an ordinary object the container knows
  nothing about: no injection, no `@PostConstruct`, no transactions or security proxies later.
* **Storing per-user data in a singleton.** Every request shares the same instance. A field like
  `private String currentMember;` in a service is a data leak between users and a race condition.
* **Expecting prototype beans inside singletons to renew themselves.** A prototype injected into a singleton is
  created **once**, when the singleton is built. Use `ObjectProvider<LoanSlip>` and call `getObject()` when you
  really need a fresh instance each time.
* **Putting classes outside the scanned package.** A `@Component` in a package that is not scanned is silently
  ignored until something needs it - then startup fails with `NoSuchBeanDefinitionException`.
* **Using `javax.annotation.PostConstruct`.** Since Spring 6 / Boot 3 the annotations live in the `jakarta.*`
  namespace.

## Mini assignment

Extend the example on paper or in your IDE: add a `Clock` bean in `LibraryConfig` (`@Bean Clock clock() { return
Clock.systemDefaultZone(); }`) and a `@Component class LoanCalculator` whose constructor takes the `Clock` and
computes a due date 14 days from today. Then answer in two sentences each: why is `Clock` a `@Bean` and not a
`@Component`? What would go wrong if `LoanCalculator` cached "today" in a field at construction time? Finally,
remove `@ComponentScan` and read the error you get when you ask for `LibraryGreeter`.

## Summary

* Spring's container creates your objects (beans) and passes them their dependencies - Inversion of Control.
* Declare beans with `@Component`/`@Service`/`@Repository` on your classes, or with `@Bean` methods in a
  `@Configuration` class for code you do not own.
* The default scope is singleton: one shared instance, so keep beans stateless. Prototype gives a new instance per
  request to the container.
* The lifecycle is: definition -> construction -> injection -> `@PostConstruct` -> use -> `@PreDestroy` on close.
* Next you will look closely at how the container decides **which** bean to inject: dependency injection.
