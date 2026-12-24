---
id: fs-testing-doubles
title: "Test Doubles, API Tests and Component Tests"
module: fs-testing
order: 2
difficulty: intermediate
minutes: 45
language: python
prerequisites: [fs-testing-basics]
objectives:
  - Explain dummies, stubs, fakes, spies and mocks and pick the right one.
  - Design code with injected dependencies so it can be tested without a network or real email.
  - Read an integration test for a REST endpoint in Spring Boot (MockMvc) and Django REST Framework.
  - Read a React component test written with Vitest and Testing Library, and know when an E2E test is worth it.
challenges: [fs-testing-ch-fake-repo-spy]
quiz:
  - type: choice
    question: Your service calls a weather API. In a test you replace it with an object whose forecast() always returns 80. What is that object?
    options: ["A dummy", "A stub", "A real client", "An end-to-end test"]
    answer: 1
    explanation: A stub returns canned answers so the code under test can run. It does not check how it was called.
  - type: output
    question: What does this print?
    code: |
      from unittest.mock import Mock
      repo = Mock()
      repo.find.return_value = None
      print(repo.find(42) is None, repo.find.call_count)
    answer: "True 1"
    explanation: return_value makes the mock behave like a stub (it returns None), and the mock also records calls, so call_count is 1.
  - type: choice
    question: Which is the best reason to use an in-memory fake repository instead of a mock in a service test?
    options:
      - "Fakes are always faster to write"
      - "The test can check the resulting state (what was saved) instead of a list of exact method calls, so it survives refactoring"
      - "Mocks are not allowed in Java"
      - "Fakes connect to the real database"
    answer: 1
    explanation: A fake has simple working behaviour. Tests that check state are less tied to the implementation than tests that verify exact call sequences.
  - type: choice
    question: "In a React Testing Library test, which query best matches how a user finds the Save button?"
    options:
      - "container.querySelector('.btn-primary')"
      - "screen.getByRole('button', { name: /save/i })"
      - "The component's internal state variable"
      - "document.getElementsByTagName('button')[3]"
    answer: 1
    explanation: Querying by role and accessible name tests what the user sees and also checks accessibility. CSS classes and indexes change with styling and break tests for no real reason.
  - type: choice
    question: Why should a unit test NOT send a real email through your SMTP provider?
    options:
      - "Email is illegal in tests"
      - "It is slow, can fail for reasons unrelated to your code, may cost money and could spam real people"
      - "Python cannot send email"
      - "Because tests must never use classes"
    answer: 1
    explanation: Real external calls make tests slow and flaky and can have real-world side effects. Replace the mailer with a spy and assert on what it recorded.
  - type: output
    question: What does this print?
    code: |
      from unittest.mock import Mock
      mailer = Mock()
      mailer.send("a@example.com", "Hi")
      mailer.send("b@example.com", "Hi")
      print(mailer.send.call_count, mailer.send.call_args[0][0])
    answer: "2 b@example.com"
    explanation: A Mock records every call. call_count is 2, and call_args holds the arguments of the LAST call - its first positional argument is "b@example.com".
  - type: choice
    question: "A service gives new users a 14-day trial and a test checks the trial end date. The test passed yesterday and fails today. What is the cleanest fix?"
    options:
      - "Update the expected date in the test every morning"
      - "Inject a clock into the service and give the test a stub clock that always returns the same day"
      - "Delete the assertion on the date"
      - "Run the test only on the day it was written"
    answer: 1
    explanation: The current time is a hidden dependency. Once the clock is injected, a stub makes "today" a fixed value and the test gives the same result on every day and every machine.
  - type: output
    question: A stub can also simulate failure. What does this print?
    code: |
      from unittest.mock import Mock

      gateway = Mock()
      gateway.charge.side_effect = [TimeoutError("slow"), "approved"]

      for attempt in (1, 2):
          try:
              print(attempt, gateway.charge(100))
          except TimeoutError as e:
              print(attempt, e)
    answer: "1 slow\n2 approved"
    explanation: With a list as side_effect, each call takes the next item. An exception in the list is raised, any other value is returned. This lets a test check retry behaviour without a real slow network.
  - type: choice
    question: A teammate's test replaces the order repository, the price calculator and the validator of OrderService with mocks. It stays green although orders are priced wrongly. Why?
    options:
      - "The test runner caches old results"
      - "The pricing logic itself was mocked, so the real calculation never ran"
      - "Mocks cannot be used with services"
      - "The database was empty"
    answer: 1
    explanation: Mock the edges such as the database, network and email, and keep your own logic real. Whatever you mock is not tested.
exercise:
  prompt: >
    `umbrella_advice` asks a weather service for the rain chance in a city. Complete `StubWeather` so it returns the
    chance stored in its `chances` dictionary and counts how often it was asked (`self.calls`). Every line must print PASS.
  language: python
  starter: |
    def umbrella_advice(weather, city):
        chance = weather.forecast(city)
        return "Take an umbrella" if chance >= 50 else "No umbrella needed"


    class StubWeather:
        def __init__(self, chances):
            self.chances = chances
            self.calls = 0

        def forecast(self, city):
            raise NotImplementedError("TODO")


    def test(name, fn):
        try:
            fn()
            print("PASS", name)
        except Exception as e:
            print("FAIL", name, "-", repr(e))


    def rainy():
        assert umbrella_advice(StubWeather({"Sylhet": 90}), "Sylhet") == "Take an umbrella"

    def dry():
        assert umbrella_advice(StubWeather({"Rajshahi": 10}), "Rajshahi") == "No umbrella needed"

    def boundary():
        assert umbrella_advice(StubWeather({"Dhaka": 50}), "Dhaka") == "Take an umbrella"

    def asked_once():
        stub = StubWeather({"Khulna": 30})
        umbrella_advice(stub, "Khulna")
        assert stub.calls == 1, f"calls was {stub.calls}"

    test("rainy city", rainy)
    test("dry city", dry)
    test("boundary 50 percent", boundary)
    test("asked once per call", asked_once)
  expectedOutput: |
    PASS rainy city
    PASS dry city
    PASS boundary 50 percent
    PASS asked once per call
  hint: "Inside forecast: add 1 to self.calls, then return self.chances[city]."
  solution: |
    def umbrella_advice(weather, city):
        chance = weather.forecast(city)
        return "Take an umbrella" if chance >= 50 else "No umbrella needed"


    class StubWeather:
        def __init__(self, chances):
            self.chances = chances
            self.calls = 0

        def forecast(self, city):
            self.calls += 1
            return self.chances[city]


    def test(name, fn):
        try:
            fn()
            print("PASS", name)
        except Exception as e:
            print("FAIL", name, "-", repr(e))


    def rainy():
        assert umbrella_advice(StubWeather({"Sylhet": 90}), "Sylhet") == "Take an umbrella"

    def dry():
        assert umbrella_advice(StubWeather({"Rajshahi": 10}), "Rajshahi") == "No umbrella needed"

    def boundary():
        assert umbrella_advice(StubWeather({"Dhaka": 50}), "Dhaka") == "Take an umbrella"

    def asked_once():
        stub = StubWeather({"Khulna": 30})
        umbrella_advice(stub, "Khulna")
        assert stub.calls == 1, f"calls was {stub.calls}"

    test("rainy city", rainy)
    test("dry city", dry)
    test("boundary 50 percent", boundary)
    test("asked once per call", asked_once)
---

## Why it matters

Real full stack code talks to things that are slow, unpredictable or dangerous in a test: a payment gateway, an SMS
provider, the current time, a database another developer is also using. If your unit tests call those for real, the
suite becomes slow, fails when the Wi-Fi drops, and might even charge a real card. **Test doubles** - stand-ins for
real dependencies - keep unit tests fast and deterministic. Higher up the pyramid you then test the real pieces
together: a REST endpoint with its JSON, a React component with its clicks.

## The simple explanation

A **test double** is any object that replaces a real dependency during a test (the name comes from stunt doubles
in films). There are five common kinds:

| Double | What it does | Example |
|---|---|---|
| **Dummy** | passed in but never used | a `None` logger to satisfy a constructor |
| **Stub** | returns canned answers | `forecast()` always returns 80 |
| **Fake** | a simple working version | an in-memory repository built on a dictionary |
| **Spy** | records how it was called | a mailer that stores every email in a list |
| **Mock** | pre-programmed with expectations and verifies them | "`charge` must be called once with 1250" |

Doubles only work if the code lets you swap the dependency. That is why services receive their collaborators
through the constructor (**dependency injection**) instead of creating them inside. Spring does this for you with
constructor injection; in Python and JavaScript you simply pass the object in.

## Real-world analogy

A driving school car has a second brake pedal and the instructor sits beside the learner. The learner experiences a
real road, but the risky part - an actual crash - is replaced by something controlled. A stub is a training dummy
that always answers the same way; a spy is the instructor writing notes about every move the learner made; a fake is
the practice track - a small, real-ish road with no other traffic.

## Code example

Python ships `unittest.mock` in the standard library. This example uses a mock for the payment gateway and a
hand-written spy for the mailer:

```python
from unittest.mock import Mock


class OrderService:
    def __init__(self, payments, mailer):      # dependencies are injected
        self.payments = payments
        self.mailer = mailer

    def place_order(self, email, amount_cents):
        if amount_cents <= 0:
            raise ValueError("amount must be positive")
        receipt = self.payments.charge(amount_cents)
        if receipt["status"] != "approved":
            return "payment declined"
        self.mailer.send(email, f"Paid {amount_cents / 100:.2f}")
        return "order placed"


class SpyMailer:
    """Records every email instead of sending it."""
    def __init__(self):
        self.sent = []

    def send(self, to, body):
        self.sent.append((to, body))


# Test 1: an approved payment sends exactly one email
payments = Mock()
payments.charge.return_value = {"status": "approved"}   # stub behaviour
mailer = SpyMailer()
result = OrderService(payments, mailer).place_order("rina@example.com", 1250)
print(result)
payments.charge.assert_called_once_with(1250)           # mock verification
print(mailer.sent)

# Test 2: a declined payment sends nothing
payments.charge.return_value = {"status": "declined"}
quiet = SpyMailer()
print(OrderService(payments, quiet).place_order("x@example.com", 500))
print(quiet.sent)
```

One level up, an **integration test for a REST endpoint** runs the real controller, validation and JSON mapping.
Spring Boot's `MockMvc` sends fake HTTP requests without opening a port; DRF's `APIClient` does the same for Django:

```java norun
@WebMvcTest(OrderController.class)
class OrderControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean OrderService service;          // Spring Boot 3.4+; older versions use @MockBean

    @Test
    void rejectsNegativeAmount() throws Exception {
        mvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"a@b.com\",\"amountCents\":-5}"))
           .andExpect(status().isBadRequest())
           .andExpect(jsonPath("$.errors[0].field").value("amountCents"));
    }
}
```

```python norun
# pytest + pytest-django
from rest_framework.test import APIClient

def test_create_order_returns_201(db, user):
    client = APIClient()
    client.force_authenticate(user)
    response = client.post("/api/orders/", {"amount_cents": 1250}, format="json")
    assert response.status_code == 201
    assert response.json()["status"] == "placed"
```

On the frontend, a **component test** renders one React component in a simulated DOM and interacts with it the way
a user would:

```javascript norun
// Vitest + @testing-library/react + jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi, it, expect } from "vitest";
import { TodoForm } from "./TodoForm";

it("calls onAdd with the typed text", async () => {
  const onAdd = vi.fn();                                  // a spy function
  render(<TodoForm onAdd={onAdd} />);
  await userEvent.type(screen.getByRole("textbox", { name: /new task/i }), "Buy milk");
  await userEvent.click(screen.getByRole("button", { name: /add/i }));
  expect(onAdd).toHaveBeenCalledWith("Buy milk");
});
```

## Step-by-step walkthrough

1. `OrderService` receives `payments` and `mailer` instead of creating them, so a test can hand it doubles.
2. `Mock()` creates an object that accepts any method call. `return_value` turns `charge` into a **stub**.
3. `assert_called_once_with(1250)` makes it a **mock**: the test fails if the service charged a different amount or
   charged twice - an important rule for payments.
4. `SpyMailer` is a hand-written **spy**. The test inspects `mailer.sent` afterwards. Hand-written doubles are often
   clearer than a mocking library for simple collaborators.
5. Test 2 changes the stub's answer to `declined` and checks the *absence* of an effect: no email was sent.
6. The MockMvc test checks things a unit test cannot: the URL mapping, the JSON field names, validation annotations
   and the 400 status code. The service is mocked, so no database is needed. With `@SpringBootTest` plus a real test
   database (for example Testcontainers) you would test the full backend slice.
7. The component test finds elements **by role and accessible name**, types and clicks like a user, and uses
   `vi.fn()` as a spy for the callback prop.
8. For one or two critical journeys, an **end-to-end** tool such as Playwright starts the real frontend and backend
   and drives a real browser. Keep those few: they are the slowest and most fragile tests you own.

## Another worked example

The order example used a mock and a spy. This one uses a **fake** and a **stub clock**: a library lends a book for
14 days and refuses a second loan of the same book.

```python
from datetime import date, timedelta


class FakeLoanRepo:
    """A working in-memory version of the real database repository."""
    def __init__(self):
        self.loans = {}

    def is_on_loan(self, book_id):
        return book_id in self.loans

    def save(self, book_id, member, due):
        self.loans[book_id] = (member, due)


class StubClock:
    def __init__(self, today):
        self._today = today

    def today(self):
        return self._today


class Library:
    def __init__(self, repo, clock):
        self.repo = repo
        self.clock = clock

    def lend(self, book_id, member):
        if self.repo.is_on_loan(book_id):
            return "already on loan"
        due = self.clock.today() + timedelta(days=14)
        self.repo.save(book_id, member, due)
        return f"due {due.isoformat()}"


repo = FakeLoanRepo()
library = Library(repo, StubClock(date(2026, 12, 24)))
print(library.lend(7, "Rina"))
print(library.lend(7, "Karim"))
print(repo.loans[7][0], len(repo.loans))
```

What is new here:

* The fake **really works**: after the first loan it remembers the book, so the second call takes the other branch
  with no extra setup.
* The test checks **state** (`repo.loans`), not a list of method calls, so renaming internal helpers will not break
  it.
* The stub clock makes "today" fixed, and the chosen date also checks that the due date rolls over into the next
  year.
* The output is `due 2027-01-07`, then `already on loan`, then `Rina 1`.

## Common mistakes

* **Mocking what you own and the thing under test.** If you mock the repository *and* the service's helper methods,
  the test checks only your mocks. Mock the edges (network, email, clock, payment), keep your own logic real.
* **Over-verifying calls.** Asserting the exact order of ten internal calls makes every refactor painful. Prefer
  asserting results and state; verify interactions only when they *are* the behaviour (a charge, an email).
* **Mocks that drift from reality.** A stub that returns `{"status": "ok"}` while the real API returns `"approved"`
  keeps tests green and production broken. Integration tests and contract tests catch this.
* **`new` inside the service.** `self.mailer = SmtpMailer()` hard-wires the dependency so no double can replace it.
* **Querying the DOM by CSS class or index** in component tests - they break whenever the design changes.
* **Shared state between tests**: a fake repository created once at module level keeps users from the previous test.

## Try it yourself

Start from the two Python examples.

1. **Count the calls.** In the order example, call `place_order` with amount `0` inside `try`/`except ValueError`
   using a fresh `Mock` for payments, then print `payments.charge.call_count`. *Expected:* `0`.
2. **Return a book.** Add `give_back(book_id)` to `Library` and the repository. Lend, give back, then lend to
   another member. *Expected:* the second loan prints a due date instead of `already on loan`.
3. **A failing gateway.** Make `payments.charge.side_effect = TimeoutError()` and change `place_order` to return
   `"try again later"` without sending mail. *Expected:* that text is printed and `mailer.sent` is `[]`.

For each test, say which object is the double and what would really happen in production instead.

## Mini assignment

Take a service in one of your projects that sends email or calls an external API. Refactor it to receive that
dependency through its constructor. Write three tests: success (a spy records one call), failure from the dependency
(a stub raises or returns an error, and your service responds sensibly) and invalid input (the dependency must not be
called at all). Then write one endpoint test with MockMvc or APIClient that checks a 400 response body for bad input.

## Summary

* Test doubles replace slow, unpredictable or dangerous dependencies: dummy, stub, fake, spy, mock.
* Inject dependencies so tests can swap them; mock the edges, keep your own logic real.
* Endpoint integration tests (MockMvc, APIClient) check routing, JSON, validation and status codes.
* Component tests render one React component and use it by role and name, like a user.
* Keep end-to-end tests few and focused on the journeys that make you money.
