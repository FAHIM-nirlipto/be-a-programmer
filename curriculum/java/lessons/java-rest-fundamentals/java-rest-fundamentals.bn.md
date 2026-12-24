---
title: REST API-র মৌলিক ধারণা
objectives:
  - resource, URL, HTTP method ও representation (JSON) ব্যাখ্যা করা।
  - create, read, update ও delete কাজের জন্য সঠিক method ও status code বেছে নেওয়া।
  - safety, idempotency ও statelessness ব্যাখ্যা করা।
  - filtering, pagination ও versioning সহ পরিষ্কার resource URL ডিজাইন করা।
quiz:
  - question: নতুন একজন student তৈরির জন্য কোন HTTP method ও status সবচেয়ে উপযুক্ত?
    options: ["GET -> 200", "POST -> 201 Created, সাথে Location header", "PUT -> 204", "DELETE -> 200"]
    explanation: collection-এ POST করলে একটি resource তৈরি হয়; 201 Created ও Location /api/students/{id} ক্লায়েন্টকে জানায় সেটি কোথায় আছে।
  - question: কোন method idempotent নয়?
    options: ["GET", "PUT", "DELETE", "POST"]
    explanation: POST আবার পাঠালে সাধারণত আরেকটি resource তৈরি হয়। GET, PUT বা DELETE বারবার চালালেও server-এর অবস্থা একবার চালানোর মতোই থাকে।
  - question: একটি ক্লায়েন্ট বৈধ token পাঠিয়ে অন্য ব্যবহারকারীর order মুছতে চাইল। কোন status?
    options: ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"]
    explanation: 401 মানে "আপনি কে?" (authenticate করা হয়নি)। 403 মানে "আপনি কে জানি, কিন্তু এটা করার অনুমতি আপনার নেই"।
  - question: "student 7 থাকলে exercise-এর router দিয়ে route(\"DELETE /api/students/7\") কী প্রিন্ট করে?"
    explanation: response body ছাড়া সফল DELETE 204 No Content রিটার্ন করে।
  - question: কোন URL REST naming convention মেনে চলে?
    options: ["GET /api/getAllStudents", "POST /api/students/create", "GET /api/students?city=Dhaka&page=0&size=20", "GET /api/student_list.do"]
    explanation: collection-এর জন্য বহুবচন বিশেষ্য ব্যবহার করুন, কাজটি প্রকাশ করুক HTTP method, আর filter ও paging-এ query parameter দিন।
  - question: "timeout-এর পর একটি ক্লায়েন্ট রিকোয়েস্ট আবার পাঠায় - এখানে সেটি অনুকরণ করা হয়েছে। এটি কী প্রিন্ট করে?"
    explanation: প্রতিবার POST আরেকটি resource যোগ করে, কিন্তু PUT একই ঠিকানায় একই resource লেখে। তাই PUT idempotent, POST নয়।
  - question: একজন student আগে থেকেই একটি কোর্সে ভর্তি, আর ক্লায়েন্ট একই enrolment রিকোয়েস্ট আবার পাঠাল। রিকোয়েস্টের গঠন ঠিক আছে। কোন status সমস্যাটি সবচেয়ে ভালো বর্ণনা করে?
    options: ["200 OK", "400 Bad Request", "409 Conflict", "500 Internal Server Error"]
    explanation: format-এ কোনো ভুল নেই, server-ও ব্যর্থ হয়নি; রিকোয়েস্টটি ডেটার বর্তমান অবস্থার সাথে সংঘর্ষ করছে - 409 Conflict-এর অর্থ ঠিক এটাই।
exercise:
  prompt: >
    একটি ছোট router লিখুন, যা ভালোভাবে ডিজাইন করা students API যে status code দিত তা দিয়ে উত্তর দেয়। "ডেটাবেসে" id 1, 2
    ও 3 এর student আছে। ইনপুটের প্রতিটি লাইন `METHOD /path`। নিয়ম - `GET /api/students` -> 200;
    `POST /api/students` -> 201; `/api/students/{id}` তে `GET`, `PUT` বা `DELETE` -> id থাকলে যথাক্রমে 200, 200 বা 204,
    না থাকলে 404; id সংখ্যা না হলে -> 400; পরিচিত path-এ অন্য যেকোনো method -> 405; অন্য যেকোনো path -> 404।
  hint: method ও path আলাদা করুন। আগে হুবহু collection path সামলান, তারপর "/api/students/" দিয়ে শুরু হওয়া path (বাকিটুকু try/catch-এ Integer.parseInt দিয়ে পার্স করুন)।
---

## কেন এটা গুরুত্বপূর্ণ

আপনার জাভা backend ব্যবহার করবে একটি React frontend, একটি Android অ্যাপ, অন্য টিমের microservice বা কোনো partner কোম্পানি -
আর প্রায় সবসময়ই HTTP-র উপর JSON সহ একটি **REST API**-র মাধ্যমে। ভালো ডিজাইন করা API অনুমান করা যায়: একজন নতুন ডেভেলপার
"customer 7-এর order"-এর URL আন্দাজ করতে পারেন এবং আপনার কোড না পড়েই জানেন `404` মানে কী। খারাপ ডিজাইন
(`/getOrdersByCustomerIdNew2`, `{"error": true}` সহ `200 OK`) সবার সময় নষ্ট করে। এই ট্র্যাকের পুরো Spring ধাপটি REST API
বানায়, তাই এই মৌলিক ধারণাগুলো আগে।

## সহজ ব্যাখ্যা

**REST** (Representational State Transfer) হলো **resource**-কে ঘিরে web API ডিজাইন করার একটি শৈলী:

* **resource** হলো আপনার API যা প্রকাশ করে - একজন student, একটি course, একটি order - যা একটি **URL** দিয়ে চেনা যায়:
  `/api/students` (collection) এবং `/api/students/42` (একটি item)।
* **HTTP method** বলে সেটি নিয়ে কী করতে হবে:

| Method | অর্থ | সাধারণ সফল status | Safe? | Idempotent? |
|---|---|---|---|---|
| `GET` | পড়া | 200 OK | হ্যাঁ | হ্যাঁ |
| `POST` | তৈরি করা (collection-এ) | 201 Created + `Location` | না | না |
| `PUT` | পুরো resource বদলে দেওয়া | 200 OK বা 204 No Content | না | হ্যাঁ |
| `PATCH` | কিছু field বদলানো | 200 OK | না | সবসময় নয় |
| `DELETE` | সরিয়ে ফেলা | 204 No Content | না | হ্যাঁ |

* **representation** হলো তার দিয়ে পাঠানো ডেটা, সাধারণত `Content-Type: application/json` সহ JSON।
* **status code** ক্লায়েন্টকে জানায় কী ঘটল: 2xx সফল, 4xx *ক্লায়েন্ট* ভুল করেছে (400 অবৈধ ইনপুট, 401 authenticate হয়নি,
  403 অনুমতি নেই, 404 পাওয়া যায়নি, 409 conflict), 5xx *server* ব্যর্থ হয়েছে।
* **Safe** = ডেটা বদলায় না। **Idempotent** = দুবার করলেও একবার করার মতোই ফল - গুরুত্বপূর্ণ, কারণ network retry করে।
* **Stateless** = প্রতিটি রিকোয়েস্ট দরকারি সবকিছু বহন করে (যেমন auth token); server রিকোয়েস্টগুলোর মাঝে ক্লায়েন্টভিত্তিক
  কোনো session রাখে না, ফলে অনেক server-এ scale করা সহজ।

URL ডিজাইনের নিয়ম: বহুবচন বিশেষ্য, কোনো ক্রিয়াপদ নয় (`/api/students`, `/api/getStudents` নয়), মালিকানা বোঝাতে nesting
(`/api/customers/7/orders`), filtering, sorting ও paging-এ query parameter (`?city=Dhaka&sort=name&page=0&size=20`), আর
compatibility ভাঙতে হলে version prefix (`/api/v1/...`)।

## বাস্তব জীবনের উপমা

REST API হলো সুশৃঙ্খল একটি লাইব্রেরি ডেস্ক। লাইব্রেরিতে কিছু সংগ্রহ আছে (`books`, `members`) আর প্রতিটি জিনিসের একটি
তাক নম্বর আছে (তার URL)। আপনি অল্প কয়েকটি স্ট্যান্ডার্ড অনুরোধ স্লিপ ব্যবহার করেন - "আমাকে দেখান" (GET), "এই নতুন বই
যোগ করুন" (POST), "এই রেকর্ডটি বদলে দিন" (PUT), "সরিয়ে ফেলুন" (DELETE) - আর লাইব্রেরিয়ান সবসময় একই সিলমোহরের সেট দিয়ে
উত্তর দেন: "এই নিন" (200), "যোগ হয়েছে, 42 নম্বর তাকে আছে" (201 + Location), "এমন কোনো বই নেই" (404), "শুধু সদস্যদের জন্য"
(401), "শুধু কর্মীদের জন্য" (403)। স্লিপ আর সিলমোহর স্ট্যান্ডার্ড বলে যেকোনো দর্শনার্থী যেকোনো লাইব্রেরি বোঝেন।

## ছবিতে ব্যাখ্যা

```text
 ক্লায়েন্ট                                    server
 POST /api/students                     -->  যাচাই, সংরক্ষণ
 Content-Type: application/json              id = 21
 {"name":"Rina","city":"Dhaka"}
                                        <--  HTTP/1.1 201 Created
                                             Location: /api/students/21
                                             {"id":21,"name":"Rina","city":"Dhaka"}

 GET /api/students/21                   -->  200 OK      {"id":21,...}
 GET /api/students/999                  -->  404 Not Found  {"error":"Student 999 not found"}
 DELETE /api/students/21                -->  204 No Content
```

## কোড উদাহরণ

`curl` দিয়ে একটি API-র সাথে কথা বলা (PowerShell 7, bash ও zsh-এ চলে; Windows PowerShell 5-এ `curl.exe` ব্যবহার করুন):

```bash
curl -i http://localhost:8080/api/students?city=Dhaka
curl -i -X POST http://localhost:8080/api/students \
     -H "Content-Type: application/json" \
     -d '{"name":"Rina","city":"Dhaka"}'
curl -i -X DELETE http://localhost:8080/api/students/21
```

পরে যে Spring Boot controller বানাবেন তার এক ঝলক (Spring লাগে, তাই `norun`):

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

সাধারণ জাভায় JSON body ও status বানালে দেখা যায় framework কী তৈরি করে:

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

## ধাপে ধাপে বিশ্লেষণ

1. `curl -i` status line ও header প্রিন্ট করে, তাই শুধু body নয়, `201 Created` ও `Location`-ও দেখতে পান।
2. `@RequestMapping("/api/students")` collection URL একবারই ঠিক করে; প্রতিটি মেথড একটি HTTP verb এবং হয়তো `/{id}` যোগ করে।
3. `list` `/byCity`-র মতো নতুন URL-এর বদলে filtering-এ query parameter ব্যবহার করে।
4. `create` `ResponseEntity.created(uri)` রিটার্ন করে - 201 status ও `Location` header - এবং তৈরি হওয়া resource JSON হিসেবে।
   `@Valid` আপনার কোড চলার আগেই অবৈধ ইনপুটকে 400 বানিয়ে দেয়।
5. `delete` কোনো body রিটার্ন করে না, তাই `204 No Content`-ই সৎ status।
6. সাধারণ জাভার সংস্করণটি তার দিয়ে ঠিক যা যায় তা-ই প্রিন্ট করে: একটি status line, একটি header ও একটি JSON document। আসল
   কোড হাতে বানানো স্ট্রিংয়ের বদলে Jackson (Spring Boot-এ অন্তর্ভুক্ত) ব্যবহার করে, যা quote-ও নিরাপদে escape করে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে দেখা গেছে একটি সফল create আর একটি অনুপস্থিত resource। আসল endpoint-এর বেশিরভাগ কোড খরচ হয় **কী কী ভুল হতে
পারে** তা নিয়ে। এখানে `POST /api/courses/{courseId}/enrollments` একজন student ভর্তি করে, আর প্রতিটি ব্যর্থতা পায় নিজস্ব
status code ও পড়ার মতো error body।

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

এখানে নতুন যা আছে:

* URL-টি **nested**: enrolment একটি course-এর অংশ, তাই থাকে `/api/courses/{courseId}`-র নিচে।
* যাচাইগুলো চলে সবচেয়ে সস্তা ও মৌলিক (ইনপুট কি ব্যবহারযোগ্য?) থেকে ব্যবসায়িক নিয়মের (আসন আছে কি?) দিকে।
* `409 Conflict` সেইসব রিকোয়েস্টের জন্য, যাদের গঠন ঠিক কিন্তু বর্তমান ডেটার সাথে সংঘর্ষ করে: duplicate বা ভরা কোর্স।
* প্রতিটি error-এর JSON আকার একই (`status`, `detail`), তাই ক্লায়েন্ট এক টুকরো কোড দিয়েই সবগুলো সামলাতে পারে।
* ছয়টি লাইন শুরু হয় `201`, `409`, `400`, `404`, `201` ও `409` দিয়ে; শেষটিতে লেখা থাকে `course is full`।

## সাধারণ ভুলগুলো

* **URL-এ ক্রিয়াপদ** (`/createStudent`, `/deleteStudent?id=3`)। method-ই হলো ক্রিয়াপদ।
* **সবসময় 200 রিটার্ন করা**, আর error লুকিয়ে রাখা body-তে। ক্লায়েন্ট, proxy আর monitoring status code-এর উপর নির্ভর করে।
* **ডেটা বদলাতে GET ব্যবহার।** crawler, prefetching আর retry এটি চালিয়ে দেবে। GET-কে safe হতেই হবে।
* **401 আর 403 গুলিয়ে ফেলা।** 401 = authenticate হয়নি (token নেই/অবৈধ); 403 = authenticate হয়েছে কিন্তু অনুমতি নেই।
* **entity সরাসরি রিটার্ন করা।** JPA entity প্রকাশ করলে ভেতরের field (password hash!) ফাঁস হয় এবং API আপনার ডেটাবেসের সাথে
  আটকে যায়। DTO রিটার্ন করুন।
* **সীমাহীন লিস্ট।** `GET /api/orders` 20 লাখ row রিটার্ন করলে server বসে যাবে। default ভাবেই paginate করুন।
* **চুপচাপ ক্লায়েন্ট ভাঙা।** একটি JSON field-এর নাম বদলালে সেটি ব্যবহার করা প্রতিটি অ্যাপ ভাঙে। field যোগ করুন নির্দ্বিধায়;
  সরানো বা নাম বদলানো শুধু নতুন version-এ।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। আগে উত্তর লিখুন, তারপর লেসন বা Playground-এ মিলিয়ে দেখুন।

1. **URL ডিজাইন করুন।** customer 7-এর order-এর 10টি item সহ page 0 ফেরত দেয় এমন method ও URL লিখুন।
   *প্রত্যাশিত:* `GET /api/customers/7/orders?page=0&size=10`।
2. **status বাছুন।** এই তিনটির status দিন: কোনো token ছাড়া রিকোয়েস্ট, বৈধ ব্যবহারকারী অন্যের order মুছছেন, এবং সফল
   delete। *প্রত্যাশিত:* `401`, `403`, `204`।
3. **একটি নিয়ম যোগ করুন।** enrolment উদাহরণে `DELETE` যোগ করুন: `withdraw(student)` মেথড, যা student ভর্তি থাকলে `204`,
   নইলে `404` রিটার্ন করে এবং আসনটি খালি করে। `rina`-র জন্য দুবার কল করুন। *প্রত্যাশিত:* `204` তারপর `404`, অথচ দুই কলের
   পরেই ডেটা একই।

তৃতীয় অনুশীলনটি দেখায় idempotent হলো **server-এর অবস্থা** নিয়ে কথা, দুবার একই status পাওয়া নিয়ে নয়।

## ছোট অ্যাসাইনমেন্ট

একটি ছোট লাইব্রেরির REST API ডিজাইন করুন (কাগজে বা Markdown ফাইলে): books, members ও loans। প্রতিটি endpoint-এর method, URL,
request body, সফল status ও দুটি error status লিখুন। থাকতে হবে: search ও pagination সহ বইয়ের তালিকা, বই ধার নেওয়া (ইঙ্গিত:
একটি loan তৈরি), বই ফেরত, এবং একজন member-এর loan-এর তালিকা। তারপর যেকোনো public test API-তে (যেমন
`https://jsonplaceholder.typicode.com/posts/1`) `curl` চালিয়ে response-এর status code, `Content-Type` header ও JSON body
চিহ্নিত করুন।

## সারসংক্ষেপ

* REST **resource**-কে URL-এ প্রকাশ করে এবং HTTP **method** দিয়ে সেগুলোর উপর কাজ করে; সাধারণ representation হলো JSON।
* POST তৈরি করে (201 + Location), GET পড়ে (200), PUT বদলে দেয়, PATCH আংশিক বদলায়, DELETE সরায় (204)।
* GET/PUT/DELETE idempotent, POST নয়; GET safe; REST stateless।
* বহুবচন বিশেষ্য, filter ও paging-এ query parameter, সঠিক 4xx/5xx code, DTO ও versioning ব্যবহার করুন।
* পরের ধাপ: **Spring Boot**, যেখানে এই API-গুলো সত্যি সত্যি বানাবেন।
