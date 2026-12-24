---
id: fs-backend-fundamentals
title: "How a Backend Works: Requests, Statelessness and Layers"
module: fs-backend-fundamentals
order: 1
difficulty: beginner
minutes: 40
language: javascript
prerequisites: [fs-javascript-async]
objectives:
  - Describe what a backend server does and follow one HTTP request from the browser to the database and back.
  - Explain why HTTP servers are stateless and where state really lives (database, cache, token, cookie).
  - Split backend code into controller, service and repository layers, each with one job.
  - Recognise which layer a piece of logic belongs in.
challenges: [fs-backend-fundamentals-ch-missing-order-500, fs-backend-fundamentals-ch-env-strings]
quiz:
  - type: choice
    question: A server keeps `let currentUser` in a global variable and sets it on login. What goes wrong when two people use the site at the same time?
    options:
      - "Nothing - each browser gets its own copy of the variable"
      - "Both users share one server process, so one user's requests can see the other user's identity"
      - "The variable is deleted after every request, so nobody stays logged in"
      - "JavaScript does not allow global variables on a server"
    answer: 1
    explanation: One server process handles requests from many users. A global variable is shared by all of them, so identity must travel with each request (token or session cookie), not sit in process memory.
  - type: choice
    question: Where does the rule "a customer may not order more than 10 units of a discounted product" belong?
    options: ["Controller", "Service", "Repository", "The HTML form only"]
    answer: 1
    explanation: It is a business rule. The service layer owns business rules so that every entry point (REST, a CLI, a scheduled job) enforces it. A form check is a nice extra but can be bypassed.
  - type: output
    question: What does this print?
    code: |
      function controller(req) {
        try {
          if (!req.body.title) throw new Error("title is required");
          return 201;
        } catch (e) {
          return e.message === "title is required" ? 400 : 500;
        }
      }
      console.log(controller({ body: {} }), controller({ body: { title: "x" } }), controller({}));
    answer: "400 201 500"
    explanation: The third call has no body at all, so `req.body.title` throws a TypeError whose message is different - it falls through to 500. That is exactly the kind of unexpected crash a server must turn into a clean 500 instead of dying.
  - type: choice
    question: Which statement about the repository layer is correct?
    options:
      - "It decides which HTTP status code to return"
      - "It is the only layer that knows how and where data is stored"
      - "It validates the JSON body of the request"
      - "It renders HTML templates"
    answer: 1
    explanation: The repository hides storage details (SQL, an ORM, a Map in a test). Swap the database and only the repository changes.
  - type: output
    question: What does this print?
    code: |
      const orders = new Map([[1, { owner: "rina", status: "NEW" }]]);
      function cancel(id, user) {
        const order = orders.get(id);
        if (!order) return 404;
        if (order.owner !== user) return 403;
        if (order.status !== "NEW") return 409;
        order.status = "CANCELLED";
        return 200;
      }
      console.log(cancel(1, "karim"), cancel(1, "rina"), cancel(1, "rina"));
    answer: "403 200 409"
    explanation: Karim is not the owner. Rina cancels successfully, and her second attempt conflicts with the new state of the order.
  - type: choice
    question: You run three copies of a server behind a load balancer and keep shopping carts in a variable in memory. What will users see?
    options:
      - "Nothing unusual, the copies share memory"
      - "Carts that seem to disappear and reappear, depending on which copy answers"
      - "Every request fails with a 500"
      - "The load balancer merges the carts automatically"
    answer: 1
    explanation: Each process has its own memory. Shared state must be in a database or cache that all copies can read.
exercise:
  prompt: >
    This handler remembers the logged-in user in a global variable, so the second request - which sends no token -
    is wrongly treated as Rina. Make it stateless: read the user from each request's own `authorization` header and
    return `401` when it is missing. The output must become `200 hello rina`, `401`, `200 hello karim`.
  language: javascript
  starter: |
    let currentUser = null; // shared by EVERY request that reaches this process

    function handle(request) {
      if (request.headers.authorization) {
        currentUser = request.headers.authorization.replace("Bearer ", "");
      }
      if (!currentUser) return "401";
      return "200 hello " + currentUser;
    }

    console.log(handle({ headers: { authorization: "Bearer rina" } }));
    console.log(handle({ headers: {} }));
    console.log(handle({ headers: { authorization: "Bearer karim" } }));
  expectedOutput: |
    200 hello rina
    401
    200 hello karim
  hint: Delete the global variable. Compute a local `user` inside handle() from request.headers.authorization every time.
  solution: |
    function handle(request) {
      const header = request.headers.authorization;
      if (!header || !header.startsWith("Bearer ")) return "401";
      const user = header.slice("Bearer ".length);
      return "200 hello " + user;
    }

    console.log(handle({ headers: { authorization: "Bearer rina" } }));
    console.log(handle({ headers: {} }));
    console.log(handle({ headers: { authorization: "Bearer karim" } }));
---

## Why it matters

When you click "Place order" in a shopping app, the button itself does almost nothing. The real work - checking
stock, charging money, saving the order, emailing a receipt - happens on a computer you never see: the **backend**.
As a full stack developer you will write that code, and you will debug it at 2 a.m. when it misbehaves. Knowing
exactly what happens between "request arrives" and "response leaves" is what lets you find a bug in minutes instead
of hours, and it is the vocabulary every backend framework (Spring Boot, Django, Express) is built on.

## The simple explanation

A **backend server** is a program that runs forever, waits for requests over the network, and answers each one.
Its jobs are:

* **Own the data.** The database lives next to the server, never in the browser.
* **Enforce the rules.** Prices, permissions and limits are checked here, because anything in the browser can be
  edited by the user.
* **Talk to other systems.** Payment gateways, email, SMS, other services.

Every interaction is one **request** and one **response**. A request carries a method (`GET`, `POST`...), a path
(`/api/orders/42`), headers (who you are, what format you send) and optionally a body (JSON). The response carries a
status code, headers and usually a JSON body. The REST APIs lesson covers these in detail; here we look *inside* the server.

### Stateless means "no memory between requests"

HTTP is **stateless**: the server treats every request as if it had never seen you before. Anything it needs - who
you are, which page you want - must be inside that request (usually a token or session cookie in a header).
Real state lives in shared, durable places: the **database**, a **cache** such as Redis, or the token itself.

Why design it this way? Because then *any* copy of the server can answer *any* request. When traffic grows you start
three copies behind a load balancer, and they do not need to agree on anything held in memory.

### Layers: one job per layer

Professional backends split request handling into layers:

| Layer | Its one job | Knows about HTTP? | Knows about SQL? |
|---|---|---|---|
| **Controller** (Django: view) | Read the request, call the service, turn the result into a response and status code | yes | no |
| **Service** | Business rules: "stock must not go negative", "only the owner may cancel" | no | no |
| **Repository** (Django: model manager / ORM) | Load and save data | no | yes |

## Real-world analogy

Think of a busy restaurant. The **waiter** (controller) takes your order, writes it in a standard format and later
brings the plate - but never cooks. The **chef** (service) decides how the dish is made and refuses to serve chicken
that is out of date. The **storeroom keeper** (repository) knows which shelf the rice is on. The chef just asks
"give me 2 kg of rice". If the restaurant moves the storeroom, only the keeper has to learn the new layout.

And the waiter is stateless: they do not remember your face. Your **table number** on the order slip (the token)
tells the kitchen whose food it is, so any waiter can bring it.

## Visual explanation

```text
 Browser                      Backend process                                  Database
 -------                      ----------------------------------------------   --------
 POST /api/tasks  --------->  [ framework: parse HTTP, find route         ]
 {"title":"Call Ayesha"}      [ controller: read body, call service       ]
                              [ service: trim title, apply rules          ]
                              [ repository: INSERT INTO tasks ...         ] --> saves row
                              [ service returns the saved task            ] <-- id = 2
                              [ controller: 201 + JSON                    ]
 201 {"id":2,...} <---------  [ framework: write HTTP response            ]
```

## Code example

The program below fakes the HTTP part (requests are plain objects) so you can see the three layers clearly. Press
**Run**.

```javascript
// ---- repository: the only code that knows how tasks are stored ----
const rows = new Map([[1, { id: 1, title: "Buy milk", done: false }]]);
let nextId = 2;
const taskRepository = {
  findById: (id) => rows.get(id) ?? null,
  save(task) {
    const saved = { ...task, id: nextId++ };
    rows.set(saved.id, saved);
    return saved;
  },
};

// ---- service: business rules, no HTTP, no storage details ----
class NotFoundError extends Error {}
const taskService = {
  getTask(id) {
    const task = taskRepository.findById(id);
    if (!task) throw new NotFoundError(`task ${id} not found`);
    return task;
  },
  createTask(title) {
    return taskRepository.save({ title: title.trim(), done: false });
  },
};

// ---- controller: translate HTTP <-> service calls ----
function taskController(req) {
  try {
    if (req.method === "GET") {
      const id = Number(req.path.split("/").pop());
      return { status: 200, body: taskService.getTask(id) };
    }
    if (req.method === "POST") {
      return { status: 201, body: taskService.createTask(req.body.title) };
    }
    return { status: 405, body: { error: "method not allowed" } };
  } catch (e) {
    if (e instanceof NotFoundError) return { status: 404, body: { error: e.message } };
    return { status: 500, body: { error: "internal server error" } };
  }
}

const requests = [
  { method: "GET", path: "/api/tasks/1" },
  { method: "POST", path: "/api/tasks", body: { title: "  Call Ayesha " } },
  { method: "GET", path: "/api/tasks/7" },
  { method: "POST", path: "/api/tasks", body: {} },
];
for (const req of requests) {
  const res = taskController(req);
  console.log(req.method, req.path, "->", res.status, JSON.stringify(res.body));
}
```

## Step-by-step walkthrough

1. The **repository** is the only place that touches `rows`. In a real app those two functions would run SQL or call
   an ORM; nothing else in the program would change.
2. The **service** throws a named `NotFoundError` when a task is missing. It does not know what a 404 is - a CLI
   tool calling the same service might print "no such task" instead.
3. The **controller** is the translator. It pulls the id out of the path, calls the service, and maps outcomes to
   status codes: success to 200/201, `NotFoundError` to 404, anything unexpected to 500.
4. Request 2 shows the service trimming the title - a business rule applied in one place.
5. Request 4 has no `title`, so `title.trim()` crashes with a `TypeError`. The controller catches it and returns a
   **500** instead of killing the server. A 500 is honest ("our bug"), but it is still a bug: the next lesson adds
   **validation** so this becomes a clear 400.
6. Notice what is *not* in memory between requests: no "current user", no "last task viewed". Only data that belongs
   in the database (`rows`) survives.

## Another worked example

The first example read and created tasks. This one has a use case where the **rules** are the interesting part:
cancelling an order. Watch how the service answers "may this happen?" and the controller only translates the answer
into a status code.

```javascript
const orderRepository = {
  rows: new Map([
    [10, { id: 10, owner: "rina", status: "NEW" }],
    [11, { id: 11, owner: "rina", status: "SHIPPED" }],
  ]),
  findById(id) { return this.rows.get(id) ?? null; },
  update(order) { this.rows.set(order.id, order); return order; },
};

class AppError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function cancelOrder(orderId, user) {                     // service
  const order = orderRepository.findById(orderId);
  if (!order) throw new AppError(404, "order not found");
  if (order.owner !== user) throw new AppError(403, "not your order");
  if (order.status !== "NEW") throw new AppError(409, `cannot cancel a ${order.status} order`);
  return orderRepository.update({ ...order, status: "CANCELLED" });
}

function handleCancel(orderId, user) {                    // controller
  if (!user) return "401 login required";
  try {
    return `200 order ${cancelOrder(orderId, user).id} cancelled`;
  } catch (e) {
    return e instanceof AppError ? `${e.status} ${e.message}` : "500 internal error";
  }
}

console.log(handleCancel(10, null));
console.log(handleCancel(10, "karim"));
console.log(handleCancel(11, "rina"));
console.log(handleCancel(10, "rina"));
console.log(handleCancel(10, "rina"));
```

What is new here:

* One error class carries a status and a message, so the controller needs a single `catch` branch for all expected
  failures. (In a stricter design the service throws names like `NotOwnerError` and the controller picks the number.)
* The order of the checks matters: does it exist, is it yours, is the change allowed now?
* The identity arrives **with every call**; nothing about the user is remembered between requests.
* The five lines are `401 login required`, `403 not your order`, `409 cannot cancel a SHIPPED order`,
  `200 order 10 cancelled` and `409 cannot cancel a CANCELLED order`.

## Common mistakes

* **Fat controllers.** Putting SQL and business rules straight into the route handler works for a demo, then becomes
  impossible to test or reuse. Keep controllers thin.
* **Services that speak HTTP.** A service that returns `{ status: 404 }` or reads `req.headers` cannot be reused by a
  background job. Throw meaningful exceptions; let the controller choose the status.
* **Per-user data in global variables.** It seems to work on your laptop with one user and breaks with two. Use the
  token, the session store or the database.
* **Letting one bad request crash the process.** Always have a last-resort handler that turns unexpected errors into
  a 500 response and a log entry.
* **Trusting the frontend.** Hiding a "Delete" button is not security. The server must check every rule again.

## Try it yourself

Three short drills. Extend the first code example.

1. **Count the tasks.** Add `GET /api/tasks` that returns all tasks, using a new `findAll` in the repository.
   *Expected:* status `200` and an array with `1` task before any POST.
2. **A unit test without HTTP.** Call `taskService.getTask(99)` directly inside `try`.
   *Expected:* the message `task 99 not found`.
3. **Place the rule.** Say which layer holds each: "title is at most 100 characters", "SQL `ORDER BY`", "reply with
   201", "a user may have at most 50 open tasks". *Expected:* controller (input validation), repository,
   controller, service.

If a piece of code needs both `req` and SQL, it is probably doing two layers' jobs.

## Mini assignment

Pick any app you use daily (a food-delivery or ride-sharing app works well). Write down three requests it must send,
for example "list nearby restaurants". For each one, list: the method and path, what the controller reads from the
request, one business rule the service enforces, and which tables the repository touches. Then extend the code
example with a `PATCH /api/tasks/{id}` that marks a task as done, keeping each part in the correct layer.

## Summary

* A backend owns the data, enforces the rules and talks to other systems; the browser is never trusted.
* Each request is handled from scratch - the server is **stateless**; state lives in the database, a cache or the token.
* Statelessness is what lets you run many copies of a server behind a load balancer.
* **Controller** = HTTP translation, **service** = business rules, **repository** = storage.
* Unexpected errors become a 500 response, never a crashed server. Next: validation, error handling, logging and
  configuration.
