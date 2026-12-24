---
title: "Test double, API test এবং component test"
objectives:
  - dummy, stub, fake, spy ও mock ব্যাখ্যা করা এবং সঠিকটি বেছে নেওয়া।
  - dependency inject করে কোড ডিজাইন করা, যাতে নেটওয়ার্ক বা আসল ইমেইল ছাড়াই টেস্ট করা যায়।
  - Spring Boot (MockMvc) ও Django REST Framework এ REST endpoint এর একটি integration test পড়ে বোঝা।
  - Vitest ও Testing Library দিয়ে লেখা React component test পড়া, এবং কখন E2E test দরকার তা জানা।
quiz:
  - question: আপনার service একটি weather API কল করে। টেস্টে আপনি সেটির বদলে এমন একটি অবজেক্ট বসালেন যার forecast() সবসময় 80 ফেরত দেয়। অবজেক্টটি কী?
    options: ["একটি dummy", "একটি stub", "একটি আসল client", "একটি end-to-end test"]
    explanation: stub আগে থেকে ঠিক করা উত্তর ফেরত দেয়, যাতে টেস্টের অধীন কোড চলতে পারে। কীভাবে কল করা হলো তা সে যাচাই করে না।
  - question: এটি কী প্রিন্ট করে?
    explanation: return_value mock টিকে stub এর মতো আচরণ করায় (None ফেরত দেয়), আর mock কলগুলোও রেকর্ড করে, তাই call_count হলো 1।
  - question: service test এ mock এর বদলে in-memory fake repository ব্যবহার করার সবচেয়ে ভালো কারণ কোনটি?
    options:
      - "fake সবসময় দ্রুত লেখা যায়"
      - "টেস্টটি হুবহু মেথড কলের তালিকার বদলে ফলস্বরূপ state (কী সেভ হলো) যাচাই করতে পারে, তাই refactor করলেও টিকে থাকে"
      - "জাভায় mock ব্যবহার করা যায় না"
      - "fake আসল ডেটাবেসে সংযোগ করে"
    explanation: fake এর একটি সহজ কিন্তু কার্যকর আচরণ থাকে। হুবহু কলের ক্রম যাচাই করা টেস্টের তুলনায় state যাচাই করা টেস্ট implementation এর সাথে কম বাঁধা।
  - question: "React Testing Library র টেস্টে ব্যবহারকারী যেভাবে Save বাটন খুঁজে পান, তার সাথে কোন query সবচেয়ে বেশি মেলে?"
    options:
      - "container.querySelector('.btn-primary')"
      - "screen.getByRole('button', { name: /save/i })"
      - "component এর ভেতরের state ভেরিয়েবল"
      - "document.getElementsByTagName('button')[3]"
    explanation: role ও accessible name দিয়ে খোঁজা মানে ব্যবহারকারী যা দেখেন সেটিই টেস্ট করা, সাথে accessibility ও যাচাই হয়ে যায়। CSS class ও index স্টাইল বদলালেই বদলে যায় এবং অকারণে টেস্ট ভাঙে।
  - question: unit test এ আপনার SMTP provider দিয়ে আসল ইমেইল পাঠানো উচিত নয় কেন?
    options:
      - "টেস্টে ইমেইল বেআইনি"
      - "এটি ধীর, আপনার কোডের সাথে সম্পর্কহীন কারণে ব্যর্থ হতে পারে, টাকা খরচ হতে পারে এবং আসল মানুষকে spam করতে পারে"
      - "পাইথন ইমেইল পাঠাতে পারে না"
      - "কারণ টেস্টে কখনো ক্লাস ব্যবহার করা যায় না"
    explanation: আসল বাইরের কল টেস্টকে ধীর ও flaky করে এবং বাস্তব জগতে পার্শ্বপ্রতিক্রিয়া ঘটাতে পারে। mailer এর বদলে একটি spy বসান এবং সে কী রেকর্ড করল তার উপর assert করুন।
  - question: এটি কী প্রিন্ট করে?
    explanation: Mock প্রতিটি কল রেকর্ড করে। call_count হলো 2, আর call_args এ থাকে সর্বশেষ কলের আর্গুমেন্ট - তার প্রথম positional আর্গুমেন্ট "b@example.com"।
  - question: "একটি service নতুন user দের 14 দিনের trial দেয় এবং একটি টেস্ট trial শেষের তারিখ যাচাই করে। টেস্টটি গতকাল পাস করেছিল, আজ ব্যর্থ। সবচেয়ে পরিচ্ছন্ন সমাধান কী?"
    options:
      - "প্রতিদিন সকালে টেস্টের প্রত্যাশিত তারিখ আপডেট করা"
      - "service এ একটি clock inject করা এবং টেস্টে এমন stub clock দেওয়া যা সবসময় একই দিন ফেরত দেয়"
      - "তারিখের assertion টি মুছে ফেলা"
      - "যেদিন লেখা হয়েছিল শুধু সেদিন টেস্ট চালানো"
    explanation: বর্তমান সময় একটি লুকানো dependency। clock inject করা হলে stub "আজ" কে একটি স্থির মান বানিয়ে দেয়, ফলে প্রতিদিন ও প্রতিটি মেশিনে টেস্ট একই ফলাফল দেয়।
  - question: একটি stub ব্যর্থতাও অনুকরণ করতে পারে। এটি কী প্রিন্ট করে?
    explanation: side_effect এ লিস্ট দিলে প্রতিটি কল পরের আইটেমটি নেয়। লিস্টের exception টি raise হয়, অন্য যেকোনো মান ফেরত যায়। এতে আসল ধীর নেটওয়ার্ক ছাড়াই retry আচরণ টেস্ট করা যায়।
  - question: একজন সহকর্মীর টেস্ট OrderService এর order repository, দাম হিসাবকারী ও validator সবগুলোকে mock দিয়ে বদলেছে। অর্ডারের দাম ভুল হলেও টেস্টটি সবুজ থাকে। কেন?
    options:
      - "test runner পুরোনো ফলাফল cache করে রাখে"
      - "দাম হিসাবের logic টিই mock করা, তাই আসল হিসাব কখনো চলেনি"
      - "service এর সাথে mock ব্যবহার করা যায় না"
      - "ডেটাবেস খালি ছিল"
    explanation: প্রান্তগুলো (ডেটাবেস, নেটওয়ার্ক, ইমেইল) mock করুন, নিজের logic আসল রাখুন। যা mock করবেন তা টেস্ট হয় না।
exercise:
  prompt: >
    `umbrella_advice` একটি weather service কে কোনো শহরে বৃষ্টির সম্ভাবনা জিজ্ঞেস করে। `StubWeather` সম্পূর্ণ করুন যাতে
    এটি তার `chances` dictionary তে রাখা সম্ভাবনা ফেরত দেয় এবং কতবার জিজ্ঞেস করা হলো তা গোনে (`self.calls`)। প্রতিটি
    লাইনে PASS প্রিন্ট হতে হবে।
  hint: "forecast এর ভেতরে: self.calls এ 1 যোগ করুন, তারপর self.chances[city] ফেরত দিন।"
---

## কেন এটা গুরুত্বপূর্ণ

বাস্তব full stack কোড এমন সব জিনিসের সাথে কথা বলে যা টেস্টে ধীর, অনিশ্চিত বা বিপজ্জনক: একটি payment gateway, একটি SMS
provider, বর্তমান সময়, আরেকজন developer ও ব্যবহার করছেন এমন একটি ডেটাবেস। আপনার unit test যদি এগুলো সত্যিই কল করে, suite ধীর
হয়ে যায়, Wi-Fi গেলেই ব্যর্থ হয়, এমনকি আসল কার্ড থেকে টাকাও কেটে নিতে পারে। **Test double** - আসল dependency র বদলি -
unit test কে দ্রুত ও নির্ধারিত রাখে। pyramid এর উপরের দিকে এরপর আপনি আসল অংশগুলো একসাথে টেস্ট করেন: JSON সহ একটি REST
endpoint, ক্লিক সহ একটি React component।

## সহজ ব্যাখ্যা

**test double** হলো টেস্ট চলাকালীন আসল dependency র জায়গায় বসানো যেকোনো অবজেক্ট (নামটি এসেছে সিনেমার stunt double থেকে)।
সাধারণ ধরন পাঁচটি:

| Double | কী করে | উদাহরণ |
|---|---|---|
| **Dummy** | পাঠানো হয় কিন্তু ব্যবহার হয় না | constructor পূরণ করতে একটি `None` logger |
| **Stub** | আগে থেকে ঠিক করা উত্তর দেয় | `forecast()` সবসময় 80 ফেরত দেয় |
| **Fake** | একটি সহজ কিন্তু কার্যকর সংস্করণ | dictionary দিয়ে বানানো in-memory repository |
| **Spy** | কীভাবে কল করা হলো তা রেকর্ড করে | যে mailer প্রতিটি ইমেইল লিস্টে রাখে |
| **Mock** | আগে থেকে প্রত্যাশা বেঁধে দেওয়া এবং তা যাচাই করে | "`charge` ঠিক একবার 1250 দিয়ে কল হতে হবে" |

double কাজ করে কেবল যদি কোড আপনাকে dependency বদলাতে দেয়। এজন্যই service তার সহযোগীদের ভেতরে তৈরি না করে constructor দিয়ে
গ্রহণ করে (**dependency injection**)। Spring constructor injection দিয়ে এটি আপনার হয়ে করে দেয়; পাইথন ও JavaScript এ আপনি
স্রেফ অবজেক্টটি পাঠিয়ে দেন।

## বাস্তব জীবনের উপমা

driving school এর গাড়িতে দ্বিতীয় একটি brake pedal থাকে, আর instructor শিক্ষার্থীর পাশে বসেন। শিক্ষার্থী আসল রাস্তার অভিজ্ঞতা
পান, কিন্তু ঝুঁকির অংশটি - আসল দুর্ঘটনা - নিয়ন্ত্রিত কিছু দিয়ে বদলানো। stub হলো প্রশিক্ষণের পুতুল, যে সবসময় একই উত্তর দেয়;
spy হলো instructor, যিনি শিক্ষার্থীর প্রতিটি চাল টুকে রাখেন; fake হলো অনুশীলনের ট্র্যাক - অন্য কোনো গাড়ি ছাড়া ছোট, প্রায়-আসল
একটি রাস্তা।

## কোড উদাহরণ

পাইথনের standard library তেই `unittest.mock` আছে। এই উদাহরণে payment gateway র জন্য একটি mock এবং mailer এর জন্য হাতে লেখা
একটি spy ব্যবহার করা হয়েছে:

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

এক স্তর উপরে, **REST endpoint এর integration test** আসল controller, validation ও JSON mapping চালায়। Spring Boot এর `MockMvc`
কোনো port না খুলেই নকল HTTP রিকোয়েস্ট পাঠায়; DRF এর `APIClient` Django র জন্য একই কাজ করে:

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

frontend এ, **component test** একটি React component কে নকল DOM এ render করে এবং ব্যবহারকারী যেভাবে করতেন সেভাবে তার সাথে
ইন্টারঅ্যাক্ট করে:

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

## ধাপে ধাপে বিশ্লেষণ

1. `OrderService` `payments` ও `mailer` নিজে তৈরি না করে গ্রহণ করে, তাই টেস্ট তাকে double দিতে পারে।
2. `Mock()` এমন একটি অবজেক্ট বানায় যা যেকোনো মেথড কল মেনে নেয়। `return_value` `charge` কে একটি **stub** বানায়।
3. `assert_called_once_with(1250)` এটিকে **mock** বানায়: service অন্য পরিমাণ চার্জ করলে বা দুইবার চার্জ করলে টেস্ট ব্যর্থ -
   payment এর ক্ষেত্রে জরুরি নিয়ম।
4. `SpyMailer` হাতে লেখা একটি **spy**। টেস্ট পরে `mailer.sent` পরীক্ষা করে। সরল সহযোগীর ক্ষেত্রে হাতে লেখা double প্রায়ই
   mocking library র চেয়ে পরিষ্কার।
5. Test 2 stub এর উত্তর বদলে `declined` করে এবং একটি প্রভাবের *অনুপস্থিতি* যাচাই করে: কোনো ইমেইল যায়নি।
6. MockMvc টেস্ট এমন জিনিস যাচাই করে যা unit test পারে না: URL mapping, JSON field এর নাম, validation annotation এবং 400 status
   code। service টি mock করা, তাই ডেটাবেস লাগে না। `@SpringBootTest` ও আসল টেস্ট ডেটাবেস (যেমন Testcontainers) দিলে পুরো
   backend slice টেস্ট করা যেত।
7. component test উপাদান খোঁজে **role ও accessible name** দিয়ে, ব্যবহারকারীর মতো টাইপ ও ক্লিক করে, আর callback prop এর জন্য
   `vi.fn()` কে spy হিসেবে ব্যবহার করে।
8. একটি বা দুটি গুরুত্বপূর্ণ journey র জন্য Playwright এর মতো **end-to-end** টুল আসল frontend ও backend চালু করে একটি আসল
   ব্রাউজার চালায়। এগুলো অল্প রাখুন: আপনার সবচেয়ে ধীর ও ভঙ্গুর টেস্ট এগুলোই।

## আরেকটি উদাহরণ

অর্ডারের উদাহরণে ছিল একটি mock ও একটি spy। এটিতে আছে একটি **fake** এবং একটি **stub clock**: একটি library 14 দিনের জন্য বই
ধার দেয় এবং একই বই দ্বিতীয়বার ধার দিতে রাজি হয় না।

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

এখানে নতুন যা আছে:

* fake টি **সত্যিই কাজ করে**: প্রথম ধারের পর বইটি মনে রাখে, তাই দ্বিতীয় কল কোনো বাড়তি সেটআপ ছাড়াই অন্য শাখায় যায়।
* টেস্টটি যাচাই করে **state** (`repo.loans`), মেথড কলের তালিকা নয়, তাই ভেতরের helper এর নাম বদলালে ভাঙবে না।
* stub clock "আজ" কে স্থির করে, আর বেছে নেওয়া তারিখটি due date পরের বছরে গড়িয়ে যাওয়াও যাচাই করে।
* আউটপুট হলো `due 2027-01-07`, তারপর `already on loan`, তারপর `Rina 1`।

## সাধারণ ভুলগুলো

* **নিজের জিনিস ও টেস্টের অধীন জিনিস mock করা।** repository *এবং* service এর helper মেথড দুটোই mock করলে টেস্ট শুধু আপনার mock
  যাচাই করে। প্রান্তগুলো (নেটওয়ার্ক, ইমেইল, clock, payment) mock করুন, নিজের logic আসল রাখুন।
* **কল অতিরিক্ত যাচাই করা।** ভেতরের দশটি কলের হুবহু ক্রম assert করলে প্রতিটি refactor কষ্টকর হয়। ফলাফল ও state যাচাই করুন;
  interaction যাচাই করুন কেবল যখন সেটিই *আচরণ* (একটি charge, একটি ইমেইল)।
* **বাস্তব থেকে সরে যাওয়া mock।** আসল API যখন `"approved"` দেয় তখন stub `{"status": "ok"}` ফেরত দিলে টেস্ট সবুজ থাকে আর
  production ভাঙা থাকে। integration test ও contract test এটি ধরে।
* **service এর ভেতরে `new` করা।** `self.mailer = SmtpMailer()` dependency টি পাকাপাকিভাবে বেঁধে ফেলে, ফলে কোনো double বসানো যায় না।
* component test এ **CSS class বা index দিয়ে DOM খোঁজা** - ডিজাইন বদলালেই ভেঙে যায়।
* **টেস্টের মধ্যে shared state**: module level এ একবার তৈরি করা fake repository আগের টেস্টের user রেখে দেয়।

## নিজে চেষ্টা করুন

দুটি পাইথন উদাহরণ থেকে শুরু করুন।

1. **কল গুনুন।** অর্ডারের উদাহরণে payments এর জন্য নতুন একটি `Mock` দিয়ে `try`/`except ValueError` এর ভেতরে পরিমাণ `0` দিয়ে
   `place_order` কল করুন, তারপর `payments.charge.call_count` প্রিন্ট করুন। *প্রত্যাশিত:* `0`।
2. **বই ফেরত।** `Library` ও repository তে `give_back(book_id)` যোগ করুন। ধার দিন, ফেরত নিন, তারপর অন্য সদস্যকে ধার দিন।
   *প্রত্যাশিত:* দ্বিতীয় ধারে `already on loan` এর বদলে due date প্রিন্ট হয়।
3. **ব্যর্থ gateway।** `payments.charge.side_effect = TimeoutError()` করুন এবং `place_order` কে এমনভাবে বদলান যেন কোনো ইমেইল না
   পাঠিয়ে `"try again later"` ফেরত দেয়। *প্রত্যাশিত:* ওই টেক্সট প্রিন্ট হয় এবং `mailer.sent` হলো `[]`।

প্রতিটি টেস্টে বলুন কোন অবজেক্টটি double এবং production এ তার জায়গায় আসলে কী ঘটত।

## ছোট অ্যাসাইনমেন্ট

আপনার কোনো প্রজেক্টের এমন একটি service নিন যা ইমেইল পাঠায় বা বাইরের API কল করে। সেটিকে refactor করুন যাতে dependency টি
constructor দিয়ে পায়। তিনটি টেস্ট লিখুন: সাফল্য (একটি spy একটি কল রেকর্ড করে), dependency থেকে ব্যর্থতা (একটি stub exception বা
error ফেরত দেয়, আর আপনার service যুক্তিসঙ্গত সাড়া দেয়) এবং অবৈধ input (dependency টি একবারও কল হবে না)। তারপর MockMvc বা
APIClient দিয়ে একটি endpoint test লিখুন যা ভুল input এ 400 রেসপন্সের body যাচাই করে।

## সারসংক্ষেপ

* test double ধীর, অনিশ্চিত বা বিপজ্জনক dependency র বদলি: dummy, stub, fake, spy, mock।
* dependency inject করুন যাতে টেস্ট বদলাতে পারে; প্রান্তগুলো mock করুন, নিজের logic আসল রাখুন।
* endpoint integration test (MockMvc, APIClient) routing, JSON, validation ও status code যাচাই করে।
* component test একটি React component render করে ব্যবহারকারীর মতো role ও নাম ধরে ব্যবহার করে।
* end-to-end test অল্প রাখুন এবং যে journey গুলো থেকে আয় হয় সেগুলোতে মনোযোগ দিন।
