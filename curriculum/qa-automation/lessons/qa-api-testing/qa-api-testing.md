---
id: qa-api-testing
title: "API Testing: Status Codes, Contracts and Negative Cases"
module: qa-api-testing
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [qa-test-design]
objectives:
  - Explain why API tests are faster and more stable than UI tests and where they sit in the pyramid.
  - Design positive, negative, boundary, authentication and authorisation test cases for an endpoint.
  - Assert on status codes, headers, body fields, types and business rules (contract testing).
  - Write automated API tests with Python's requests + pytest, chaining requests and cleaning up data.
challenges: [qa-api-testing-ch-page-contract]
projects: [qa-api-test-suite]
quiz:
  - type: choice
    question: An unauthenticated request to GET /api/students returns 200 with data. What does that indicate?
    options:
      - "The API works correctly"
      - "A security defect - the contract says protected endpoints must return 401 without a valid token"
      - "A performance problem"
      - "The test is flaky"
    answer: 1
    explanation: Negative and security tests are as important as happy paths. Data returned to an anonymous user is a serious bug.
  - type: choice
    question: Which check belongs in a CONTRACT test for a list endpoint?
    options:
      - "The response took less than 10 ms on the tester's laptop"
      - "The JSON has the documented fields with the right types, and totalPages is consistent with totalElements and size"
      - "The first student's name is Ayesha"
      - "The server uses Java"
    answer: 1
    explanation: Contract tests check shape, types and invariants - things every client relies on - without depending on specific data.
  - type: output
    question: What does this print?
    code: |
      import math
      total_elements, size = 57, 20
      print(math.ceil(total_elements / size))
    answer: "3"
    explanation: 57 items at 20 per page need 3 pages (20 + 20 + 17).
  - type: choice
    question: "Your test creates a student via POST and then checks it with GET. Why should it also delete the student at the end?"
    options:
      - "To make the test slower"
      - "Tests must be independent and repeatable - leftover data (like a duplicate email) can make the next run fail"
      - "DELETE is required by HTTP"
      - "It is not needed"
    answer: 1
    explanation: Clean up what you create (or use unique data per run) so tests do not depend on each other or on order.
  - type: output
    question: What does this print?
    code: |
      body = {"id": "7", "grade": 9}
      print(isinstance(body["id"], int), isinstance(body["grade"], int))
    answer: "False True"
    explanation: "\"7\" is a string although it looks like a number. A type check catches a contract break that printing the value might hide."
  - type: choice
    question: A logged-in user with the normal USER role calls an endpoint that only ADMIN may use. What should the API return?
    options: ["200", "401", "403", "404 is the only correct answer"]
    answer: 2
    explanation: 401 means the caller is not authenticated. Here the caller is known but not allowed, which is 403.
exercise:
  prompt: >
    Complete `check_student(response)` for a simulated API response. Return a list of failed checks: status must be
    200, the body must contain an integer `id`, an `email` containing "@", and a `grade` from 1 to 12.
  language: python
  starter: |
    def check_student(response):
        failures = []
        # TODO: status, id type, email format, grade range
        return failures

    ok = {"status": 200, "json": {"id": 7, "email": "ayesha@example.org", "grade": 9}}
    broken = {"status": 200, "json": {"id": "7", "email": "ayesha.example.org", "grade": 13}}
    not_found = {"status": 404, "json": {"message": "Student 99 not found"}}
    for r in (ok, broken, not_found):
        print(check_student(r))
  expectedOutput: |
    []
    ['id is not an integer', 'email is invalid', 'grade out of range']
    ['expected status 200, got 404']
  hint: "Return early when the status is wrong. Use isinstance(body.get('id'), int), '@' in str(body.get('email', '')), and 1 <= grade <= 12."
  solution: |
    def check_student(response):
        failures = []
        if response["status"] != 200:
            return [f"expected status 200, got {response['status']}"]
        body = response["json"]
        if not isinstance(body.get("id"), int):
            failures.append("id is not an integer")
        if "@" not in str(body.get("email", "")):
            failures.append("email is invalid")
        grade = body.get("grade")
        if not isinstance(grade, int) or not 1 <= grade <= 12:
            failures.append("grade out of range")
        return failures

    ok = {"status": 200, "json": {"id": 7, "email": "ayesha@example.org", "grade": 9}}
    broken = {"status": 200, "json": {"id": "7", "email": "ayesha.example.org", "grade": 13}}
    not_found = {"status": 404, "json": {"message": "Student 99 not found"}}
    for r in (ok, broken, not_found):
        print(check_student(r))
---

## Why it matters

Modern applications are built on APIs: the web app, the mobile app and partner systems all call the same endpoints.
Testing at the API level finds most business-logic defects **without** the slowness and fragility of driving a browser.
An API test runs in milliseconds, does not break when a button moves, and can check things the UI hides - like whether
a normal user can delete records by calling the endpoint directly. For QA engineers, strong API testing is one of the
most valued skills on the job market.

## The simple explanation

An API test sends an HTTP request and checks the response. A request has a **method** (GET, POST, PUT, PATCH, DELETE),
a **URL** with path and query parameters, **headers** (such as `Authorization: Bearer <token>` and `Content-Type`) and
an optional **JSON body**. A response has a **status code**, headers and a body.

What to check:

| Check | Example |
|---|---|
| Status code | 201 after create, 400 for invalid input, 401 without token, 403 for wrong role, 404 missing, 409 duplicate |
| Body fields and types | `id` is an integer, `email` is a string, `createdAt` is an ISO date |
| Business rules | `grade` between 1 and 12; paged results never exceed `size` |
| Consistency | after POST, GET returns the same data; after DELETE, GET returns 404 |
| Headers | `Content-Type: application/json`, a `Location` header after create |
| Non-functional | response time within an agreed limit, no stack traces in error bodies |

Design test cases per endpoint with the techniques you already know:

* **Positive**: valid input -> success.
* **Negative**: missing required fields, wrong types, invalid formats, unknown ids.
* **Boundary**: field lengths (1 and 50 characters, then 0 and 51), numeric ranges (grade 1/12, then 0/13).
* **Auth**: no token, expired/garbage token (401); valid token with insufficient role (403).
* **State**: duplicates (409), deleting twice, updating a deleted record.

**Contract testing** checks that responses match the documented shape (the API contract or OpenAPI specification), so
frontends and other consumers do not break when the backend changes.

## Real-world analogy

Testing an API is like testing a vending machine through its coin slot and buttons instead of watching people use it.
You insert exact change, too little money, a foreign coin, press a sold-out button, press two buttons at once - and
check exactly what comes out: the right snack, the right change, a clear message. You do not need the machine's glass
front (the UI) to know whether its logic is right.

## Code example

API tests for the academy's Student Management API (see `starter-projects/API_CONTRACT.md`) with `requests` and `pytest`.
They need a running backend, so the block is `norun`; run it with `pytest -v` against `http://localhost:8000`.

```python norun
import uuid
import pytest
import requests

BASE = "http://localhost:8000"

def login(username, password):
    r = requests.post(f"{BASE}/api/auth/login", json={"username": username, "password": password}, timeout=10)
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['accessToken']}"}

@pytest.fixture(scope="session")
def admin():
    return login("admin", "admin12345")

@pytest.fixture(scope="session")
def student_user():
    return login("student", "student12345")

@pytest.fixture
def new_student(admin):
    payload = {"firstName": "Test", "lastName": "Student", "email": f"t-{uuid.uuid4().hex[:8]}@example.org",
               "dateOfBirth": "2010-05-01", "grade": 8}
    r = requests.post(f"{BASE}/api/students", json=payload, headers=admin, timeout=10)
    assert r.status_code == 201, r.text
    created = r.json()
    yield created
    requests.delete(f"{BASE}/api/students/{created['id']}", headers=admin, timeout=10)   # clean up

def test_list_requires_token():
    assert requests.get(f"{BASE}/api/students", timeout=10).status_code == 401

def test_create_then_read(admin, new_student):
    r = requests.get(f"{BASE}/api/students/{new_student['id']}", headers=admin, timeout=10)
    assert r.status_code == 200
    assert r.json()["email"] == new_student["email"]

def test_normal_user_cannot_delete(student_user, new_student):
    r = requests.delete(f"{BASE}/api/students/{new_student['id']}", headers=student_user, timeout=10)
    assert r.status_code == 403

@pytest.mark.parametrize("grade, expected", [(0, 400), (1, 201), (12, 201), (13, 400)])
def test_grade_boundaries(admin, grade, expected):
    payload = {"firstName": "B", "lastName": "V", "email": f"g{grade}-{uuid.uuid4().hex[:6]}@example.org",
               "dateOfBirth": "2010-01-01", "grade": grade}
    r = requests.post(f"{BASE}/api/students", json=payload, headers=admin, timeout=10)
    assert r.status_code == expected, r.text
    if r.status_code == 201:
        requests.delete(f"{BASE}/api/students/{r.json()['id']}", headers=admin, timeout=10)
    else:
        assert "grade" in r.json().get("fieldErrors", {})

def test_page_contract(admin):
    body = requests.get(f"{BASE}/api/students?page=0&size=5", headers=admin, timeout=10).json()
    assert set(body) >= {"content", "page", "size", "totalElements", "totalPages"}
    assert len(body["content"]) <= body["size"]
    assert body["totalPages"] == -(-body["totalElements"] // body["size"])   # ceiling division
```

## Step-by-step walkthrough

1. `login` gets a token once; fixtures with `scope="session"` reuse it for every test, keeping the suite fast.
2. `new_student` creates **unique** test data (a random email) and deletes it after the test - `yield` splits setup from
   teardown. Tests never depend on leftovers from other tests.
3. `test_list_requires_token` is a negative security test: no token must mean 401.
4. `test_create_then_read` checks consistency between two endpoints.
5. `test_normal_user_cannot_delete` checks **authorisation** - hiding a button in the UI is not enough; the API must refuse.
6. `parametrize` turns one test into four boundary tests (0, 1, 12, 13) and checks that validation errors name the field.
7. `test_page_contract` checks the paged response's shape and its invariants without depending on specific students.
8. Every request has a `timeout`, so a hanging server fails the test instead of freezing the pipeline.

## Another worked example

The pytest suite needs a running backend. To study **state** cases on their own, here is a tiny in-memory stand-in for
`/api/students` and a sequence of calls in which every step depends on what happened before. The team has agreed that
deleting a record that does not exist returns 404.

```python
class FakeApi:
    """An in-memory stand-in for /api/students; each method returns a status code."""

    def __init__(self):
        self.students = {}
        self.next_id = 1

    def post(self, email):
        if email in self.students.values():
            return 409
        self.students[self.next_id] = email
        self.next_id += 1
        return 201

    def get(self, student_id):
        return 200 if student_id in self.students else 404

    def delete(self, student_id):
        self.students.pop(student_id, None)
        return 204

api = FakeApi()
steps = [
    ("create",            lambda: api.post("rina@example.org"), 201),
    ("duplicate email",   lambda: api.post("rina@example.org"), 409),
    ("read it back",      lambda: api.get(1),                   200),
    ("delete",            lambda: api.delete(1),                204),
    ("read after delete", lambda: api.get(1),                   404),
    ("delete again",      lambda: api.delete(1),                404),
]
for name, call, expected in steps:
    actual = call()
    print(f"{'PASS' if actual == expected else 'FAIL'}  {name:18} expected={expected} actual={actual}")
```

What is new here:

* A **state sequence** tests transitions: the same call (`delete`) must answer differently the second time.
* Each call is wrapped in a `lambda`, so it runs inside the loop, in order, and not while the list is being built.
* Five steps pass and the last line is `FAIL  delete again       expected=404 actual=204`.
* The defect is that `delete` reports success without checking that the record exists. Testing each method once,
  separately, would not have revealed it.

## Common mistakes

* **Only testing happy paths.** Most API defects hide in validation, auth and state transitions.
* **Asserting only the status code.** A 200 with the wrong body is still a bug.
* **Hard-coded ids and data** that exist only on one tester's database. Create what you need and clean it up.
* **Order-dependent tests** - test B only passes if test A ran first. Each test must stand alone.
* **Ignoring 403 vs 401.** They mean different things; check both.
* **Logging secrets.** Do not print tokens or passwords in test output that ends up in CI logs.

## Try it yourself

Three exercises.

1. **Choose the status.** (a) A request with no token; (b) a normal user calls DELETE; (c) GET for id 9999 as admin;
   (d) POST with an email that already exists. *Expected:* `401`, `403`, `404`, `409`.
2. **Name boundaries.** `firstName` must have 1 to 50 characters. List four lengths and the status for each POST.
   *Expected:* 0 -> 400, 1 -> 201, 50 -> 201, 51 -> 400.
3. **Fix the fake.** Make `delete` return 404 for a missing id, then add a last step that creates
   `rina@example.org` again and expects 201. *Expected:* seven `PASS` lines.

For every endpoint, ask what should happen when the same request is sent twice.

## Mini assignment

Using Postman or `requests`, write a test plan of at least 15 cases for `POST /api/students` and
`POST /api/students/{id}/enrollments` from the API contract: positive, negative, boundary (name lengths 1/50/51),
authentication, authorisation and duplicate cases (409). Automate five of them with pytest against one of the starter
backends, making sure every test cleans up its own data.

## Summary

* API tests are fast, stable and find business-logic and security defects that UI tests miss.
* Check status, body fields and types, business rules, consistency across endpoints and headers.
* Design positive, negative, boundary, auth (401/403) and state (404/409) cases for each endpoint.
* Contract tests protect consumers by checking shape and invariants, not specific data.
* Keep tests independent: unique data, cleanup, timeouts, no secrets in logs.
