---
id: fs-backend-framework-di
title: "Dependency Injection and IoC: Spring Boot and the Django Way"
module: fs-backend-framework
order: 2
difficulty: intermediate
minutes: 45
language: java
prerequisites: [fs-backend-framework-routing]
objectives:
  - Explain dependency injection and inversion of control with a plain-Java example.
  - Describe how the Spring container creates beans, resolves constructor dependencies and why beans are singletons by default.
  - Explain how Django gets the same benefits without a DI container.
  - Use constructor injection to swap a real dependency for a fake one in a test.
challenges: [fs-backend-framework-ch-bean-wiring, fs-backend-framework-ch-path-matcher]
quiz:
  - type: choice
    question: What does "inversion of control" mean in Spring?
    options:
      - "Your classes create their own dependencies with new"
      - "The framework creates your objects and hands each one its dependencies, instead of the objects building them"
      - "Controllers call the database directly"
      - "The frontend controls the backend"
    answer: 1
    explanation: Control over object creation moves from your code to the container. Your class only declares what it needs, usually as constructor parameters.
  - type: choice
    question: A Spring @Service has exactly one constructor, taking an OrderRepository. Do you need @Autowired on it?
    options:
      - "Yes, otherwise the field stays null"
      - "No - since Spring 4.3 a single constructor is used for injection automatically"
      - "Only in Spring Boot 2"
      - "Only if the repository is an interface"
    answer: 1
    explanation: With one constructor Spring knows what to call. @Autowired is only needed to choose between several constructors.
  - type: choice
    question: Spring beans are singletons by default. Which field in a @Service is therefore a bug?
    options:
      - "private final OrderRepository repository;"
      - "private final Clock clock;"
      - "private String currentCustomerEmail; // set at the start of each request"
      - "private static final int MAX_ITEMS = 10;"
    answer: 2
    explanation: One service instance handles every request at the same time. Per-request data in a field leaks between users - the same statelessness rule as in Backend Fundamentals.
  - type: output
    question: What does this Java program print?
    code: |
      interface Greeter { String greet(String n); }

      public class Main {
          static String welcome(Greeter g) { return g.greet("Rina"); }

          public static void main(String[] args) {
              Greeter formal = n -> "Good morning, " + n;
              Greeter casual = n -> "hey " + n;
              System.out.println(welcome(casual));
              System.out.println(welcome(formal).length());
          }
      }
    answer: |
      hey Rina
      18
    explanation: welcome() depends on the Greeter interface, not on a specific class, so the caller decides which implementation to inject. "Good morning, Rina" has 18 characters.
  - type: output
    question: What does this Java program print?
    code: |
      import java.util.List;

      interface Rule { int apply(int price); }

      public class Main {
          static int checkout(List<Rule> rules, int price) {
              for (Rule r : rules) price = r.apply(price);
              return price;
          }

          public static void main(String[] args) {
              Rule discount = p -> p - 100;
              Rule vat = p -> p + p / 10;
              System.out.println(checkout(List.of(discount, vat), 1000));
              System.out.println(checkout(List.of(vat, discount), 1000));
          }
      }
    answer: |
      990
      1000
    explanation: Discount first gives 900, then 10 percent VAT makes 990. VAT first gives 1100, then the discount makes 1000. The order of injected list elements can matter.
  - type: choice
    question: A service calls LocalDate.now() inside a discount rule. How do you make it testable?
    options:
      - "Run the test only on the right day"
      - "Inject a java.time.Clock and pass a fixed clock in the test"
      - "Change the computer's date before the test"
      - "Make the date a static field"
    answer: 1
    explanation: The current time is a hidden dependency. Injecting a Clock lets production use the system clock and tests choose any moment.
exercise:
  prompt: >
    OrderService creates its own SystemTimeSource, so its output changes every second and cannot be tested.
    Use constructor injection: give OrderService a constructor that takes a TimeSource, store it in a final field,
    and in main pass `new FixedTimeSource("2025-01-05T10:15")`. The program must print
    `Order #1 placed at 2025-01-05T10:15`.
  language: java
  starter: |
    import java.time.LocalDateTime;
    import java.time.format.DateTimeFormatter;

    interface TimeSource {
        String now();
    }

    class SystemTimeSource implements TimeSource {
        public String now() {
            return LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss"));
        }
    }

    class FixedTimeSource implements TimeSource {
        private final String value;
        FixedTimeSource(String value) { this.value = value; }
        public String now() { return value; }
    }

    class OrderService {
        private final TimeSource time = new SystemTimeSource();   // hard-wired dependency
        private int nextId = 1;

        String place() {
            return "Order #" + (nextId++) + " placed at " + time.now();
        }
    }

    public class Main {
        public static void main(String[] args) {
            OrderService service = new OrderService();
            System.out.println(service.place());
        }
    }
  expectedOutput: "Order #1 placed at 2025-01-05T10:15"
  hint: "Replace the field initialiser with a constructor parameter: private final TimeSource time; OrderService(TimeSource time) { this.time = time; }"
  solution: |
    import java.time.LocalDateTime;
    import java.time.format.DateTimeFormatter;

    interface TimeSource {
        String now();
    }

    class SystemTimeSource implements TimeSource {
        public String now() {
            return LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss"));
        }
    }

    class FixedTimeSource implements TimeSource {
        private final String value;
        FixedTimeSource(String value) { this.value = value; }
        public String now() { return value; }
    }

    class OrderService {
        private final TimeSource time;
        private int nextId = 1;

        OrderService(TimeSource time) {
            this.time = time;
        }

        String place() {
            return "Order #" + (nextId++) + " placed at " + time.now();
        }
    }

    public class Main {
        public static void main(String[] args) {
            OrderService service = new OrderService(new FixedTimeSource("2025-01-05T10:15"));
            System.out.println(service.place());
        }
    }
---

## Why it matters

Your controller needs a service, the service needs a repository, the repository needs a database connection pool,
and the pool needs configuration. Somebody has to create all of those objects, in the right order, exactly once,
and connect them. How that happens decides whether your code is **testable** (can you replace the real database
with a fake in a unit test?) and **changeable** (can you swap the email provider without editing ten classes?).
Spring Boot answers with a **dependency injection container**. Django answers differently. Interviewers love asking
"what is DI and why use it?" - and "how does Django handle this?" catches out many candidates.

## The simple explanation

A **dependency** is an object your class needs to do its job. There are two ways to get one:

* **Create it yourself:** `private final Repo repo = new PostgresRepo();` The class is now welded to Postgres.
* **Receive it:** `OrderService(Repo repo) { this.repo = repo; }` Whoever creates the service decides which `Repo`
  to pass in. This is **dependency injection** (DI), and constructor parameters are the cleanest way to do it.

**Inversion of control** (IoC) is the next step: instead of your `main` method building and connecting every object,
a **container** does it. In Spring you mark classes with `@Component`, `@Service`, `@Repository` or
`@RestController`, or declare `@Bean` methods in a `@Configuration` class. At startup Spring:

1. finds all those **bean definitions**,
2. works out which bean needs which (from constructor parameter types),
3. creates them dependencies-first, **one instance each** (singleton scope is the default),
4. fails fast at startup if something is missing (`NoSuchBeanDefinitionException`) or two beans need each other
   through constructors (a circular reference).

**Django has no DI container.** Python modules are already singletons, so code simply imports what it needs:
`from .models import Student`, `from django.conf import settings`. Swappable parts are chosen by **settings**
(`DATABASES`, `EMAIL_BACKEND`, `CACHES`, `AUTHENTICATION_BACKENDS`) and loaded by dotted path, and tests replace
collaborators with `override_settings` or `unittest.mock.patch`. You can still write Python classes that take
their collaborators as `__init__` parameters - that is plain DI, no framework needed.

## Real-world analogy

Imagine a new employee who, on day one, has to buy their own laptop, phone and desk before they can work (creating
dependencies with `new`). Compare that with a company where the IT department has everything set up when they
arrive: they just say "I need a laptop and a phone" and receive them (constructor injection). IT is the container.
When the company switches phone providers, only IT changes anything - and for a training day, IT can hand out
demo phones (fakes in tests) without the employee noticing.

## Code example

What Spring does for you, written by hand in plain Java. Press **Run**.

```java
import java.util.ArrayList;
import java.util.List;

interface StudentRepository {
    void save(String name);
    List<String> findAll();
}

class InMemoryStudentRepository implements StudentRepository {   // a fake, ideal for tests
    private final List<String> rows = new ArrayList<>();
    public void save(String name) { rows.add(name); }
    public List<String> findAll() { return List.copyOf(rows); }
}

interface Notifier {
    void send(String message);
}

class ConsoleNotifier implements Notifier {
    public void send(String message) { System.out.println("[notify] " + message); }
}

class StudentService {                                  // @Service in Spring
    private final StudentRepository repository;
    private final Notifier notifier;

    StudentService(StudentRepository repository, Notifier notifier) {   // constructor injection
        this.repository = repository;
        this.notifier = notifier;
    }

    void register(String name) {
        if (name == null || name.isBlank()) throw new IllegalArgumentException("name is required");
        repository.save(name.strip());
        notifier.send("welcome " + name.strip());
    }

    int count() { return repository.findAll().size(); }
}

public class Main {
    public static void main(String[] args) {
        // The "container": create dependencies first, then the objects that need them - once each.
        StudentRepository repository = new InMemoryStudentRepository();
        Notifier notifier = new ConsoleNotifier();
        StudentService service = new StudentService(repository, notifier);

        service.register("Ayesha");
        service.register("  Karim ");
        System.out.println("students: " + service.count());

        // In a test, inject a notifier that records instead of sending.
        List<String> sent = new ArrayList<>();
        StudentService tested = new StudentService(new InMemoryStudentRepository(), sent::add);
        tested.register("Mitu");
        System.out.println("captured: " + sent);
    }
}
```

The same service in Spring Boot - no `main` wiring at all:

```java norun
@Repository
interface StudentRepository extends JpaRepository<Student, Long> {}   // Spring Data generates the class

@Service
class StudentService {
    private final StudentRepository repository;
    private final Notifier notifier;

    StudentService(StudentRepository repository, Notifier notifier) {   // one constructor: no @Autowired needed
        this.repository = repository;
        this.notifier = notifier;
    }
}

@Configuration
class NotifierConfig {
    @Bean
    @Profile("!prod")
    Notifier consoleNotifier() { return message -> System.out.println(message); }

    @Bean
    @Profile("prod")
    Notifier smsNotifier(SmsProperties props) { return new SmsNotifier(props.apiKey()); }
}
```

And the Django way - settings select the implementation, imports do the wiring:

```python norun
# settings.py
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"   # smtp backend in production

# students/services.py
from django.core.mail import send_mail
from .models import Student

def register_student(name, email):
    student = Student.objects.create(name=name.strip(), email=email)
    send_mail("Welcome", f"Hi {student.name}", "noreply@example.org", [email])
    return student
```

## Step-by-step walkthrough

1. `StudentService` never says `new`. It declares, through its constructor, the two **interfaces** it needs.
2. `main` acts as the container: it creates the repository and notifier first, then the service, and reuses the same
   instances - exactly the order and scope Spring would choose.
3. The second service gets `sent::add` as its `Notifier`. Because `Notifier` has one method, a method reference fits.
   The test can now assert on `sent` without sending anything real.
4. In the Spring version, `@Repository`/`@Service`/`@Bean` turn classes and methods into bean definitions. Spring sees
   that `StudentService` needs a `StudentRepository` and a `Notifier`, creates those first, and calls the constructor.
   `@Profile` decides which `Notifier` bean exists in each environment.
5. In the Django version there is no container. `send_mail` looks at `EMAIL_BACKEND` at runtime to decide how to send,
   so changing one setting swaps the implementation, and Django's test runner automatically switches to an in-memory
   email backend.

## Another worked example

The first example injected one repository and one notifier. This one injects a **list** of implementations plus a
**clock**: a fee calculator that applies every rule it is given. Adding a rule needs no change in the calculator,
and time-dependent behaviour can be tested on any day.

```java
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;

interface FeeRule {
    int apply(int fee);
}

class FeeCalculator {
    private final List<FeeRule> rules;

    FeeCalculator(List<FeeRule> rules) { this.rules = rules; }

    int total(int base) {
        int fee = base;
        for (FeeRule rule : rules) fee = rule.apply(fee);
        return fee;
    }
}

public class Main {
    static FeeRule fridayOffer(Clock clock) {
        return fee -> LocalDate.now(clock).getDayOfWeek() == DayOfWeek.FRIDAY ? fee - 50 : fee;
    }

    static Clock at(String instant) {
        return Clock.fixed(Instant.parse(instant), ZoneOffset.UTC);
    }

    public static void main(String[] args) {
        FeeRule serviceCharge = fee -> fee + 30;

        var friday = new FeeCalculator(List.of(serviceCharge, fridayOffer(at("2025-01-03T10:00:00Z"))));
        var sunday = new FeeCalculator(List.of(serviceCharge, fridayOffer(at("2025-01-05T10:00:00Z"))));
        System.out.println("friday: " + friday.total(500));
        System.out.println("sunday: " + sunday.total(500));
        System.out.println("no rules: " + new FeeCalculator(List.of()).total(500));
    }
}
```

What is new here:

* `FeeCalculator` depends on `List<FeeRule>`. Spring can inject such a list: ask for `List<FeeRule>` in a
  constructor and you receive every bean of that type (use `@Order` when the sequence matters).
* The `Clock` is a dependency of the Friday rule. Production would pass `Clock.systemDefaultZone()`; here a fixed
  clock makes the result the same on every run.
* The output is `friday: 480`, `sunday: 530` and `no rules: 500`.
* This is the **open/closed** idea in practice: new behaviour is added with a new class, not by editing old code.

## Common mistakes

* **Field injection** (`@Autowired private Repo repo;`). It hides dependencies, prevents `final` fields and makes
  plain unit tests awkward. Prefer constructor injection.
* **Per-request state in a singleton bean.** One `@Service` instance serves all concurrent requests.
* **Constructor cycles.** `A` needs `B` and `B` needs `A`: neither can be created first, so Spring refuses to start.
  (Since Boot 2.6 other circular references are also disallowed by default.) It is a design smell - extract the
  shared part into a third bean.
* **Two beans of the same type** with no `@Primary` or `@Qualifier`: startup fails with
  `NoUniqueBeanDefinitionException`.
* **Calling `new` on a Spring bean yourself.** The object you create is not managed: nothing gets injected into it,
  and `@Transactional` will not apply.
* **In Django: importing settings values at module import time** in a way tests cannot override. Read
  `settings.X` when you need it.

## Try it yourself

Three short drills. Use the first code example.

1. **A second fake.** Write a `Notifier` that only counts messages and register two students.
   *Expected:* the count is `2`.
2. **Test the guard.** Call `service.register("  ")` inside `try` and print the exception message.
   *Expected:* `name is required`.
3. **A decorator.** Write `LoggingNotifier implements Notifier` that receives another `Notifier`, prints `[log]` and
   then delegates. Inject it around `ConsoleNotifier`. *Expected:* two lines per registration, `[log]` first.

If a class is hard to test, look for the object it creates or the static call it makes, and inject that instead.

## Mini assignment

Draw the dependency graph of a small "student portal" backend: `StudentController`, `StudentService`,
`EnrollmentService`, `StudentRepository`, `CourseRepository`, `Notifier`, `DataSource`. Write the creation order a
container must use, then add one dependency that would create a cycle and explain how you would remove it. If you
are on the Python path, write the same services as plain Python classes with `__init__` injection and a test that
passes a fake repository.

## Summary

* Dependency injection = receive your collaborators instead of creating them; constructor injection is the
  clearest form.
* Inversion of control = a container (Spring) creates objects, resolves dependencies by type and manages their
  lifetime; beans are singletons by default.
* Spring fails fast at startup on missing, ambiguous or circular dependencies.
* Django has no container: imports plus settings-selected backends give similar flexibility, and tests use
  `override_settings` or mocks.
* Either way, depending on interfaces and injecting fakes is what makes backend code testable.
