---
title: "Dependency Injection ও IoC: Spring Boot এবং Django-র পদ্ধতি"
objectives:
  - সাধারণ Java-র উদাহরণ দিয়ে dependency injection ও inversion of control ব্যাখ্যা করা।
  - Spring container কীভাবে bean বানায়, constructor dependency মেটায় এবং bean কেন ডিফল্টভাবে singleton তা বর্ণনা করা।
  - DI container ছাড়াই Django কীভাবে একই সুবিধা পায় তা ব্যাখ্যা করা।
  - constructor injection দিয়ে টেস্টে আসল dependency-র বদলে নকল (fake) বসানো।
quiz:
  - question: Spring-এ "inversion of control" মানে কী?
    options:
      - "আপনার class নিজেই new দিয়ে তার dependency বানায়"
      - "অবজেক্টরা নিজেরা না বানিয়ে, framework অবজেক্ট বানায় এবং প্রত্যেককে তার dependency দেয়"
      - "Controller সরাসরি ডেটাবেস call করে"
      - "Frontend backend-কে নিয়ন্ত্রণ করে"
    explanation: অবজেক্ট বানানোর নিয়ন্ত্রণ আপনার কোড থেকে container-এর কাছে যায়। আপনার class শুধু কী লাগবে তা ঘোষণা করে, সাধারণত constructor parameter হিসেবে।
  - question: একটি Spring @Service-এর ঠিক একটি constructor, যা একটি OrderRepository নেয়। তাতে কি @Autowired লাগবে?
    options:
      - "হ্যাঁ, নাহলে field null থাকে"
      - "না - Spring 4.3 থেকে একটিমাত্র constructor থাকলে injection-এ সেটি আপনা-আপনি ব্যবহার হয়"
      - "শুধু Spring Boot 2-এ"
      - "repository interface হলেই কেবল"
    explanation: constructor একটি হলে Spring জানে কোনটি call করবে। @Autowired লাগে কেবল একাধিক constructor-এর মধ্যে বাছতে।
  - question: Spring bean ডিফল্টভাবে singleton। তাহলে @Service-এর কোন field-টি বাগ?
    options:
      - "private final OrderRepository repository;"
      - "private final Clock clock;"
      - "private String currentCustomerEmail; // প্রতিটি রিকোয়েস্টের শুরুতে বসানো হয়"
      - "private static final int MAX_ITEMS = 10;"
    explanation: একটিই service instance একই সময়ে সব রিকোয়েস্ট সামলায়। field-এ রিকোয়েস্ট-ভিত্তিক ডেটা রাখলে এক ব্যবহারকারীর তথ্য অন্যের কাছে ফাঁস হয় - Backend Fundamentals-এর সেই statelessness নিয়ম।
  - question: এই Java প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: welcome() নির্দিষ্ট কোনো class-এর উপর নয়, Greeter interface-এর উপর নির্ভর করে, তাই কোন implementation inject হবে তা caller ঠিক করে। "Good morning, Rina"-তে 18টি অক্ষর।
  - question: এই Java প্রোগ্রামটি কী প্রিন্ট করে?
    explanation: আগে discount দিলে 900, তারপর 10 শতাংশ VAT মিলে 990। আগে VAT দিলে 1100, তারপর discount মিলে 1000। inject করা লিস্টের উপাদানের ক্রম গুরুত্বপূর্ণ হতে পারে।
  - question: একটি service discount নিয়মের ভেতরে LocalDate.now() call করে। একে টেস্টযোগ্য করবেন কীভাবে?
    options:
      - "শুধু সঠিক দিনে টেস্ট চালানো"
      - "একটি java.time.Clock inject করা এবং টেস্টে fixed clock দেওয়া"
      - "টেস্টের আগে কম্পিউটারের তারিখ বদলানো"
      - "তারিখকে একটি static field বানানো"
    explanation: বর্তমান সময় একটি লুকানো dependency। Clock inject করলে production ব্যবহার করে system clock, আর টেস্ট যেকোনো মুহূর্ত বেছে নেয়।
exercise:
  prompt: >
    OrderService নিজেই SystemTimeSource বানায়, তাই এর আউটপুট প্রতি সেকেন্ডে বদলায় এবং টেস্ট করা যায় না। constructor
    injection ব্যবহার করুন: OrderService-কে এমন constructor দিন যা একটি TimeSource নেয়, সেটি final field-এ রাখুন, আর
    main-এ `new FixedTimeSource("2025-01-05T10:15")` পাঠান। প্রোগ্রামকে প্রিন্ট করতে হবে
    `Order #1 placed at 2025-01-05T10:15`।
  hint: "field-এর শুরুর মান বাদ দিয়ে constructor parameter নিন: private final TimeSource time; OrderService(TimeSource time) { this.time = time; }"
---

## কেন এটা গুরুত্বপূর্ণ

আপনার controller-এর একটি service লাগে, service-এর লাগে repository, repository-র লাগে database connection pool, আর pool-এর
লাগে configuration। কাউকে না কাউকে এই সব অবজেক্ট সঠিক ক্রমে, ঠিক একবার বানিয়ে জুড়ে দিতে হয়। সেটি কীভাবে হয় তার উপরই
নির্ভর করে আপনার কোড **টেস্টযোগ্য** কি না (unit test-এ আসল ডেটাবেসের বদলে নকল বসানো যায়?) এবং **পরিবর্তনযোগ্য** কি না (দশটি
class না ছুঁয়ে email provider বদলানো যায়?)। Spring Boot-এর উত্তর একটি **dependency injection container**। Django উত্তর
দেয় অন্যভাবে। interviewer-রা "DI কী আর কেন ব্যবহার করবেন?" জিজ্ঞেস করতে ভালোবাসেন - আর "Django এটি কীভাবে সামলায়?" প্রশ্নে
অনেক প্রার্থী আটকে যান।

## সহজ ব্যাখ্যা

**Dependency** হলো সেই অবজেক্ট যা আপনার class-এর কাজ করতে লাগে। এটি পাওয়ার দুটি উপায়:

* **নিজে বানানো:** `private final Repo repo = new PostgresRepo();` class-টি এখন Postgres-এর সাথে ঝালাই হয়ে গেল।
* **গ্রহণ করা:** `OrderService(Repo repo) { this.repo = repo; }` service যে বানায়, কোন `Repo` যাবে তা সে ঠিক করে। এটিই
  **dependency injection** (DI), আর constructor parameter এর সবচেয়ে পরিচ্ছন্ন উপায়।

**Inversion of control** (IoC) পরের ধাপ: আপনার `main` মেথড প্রতিটি অবজেক্ট বানিয়ে জোড়ার বদলে কাজটি করে একটি
**container**। Spring-এ আপনি class-এ `@Component`, `@Service`, `@Repository` বা `@RestController` দেন, অথবা
`@Configuration` class-এ `@Bean` মেথড লেখেন। চালুর সময় Spring:

1. সব **bean definition** খুঁজে বের করে,
2. কোন bean-এর কোনটি লাগে তা হিসাব করে (constructor parameter-এর type থেকে),
3. dependency আগে রেখে সেগুলো বানায়, **প্রতিটির একটি করে instance** (singleton scope ডিফল্ট),
4. কিছু অনুপস্থিত থাকলে (`NoSuchBeanDefinitionException`) বা দুটি bean constructor দিয়ে একে অপরকে চাইলে (circular
   reference) চালুর সময়েই দ্রুত ব্যর্থ হয়।

**Django-র কোনো DI container নেই।** Python module আগে থেকেই singleton, তাই কোড যা লাগে সোজা import করে:
`from .models import Student`, `from django.conf import settings`। বদলযোগ্য অংশগুলো বাছা হয় **settings** দিয়ে
(`DATABASES`, `EMAIL_BACKEND`, `CACHES`, `AUTHENTICATION_BACKENDS`) এবং dotted path দিয়ে load হয়; আর টেস্টে সহযোগীদের বদলানো
হয় `override_settings` বা `unittest.mock.patch` দিয়ে। আপনি তবুও এমন Python class লিখতে পারেন যা `__init__` parameter হিসেবে
তার সহযোগীদের নেয় - সেটি সাদামাটা DI, কোনো framework লাগে না।

## বাস্তব জীবনের উপমা

ভাবুন একজন নতুন কর্মীকে প্রথম দিন কাজ শুরুর আগে নিজেই laptop, ফোন আর ডেস্ক কিনতে হলো (`new` দিয়ে dependency বানানো)। এর
সাথে তুলনা করুন এমন কোম্পানি, যেখানে তিনি আসার আগেই IT বিভাগ সব সাজিয়ে রাখে: তিনি শুধু বলেন "আমার একটি laptop আর একটি
ফোন দরকার", আর পেয়ে যান (constructor injection)। IT হলো container। কোম্পানি ফোন provider বদলালে কেবল IT-কেই কিছু বদলাতে
হয় - আর প্রশিক্ষণের দিনে IT কর্মীকে টের না পাইয়েই demo ফোন ধরিয়ে দিতে পারে (টেস্টের fake)।

## কোড উদাহরণ

Spring আপনার হয়ে যা করে, সাধারণ Java-তে হাতে লেখা। **Run** চাপুন।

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

একই service Spring Boot-এ - `main`-এ কোনো জোড়াতালি নেই:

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

আর Django-র পদ্ধতি - settings implementation বাছে, import জোড়ার কাজ করে:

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

## ধাপে ধাপে বিশ্লেষণ

1. `StudentService` কোথাও `new` বলে না। সে constructor-এর মাধ্যমে তার দরকারি দুটি **interface** ঘোষণা করে।
2. `main` container-এর ভূমিকা নেয়: আগে repository ও notifier, তারপর service বানায় এবং একই instance আবার ব্যবহার করে - ঠিক
   যে ক্রম ও scope Spring বেছে নিত।
3. দ্বিতীয় service তার `Notifier` হিসেবে পায় `sent::add`। `Notifier`-এর একটিই মেথড, তাই method reference মানিয়ে যায়। টেস্ট
   এখন সত্যিকারের কিছু না পাঠিয়েই `sent` যাচাই করতে পারে।
4. Spring সংস্করণে `@Repository`/`@Service`/`@Bean` class ও মেথডকে bean definition বানায়। Spring দেখে `StudentService`-এর একটি
   `StudentRepository` ও একটি `Notifier` দরকার, সেগুলো আগে বানায়, তারপর constructor call করে। কোন environment-এ কোন
   `Notifier` bean থাকবে তা ঠিক করে `@Profile`।
5. Django সংস্করণে container নেই। `send_mail` runtime-এ `EMAIL_BACKEND` দেখে ঠিক করে কীভাবে পাঠাবে, তাই একটি setting বদলালেই
   implementation বদলে যায়, আর Django-র test runner আপনা-আপনি in-memory email backend-এ চলে যায়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে একটি repository আর একটি notifier inject করা হয়েছিল। এবার inject হবে implementation-এর একটি **লিস্ট** এবং একটি
**clock**: একটি fee calculator, যা তাকে দেওয়া প্রতিটি নিয়ম প্রয়োগ করে। নতুন নিয়ম যোগ করতে calculator বদলাতে হয় না, আর
সময়-নির্ভর আচরণ যেকোনো দিনে টেস্ট করা যায়।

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

এখানে নতুন যা আছে:

* `FeeCalculator` নির্ভর করে `List<FeeRule>`-এর উপর। Spring এমন লিস্ট inject করতে পারে: constructor-এ `List<FeeRule>` চাইলে ঐ
  type-এর সব bean পাবেন (ক্রম গুরুত্বপূর্ণ হলে `@Order` ব্যবহার করুন)।
* `Clock` হলো Friday নিয়মটির একটি dependency। production পাঠাত `Clock.systemDefaultZone()`; এখানে fixed clock প্রতিবার একই
  ফলাফল দেয়।
* আউটপুট হলো `friday: 480`, `sunday: 530` এবং `no rules: 500`।
* এটি বাস্তবে **open/closed** ধারণা: পুরোনো কোড না বদলে নতুন class দিয়ে নতুন আচরণ যোগ হয়।

## সাধারণ ভুলগুলো

* **Field injection** (`@Autowired private Repo repo;`)। এটি dependency লুকিয়ে রাখে, `final` field হতে দেয় না এবং সাধারণ
  unit test কঠিন করে। constructor injection বেছে নিন।
* **singleton bean-এ রিকোয়েস্ট-ভিত্তিক state।** একটি `@Service` instance একই সময়ের সব রিকোয়েস্ট সামলায়।
* **Constructor cycle।** `A`-র দরকার `B`, আর `B`-র দরকার `A`: কোনোটিই আগে বানানো যায় না, তাই Spring চালু হতে অস্বীকার করে।
  (Boot 2.6 থেকে অন্য ধরনের circular reference-ও ডিফল্টভাবে নিষিদ্ধ।) এটি ডিজাইনের গন্ধ - শেয়ার করা অংশটি তৃতীয় একটি bean-এ
  সরিয়ে নিন।
* `@Primary` বা `@Qualifier` ছাড়া **একই type-এর দুটি bean**: `NoUniqueBeanDefinitionException` দিয়ে চালু ব্যর্থ হয়।
* **নিজে `new` দিয়ে Spring bean বানানো।** সেই অবজেক্ট Spring-এর আওতায় নেই: তাতে কিছু inject হয় না, `@Transactional`-ও কাজ করে
  না।
* **Django-তে module import-এর সময়েই settings-এর মান পড়ে ফেলা**, এমনভাবে যে টেস্ট আর বদলাতে পারে না। দরকারের সময়
  `settings.X` পড়ুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম কোড উদাহরণটি ব্যবহার করুন।

1. **দ্বিতীয় একটি fake।** এমন `Notifier` লিখুন যা শুধু বার্তা গোনে, আর দুজন student register করুন।
   *প্রত্যাশিত:* গণনা `2`।
2. **Guard টেস্ট করুন।** `try`-এর ভেতরে `service.register("  ")` call করে exception-এর বার্তা প্রিন্ট করুন।
   *প্রত্যাশিত:* `name is required`।
3. **একটি decorator।** `LoggingNotifier implements Notifier` লিখুন, যা আরেকটি `Notifier` গ্রহণ করে, `[log]` প্রিন্ট করে
   তারপর কাজটি তাকে দেয়। `ConsoleNotifier`-কে ঘিরে এটি inject করুন। *প্রত্যাশিত:* প্রতি registration-এ দুটি লাইন, আগে
   `[log]`।

কোনো class টেস্ট করা কঠিন হলে খুঁজুন সে কোন অবজেক্ট বানায় বা কোন static call করে, এবং সেটিকে inject করুন।

## ছোট অ্যাসাইনমেন্ট

ছোট একটি "student portal" backend-এর dependency graph আঁকুন: `StudentController`, `StudentService`, `EnrollmentService`,
`StudentRepository`, `CourseRepository`, `Notifier`, `DataSource`। container-কে কোন ক্রমে এগুলো বানাতে হবে তা লিখুন, তারপর
এমন একটি dependency যোগ করুন যা cycle তৈরি করে এবং ব্যাখ্যা করুন কীভাবে তা সরাবেন। Python পথে থাকলে একই service-গুলো
`__init__` injection সহ সাধারণ Python class হিসেবে লিখুন, আর একটি fake repository পাঠানো টেস্ট লিখুন।

## সারসংক্ষেপ

* Dependency injection = সহযোগীদের নিজে না বানিয়ে গ্রহণ করা; constructor injection সবচেয়ে স্পষ্ট রূপ।
* Inversion of control = একটি container (Spring) অবজেক্ট বানায়, type দেখে dependency মেটায় এবং তাদের আয়ু সামলায়; bean
  ডিফল্টভাবে singleton।
* অনুপস্থিত, দ্ব্যর্থক বা circular dependency থাকলে Spring চালুর সময়েই দ্রুত ব্যর্থ হয়।
* Django-র container নেই: import আর settings দিয়ে বাছা backend একই রকম নমনীয়তা দেয়, আর টেস্টে ব্যবহার হয়
  `override_settings` বা mock।
* যে পথই হোক, interface-এর উপর নির্ভর করা এবং fake inject করাই backend কোডকে টেস্টযোগ্য করে।
