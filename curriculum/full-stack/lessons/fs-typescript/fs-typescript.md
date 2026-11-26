---
id: fs-typescript
title: "TypeScript: Types That Catch Bugs Before Users Do"
module: fs-typescript
order: 1
difficulty: intermediate
minutes: 45
language: javascript
prerequisites: [fs-javascript-async]
objectives:
  - Explain what TypeScript adds to JavaScript and what it does NOT do at runtime.
  - Annotate functions, objects and arrays; use interfaces, type aliases, unions and optional properties.
  - Narrow union types with typeof, in and discriminated unions.
  - Validate untrusted data at runtime with type guards before trusting a type.
challenges: [fs-typescript-ch-validate-payload]
projects: [fs-task-manager, fs-student-portal]
quiz:
  - type: choice
    question: What happens to TypeScript types when your code runs in the browser?
    options:
      - "The browser checks them at runtime"
      - "They are removed during compilation - at runtime it is plain JavaScript"
      - "They slow the code down"
      - "They are converted to Java"
    answer: 1
    explanation: Types exist only for the compiler and editor. That is why data from APIs must still be validated at runtime.
  - type: choice
    question: "Given `type Status = \"todo\" | \"doing\" | \"done\"`, which assignment is a compile error?"
    options: ['const s: Status = "todo";', 'const s: Status = "done";', 'const s: Status = "finished";', 'const s: Status = "doing";']
    answer: 2
    explanation: A union of string literals only accepts those exact strings - typos are caught by the compiler.
  - type: output
    question: TypeScript compiles this to JavaScript (types removed). What does the JavaScript print?
    code: |
      function len(x) {            // TS: function len(x: string | string[]): number
        return typeof x === "string" ? x.trim().length : x.length;
      }
      console.log(len("  hi  "), len(["a", "b", "c"]));
    answer: "2 3"
    explanation: typeof narrows the union - the string branch trims, the array branch counts items.
  - type: choice
    question: Why is `const user = (await res.json()) as User;` risky?
    options:
      - "It does not compile"
      - "`as` only tells the compiler to trust you; if the API sends a different shape, you get runtime errors later"
      - "res.json() returns a string"
      - "User must be a class"
    answer: 1
    explanation: Type assertions perform no checking. Validate the data (a type guard or a schema library such as zod) at the boundary.
exercise:
  prompt: >
    Write the runtime type guard `isTask(value)` - true only for an object with a string `title`, a boolean `done`
    and a number `priority` between 1 and 3. The program checks three API payloads.
  language: javascript
  starter: |
    // TypeScript version: function isTask(value: unknown): value is Task
    function isTask(value) {
      // TODO
      return true;
    }

    console.log(isTask({ title: "Write README", done: false, priority: 2 }));
    console.log(isTask({ title: "Deploy", done: "no", priority: 1 }));
    console.log(isTask(null));
  expectedOutput: |
    true
    false
    false
  hint: "Check typeof value === 'object' && value !== null first, then each property's typeof, then the priority range."
  solution: |
    function isTask(value) {
      return (
        typeof value === "object" && value !== null &&
        typeof value.title === "string" &&
        typeof value.done === "boolean" &&
        typeof value.priority === "number" && value.priority >= 1 && value.priority <= 3
      );
    }

    console.log(isTask({ title: "Write README", done: false, priority: 2 }));
    console.log(isTask({ title: "Deploy", done: "no", priority: 1 }));
    console.log(isTask(null));
---

## Why it matters

JavaScript lets you pass anything anywhere. That freedom is pleasant for a 50-line script and painful for a
50,000-line application: rename a property and nothing tells you about the twelve places that still use the old
name, until users see `undefined` on screen. **TypeScript** adds a type system on top of JavaScript. Your editor
autocompletes properties, refactors become safe, and whole classes of bugs - typos, missing fields, calling a
function with the wrong arguments - are caught while you type. Most professional React codebases use TypeScript,
and job adverts increasingly expect it.

## The simple explanation

TypeScript is **JavaScript plus type annotations**. The TypeScript compiler (`tsc`, or a bundler such as Vite)
checks the types and then **removes them**, producing ordinary JavaScript. Types never exist at runtime.

```typescript
let count: number = 0;
const names: string[] = ["Rina", "Karim"];

function add(a: number, b: number): number {
  return a + b;
}
add(2, "3");   // compile error: Argument of type 'string' is not assignable to parameter of type 'number'
```

Describe object shapes with `interface` or `type`:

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

**Inference** means you rarely annotate local variables: `const total = 5;` is already a `number`.

**Narrowing**: when a value can be several types, TypeScript tracks checks you make and narrows the type inside
each branch - with `typeof`, `Array.isArray`, `in`, or a shared literal field (a *discriminant*):

```typescript
function show(result: ApiResult<Task[]>) {
  if (result.ok) {
    console.log(result.data.length);   // here TypeScript knows data exists
  } else {
    console.log(result.error);         // and here that error exists
  }
}
```

Two escape hatches to treat with suspicion: `any` switches checking off, and `as` (a type assertion) tells the
compiler "trust me" without checking anything. Prefer `unknown` for untrusted data - it forces you to check before
use.

## Real-world analogy

TypeScript is like a building inspector who reviews the blueprints *before* construction. They catch a door that
opens into a wall or a stairway leading nowhere, cheaply, on paper. But the inspector does not stand at the door
once people move in: if someone carries in a piano that is too wide (unexpected API data), the blueprint approval
does not stop it. That is why you also need a check at the entrance - runtime validation.

## Code example

Typed code in TypeScript (compile it with `npx tsc` or let Vite handle it):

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

The same guard after compilation is plain JavaScript, so you can run it in Node right now:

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

## Step-by-step walkthrough

1. `interface Student` documents the shape once; every function using it gets autocompletion and checking.
2. `fullName(s: Student): string` declares parameter and return types. Passing an object without `lastName` is a
   compile error.
3. `isStudent(value: unknown): value is Student` is a **type guard**: when it returns true, TypeScript narrows
   `value` to `Student` in the calling code.
4. `loadStudent` treats the JSON as `unknown` - honest, because the server could send anything - and only returns
   it after the guard passes.
5. The JavaScript version shows what remains at runtime: plain checks. The second payload has `id` as a string
   and the third uses `first_name` - both are rejected instead of causing a crash deep inside the UI.
6. In larger projects a schema library (zod, valibot) generates both the type and the runtime validator from one
   definition.

## Common mistakes

* **Sprinkling `any`.** Each `any` silently disables checking and spreads to everything it touches. Use `unknown`
  and narrow.
* **Using `as` to silence errors.** If you need `as`, ask why the types disagree; often the data really can be
  different.
* **Believing types validate API data.** They do not exist at runtime. Validate at the boundary.
* **Over-annotating.** `const x: number = 5` is noise; let inference work and annotate function signatures.
* **Ignoring `strict` mode.** Turn on `"strict": true` in `tsconfig.json` from day one; it enables null checks that
  catch the most common bug in JavaScript.
* **Optional vs undefined confusion.** `dueDate?: string` means the property may be missing; always handle that case.

## Mini assignment

Create a `Task` type with `id`, `title`, `status` (a union of three literals) and an optional `dueDate`. Write a
function `progress(tasks: Task[]): number` returning the percentage of done tasks (handle the empty array!). Write
`isTask(value: unknown): value is Task` and use it to filter an array of mixed, partly invalid objects. Compile with
`npx tsc --strict` and fix every error without using `any` or `as`.

## Summary

* TypeScript adds compile-time types to JavaScript and erases them in the output.
* Use interfaces/type aliases, unions of literals and optional properties to model data precisely.
* Narrow unions with `typeof`, `in`, `Array.isArray` and discriminant fields.
* Prefer `unknown` over `any`, avoid `as`, and validate untrusted data at runtime with type guards or schemas.
* Next: building user interfaces from typed components with **React**.
