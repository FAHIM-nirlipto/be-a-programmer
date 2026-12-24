---
title: "Django ও DRF API টেস্টিং"
objectives:
  - unit, integration ও end-to-end টেস্ট কী এবং Django-র test runner ডেটাবেস নিয়ে কী করে তা ব্যাখ্যা করা।
  - APITestCase, APIClient, reverse() ও force_authenticate দিয়ে API টেস্ট লেখা।
  - আসল সার্ভিস ছাড়াই permission, validation error, কুয়েরি সংখ্যা ও side effect (ইমেইল, task) টেস্ট করা।
  - pytest-django দিয়ে একই টেস্ট চালানো এবং coverage মাপা।
quiz:
  - question: python manage.py test চালালে Django-র test runner আপনার ডেটাবেস নিয়ে কী করে?
    options:
      - "আপনার development ডেটাবেস ব্যবহার করে পরে সব মুছে দেয়"
      - "আলাদা একটি test ডেটাবেস বানায়, migration চালায়, এবং প্রতিটি TestCase টেস্টকে একটি transaction-এ মোড়ে যা rollback হয়"
      - "memory-তে থাকা একটি JSON ফাইল ব্যবহার করে"
      - "কোনো ডেটাবেসই ছোঁয় না"
    explanation: টেস্ট চলে ফেলে দেওয়ার মতো একটি test_<name> ডেটাবেসে; TestCase প্রতিটি টেস্টের পর rollback করে, তাই টেস্টগুলো একে অন্য থেকে বিচ্ছিন্ন থাকে।
  - question: JWT endpoint দিয়ে না গিয়ে APIClient টেস্টে কোন কলটি ব্যবহারকারীকে লগইন করায়?
    options:
      - "self.client.login_jwt(user)"
      - "self.client.force_authenticate(user=user)"
      - "self.client.credentials(user=user)"
      - "request.user = user"
    explanation: force_authenticate authentication ক্লাসগুলো পাশ কাটিয়ে যায়। token flow-টিই টেস্ট করতে চাইলে credentials(HTTP_AUTHORIZATION="Bearer ...") ব্যবহার করুন।
  - question: unittest প্রতিটি টেস্টের আগে setUp চালায়। "setUp" কয়বার প্রিন্ট হয়?
    explanation: শুধু test দিয়ে শুরু নামের method-গুলোই টেস্ট; দুটি টেস্টের প্রতিটির আগে setUp একবার করে চলে।
  - question: একটি venue আর দশটি ইভেন্ট বানাতে setUp-এর বদলে setUpTestData কেন ব্যবহার করবেন?
    options:
      - "setUpTestData প্রতি TestCase ক্লাসে একবার চলে, তাই ব্যয়বহুল fixture একবারই তৈরি হয় আর প্রতিটি টেস্ট তবুও rollback হওয়া কপি পায়"
      - "setUp model তৈরি করতে পারে না"
      - "setUpTestData migration বাদ দেয়"
      - "কোনো পার্থক্য নেই"
    explanation: setUpTestData ক্লাস-স্তরের একটি transaction-এর ভেতরে একবার চলে; Django প্রতিটি টেস্টের জন্য ডেটা আগের অবস্থায় ফিরিয়ে দেয়, ফলে বড় test suite অনেক দ্রুত হয়।
  - question: unittest একটি ক্লাসের টেস্টগুলো বর্ণানুক্রমে চালায়। এটি কী প্রিন্ট করে?
    explanation: setUp প্রতিটি টেস্টের আগে চলে নতুন cart বানায়, তাই test_a_add-এ যোগ করা ticket test_b_empty চলার সময় আর থাকে না। এই বিচ্ছিন্নতার কারণেই টেস্ট যেকোনো ক্রমে চালানো যায়।
  - question: '"একজন ছাত্র ইভেন্ট মুছতে পারবে না" - এর টেস্ট শুধু যাচাই করে রেসপন্সের status 403। কোন গুরুত্বপূর্ণ যাচাইটি বাদ আছে?'
    options:
      - "রেসপন্সের সময় 100 ms-এর কম কি না"
      - "ইভেন্টটি ডেটাবেসে এখনো আছে কি না - একটি view 403 দিয়েও row-টি মুছে ফেলতে পারে"
      - "ছাত্রের বৈধ ইমেইল ঠিকানা আছে কি না"
      - "কিছুই না; status code-ই আচরণ প্রমাণ করে"
    explanation: status code হলো API যা বলছে; প্রভাব হলো সে আসলে যা করেছে। ভালো API টেস্ট দুটোই যাচাই করে, যেমন নিষিদ্ধ delete-এর পর Event.objects.filter(pk=...).exists()।
exercise:
  prompt: >
    তিনটি unit টেস্ট Campus Events API-র আসনের নিয়মগুলো বর্ণনা করে। একটি টেস্ট ব্যর্থ হয়, কারণ overbooked ইভেন্টে `seats_left`
    ঋণাত্মক সংখ্যা রিটার্ন করে। ফাংশনটি (টেস্ট নয়) ঠিক করুন, যাতে সারাংশে কোনো failure না থাকে।
  hint: ফলাফল কখনো শূন্যের নিচে নামা চলবে না - max() আপনার বন্ধু।
---

## কেন এটা গুরুত্বপূর্ণ

Campus Events API-তে এখন serializer, permission, JWT, filter, caching আর background job আছে। প্রতিটি পরিবর্তন - একটি নতুন field,
refactor করা queryset, Django upgrade - এর কোনোটিকে চুপচাপ ভেঙে দিতে পারে। প্রতিবার বদলের পর browsable API-তে ক্লিক করে দেখা বড়
পরিসরে সম্ভব নয়, আর তাতে কখনোই "একজন ছাত্র অন্যের ইভেন্ট মুছতে পারবে না" যাচাই হয় না। স্বয়ংক্রিয় টেস্ট তা করে, কয়েক সেকেন্ডে,
প্রতিটি commit-এ।

নিয়োগকর্তারা আপনার feature-এর আগে টেস্ট পড়েন: অর্থবহ API টেস্ট সহ একটি repository জানিয়ে দেয় যে আপনার হাতে production কোড
তুলে দেওয়া যায়। এগুলো সেই নিরাপত্তা জালও, যার কারণে refactoring (আর performance-এর কাজ) সম্ভব হয়।

## সহজ ব্যাখ্যা

টেস্ট হলো একটি ছোট প্রোগ্রাম, যা কিছু ডেটা **সাজায় (arrange)**, কাজটি **করে (act)** (কোড কল করে) এবং ফলাফল **যাচাই করে
(assert)**।

| ধরন | পরিধি | উদাহরণ |
|---|---|---|
| Unit | একটি ফাংশন বা ক্লাস | `seats_left(40, 45) == 0` |
| Integration / API | URL -> view -> serializer -> DB | `POST /api/events/` 201 দেয় আর একটি row বানায় |
| End-to-end | আসল ব্রাউজার বা ক্লায়েন্ট | Playwright দিয়ে React app-এ ক্লিক করা |

Django-র টেস্ট টুল:

* `python manage.py test` `test*.py` ফাইল খোঁজে, একটি **test ডেটাবেস** বানায়, migration চালায় ও টেস্টগুলো চালায়।
* `django.test.TestCase` প্রতিটি টেস্টকে একটি transaction-এ মোড়ে যা rollback হয়, তাই টেস্টগুলো একে অন্যকে প্রভাবিত করতে পারে না।
* DRF-এর `APITestCase` হলো এমন একটি `TestCase` যার `self.client` একটি `APIClient`, যা JSON বোঝে এবং `force_authenticate()` ও
  `credentials()` সমর্থন করে।
* `reverse("event-list")` route-এর নাম থেকে URL বানায়, তাই URL বদলালেও টেস্ট টিকে থাকে।

## বাস্তব জীবনের উপমা

টেস্ট হলো পাইলটের প্রতিটি উড্ডয়নের আগে চালানো **pre-flight checklist**। checklist ধরে নেয় না যে গতকাল ঠিক ছিল বলে আজও বিমান
ঠিক আছে; সে নির্দিষ্ট ক্রমে flap, জ্বালানি আর যন্ত্রপাতি পরীক্ষা করে, প্রতিবার, কয়েক মিনিটে। প্রতিটি আইটেম ছোট ও নির্দিষ্ট ("flap
15 ডিগ্রিতে নড়ছে"), আর একটি আইটেম ব্যর্থ হলে যাত্রী বিপদে পড়ার আগেই উড্ডয়ন বন্ধ - ঠিক যেমন ব্যর্থ টেস্ট ব্যবহারকারী
ক্ষতিগ্রস্ত হওয়ার আগে deployment থামায়।

## ছবিতে ব্যাখ্যা

```text
 manage.py test
   |- test_campus ডেটাবেস তৈরি, migration চালানো
   |- প্রতিটি TestCase ক্লাসের জন্য:
   |     setUpTestData()  (একবার)
   |     প্রতিটি test_* এর জন্য:
   |         BEGIN; setUp(); test_...(); tearDown(); ROLLBACK
   |- test ডেটাবেস ধ্বংস
   '- রিপোর্ট: Ran 42 tests ... OK  /  FAILED (failures=1)
```

## কোড উদাহরণ

```python norun
# events/tests/test_api.py
from datetime import timedelta

from django.contrib.auth.models import Group, User
from django.core import mail
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from events.models import Event, Registration, Venue


class EventApiTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        cls.venue = Venue.objects.create(name="Main Hall", capacity=200)
        cls.organizer = User.objects.create_user("org", password="pass12345")
        cls.organizer.groups.add(Group.objects.create(name="organizers"))
        cls.student = User.objects.create_user("rina", password="pass12345", email="rina@example.org")
        cls.event = Event.objects.create(
            title="Robotics Fair", venue=cls.venue, organizer=cls.organizer, capacity=40,
            starts_at=timezone.now() + timedelta(days=3), ends_at=timezone.now() + timedelta(days=3, hours=2))

    def test_anyone_can_list_events(self):
        response = self.client.get(reverse("event-list"))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)

    def test_student_cannot_delete_event(self):
        self.client.force_authenticate(user=self.student)
        response = self.client.delete(reverse("event-detail", args=[self.event.pk]))
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertTrue(Event.objects.filter(pk=self.event.pk).exists())

    def test_create_rejects_end_before_start(self):
        self.client.force_authenticate(user=self.organizer)
        payload = {"title": "Late", "venue_id": self.venue.pk, "capacity": 10,
                   "starts_at": "2030-05-01T18:00:00Z", "ends_at": "2030-05-01T17:00:00Z"}
        response = self.client.post(reverse("event-list"), payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("ends_at", response.data)

    def test_registration_sends_one_email(self):
        self.client.force_authenticate(user=self.student)
        with self.captureOnCommitCallbacks(execute=True):
            response = self.client.post(reverse("event-register", args=[self.event.pk]))
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Registration.objects.count(), 1)
        self.assertEqual(len(mail.outbox), 1)

    def test_list_query_count_is_constant(self):
        with self.assertNumQueries(2):
            self.client.get(reverse("event-list"))
```

**pytest-django** দিয়ে একই ধরন (`pip install pytest pytest-django`, আর `DJANGO_SETTINGS_MODULE = config.settings_test` সহ
`pytest.ini`):

```python norun
# events/tests/test_events_pytest.py
import pytest
from django.urls import reverse
from rest_framework.test import APIClient


@pytest.mark.django_db
def test_anonymous_cannot_create_event():
    client = APIClient()
    response = client.post(reverse("event-list"), {"title": "X"}, format="json")
    assert response.status_code == 401
```

## ধাপে ধাপে বিশ্লেষণ

1. `setUpTestData` প্রতি ক্লাসে একবার shared fixture বানায়; প্রতিটি টেস্ট সেগুলোর একটি তাজা, rollback করা রূপ পায়।
2. `force_authenticate(user=...)` JWT এড়িয়ে যায়, তাই permission টেস্ট ছোট থাকে; আলাদা একটি টেস্টে
   `self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")` দিয়ে আসল token endpoint পরীক্ষা করা উচিত।
3. **status code** আর **প্রভাব** দুটোই assert করুন: 403-এর টেস্টটি ইভেন্টটি এখনো আছে কি না তাও যাচাই করে।
4. `response.data` হলো render হওয়ার আগের পাইথন ডেটা - `response.json()`-এর চেয়ে দেখা সহজ।
5. validation টেস্ট error dict-এর *field*-টি assert করে, যা frontend ডেভেলপারদের জন্য contract-টি নথিভুক্ত করে।
6. `captureOnCommitCallbacks(execute=True)` `TestCase`-এর ভেতরে `transaction.on_commit` callback চালায়; টেস্টে Django যে locmem
   ইমেইল backend ব্যবহার করে, তাতে পাঠানো বার্তা জমা হয় `mail.outbox`-এ। test settings-এ `CELERY_TASK_ALWAYS_EAGER = True` দিলে
   Celery task সাথে সাথেই চলে।
7. `assertNumQueries` Database Optimization-এর N+1 সমাধানটি পাকা করে রাখে।
8. pytest উদাহরণটি 401 assert করে, কারণ প্রজেক্ট JWT authentication ব্যবহার করে - শুধু session auth হলে সেটি 403 হতো (API
   Permissions দেখুন)।

## আরেকটি উদাহরণ

উপরের API টেস্টগুলোর জন্য Django আর ডেটাবেস লাগে। কিন্তু `register` endpoint-এর পেছনের নিয়মটি সাধারণ পাইথন হিসেবেও টেস্ট করা
যায় - আর সেখানেই আরও দুটি হাতিয়ার কাজে আসে: ইমেইল সার্ভিসের জায়গায় দাঁড়ানো একটি **mock**, আর `subTest`, যা এক টেস্টেই পুরো এক
টেবিল case যাচাই করে। এই ব্লকটি যেমন আছে তেমনই চলে।

```python
import unittest
from unittest.mock import Mock


def register(event, student, mailer):
    if student in event["students"]:
        return 200                      # already registered: nothing to do
    if len(event["students"]) >= event["capacity"]:
        return 409                      # full
    event["students"].append(student)
    mailer.send(to=student, subject=f"Registered for {event['title']}")
    return 201


class RegisterTests(unittest.TestCase):
    def setUp(self):
        self.event = {"title": "Robotics Fair", "capacity": 2, "students": []}
        self.mailer = Mock()            # stands in for the real e-mail service

    def test_first_registration_sends_one_email(self):
        self.assertEqual(register(self.event, "rina", self.mailer), 201)
        self.mailer.send.assert_called_once_with(to="rina", subject="Registered for Robotics Fair")

    def test_status_codes_for_each_case(self):
        cases = [("rina", 201), ("rina", 200), ("tom", 201), ("mita", 409)]
        for student, expected in cases:
            with self.subTest(student=student, expected=expected):
                self.assertEqual(register(self.event, student, self.mailer), expected)
        self.assertEqual(self.mailer.send.call_count, 2)


result = unittest.TestResult()
unittest.defaultTestLoader.loadTestsFromTestCase(RegisterTests).run(result)
print(f"tests run={result.testsRun} failures={len(result.failures)} errors={len(result.errors)}")
```

এখানে নতুন যা আছে:

* `Mock()` যেকোনো কল গ্রহণ করে এবং মনে রাখে। ফাংশনটি mailer পায় parameter হিসেবে (**dependency injection**), তাই টেস্ট একটি
  নকল দিতে পারে আর কখনো আসল ইমেইল যায় না।
* `assert_called_once_with(...)` *side effect* যাচাই করে: ঠিক একটি কল, ঠিক এই আর্গুমেন্ট দিয়ে। শূন্য কল, দুই কল বা ভুল subject
  হলে এটি ব্যর্থ হয়।
* `subTest` একটি টেস্ট method-কে case-এর টেবিলে বদলায় - নতুন, পুনরাবৃত্ত, আরেকজন ছাত্র, ভর্তি ইভেন্ট। কোনো row ব্যর্থ হলে রিপোর্ট
  সেই row-এর নাম বলে (`student='mita', expected=409`), আর বাকি row গুলোও যাচাই হয়।
* শেষ assertion পুরো টেবিল জুড়ে ইমেইল গোনে: চারটি চেষ্টা, কিন্তু শুধু দুটি `201` উত্তরই ইমেইল পাঠাতে পারে। ডুপ্লিকেট আর
  প্রত্যাখ্যাত registration চুপ থাকতে হবে।
* `setUp` প্রতিটি টেস্টকে নতুন ইভেন্ট আর নতুন mock দেয়, তাই প্রথম টেস্টে গোনা ইমেইল দ্বিতীয়টিতে ঢুকে পড়ে না। আউটপুট:
  `tests run=2 failures=0 errors=0`।

## সাধারণ ভুলগুলো

* **শুধু happy path টেস্ট করা।** production-এর বেশিরভাগ বাগ থাকে 400/401/403/404 path আর edge case-এ।
* **একে অন্যের উপর বা ক্রমের উপর নির্ভরশীল টেস্ট** (টেস্ট B টেস্ট A-তে বানানো ডেটা ব্যবহার করে)।
* `"/api/events/1/"`-এর মতো **হার্ড-কোড করা URL** - ডেটাবেসভেদে id ভিন্ন হয়; `reverse()` আর নিজে বানানো অবজেক্ট ব্যবহার করুন।
* **আসল বাইরের সার্ভিস কল করা** (SMTP, payment API) - `unittest.mock.patch` দিয়ে mock করুন বা test backend ব্যবহার করুন।
* **`time.sleep` বা আসল ঘড়ি ব্যবহার** - বরং সময় freeze করুন বা inject করুন।
* assertion ছাড়া টেস্ট দিয়ে **100% coverage-এর পেছনে ছোটা**। coverage দেখায় কী টেস্ট *হয়নি*; গুণমান প্রমাণ করে না।

## নিজে চেষ্টা করুন

সাধারণ `unittest`-এ তিনটি ছোট অনুশীলন, তাই Django ছাড়াই Playground-এ চলে। উপরের উদাহরণের যে তিন লাইন ক্লাস চালিয়ে
`tests run=...` সারাংশ প্রিন্ট করে, প্রতিটি স্ক্রিপ্ট সেগুলো দিয়ে শেষ করুন।

1. **একটি নিয়মের তিনটি টেস্ট।** `is_full(capacity, registered)` লিখুন যা কোনো আসন না থাকলে `True` রিটার্ন করে, আর তিনটি টেস্টসহ
   একটি `TestCase`: capacity-র নিচে, ঠিক capacity-তে, capacity-র উপরে।
   *প্রত্যাশিত:* `tests run=3 failures=0 errors=0`।
2. **টেস্টকে বাগ ধরতে দেখুন।** `is_full`-এ ইচ্ছা করে `>=`-কে `>` করে একই টেস্টগুলো আবার চালান।
   *প্রত্যাশিত:* `tests run=3 failures=1 errors=0` - ব্যর্থ হবে "ঠিক capacity-তে" টেস্টটি। তারপর `>=` ফিরিয়ে দিন।
3. **mock-এর কল গুনুন।** `notify(mailer, students)` লিখুন যা প্রতিটি **আলাদা** ছাত্রের জন্য একবার `mailer.send(to=student)` কল করে।
   একটি `Mock()` আর `["rina", "tom", "rina"]` দিয়ে কল করে `mailer.send.call_count` প্রিন্ট করুন।
   *প্রত্যাশিত:* `2`।

অনুশীলন 2-এর ব্যর্থতার বার্তাটি ঠিক করার আগে মন দিয়ে পড়ুন: যে টেস্টকে কখনো ব্যর্থ হতে দেখেননি, তাকে পুরোপুরি বিশ্বাস করা যায় না।

## ছোট অ্যাসাইনমেন্ট

আপনার Campus Events API-র জন্য অন্তত দশটি টেস্টসহ একটি `EventApiTests` suite লিখুন: list (anonymous), retrieve 404, create
(organizer 201, student 403, anonymous 401), validation 400, মালিকের update, অপরিচিতের delete, দুবার registration (দ্বিতীয়টি 200
দেয় আর কোনো ডুপ্লিকেট row হয় না), আর একটি query-count টেস্ট। `python manage.py test` এবং
`coverage run manage.py test && coverage report` দিয়ে চালান, আর সবচেয়ে কম cover হওয়া branch-টির জন্য একটি টেস্ট যোগ করুন।

## সারসংক্ষেপ

* Arrange, act, assert - ফেলে দেওয়ার মতো test ডেটাবেসে, টেস্টগুলোর মাঝে rollback সহ।
* `APITestCase` + `APIClient` + `reverse()` + `force_authenticate()` বেশিরভাগ API টেস্ট সামলায়।
* শুধু happy path নয়, permission, validation আর side effect টেস্ট করুন; বাইরের দুনিয়াকে mock করুন।
* গতির জন্য `setUpTestData`, performance-এর জন্য `assertNumQueries`, টিম pytest পছন্দ করলে pytest-django।
* এরপর: **security** - যে যাচাইগুলো কোনো test suite-এর ভোলা উচিত নয়।
