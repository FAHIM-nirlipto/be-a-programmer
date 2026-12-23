---
id: dj-testing
title: "Testing Django and DRF APIs"
module: dj-testing
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [dj-redis]
objectives:
  - Explain what unit, integration and end-to-end tests are and what Django's test runner does with the database.
  - Write API tests with APITestCase, APIClient, reverse() and force_authenticate.
  - Test permissions, validation errors, query counts and side effects (e-mail, tasks) without real services.
  - Run the same tests with pytest-django and measure coverage.
challenges: [dj-testing-ch-predict-test-run]
quiz:
  - type: choice
    question: What does Django's test runner do with your database when you run python manage.py test?
    options:
      - "Uses your development database and deletes everything afterwards"
      - "Creates a separate test database, runs migrations, and wraps each TestCase test in a transaction that is rolled back"
      - "Uses an in-memory JSON file"
      - "Does not touch any database"
    answer: 1
    explanation: Tests run against a throwaway test_<name> database; TestCase rolls back after each test so tests are isolated.
  - type: choice
    question: Which call logs a user in for an APIClient test without going through the JWT endpoint?
    options:
      - "self.client.login_jwt(user)"
      - "self.client.force_authenticate(user=user)"
      - "self.client.credentials(user=user)"
      - "request.user = user"
    answer: 1
    explanation: force_authenticate bypasses authentication classes. Use credentials(HTTP_AUTHORIZATION="Bearer ...") when you want to test the token flow itself.
  - type: output
    question: unittest runs setUp before every test. How many times is "setUp" printed?
    code: |
      import unittest
      class T(unittest.TestCase):
          def setUp(self):
              print("setUp")
          def test_a(self): pass
          def test_b(self): pass
          def helper(self): pass
      unittest.defaultTestLoader.loadTestsFromTestCase(T).run(unittest.TestResult())
    answer: |
      setUp
      setUp
    explanation: Only methods whose names start with test are tests; setUp runs once before each of the two tests.
  - type: choice
    question: Why use setUpTestData instead of setUp for creating a venue and ten events?
    options:
      - "setUpTestData runs once per TestCase class, so expensive fixtures are created once and each test still gets a rolled-back copy"
      - "setUp cannot create models"
      - "setUpTestData skips migrations"
      - "There is no difference"
    answer: 0
    explanation: setUpTestData runs once inside a class-level transaction; Django restores the data for every test, which makes large suites much faster.
  - type: output
    question: unittest runs the tests of a class in alphabetical order. What does this print?
    code: |
      import unittest
      class T(unittest.TestCase):
          def setUp(self):
              self.cart = []
          def test_a_add(self):
              self.cart.append("ticket")
              print("a", len(self.cart))
          def test_b_empty(self):
              print("b", len(self.cart))
      unittest.defaultTestLoader.loadTestsFromTestCase(T).run(unittest.TestResult())
    answer: |
      a 1
      b 0
    explanation: setUp runs before every test and builds a fresh cart, so the ticket added in test_a_add is gone when test_b_empty runs. That isolation is what lets tests run in any order.
  - type: choice
    question: A test for "a student cannot delete an event" only asserts that the response status is 403. What important check is missing?
    options:
      - "That the response time is below 100 ms"
      - "That the event still exists in the database - a view could return 403 and still have deleted the row"
      - "That the student has a valid e-mail address"
      - "Nothing; the status code proves the behaviour"
    answer: 1
    explanation: A status code is only what the API says; the effect is what it did. Good API tests assert both, for example Event.objects.filter(pk=...).exists() after the forbidden delete.
exercise:
  prompt: >
    The three unit tests describe the seat rules of the Campus Events API. One test fails because `seats_left`
    returns a negative number for an overbooked event. Fix the function (not the tests) so the summary reports no
    failures.
  language: python
  starter: |
    import unittest

    def seats_left(capacity, registered):
        return capacity - registered

    class SeatsLeftTests(unittest.TestCase):
        def test_empty_event(self):
            self.assertEqual(seats_left(40, 0), 40)

        def test_some_registered(self):
            self.assertEqual(seats_left(40, 15), 25)

        def test_overbooked_is_never_negative(self):
            self.assertEqual(seats_left(40, 45), 0)

    result = unittest.TestResult()
    unittest.defaultTestLoader.loadTestsFromTestCase(SeatsLeftTests).run(result)
    print(f"tests run={result.testsRun} failures={len(result.failures)} errors={len(result.errors)}")
  expectedOutput: |
    tests run=3 failures=0 errors=0
  hint: The result must never go below zero - max() is your friend.
  solution: |
    import unittest

    def seats_left(capacity, registered):
        return max(0, capacity - registered)

    class SeatsLeftTests(unittest.TestCase):
        def test_empty_event(self):
            self.assertEqual(seats_left(40, 0), 40)

        def test_some_registered(self):
            self.assertEqual(seats_left(40, 15), 25)

        def test_overbooked_is_never_negative(self):
            self.assertEqual(seats_left(40, 45), 0)

    result = unittest.TestResult()
    unittest.defaultTestLoader.loadTestsFromTestCase(SeatsLeftTests).run(result)
    print(f"tests run={result.testsRun} failures={len(result.failures)} errors={len(result.errors)}")
---

## Why it matters

The Campus Events API now has serializers, permissions, JWT, filters, caching and background jobs. Every change -
a new field, a refactored queryset, a Django upgrade - can silently break one of them. Clicking through the browsable
API after each change does not scale, and it never checks "a student cannot delete someone else's event". Automated
tests do, in seconds, on every commit.

Employers read your tests before your features: a repository with meaningful API tests signals that you can be
trusted with production code. They are also the safety net that makes refactoring (and performance work) possible.

## The simple explanation

A test is a small program that **arranges** some data, **acts** (calls the code) and **asserts** the result.

| Kind | Scope | Example |
|---|---|---|
| Unit | one function or class | `seats_left(40, 45) == 0` |
| Integration / API | URL -> view -> serializer -> DB | `POST /api/events/` returns 201 and creates a row |
| End-to-end | real browser or client | Playwright clicking through the React app |

Django's test tools:

* `python manage.py test` finds `test*.py` files, creates a **test database**, runs migrations and runs the tests.
* `django.test.TestCase` wraps every test in a transaction that is rolled back, so tests cannot affect each other.
* DRF's `APITestCase` is a `TestCase` whose `self.client` is an `APIClient` that speaks JSON and supports
  `force_authenticate()` and `credentials()`.
* `reverse("event-list")` builds URLs from route names, so tests survive URL changes.

## Real-world analogy

Tests are the **pre-flight checklist** pilots run before every take-off. The checklist does not assume the plane is
fine because it was fine yesterday; it checks flaps, fuel and instruments in a fixed order, every time, in minutes.
Each item is small and specific ("flaps move to 15 degrees"), and a failed item stops the flight before passengers
are in danger - just as a failed test stops a deployment before users are affected.

## Visual explanation

```text
 manage.py test
   |- create test_campus database, run migrations
   |- for each TestCase class:
   |     setUpTestData()  (once)
   |     for each test_*:
   |         BEGIN; setUp(); test_...(); tearDown(); ROLLBACK
   |- destroy test database
   '- report: Ran 42 tests ... OK  /  FAILED (failures=1)
```

## Code example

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

The same style with **pytest-django** (`pip install pytest pytest-django`, and `pytest.ini` with
`DJANGO_SETTINGS_MODULE = config.settings_test`):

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

## Step-by-step walkthrough

1. `setUpTestData` creates shared fixtures once per class; each test gets a fresh, rolled-back view of them.
2. `force_authenticate(user=...)` skips JWT so permission tests stay short; a separate test should exercise the real
   token endpoint with `self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")`.
3. Assert both the **status code** and the **effect**: the 403 test also checks the event still exists.
4. `response.data` is the Python data before rendering - easier to inspect than `response.json()`.
5. Validation tests assert the *field* in the error dict, which documents the contract for frontend developers.
6. `captureOnCommitCallbacks(execute=True)` runs `transaction.on_commit` callbacks inside `TestCase`; with the
   locmem e-mail backend Django uses in tests, sent messages land in `mail.outbox`. Celery tasks run inline with
   `CELERY_TASK_ALWAYS_EAGER = True` in test settings.
7. `assertNumQueries` locks in the N+1 fix from Database Optimization.
8. The pytest example asserts 401 because the project uses JWT authentication - with session-only auth it would be
   403 (see API Permissions).

## Another worked example

The API tests above need Django and a database. The rule behind the `register` endpoint, however, can be tested as
plain Python - and that is where two more tools shine: a **mock** that stands in for the e-mail service, and
`subTest`, which checks a whole table of cases in one test. This block runs as it is.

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

What is new here:

* `Mock()` accepts any call and remembers it. The function receives the mailer as a parameter (**dependency
  injection**), so the test can pass a fake one and no real e-mail is ever sent.
* `assert_called_once_with(...)` checks the *side effect*: exactly one call, with exactly these arguments. It fails
  for zero calls, two calls or a wrong subject.
* `subTest` turns one test method into a table of cases - new, repeated, another student, full event. If one row
  fails, the report names that row (`student='mita', expected=409`) and the other rows are still checked.
* The last assertion counts e-mails across the whole table: four attempts, but only the two `201` answers may send
  one. The duplicate and the rejected registration must stay silent.
* `setUp` gives every test a new event and a new mock, so the e-mail counted in the first test does not leak into
  the second. Output: `tests run=2 failures=0 errors=0`.

## Common mistakes

* **Testing only the happy path.** Most production bugs live in 400/401/403/404 paths and edge cases.
* **Tests that depend on each other or on order** (test B uses data created in test A).
* **Hard-coded URLs** like `"/api/events/1/"` - ids differ between databases; use `reverse()` and created objects.
* **Calling real external services** (SMTP, payment APIs) - mock them with `unittest.mock.patch` or use test backends.
* **Using `time.sleep` or the real clock** - freeze or inject time instead.
* **Chasing 100% coverage** with assertion-free tests. Coverage shows what is *not* tested; it does not prove quality.

## Try it yourself

Three short drills in plain `unittest`, so they run in the Playground without Django. Finish each script with the
three lines from the example above that run the class and print the `tests run=...` summary.

1. **Three tests for one rule.** Write `is_full(capacity, registered)` that returns `True` when no seat is left,
   and a `TestCase` with three tests: below capacity, exactly at capacity, above capacity.
   *Expected:* `tests run=3 failures=0 errors=0`.
2. **Watch a test catch a bug.** In `is_full`, change `>=` to `>` on purpose and run the same tests again.
   *Expected:* `tests run=3 failures=1 errors=0` - the "exactly at capacity" test is the one that fails. Then put
   the `>=` back.
3. **Count the calls on a mock.** Write `notify(mailer, students)` that calls `mailer.send(to=student)` once for
   every **different** student. Call it with a `Mock()` and `["rina", "tom", "rina"]`, then print
   `mailer.send.call_count`. *Expected:* `2`.

Read the failure in drill 2 carefully before you fix it: a test you have never seen fail is a test you cannot fully
trust.

## Mini assignment

Write an `EventApiTests` suite for your Campus Events API with at least ten tests: list (anonymous), retrieve 404,
create (organiser 201, student 403, anonymous 401), validation 400, update by owner, delete by stranger, registration
twice (second returns 200 and no duplicate row), and a query-count test. Run it with `python manage.py test` and with
`coverage run manage.py test && coverage report`, and add one test for the least-covered branch.

## Summary

* Arrange, act, assert - in a throwaway test database with rollback between tests.
* `APITestCase` + `APIClient` + `reverse()` + `force_authenticate()` cover most API tests.
* Test permissions, validation and side effects, not only the happy path; mock the outside world.
* `setUpTestData` for speed, `assertNumQueries` for performance, pytest-django if your team prefers pytest.
* Next: **security** - the checks no test suite should forget.
