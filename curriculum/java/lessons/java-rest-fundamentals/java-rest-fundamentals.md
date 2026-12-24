---
id: java-rest-fundamentals
title: REST API Fundamentals
module: java-rest-fundamentals
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [java-transactions]
objectives:
  - Explain resources, URLs, HTTP methods and representations (JSON).
  - Pick the right method and status code for create, read, update and delete operations.
  - Explain safety, idempotency and statelessness.
  - Design clean resource URLs with filtering, pagination and versioning.
challenges: [java-rest-fundamentals-ch-pagination-links, java-rest-fundamentals-ch-status-codes]
quiz:
  - type: choice
    question: Which HTTP method and status are the best fit for creating a new student?
    options: ["GET -> 200", "POST -> 201 Created with a Location header", "PUT -> 204", "DELETE -> 200"]
    answer: 1
    explanation: POST to the collection creates a resource; 201 Created plus Location /api/students/{id} tells the client where it lives.
  - type: choice
    question: Which method is NOT idempotent?
    options: ["GET", "PUT", "DELETE", "POST"]
    answer: 3
    explanation: Repeating a POST usually creates another resource. Repeating GET, PUT or DELETE leaves the server in the same state as doing it once.
  - type: choice
    question: A client sends a valid token but tries to delete another user's order. Which status?
    options: ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"]
    answer: 2
    explanation: 401 means "who are you?" (not authenticated). 403 means "I know who you are, and you may not do this".
  - type: output
    question: "Using the router from the exercise, what does route(\"DELETE /api/students/7\") print when student 7 exists?"
    code: |
      System.out.println(route("DELETE /api/students/7"));
    answer: "204"
    explanation: A successful DELETE with no response body returns 204 No Content.
  - type: choice
    question: Which URL follows REST naming conventions?
    options: ["GET /api/getAllStudents", "POST /api/students/create", "GET /api/students?city=Dhaka&page=0&size=20", "GET /api/student_list.do"]
    answer: 2
    explanation: Use plural nouns for collections, let the HTTP method express the action, and use query parameters for filtering and paging.
  - type: output
    question: "This imitates a client that repeats a request after a timeout. What does it print?"
    code: |
      import java.util.*;

      public class Main {
          public static void main(String[] args) {
              List<String> posted = new ArrayList<>();
              Map<Integer, String> put = new HashMap<>();
              for (int attempt = 1; attempt <= 3; attempt++) {
                  posted.add("Rina");
                  put.put(42, "Rina");
              }
              System.out.println("POST created " + posted.size());
              System.out.println("PUT stored " + put.size());
          }
      }
    answer: |
      POST created 3
      PUT stored 1
    explanation: Each repeated POST adds another resource, but PUT writes the same resource under the same address. That is why PUT is idempotent and POST is not.
  - type: choice
    question: A student is already enrolled in a course and the client sends the same enrolment request again. The request is well formed. Which status describes the problem best?
    options: ["200 OK", "400 Bad Request", "409 Conflict", "500 Internal Server Error"]
    answer: 2
    explanation: Nothing is wrong with the format and the server did not fail; the request clashes with the current state of the data, which is what 409 Conflict means.
exercise:
  prompt: >
    Write a tiny router that answers with the status code a well-designed students API would return. The "database"
    has students with ids 1, 2 and 3. Each input line is `METHOD /path`. Rules - `GET /api/students` -> 200;
    `POST /api/students` -> 201; `GET`, `PUT` or `DELETE` `/api/students/{id}` -> 200, 200 or 204 when the id
    exists and 404 when it does not; an id that is not a number -> 400; any other method on a known path -> 405;
    any other path -> 404.
  language: java
  input: "GET /api/students\nPOST /api/students\nGET /api/students/2\nGET /api/students/99\nDELETE /api/students/3\nPUT /api/students/abc\nPATCH /api/students\nGET /api/teachers\n"
  starter: |
    import java.util.*;

    public class Main {
        static final Set<Integer> IDS = Set.of(1, 2, 3);

        static int route(String request) {
            return 200;
        }

        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            while (in.hasNextLine()) {
                String line = in.nextLine().trim();
                if (!line.isEmpty()) System.out.println(route(line));
            }
        }
    }
  expectedOutput: |
    200
    201
    200
    404
    204
    400
    405
    404
  hint: Split into method and path. Handle the exact collection path first, then paths that start with "/api/students/" (parse the rest with Integer.parseInt in a try/catch).
  solution: |
    import java.util.*;

    public class Main {
        static final Set<Integer> IDS = Set.of(1, 2, 3);

        static int route(String request) {
            String[] parts = request.split(" ");
            String method = parts[0];
            String path = parts[1];
            if (path.equals("/api/students")) {
                return switch (method) {
                    case "GET" -> 200;
                    case "POST" -> 201;
                    default -> 405;
                };
            }
            if (path.startsWith("/api/students/")) {
                int id;
                try {
                    id = Integer.parseInt(path.substring("/api/students/".length()));
                } catch (NumberFormatException e) {
                    return 400;
                }
                if (!method.equals("GET") && !method.equals("PUT") && !method.equals("DELETE")) return 405;
                if (!IDS.contains(id)) return 404;
                return method.equals("DELETE") ? 204 : 200;
            }
            return 404;
        }

        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            while (in.hasNextLine()) {
                String line = in.nextLine().trim();
                if (!line.isEmpty()) System.out.println(route(line));
            }
        }
    }
---

## Why it matters

Your Java backend will be used by a React frontend, an Android app, another team's microservice or a partner
company - and almost always through a **REST API** over HTTP with JSON. A well-designed API is predictable: a new
developer can guess the URL for "orders of customer 7" and knows what a `404` means without reading your code. A
badly designed one (`/getOrdersByCustomerIdNew2`, `200 OK` with `{"error": true}`) wastes everyone's time. The whole
Spring stage of this track builds REST APIs, so these fundamentals come first.

## The simple explanation

**REST** (Representational State Transfer) is a style for designing web APIs around **resources**:

* A **resource** is a thing your API exposes - a student, a course, an order - identified by a **URL**:
  `/api/students` (the collection) and `/api/students/42` (one item).
* The **HTTP method** says what to do with it:

| Method | Meaning | Typical success status | Safe? | Idempotent? |
|---|---|---|---|---|
| `GET` | read | 200 OK | yes | yes |
| `POST` | create (in a collection) | 201 Created + `Location` | no | no |
| `PUT` | replace the whole resource | 200 OK or 204 No Content | no | yes |
| `PATCH` | change some fields | 200 OK | no | not necessarily |
| `DELETE` | remove | 204 No Content | no | yes |

* A **representation** is the data sent over the wire, usually JSON with `Content-Type: application/json`.
* **Status codes** tell the client what happened: 2xx success, 4xx the *client* made a mistake (400 invalid input,
  401 not authenticated, 403 not allowed, 404 not found, 409 conflict), 5xx the *server* failed.
* **Safe** = does not change data. **Idempotent** = doing it twice has the same effect as once - important because
  networks retry.
* **Stateless** = every request carries everything needed (for example the auth token); the server keeps no
  per-client session between requests, which makes scaling to many servers easy.

URL design rules: plural nouns, no verbs (`/api/students`, not `/api/getStudents`), nesting for ownership
(`/api/customers/7/orders`), query parameters for filtering, sorting and paging (`?city=Dhaka&sort=name&page=0&size=20`),
and a version prefix when you need to break compatibility (`/api/v1/...`).

## Real-world analogy

A REST API is a well-run library desk. The library has collections (`books`, `members`) and every item has a
shelf number (its URL). You use a small set of standard request slips - "show me" (GET), "add this new book"
(POST), "replace this record" (PUT), "remove it" (DELETE) - and the librarian always answers with the same set of
stamps: "here you go" (200), "added, it is on shelf 42" (201 + Location), "no such book" (404), "members only" (401),
"staff only" (403). Because the slips and stamps are standard, any visitor understands any library.

## Visual explanation

```text
 client                                      server
 POST /api/students                     -->  validate, save
 Content-Type: application/json              id = 21
 {"name":"Rina","city":"Dhaka"}
                                        <--  HTTP/1.1 201 Created
                                             Location: /api/students/21
                                             {"id":21,"name":"Rina","city":"Dhaka"}

 GET /api/students/21                   -->  200 OK      {"id":21,...}
 GET /api/students/999                  -->  404 Not Found  {"error":"Student 999 not found"}
 DELETE /api/students/21                -->  204 No Content
```

## Code example

Talking to an API with `curl` (works in PowerShell 7, bash and zsh; on Windows PowerShell 5 use `curl.exe`):

```bash
curl -i http://localhost:8080/api/students?city=Dhaka
curl -i -X POST http://localhost:8080/api/students \
     -H "Content-Type: application/json" \
     -d '{"name":"Rina","city":"Dhaka"}'
curl -i -X DELETE http://localhost:8080/api/students/21
```

A preview of the Spring Boot controller you will build later (needs Spring, so `norun`):

```java norun
@RestController
@RequestMapping("/api/students")
public class StudentController {
    private final StudentService service;

    public StudentController(StudentService service) { this.service = service; }

    @GetMapping
    public List<StudentDto> list(@RequestParam(required = false) String city) {
        return service.findAll(city);                                   // 200 OK
    }

    @GetMapping("/{id}")
    public StudentDto get(@PathVariable long id) {
        return service.findById(id);                                    // 404 via exception handler
    }

    @PostMapping
    public ResponseEntity<StudentDto> create(@Valid @RequestBody CreateStudentRequest req) {
        StudentDto created = service.create(req);
        return ResponseEntity.created(URI.create("/api/students/" + created.id())).body(created); // 201
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        service.delete(id);                                             // 204
    }
}
```

Building the JSON body and status in plain Java shows what the framework produces:

```java
import java.util.*;

public class Main {
    record Student(long id, String name, String city) {
        String toJson() {
            return "{\"id\":" + id + ",\"name\":\"" + name + "\",\"city\":\"" + city + "\"}";
        }
    }

    public static void main(String[] args) {
        Map<Long, Student> db = new LinkedHashMap<>();
        long nextId = 21;

        Student created = new Student(nextId, "Rina", "Dhaka");
        db.put(created.id(), created);
        System.out.println("HTTP/1.1 201 Created");
        System.out.println("Location: /api/students/" + created.id());
        System.out.println(created.toJson());

        long missing = 999;
        System.out.println(db.containsKey(missing) ? "200 OK" : "HTTP/1.1 404 Not Found");
    }
}
```

## Step-by-step walkthrough

1. `curl -i` prints the status line and headers, so you see `201 Created` and `Location`, not just the body.
2. `@RequestMapping("/api/students")` fixes the collection URL once; each method adds an HTTP verb and maybe
   `/{id}`.
3. `list` uses a query parameter for filtering instead of a new URL such as `/byCity`.
4. `create` returns `ResponseEntity.created(uri)` - status 201 plus the `Location` header - and the created
   resource as JSON. `@Valid` turns invalid input into a 400 before your code runs.
5. `delete` returns no body, so `204 No Content` is the honest status.
6. The plain-Java version prints exactly what goes over the wire: a status line, a header and a JSON document.
   Real code uses Jackson (built into Spring Boot) instead of hand-made strings, which also escapes quotes safely.

## Another worked example

The first example showed a successful create and a missing resource. Real endpoints spend most of their code on
**what can go wrong**. Here `POST /api/courses/{courseId}/enrollments` enrols a student, and every failure gets its
own status code and a readable error body.

```java
import java.util.*;

public class Main {
    static final Set<Integer> COURSES = Set.of(10);
    static final Set<String> enrolled = new HashSet<>();
    static int seats = 2;

    static String enrol(int courseId, String student) {
        if (student == null || student.isBlank()) return error(400, "student is required");
        if (!COURSES.contains(courseId)) return error(404, "course " + courseId + " not found");
        if (enrolled.contains(student)) return error(409, student + " is already enrolled");
        if (seats == 0) return error(409, "course is full");
        enrolled.add(student);
        seats--;
        return "201 Created Location: /api/courses/" + courseId + "/enrollments/" + student;
    }

    static String error(int status, String detail) {
        return status + " {\"status\":" + status + ",\"detail\":\"" + detail + "\"}";
    }

    public static void main(String[] args) {
        System.out.println(enrol(10, "rina"));
        System.out.println(enrol(10, "rina"));
        System.out.println(enrol(10, ""));
        System.out.println(enrol(99, "omar"));
        System.out.println(enrol(10, "omar"));
        System.out.println(enrol(10, "tania"));
    }
}
```

What is new here:

* The URL is **nested**: an enrolment belongs to a course, so it lives under `/api/courses/{courseId}`.
* The checks run from the cheapest and most basic (is the input usable?) to business rules (is there a seat?).
* `409 Conflict` covers requests that are valid in form but clash with the current data: a duplicate or a full course.
* Every error has the same JSON shape (`status`, `detail`), so a client can handle all of them with one piece of code.
* The six lines start with `201`, `409`, `400`, `404`, `201` and `409`; the last one says `course is full`.

## Common mistakes

* **Verbs in URLs** (`/createStudent`, `/deleteStudent?id=3`). The method is the verb.
* **Always returning 200**, with errors hidden in the body. Clients, proxies and monitoring rely on status codes.
* **Using GET to change data.** Crawlers, prefetching and retries will trigger it. GET must be safe.
* **Confusing 401 and 403.** 401 = not authenticated (missing/invalid token); 403 = authenticated but not allowed.
* **Returning entities directly.** Exposing JPA entities leaks internal fields (password hashes!) and couples your
  API to your database. Return DTOs.
* **Unbounded lists.** `GET /api/orders` returning 2 million rows will take the server down. Paginate by default.
* **Breaking clients silently.** Renaming a JSON field breaks every app that uses it. Add fields freely; remove or
  rename only in a new version.

## Try it yourself

Three short drills. Write the answer first, then check it against the lesson or the Playground.

1. **Design the URL.** Write the method and URL that returns page 0, with 10 items, of the orders of customer 7.
   *Expected:* `GET /api/customers/7/orders?page=0&size=10`.
2. **Choose the status.** Give the status for: a request without any token, a valid user deleting somebody else's
   order, and a successful delete. *Expected:* `401`, `403`, `204`.
3. **Add a rule.** In the enrolment example add `DELETE`: a method `withdraw(student)` that returns `204` when the
   student was enrolled and `404` otherwise, freeing the seat. Call it twice for `rina`. *Expected:* `204` then `404`,
   while the data is the same after both calls.

The third drill shows that idempotent is about the **state of the server**, not about getting the same status twice.

## Mini assignment

Design (on paper or in a Markdown file) the REST API for a small library: books, members and loans. For each
endpoint write the method, URL, request body, success status and two error statuses. Include: list books with
search and pagination, borrow a book (hint: create a loan), return a book, and list a member's loans. Then use
`curl` against any public test API (for example `https://jsonplaceholder.typicode.com/posts/1`) and identify the
status code, the `Content-Type` header and the JSON body in the response.

## Summary

* REST exposes **resources** at URLs and uses HTTP **methods** to act on them; JSON is the usual representation.
* POST creates (201 + Location), GET reads (200), PUT replaces, PATCH modifies, DELETE removes (204).
* GET/PUT/DELETE are idempotent, POST is not; GET is safe; REST is stateless.
* Use plural nouns, query parameters for filters and paging, correct 4xx/5xx codes, DTOs and versioning.
* Next stage: **Spring Boot**, where you will build these APIs for real.
