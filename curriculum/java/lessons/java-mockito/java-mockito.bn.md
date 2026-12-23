---
title: Mockito
objectives:
  - test double - mock, stub ও fake - কী তা ব্যাখ্যা করা, এবং একটি unit test কেন আসল ডেটাবেসে যাবে না তা বোঝা।
  - প্রজেক্টে Mockito 5 যোগ করা এবং @Mock, @InjectMocks ও MockitoExtension ব্যবহার করা।
  - when(...).thenReturn(...) এবং thenThrow(...) দিয়ে আচরণ stub করা।
  - verify, never() ও ArgumentCaptor দিয়ে interaction যাচাই করা, এবং কখন হাতে লেখা fake বেশি ভালো তা জানা।
quiz:
  - question: "`when(repo.findById(7L)).thenReturn(Optional.of(user));` কী করে?"
    options:
      - "আসল repository কল করে ইউজারটিকে সেভ করে"
      - "mock-কে বলে দেয়, findById(7L) কল হলেই যেন Optional.of(user) ফেরত দেয়"
      - "findById কল হয়েছিল কি না তা যাচাই করে"
      - "id 7 দিয়ে একটি নতুন ইউজার তৈরি করে"
    explanation: এটাই stubbing - একটি নির্দিষ্ট কলের জন্য mock কী উত্তর দেবে তা আগে থেকে ঠিক করে দেওয়া।
  - question: যে মেথড List ফেরত দেয় এবং stub করা হয়নি, তার জন্য Mockito-র mock কী ফেরত দেয়?
    options: ["null", "একটি খালি লিস্ট", "এটি exception ছুড়ে দেয়", "একটি null উপাদানসহ লিস্ট"]
    explanation: mock "খালি" ডিফল্ট মান ফেরত দেয় - খালি কালেকশন, Optional.empty(), 0, false - আর অন্য অবজেক্ট টাইপের জন্য null।
  - question: কোন লাইনটি যাচাই করে যে কোনো ইমেইল পাঠানো হয়নি?
    options:
      - "verify(mailer, never()).send(any());"
      - "assertNull(mailer);"
      - "when(mailer.send(any())).thenReturn(false);"
      - "verify(mailer).send(null);"
    explanation: never() সহ verify ব্যবহার করলে মেথডটি অন্তত একবার কল হয়ে থাকলেই টেস্ট ফেল করে।
  - question: "এই লেসনের হাতে লেখা FakeUserRepository দিয়ে এটি কী প্রিন্ট করে?"
    explanation: সার্ভিসটি একই ইমেইল দ্বিতীয়বার নেয় না, তাই fake-এ শুধু প্রথম রেজিস্ট্রেশনটিই জমা থাকে।
  - question: কোন annotation যে ক্লাসটি টেস্ট করা হচ্ছে তাকে তৈরি করে এবং @Mock ফিল্ডগুলো তার constructor-এ ঢুকিয়ে দেয়?
    options: ["@Mock", "@Spy", "@InjectMocks", "@Autowired"]
    explanation: "@InjectMocks অবজেক্টটি তৈরি করে এবং mock-গুলো ভেতরে পাঠিয়ে দেয় (প্রথমে constructor injection চেষ্টা করে)।"
  - question: "একটি lambda-ই হতে পারে হাতে লেখা ছোট্ট একটি mock। এটি কী প্রিন্ট করে?"
    explanation: lambda-টি যে ঠিকানাই পায় সেটি টুকে রাখে। খালি ঠিকানাটি send কল হওয়ার আগেই বাদ পড়ে যায়, তাই দুটি ঠিকানা জমা হয় এবং তার মধ্যে "" নেই।
  - question: "`ReportService`-এর একটি টেস্টে একই repository-র জন্য বারোটি `when(...)` লাইন আছে, আর সার্ভিসটি refactor করলেই টেস্ট ভেঙে যায়। সবচেয়ে ভালো সমাধান কোনটি?"
    options:
      - "আরও verify(...) লাইন যোগ করা, যাতে টেস্ট প্রতিটি কল যাচাই করে"
      - "repository-র বদলে ReportService-কেই mock করা"
      - "mock-এর জায়গায় একটি ছোট in-memory fake repository বসিয়ে ফলাফলের উপর assert করা"
      - "@ExtendWith(MockitoExtension.class) সরিয়ে দেওয়া, যাতে strict stubs বন্ধ হয়ে যায়"
    explanation: একটি collaborator-এর জন্য এত stub মানে টেস্টটি আসলে implementation-টাই আবার লিখে ফেলছে। আসল repository-র মতো আচরণ করা একটি fake থাকলে টেস্ট ফলাফল যাচাই করে, তাই refactoring-এর পরও টিকে থাকে।
exercise:
  prompt: >
    `OrderService.placeOrder`-এর কাজ হলো অর্ডারটি সেভ করা এবং ঠিক একটি confirmation ইমেইল পাঠানো, তবে শুধু তখনই
    যখন amount ধনাত্মক। Mockito ছাড়া, হাতে লেখা fake দিয়ে এটি টেস্ট করুন। `FakeMailer` সম্পূর্ণ করুন, যাতে যে যে
    ঠিকানায় ইমেইল পাঠাতে বলা হয়েছে তার প্রতিটি সে মনে রাখে; তারপর `main` যেন সেভ হওয়া অর্ডারের সংখ্যা ও ইমেইলের
    লিস্ট প্রিন্ট করে, যা হওয়া উচিত `saved=1 emails=[omar@example.org]`।
  hint: FakeMailer-এ একটি private final List<String> ফিল্ড দিন; send-এর ভেতরে তাতে যোগ করুন এবং sent() থেকে সেটি ফেরত দিন।
---

## কেন এটা গুরুত্বপূর্ণ

টেস্ট করার মতো বেশিরভাগ ক্লাসই অন্য কিছুর সাথে কথা বলে: একটি `UserService` ব্যবহার করে `UserRepository` (একটি ডেটাবেস)
এবং `EmailSender` (একটি SMTP সার্ভার)। যে unit test সত্যিই PostgreSQL-এ লেখে আর সত্যিই ইমেইল পাঠায়, সেটি ধীর,
তার জন্য আলাদা infrastructure লাগে, নেটওয়ার্কে একটু সমস্যা হলেই ফেল করে, আর আসল ইনবক্সে স্প্যাম পাঠায়। এর বদলে আপনি
collaborator-গুলোর জায়গায় এমন **test double** বসান যেগুলো পুরোপুরি আপনার নিয়ন্ত্রণে। এই কাজের জন্য জাভার স্ট্যান্ডার্ড
library হলো **Mockito**; এটি Spring Boot-এর `spring-boot-starter-test`-এর সাথেই আসে, আর প্রায় প্রতিটি Spring
কোডবেসে আপনি `@Mock` ও `verify(...)` দেখতে পাবেন।

## সহজ ব্যাখ্যা

**Test double** কয়েক রকমের হয়:

* **Stub** - আগে থেকে ঠিক করা উত্তর ফেরত দেয় ("findById(7) ফেরত দেয় Rina")।
* **Mock** - এমন stub যা কলগুলো *রেকর্ডও* করে রাখে, ফলে পরে সেগুলো যাচাই করা যায় ("send একবার কল হয়েছিল
  rina@... দিয়ে")।
* **Fake** - একটি সরল কিন্তু সত্যিই কাজ করা implementation, যেমন `HashMap`-এর উপর বানানো in-memory repository।

Mockito রানটাইমে একটি interface বা ক্লাস থেকে mock ও stub তৈরি করে। Maven দিয়ে এটি যোগ করুন:

```xml norun
<dependency>
    <groupId>org.mockito</groupId>
    <artifactId>mockito-junit-jupiter</artifactId>
    <version>5.14.2</version>
    <scope>test</scope>
</dependency>
```

অথবা Gradle দিয়ে: `testImplementation 'org.mockito:mockito-junit-jupiter:5.14.2'`। (`mockito-junit-jupiter` নিজেই
`mockito-core` টেনে আনে; Spring Boot প্রজেক্টে starter আগে থেকেই দুটোই দিয়ে দেয়, তাই সেখানে version লিখবেন না।)

মূল API:

| লক্ষ্য | কোড |
|---|---|
| একটি mock তৈরি করা | `@Mock UserRepository repo;` অথবা `mock(UserRepository.class)` |
| mock দিয়ে টেস্টের ক্লাসটি তৈরি করা | `@InjectMocks UserService service;` |
| JUnit 5-এ annotation চালু করা | টেস্ট ক্লাসের উপর `@ExtendWith(MockitoExtension.class)` |
| return value stub করা | `when(repo.existsByEmail("a@b")).thenReturn(true);` |
| exception stub করা | `when(repo.save(any())).thenThrow(new DataAccessException(...));` |
| একটি কল হয়েছে কি না যাচাই করা | `verify(mailer).sendWelcome("a@b");` |
| কল হয়নি তা যাচাই করা | `verify(mailer, never()).sendWelcome(anyString());` |
| একটি argument ধরে রাখা | `ArgumentCaptor<User> c = ArgumentCaptor.forClass(User.class); verify(repo).save(c.capture());` |

stub না করা মেথডগুলো খালি ডিফল্ট মান ফেরত দেয় (`null`, `0`, `false`, খালি কালেকশন, `Optional.empty()`)।

## বাস্তব জীবনের উপমা

ফ্লাইট সিমুলেটরে একজন পাইলট আসল বিমানের ঝুঁকি না নিয়েই ইঞ্জিন বিকল হওয়ার অনুশীলন করতে পারেন: যন্ত্রগুলো ঠিক কী দেখাবে
তা প্রশিক্ষক ঠিক করে দেন (stubbing), আর পরে রেকর্ডিং চালিয়ে দেখেন পাইলট সঠিক সুইচগুলো সঠিক ক্রমে চেপেছিলেন কি না
(verification)। আপনার কোডের dependency-গুলোর জন্য Mockito হলো সেই প্রশিক্ষকের কন্ট্রোল প্যানেল।

## ছবিতে ব্যাখ্যা

```text
 Production                              Unit test
 UserService --> UserRepository --> DB    UserService --> mock UserRepository  (when ... thenReturn)
            \--> EmailSender   --> SMTP              \--> mock EmailSender     (verify ... called?)

 test flow:  Arrange: when(repo.existsByEmail(e)).thenReturn(false)
             Act:     service.register(e)
             Assert:  verify(repo).save(captor.capture());  verify(mailer).sendWelcome(e)
```

## কোড উদাহরণ

JUnit 5 + Mockito 5 দিয়ে লেখা একটি টেস্ট (framework-এর কোড, তাই `norun`):

```java norun
package com.school.users;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock UserRepository repo;
    @Mock EmailSender mailer;
    @InjectMocks UserService service;            // new UserService(repo, mailer)

    @Test
    void registersNewUserAndSendsWelcomeMail() {
        when(repo.existsByEmail("rina@example.org")).thenReturn(false);

        service.register("rina@example.org");

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(repo).save(saved.capture());
        assertEquals("rina@example.org", saved.getValue().email());
        verify(mailer).sendWelcome("rina@example.org");
    }

    @Test
    void rejectsDuplicateEmail() {
        when(repo.existsByEmail("rina@example.org")).thenReturn(true);

        assertThrows(IllegalStateException.class, () -> service.register("rina@example.org"));

        verify(repo, never()).save(any());
        verify(mailer, never()).sendWelcome(anyString());
    }
}
```

একই টেস্টগুলো হাতে লেখা **fake** দিয়ে লিখলে যেকোনো জায়গায় চলে - আর দেখিয়ে দেয় Mockito আসলে কোন কাজটা স্বয়ংক্রিয়
করে দেয়:

```java
import java.util.*;

record User(String email) {}
interface UserRepository { boolean existsByEmail(String email); void save(User u); }
interface EmailSender { void sendWelcome(String email); }

class FakeUserRepository implements UserRepository {
    private final Map<String, User> users = new HashMap<>();
    public boolean existsByEmail(String email) { return users.containsKey(email); }
    public void save(User u) { users.put(u.email(), u); }
    int count() { return users.size(); }
}

class FakeMailer implements EmailSender {
    final List<String> sent = new ArrayList<>();
    public void sendWelcome(String email) { sent.add(email); }
}

class UserService {
    private final UserRepository repo;
    private final EmailSender mailer;
    UserService(UserRepository repo, EmailSender mailer) { this.repo = repo; this.mailer = mailer; }

    void register(String email) {
        if (repo.existsByEmail(email)) throw new IllegalStateException("duplicate " + email);
        repo.save(new User(email));
        mailer.sendWelcome(email);
    }
}

public class Main {
    public static void main(String[] args) {
        FakeUserRepository repo = new FakeUserRepository();
        FakeMailer mailer = new FakeMailer();
        UserService service = new UserService(repo, mailer);

        service.register("rina@example.org");
        System.out.println("saved=" + repo.count() + " mails=" + mailer.sent);

        try {
            service.register("rina@example.org");
        } catch (IllegalStateException e) {
            System.out.println("rejected: " + e.getMessage() + ", mails still " + mailer.sent.size());
        }
    }
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `@ExtendWith(MockitoExtension.class)` থাকলে Mockito প্রতিটি টেস্টের আগে `@Mock` ফিল্ডগুলো তৈরি করে এবং টেস্টের
   পরে দেখে কোনো stub অব্যবহৃত রয়ে গেল কি না (strict stubs)।
2. `@InjectMocks` একটি `UserService` তৈরি করে এবং দুটি mock তার constructor-এ পাঠিয়ে দেয় - constructor injection
   আছে বলেই ক্লাসটি টেস্ট করা এত সহজ।
3. প্রথম টেস্টে `when(...).thenReturn(false)` বলছে "এই ইমেইলটি এখনো কেউ নেয়নি"। `register`-এর পরে একটি
   `ArgumentCaptor` সেই `User`-টিকে ধরে ফেলে যা `save`-এ পাঠানো হয়েছিল, ফলে আমরা তার ফিল্ডগুলোর উপর assert করতে পারি।
4. welcome ইমেইলটি ঠিক একবার চাওয়া না হয়ে থাকলে `verify(mailer).sendWelcome(...)` টেস্টটিকে ফেল করায়।
5. দ্বিতীয় টেস্টে stub বলছে ইমেইলটি আগে থেকেই আছে; `assertThrows` exception-টি যাচাই করে, আর
   `verify(..., never())` প্রমাণ করে যে কোনো save হয়নি এবং কোনো ইমেইলও যায়নি।
6. রান করা যায় এমন সংস্করণটিতে mock-এর জায়গায় fake বসানো হয়েছে: `HashMap` দিয়ে বানানো repository-টি ডেটাবেসের মতোই
   *আচরণ করে*, আর mailer-টি ঠিকানাগুলো *রেকর্ড করে* রাখে যাতে টেস্ট সেগুলো দেখতে পারে। আউটপুট:
   `saved=1 mails=[rina@example.org]`, তারপর `rejected: duplicate rina@example.org, mails still 1`।

## আরেকটি উদাহরণ

প্রথম উদাহরণে আমরা যাচাই করেছি *কী* সেভ হলো আর কী পাঠানো হলো। এবার এমন দুটি জিনিস টেস্ট করব যা সেখানে ছিল না: একটি
collaborator যা **ব্যর্থ হয়**, এবং একটি collaborator **কতবার** কল হলো। একটি `PriceService` রিমোট `RateClient`
ব্যবহার করে দামকে টাকায় রূপান্তর করে; তাকে প্রতিটি rate cache করে রাখতে হবে (রিমোট কলটি ধীর এবং এতে খরচও হয়), আর rate
সার্ভিস বন্ধ থাকলে ক্র্যাশ না করে `unavailable` উত্তর দিতে হবে।

```java
import java.util.*;

interface RateClient { double rateFor(String currency); }

class CountingRateClient implements RateClient {
    private final Map<String, Double> canned;
    final List<String> calls = new ArrayList<>();
    CountingRateClient(Map<String, Double> canned) { this.canned = canned; }

    public double rateFor(String currency) {
        calls.add(currency);                                   // record the call (the "mock" part)
        Double rate = canned.get(currency);                    // canned answer (the "stub" part)
        if (rate == null) throw new IllegalStateException("rate service down for " + currency);
        return rate;
    }
}

class PriceService {
    private final RateClient client;
    private final Map<String, Double> cache = new HashMap<>();
    PriceService(RateClient client) { this.client = client; }

    String inTaka(double amount, String currency) {
        try {
            double rate = cache.computeIfAbsent(currency, client::rateFor);
            return String.format("%.2f", amount * rate);
        } catch (IllegalStateException e) {
            return "unavailable";
        }
    }
}

public class Main {
    public static void main(String[] args) {
        CountingRateClient client = new CountingRateClient(Map.of("USD", 120.0));
        PriceService service = new PriceService(client);

        System.out.println(service.inTaka(10, "USD"));
        System.out.println(service.inTaka(2.5, "USD"));
        System.out.println(service.inTaka(5, "EUR"));
        System.out.println("calls=" + client.calls);
    }
}
```

এখানে নতুন যা আছে:

* `CountingRateClient` একই ক্লাসে stub এবং mock দুটোই: `canned` ম্যাপটি উত্তরগুলো জোগায়, আর `calls` লিস্টটি প্রতিটি
  কল রেকর্ড করে। Mockito-র একটি mock পর্দার আড়ালে আপনার জন্য ঠিক এই কাজটাই করে।
* অচেনা currency পেলে double-টি exception **ছুড়ে দেয়** - এটি
  `when(client.rateFor("EUR")).thenThrow(new IllegalStateException(...))`-এর হাতে লেখা রূপ। ব্যর্থতার পথটি টেস্ট
  করতে পারাই test double থাকার প্রধান কারণ - আসল rate সার্ভিসকে তো আর চাইলেই বন্ধ করে রাখা যায় না।
* দ্বিতীয় `USD` কলটির উত্তর cache থেকেই আসে, তাই `calls`-এ `USD` আছে মাত্র একবার। Mockito-তে আপনি লিখতেন
  `verify(client, times(1)).rateFor("USD");` - `times(n)` কলের *সংখ্যা* যাচাই করে।
* আউটপুট: `1200.00`, `300.00`, `unavailable` এবং সবশেষে `calls=[USD, EUR]`।

## সাধারণ ভুলগুলো

* **যে ক্লাসটি টেস্ট করছেন তাকেই mock করা।** আপনি mock করবেন তার *collaborator*-দের, যাকে টেস্ট করছেন তাকে কখনো নয়।
* **value object mock করা** (record, DTO, `String`, `List`)। এগুলোর আসল অবজেক্টই তৈরি করে নিন।
* **সবকিছু verify করা।** যে interaction-গুলো সত্যিই গুরুত্বপূর্ণ (একটি ইমেইল গেল, একটি পেমেন্ট কাটা হলো) শুধু সেগুলো
  verify করুন, প্রতিটি getter কল নয়। অতিরিক্ত verify করা টেস্ট প্রতিটি refactor-এ ভেঙে পড়ে।
* **matcher আর সরাসরি মান মেশানো।** `verify(repo).find(eq("x"), anyInt())` ঠিক আছে; `find("x", anyInt())` ছুড়ে দেয়
  `InvalidUseOfMatchersException` - একটি argument-এ matcher ব্যবহার করলে সবগুলোতেই করতে হবে।
* **extension দিতে ভুলে যাওয়া।** `@ExtendWith(MockitoExtension.class)` (অথবা `MockitoAnnotations.openMocks`) না
  থাকলে `@Mock` ফিল্ডগুলো `null` থেকে যায় এবং আপনি পান একটি `NullPointerException`।
* **সব জায়গায় mock।** `when` লাইনের লম্বা তালিকার চেয়ে একটি fake (in-memory repository) প্রায়ই বেশি সহজ এবং বেশি
  বাস্তবসম্মত। repository-র ক্ষেত্রে আসল ডেটাবেসসহ Spring-এর `@DataJpaTest` আরও ভালো হতে পারে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। এই লেসনের রান করা যায় এমন fake-ভিত্তিক উদাহরণটি দিয়ে শুরু করুন, Playground-এ সেটি বদলান এবং
প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **save গুনুন।** `FakeUserRepository`-তে `int saveCalls` নামে একটি ফিল্ড যোগ করুন, `save`-এর ভেতরে সেটি বাড়ান
   এবং `main`-এর শেষে প্রিন্ট করুন। *প্রত্যাশিত:* `1` - ডুপ্লিকেট রেজিস্ট্রেশনটি `save` পর্যন্ত পৌঁছায়ই না।
2. **যে mailer ব্যর্থ হয়।** একটি `BrokenMailer` লিখুন যার `sendWelcome` ছুড়ে দেয়
   `new IllegalStateException("smtp down")`। এটি দিয়ে একটি `try`/`catch`-এর ভেতরে `omar@example.org` রেজিস্টার
   করুন, exception-এর message প্রিন্ট করুন, তারপর `repo.count()`। *প্রত্যাশিত:* `smtp down` এবং তারপর `1` - মেইল
   ব্যর্থ হওয়ার আগেই ইউজারটি সেভ হয়ে গেছে (আপনি কি এই আচরণটাই চান?)।
3. **Mockito-তে অনুবাদ করুন।** কাগজে সেই তিনটি Mockito লাইন লিখুন যা অনুশীলন 2-এর জায়গা নেবে: একটি mock mailer-কে
   exception ছুড়তে বাধ্য করবে, একটি যাচাই করবে `save` একবার কল হয়েছে, আর একটি যাচাই করবে `sendWelcome` Omar-এর
   ঠিকানা দিয়ে কল হয়েছে। *প্রত্যাশিত:* `doThrow(new IllegalStateException("smtp down")).when(mailer).sendWelcome(anyString());`,
   `verify(repo, times(1)).save(any());` এবং `verify(mailer).sendWelcome("omar@example.org");`।

কোনো অনুশীলনের ফলাফল দেখে অবাক হলে প্রতিটি কলের পরে fake-এর রেকর্ড করা লিস্টটি প্রিন্ট করুন - fake-এর কোনো গোপন কিছু
নেই, আর ঠিক এ কারণেই mock আসলে কী করে তা শেখার জন্য এটি এত ভালো উপায়।

## ছোট অ্যাসাইনমেন্ট

একটি `PaymentService` লিখুন যা একটি `PaymentGateway`-তে চার্জ করে এবং তারপর পেমেন্টটি একটি `PaymentRepository`-তে
রেকর্ড করে, কিন্তু gateway `PaymentDeclinedException` ছুড়লে কিছুই রেকর্ড করবে না। একটি Maven প্রজেক্টে তিনটি Mockito
টেস্ট লিখুন: সফল পেমেন্ট (দুটি কলই verify করুন এবং সেভ হওয়া পেমেন্টটি capture করুন), প্রত্যাখ্যাত পেমেন্ট
(`thenThrow`, `verify(repo, never())`), এবং শূন্য amount (gateway-তে কোনো কলই হবে না)। তারপর একই তিনটি টেস্ট আবার
হাতে লেখা fake দিয়ে লিখুন, এবং কোন সংস্করণটি পড়তে আপনার কাছে সহজ লাগে তা লিখে রাখুন।

## সারসংক্ষেপ

* Test double - stub, mock ও fake - unit test-এ ধীর বা বাইরের collaborator-দের জায়গা নেয়।
* Mockito 5: `@ExtendWith(MockitoExtension.class)`, `@Mock`, `@InjectMocks`, `when(...).thenReturn(...)`,
  `verify(...)`, `never()`, `ArgumentCaptor`।
* collaborator-দের mock করুন, যে ক্লাস টেস্ট করছেন তাকে নয়; আর শুধু গুরুত্বপূর্ণ interaction-গুলোই verify করুন।
* হাতে লেখা fake পুরোপুরি পেশাদার একটি বিকল্প, এবং প্রায়ই বেশি পরিষ্কার।
* এরপর: **Maven**, সেই build tool যা JUnit ও Mockito ডাউনলোড করে এবং এই সব টেস্ট আপনার হয়ে চালিয়ে দেয়।
