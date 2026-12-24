---
title: "Spring Boot বনাম Django: একটি URL থেকে আপনার কোড পর্যন্ত"
objectives:
  - সাধারণ কোড যা করে না, এমন কী কী কাজ একটি backend framework আপনার হয়ে করে দেয় তা ব্যাখ্যা করা।
  - Spring Boot 3.5 (annotation) এবং Django + DRF (urls.py ও view) দুটিতেই একটি URL কে তার handler এর সাথে যুক্ত করা।
  - Bean Validation সহ Spring এর request/response DTO এর সাথে DRF serializer এর তুলনা করা।
  - DispatcherServlet অথবা Django এর middleware ও URL resolver এর ভেতর দিয়ে একটি রিকোয়েস্টের পথ অনুসরণ করা।
quiz:
  - question: Spring Boot এ কোন জিনিসটি `GET /api/students/7` কে একটি জাভা মেথডের সাথে যুক্ত করে?
    options:
      - "একটি urls.py ফাইল"
      - "ক্লাসের উপর @RestController এবং মেথডের উপর @GetMapping(\"/{id}\"), সাথে @RequestMapping(\"/api/students\") prefix"
      - "মেথডটির নাম অবশ্যই getApiStudents7 হতে হবে"
      - "main() এ আপনার লেখা একটি switch স্টেটমেন্ট"
    explanation: "Spring চালু হওয়ার সময় annotation দেওয়া controller গুলো স্ক্যান করে এবং @RequestMapping/@GetMapping থেকে একটি routing table বানায়; @PathVariable {id} অংশটিকে প্যারামিটারে বসিয়ে দেয়।"
  - question: "Django তে `path(\"api/students/<int:pk>/\", views.student_detail)` এর কাছে `/api/students/abc/` রিকোয়েস্ট path এলে কী হয়?"
    options:
      - "pk='abc' দিয়ে student_detail কল হয়"
      - "pk=0 দিয়ে student_detail কল হয়"
      - "প্যাটার্নটি মেলে না; অন্য কোনো প্যাটার্নও না মিললে Django 404 ফেরত দেয়"
      - "Django 400 Bad Request ফেরত দেয়"
    explanation: int converter শুধু অঙ্কের সাথে মেলে, তাই URL resolver পরের প্যাটার্নে চলে যায়। কিছুই না মিললে ফল 404 - view টি কখনো চলেই না।
  - question: Spring Boot অ্যাপ্লিকেশনে DRF serializer এর সবচেয়ে কাছাকাছি সমতুল্য কোনটি?
    options:
      - "@Repository interface"
      - "@NotBlank এর মতো Bean Validation constraint দেওয়া একটি request/response DTO (প্রায়ই record), আর JSON রূপান্তরের জন্য Jackson"
      - "application.properties ফাইল"
      - "DispatcherServlet"
    explanation: serializer JSON কে পাইথন ডেটায় এবং উল্টো দিকে রূপান্তর করে এবং validate ও করে। Spring এ JSON রূপান্তর করে Jackson, আর jakarta.validation annotation সহ @Valid DTO টি validate করে।
  - question: framework গুলো যেভাবে path variable বের করে, এটি তার অনুকরণ। এটি কী প্রিন্ট করে?
    explanation: named group গুলো {code} এবং <int:id> এর ভূমিকা পালন করে। framework আপনার handler কল করার আগে id এর টেক্সটকে সংখ্যায় বদলে নেয় - এখানে সেই কাজটি করছে int()।
  - question: একটি ছোট dispatcher "অজানা path" আর "ভুল মেথড" আলাদা করে। এটি কী প্রিন্ট করে?
    explanation: ওই path এ POST নিবন্ধিত আছে (200)। PUT এর ক্ষেত্রে path পাওয়া যায় কিন্তু মেথড মেলে না (405 Method Not Allowed)। /api/teachers এর জন্য কিছুই নিবন্ধিত নেই (404)।
  - question: একটি POST body তে name ফাঁকা এবং handler এর প্যারামিটারে `@Valid @RequestBody StudentRequest` লেখা। service মেথডটি কখন কল হয়?
    options:
      - "কল হয়, এবং name যাচাই করার দায়িত্ব তাকেই নিতে হয়"
      - "কল হয়ই না; আগে validation ব্যর্থ হয় এবং Spring 400 রেসপন্স দেয়"
      - "name এর মান null করে কল হয়"
      - "কল হয়, তারপর রেসপন্সের status বদলে 400 করা হয়"
    explanation: controller মেথডের body চলার আগেই binding ও validation হয়ে যায়, তাই অবৈধ ডেটা আপনার business logic পর্যন্ত পৌঁছায় না।
exercise:
  prompt: >
    backend এর কখনোই ভেতরের রেকর্ড সরাসরি ফেরত দেওয়া উচিত নয়। `to_response(student)` সম্পূর্ণ করুন যাতে এটি শুধু
    `id`, `name` (first ও last name একটি স্পেস দিয়ে জোড়া) এবং `email` সহ একটি dict ফেরত দেয় - `password_hash` বা
    `internal_notes` কখনোই নয়। DRF serializer কিংবা Spring response DTO আপনার হয়ে ঠিক এই কাজটিই করে।
  hint: ঠিক তিনটি key সহ একটি সম্পূর্ণ নতুন dict বানিয়ে ফেরত দিন, ক্রম হবে id, name, email।
---

## কেন এটা গুরুত্বপূর্ণ

আগের মডিউলে আপনি routing, JSON parsing, validation এবং error mapping সব হাতে লিখেছিলেন। সেটা ইচ্ছা করেই করানো
হয়েছিল: এখন আপনি জানেন একটি **framework** আপনাকে কী কী থেকে বাঁচায়। বাস্তব টিমগুলো নিজে হাতে HTTP parsing লেখে
না; তারা একটি framework বেছে নেয় এবং সময়টা দেয় business rule এর পেছনে। এই ট্র্যাকে আপনি জাভার পথ (**Spring Boot**)
অথবা পাইথনের পথ (**Django** এবং সাথে **Django REST Framework**, সংক্ষেপে DRF) বেছে নিতে পারেন। যেটাই বেছে নিন,
অন্যটির দেখা আপনি চাকরির বিজ্ঞাপনে, code review তে এবং ইন্টারভিউতে পাবেনই, তাই এই লেসনে দুটিকে পাশাপাশি রাখা হয়েছে।
বিস্তারিত আলোচনা আছে জাভা এবং Django ট্র্যাকে।

## সহজ ব্যাখ্যা

একটি web framework প্রতিটি রিকোয়েস্টের জন্য চারটি একঘেয়ে-কিন্তু-কঠিন কাজ করে:

1. **HTTP বোঝে** - নেটওয়ার্ক থেকে byte গ্রহণ করে সেগুলোকে একটি request অবজেক্টে রূপান্তর করে (এবং উল্টোটাও)।
2. **Route করে** - `METHOD + path` এর জন্য আপনার কোন ফাংশনটি চলবে তা খুঁজে বের করে এবং `{id}` এর মতো ভেরিয়েবল
   আলাদা করে নেয়।
3. **রূপান্তর ও validate করে** - JSON থেকে অবজেক্ট বানায়, সেগুলো যাচাই করে, আর আপনার ফেরত দেওয়া মানকে আবার JSON
   বানায়।
4. **Error সামলায়** - exception গুলোকে এক জায়গা থেকেই status code এ রূপান্তর করে।

দুটি framework একই কাজ করে, শুধু ধরনটা আলাদা।

| কাজ | Spring Boot 3.5 (Java 17+, সাধারণত 21) | Django 5.2 LTS / 6.x + DRF 3.16 (Python 3.12+) |
|---|---|---|
| Routing table | controller ক্লাসে annotation: `@RequestMapping`, `@GetMapping("/{id}")` | `urls.py` এ স্পষ্ট তালিকা: `path("<int:pk>/", view)`, অথবা ViewSet এর জন্য DRF `Router` |
| Path variable | `@PathVariable Long id` | `<int:pk>` converter, keyword argument হিসেবে পাঠানো হয় |
| JSON ভেতরে / বাইরে | Jackson নিজে থেকেই record/class রূপান্তর করে | **Serializer** dict ও model instance রূপান্তর করে |
| Validation | `@Valid` + DTO তে `jakarta.validation` annotation | Serializer field এবং `validate_<field>()` মেথড |
| Error mapping | `@RestControllerAdvice` + `@ExceptionHandler` | DRF exception handler (`EXCEPTION_HANDLER` setting) |
| Request pipeline | Servlet filter, তারপর `DispatcherServlet` | `settings.py` এর middleware লিস্ট, তারপর URL resolver |

লক্ষ্য করুন: DRF এর প্রতিটি release কোন কোন Django ভার্সন সাপোর্ট করে তা তারা প্রকাশ করে - Django আপগ্রেড করার আগে
release notes দেখে নিন।

## বাস্তব জীবনের উপমা

framework হলো একটি সুন্দরভাবে পরিচালিত অফিস ভবনের মতো। রিসেপশন (HTTP server) দর্শনার্থীদের নাম লিখে ভেতরে নেয়।
লবির **directory বোর্ড** (routing table) বলে দেয় "Accounts - ৩য় তলা, রুম 12"। দরজায় নিরাপত্তাকর্মী ব্যাগ তল্লাশি করে
(filter বা middleware)। Spring সেই directory লেখে **প্রতিটি অফিসের দরজার নামফলক পড়ে** (আপনার ক্লাসের annotation)।
Django **রিসেপশনে একটি ছাপানো directory রাখে** (`urls.py`), যেটা কেউ হাতে হালনাগাদ করে। দুটোই দর্শনার্থীকে সঠিক
রুমে পৌঁছে দেয়; শুধু মানচিত্রটা রাখে আলাদা জায়গায়।

## কোড উদাহরণ

একই endpoint - "একজন student আনো" এবং "একজন student তৈরি করো" - দুটি framework এই। এগুলো চালাতে পুরো একটি প্রজেক্ট
লাগে, তাই এগুলোকে রান করার অযোগ্য হিসেবে চিহ্নিত করা হয়েছে।

```java norun
// Spring Boot 3.5 - StudentController.java
@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {   // constructor injection (next lesson)
        this.service = service;
    }

    @GetMapping("/{id}")
    public StudentResponse get(@PathVariable Long id) {
        return service.findById(id);                       // NotFound -> 404 in a @RestControllerAdvice
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudentResponse create(@Valid @RequestBody StudentRequest request) {
        return service.create(request);                    // invalid body -> 400 before this line runs
    }
}

public record StudentRequest(@NotBlank @Size(max = 50) String name,
                             @NotBlank @Email String email) {}
public record StudentResponse(Long id, String name, String email) {}
```

```python norun
# Django + DRF - students/serializers.py, views.py, urls.py
from rest_framework import serializers, generics
from django.urls import path
from .models import Student

class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ["id", "name", "email"]          # password_hash is simply not listed
        read_only_fields = ["id"]

class StudentList(generics.ListCreateAPIView):    # GET list + POST create
    queryset = Student.objects.all()
    serializer_class = StudentSerializer

class StudentDetail(generics.RetrieveAPIView):    # GET one, 404 if missing
    queryset = Student.objects.all()
    serializer_class = StudentSerializer

urlpatterns = [
    path("api/students/", StudentList.as_view()),
    path("api/students/<int:pk>/", StudentDetail.as_view()),
]
```

পর্দার আড়ালে দুটি framework ই যা করে তা হলো একটি **routing table** আর **রূপান্তর**। নিচের চালানোর যোগ্য পাইথন
প্রোগ্রামটি এমন একটি ছোট table বানায়, যাতে কোনো framework ছাড়াই আপনি কৌশলটা দেখতে পান:

```python
import re

ROUTES = []


def route(method, pattern):
    """Like @GetMapping or path(): remember which function handles which URL."""
    regex = re.compile("^" + re.sub(r"<int:(\w+)>", r"(?P<\1>\\d+)", pattern) + "$")

    def register(handler):
        ROUTES.append((method, regex, handler))
        return handler
    return register


@route("GET", "/api/students/<int:pk>")
def get_student(pk):
    return 200, {"id": pk, "name": "Ayesha Khan"}


@route("GET", "/api/courses/<int:course_id>/students")
def course_students(course_id):
    return 200, [{"id": 1}, {"id": 4}] if course_id == 9 else []


def dispatch(method, path):
    path_matched = False
    for m, regex, handler in ROUTES:
        match = regex.match(path)
        if match:
            path_matched = True
            if m == method:
                args = {k: int(v) for k, v in match.groupdict().items()}
                return handler(**args)
    return (405, "method not allowed") if path_matched else (404, "not found")


for method, path in [("GET", "/api/students/7"), ("GET", "/api/courses/9/students"),
                     ("GET", "/api/students/abc"), ("DELETE", "/api/students/7")]:
    print(method, path, "->", dispatch(method, path))
```

## ধাপে ধাপে বিশ্লেষণ

1. **Spring** চালু হওয়ার সময় classpath স্ক্যান করে, `@RestController` ক্লাসগুলো খুঁজে বের করে এবং প্রতিটি
   `@GetMapping`/`@PostMapping` মেথডকে তার handler mapping এ নিবন্ধন করে। `@RequestMapping("/api/students")` হলো পুরো
   ক্লাসের সব মেথডের সাধারণ prefix।
2. রিকোয়েস্ট এলে `DispatcherServlet` handler খুঁজে বের করে, `{id}` কে `Long id` তে বসায় (সংখ্যা নয় এমন id দিলে 400
   হয়), Jackson কে দিয়ে JSON body থেকে `StudentRequest` বানায়, এবং `@Valid` থাকায় validation চালায়।
3. **Django** রিকোয়েস্টটিকে `MIDDLEWARE` এর প্রতিটি middleware এর ভেতর দিয়ে নিয়ে যায়, তারপর `urlpatterns` **উপর থেকে
   নিচে** দেখে এবং প্রথম যেটি মেলে সেটি ব্যবহার করে। `<int:pk>` শুধু অঙ্কের সাথে মেলে, তাই `/api/students/abc/` শেষ
   পর্যন্ত 404 হয়।
4. DRF এর generic view গুলো সাধারণ কাজগুলো করে দেয়: `RetrieveAPIView` অবজেক্টটি লোড করে, না পেলে 404 দেয়;
   `ListCreateAPIView` serializer দিয়ে validate করে সেভ করে। সার্ভার থেকে ঠিক কী কী বাইরে যাবে তা নির্ধারণ করে
   serializer এর `fields` লিস্ট।
5. চালানোর যোগ্য মডেলটিতে `route` decorator অভিনয় করছে annotation বা `path()` লাইনের ভূমিকায়: এটি প্যাটার্নটিকে
   regex এ রূপান্তর করে জমা রাখে। `dispatch` মিল খুঁজে বের করে, ধরা পড়া টেক্সটকে `int` বানায় এবং keyword argument
   দিয়ে handler কল করে - ঠিক যেমন Django `view(request, pk=7)` কল করে।
6. `dispatch` আরও আলাদা করে "এমন কোনো path নেই" (404) আর "path আছে, কিন্তু মেথড ভুল" (405), যা দুটি framework ই আপনার
   হয়ে করে দেয়।

## আরেকটি উদাহরণ

routing হলো কাজের অর্ধেক মাত্র। বাকি অর্ধেক এখানে: একটি JSON body থেকে **student তৈরি করা**। এই মডেলটি দেখায় `@Valid`
+ `@RestControllerAdvice`, অথবা DRF serializer + তার exception handler, আপনার কোডের আগে ও পরে কী করে।

```python
import json


class ValidationError(Exception):
    def __init__(self, errors):
        self.errors = errors


def validate_student(data):
    errors = {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    if not name:
        errors["name"] = "must not be blank"
    if "@" not in email:
        errors["email"] = "must be a valid email"
    if errors:
        raise ValidationError(errors)
    return {"name": name, "email": email}


def create_student(body):
    try:
        data = validate_student(json.loads(body))
    except json.JSONDecodeError:
        return 400, {"error": "malformed JSON"}
    except ValidationError as e:
        return 400, {"errors": e.errors}
    return 201, {"id": 8, **data}


print(create_student('{"name": " Rafi ", "email": "rafi@example.org", "is_admin": true}'))
print(create_student('{"name": "", "email": "nope"}'))
print(create_student('{"name": '))
```

এখানে নতুন যা আছে:

* validator শুধু অনুমোদিত field গুলো নিয়ে একটি **নতুন** dict ফেরত দেয়, তাই অতিরিক্ত `is_admin` বাদ পড়ে যায়। স্পষ্ট
  field লিস্ট এভাবেই আপনাকে "mass assignment" থেকে রক্ষা করে (client যে field কখনো সেট করতে পারা উচিত নয়, তা সেট করে
  ফেলা)।
* সব field এর error একসাথে জমা করে ফেরত দেওয়া হয়, যাতে client একবারেই সব ঠিক করতে পারে।
* error থেকে status code বানানো হয় এক জায়গায়: ভুল input এর জন্য `400`, সফল হলে `201 Created`।
* হুবহু আউটপুট হলো:

```text
(201, {'id': 8, 'name': 'Rafi', 'email': 'rafi@example.org'})
(400, {'errors': {'name': 'must not be blank', 'email': 'must be a valid email'}})
(400, {'error': 'malformed JSON'})
```

## সাধারণ ভুলগুলো

* **controller থেকে সরাসরি entity/model ফেরত দেওয়া।** এতে `password_hash` এর মতো কলাম ফাঁস হয় এবং আপনার ডেটাবেসের
  গঠন API এর সাথে আটকে যায়। স্পষ্ট field লিস্ট সহ response DTO বা serializer ব্যবহার করুন।
* Spring এ **`@Valid` লিখতে ভুলে যাওয়া**: এটি ছাড়া DTO এর constraint গুলো নিঃশব্দে উপেক্ষিত হয়।
* DRF এ **`is_valid()` এর আগে `serializer.save()` কল করা** - এতে assertion error হয়। আগে validate করুন।
* **`urls.py` তে ক্রমের বাগ।** `<str:slug>/` এর মতো ব্যাপক প্যাটার্ন `new/` এর উপরে থাকলে নির্দিষ্ট URL টিকে গিলে ফেলে।
* **শেষের slash গুলিয়ে ফেলা।** Django র URL রীতি অনুযায়ী `/` দিয়ে শেষ হয় এবং `APPEND_SLASH` GET রিকোয়েস্টকে redirect
  করে, কিন্তু slash ছাড়া POST ব্যর্থ হয়। Spring Boot 3 আর `/api/students/` এবং `/api/students` কে একই path ধরে না।
* **ভাবা যে framework থাকলে আর বোঝার দরকার নেই।** কোনো route অপ্রত্যাশিতভাবে 404 দিলে fundamentals মডিউলের request
  lifecycle এর জ্ঞান দিয়েই আপনাকে debug করতে হবে।

## নিজে চেষ্টা করুন

কোড উদাহরণের ছোট router টি বদলান এবং প্রতিটি ধাপের পর রান করুন।

1. **নতুন একটি route।** `GET /api/courses/<int:course_id>` যোগ করুন যা `200` এবং `{"id": course_id}` ফেরত দেয়, তারপর
   `GET /api/courses/9` dispatch করুন। *প্রত্যাশিত:* `(200, {'id': 9})`।
2. **দ্বিতীয় একটি মেথড।** `/api/students/<int:pk>` এর জন্য একটি `DELETE` handler নিবন্ধন করুন যা `(204, None)` ফেরত
   দেয়। *প্রত্যাশিত:* `DELETE /api/students/7` এখন 405 ফলাফলের বদলে `(204, None)` প্রিন্ট করে।
3. **একটি string converter।** `<str:code>` সাপোর্ট করুন (`/` ছাড়া যেকোনো অক্ষর), `int` রূপান্তর শুধু সংখ্যার অংশগুলোতে
   রাখুন, এবং `GET /api/codes/<str:code>` যোগ করুন যা `{"code": code}` ফেরত দেয়। *প্রত্যাশিত:* `GET /api/codes/CS201`
   দেয় `(200, {'code': 'CS201'})`, আর `/api/students/abc` আগের মতোই 404।

কোনো route না মিললে `ROUTES` এর প্রতিটি entry র `regex.pattern` প্রিন্ট করে path এর সাথে মিলিয়ে দেখুন।

## ছোট অ্যাসাইনমেন্ট

আপনার পথ বেছে নিন। জাভা হলে: start.spring.io তে একটি প্রজেক্ট generate করুন (Spring Boot 3.5, Java 21, dependency
*Web* এবং *Validation*) এবং উপরের `StudentController` একটি in-memory লিস্ট দিয়ে implement করুন। পাইথন হলে: একটি Django
প্রজেক্ট তৈরি করুন, DRF ইনস্টল করুন এবং উপরের serializer ও view গুলো implement করুন। দুই ক্ষেত্রেই `curl` দিয়ে টেস্ট
করুন: একটি সঠিক POST, ফাঁকা name সহ একটি POST, নেই এমন একটি id দিয়ে GET এবং id হিসেবে `abc` দিয়ে GET। প্রতিটির status
code ও body লিখে রাখুন এবং আগের মডিউলে আপনার হাতে লেখা সার্ভার যা ফেরত দিত তার সাথে তুলনা করুন।

## সারসংক্ষেপ

* framework HTTP, routing, রূপান্তর, validation ও error mapping সামলায়, আপনার জন্য থাকে শুধু business logic।
* Spring Boot annotation থেকে তার routing table বানায়; Django একটি স্পষ্ট `urlpatterns` লিস্ট উপর থেকে নিচে পড়ে।
* Spring এর DTO + `@Valid` + Jackson হলো DRF serializer এর সমতুল্য।
* সার্ভার থেকে কী বাইরে যাবে তা সবসময় DTO বা serializer এর field লিস্ট দিয়ে নিয়ন্ত্রণ করুন।
* এরপর: দুটি framework কীভাবে অবজেক্টগুলোকে পরস্পরের সাথে যুক্ত করে - dependency injection।
