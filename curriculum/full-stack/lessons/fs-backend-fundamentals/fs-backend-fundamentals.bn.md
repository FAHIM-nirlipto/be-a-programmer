---
title: "Backend কীভাবে কাজ করে: Request, Statelessness এবং Layer"
objectives:
  - একটি backend সার্ভার কী করে তা বর্ণনা করা এবং একটি HTTP রিকোয়েস্টকে ব্রাউজার থেকে ডেটাবেস ও ফিরে আসা পর্যন্ত অনুসরণ করা।
  - HTTP সার্ভার কেন stateless এবং state আসলে কোথায় থাকে (ডেটাবেস, cache, token, cookie) তা ব্যাখ্যা করা।
  - backend কোডকে controller, service ও repository layer-এ ভাগ করা, প্রতিটির একটি করে কাজ।
  - কোনো একটি logic কোন layer-এর তা চিনতে পারা।
quiz:
  - question: একটি সার্ভার global ভেরিয়েবলে `let currentUser` রাখে এবং login-এ সেটি বসায়। দুজন একই সময়ে সাইট ব্যবহার করলে কী সমস্যা হবে?
    options:
      - "কিছুই না - প্রতিটি ব্রাউজার ভেরিয়েবলটির নিজস্ব কপি পায়"
      - "দুই ব্যবহারকারী একই সার্ভার process ভাগ করে, তাই একজনের রিকোয়েস্ট অন্যজনের পরিচয় দেখতে পারে"
      - "প্রতিটি রিকোয়েস্টের পর ভেরিয়েবলটি মুছে যায়, তাই কেউ login থাকে না"
      - "সার্ভারে JavaScript global ভেরিয়েবল অনুমোদন করে না"
    explanation: একটি সার্ভার process অনেক ব্যবহারকারীর রিকোয়েস্ট সামলায়। global ভেরিয়েবল সবাই ভাগ করে, তাই পরিচয় প্রতিটি রিকোয়েস্টের সাথে আসতে হবে (token বা session cookie), process memory-তে বসে থাকা চলবে না।
  - question: '"একজন গ্রাহক ছাড়ের পণ্য 10 ইউনিটের বেশি অর্ডার করতে পারবেন না" - এই নিয়ম কোথায় থাকবে?'
    options: ["Controller", "Service", "Repository", "শুধু HTML form-এ"]
    explanation: এটি একটি business rule। service layer business rule-এর মালিক, যাতে প্রতিটি প্রবেশপথ (REST, CLI, নির্ধারিত job) সেটি মানে। form-এ যাচাই বাড়তি সুবিধা, কিন্তু এড়িয়ে যাওয়া যায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: তৃতীয় call-এ কোনো body-ই নেই, তাই `req.body.title` ভিন্ন বার্তার একটি TypeError তোলে - সেটি 500-এ গিয়ে পড়ে। ঠিক এই ধরনের অপ্রত্যাশিত crash-কে সার্ভারের মরে না গিয়ে পরিচ্ছন্ন 500 বানাতে হয়।
  - question: repository layer সম্পর্কে কোন বক্তব্যটি সঠিক?
    options:
      - "কোন HTTP status code ফেরত যাবে তা সে ঠিক করে"
      - "ডেটা কীভাবে ও কোথায় জমা থাকে তা কেবল এই layer-ই জানে"
      - "এটি রিকোয়েস্টের JSON body validate করে"
      - "এটি HTML template render করে"
    explanation: repository storage-এর খুঁটিনাটি (SQL, ORM, টেস্টের Map) আড়াল করে। ডেটাবেস বদলালে কেবল repository বদলায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: করিম মালিক নন। রিনা সফলভাবে cancel করেন, আর দ্বিতীয় চেষ্টাটি অর্ডারের নতুন অবস্থার সাথে conflict করে।
  - question: আপনি load balancer-এর পেছনে সার্ভারের তিনটি কপি চালান এবং shopping cart রাখেন memory-র একটি ভেরিয়েবলে। ব্যবহারকারীরা কী দেখবেন?
    options:
      - "অস্বাভাবিক কিছু না, কপিগুলো memory ভাগ করে"
      - "cart কখনো হারায়, কখনো ফিরে আসে - কোন কপি উত্তর দিচ্ছে তার উপর নির্ভর করে"
      - "প্রতিটি রিকোয়েস্ট 500 দিয়ে ব্যর্থ হয়"
      - "load balancer নিজেই cart-গুলো মিশিয়ে দেয়"
    explanation: প্রতিটি process-এর নিজস্ব memory। শেয়ার করা state রাখতে হবে এমন ডেটাবেস বা cache-এ, যা সব কপি পড়তে পারে।
exercise:
  prompt: >
    এই handler login করা ব্যবহারকারীকে global ভেরিয়েবলে মনে রাখে, তাই token ছাড়া পাঠানো দ্বিতীয় রিকোয়েস্টকে ভুল করে
    Rina ধরে নেয়। এটিকে stateless করুন: প্রতিটি রিকোয়েস্টের নিজের `authorization` header থেকে ব্যবহারকারী পড়ুন এবং না
    থাকলে `401` ফেরত দিন। আউটপুট হতে হবে `200 hello rina`, `401`, `200 hello karim`।
  hint: global ভেরিয়েবলটি মুছে ফেলুন। handle()-এর ভেতরে প্রতিবার request.headers.authorization থেকে একটি local `user` হিসাব করুন।
---

## কেন এটা গুরুত্বপূর্ণ

shopping অ্যাপে "Place order" ক্লিক করলে বাটনটি নিজে প্রায় কিছুই করে না। আসল কাজ - stock যাচাই, টাকা কাটা, অর্ডার জমা,
রসিদ email করা - হয় এমন এক কম্পিউটারে যা আপনি কখনো দেখেন না: **backend**। full stack ডেভেলপার হিসেবে এই কোড আপনিই
লিখবেন, আর বেয়াড়া আচরণ করলে রাত ২টায় আপনিই debug করবেন। "রিকোয়েস্ট এল" আর "রেসপন্স গেল" - এর মাঝে ঠিক কী ঘটে তা জানলেই
ঘণ্টার বদলে মিনিটে বাগ খুঁজে পাওয়া যায়, আর প্রতিটি backend framework (Spring Boot, Django, Express) এই শব্দভান্ডারের উপরই
দাঁড়িয়ে।

## সহজ ব্যাখ্যা

**Backend সার্ভার** হলো একটি প্রোগ্রাম যা অনবরত চলে, network থেকে রিকোয়েস্টের অপেক্ষা করে এবং প্রতিটির উত্তর দেয়। এর
কাজ:

* **ডেটার মালিক হওয়া।** ডেটাবেস থাকে সার্ভারের পাশে, কখনো ব্রাউজারে নয়।
* **নিয়ম প্রয়োগ করা।** দাম, permission আর সীমা এখানে যাচাই হয়, কারণ ব্রাউজারের যেকোনো কিছু ব্যবহারকারী বদলে ফেলতে পারেন।
* **অন্য সিস্টেমের সাথে কথা বলা।** payment gateway, email, SMS, অন্যান্য service।

প্রতিটি আদান-প্রদান একটি **request** আর একটি **response**। request-এ থাকে method (`GET`, `POST`...), path
(`/api/orders/42`), header (আপনি কে, কোন format পাঠাচ্ছেন) আর ঐচ্ছিকভাবে body (JSON)। response-এ থাকে status code,
header এবং সাধারণত একটি JSON body। REST লেসনে এগুলোর সাথে পরিচয় হবে; এখানে আমরা সার্ভারের *ভেতরে* তাকাই।

### Stateless মানে "রিকোয়েস্টের মাঝে কোনো স্মৃতি নেই"

HTTP **stateless**: সার্ভার প্রতিটি রিকোয়েস্টকে এমনভাবে দেখে যেন আপনাকে আগে কখনো দেখেনি। তার যা লাগে - আপনি কে, কোন পেজ
চান - সবই থাকতে হবে সেই রিকোয়েস্টে (সাধারণত header-এ token বা session cookie)। আসল state থাকে শেয়ার করা, স্থায়ী জায়গায়:
**ডেটাবেস**, Redis-এর মতো **cache**, অথবা token নিজেই।

এভাবে বানানোর কারণ কী? তাহলে সার্ভারের *যেকোনো* কপি *যেকোনো* রিকোয়েস্টের উত্তর দিতে পারে। traffic বাড়লে load balancer-এর
পেছনে তিনটি কপি চালু করুন; memory-তে রাখা কিছু নিয়ে তাদের একমত হওয়ার দরকার নেই।

### Layer: প্রতি layer-এ একটি কাজ

পেশাদার backend রিকোয়েস্ট সামলানোকে layer-এ ভাগ করে:

| Layer | তার একমাত্র কাজ | HTTP জানে? | SQL জানে? |
|---|---|---|---|
| **Controller** (Django: view) | রিকোয়েস্ট পড়া, service call করা, ফলাফলকে response ও status code বানানো | হ্যাঁ | না |
| **Service** | Business rule: "stock ঋণাত্মক হবে না", "কেবল মালিক cancel করতে পারবেন" | না | না |
| **Repository** (Django: model manager / ORM) | ডেটা আনা ও জমা রাখা | না | হ্যাঁ |

## বাস্তব জীবনের উপমা

ব্যস্ত একটি রেস্তোরাঁর কথা ভাবুন। **waiter** (controller) আপনার অর্ডার নেন, নির্দিষ্ট ছকে লেখেন, পরে প্লেট আনেন - কিন্তু
কখনো রান্না করেন না। **বাবুর্চি** (service) ঠিক করেন পদটি কীভাবে হবে, আর বাসি মুরগি পরিবেশন করতে রাজি হন না। **ভাঁড়ার
রক্ষক** (repository) জানেন চাল কোন তাকে। বাবুর্চি শুধু বলেন "আমাকে ২ কেজি চাল দিন"। রেস্তোরাঁ ভাঁড়ার সরালে কেবল রক্ষককেই
নতুন বিন্যাস শিখতে হয়।

আর waiter stateless: তিনি আপনার চেহারা মনে রাখেন না। অর্ডার slip-এর **টেবিল নম্বর** (token) রান্নাঘরকে বলে দেয় কার খাবার,
তাই যেকোনো waiter সেটি পৌঁছে দিতে পারেন।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

নিচের প্রোগ্রামটি HTTP অংশের অনুকরণ করে (রিকোয়েস্টগুলো সাধারণ অবজেক্ট), যাতে তিনটি layer স্পষ্ট দেখতে পান। **Run** চাপুন।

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

## ধাপে ধাপে বিশ্লেষণ

1. `rows`-এ হাত দেয় কেবল **repository**। আসল অ্যাপে এই দুটি ফাংশন SQL চালাত বা ORM call করত; প্রোগ্রামের আর কিছুই বদলাত না।
2. task না পেলে **service** নামওয়ালা `NotFoundError` ছোঁড়ে। সে জানে না 404 কী - একই service call করা একটি CLI টুল হয়তো
   "no such task" প্রিন্ট করত।
3. **controller** হলো অনুবাদক। সে path থেকে id বের করে, service call করে, আর ফলাফলকে status code-এ রূপ দেয়: সাফল্য হলে
   200/201, `NotFoundError` হলে 404, অপ্রত্যাশিত কিছু হলে 500।
4. রিকোয়েস্ট ২-এ দেখা যায় service title trim করছে - এক জায়গায় প্রয়োগ হওয়া একটি business rule।
5. রিকোয়েস্ট ৪-এ `title` নেই, তাই `title.trim()` একটি `TypeError` দিয়ে ভেঙে পড়ে। controller সেটি ধরে সার্ভার মেরে ফেলার
   বদলে **500** ফেরত দেয়। 500 সৎ উত্তর ("আমাদের বাগ"), তবুও এটি বাগ: পরের লেসনে **validation** যোগ হলে এটি হবে স্পষ্ট 400।
6. খেয়াল করুন রিকোয়েস্টের মাঝে memory-তে কী *নেই*: কোনো "বর্তমান ব্যবহারকারী" নেই, "সর্বশেষ দেখা task" নেই। টিকে থাকে শুধু
   সেই ডেটা (`rows`) যা ডেটাবেসেই থাকার কথা।

## আরেকটি উদাহরণ

প্রথম উদাহরণে task পড়া ও বানানো হয়েছিল। এবার এমন একটি কাজ যেখানে আকর্ষণীয় অংশই হলো **নিয়ম**: একটি অর্ডার cancel করা।
দেখুন কীভাবে service "এটা কি করা যাবে?" প্রশ্নের উত্তর দেয়, আর controller শুধু উত্তরটিকে status code-এ অনুবাদ করে।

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

এখানে নতুন যা আছে:

* একটি error class-ই status ও বার্তা বহন করে, তাই সব প্রত্যাশিত ব্যর্থতার জন্য controller-এর একটিমাত্র `catch` শাখা লাগে।
  (আরও কড়া ডিজাইনে service `NotOwnerError`-এর মতো নাম ছোঁড়ে, আর সংখ্যাটি বাছে controller।)
* যাচাইয়ের ক্রম গুরুত্বপূর্ণ: এটি কি আছে, এটি কি আপনার, পরিবর্তনটি কি এখন অনুমোদিত?
* পরিচয় আসে **প্রতিটি call-এর সাথে**; রিকোয়েস্টের মাঝে ব্যবহারকারী সম্পর্কে কিছুই মনে রাখা হয় না।
* পাঁচটি লাইন হলো `401 login required`, `403 not your order`, `409 cannot cancel a SHIPPED order`,
  `200 order 10 cancelled` এবং `409 cannot cancel a CANCELLED order`।

## সাধারণ ভুলগুলো

* **মোটা controller।** SQL আর business rule সোজা route handler-এ রাখলে demo চলে, তারপর টেস্ট বা পুনর্ব্যবহার অসম্ভব হয়ে যায়।
  controller পাতলা রাখুন।
* **HTTP-ভাষী service।** যে service `{ status: 404 }` ফেরত দেয় বা `req.headers` পড়ে, তাকে background job-এ আবার ব্যবহার করা
  যায় না। অর্থবহ exception ছোঁড়ুন; status বাছুক controller।
* **ব্যবহারকারী-ভিত্তিক ডেটা global ভেরিয়েবলে।** laptop-এ একজন ব্যবহারকারীতে চলে বলে মনে হয়, দুজনে ভেঙে পড়ে। token, session
  store বা ডেটাবেস ব্যবহার করুন।
* **একটি খারাপ রিকোয়েস্টকে process crash করতে দেওয়া।** সবসময় শেষ ভরসার একটি handler রাখুন, যা অপ্রত্যাশিত error-কে 500
  response ও log entry বানায়।
* **frontend-কে বিশ্বাস করা।** "Delete" বাটন লুকানো নিরাপত্তা নয়। সার্ভারকে প্রতিটি নিয়ম আবার যাচাই করতে হবে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম কোড উদাহরণটি বাড়ান।

1. **Task গুনুন।** repository-তে নতুন `findAll` দিয়ে সব task ফেরত দেয় এমন `GET /api/tasks` যোগ করুন।
   *প্রত্যাশিত:* status `200` এবং কোনো POST-এর আগে `1`টি task-এর একটি অ্যারে।
2. **HTTP ছাড়া unit test।** `try`-এর ভেতরে সরাসরি `taskService.getTask(99)` call করুন।
   *প্রত্যাশিত:* বার্তা `task 99 not found`।
3. **নিয়মটি সঠিক জায়গায় রাখুন।** বলুন কোনটি কোন layer-এর: "title সর্বোচ্চ 100 অক্ষর", "SQL `ORDER BY`", "201 দিয়ে উত্তর",
   "একজন ব্যবহারকারীর খোলা task সর্বোচ্চ 50টি"। *প্রত্যাশিত:* controller (input validation), repository, controller, service।

কোনো কোডে `req` আর SQL দুটোই লাগলে সেটি সম্ভবত দুই layer-এর কাজ করছে।

## ছোট অ্যাসাইনমেন্ট

প্রতিদিন ব্যবহার করেন এমন যেকোনো অ্যাপ বেছে নিন (food delivery বা ride sharing অ্যাপ ভালো)। এটি পাঠাতেই হয় এমন তিনটি
রিকোয়েস্ট লিখুন, যেমন "আশেপাশের রেস্তোরাঁর লিস্ট"। প্রতিটির জন্য লিখুন: method ও path, controller রিকোয়েস্ট থেকে কী পড়ে,
service কোন একটি business rule প্রয়োগ করে, আর repository কোন টেবিলে হাত দেয়। তারপর কোড উদাহরণে একটি
`PATCH /api/tasks/{id}` যোগ করুন, যা task-কে done চিহ্নিত করে, প্রতিটি অংশ সঠিক layer-এ রেখে।

## সারসংক্ষেপ

* backend ডেটার মালিক, নিয়ম প্রয়োগ করে এবং অন্য সিস্টেমের সাথে কথা বলে; ব্রাউজারকে কখনো বিশ্বাস করা হয় না।
* প্রতিটি রিকোয়েস্ট নতুন করে সামলানো হয় - সার্ভার **stateless**; state থাকে ডেটাবেস, cache বা token-এ।
* statelessness-এর কারণেই load balancer-এর পেছনে সার্ভারের অনেক কপি চালানো যায়।
* **Controller** = HTTP অনুবাদ, **service** = business rule, **repository** = storage।
* অপ্রত্যাশিত error হয় 500 response, সার্ভার crash নয়। এরপর: validation, error handling, logging এবং configuration।
