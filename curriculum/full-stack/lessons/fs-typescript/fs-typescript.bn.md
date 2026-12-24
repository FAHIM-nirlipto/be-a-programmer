---
title: "TypeScript: ব্যবহারকারীর আগেই বাগ ধরে ফেলে যে type"
objectives:
  - TypeScript JavaScript-এ কী যোগ করে আর runtime-এ কী করে না তা ব্যাখ্যা করা।
  - ফাংশন, অবজেক্ট ও অ্যারেতে type লেখা; interface, type alias, union ও optional property ব্যবহার করা।
  - typeof, in এবং discriminated union দিয়ে union type সংকুচিত (narrow) করা।
  - কোনো type-কে বিশ্বাস করার আগে type guard দিয়ে অবিশ্বস্ত ডেটা runtime-এ যাচাই করা।
quiz:
  - question: আপনার কোড ব্রাউজারে চললে TypeScript-এর type-গুলোর কী হয়?
    options:
      - "ব্রাউজার runtime-এ সেগুলো যাচাই করে"
      - "compile করার সময় সেগুলো মুছে ফেলা হয় - runtime-এ এটি সাধারণ JavaScript"
      - "সেগুলো কোডকে ধীর করে"
      - "সেগুলো Java-তে রূপান্তরিত হয়"
    explanation: type শুধু compiler ও editor-এর জন্য থাকে। তাই API থেকে আসা ডেটা তবুও runtime-এ যাচাই করতে হয়।
  - question: "`type Status = \"todo\" | \"doing\" | \"done\"` থাকলে কোন assignment-টি compile error?"
    options: ['const s: Status = "todo";', 'const s: Status = "done";', 'const s: Status = "finished";', 'const s: Status = "doing";']
    explanation: string literal-এর union কেবল ঠিক সেই স্ট্রিংগুলোই গ্রহণ করে - বানান ভুল compiler ধরে ফেলে।
  - question: TypeScript এটিকে JavaScript-এ compile করে (type বাদ যায়)। JavaScript কী প্রিন্ট করে?
    explanation: typeof union-কে সংকুচিত করে - string শাখা trim করে, array শাখা item গোনে।
  - question: "`const user = (await res.json()) as User;` ঝুঁকিপূর্ণ কেন?"
    options:
      - "এটি compile হয় না"
      - "`as` শুধু compiler-কে আপনাকে বিশ্বাস করতে বলে; API ভিন্ন আকৃতি পাঠালে পরে runtime error হয়"
      - "res.json() একটি স্ট্রিং ফেরত দেয়"
      - "User-কে অবশ্যই class হতে হবে"
    explanation: type assertion কিছুই যাচাই করে না। সীমানাতেই ডেটা যাচাই করুন (type guard অথবা zod-এর মতো schema library দিয়ে)।
  - question: এটি একটি narrowing ফাংশনের compile করা JavaScript। এটি কী প্রিন্ট করে?
    explanation: ok field-টি হলো discriminant। true শাখায় TypeScript জানে data আছে, false শাখায় জানে error আছে।
  - question: "`any` আর `unknown`-এর মূল পার্থক্য কী?"
    options:
      - "এগুলো একই type-এর দুটি নাম"
      - "`unknown` যেকোনো মান নেয় কিন্তু ব্যবহারের আগে narrow করতে বাধ্য করে; `any` যাচাই বন্ধ করে দেয়"
      - "`unknown` শুধু undefined রাখতে পারে"
      - "`any` runtime-এ যাচাই হয়, `unknown` হয় না"
    explanation: দুটিই সব মান গ্রহণ করে। কেবল unknown property পড়া বা call করার আগে যাচাই করতে বাধ্য করে, তাই ভুল তবুও ধরা পড়ে।
exercise:
  prompt: >
    runtime type guard `isTask(value)` লিখুন - কেবল এমন অবজেক্টের জন্য true, যার `title` স্ট্রিং, `done` boolean এবং
    `priority` 1 থেকে 3-এর মধ্যে একটি সংখ্যা। প্রোগ্রামটি তিনটি API payload যাচাই করে।
  hint: "আগে typeof value === 'object' && value !== null যাচাই করুন, তারপর প্রতিটি property-র typeof, তারপর priority-র সীমা।"
---

## কেন এটা গুরুত্বপূর্ণ

JavaScript আপনাকে যেকোনো জায়গায় যেকোনো কিছু পাঠাতে দেয়। ৫০ লাইনের script-এ এই স্বাধীনতা আরামদায়ক, আর ৫০,০০০ লাইনের
অ্যাপ্লিকেশনে যন্ত্রণার: একটি property-র নাম বদলালেন, অথচ যে বারোটি জায়গা এখনও পুরোনো নাম ব্যবহার করছে তাদের কথা কেউ
বলে না - যতক্ষণ না ব্যবহারকারী পর্দায় `undefined` দেখেন। **TypeScript** JavaScript-এর উপর একটি type system যোগ করে।
আপনার editor property autocomplete করে, refactor নিরাপদ হয়, আর বাগের গোটা শ্রেণি - বানান ভুল, হারিয়ে যাওয়া field, ভুল
argument দিয়ে ফাংশন call - লিখতে লিখতেই ধরা পড়ে। বেশিরভাগ পেশাদার React codebase TypeScript ব্যবহার করে, আর চাকরির
বিজ্ঞাপনে এটি ক্রমেই বেশি চাওয়া হচ্ছে।

## সহজ ব্যাখ্যা

TypeScript হলো **JavaScript সাথে type annotation**। TypeScript compiler (`tsc`, অথবা Vite-এর মতো bundler) type যাচাই
করে, তারপর সেগুলো **মুছে ফেলে** সাধারণ JavaScript তৈরি করে। runtime-এ type বলে কিছু থাকে না।

```typescript
let count: number = 0;
const names: string[] = ["Rina", "Karim"];

function add(a: number, b: number): number {
  return a + b;
}
add(2, "3");   // compile error: Argument of type 'string' is not assignable to parameter of type 'number'
```

অবজেক্টের আকৃতি বর্ণনা করুন `interface` বা `type` দিয়ে:

```typescript
interface Task {
  id: number;
  title: string;
  done: boolean;
  dueDate?: string;                    // optional property
}

type Status = "todo" | "doing" | "done";  // union of literal types
type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };  // generic + discriminated union
```

**Inference**-এর কারণে local ভেরিয়েবলে type লেখার দরকার প্রায় পড়েই না: `const total = 5;` এমনিতেই একটি `number`।

**Narrowing**: কোনো মান কয়েক রকম type-এর হতে পারলে, TypeScript আপনার করা যাচাইগুলো অনুসরণ করে প্রতিটি শাখার ভেতরে type
সংকুচিত করে - `typeof`, `Array.isArray`, `in`, অথবা একটি সাধারণ literal field (*discriminant*) দিয়ে:

```typescript
function show(result: ApiResult<Task[]>) {
  if (result.ok) {
    console.log(result.data.length);   // here TypeScript knows data exists
  } else {
    console.log(result.error);         // and here that error exists
  }
}
```

দুটি পালানোর রাস্তাকে সন্দেহের চোখে দেখুন: `any` যাচাই বন্ধ করে দেয়, আর `as` (type assertion) কিছু যাচাই না করেই
compiler-কে বলে "আমাকে বিশ্বাস করো"। অবিশ্বস্ত ডেটার জন্য `unknown` বেছে নিন - এটি ব্যবহারের আগে যাচাই করতে বাধ্য করে।

## বাস্তব জীবনের উপমা

TypeScript হলো সেই ভবন পরিদর্শকের মতো যিনি নির্মাণের *আগেই* নকশা পর্যালোচনা করেন। দেয়ালের দিকে খোলা দরজা বা কোথাও না
যাওয়া সিঁড়ি তিনি কাগজে থাকতেই, সস্তায় ধরে ফেলেন। কিন্তু লোকজন উঠে যাওয়ার পর তিনি দরজায় দাঁড়িয়ে থাকেন না: কেউ
অতিরিক্ত চওড়া একটি পিয়ানো নিয়ে ঢুকলে (অপ্রত্যাশিত API ডেটা), নকশার অনুমোদন সেটি আটকায় না। এজন্যই প্রবেশপথেও একটি
যাচাই লাগে - runtime validation।

## কোড উদাহরণ

TypeScript-এ type সহ কোড (`npx tsc` দিয়ে compile করুন বা Vite-কে সামলাতে দিন):

```typescript
interface Student {
  id: number;
  firstName: string;
  lastName: string;
  grade: number;
}

function fullName(s: Student): string {
  return `${s.firstName} ${s.lastName}`;
}

function isStudent(value: unknown): value is Student {      // a user-defined type guard
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.id === "number" && typeof v.firstName === "string" &&
         typeof v.lastName === "string" && typeof v.grade === "number";
}

async function loadStudent(id: number): Promise<Student> {
  const res = await fetch(`/api/students/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data: unknown = await res.json();
  if (!isStudent(data)) throw new Error("unexpected response shape");
  return data;                                              // narrowed to Student
}
```

compile করার পর একই guard সাধারণ JavaScript, তাই এখনই Node-এ চালাতে পারেন:

```javascript
function isStudent(v) {
  return typeof v === "object" && v !== null &&
    typeof v.id === "number" && typeof v.firstName === "string" &&
    typeof v.lastName === "string" && typeof v.grade === "number";
}

const responses = [
  '{"id": 1, "firstName": "Ayesha", "lastName": "Khan", "grade": 9}',
  '{"id": "2", "firstName": "Karim", "lastName": "Uddin", "grade": 10}',
  '{"id": 3, "first_name": "Mitu", "lastName": "Das", "grade": 8}',
];
for (const raw of responses) {
  const data = JSON.parse(raw);
  console.log(isStudent(data) ? `ok: ${data.firstName}` : `rejected: ${raw}`);
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `interface Student` আকৃতিটি একবারই লিখে রাখে; যে ফাংশনই এটি ব্যবহার করে সে autocomplete ও যাচাই পায়।
2. `fullName(s: Student): string` parameter ও return type ঘোষণা করে। `lastName` ছাড়া অবজেক্ট পাঠালে compile error।
3. `isStudent(value: unknown): value is Student` একটি **type guard**: এটি true দিলে TypeScript call করা কোডে `value`-কে
   `Student` হিসেবে সংকুচিত করে।
4. `loadStudent` JSON-কে `unknown` ধরে - এটাই সৎ, কারণ সার্ভার যা খুশি পাঠাতে পারে - এবং guard পাশ করলেই কেবল ফেরত দেয়।
5. JavaScript সংস্করণটি দেখায় runtime-এ কী টিকে থাকে: সাধারণ যাচাই। দ্বিতীয় payload-এ `id` স্ট্রিং আর তৃতীয়টিতে
   `first_name` - দুটিই UI-এর গভীরে crash না ঘটিয়ে শুরুতেই বাতিল হয়।
6. বড় প্রজেক্টে একটি schema library (zod, valibot) একটি সংজ্ঞা থেকেই type ও runtime validator দুটোই তৈরি করে।

## আরেকটি উদাহরণ

প্রথম উদাহরণে API থেকে **ভেতরে আসা** ডেটা পাহারা দেওয়া হয়েছিল। এটি আপনার নিজের কোডকে রক্ষা করে যখন তা **বড় হয়**:
payment state-এর একটি discriminated union, আর `never` type দিয়ে একটি *exhaustiveness check*, যা ভুলে বাদ পড়া কোনো case-কে
compile error বানিয়ে দেয়।

```typescript
type Payment =
  | { kind: "pending" }
  | { kind: "paid"; amount: number; method: "bkash" | "card" }
  | { kind: "failed"; reason: string };

function assertNever(value: never): never {
  throw new Error(`unhandled case: ${JSON.stringify(value)}`);
}

function label(p: Payment): string {
  switch (p.kind) {
    case "pending":
      return "Waiting for payment";
    case "paid":
      return `Paid ${p.amount} BDT by ${p.method}`;
    case "failed":
      return `Failed: ${p.reason}`;
    default:
      return assertNever(p);
  }
}

const history: Payment[] = [
  { kind: "pending" },
  { kind: "failed", reason: "insufficient balance" },
  { kind: "paid", amount: 750, method: "bkash" },
];

for (const p of history) console.log(label(p));
```

এখানে নতুন যা আছে:

* প্রতিটি variant-এর নিজস্ব field আছে। `p.amount` কেবল `case "paid"`-এর ভেতরেই অনুমোদিত।
* `default`-এ পৌঁছানোর আগে সব variant সামলানো হয়ে গেছে, তাই `p`-এর type `never` এবং call-টি compile হয়।
* union-এ `{ kind: "refunded" }` যোগ করলে compiler `assertNever(p)`-তে error দেখায় - যে যে `switch` আপডেট করতে হবে তার
  প্রতিটি সে আপনাকে দেখিয়ে দেয়।
* আউটপুট হলো `Waiting for payment`, `Failed: insufficient balance` এবং `Paid 750 BDT by bkash`।

## সাধারণ ভুলগুলো

* **যেখানে সেখানে `any` ছিটানো।** প্রতিটি `any` নীরবে যাচাই বন্ধ করে এবং যা কিছু ছোঁয় তাতে ছড়িয়ে পড়ে। `unknown` ব্যবহার
  করে narrow করুন।
* **error চুপ করাতে `as` ব্যবহার।** `as` লাগলে জিজ্ঞেস করুন type দুটি কেন মিলছে না; অনেক সময় ডেটা সত্যিই ভিন্ন হতে পারে।
* **type API ডেটা যাচাই করে - এমন বিশ্বাস।** runtime-এ type থাকে না। সীমানায় যাচাই করুন।
* **অতিরিক্ত type লেখা।** `const x: number = 5` অপ্রয়োজনীয় গোলমাল; inference-কে কাজ করতে দিন, আর ফাংশনের signature-এ type
  লিখুন।
* **`strict` mode উপেক্ষা করা।** প্রথম দিন থেকেই `tsconfig.json`-এ `"strict": true` চালু করুন; এটি null check সক্রিয় করে,
  যা JavaScript-এর সবচেয়ে সাধারণ বাগটি ধরে।
* **Optional বনাম undefined গুলিয়ে ফেলা।** `dueDate?: string` মানে property-টি না-ও থাকতে পারে; সেই অবস্থা সবসময় সামলান।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। `npx tsc --strict --noEmit` অথবা TypeScript playground ব্যবহার করুন।

1. **Literal-এর union।** `type Size = "S" | "M" | "L"` ঘোষণা করে একটি `Size` ভেরিয়েবলে `"XL"` assign করুন।
   *প্রত্যাশিত:* একটি compile error, যা বলে `"XL"` `Size` type-এ assign করা যায় না।
2. **Optional property।** `dueText(task: { dueDate?: string }): string` লিখুন, যা তারিখ অথবা `no due date` ফেরত দেয়।
   *প্রত্যাশিত:* `{}`-এর জন্য `no due date`।
3. **`unknown` সংকুচিত করুন।** `lengthOf(value: unknown): number` লিখুন, যা স্ট্রিং বা অ্যারের দৈর্ঘ্য দেয়, নাহলে `-1`,
   কোনো `any` বা `as` ছাড়া। *প্রত্যাশিত:* `"abc"`, `[1, 2]` ও `42`-এর জন্য যথাক্রমে `3`, `2` এবং `-1`।

type error নিচের লাইন থেকে উপরের দিকে পড়ুন: সবচেয়ে সুনির্দিষ্ট কারণটি সাধারণত নিচেই থাকে।

## ছোট অ্যাসাইনমেন্ট

`id`, `title`, `status` (তিনটি literal-এর union) এবং optional `dueDate` সহ একটি `Task` type বানান। শেষ হওয়া task-এর
শতকরা হার ফেরত দেয় এমন ফাংশন `progress(tasks: Task[]): number` লিখুন (খালি অ্যারের কথা মনে রাখুন!)।
`isTask(value: unknown): value is Task` লিখে সেটি দিয়ে মিশ্র, আংশিক অবৈধ অবজেক্টের একটি অ্যারে filter করুন।
`npx tsc --strict` দিয়ে compile করুন এবং `any` বা `as` ছাড়াই সব error ঠিক করুন।

## সারসংক্ষেপ

* TypeScript JavaScript-এ compile-time type যোগ করে এবং আউটপুটে সেগুলো মুছে দেয়।
* ডেটা নিখুঁতভাবে মডেল করতে interface/type alias, literal-এর union ও optional property ব্যবহার করুন।
* `typeof`, `in`, `Array.isArray` ও discriminant field দিয়ে union সংকুচিত করুন।
* `any`-র চেয়ে `unknown` বেছে নিন, `as` এড়িয়ে চলুন, আর type guard বা schema দিয়ে অবিশ্বস্ত ডেটা runtime-এ যাচাই করুন।
* এরপর: **React** দিয়ে type সহ কম্পোনেন্ট থেকে user interface বানানো।
