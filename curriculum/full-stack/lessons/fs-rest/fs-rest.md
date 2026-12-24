---
id: fs-rest
title: "REST APIs: Resources, Methods and Status Codes"
module: fs-rest
order: 1
difficulty: intermediate
minutes: 50
language: javascript
prerequisites: [fs-javascript-async]
objectives:
  - Design resource-oriented URLs and map CRUD to HTTP methods.
  - Return the right status codes and a consistent JSON error shape.
  - Implement pagination, filtering and sorting with query parameters.
  - Call a REST API correctly from the frontend, and explain idempotency.
challenges: [fs-rest-ch-mini-router]
projects: [fs-student-portal, fs-blog-platform, fs-ecommerce]
quiz:
  - type: choice
    question: Which request creates a new student?
    options: ["GET /api/createStudent", "POST /api/students", "PUT /api/students/new", "GET /api/students?create=true"]
    answer: 1
    explanation: URLs name resources (plural nouns); the method expresses the action. POST to the collection creates a member.
  - type: choice
    question: A client sends a valid token but tries to delete a student without the ADMIN role. Which status code fits?
    options: ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"]
    answer: 2
    explanation: 401 means "who are you?" (missing or invalid credentials). 403 means "I know who you are, and you may not do this".
  - type: output
    question: What does this print?
    code: |
      const params = new URLSearchParams({ page: "0", size: "20", search: "rina akter" });
      console.log(params.toString());
    answer: "page=0&size=20&search=rina+akter"
    explanation: URLSearchParams joins pairs with & and encodes the space in the value as +.
  - type: choice
    question: Which methods are idempotent - repeating the same request leaves the server in the same state?
    options: ["POST only", "GET, PUT and DELETE", "POST and PATCH", "None"]
    answer: 1
    explanation: PUT replaces with the same data, DELETE of a deleted item stays deleted, GET changes nothing. Repeating a POST usually creates duplicates.
  - type: choice
    question: A POST creates a student successfully. What is the most appropriate response?
    options:
      - "200 with an empty body"
      - "201 Created with the new student (including its id) and ideally a Location header"
      - "204 No Content"
      - "302 redirect to the home page"
    answer: 1
    explanation: 201 signals creation; returning the created resource saves the client another request.
  - type: output
    question: What does this print?
    code: |
      const total = 45, size = 20;
      const totalPages = Math.ceil(total / size);
      const items = Array.from({ length: total }, (_, i) => i + 1);
      console.log(totalPages, items.slice(2 * size, 3 * size).length);
    answer: "3 5"
    explanation: 45 items in pages of 20 need 3 pages. Page number 2 (counting from 0) holds only the last 5 items.
  - type: choice
    question: A client sends `GET /api/students?size=1000000`. What is the best server behaviour?
    options:
      - "Return a million rows because the client asked"
      - "Limit size to a maximum such as 100"
      - "Return 401"
      - "Delete the parameter and return every row"
    answer: 1
    explanation: A client must not be able to make one request load the whole table. The server sets a maximum page size (rejecting with 400 is also reasonable).
exercise:
  prompt: >
    Complete `buildQuery(filters)` so it returns a query string for the students endpoint, skipping filters that are
    empty strings, null or undefined. Use URLSearchParams. The program prints two URLs.
  language: javascript
  starter: |
    function buildQuery(filters) {
      // TODO: keep only meaningful values and encode them
      return "";
    }

    console.log("/api/students?" + buildQuery({ page: 2, size: 20, sort: "lastName,asc", search: "kha" }));
    console.log("/api/students?" + buildQuery({ page: 0, size: 10, sort: "", search: null }));
  expectedOutput: |
    /api/students?page=2&size=20&sort=lastName%2Casc&search=kha
    /api/students?page=0&size=10
  hint: "const params = new URLSearchParams(); for each [key, value] of Object.entries(filters), append when value !== '' && value != null; return params.toString()."
  solution: |
    function buildQuery(filters) {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(filters)) {
        if (value !== "" && value !== null && value !== undefined) {
          params.append(key, String(value));
        }
      }
      return params.toString();
    }

    console.log("/api/students?" + buildQuery({ page: 2, size: 20, sort: "lastName,asc", search: "kha" }));
    console.log("/api/students?" + buildQuery({ page: 0, size: 10, sort: "", search: null }));
---

## Why it matters

The frontend and backend of a full stack application talk through an **API**, and the most common style on the web is
**REST over HTTP with JSON**. A clean API lets a React app, a mobile app and a partner's integration all use the same
backend; a messy one leaks bugs into every client. This academy's own starter projects follow one shared contract
(`starter-projects/API_CONTRACT.md`) so that a React client can talk to either the Spring Boot or the Django backend
unchanged - a small, real demonstration of why API design matters.

## The simple explanation

REST organises an API around **resources** - things like students, courses, orders - each with a URL. You act on them
with standard **HTTP methods**:

| Action | Method + URL | Success status |
|---|---|---|
| List (paged, filtered) | `GET /api/students?page=0&size=20&search=kha` | 200 |
| Read one | `GET /api/students/42` | 200 (404 if missing) |
| Create | `POST /api/students` + JSON body | 201 + created object |
| Replace | `PUT /api/students/42` + full JSON body | 200 |
| Partial update | `PATCH /api/students/42` + changed fields | 200 |
| Delete | `DELETE /api/students/42` | 204, no body |
| Sub-resource | `POST /api/students/42/enrollments` | 201 |

Rules of thumb:

* URLs are **nouns**, plural, lowercase, no verbs: `/api/students`, not `/api/getStudents`.
* The **status code** tells the client what happened before it reads the body:
  2xx success, 4xx the client did something wrong, 5xx the server failed.
  The ones you will use daily: `200, 201, 204, 400, 401, 403, 404, 409 (conflict, e.g. duplicate email), 422, 500`.
* **Errors have one consistent JSON shape** across the whole API, for example
  `{ "status": 400, "error": "Bad Request", "message": "Validation failed", "fieldErrors": { "email": "..." } }`.
* **Query parameters** filter, sort and paginate collections. Return page metadata
  (`page, size, totalElements, totalPages`) so the UI can draw pagination.
* **Idempotent** methods (GET, PUT, DELETE) can be safely retried; POST cannot, so guard against double submits.
* REST is **stateless**: each request carries everything needed, including authentication (a token or cookie).

## Real-world analogy

A REST API is like a well-run library counter. Every book (resource) has a catalogue number (URL). You use a small
set of standard request slips - borrow (GET), donate (POST), replace a damaged copy (PUT), withdraw (DELETE) - rather
than inventing a new form for every situation. The librarian always replies with a clear stamp: "done" (200),
"added, here is its number" (201), "no such book" (404), "you need a membership card" (401), "members cannot take
reference books" (403).

## Code example

A frontend API client for the academy's Student Management API (needs a running backend, so `norun`):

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

And a runnable server-side view of the same rules - deciding the status for each situation:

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

## Step-by-step walkthrough

1. `api()` is a single place for the base URL, JSON headers, the bearer token and error handling - every component
   calls this instead of `fetch` directly.
2. A `204` has no body, so the function returns `null` instead of trying to parse JSON.
3. For error statuses it reads the API's error JSON and throws an `Error` carrying `status` and `fieldErrors`, so a
   form can show "email must be a well-formed email address" next to the right input.
4. `URLSearchParams` encodes query values safely (spaces, commas, non-English letters).
5. In the runnable part, the checks run in a deliberate order: authentication (401), then authorisation (403), then
   validation (400), then conflicts with existing data (409), then success (201). Checking permissions first avoids
   leaking information to users who should not even learn whether an email exists.

## Another worked example

The first example decided the status of a create request. This one builds the **list** endpoint, where most real
API work happens: filtering, safe sorting, pagination and the page metadata a UI needs.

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

What is new here:

* Query values are untrusted text: they are converted, given defaults and limited to a sensible range.
* Only fields in `SORTABLE` may be used for sorting - a **whitelist**. Passing a client's text straight into SQL
  `ORDER BY` would be a security hole.
* Filter first, then sort, then cut the page; `totalElements` counts the matches, not only this page.
* The first line is
  `{"status":200,"body":{"content":["Rafi","Mitu"],"page":0,"size":2,"totalElements":3,"totalPages":2}}`, the second
  `["Ayesha"]` and the third `{"status":400,"body":{"message":"cannot sort by password"}}`.

## Common mistakes

* **Verbs in URLs and everything as POST** (`POST /api/deleteStudent`). Use methods for actions.
* **Always returning 200** with `{ "success": false }` in the body. Clients, caches and monitoring rely on status codes.
* **Mixing 401 and 403.** 401 = not authenticated; 403 = authenticated but not allowed.
* **Unbounded lists.** `GET /api/students` returning 100,000 rows hurts everyone; paginate by default.
* **Different error shapes per endpoint.** The frontend then needs special code everywhere.
* **Ignoring `res.ok` in the client** and trying to render an error object as data.
* **Breaking changes without versioning.** Renaming a field breaks deployed apps; add fields, deprecate, or version
  (`/api/v2/...`).

## Try it yourself

Three short drills.

1. **Design URLs.** Write the method and URL for: list the courses of student 7, remove student 7 from course 3.
   *Expected:* `GET /api/students/7/courses` and `DELETE /api/students/7/courses/3`.
2. **Pick the status.** A duplicate email on create; an expired token; a successful delete; a database crash.
   *Expected:* `409`, `401`, `204`, `500`.
3. **Search filter.** Add a `search` parameter to `listStudents` that matches part of a name, ignoring case.
   *Expected:* `search=a` with the default sort returns `Ayesha, Karim, Rafi`.

Before you invent a new endpoint, check whether a query parameter on an existing resource already says it.

## Mini assignment

Read `starter-projects/API_CONTRACT.md`. For each endpoint write down the method, URL, success status and at least two
error statuses with the situation that causes them. Then design (on paper) the endpoints for a "teachers" resource
with search, pagination and a sub-resource for the courses they teach, following the same conventions. Finally, use
`curl` or a REST client against one of the starter backends to create, read, update and delete a student.

## Summary

* REST models resources with noun URLs and uses HTTP methods for actions.
* Status codes communicate outcomes; keep one consistent JSON error format.
* Paginate, filter and sort with query parameters and return page metadata.
* GET, PUT and DELETE are idempotent; POST is not.
* Centralise API calls in the frontend and always handle non-2xx responses.
