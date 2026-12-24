---
title: "REST API: Resource, Method এবং Status Code"
objectives:
  - resource-কেন্দ্রিক URL ডিজাইন করা এবং CRUD-কে HTTP method-এ রূপ দেওয়া।
  - সঠিক status code এবং একই আকৃতির JSON error ফেরত দেওয়া।
  - query parameter দিয়ে pagination, filtering ও sorting করা।
  - frontend থেকে REST API ঠিকভাবে call করা এবং idempotency ব্যাখ্যা করা।
quiz:
  - question: কোন রিকোয়েস্টটি নতুন student তৈরি করে?
    options: ["GET /api/createStudent", "POST /api/students", "PUT /api/students/new", "GET /api/students?create=true"]
    explanation: URL resource-এর নাম দেয় (বহুবচন বিশেষ্য); কাজটি প্রকাশ করে method। collection-এ POST করলে একটি সদস্য তৈরি হয়।
  - question: একজন client বৈধ token পাঠিয়েছে, কিন্তু ADMIN role ছাড়াই একটি student মুছতে চাইছে। কোন status code মানানসই?
    options: ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"]
    explanation: 401 মানে "আপনি কে?" (credential নেই বা অবৈধ)। 403 মানে "আপনি কে তা জানি, কিন্তু এ কাজ আপনি করতে পারবেন না"।
  - question: এটি কী প্রিন্ট করে?
    explanation: URLSearchParams জোড়াগুলো & দিয়ে জোড়ে এবং মানের ভেতরের space-কে + হিসেবে encode করে।
  - question: কোন method-গুলো idempotent - একই রিকোয়েস্ট বারবার পাঠালেও সার্ভার একই অবস্থায় থাকে?
    options: ["শুধু POST", "GET, PUT এবং DELETE", "POST এবং PATCH", "কোনোটিই না"]
    explanation: PUT একই ডেটা দিয়ে বদলায়, মোছা item আবার DELETE করলেও মোছাই থাকে, GET কিছু বদলায় না। POST বারবার পাঠালে সাধারণত duplicate তৈরি হয়।
  - question: একটি POST সফলভাবে student তৈরি করল। সবচেয়ে উপযুক্ত response কোনটি?
    options:
      - "খালি body সহ 200"
      - "নতুন student (id সহ) এবং আদর্শভাবে একটি Location header সহ 201 Created"
      - "204 No Content"
      - "home page-এ 302 redirect"
    explanation: 201 তৈরি হওয়ার সংকেত দেয়; তৈরি হওয়া resource ফেরত দিলে client-কে আরেকটি রিকোয়েস্ট করতে হয় না।
  - question: এটি কী প্রিন্ট করে?
    explanation: 20 করে পেজে 45টি item-এর জন্য 3টি পেজ লাগে। 2 নম্বর পেজে (0 থেকে গুনে) থাকে শুধু শেষ 5টি item।
  - question: একজন client পাঠাল `GET /api/students?size=1000000`। সার্ভারের সবচেয়ে ভালো আচরণ কী?
    options:
      - "client চেয়েছে বলে দশ লক্ষ row ফেরত দেওয়া"
      - "size-কে সর্বোচ্চ একটি সীমায়, যেমন 100, বেঁধে দেওয়া"
      - "401 ফেরত দেওয়া"
      - "parameter মুছে সব row ফেরত দেওয়া"
    explanation: একটি রিকোয়েস্টে কোনো client যেন পুরো টেবিল load করাতে না পারে। সার্ভার সর্বোচ্চ page size ঠিক করে দেয় (400 দিয়ে বাতিল করাও যুক্তিসঙ্গত)।
exercise:
  prompt: >
    `buildQuery(filters)` সম্পূর্ণ করুন যাতে এটি students endpoint-এর জন্য query string ফেরত দেয় এবং খালি স্ট্রিং, null বা
    undefined filter-গুলো বাদ দেয়। URLSearchParams ব্যবহার করুন। প্রোগ্রাম দুটি URL প্রিন্ট করে।
  hint: "const params = new URLSearchParams(); Object.entries(filters)-এর প্রতিটি [key, value]-এর জন্য value !== '' && value != null হলে append করুন; params.toString() ফেরত দিন।"
---

## কেন এটা গুরুত্বপূর্ণ

full stack অ্যাপ্লিকেশনের frontend ও backend কথা বলে একটি **API** দিয়ে, আর ওয়েবে সবচেয়ে প্রচলিত ধরনটি হলো **HTTP-র
উপর JSON সহ REST**। পরিচ্ছন্ন API থাকলে React অ্যাপ, mobile অ্যাপ আর partner-এর integration সবাই একই backend ব্যবহার করতে
পারে; অগোছালো API প্রতিটি client-এ বাগ ছড়ায়। এই academy-র starter প্রজেক্টগুলো একটি সাধারণ contract
(`starter-projects/API_CONTRACT.md`) মেনে চলে, যাতে একই React client কোনো বদল ছাড়াই Spring Boot বা Django - যেকোনো
backend-এর সাথে কথা বলতে পারে - API ডিজাইন কেন গুরুত্বপূর্ণ তার ছোট কিন্তু বাস্তব প্রমাণ।

## সহজ ব্যাখ্যা

REST একটি API-কে সাজায় **resource** ঘিরে - student, course, order-এর মতো জিনিস - প্রতিটির একটি URL। আপনি সেগুলোর উপর কাজ
করেন প্রচলিত **HTTP method** দিয়ে:

| কাজ | Method + URL | সফল status |
|---|---|---|
| লিস্ট (পেজ ভাগ, filter সহ) | `GET /api/students?page=0&size=20&search=kha` | 200 |
| একটি পড়া | `GET /api/students/42` | 200 (না থাকলে 404) |
| তৈরি | `POST /api/students` + JSON body | 201 + তৈরি হওয়া অবজেক্ট |
| বদলে দেওয়া | `PUT /api/students/42` + পুরো JSON body | 200 |
| আংশিক আপডেট | `PATCH /api/students/42` + বদলানো field | 200 |
| মুছে ফেলা | `DELETE /api/students/42` | 204, body নেই |
| Sub-resource | `POST /api/students/42/enrollments` | 201 |

কিছু মোটা নিয়ম:

* URL হবে **বিশেষ্য**, বহুবচন, ছোট হাতের, কোনো ক্রিয়াপদ নয়: `/api/students`, `/api/getStudents` নয়।
* **status code** body পড়ার আগেই client-কে জানায় কী হলো: 2xx সফল, 4xx client ভুল করেছে, 5xx সার্ভার ব্যর্থ। প্রতিদিন যেগুলো
  লাগবে: `200, 201, 204, 400, 401, 403, 404, 409 (conflict, e.g. duplicate email), 422, 500`।
* পুরো API জুড়ে **error-এর JSON আকৃতি একটিই**, যেমন
  `{ "status": 400, "error": "Bad Request", "message": "Validation failed", "fieldErrors": { "email": "..." } }`।
* **query parameter** collection-কে filter, sort ও পেজে ভাগ করে। পেজের metadata (`page, size, totalElements, totalPages`)
  ফেরত দিন, যাতে UI pagination আঁকতে পারে।
* **idempotent** method (GET, PUT, DELETE) নিরাপদে আবার পাঠানো যায়; POST যায় না, তাই দুবার submit হওয়া আটকান।
* REST **stateless**: authentication (token বা cookie) সহ প্রয়োজনীয় সবকিছু প্রতিটি রিকোয়েস্টে থাকে।

## বাস্তব জীবনের উপমা

REST API হলো সুচালিত একটি লাইব্রেরি কাউন্টারের মতো। প্রতিটি বইয়ের (resource) একটি catalogue নম্বর (URL) আছে। প্রতিটি
পরিস্থিতির জন্য নতুন form না বানিয়ে আপনি অল্প কয়েকটি মানক slip ব্যবহার করেন - ধার নেওয়া (GET), দান করা (POST), নষ্ট কপি
বদলানো (PUT), প্রত্যাহার (DELETE)। গ্রন্থাগারিক সবসময় স্পষ্ট সিল দিয়ে উত্তর দেন: "হয়ে গেছে" (200), "যোগ হলো, নম্বরটি এই"
(201), "এমন বই নেই" (404), "সদস্য কার্ড লাগবে" (401), "সদস্যরা reference বই নিতে পারেন না" (403)।

## কোড উদাহরণ

academy-র Student Management API-র জন্য একটি frontend API client (চালু backend লাগে, তাই `norun`):

```javascript norun
const BASE = "http://localhost:8000";

async function api(path, { method = "GET", body, token } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.message || `HTTP ${res.status}`);
    err.status = res.status;
    err.fieldErrors = data?.fieldErrors || {};
    throw err;
  }
  return data;
}

const listStudents = (token, page = 0, search = "") =>
  api(`/api/students?${new URLSearchParams({ page, size: 20, sort: "lastName,asc", search })}`, { token });
const createStudent = (token, student) => api("/api/students", { method: "POST", body: student, token });
const deleteStudent = (token, id) => api(`/api/students/${id}`, { method: "DELETE", token });
```

আর একই নিয়মগুলোর সার্ভার-দিকের একটি চালানো যায় এমন রূপ - প্রতিটি পরিস্থিতির status ঠিক করা:

```javascript
const students = new Map([[1, { id: 1, email: "ayesha@example.org" }]]);

function createStudentStatus(body, role) {
  if (role === null) return 401;
  if (role !== "ADMIN") return 403;
  if (!body.email || !body.email.includes("@")) return 400;
  if ([...students.values()].some(s => s.email === body.email)) return 409;
  return 201;
}

console.log(createStudentStatus({ email: "new@example.org" }, null));
console.log(createStudentStatus({ email: "new@example.org" }, "USER"));
console.log(createStudentStatus({ email: "not-an-email" }, "ADMIN"));
console.log(createStudentStatus({ email: "ayesha@example.org" }, "ADMIN"));
console.log(createStudentStatus({ email: "new@example.org" }, "ADMIN"));
```

## ধাপে ধাপে বিশ্লেষণ

1. `api()` হলো base URL, JSON header, bearer token ও error handling-এর একক জায়গা - প্রতিটি component সরাসরি `fetch` না করে
   এটি call করে।
2. `204`-এ body থাকে না, তাই ফাংশনটি JSON parse করার চেষ্টা না করে `null` ফেরত দেয়।
3. error status হলে এটি API-র error JSON পড়ে `status` ও `fieldErrors` সহ একটি `Error` ছোঁড়ে, যাতে form সঠিক input-এর পাশে
   "email must be a well-formed email address" দেখাতে পারে।
4. `URLSearchParams` query মানগুলো নিরাপদে encode করে (space, কমা, ইংরেজি নয় এমন অক্ষর)।
5. চালানো যায় এমন অংশে যাচাইগুলো একটি সুচিন্তিত ক্রমে হয়: authentication (401), তারপর authorisation (403), তারপর validation
   (400), তারপর বিদ্যমান ডেটার সাথে conflict (409), তারপর সাফল্য (201)। আগে permission যাচাই করলে যাদের জানারই কথা নয় email-টি
   আছে কি না, তাদের কাছে তথ্য ফাঁস হয় না।

## আরেকটি উদাহরণ

প্রথম উদাহরণে তৈরি করার রিকোয়েস্টের status ঠিক করা হয়েছিল। এবার **list** endpoint বানানো হবে, যেখানে API-র আসল কাজের বড়
অংশ: filtering, নিরাপদ sorting, pagination এবং UI-এর দরকারি পেজ metadata।

```javascript
const students = [
  { id: 1, name: "Ayesha", grade: 9 },
  { id: 2, name: "Karim", grade: 10 },
  { id: 3, name: "Mitu", grade: 9 },
  { id: 4, name: "Rafi", grade: 9 },
];
const SORTABLE = ["id", "name"];

function listStudents(query) {
  const params = new URLSearchParams(query);
  const page = Math.max(0, Number(params.get("page") ?? 0) || 0);
  const size = Math.min(100, Math.max(1, Number(params.get("size") ?? 20) || 20));
  const [field, direction = "asc"] = (params.get("sort") ?? "id,asc").split(",");
  if (!SORTABLE.includes(field)) return { status: 400, body: { message: `cannot sort by ${field}` } };

  const grade = params.get("grade");
  const matches = students.filter(s => !grade || s.grade === Number(grade));
  const sign = direction === "desc" ? -1 : 1;
  const sorted = [...matches].sort((a, b) => (a[field] > b[field] ? sign : -sign));
  const content = sorted.slice(page * size, (page + 1) * size).map(s => s.name);
  const totalPages = Math.ceil(matches.length / size);
  return { status: 200, body: { content, page, size, totalElements: matches.length, totalPages } };
}

console.log(JSON.stringify(listStudents("grade=9&sort=name,desc&size=2")));
console.log(JSON.stringify(listStudents("grade=9&sort=name,desc&size=2&page=1").body.content));
console.log(JSON.stringify(listStudents("sort=password")));
```

এখানে নতুন যা আছে:

* query-র মান অবিশ্বস্ত text: সেগুলো রূপান্তর করা হয়, ডিফল্ট দেওয়া হয় এবং যুক্তিসঙ্গত সীমায় বাঁধা হয়।
* sorting-এ কেবল `SORTABLE`-এর field ব্যবহার করা যায় - একটি **whitelist**। client-এর লেখা সোজা SQL `ORDER BY`-তে বসানো হলে
  তা হতো নিরাপত্তার ফাঁক।
* আগে filter, তারপর sort, তারপর পেজ কাটা; `totalElements` গোনে মিলে যাওয়া সবগুলো, শুধু এই পেজেরগুলো নয়।
* প্রথম লাইনটি
  `{"status":200,"body":{"content":["Rafi","Mitu"],"page":0,"size":2,"totalElements":3,"totalPages":2}}`, দ্বিতীয়টি
  `["Ayesha"]` আর তৃতীয়টি `{"status":400,"body":{"message":"cannot sort by password"}}`।

## সাধারণ ভুলগুলো

* **URL-এ ক্রিয়াপদ আর সবকিছু POST** (`POST /api/deleteStudent`)। কাজের জন্য method ব্যবহার করুন।
* body-তে `{ "success": false }` দিয়ে **সবসময় 200 ফেরত দেওয়া**। client, cache ও monitoring status code-এর উপর নির্ভর করে।
* **401 আর 403 গুলিয়ে ফেলা।** 401 = authenticate করা হয়নি; 403 = authenticate হয়েছে কিন্তু অনুমতি নেই।
* **সীমাহীন লিস্ট।** `GET /api/students` 100,000 row ফেরত দিলে সবার ক্ষতি; ডিফল্টভাবেই পেজে ভাগ করুন।
* **endpoint ভেদে ভিন্ন error আকৃতি।** তখন frontend-এ সবখানে আলাদা কোড লাগে।
* client-এ **`res.ok` উপেক্ষা** করে error অবজেক্টকে ডেটা ভেবে render করার চেষ্টা।
* **versioning ছাড়া breaking change।** field-এর নাম বদলালে deploy হওয়া অ্যাপ ভেঙে যায়; field যোগ করুন, deprecate করুন, বা
  version দিন (`/api/v2/...`)।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **URL ডিজাইন করুন।** method ও URL লিখুন: ৭ নম্বর student-এর course-এর লিস্ট, ৭ নম্বর student-কে ৩ নম্বর course থেকে সরানো।
   *প্রত্যাশিত:* `GET /api/students/7/courses` এবং `DELETE /api/students/7/courses/3`।
2. **Status বাছুন।** তৈরি করার সময় duplicate email; মেয়াদোত্তীর্ণ token; সফল delete; ডেটাবেস crash।
   *প্রত্যাশিত:* `409`, `401`, `204`, `500`।
3. **Search filter।** `listStudents`-এ একটি `search` parameter যোগ করুন, যা বড়-ছোট হাতের পার্থক্য উপেক্ষা করে নামের অংশ
   মেলায়। *প্রত্যাশিত:* ডিফল্ট sort-এ `search=a` দেয় `Ayesha, Karim, Rafi`।

নতুন endpoint বানানোর আগে দেখুন বিদ্যমান resource-এর একটি query parameter-ই কাজটি করে কি না।

## ছোট অ্যাসাইনমেন্ট

`starter-projects/API_CONTRACT.md` পড়ুন। প্রতিটি endpoint-এর method, URL, সফল status এবং অন্তত দুটি error status ও তাদের
কারণ হওয়া পরিস্থিতি লিখুন। তারপর একই রীতি মেনে (কাগজে) "teachers" resource-এর endpoint ডিজাইন করুন - search, pagination
এবং তাঁরা যে course পড়ান তার sub-resource সহ। শেষে `curl` বা কোনো REST client দিয়ে starter backend-গুলোর একটিতে একটি
student তৈরি, পড়া, আপডেট ও মুছে দেখুন।

## সারসংক্ষেপ

* REST বিশেষ্য URL দিয়ে resource মডেল করে এবং কাজের জন্য HTTP method ব্যবহার করে।
* status code ফলাফল জানায়; একটিই JSON error format রাখুন।
* query parameter দিয়ে পেজে ভাগ, filter ও sort করুন এবং পেজ metadata ফেরত দিন।
* GET, PUT ও DELETE idempotent; POST নয়।
* frontend-এ API call এক জায়গায় রাখুন এবং 2xx নয় এমন response সবসময় সামলান।
