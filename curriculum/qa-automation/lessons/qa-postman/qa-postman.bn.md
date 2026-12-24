---
title: "Postman: Collection, Variable, Test Script এবং Newman"
objectives:
  - hard-code করা URL এর বদলে folder ও environment সহ একটি collection এ API রিকোয়েস্টগুলো গোছানো।
  - পাঁচটি variable scope এবং একই নাম দুই জায়গায় থাকলে কোনটি জেতে তা ব্যাখ্যা করা।
  - pm.test ও pm.expect দিয়ে pre-request ও post-response script লেখা।
  - একটি মান (যেমন token বা নতুন id) variable এ সেভ করে রিকোয়েস্ট chain করা।
  - Collection Runner দিয়ে data-driven ভাবে এবং Newman দিয়ে CI তে একটি collection চালানো।
quiz:
  - question: "baseUrl variable টি global, collection এবং active environment - তিন জায়গায় তিনটি আলাদা মান দিয়ে ডিফাইন করা। {{baseUrl}} কোন মানটি ব্যবহার করবে?"
    options: ["global এর মান", "collection এর মান", "environment এর মান", "Postman error দেবে"]
    explanation: "সবচেয়ে সংকীর্ণ scope জেতে: local, তারপর data, তারপর environment, তারপর collection, তারপর global। এখানে ডিফাইন করা তিনটির মধ্যে environment সবচেয়ে সংকীর্ণ।"
  - question: POST /api/auth/login থেকে ফেরত আসা access token কোথায় সেভ করবেন যাতে পরের রিকোয়েস্টগুলো সেটি ব্যবহার করতে পারে?
    options:
      - "প্রতিটি রিকোয়েস্টের Authorization header এ হাতে কপি করে"
      - "login রিকোয়েস্টের post-response script এ pm.environment.set (বা pm.collectionVariables.set) দিয়ে, তারপর অন্য রিকোয়েস্টে {{token}} ব্যবহার করে"
      - "login রিকোয়েস্টেরই pre-request script এ"
      - "collection এর description এ"
    explanation: token পাওয়া যায় login এর রেসপন্স আসার পরেই, তাই একটি post-response script সেটি বের করে এমন variable এ রাখে যা পরের রিকোয়েস্টগুলো ব্যবহার করে।
  - question: "এই সাধারণ JavaScript টি Postman {{...}} placeholder নিয়ে যা করে তা-ই করে। এটি কী প্রিন্ট করে?"
    explanation: পরিচিত নামগুলো বদলে যায়; ডিফাইন না করা variable যেমন লেখা তেমনই থাকে, Postman ও রিকোয়েস্টে unresolved variable এভাবেই দেখায়।
  - question: একটি টিম CI pipeline এ Newman দিয়ে তাদের Postman collection চালায় কেন?
    options:
      - "Newman Postman এর চেয়ে দ্রুত রিকোয়েস্ট পাঠায়"
      - "Newman একই collection command line থেকে চালায় এবং টেস্ট ফেল করলে non-zero code দিয়ে বের হয়, ফলে build ফেল করে"
      - "pm.test script লিখতে Newman লাগে"
      - "Postman collection export করা যায় না"
    explanation: assertion ফেল করলে newman non-zero status code দিয়ে বের হয়, যাকে CI tool গুলো ব্যর্থ ধাপ ধরে। junit এর মতো reporter একটি রিপোর্ট ফাইলও বানায়।
  - question: "একটি data file তিনটি iteration চালায়। এই simulation টি কী প্রিন্ট করে?"
    explanation: তিনটি row ই তাদের data row তে প্রত্যাশিত status পায়, তাই কোনো iteration ফেল করে না।
  - question: এটি কী প্রিন্ট করে?
    explanation: ফিল্ডটির নাম accessToken, token নয়, তাই কোনো error ছাড়াই undefined সেভ হয়ে যায়। সেভ করার আগে মানটি আছে কিনা assert করুন।
  - question: status, contract ও response-time এর যাচাই আলাদা আলাদা pm.test ব্লকে রাখবেন কেন?
    options:
      - "প্রতিটি pm.test এর জন্য রিকোয়েস্ট মাত্র একবার পাঠানো যায়"
      - "রিপোর্টে দেখা যায় কোন যাচাইটি ফেল করেছে, আর একটির failure অন্যগুলোর ফল আড়াল করে না"
      - "একটি script এ pm.expect একবারই কাজ করে"
      - "আলাদা ব্লক সার্ভারকে দ্রুত রেসপন্স করায়"
    explanation: ব্যর্থ expectation একটি exception তোলে এবং শুধু তার নিজের pm.test শেষ করে, তাই বাকি যাচাইগুলো চলে এবং নাম ধরে রিপোর্ট হয়।
exercise:
  prompt: >
    Postman এর pm.test(name, fn) fn চালায়, সেটি শেষ হলে টেস্টকে passed আর exception তুললে failed ধরে। `test(name, fn)`
    এমনভাবে implement করুন যাতে এটি `PASS <name>` বা `FAIL <name> - <error message>` প্রিন্ট করে এবং একটি failure এর
    পরেও চলতে থাকে। `expect` আগেই লেখা আছে।
  hint: fn() এর কলটি try/catch এ মুড়ে দিন। fn() ফিরে আসার পর PASS প্রিন্ট করুন, আর catch ব্লকে err.message সহ FAIL প্রিন্ট করুন।
---

## কেন এটা গুরুত্বপূর্ণ

API testing লেসনে আপনি শিখেছেন রেসপন্সে *কী* যাচাই করতে হয়। Postman হলো সেই tool যা দিয়ে বেশিরভাগ QA টিম হাতে হাতে
একটি API ঘেঁটে দেখে, তারপর সেই ঘাঁটাঘাঁটিকেই বারবার চালানো যায় এমন স্বয়ংক্রিয় suite এ পরিণত করে - শুরুতে কোনো
programming project সেটআপ না করেই। QA চাকরির বিজ্ঞাপনে প্রায় যেকোনো tool এর চেয়ে Postman এর নাম বেশি আসে, আর
ডেভেলপাররা তাদের endpoint কীভাবে কাজ করে তা বোঝাতে Postman collection পাঠান। collection সাজানো, test script লেখা এবং
Newman দিয়ে CI তে চালানো জানলে ক্লিক করে বেড়ানোটা আসল regression testing এ পরিণত হয়।

## সহজ ব্যাখ্যা

Postman হলো HTTP রিকোয়েস্ট পাঠানো ও রেসপন্স দেখার একটি অ্যাপ্লিকেশন। চারটি ধারণা একে testing tool বানায়:

1. **Collection** - সেভ করা রিকোয়েস্টের একটি folder (sub-folder সহ), যেমন `Auth`, `Students`, `Enrollments`। একটি
   collection JSON ফাইল হিসেবে export করে Git এ commit করা যায়।
2. **Environment** - `baseUrl`, `adminPassword` এর মতো variable এর একটি নামওয়ালা সেট। আপনি `local` এর জন্য একটি,
   `staging` এর জন্য একটি রাখেন এবং dropdown থেকে বদলান। রিকোয়েস্টে hard-code করা ঠিকানার বদলে থাকে
   `{{baseUrl}}/api/students`।
3. **Scripts** - Postman এর sandbox এর ভেতরে চলা JavaScript। *pre-request* script রিকোয়েস্ট পাঠানোর আগে চলে (ডেটা
   প্রস্তুত করা); *post-response* script চলে রেসপন্স আসার পরে (assertion, মান সেভ করা)। পুরনো Postman এ post-response
   script থাকত **Tests** নামের ট্যাবে; Postman 10/11 থেকে দুটোই **Scripts** ট্যাবের নিচে থাকে।
4. **Runner এবং Newman** - Collection Runner প্রতিটি রিকোয়েস্ট ক্রমানুসারে চালায়, চাইলে CSV বা JSON data file এর প্রতি
   row এর জন্য একবার করে। Newman হলো একই collection এর command-line runner, যা CI তে ব্যবহার হয়।

### Variable scope

একটি variable পাঁচ জায়গায় ডিফাইন করা যায়। একই নাম একাধিক জায়গায় থাকলে **সবচেয়ে সংকীর্ণ** scope জেতে:

```text
 সবচেয়ে সংকীর্ণ (জেতে)                                          সবচেয়ে বিস্তৃত
 local  >  data (iteration row)  >  environment  >  collection  >  global
 pm.variables   pm.iterationData   pm.environment   pm.collectionVariables   pm.globals
```

তাই active environment এর `baseUrl` collection এর default কে override করে, local থেকে staging এ যাওয়ার সময় আপনি ঠিক
এটাই চান। কোথাও ডিফাইন না করা variable আক্ষরিক `{{name}}` লেখা হিসেবেই থেকে যায় এবং রিকোয়েস্ট সাধারণত বিভ্রান্তিকরভাবে
ফেল করে - URL ভুল দেখালে সবার আগে এটিই যাচাই করুন।

## বাস্তব জীবনের উপমা

collection কে ভাবুন রান্নার বই, আর environment কে যে রান্নাঘরে রাঁধছেন। রেসিপি বলে "{{oven}} 180 ডিগ্রিতে গরম করুন";
বাসায় মানে আপনার গ্যাস ওভেন, রেস্তোরাঁয় মানে বড় convection oven। রেসিপি কখনো বদলায় না - বদলায় শুধু রান্নাঘর। script
হলো রাঁধুনি প্রতি ধাপে চেখে দেখছেন ("লবণ হয়েছে?") এবং পরের ধাপের জন্য চিরকুট রাখছেন ("সসটা 3 নম্বর হাঁড়িতে")।

## কোড উদাহরণ

এই script গুলো শুধু Postman বা Newman এর ভেতরে চলে (সাধারণ Node এ `pm` অবজেক্ট নেই), তাই এগুলো `norun`। প্রথমে
`POST {{baseUrl}}/api/auth/login` এর post-response script:

```javascript norun
pm.test("login returns 200", () => {
  pm.response.to.have.status(200);
});

const body = pm.response.json();

pm.test("response contains an access token", () => {
  pm.expect(body.accessToken).to.be.a("string").and.not.empty;
});

// chain: save the token for every following request
pm.environment.set("token", body.accessToken);
```

`POST {{baseUrl}}/api/students` এর pre-request script ও post-response script, যার Authorization header হলো
`Bearer {{token}}` এবং body তে আছে `"email": "{{studentEmail}}"`:

```javascript norun
// pre-request: unique data so the test can run again tomorrow
pm.collectionVariables.set("studentEmail", `qa-${Date.now()}@example.org`);
```

```javascript norun
// post-response
pm.test("student is created", () => pm.response.to.have.status(201));

const student = pm.response.json();
pm.test("contract: id is a number and email echoes the request", () => {
  pm.expect(student.id).to.be.a("number");
  pm.expect(student.email).to.eql(pm.collectionVariables.get("studentEmail"));
});
pm.test("responds within 800 ms", () => {
  pm.expect(pm.response.responseTime).to.be.below(800);
});

pm.collectionVariables.set("studentId", student.id);   // used by GET and DELETE /api/students/{{studentId}}
```

একই collection CI তে, একটি data file এবং JUnit রিপোর্ট সহ:

```bash
npm install -g newman
newman run students.postman_collection.json \
  -e staging.postman_environment.json \
  -d grade-boundaries.csv \
  -r cli,junit --reporter-junit-export results/newman.xml
```

`{{...}}` বদলানোর কাজটি সাধারণ স্ট্রিং এর কাজ, আপনি সাধারণ JavaScript এ নিজে পরীক্ষা করতে পারেন:

```javascript
const environment = { baseUrl: "http://localhost:8000", token: "abc123" };
const request = { method: "GET", url: "{{baseUrl}}/api/students/{{studentId}}", auth: "Bearer {{token}}" };

const resolve = text => text.replace(/\{\{(\w+)\}\}/g, (whole, name) =>
  name in environment ? environment[name] : whole);

console.log(request.method, resolve(request.url));
console.log("Authorization:", resolve(request.auth));
```

## ধাপে ধাপে বিশ্লেষণ

1. login রিকোয়েস্ট তার status যাচাই করে, তারপর token সেভ করার **আগে** সেটি যাচাই করে। token না থাকলে তিন রিকোয়েস্ট পরে
   রহস্যময় 401 এর বদলে আপনি এখানেই স্পষ্ট একটি ব্যর্থ টেস্ট পান।
2. `pm.environment.set("token", ...)` হলো chain করার ধাপ। পরের প্রতিটি রিকোয়েস্টে লেখা থাকে `Bearer {{token}}`, আর
   পাঠানোর ঠিক আগে Postman বর্তমান মান বসিয়ে দেয়।
3. create রিকোয়েস্টের pre-request script `Date.now()` দিয়ে একটি unique email বানায়। একই কাজের জন্য Postman এ
   `{{$guid}}`, `{{$timestamp}}` এবং `{{$randomEmail}}` এর মতো dynamic variable ও আছে।
4. post-response script status, contract ও response time আলাদা আলাদা `pm.test` ব্লকে যাচাই করে, ফলে রিপোর্ট বলে দেয়
   *কোন* যাচাইটি ফেল করেছে। ব্যর্থ `pm.expect` exception তোলে, যা শুধু তার নিজের `pm.test` কে failed করে।
5. `studentId` সেভ করায় পরের রিকোয়েস্টগুলো (`GET`, `DELETE`) এই রানে তৈরি হওয়া রেকর্ড নিয়েই কাজ করে - আর folder এর
   শেষের DELETE সেটি পরিষ্কার করে।
6. Newman export করা collection টি staging environment দিয়ে চালায়, প্রতি CSV row এর জন্য একটি iteration (`-d`)। script এর
   ভেতরে row এর মান পাওয়া যায় `{{grade}}` বা `pm.iterationData.get("grade")` হিসেবে। assertion ফেল করলে Newman non-zero
   code দিয়ে বের হয়, যা CI job কে ফেল করায়।
7. শেষ ব্লকটি substitution এর নিয়ম দেখায়: পরিচিত নাম বদলে যায়, অজানাগুলো `{{studentId}}` হিসেবেই থাকে।

## আরেকটি উদাহরণ

একটি list রিকোয়েস্ট অনেক রেকর্ড ফেরত দেয়, আর একটিমাত্র status assertion সেগুলো সম্পর্কে কিছুই বলে না। এই post-response
লজিক **প্রতিটি আইটেম** যাচাই করে এবং ঠিক কোনটি ভুল তা জানায়। এখানে চালিয়ে দেখার জন্য এটি সাধারণ JavaScript এ লেখা;
Postman এ `body` আসত `pm.response.json()` থেকে।

```javascript
const body = {
  totalElements: 3,
  content: [
    { id: 1, email: "rina@example.org", grade: 9 },
    { id: 2, email: "arif.example.org", grade: 10 },
    { id: 3, email: "mitu@example.org", grade: "7" },
  ],
};

function check(student) {
  const problems = [];
  if (typeof student.id !== "number") problems.push("id is not a number");
  if (!String(student.email).includes("@")) problems.push("email has no @");
  if (typeof student.grade !== "number") problems.push("grade is not a number");
  return problems;
}

let failed = 0;
body.content.forEach((student, index) => {
  const problems = check(student);
  if (problems.length > 0) {
    failed++;
    console.log(`content[${index}]: ${problems.join(", ")}`);
  }
});
console.log(`count matches: ${body.content.length === body.totalElements}`);
console.log(`${body.content.length} items checked, ${failed} failed`);
```

এখানে নতুন যা আছে:

* লুপটি **সব** আইটেম ঢাকে; শুধু `content[0]` যাচাই করলে দুটি রেকর্ড ভাঙা থাকা সত্ত্বেও এখানে পাস হয়ে যেত।
* বার্তার index (`content[1]: email has no @`, `content[2]: grade is not a number`) ডেভেলপারকে বলে দেয় কোথায় দেখতে
  হবে।
* শেষ দুটি লাইন `count matches: true` এবং `3 items checked, 2 failed`। count এর যাচাই তখনই বৈধ যখন সব কিছু এক পেজে
  ধরে।
* Postman এ আপনি একটি `pm.test` এর ভেতরে প্রতি নিয়মের জন্য একটি করে `pm.expect(...)` দিতেন, যেমন
  `pm.expect(student.grade, "grade of id " + student.id).to.be.a("number")`।

## সাধারণ ভুলগুলো

* রিকোয়েস্টে **URL ও token hard-code করা।** environment একবার বদলালেই পুরো suite staging এ চলে যাওয়া উচিত।
* **গোপন তথ্য commit করা।** password গুলো environment variable এ রাখুন, secret হিসেবে চিহ্নিত করুন, আর আসল মান Git এর
  export করা ফাইল থেকে বাইরে রাখুন; CI তে CI secret store থেকে `--env-var "adminPassword=..."` দিয়ে পাঠান।
* **যাচাইয়ের আগে সেভ করা।** ফিল্ডটি আসলে `accessToken` হলে `pm.environment.set("token", body.token)` সেভ করে
  `undefined`, আর পরের প্রতিটি রিকোয়েস্ট 401 দিয়ে ফেল করে।
* **cleanup ছাড়া ক্রমনির্ভর folder।** "create" ফেল করলে "update" ও "delete" ও ফেল করে; chain ছোট রাখুন এবং যা তৈরি করেন তা
  মুছে ফেলুন।
* **শুধু status code assert করা।** body, type এবং response time ও যাচাই করুন।
* **ভুল করে একই variable কয়েকটি scope এ ডিফাইন করা**, তারপর ভাবা পরিবর্তনের কোনো প্রভাব নেই কেন - আরও সংকীর্ণ কোনো scope
  সেটিকে override করছে।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন। প্রথমটির জন্য শুধু কাগজ-কলম লাগে।

1. **কোন মান জেতে?** collection এ `baseUrl` হলো `http://a` আর active environment এ `http://b`। কোনটি ব্যবহার হবে, এবং
   "No environment" বেছে নিলে কোনটি? *প্রত্যাশিত:* `http://b`, তারপর `http://a`।
2. **ডেটা মেরামত করুন।** JavaScript উদাহরণে দুটি ভাঙা রেকর্ড ঠিক করে চালান।
   *প্রত্যাশিত:* `count matches: true` এবং `3 items checked, 0 failed`।
3. **দুটি রিকোয়েস্ট chain করুন।** কোনো starter backend এর বিরুদ্ধে login রিকোয়েস্টের post-response script এ token সেভ
   করুন এবং `GET {{baseUrl}}/api/students` এ `Bearer {{token}}` ব্যবহার করুন। *প্রত্যাশিত:* `200`; `token` variable
   খালি করার পর `401`।

কোনো রিকোয়েস্ট অদ্ভুত আচরণ করলে আগে Postman Console এ resolve হওয়া URL ও header দেখুন।

## ছোট অ্যাসাইনমেন্ট

একাডেমির Student Management API র (`starter-projects/API_CONTRACT.md`) জন্য `Auth` ও `Students` folder, একটি `local`
environment এবং অন্তত দশটি রিকোয়েস্ট সহ একটি collection বানান: login (token সেভ করে), create (id সেভ করে), read, update,
delete, paging সহ list, সাথে 400, 401, 403, 404 ও 409 এর negative রিকোয়েস্ট। পাঁচটি grade মান (0, 1, 12, 13, "abc") ও
তাদের প্রত্যাশিত status code সহ একটি CSV যোগ করুন, Collection Runner এ চালান, তারপর Newman দিয়ে চালিয়ে JUnit রিপোর্টটি
খুলুন।

## সারসংক্ষেপ

* collection রিকোয়েস্টগুলো গোছায়; local, staging ও production এ যে মানগুলো বদলায় সেগুলো রাখে environment।
* variable এর অগ্রাধিকার, সবচেয়ে সংকীর্ণ থেকে: local, data, environment, collection, global। ডিফাইন না করা variable
  `{{name}}` হিসেবেই থাকে।
* pre-request script ডেটা প্রস্তুত করে; post-response script `pm.test` / `pm.expect` দিয়ে assert করে এবং মান সেভ করে।
* chain করা মানে token বা id একটি variable এ সেভ করে পরের রিকোয়েস্টে ব্যবহার করা।
* Collection Runner ও Newman suite টি data-driven ভাবে চালায়; Newman এর exit code ও JUnit রিপোর্ট CI তে যুক্ত হয়।
