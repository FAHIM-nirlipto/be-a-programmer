---
id: spring-di
title: Dependency Injection in Spring
module: spring-di
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [spring-framework]
objectives:
  - Explain dependency injection and why it makes code testable.
  - Prefer constructor injection over field and setter injection, and know when @Autowired is optional.
  - Resolve several candidates for one interface with @Primary and @Qualifier.
  - Read NoSuchBeanDefinitionException, NoUniqueBeanDefinitionException and circular-dependency errors.
challenges: [spring-di-ch-missing-bean-mission, spring-di-ch-read-unsatisfied-dependency]
quiz:
  - type: choice
    question: Why is constructor injection preferred over @Autowired on a field?
    options:
      - "It is faster at runtime"
      - "Dependencies can be final, the object is never half-built, and tests can call the constructor without Spring"
      - "Field injection does not work for interfaces"
      - "Spring Boot 3 removed field injection"
    answer: 1
    explanation: Constructor injection makes dependencies explicit and immutable, and a plain unit test can pass fakes to the constructor.
  - type: choice
    question: Two beans implement NotificationSender and neither is marked @Primary. A service asks for one NotificationSender without a qualifier. What happens at startup?
    options:
      - "Spring picks the first one alphabetically"
      - "Spring injects a list with both"
      - "Startup fails with NoUniqueBeanDefinitionException (wrapped in UnsatisfiedDependencyException)"
      - "Spring injects null"
    answer: 2
    explanation: Spring refuses to guess. Mark one @Primary, use @Qualifier, or inject List<NotificationSender> if you want all.
  - type: choice
    question: When can you leave out @Autowired?
    options:
      - "Never"
      - "When the class has exactly one constructor"
      - "Only on private fields"
      - "Only in @Configuration classes"
    answer: 1
    explanation: Since Spring 4.3, a single constructor is used for injection automatically.
  - type: output
    question: "Plain Java, no Spring. What does this print?"
    code: |
      interface Sender { String send(String m); }
      Sender email = m -> "EMAIL " + m;
      Sender sms = m -> "SMS " + m;
      Map<String, Sender> beans = new TreeMap<>(Map.of("smsSender", sms, "emailSender", email));
      System.out.println(beans.keySet() + " " + beans.get("smsSender").send("hi"));
    answer: "[emailSender, smsSender] SMS hi"
    explanation: A TreeMap sorts its keys, and looking a bean up by name is exactly what @Qualifier("smsSender") does.
  - type: output
    question: "Plain Java, no Spring: a 'unit test' passes a fake to the constructor. What does this print?"
    code: |
      interface Sender { String send(String m); }
      class Service {
          private final Sender sender;
          Service(Sender sender) { this.sender = sender; }
          String remind(String who) { return sender.send("remind " + who); }
      }
      List<String> sent = new ArrayList<>();
      Service service = new Service(m -> { sent.add(m); return "FAKE"; });
      System.out.println(service.remind("rahim") + " " + sent);
    answer: "FAKE [remind rahim]"
    explanation: The lambda is a fake Sender. Service cannot tell the difference - it calls whatever it was given, the fake records the message in the list and returns FAKE. That is why constructor injection makes testing easy.
  - type: choice
    question: OrderService needs PaymentService in its constructor and PaymentService needs OrderService in its constructor. Startup fails with a "form a cycle" message. What is the best fix?
    options:
      - "Set spring.main.allow-circular-references=true and move on"
      - "Switch both classes to @Autowired fields so the error disappears"
      - "Move the logic both of them need into a third bean that both depend on, so the arrows no longer form a circle"
      - "Mark both classes @Primary"
    answer: 2
    explanation: A cycle means two classes have mixed-up responsibilities. Extracting the shared part into a third class removes the cycle; the property and field injection only hide the design problem, and @Primary has nothing to do with cycles.
exercise:
  prompt: >
    LoanReminderService creates its own EmailSender, so it can never send SMS and cannot be tested without sending
    real email. Refactor it to constructor injection (a final NotificationSender field set by the constructor), then
    in main inject an SmsSender for the real call and a FakeSender for the "test" call so the program prints the
    expected output.
  language: java
  starter: |
    import java.time.LocalDate;
    import java.util.ArrayList;
    import java.util.List;

    interface NotificationSender {
        void send(String to, String message);
    }

    class EmailSender implements NotificationSender {
        public void send(String to, String message) { System.out.println("EMAIL to " + to + ": " + message); }
    }

    class SmsSender implements NotificationSender {
        public void send(String to, String message) { System.out.println("SMS to " + to + ": " + message); }
    }

    class FakeSender implements NotificationSender {
        final List<String> messages = new ArrayList<>();
        public void send(String to, String message) { messages.add(to + "|" + message); }
    }

    class LoanReminderService {
        private final NotificationSender sender = new EmailSender();   // hard-wired dependency

        void remind(String to, String title, LocalDate due) {
            sender.send(to, "Your loan of '" + title + "' is due on " + due);
        }
    }

    public class Main {
        public static void main(String[] args) {
            LoanReminderService service = new LoanReminderService();   // TODO: inject an SmsSender
            service.remind("01711000000", "Clean Code", LocalDate.of(2026, 12, 3));

            FakeSender fake = new FakeSender();
            // TODO: build a second LoanReminderService with the fake and call remind once
            System.out.println("fake recorded " + fake.messages.size() + " message(s)");
        }
    }
  expectedOutput: |
    SMS to 01711000000: Your loan of 'Clean Code' is due on 2026-12-03
    fake recorded 1 message(s)
  hint: "Give LoanReminderService a constructor LoanReminderService(NotificationSender sender). Then new LoanReminderService(new SmsSender()) and new LoanReminderService(fake)."
  solution: |
    import java.time.LocalDate;
    import java.util.ArrayList;
    import java.util.List;

    interface NotificationSender {
        void send(String to, String message);
    }

    class EmailSender implements NotificationSender {
        public void send(String to, String message) { System.out.println("EMAIL to " + to + ": " + message); }
    }

    class SmsSender implements NotificationSender {
        public void send(String to, String message) { System.out.println("SMS to " + to + ": " + message); }
    }

    class FakeSender implements NotificationSender {
        final List<String> messages = new ArrayList<>();
        public void send(String to, String message) { messages.add(to + "|" + message); }
    }

    class LoanReminderService {
        private final NotificationSender sender;

        LoanReminderService(NotificationSender sender) {
            this.sender = sender;
        }

        void remind(String to, String title, LocalDate due) {
            sender.send(to, "Your loan of '" + title + "' is due on " + due);
        }
    }

    public class Main {
        public static void main(String[] args) {
            LoanReminderService service = new LoanReminderService(new SmsSender());
            service.remind("01711000000", "Clean Code", LocalDate.of(2026, 12, 3));

            FakeSender fake = new FakeSender();
            new LoanReminderService(fake).remind("test@lib.org", "Effective Java", LocalDate.of(2026, 12, 10));
            System.out.println("fake recorded " + fake.messages.size() + " message(s)");
        }
    }
---

## Why it matters

In the last lesson the container created your objects. This lesson is about the other half of the deal: how
each object **gets** the objects it needs. That mechanism - dependency injection, or DI - is the single most
important idea for writing Spring code that you can test, change and understand. It is also behind the most common
startup error you will meet in your first Spring job: `UnsatisfiedDependencyException`. When you understand DI,
that wall of red text turns into a short, readable sentence: "bean X needed a Y, and there was no Y".

## The simple explanation

A **dependency** is any object your class needs to do its job. `LoanService` needs a `LoanRepository` and
something that sends notifications.

There are two ways for `LoanService` to get them:

* **Create them itself** - `private final LoanRepository repo = new JdbcLoanRepository();`. Now `LoanService` is
  welded to one implementation. You cannot swap in a fake for a test, and it must know how to build the
  repository (URL, password...), which is not its job.
* **Receive them** - the class declares "give me a `LoanRepository`" in its constructor, and someone else decides
  which one. That is **dependency injection**.

In Spring, the "someone else" is the container. It supports three styles:

| Style | How | Verdict |
|---|---|---|
| Constructor | dependencies are constructor parameters | preferred: `final` fields, easy tests |
| Setter | `@Autowired` on a setter method | only for truly optional dependencies |
| Field | `@Autowired` directly on a field | avoid: hidden, needs reflection to test |

If a class has exactly **one** constructor, Spring uses it automatically - no `@Autowired` needed.

When the requested type is an **interface**, Spring looks for beans that implement it:

* exactly one candidate -> injected;
* none -> `NoSuchBeanDefinitionException`;
* several -> `NoUniqueBeanDefinitionException`, unless one is marked `@Primary` or the injection point names the
  bean with `@Qualifier("beanName")`. If you want all of them, ask for `List<NotificationSender>` or
  `Map<String, NotificationSender>` (keyed by bean name).

## Real-world analogy

A restaurant chef does not grow vegetables, raise chickens or forge knives. The chef says "I need fresh
tomatoes and a sharp knife" and the restaurant's suppliers deliver them. If one supplier closes, the restaurant
switches to another and the chef's recipes do not change. If a food inspector wants to test the recipe, they can
deliver measured, known ingredients. The chef's **shopping list** is the constructor; the **purchasing
department** is the Spring container; switching suppliers is swapping a bean.

## Visual explanation

```text
  BookController(BookService)          Spring resolves constructor parameters
          |                            -------------------------------------
          v                            BookController needs BookService      -> 1 candidate  -> OK
  BookService(BookRepository,          BookService needs BookRepository      -> 1 candidate  -> OK
              NotificationSender)      BookService needs NotificationSender  -> 2 candidates:
          |              |                    EmailSender (@Primary)  <-- chosen
          v              v                    SmsSender
  BookRepository   NotificationSender  If no candidate at all:
                    /           \        UnsatisfiedDependencyException
             EmailSender     SmsSender     ... nested: NoSuchBeanDefinitionException
```

## Code example

The Library API's service layer with constructor injection and two notification strategies:

```java norun
package com.example.library.loan;

import java.time.LocalDate;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// --- NotificationSender.java (each public type lives in its own file; shown together here) ---
public interface NotificationSender {
    void send(String to, String message);
}

@Component
@Primary
class EmailSender implements NotificationSender {
    @Override
    public void send(String to, String message) {
        // talk to an SMTP server here
    }
}

@Component("smsSender")
class SmsSender implements NotificationSender {
    @Override
    public void send(String to, String message) {
        // call an SMS gateway here
    }
}

// --- LoanReminderService.java ---
@Service
public class LoanReminderService {

    private final LoanRepository loanRepository;
    private final NotificationSender emailSender;
    private final NotificationSender smsSender;

    public LoanReminderService(LoanRepository loanRepository,
                               NotificationSender emailSender,                      // @Primary wins
                               @Qualifier("smsSender") NotificationSender smsSender) {
        this.loanRepository = loanRepository;
        this.emailSender = emailSender;
        this.smsSender = smsSender;
    }

    @Transactional(readOnly = true)
    public int remindDueTomorrow() {
        var due = loanRepository.findByDueDateAndReturnedAtIsNull(LocalDate.now().plusDays(1));
        due.forEach(loan -> emailSender.send(loan.getBorrowerEmail(),
                "Please return '" + loan.getBook().getTitle() + "' tomorrow."));
        return due.size();
    }

    public void urgentReminder(String phoneNumber, String title) {
        smsSender.send(phoneNumber, "'" + title + "' is overdue. Please return it today.");
    }
}
```

## Step-by-step walkthrough

1. `NotificationSender` is an interface. `LoanReminderService` depends on the interface, not on a concrete class,
   so it does not care how a message travels.
2. `EmailSender` and `SmsSender` are both `@Component`s, so the container has **two** candidates for the type.
3. `@Primary` on `EmailSender` says "if someone asks for a `NotificationSender` without being specific, use me".
4. `@Component("smsSender")` gives the second bean an explicit name, and `@Qualifier("smsSender")` on the third
   constructor parameter asks for exactly that bean. (Without an explicit name, the bean name would be the class
   name with a lower-case first letter - also `smsSender`.)
5. The class has one constructor, so Spring calls it with all three dependencies resolved. No `@Autowired`.
6. Fields are `final`: once the object exists it is complete and cannot be rewired by accident.
7. In a unit test you write `new LoanReminderService(fakeRepo, fakeEmail, fakeSms)` - no Spring, no network, the
   test runs in milliseconds. You will practise this in the exercise.

## Another worked example

The first example picked **one** sender with `@Primary` and `@Qualifier`. Sometimes you want **all** of them: the
borrower chooses a channel at runtime, or an announcement must go out through every channel. Then the class asks
for a `Map<String, NotificationSender>` and Spring fills it with every bean of that type, keyed by bean name. The
program below is plain Java so you can run it: `main` does by hand what the container would do for you.

```java
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

interface NotificationSender {
    void send(String to, String message);
}

class NotificationRouter {                                      // in Spring: @Service
    private final Map<String, NotificationSender> senders;      // Spring fills it: bean name -> bean

    NotificationRouter(Map<String, NotificationSender> senders) {
        this.senders = senders;
    }

    void notify(String channel, String to, String message) {
        NotificationSender sender = senders.get(channel + "Sender");
        if (sender == null) {
            throw new IllegalArgumentException("No sender for '" + channel + "', known beans: " + senders.keySet());
        }
        sender.send(to, message);
    }

    void broadcast(String to, String message) {
        senders.values().forEach(sender -> sender.send(to, message));
    }
}

public class Main {
    public static void main(String[] args) {
        List<String> log = new ArrayList<>();
        Map<String, NotificationSender> beans = new LinkedHashMap<>();
        beans.put("emailSender", (to, message) -> log.add("EMAIL to " + to + ": " + message));
        beans.put("smsSender", (to, message) -> log.add("SMS to " + to + ": " + message));

        NotificationRouter router = new NotificationRouter(beans);   // the container's job, done by hand
        router.notify("sms", "01711000000", "Clean Code is overdue");
        router.broadcast("rahim", "Library closed on Friday");
        log.forEach(System.out::println);
        try {
            router.notify("push", "rahim", "hello");
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
```

What is new here:

* `NotificationRouter` receives a **map of all senders** instead of one sender. With several candidates this is
  never ambiguous, so no `@Primary` or `@Qualifier` is needed - "give me all of them" always has one answer.
* The key is the bean name (`emailSender`, `smsSender`), so `notify("sms", ...)` finds its sender with one lookup
  and no `if`/`else` chain. Adding a `PushSender` bean later needs **no change** in this class.
* The two lambdas are fakes that write to a list - the same trick as a unit test: the router is exercised without
  SMTP, without an SMS gateway and without Spring.
* A channel with no bean is reported with a clear message instead of a `NullPointerException`.
* The output is exactly:
  `SMS to 01711000000: Clean Code is overdue`, then `EMAIL to rahim: Library closed on Friday`, then
  `SMS to rahim: Library closed on Friday`, then `No sender for 'push', known beans: [emailSender, smsSender]`.

## Common mistakes

* **`@Autowired` on fields everywhere.** It works, but the class can be created in an invalid state, the
  dependencies are invisible from the outside, and tests need reflection or a full Spring context.
* **Forgetting that the bean must exist.** A missing `@Service`, a class outside the scanned package, or a
  `@Profile("dev")` on the only implementation all end in `UnsatisfiedDependencyException ... No qualifying bean
  of type`. Read the **last** `Caused by` - it names the missing type.
* **Two implementations, no tie-breaker.** Adding a second implementation of an interface can break a completely
  unrelated class that injected the first one. Decide on `@Primary` or `@Qualifier` deliberately.
* **Circular dependencies.** If `A` needs `B` and `B` needs `A` through constructors, Spring cannot create either
  and reports "The dependencies of some of the beans in the application context form a cycle". Spring Boot
  forbids cycles by default since 2.6. The fix is a better design - usually a third class that both depend on -
  not `spring.main.allow-circular-references=true`.
* **Injecting the concrete class.** Asking for `EmailSender` instead of `NotificationSender` throws away the
  flexibility DI gave you.

## Try it yourself

Three short drills. The first two are done on paper with the lesson's code example; the third is plain Java you
can run in the Playground.

1. **Remove the tie-breaker.** In the code example, delete `@Primary` from `EmailSender` and change nothing else.
   Which constructor parameter can Spring no longer resolve, and which exception is nested inside the
   `UnsatisfiedDependencyException`? *Expected:* the second parameter (`NotificationSender emailSender`);
   `NoUniqueBeanDefinitionException`, because two beans match and nothing chooses between them. The third
   parameter still works thanks to `@Qualifier("smsSender")`.
2. **Field to constructor.** A class has `@Autowired private BookRepository books;` and
   `@Autowired private NotificationSender sender;`. Rewrite it with constructor injection. *Expected:* two
   `private final` fields, one constructor with two parameters, and no `@Autowired` anywhere.
3. **Swap the policy.** Write an interface `DiscountPolicy` with `int apply(int price)`, a class `PriceService`
   that receives a `DiscountPolicy` in its constructor and has `int finalPrice(int price)`, and in `main` create
   it twice: once with a policy that takes 10% off and once with a policy that changes nothing. Print
   `finalPrice(1000)` for both. *Expected:* `900` and `1000` - with no change inside `PriceService`.

If a drill feels unclear, draw the arrows: who needs whom, and how many candidates exist for each arrow. Every DI
error is one arrow with zero or too many candidates.

## Mini assignment

Add a third implementation, `PushNotificationSender`, to the example. Without changing `LoanReminderService`,
predict what happens at startup in three versions: (1) no annotation changes, (2) `@Primary` moved to the new
class, (3) `@Primary` on two classes at once. Write your predictions down, then reason through the rules above to
check them. Finally, change `LoanReminderService` to receive `List<NotificationSender>` and send through every
channel - notice how the class stays the same when channels are added.

## Summary

* Dependency injection means a class **receives** its dependencies instead of creating them.
* Prefer constructor injection with `final` fields; with one constructor `@Autowired` is optional.
* Depend on interfaces. One candidate is injected; several need `@Primary`, `@Qualifier`, or a `List`/`Map`.
* `UnsatisfiedDependencyException` wraps the real cause: no bean, too many beans, or a cycle.
* Next, Spring Boot will create the container, scan your packages and configure common beans for you.
