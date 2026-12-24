---
title: "API Testing: Status Code, Contract এবং Negative Case"
objectives:
  - API test কেন UI test এর চেয়ে দ্রুত ও স্থিতিশীল এবং pyramid এর কোথায় বসে তা ব্যাখ্যা করা।
  - একটি endpoint এর জন্য positive, negative, boundary, authentication ও authorisation test case ডিজাইন করা।
  - status code, header, body ফিল্ড, type ও business rule যাচাই করা (contract testing)।
  - পাইথনের requests + pytest দিয়ে স্বয়ংক্রিয় API test লেখা, রিকোয়েস্ট chain করা এবং ডেটা পরিষ্কার করা।
quiz:
  - question: authentication ছাড়া GET /api/students এ রিকোয়েস্ট করলে ডেটাসহ 200 আসে। এটি কী নির্দেশ করে?
    options:
      - "API ঠিকভাবে কাজ করছে"
      - "একটি security defect - contract বলে, valid token ছাড়া protected endpoint কে 401 দিতে হবে"
      - "performance সমস্যা"
      - "টেস্টটি flaky"
    explanation: negative ও security test happy path এর মতোই গুরুত্বপূর্ণ। বেনামি ব্যবহারকারীকে ডেটা দেওয়া গুরুতর বাগ।
  - question: list endpoint এর CONTRACT test এ কোন যাচাইটি থাকা উচিত?
    options:
      - "টেস্টারের ল্যাপটপে রেসপন্স 10 ms এর কম সময়ে এসেছে"
      - "JSON এ ডকুমেন্ট করা ফিল্ডগুলো সঠিক type সহ আছে, এবং totalPages মিলছে totalElements ও size এর সাথে"
      - "প্রথম শিক্ষার্থীর নাম Ayesha"
      - "সার্ভারে Java ব্যবহার হয়"
    explanation: contract test নির্দিষ্ট ডেটার উপর নির্ভর না করে গঠন, type ও invariant যাচাই করে - যেগুলোর উপর প্রতিটি client ভরসা করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রতি পেজে 20টি করে 57টি আইটেমের জন্য 3টি পেজ লাগে (20 + 20 + 17)।
  - question: "আপনার টেস্ট POST দিয়ে একজন শিক্ষার্থী তৈরি করে GET দিয়ে যাচাই করে। শেষে তাকে কেন delete করা উচিত?"
    options:
      - "টেস্ট ধীর করার জন্য"
      - "টেস্টকে স্বাধীন ও বারবার চালানোর যোগ্য হতে হয় - পড়ে থাকা ডেটা (যেমন একই email) পরের রান ফেল করাতে পারে"
      - "HTTP তে DELETE বাধ্যতামূলক"
      - "এর কোনো দরকার নেই"
    explanation: যা তৈরি করেছেন তা পরিষ্কার করুন (অথবা প্রতি রানে unique ডেটা ব্যবহার করুন), যাতে টেস্টগুলো একে অন্যের উপর বা ক্রমের উপর নির্ভর না করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: "\"7\" দেখতে সংখ্যার মতো হলেও স্ট্রিং। type যাচাই এমন contract ভাঙা ধরে ফেলে, যা মানটি প্রিন্ট করলে হয়তো চোখে পড়ত না।"
  - question: সাধারণ USER role এর একজন logged-in ব্যবহারকারী এমন endpoint কল করলেন যা শুধু ADMIN ব্যবহার করতে পারেন। API এর কী রিটার্ন করা উচিত?
    options: ["200", "401", "403", "404 ই একমাত্র সঠিক উত্তর"]
    explanation: 401 মানে কলকারী authenticated নন। এখানে কলকারী পরিচিত কিন্তু তার অনুমতি নেই, সেটি 403।
exercise:
  prompt: >
    একটি কাল্পনিক API রেসপন্সের জন্য `check_student(response)` সম্পূর্ণ করুন। ব্যর্থ যাচাইগুলোর একটি list রিটার্ন করুন:
    status হতে হবে 200, body তে থাকতে হবে পূর্ণসংখ্যার `id`, "@" সহ একটি `email` এবং 1 থেকে 12 এর মধ্যে `grade`।
  hint: "status ভুল হলে আগেই রিটার্ন করুন। isinstance(body.get('id'), int), '@' in str(body.get('email', '')), এবং 1 <= grade <= 12 ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

আধুনিক অ্যাপ্লিকেশন API র উপর দাঁড়িয়ে থাকে: ওয়েব অ্যাপ, মোবাইল অ্যাপ এবং পার্টনার সিস্টেম সবাই একই endpoint কল করে।
API স্তরে টেস্ট করলে বেশিরভাগ business-logic defect ধরা পড়ে, browser চালানোর ধীরগতি আর ভঙ্গুরতা **ছাড়াই**। একটি API test
চলে কয়েক মিলিসেকেন্ডে, কোনো বাটন সরে গেলেও ভাঙে না, আর UI যা লুকিয়ে রাখে তা-ও যাচাই করতে পারে - যেমন একজন সাধারণ
ব্যবহারকারী সরাসরি endpoint কল করে রেকর্ড মুছতে পারেন কিনা। QA ইঞ্জিনিয়ারদের জন্য API testing এ দক্ষতা চাকরির বাজারে
সবচেয়ে মূল্যবান দক্ষতাগুলোর একটি।

## সহজ ব্যাখ্যা

একটি API test একটি HTTP রিকোয়েস্ট পাঠায় এবং রেসপন্স যাচাই করে। রিকোয়েস্টে থাকে **method** (GET, POST, PUT, PATCH,
DELETE), path ও query parameter সহ **URL**, **header** (যেমন `Authorization: Bearer <token>` ও `Content-Type`) এবং ঐচ্ছিক
**JSON body**। রেসপন্সে থাকে **status code**, header এবং body।

কী কী যাচাই করবেন:

| যাচাই | উদাহরণ |
|---|---|
| Status code | তৈরি হলে 201, ভুল ইনপুটে 400, token ছাড়া 401, ভুল role এ 403, না থাকলে 404, duplicate এ 409 |
| Body ফিল্ড ও type | `id` পূর্ণসংখ্যা, `email` স্ট্রিং, `createdAt` ISO তারিখ |
| Business rule | `grade` 1 থেকে 12 এর মধ্যে; paged ফলাফল কখনো `size` ছাড়ায় না |
| Consistency | POST এর পর GET একই ডেটা দেয়; DELETE এর পর GET দেয় 404 |
| Header | `Content-Type: application/json`, তৈরির পর একটি `Location` header |
| Non-functional | সম্মত সীমার ভেতরে response time, error body তে কোনো stack trace নেই |

আপনার আগে থেকে জানা কৌশলগুলো দিয়ে প্রতি endpoint এর test case ডিজাইন করুন:

* **Positive**: valid ইনপুট -> সফল।
* **Negative**: প্রয়োজনীয় ফিল্ড বাদ, ভুল type, ভুল ফরম্যাট, অজানা id।
* **Boundary**: ফিল্ডের দৈর্ঘ্য (1 ও 50 অক্ষর, তারপর 0 ও 51), সংখ্যার range (grade 1/12, তারপর 0/13)।
* **Auth**: token নেই, মেয়াদোত্তীর্ণ/ভুয়া token (401); valid token কিন্তু যথেষ্ট role নেই (403)।
* **State**: duplicate (409), দুবার delete করা, মুছে ফেলা রেকর্ড update করা।

**Contract testing** যাচাই করে রেসপন্সগুলো ডকুমেন্ট করা গঠনের (API contract বা OpenAPI specification) সাথে মেলে কিনা,
যাতে backend বদলালে frontend ও অন্যান্য consumer ভেঙে না পড়ে।

## বাস্তব জীবনের উপমা

API টেস্ট করা হলো vending machine কে মানুষের ব্যবহার দেখে নয়, সরাসরি তার coin slot আর বাটন দিয়ে পরীক্ষা করার মতো।
আপনি ঠিক ভাংতি দেন, কম টাকা দেন, বিদেশি কয়েন দেন, ফুরিয়ে যাওয়া পণ্যের বাটন চাপেন, একসাথে দুটি বাটন চাপেন - তারপর
দেখেন ঠিক কী বের হলো: সঠিক নাশতা, সঠিক ভাংতি, পরিষ্কার বার্তা। লজিক ঠিক আছে কিনা জানতে মেশিনের সামনের কাচ (UI) লাগে
না।

## কোড উদাহরণ

একাডেমির Student Management API র (দেখুন `starter-projects/API_CONTRACT.md`) জন্য `requests` ও `pytest` দিয়ে লেখা API
test। এগুলোর একটি চালু backend দরকার, তাই ব্লকটি `norun`; `http://localhost:8000` এর বিরুদ্ধে `pytest -v` দিয়ে চালান।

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

## ধাপে ধাপে বিশ্লেষণ

1. `login` একবার token নেয়; `scope="session"` দেওয়া fixture গুলো প্রতিটি টেস্টে সেটি পুনরায় ব্যবহার করে, ফলে suite দ্রুত
   থাকে।
2. `new_student` **unique** test data (র‍্যান্ডম email) তৈরি করে এবং টেস্ট শেষে মুছে ফেলে - `yield` setup কে teardown থেকে
   আলাদা করে। টেস্টগুলো কখনো অন্য টেস্টের ফেলে যাওয়া ডেটার উপর নির্ভর করে না।
3. `test_list_requires_token` একটি negative security test: token না থাকলে অবশ্যই 401।
4. `test_create_then_read` দুটি endpoint এর মধ্যে consistency যাচাই করে।
5. `test_normal_user_cannot_delete` যাচাই করে **authorisation** - UI তে বাটন লুকানো যথেষ্ট নয়; API কেই প্রত্যাখ্যান করতে
   হবে।
6. `parametrize` একটি টেস্টকে চারটি boundary test এ (0, 1, 12, 13) পরিণত করে এবং দেখে validation error ফিল্ডটির নাম বলছে
   কিনা।
7. `test_page_contract` নির্দিষ্ট কোনো শিক্ষার্থীর উপর নির্ভর না করে paged রেসপন্সের গঠন ও invariant যাচাই করে।
8. প্রতিটি রিকোয়েস্টে `timeout` আছে, তাই সার্ভার আটকে গেলে pipeline জমে না থেকে টেস্টটি ফেল করে।

## আরেকটি উদাহরণ

pytest suite এর একটি চালু backend লাগে। **state** সংক্রান্ত case গুলো আলাদা করে বোঝার জন্য এখানে `/api/students` এর একটি
ছোট in-memory বিকল্প এবং পরপর কয়েকটি কল দেওয়া হলো, যার প্রতিটি ধাপ আগের ঘটনার উপর নির্ভরশীল। টিম ঠিক করেছে, নেই এমন
রেকর্ড delete করলে 404 আসবে।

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

এখানে নতুন যা আছে:

* **state sequence** অবস্থার পরিবর্তন টেস্ট করে: একই কল (`delete`) দ্বিতীয়বার ভিন্ন উত্তর দিতে হবে।
* প্রতিটি কল `lambda` তে মোড়ানো, তাই list বানানোর সময় নয়, লুপের ভেতরে ক্রমানুসারে চলে।
* পাঁচটি ধাপ পাস করে এবং শেষ লাইনটি `FAIL  delete again       expected=404 actual=204`।
* defect টি হলো `delete` রেকর্ড আছে কিনা যাচাই না করেই সফল বলে জানায়। প্রতিটি মেথড আলাদাভাবে একবার করে টেস্ট করলে এটি
  ধরা পড়ত না।

## সাধারণ ভুলগুলো

* **শুধু happy path টেস্ট করা।** বেশিরভাগ API defect লুকিয়ে থাকে validation, auth আর state পরিবর্তনে।
* **শুধু status code যাচাই করা।** ভুল body সহ 200 ও একটি বাগ।
* **hard-code করা id ও ডেটা**, যা শুধু একজন টেস্টারের ডেটাবেসে আছে। যা দরকার নিজে তৈরি করুন এবং পরিষ্কার করুন।
* **ক্রমনির্ভর টেস্ট** - টেস্ট A আগে চললেই কেবল টেস্ট B পাস করে। প্রতিটি টেস্টকে নিজের পায়ে দাঁড়াতে হবে।
* **403 আর 401 এর পার্থক্য উপেক্ষা করা।** দুটোর অর্থ আলাদা; দুটোই যাচাই করুন।
* **গোপন তথ্য log করা।** টেস্ট আউটপুটে token বা password প্রিন্ট করবেন না, সেগুলো CI log এ থেকে যায়।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন।

1. **status বাছুন।** (ক) token ছাড়া রিকোয়েস্ট; (খ) সাধারণ ব্যবহারকারী DELETE কল করলেন; (গ) admin হিসেবে id 9999 এর GET;
   (ঘ) আগে থেকেই থাকা email দিয়ে POST। *প্রত্যাশিত:* `401`, `403`, `404`, `409`।
2. **নামের boundary।** `firstName` এ 1 থেকে 50 অক্ষর থাকতে হবে। চারটি দৈর্ঘ্য এবং প্রতিটি POST এর status লিখুন।
   *প্রত্যাশিত:* 0 -> 400, 1 -> 201, 50 -> 201, 51 -> 400।
3. **fake টি ঠিক করুন।** id না থাকলে `delete` যেন 404 দেয়, তারপর শেষে একটি ধাপ যোগ করুন যা আবার `rina@example.org` তৈরি
   করে 201 প্রত্যাশা করে। *প্রত্যাশিত:* সাতটি `PASS` লাইন।

প্রতিটি endpoint এর জন্য নিজেকে জিজ্ঞেস করুন, একই রিকোয়েস্ট দুবার পাঠালে কী হওয়া উচিত।

## ছোট অ্যাসাইনমেন্ট

Postman বা `requests` ব্যবহার করে API contract অনুযায়ী `POST /api/students` এবং `POST /api/students/{id}/enrollments` এর
জন্য অন্তত 15টি case এর একটি test plan লিখুন: positive, negative, boundary (নামের দৈর্ঘ্য 1/50/51), authentication,
authorisation এবং duplicate case (409)। যেকোনো একটি starter backend এর বিরুদ্ধে pytest দিয়ে তার পাঁচটি automate করুন, আর
নিশ্চিত করুন প্রতিটি টেস্ট নিজের ডেটা নিজে পরিষ্কার করে।

## সারসংক্ষেপ

* API test দ্রুত, স্থিতিশীল, এবং এমন business-logic ও security defect ধরে যা UI test এর চোখ এড়ায়।
* status, body ফিল্ড ও type, business rule, endpoint গুলোর মধ্যে consistency এবং header যাচাই করুন।
* প্রতিটি endpoint এর জন্য positive, negative, boundary, auth (401/403) ও state (404/409) case ডিজাইন করুন।
* contract test নির্দিষ্ট ডেটা নয়, গঠন ও invariant যাচাই করে consumer দের রক্ষা করে।
* টেস্টগুলো স্বাধীন রাখুন: unique ডেটা, cleanup, timeout, আর log এ কোনো গোপন তথ্য নয়।
