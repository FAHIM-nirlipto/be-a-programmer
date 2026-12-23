---
title: "Spring-এ Dependency Injection"
objectives:
  - dependency injection কী এবং কেন এটি কোডকে টেস্টযোগ্য করে তা ব্যাখ্যা করা।
  - field ও setter injection-এর চেয়ে constructor injection-কে অগ্রাধিকার দেওয়া, এবং কখন @Autowired না লিখলেও চলে তা জানা।
  - একটি interface-এর একাধিক candidate থাকলে @Primary ও @Qualifier দিয়ে সমাধান করা।
  - NoSuchBeanDefinitionException, NoUniqueBeanDefinitionException এবং circular-dependency error পড়তে পারা।
quiz:
  - question: field-এর উপর @Autowired না দিয়ে constructor injection-কে কেন অগ্রাধিকার দেওয়া হয়?
    options:
      - "এটি runtime-এ দ্রুততর"
      - "dependency-গুলো final হতে পারে, অবজেক্ট কখনো আধা-তৈরি অবস্থায় থাকে না, আর টেস্ট Spring ছাড়াই constructor কল করতে পারে"
      - "field injection interface-এর ক্ষেত্রে কাজ করে না"
      - "Spring Boot 3 থেকে field injection বাদ দেওয়া হয়েছে"
    explanation: constructor injection dependency-গুলোকে স্পষ্ট ও অপরিবর্তনীয় করে, আর একটি সাধারণ unit test constructor-এ fake পাঠিয়ে দিতে পারে।
  - question: দুটি bean NotificationSender implement করে এবং কোনোটিতেই @Primary নেই। একটি service কোনো qualifier ছাড়াই একটি NotificationSender চায়। startup-এ কী ঘটে?
    options:
      - "Spring বর্ণানুক্রমে প্রথমটি বেছে নেয়"
      - "Spring দুটিকেই নিয়ে একটি লিস্ট inject করে"
      - "startup ব্যর্থ হয় NoUniqueBeanDefinitionException দিয়ে (UnsatisfiedDependencyException-এর ভেতরে মোড়ানো)"
      - "Spring null inject করে"
    explanation: Spring আন্দাজ করতে রাজি নয়। একটিকে @Primary করুন, @Qualifier ব্যবহার করুন, অথবা সবগুলো চাইলে List<NotificationSender> inject করুন।
  - question: কখন @Autowired বাদ দেওয়া যায়?
    options:
      - "কখনোই না"
      - "যখন ক্লাসে ঠিক একটিই constructor থাকে"
      - "শুধু private field-এর ক্ষেত্রে"
      - "শুধু @Configuration ক্লাসে"
    explanation: Spring 4.3 থেকে, ক্লাসে একটিমাত্র constructor থাকলে injection-এর জন্য সেটিই স্বয়ংক্রিয়ভাবে ব্যবহৃত হয়।
  - question: "সাধারণ জাভা, Spring নেই। এটি কী প্রিন্ট করে?"
    explanation: TreeMap তার key-গুলো সাজিয়ে রাখে, আর নাম দিয়ে একটি bean খুঁজে নেওয়া - @Qualifier("smsSender") ঠিক এই কাজটিই করে।
  - question: "সাধারণ জাভা, Spring নেই: একটি 'unit test' constructor-এ একটি fake পাঠাচ্ছে। এটি কী প্রিন্ট করে?"
    explanation: lambda-টি একটি fake Sender। Service পার্থক্য ধরতেই পারে না - তাকে যা দেওয়া হয়েছে সেটিকেই সে কল করে; fake বার্তাটি লিস্টে লিখে রাখে এবং FAKE রিটার্ন করে। এ কারণেই constructor injection থাকলে টেস্ট করা সহজ হয়।
  - question: OrderService-এর constructor-এ PaymentService দরকার, আবার PaymentService-এর constructor-এ OrderService দরকার। startup ব্যর্থ হয় "form a cycle" বার্তা দিয়ে। সবচেয়ে ভালো সমাধান কোনটি?
    options:
      - "spring.main.allow-circular-references=true সেট করে এগিয়ে যাওয়া"
      - "দুটি ক্লাসকেই @Autowired field-এ নিয়ে যাওয়া, যাতে error-টি আর না দেখায়"
      - "দুজনেরই যে লজিক দরকার সেটি তৃতীয় একটি bean-এ সরিয়ে নেওয়া, যার উপর দুজনেই নির্ভর করবে - তখন তীরগুলো আর বৃত্ত তৈরি করে না"
      - "দুটি ক্লাসকেই @Primary করা"
    explanation: cycle মানে দুটি ক্লাসের দায়িত্ব একটির সাথে আরেকটির জট পাকিয়ে গেছে। ভাগাভাগি করা অংশটুকু তৃতীয় একটি ক্লাসে বের করে নিলে cycle চলে যায়; property আর field injection শুধু ডিজাইনের সমস্যাটি ঢেকে রাখে, আর cycle-এর সাথে @Primary-র কোনো সম্পর্কই নেই।
exercise:
  prompt: >
    LoanReminderService নিজেই তার EmailSender তৈরি করে, তাই এটি কখনো SMS পাঠাতে পারে না এবং সত্যিকারের email না
    পাঠিয়ে একে টেস্টও করা যায় না। একে constructor injection-এ রিফ্যাক্টর করুন (একটি final NotificationSender field,
    যার মান constructor সেট করবে), তারপর main-এ আসল কলের জন্য একটি SmsSender এবং "test" কলের জন্য একটি FakeSender
    inject করুন, যাতে প্রোগ্রামটি প্রত্যাশিত আউটপুট প্রিন্ট করে।
  hint: "LoanReminderService-কে একটি constructor দিন: LoanReminderService(NotificationSender sender)। তারপর new LoanReminderService(new SmsSender()) এবং new LoanReminderService(fake)।"
---

## কেন এটা গুরুত্বপূর্ণ

আগের লেসনে container আপনার অবজেক্টগুলো তৈরি করে দিয়েছিল। এই লেসন চুক্তির বাকি অর্ধেক নিয়ে: প্রতিটি অবজেক্ট তার
প্রয়োজনীয় অবজেক্টগুলো **পায়** কীভাবে। এই ব্যবস্থাটিই - dependency injection, সংক্ষেপে DI - এমন Spring কোড লেখার
সবচেয়ে গুরুত্বপূর্ণ ধারণা যা আপনি টেস্ট করতে, বদলাতে এবং বুঝতে পারবেন। প্রথম Spring চাকরিতে যে startup error-টি
সবচেয়ে বেশি দেখবেন, তার পেছনেও এটিই আছে: `UnsatisfiedDependencyException`। DI বুঝে গেলে লাল লেখার ওই দেয়ালটি একটি
ছোট, সহজপাঠ্য বাক্যে পরিণত হয়: "bean X-এর একটি Y দরকার ছিল, কিন্তু কোনো Y ছিল না"।

## সহজ ব্যাখ্যা

**dependency** হলো এমন যেকোনো অবজেক্ট যা আপনার ক্লাসের নিজের কাজ করতে দরকার হয়। `LoanService`-এর দরকার একটি
`LoanRepository` এবং এমন কিছু যা নোটিফিকেশন পাঠায়।

`LoanService` এগুলো দুইভাবে পেতে পারে:

* **নিজেই তৈরি করা** - `private final LoanRepository repo = new JdbcLoanRepository();`। এখন `LoanService` একটি
  নির্দিষ্ট implementation-এর সাথে ঝালাই হয়ে গেল। টেস্টের জন্য আপনি এর জায়গায় কোনো fake বসাতে পারবেন না, আর
  repository কীভাবে বানাতে হয় (URL, password...) তাও তাকে জানতে হবে - যা তার কাজই নয়।
* **হাতে পাওয়া** - ক্লাসটি তার constructor-এ ঘোষণা করে "আমাকে একটি `LoanRepository` দাও", আর কোনটি দেওয়া হবে তা
  ঠিক করে অন্য কেউ। এটিই **dependency injection**।

Spring-এ সেই "অন্য কেউ" হলো container। এটি তিনটি স্টাইল সমর্থন করে:

| স্টাইল | কীভাবে | রায় |
|---|---|---|
| Constructor | dependency-গুলো constructor-এর প্যারামিটার | পছন্দনীয়: `final` field, সহজ টেস্ট |
| Setter | একটি setter মেথডের উপর `@Autowired` | শুধু সত্যিই ঐচ্ছিক dependency-র জন্য |
| Field | সরাসরি একটি field-এর উপর `@Autowired` | এড়িয়ে চলুন: লুকানো থাকে, টেস্ট করতে reflection লাগে |

কোনো ক্লাসে যদি ঠিক **একটি** constructor থাকে, Spring স্বয়ংক্রিয়ভাবে সেটিই ব্যবহার করে - `@Autowired` লাগে না।

চাওয়া টাইপটি যখন একটি **interface**, Spring তখন সেটি implement করা bean-গুলো খোঁজে:

* ঠিক একটি candidate -> inject হয়ে যায়;
* একটিও নেই -> `NoSuchBeanDefinitionException`;
* একাধিক -> `NoUniqueBeanDefinitionException`, যদি না একটিকে `@Primary` করা থাকে অথবা injection point
  `@Qualifier("beanName")` দিয়ে bean-টির নাম বলে দেয়। সবগুলোই চাইলে `List<NotificationSender>` অথবা
  `Map<String, NotificationSender>` চান (key হবে bean-এর নাম)।

## বাস্তব জীবনের উপমা

রেস্তোরাঁর শেফ নিজে সবজি ফলান না, মুরগি পালেন না, ছুরিও বানান না। শেফ বলেন "আমার টাটকা টমেটো আর একটি ধারালো ছুরি
দরকার", আর রেস্তোরাঁর সরবরাহকারীরা তা পৌঁছে দেয়। একজন সরবরাহকারী ব্যবসা বন্ধ করলে রেস্তোরাঁ অন্যজনের কাছে যায়,
শেফের রেসিপি কিন্তু বদলায় না। খাদ্য পরিদর্শক রেসিপি পরীক্ষা করতে চাইলে তিনি মেপে রাখা, জানা উপকরণ দিয়ে দিতে পারেন।
শেফের **বাজারের ফর্দ** হলো constructor; **ক্রয় বিভাগ** হলো Spring container; সরবরাহকারী বদলানো মানে একটি bean
বদলে দেওয়া।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

Library API-র service layer, constructor injection এবং দুটি নোটিফিকেশন কৌশল সহ:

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

## ধাপে ধাপে বিশ্লেষণ

1. `NotificationSender` একটি interface। `LoanReminderService` কোনো নির্দিষ্ট ক্লাসের উপর নয়, interface-টির উপর নির্ভর
   করে, তাই বার্তা কোন পথে যাচ্ছে তা নিয়ে তার মাথাব্যথা নেই।
2. `EmailSender` ও `SmsSender` দুটিই `@Component`, তাই এই টাইপের জন্য container-এর কাছে **দুটি** candidate আছে।
3. `EmailSender`-এর উপর `@Primary` বলছে "কেউ যদি নির্দিষ্ট করে কিছু না বলে একটি `NotificationSender` চায়, আমাকে দিও"।
4. `@Component("smsSender")` দ্বিতীয় bean-টিকে একটি স্পষ্ট নাম দেয়, আর constructor-এর তৃতীয় প্যারামিটারের
   `@Qualifier("smsSender")` ঠিক ওই bean-টিই চায়। (স্পষ্ট নাম না দিলে bean-এর নাম হতো ক্লাসের নাম, প্রথম অক্ষরটি
   ছোট হাতের করে - সেটিও `smsSender`।)
5. ক্লাসটিতে একটিই constructor, তাই Spring তিনটি dependency-ই জোগাড় করে সেটিকে কল করে। `@Autowired` নেই।
6. field-গুলো `final`: অবজেক্টটি একবার তৈরি হয়ে গেলে সেটি সম্পূর্ণ, ভুল করে কেউ এর সংযোগ বদলে দিতে পারবে না।
7. unit test-এ আপনি লেখেন `new LoanReminderService(fakeRepo, fakeEmail, fakeSms)` - Spring নেই, নেটওয়ার্ক নেই, টেস্ট
   চলে কয়েক মিলিসেকেন্ডে। exercise-এ আপনি এটিই অনুশীলন করবেন।

## আরেকটি উদাহরণ

প্রথম উদাহরণে `@Primary` আর `@Qualifier` দিয়ে **একটি** sender বেছে নেওয়া হয়েছিল। কখনো কখনো আপনার **সবগুলোই** দরকার:
গ্রহীতা runtime-এ একটি চ্যানেল বেছে নেন, অথবা একটি ঘোষণা সব চ্যানেলেই পাঠাতে হয়। তখন ক্লাসটি একটি
`Map<String, NotificationSender>` চায়, আর Spring ওই টাইপের প্রতিটি bean দিয়ে সেটি ভরে দেয় - key হয় bean-এর নাম।
নিচের প্রোগ্রামটি সাধারণ জাভা, যাতে আপনি এটি রান করতে পারেন: container আপনার হয়ে যা করত, `main` এখানে তা হাতে
করছে।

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

এখানে নতুন যা আছে:

* `NotificationRouter` একটি sender-এর বদলে **সব sender-এর একটি map** পায়। একাধিক candidate থাকলেও এখানে কোনো
  দ্ব্যর্থতা নেই, তাই `@Primary` বা `@Qualifier` লাগে না - "সবগুলোই দাও" কথাটির উত্তর সবসময় একটিই।
* key হলো bean-এর নাম (`emailSender`, `smsSender`), তাই `notify("sms", ...)` একবার খুঁজেই তার sender পেয়ে যায়,
  কোনো `if`/`else` শিকল লাগে না। পরে একটি `PushSender` bean যোগ করলে এই ক্লাসে **কোনো পরিবর্তন** দরকার হয় না।
* lambda দুটি আসলে fake, যারা একটি লিস্টে লিখে রাখে - unit test-এর সেই একই কৌশল: SMTP ছাড়া, SMS gateway ছাড়া এবং
  Spring ছাড়াই router-টিকে চালিয়ে দেখা হচ্ছে।
* যে চ্যানেলের কোনো bean নেই, তার জন্য `NullPointerException`-এর বদলে একটি পরিষ্কার বার্তা আসে।
* আউটপুট হুবহু এই:
  `SMS to 01711000000: Clean Code is overdue`, তারপর `EMAIL to rahim: Library closed on Friday`, তারপর
  `SMS to rahim: Library closed on Friday`, তারপর `No sender for 'push', known beans: [emailSender, smsSender]`।

## সাধারণ ভুলগুলো

* **সব জায়গায় field-এর উপর `@Autowired`।** কাজ করে ঠিকই, কিন্তু ক্লাসটি অবৈধ অবস্থায় তৈরি হতে পারে, dependency-গুলো
  বাইরে থেকে দেখা যায় না, আর টেস্টে reflection অথবা পুরো একটি Spring context লাগে।
* **bean-টি যে থাকতেই হবে, তা ভুলে যাওয়া।** `@Service` বাদ পড়া, scan হওয়া package-এর বাইরে থাকা ক্লাস, অথবা
  একমাত্র implementation-এর উপর `@Profile("dev")` - সবকিছুর শেষ পরিণতি `UnsatisfiedDependencyException ... No
  qualifying bean of type`। **শেষ** `Caused by`-টি পড়ুন - সেখানেই অনুপস্থিত টাইপটির নাম থাকে।
* **দুটি implementation, কিন্তু কোনো tie-breaker নেই।** একটি interface-এর দ্বিতীয় implementation যোগ করলে একেবারে
  সম্পর্কহীন একটি ক্লাস ভেঙে যেতে পারে, যে প্রথমটিকে inject করত। `@Primary` না `@Qualifier` - ভেবেচিন্তে ঠিক করুন।
* **Circular dependency।** constructor-এর মাধ্যমে `A`-র যদি `B` লাগে এবং `B`-র যদি `A` লাগে, Spring কোনোটিই তৈরি
  করতে পারে না এবং জানায় "The dependencies of some of the beans in the application context form a cycle"। Spring
  Boot 2.6 থেকে ডিফল্টভাবে cycle নিষিদ্ধ। সমাধান হলো আরও ভালো ডিজাইন - সাধারণত তৃতীয় একটি ক্লাস, যার উপর দুজনেই
  নির্ভর করে - `spring.main.allow-circular-references=true` নয়।
* **নির্দিষ্ট (concrete) ক্লাস inject করা।** `NotificationSender`-এর বদলে `EmailSender` চাইলে DI যে নমনীয়তা দিয়েছিল
  তা আপনি নিজেই ফেলে দিলেন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটি লেসনের কোড উদাহরণ নিয়ে খাতা-কলমে করার; তৃতীয়টি সাধারণ জাভা, যা আপনি Playground-এ
রান করতে পারবেন।

1. **tie-breaker সরিয়ে দিন।** কোড উদাহরণে `EmailSender` থেকে `@Primary` মুছে দিন, আর কিছু বদলাবেন না। constructor-এর
   কোন প্যারামিটারটি Spring আর মেলাতে পারবে না, এবং `UnsatisfiedDependencyException`-এর ভেতরে কোন exception থাকবে?
   *প্রত্যাশিত:* দ্বিতীয় প্যারামিটার (`NotificationSender emailSender`); `NoUniqueBeanDefinitionException`, কারণ দুটি
   bean মেলে অথচ কোনটি নিতে হবে তা কিছুই বলে দিচ্ছে না। `@Qualifier("smsSender")` থাকায় তৃতীয় প্যারামিটারটি তখনও
   কাজ করে।
2. **field থেকে constructor।** একটি ক্লাসে আছে `@Autowired private BookRepository books;` এবং
   `@Autowired private NotificationSender sender;`। এটিকে constructor injection দিয়ে আবার লিখুন। *প্রত্যাশিত:* দুটি
   `private final` field, দুই প্যারামিটারের একটি constructor, আর কোথাও কোনো `@Autowired` নেই।
3. **policy বদলে দিন।** `int apply(int price)` সহ একটি interface `DiscountPolicy` লিখুন, একটি ক্লাস `PriceService`
   লিখুন যা তার constructor-এ একটি `DiscountPolicy` পায় এবং যার `int finalPrice(int price)` আছে, আর `main`-এ
   এটিকে দুবার তৈরি করুন: একবার এমন policy দিয়ে যা 10% ছাড় দেয়, আরেকবার এমন policy দিয়ে যা কিছুই বদলায় না। দুটির
   জন্যই `finalPrice(1000)` প্রিন্ট করুন। *প্রত্যাশিত:* `900` এবং `1000` - `PriceService`-এর ভেতরে কিছু না বদলেই।

কোনো অনুশীলন অস্পষ্ট লাগলে তীরগুলো এঁকে ফেলুন: কার কাকে দরকার, আর প্রতিটি তীরের জন্য কয়টি candidate আছে। প্রতিটি DI
error আসলে এমন একটি তীর, যার candidate হয় শূন্য, নয়তো প্রয়োজনের চেয়ে বেশি।

## ছোট অ্যাসাইনমেন্ট

উদাহরণটিতে তৃতীয় একটি implementation যোগ করুন: `PushNotificationSender`। `LoanReminderService` না বদলে তিনটি সংস্করণে
startup-এ কী ঘটবে তা অনুমান করুন: (1) annotation-এ কোনো পরিবর্তন নেই, (2) `@Primary` নতুন ক্লাসে সরিয়ে নেওয়া হয়েছে,
(3) একসাথে দুটি ক্লাসে `@Primary`। আপনার অনুমানগুলো লিখে রাখুন, তারপর উপরের নিয়মগুলো ধরে যুক্তি দিয়ে মিলিয়ে দেখুন।
সবশেষে `LoanReminderService`-কে এমনভাবে বদলান যাতে সে `List<NotificationSender>` পায় এবং প্রতিটি চ্যানেল দিয়েই বার্তা
পাঠায় - লক্ষ করুন, নতুন চ্যানেল যোগ হলেও ক্লাসটি কেমন একই থেকে যায়।

## সারসংক্ষেপ

* Dependency injection মানে একটি ক্লাস তার dependency-গুলো নিজে তৈরি না করে **হাতে পায়**।
* `final` field সহ constructor injection-কে অগ্রাধিকার দিন; constructor একটি হলে `@Autowired` ঐচ্ছিক।
* interface-এর উপর নির্ভর করুন। candidate একটি হলে সেটি inject হয়; একাধিক হলে `@Primary`, `@Qualifier`, অথবা একটি
  `List`/`Map` লাগে।
* `UnsatisfiedDependencyException` আসল কারণটিকে মুড়ে রাখে: bean নেই, bean বেশি, অথবা একটি cycle।
* এরপর Spring Boot আপনার হয়ে container তৈরি করবে, package-গুলো scan করবে এবং প্রচলিত bean-গুলো কনফিগার করে দেবে।
