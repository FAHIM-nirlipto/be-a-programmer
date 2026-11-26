---
id: java-mockito
title: Mockito
module: java-mockito
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [java-junit]
objectives:
  - Explain test doubles - mocks, stubs and fakes - and why a unit test should not hit a real database.
  - Add Mockito 5 to a project and use @Mock, @InjectMocks and MockitoExtension.
  - Stub behaviour with when(...).thenReturn(...) and thenThrow(...).
  - Verify interactions with verify, never() and ArgumentCaptor, and know when a hand-written fake is better.
challenges: [java-mockito-ch-read-verify]
quiz:
  - type: choice
    question: What does `when(repo.findById(7L)).thenReturn(Optional.of(user));` do?
    options:
      - "Calls the real repository and saves the user"
      - "Tells the mock to return Optional.of(user) whenever findById(7L) is called"
      - "Verifies that findById was called"
      - "Creates a new user with id 7"
    answer: 1
    explanation: That is stubbing - programming the mock's answer for a specific call.
  - type: choice
    question: What does a Mockito mock return for an un-stubbed method that returns a List?
    options: ["null", "An empty list", "It throws an exception", "A list with one null element"]
    answer: 1
    explanation: Mocks return "empty" defaults - empty collections, Optional.empty(), 0, false - and null for other object types.
  - type: choice
    question: Which line checks that an email was NOT sent?
    options:
      - "verify(mailer, never()).send(any());"
      - "assertNull(mailer);"
      - "when(mailer.send(any())).thenReturn(false);"
      - "verify(mailer).send(null);"
    answer: 0
    explanation: verify with never() fails the test if the method was called at least once.
  - type: output
    question: "With the hand-written FakeUserRepository from this lesson, what does this print?"
    code: |
      FakeUserRepository repo = new FakeUserRepository();
      UserService service = new UserService(repo, new FakeMailer());
      service.register("rina@example.org");
      service.register("rina@example.org");
      System.out.println(repo.count());
    answer: "1"
    explanation: The service refuses duplicate emails, so only the first registration is stored in the fake.
  - type: choice
    question: Which annotation creates the class under test and injects the @Mock fields into its constructor?
    options: ["@Mock", "@Spy", "@InjectMocks", "@Autowired"]
    answer: 2
    explanation: "@InjectMocks builds the object and passes the mocks in (constructor injection first)."
exercise:
  prompt: >
    `OrderService.placeOrder` must save the order and send exactly one confirmation email, but only when the amount
    is positive. Without Mockito, test it with hand-written fakes. Complete `FakeMailer` so it records every
    address it was asked to email, then make `main` print the number of saved orders and the list of emails, which
    should be `saved=1 emails=[omar@example.org]`.
  language: java
  starter: |
    import java.util.*;

    interface OrderRepository { void save(String customer, int amount); int count(); }
    interface Mailer { void send(String to); }

    class FakeOrderRepository implements OrderRepository {
        private final List<String> rows = new ArrayList<>();
        public void save(String customer, int amount) { rows.add(customer + ":" + amount); }
        public int count() { return rows.size(); }
    }

    class FakeMailer implements Mailer {
        // TODO: remember every address in a list and expose it with sent()
        public void send(String to) { }
        List<String> sent() { return List.of(); }
    }

    class OrderService {
        private final OrderRepository repo;
        private final Mailer mailer;
        OrderService(OrderRepository repo, Mailer mailer) { this.repo = repo; this.mailer = mailer; }

        void placeOrder(String email, int amount) {
            if (amount <= 0) return;
            repo.save(email, amount);
            mailer.send(email);
        }
    }

    public class Main {
        public static void main(String[] args) {
            FakeOrderRepository repo = new FakeOrderRepository();
            FakeMailer mailer = new FakeMailer();
            OrderService service = new OrderService(repo, mailer);
            service.placeOrder("omar@example.org", 1200);
            service.placeOrder("zero@example.org", 0);
            System.out.println("saved=" + repo.count() + " emails=" + mailer.sent());
        }
    }
  expectedOutput: "saved=1 emails=[omar@example.org]"
  hint: Give FakeMailer a private final List<String> field; add to it in send and return it from sent().
  solution: |
    import java.util.*;

    interface OrderRepository { void save(String customer, int amount); int count(); }
    interface Mailer { void send(String to); }

    class FakeOrderRepository implements OrderRepository {
        private final List<String> rows = new ArrayList<>();
        public void save(String customer, int amount) { rows.add(customer + ":" + amount); }
        public int count() { return rows.size(); }
    }

    class FakeMailer implements Mailer {
        private final List<String> sent = new ArrayList<>();
        public void send(String to) { sent.add(to); }
        List<String> sent() { return sent; }
    }

    class OrderService {
        private final OrderRepository repo;
        private final Mailer mailer;
        OrderService(OrderRepository repo, Mailer mailer) { this.repo = repo; this.mailer = mailer; }

        void placeOrder(String email, int amount) {
            if (amount <= 0) return;
            repo.save(email, amount);
            mailer.send(email);
        }
    }

    public class Main {
        public static void main(String[] args) {
            FakeOrderRepository repo = new FakeOrderRepository();
            FakeMailer mailer = new FakeMailer();
            OrderService service = new OrderService(repo, mailer);
            service.placeOrder("omar@example.org", 1200);
            service.placeOrder("zero@example.org", 0);
            System.out.println("saved=" + repo.count() + " emails=" + mailer.sent());
        }
    }
---

## Why it matters

Most classes worth testing talk to something else: a `UserService` uses a `UserRepository` (a database) and an
`EmailSender` (an SMTP server). A unit test that really writes to PostgreSQL and really sends email is slow,
needs infrastructure, fails when the network hiccups and spams real inboxes. Instead you replace the collaborators
with **test doubles** you control. **Mockito** is the standard Java library for that, it is included in Spring
Boot's `spring-boot-starter-test`, and you will see `@Mock` and `verify(...)` in nearly every Spring codebase.

## The simple explanation

**Test doubles** come in a few flavours:

* **Stub** - returns canned answers ("findById(7) returns Rina").
* **Mock** - a stub that also *records* calls, so you can verify them ("send was called once with rina@...").
* **Fake** - a simple working implementation, such as an in-memory repository backed by a `HashMap`.

Mockito creates mocks and stubs from an interface or class at runtime. Add it with Maven:

```xml norun
<dependency>
    <groupId>org.mockito</groupId>
    <artifactId>mockito-junit-jupiter</artifactId>
    <version>5.14.2</version>
    <scope>test</scope>
</dependency>
```

or Gradle: `testImplementation 'org.mockito:mockito-junit-jupiter:5.14.2'`. (`mockito-junit-jupiter` pulls in
`mockito-core`; in a Spring Boot project the starter already provides both, so omit the version there.)

The core API:

| Goal | Code |
|---|---|
| create a mock | `@Mock UserRepository repo;` or `mock(UserRepository.class)` |
| build the class under test with mocks | `@InjectMocks UserService service;` |
| enable annotations in JUnit 5 | `@ExtendWith(MockitoExtension.class)` on the test class |
| stub a return value | `when(repo.existsByEmail("a@b")).thenReturn(true);` |
| stub an exception | `when(repo.save(any())).thenThrow(new DataAccessException(...));` |
| check a call happened | `verify(mailer).sendWelcome("a@b");` |
| check it did not | `verify(mailer, never()).sendWelcome(anyString());` |
| capture an argument | `ArgumentCaptor<User> c = ArgumentCaptor.forClass(User.class); verify(repo).save(c.capture());` |

Un-stubbed methods return empty defaults (`null`, `0`, `false`, empty collections, `Optional.empty()`).

## Real-world analogy

A flight simulator lets a pilot practise engine failure without risking a real plane: the instructor decides
exactly what the instruments show (stubbing) and afterwards replays the recording to check the pilot pressed the
right switches in the right order (verification). Mockito is the instructor's console for your code's dependencies.

## Visual explanation

```text
 Production                              Unit test
 UserService --> UserRepository --> DB    UserService --> mock UserRepository  (when ... thenReturn)
            \--> EmailSender   --> SMTP              \--> mock EmailSender     (verify ... called?)

 test flow:  Arrange: when(repo.existsByEmail(e)).thenReturn(false)
             Act:     service.register(e)
             Assert:  verify(repo).save(captor.capture());  verify(mailer).sendWelcome(e)
```

## Code example

A JUnit 5 + Mockito 5 test (framework code, so `norun`):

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

The same tests with hand-written **fakes** run anywhere - and show what Mockito automates:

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

## Step-by-step walkthrough

1. `@ExtendWith(MockitoExtension.class)` lets Mockito create the `@Mock` fields before each test and checks for
   unused stubs afterwards (strict stubs).
2. `@InjectMocks` constructs `UserService` and passes the two mocks into its constructor - constructor injection
   is why the class is easy to test.
3. In the first test, `when(...).thenReturn(false)` says "this email is free". After `register`, an
   `ArgumentCaptor` grabs the `User` that was passed to `save` so we can assert on its fields.
4. `verify(mailer).sendWelcome(...)` fails the test if the welcome email was not requested exactly once.
5. In the second test the stub says the email exists; `assertThrows` checks the exception and
   `verify(..., never())` proves no save and no email happened.
6. The runnable version replaces mocks with fakes: the `HashMap` repository *behaves* like a database, and the
   mailer *records* addresses so the test can inspect them. Output: `saved=1 mails=[rina@example.org]` then
   `rejected: duplicate rina@example.org, mails still 1`.

## Common mistakes

* **Mocking the class under test.** You mock its *collaborators*, never the thing you are testing.
* **Mocking value objects** (records, DTOs, `String`, `List`). Just create real ones.
* **Verifying everything.** Verify the interactions that matter (an email sent, a payment charged), not every
  getter call. Over-verified tests break on every refactor.
* **Mixing matchers and raw values.** `verify(repo).find(eq("x"), anyInt())` is fine; `find("x", anyInt())` throws
  `InvalidUseOfMatchersException` - if one argument uses a matcher, all must.
* **Forgetting the extension.** Without `@ExtendWith(MockitoExtension.class)` (or `MockitoAnnotations.openMocks`)
  the `@Mock` fields stay `null` and you get a `NullPointerException`.
* **Mocks everywhere.** A fake (in-memory repository) is often simpler and more realistic than a long list of
  `when` lines. For repositories, Spring's `@DataJpaTest` with a real database can be even better.

## Mini assignment

Write a `PaymentService` that charges a `PaymentGateway` and then records the payment in a `PaymentRepository`,
but must NOT record anything when the gateway throws `PaymentDeclinedException`. In a Maven project write three
Mockito tests: successful payment (verify both calls and capture the saved payment), declined payment
(`thenThrow`, `verify(repo, never())`), and a zero amount (no gateway call at all). Then write the same three tests
again with hand-written fakes, and note which version you find easier to read.

## Summary

* Test doubles - stubs, mocks and fakes - replace slow or external collaborators in unit tests.
* Mockito 5: `@ExtendWith(MockitoExtension.class)`, `@Mock`, `@InjectMocks`, `when(...).thenReturn(...)`,
  `verify(...)`, `never()`, `ArgumentCaptor`.
* Mock collaborators, not the class under test, and verify only interactions that matter.
* A hand-written fake is a perfectly professional alternative and often clearer.
* Next: **Maven**, the build tool that downloads JUnit and Mockito and runs all these tests for you.
