---
id: fs-backend-framework-routing
title: "Spring Boot vs Django: From a URL to Your Code"
module: fs-backend-framework
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [fs-rest, fs-backend-fundamentals-production]
objectives:
  - Explain what a backend framework does for you that plain code does not.
  - Map a URL to a handler in Spring Boot 3.5 (annotations) and in Django with DRF (urls.py and views).
  - Compare Spring request/response DTOs with Bean Validation to DRF serializers.
  - Follow a request through DispatcherServlet or Django's middleware and URL resolver.
challenges: [fs-backend-framework-ch-path-matcher, fs-backend-framework-ch-drf-serializer-reading]
quiz:
  - type: choice
    question: In Spring Boot, what connects `GET /api/students/7` to a Java method?
    options:
      - "A urls.py file"
      - "@RestController on the class and @GetMapping(\"/{id}\") on the method, under a @RequestMapping(\"/api/students\") prefix"
      - "The method must be named getApiStudents7"
      - "A switch statement you write in main()"
    answer: 1
    explanation: Spring scans annotated controllers at startup and builds a routing table from @RequestMapping/@GetMapping; @PathVariable binds the {id} part.
  - type: choice
    question: In Django, `path("api/students/<int:pk>/", views.student_detail)` receives the request path `/api/students/abc/`. What happens?
    options:
      - "student_detail is called with pk='abc'"
      - "student_detail is called with pk=0"
      - "The pattern does not match; if no other pattern matches, Django returns 404"
      - "Django returns 400 Bad Request"
    answer: 2
    explanation: The int converter only matches digits, so the URL resolver moves on. When nothing matches, the result is 404 - the view never runs.
  - type: choice
    question: What is the DRF serializer's closest equivalent in a Spring Boot application?
    options:
      - "The @Repository interface"
      - "A request/response DTO (often a record) annotated with Bean Validation constraints such as @NotBlank, plus Jackson for JSON conversion"
      - "The application.properties file"
      - "The DispatcherServlet"
    answer: 1
    explanation: A serializer converts JSON to Python data and back and validates it. In Spring, Jackson converts JSON and @Valid with jakarta.validation annotations validates the DTO.
  - type: output
    question: This mimics how frameworks extract path variables. What does it print?
    code: |
      import re
      pattern = re.compile(r"^/api/courses/(?P<code>[A-Z]+\d+)/students/(?P<id>\d+)$")
      m = pattern.match("/api/courses/CS201/students/42")
      print(m.group("code"), int(m.group("id")) + 1)
    answer: "CS201 43"
    explanation: Named groups play the role of {code} and <int:id>. The framework converts the id text to a number before calling your handler - here int() does that job.
exercise:
  prompt: >
    Backends should never return their internal records directly. Complete `to_response(student)` so it returns a
    dict with only `id`, `name` (first and last name joined by a space) and `email` - never `password_hash` or
    `internal_notes`. This is what a DRF serializer or a Spring response DTO does for you.
  language: python
  starter: |
    import json


    def to_response(student):
        # TODO: expose only id, name and email
        return student


    record = {
        "id": 7,
        "first_name": "Ayesha",
        "last_name": "Khan",
        "email": "ayesha.k@example.org",
        "password_hash": "$2b$12$Qm9vT2xk...",
        "internal_notes": "asked for fee waiver",
    }
    print(json.dumps(to_response(record)))
  expectedOutput: '{"id": 7, "name": "Ayesha Khan", "email": "ayesha.k@example.org"}'
  hint: Build and return a brand-new dict with exactly three keys, in the order id, name, email.
  solution: |
    import json


    def to_response(student):
        return {
            "id": student["id"],
            "name": f"{student['first_name']} {student['last_name']}",
            "email": student["email"],
        }


    record = {
        "id": 7,
        "first_name": "Ayesha",
        "last_name": "Khan",
        "email": "ayesha.k@example.org",
        "password_hash": "$2b$12$Qm9vT2xk...",
        "internal_notes": "asked for fee waiver",
    }
    print(json.dumps(to_response(record)))
---

## Why it matters

In the previous module you wrote the routing, JSON parsing, validation and error mapping by hand. That was on
purpose: now you know what a **framework** saves you from. Real teams do not hand-roll HTTP parsing; they pick a
framework and spend their time on business rules. This track lets you choose the Java path (**Spring Boot**) or the
Python path (**Django** with **Django REST Framework**, DRF). Whichever you pick, you will meet the other one in job
ads, code reviews and interviews, so this lesson puts them side by side. The deep dives live in the Java and Django
tracks.

## The simple explanation

A web framework does four boring-but-hard jobs for every request:

1. **Speaks HTTP** - receives bytes from the network and turns them into a request object (and back).
2. **Routes** - finds which of your functions should handle `METHOD + path`, and extracts variables such as `{id}`.
3. **Converts and validates** - turns JSON into objects, checks them, and turns your return value back into JSON.
4. **Handles errors** - maps exceptions to status codes in one place.

The two frameworks do the same jobs with different styles.

| Job | Spring Boot 3.5 (Java 17+, usually 21) | Django 5.2 LTS / 6.x + DRF 3.16 (Python 3.12+) |
|---|---|---|
| Routing table | Annotations on controller classes: `@RequestMapping`, `@GetMapping("/{id}")` | Explicit list in `urls.py`: `path("<int:pk>/", view)`, or a DRF `Router` for ViewSets |
| Path variable | `@PathVariable Long id` | `<int:pk>` converter, passed as a keyword argument |
| JSON in / out | Jackson converts records/classes automatically | **Serializer** converts dicts and model instances |
| Validation | `@Valid` + `jakarta.validation` annotations on a DTO | Serializer fields and `validate_<field>()` methods |
| Error mapping | `@RestControllerAdvice` + `@ExceptionHandler` | DRF exception handler (`EXCEPTION_HANDLER` setting) |
| Request pipeline | Servlet filters, then `DispatcherServlet` | Middleware list in `settings.py`, then the URL resolver |

Note: DRF publishes which Django versions each release supports - check its release notes before upgrading Django.

## Real-world analogy

A framework is like a well-run office building. Reception (the HTTP server) signs visitors in. The **directory board**
in the lobby (the routing table) says "Accounts - floor 3, room 12". Security checks bags at the door (filters or
middleware). Spring writes the directory by reading the **name plates on every office door** (annotations on your
classes). Django keeps **one printed directory at reception** (`urls.py`) that someone updates by hand. Both get the
visitor to the right room; they just keep the map in different places.

## Code example

The same endpoint - "get one student" and "create a student" - in both frameworks. These need a full project, so
they are marked not runnable.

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

What both frameworks do behind the scenes is a **routing table** plus **conversion**. This runnable Python program
builds a tiny one, so you can see the mechanism without any framework:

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

## Step-by-step walkthrough

1. **Spring** scans the classpath at startup, finds `@RestController` classes and registers every
   `@GetMapping`/`@PostMapping` method in its handler mapping. `@RequestMapping("/api/students")` is a prefix shared by
   the whole class.
2. When a request arrives, the `DispatcherServlet` looks up the handler, binds `{id}` to `Long id` (a non-numeric id
   becomes a 400), lets Jackson read the JSON body into `StudentRequest`, and runs validation because of `@Valid`.
3. **Django** passes the request through each middleware in `MIDDLEWARE`, then walks `urlpatterns` **top to bottom**
   and uses the first match. `<int:pk>` only matches digits, so `/api/students/abc/` falls through to 404.
4. DRF's generic views do the common work: `RetrieveAPIView` loads the object or raises a 404, `ListCreateAPIView`
   validates through the serializer and saves. The serializer's `fields` list decides exactly what leaves the
   server.
5. In the runnable model, the `route` decorator plays the part of the annotation or the `path()` line: it compiles
   the pattern into a regex and stores it. `dispatch` finds the match, converts the captured text to `int`, and calls
   the handler with keyword arguments - just as Django calls `view(request, pk=7)`.
6. `dispatch` also distinguishes "no such path" (404) from "path exists, wrong method" (405), which both frameworks do
   for you.

## Common mistakes

* **Returning entities/models straight from the controller.** You leak columns such as `password_hash` and freeze
  your database layout into the API. Use response DTOs or serializers with an explicit field list.
* **Forgetting `@Valid`** in Spring: the constraints on the DTO are silently ignored without it.
* **Calling `serializer.save()` before `is_valid()`** in DRF - it raises an assertion error. Validate first.
* **Order bugs in `urls.py`.** A broad pattern such as `<str:slug>/` above `new/` swallows the specific URL.
* **Mixing trailing slashes.** Django URLs conventionally end with `/` and `APPEND_SLASH` redirects GETs, but a POST
  without the slash fails. Spring Boot 3 no longer treats `/api/students/` and `/api/students` as the same path.
* **Thinking the framework replaces understanding.** When a route returns 404 unexpectedly, you still debug it with
  the request-lifecycle knowledge from the fundamentals module.

## Mini assignment

Choose your path. If Java: generate a project at start.spring.io (Spring Boot 3.5, Java 21, dependencies *Web* and
*Validation*) and implement the `StudentController` above with an in-memory list. If Python: create a Django project,
install DRF, and implement the serializer and views above. In both cases test with `curl`: one valid POST, one POST
with a blank name, a GET for a missing id and a GET with `abc` as the id. Write down the status code and body for each
and compare them with what your hand-written server from the previous module returned.

## Summary

* A framework handles HTTP, routing, conversion, validation and error mapping, leaving you the business logic.
* Spring Boot builds its routing table from annotations; Django reads an explicit `urlpatterns` list top to bottom.
* Spring DTOs + `@Valid` + Jackson correspond to DRF serializers.
* Always control what leaves the server with DTOs or serializer field lists.
* Next: how both frameworks wire objects together - dependency injection.
