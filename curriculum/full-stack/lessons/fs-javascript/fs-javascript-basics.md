---
id: fs-javascript-basics
title: "JavaScript Essentials: Values, Functions, Arrays and Objects"
module: fs-javascript
order: 1
difficulty: beginner
minutes: 50
language: javascript
prerequisites: [fs-html]
objectives:
  - Declare variables with const and let and know the primitive types.
  - Avoid equality and type-coercion traps with ===.
  - Write functions, including arrow functions and default parameters.
  - Transform data with array methods (map, filter, reduce) and work with objects, destructuring and spread.
challenges: [fs-javascript-ch-word-frequency, fs-javascript-ch-predict-equality]
projects: [fs-portfolio-website, fs-task-manager]
quiz:
  - type: output
    question: What does this print?
    code: |
      console.log(1 + "2");
      console.log("5" - 2);
    answer: |
      12
      3
    explanation: "+ with a string concatenates; - only works on numbers, so \"5\" is converted to 5."
  - type: choice
    question: Which declaration should you use by default for a value you will not reassign?
    options: ["var", "let", "const", "function"]
    answer: 2
    explanation: const prevents reassignment (objects it points to can still be changed). Use let only when you reassign.
  - type: output
    question: What does this print?
    code: |
      const prices = [120, 80, 45];
      const total = prices.filter(p => p > 50).reduce((sum, p) => sum + p, 0);
      console.log(total);
    answer: "200"
    explanation: filter keeps 120 and 80; reduce adds them starting from 0.
  - type: choice
    question: 'What does `const copy = { ...user, city: "Sylhet" }` do?'
    options:
      - "Changes user.city to Sylhet"
      - "Creates a new object with all of user's properties and city replaced by Sylhet"
      - "Creates an array"
      - "Throws an error because user is const"
    answer: 1
    explanation: Object spread copies the properties into a new object; later keys override earlier ones. The original is untouched.
  - type: output
    question: What does this print?
    code: |
      console.log(0.1 + 0.2 === 0.3, typeof null);
    answer: "false object"
    explanation: Floating-point numbers are approximate (0.30000000000000004), and typeof null is "object" - a historical bug kept for compatibility.
  - type: output
    question: What does this print?
    code: |
      const a = { name: "Rina", tags: ["new"] };
      const b = { ...a };
      b.name = "Karim";
      b.tags.push("vip");
      console.log(a.name, a.tags.length);
    answer: "Rina 2"
    explanation: Spread copies only the first level. name is a separate value in the copy, but both objects still point to the same tags array.
  - type: choice
    question: A delivery charge of 0 is valid. Which expression keeps it and uses 60 only when the charge is null or undefined?
    options: ["charge || 60", "charge ?? 60", "charge && 60", "charge == 60"]
    answer: 1
    explanation: "?? falls back only for null and undefined. || also replaces 0, an empty string and false."
exercise:
  prompt: >
    Complete `summary(orders)` so it returns an object with the number of PAID orders (`paidCount`) and their total
    amount (`paidTotal`). Use filter and reduce. The program prints the result as JSON.
  language: javascript
  starter: |
    function summary(orders) {
      // TODO: keep only status "PAID", count them and add up amount
      return { paidCount: 0, paidTotal: 0 };
    }

    const orders = [
      { id: 1, status: "PAID", amount: 450 },
      { id: 2, status: "NEW", amount: 120 },
      { id: 3, status: "PAID", amount: 99.5 },
    ];
    console.log(JSON.stringify(summary(orders)));
  expectedOutput: '{"paidCount":2,"paidTotal":549.5}'
  hint: "const paid = orders.filter(o => o.status === 'PAID'); then paid.length and paid.reduce((s, o) => s + o.amount, 0)."
  solution: |
    function summary(orders) {
      const paid = orders.filter(o => o.status === "PAID");
      return { paidCount: paid.length, paidTotal: paid.reduce((sum, o) => sum + o.amount, 0) };
    }

    const orders = [
      { id: 1, status: "PAID", amount: 450 },
      { id: 2, status: "NEW", amount: 120 },
      { id: 3, status: "PAID", amount: 99.5 },
    ];
    console.log(JSON.stringify(summary(orders)));
---

## Why it matters

JavaScript is the only programming language that runs natively in every web browser, and with Node.js it also runs
servers, build tools and command-line scripts. Every React component, every form validation and every API call in
a full stack application is JavaScript (or TypeScript, which compiles to JavaScript). Most daily front-end work is
not clever algorithms - it is taking data from an API and reshaping it for the screen. That is exactly what arrays,
objects and functions are for.

## The simple explanation

**Variables.** Use `const` for values you will not reassign and `let` for those you will. Avoid the old `var` - it
ignores block scope and causes surprises.

**Primitive types**: `number` (one type for integers and decimals), `string`, `boolean`, `undefined` (no value
assigned), `null` (intentionally empty), `bigint` and `symbol`. Everything else is an **object** - including arrays
and functions.

**Equality.** `===` compares value and type with no conversion; `==` converts types first with confusing rules
(`0 == ""` is `true`). Always use `===` and `!==`.

**Functions** are values. You can store them in variables and pass them to other functions:

```javascript
function greet(name = "friend") {          // default parameter
  return `Hello, ${name}!`;                // template literal
}
const square = n => n * n;                 // arrow function
console.log(greet(), greet("Rina"), square(7));
```

**Arrays** hold ordered lists. The three methods you will use constantly:

* `map(fn)` - transform every item into a new array of the same length.
* `filter(fn)` - keep the items for which `fn` returns true.
* `reduce(fn, start)` - combine all items into one value (a total, an object, a map).

**Objects** group named values: `{ name: "Rina", age: 21 }`. Read with `user.name` or `user["name"]`.
**Destructuring** pulls values out (`const { name, age } = user;`) and **spread** copies (`{ ...user }`,
`[...list]`). Copying instead of changing is the habit React depends on.

## Real-world analogy

An array method chain is a production line in a mango-packing factory. Mangoes arrive on a belt (the array).
`filter` is the worker who removes bruised ones, `map` is the station that puts each mango into a box, and `reduce`
is the person at the end counting the total weight on the truck. Each station does one simple job, and the original
pile of mangoes is not changed - each station passes a new belt to the next.

## Code example

Typical front-end data shaping: products from an API turned into what a page needs.

```javascript
const products = [
  { id: 1, name: "Notebook", price: 120, category: "stationery", stock: 40 },
  { id: 2, name: "Headphones", price: 1850, category: "electronics", stock: 0 },
  { id: 3, name: "Pen (pack of 5)", price: 60, category: "stationery", stock: 200 },
  { id: 4, name: "USB cable", price: 250, category: "electronics", stock: 15 },
];

// 1. only products in stock, as short labels
const labels = products
  .filter(p => p.stock > 0)
  .map(p => `${p.name} - ${p.price} BDT`);
console.log(labels);

// 2. total stock value
const stockValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
console.log("stock value:", stockValue);

// 3. group by category with reduce
const byCategory = products.reduce((groups, p) => {
  (groups[p.category] ??= []).push(p.name);
  return groups;
}, {});
console.log(byCategory);

// 4. destructuring and spread: update without mutating
const [first] = products;
const { name, price } = first;
const discounted = { ...first, price: price * 0.9 };
console.log(name, first.price, discounted.price);

// 5. find and some
console.log(products.find(p => p.id === 4)?.name, products.some(p => p.stock === 0));
```

## Step-by-step walkthrough

1. `filter(p => p.stock > 0)` returns a new array without the headphones; `map` turns each remaining object into a
   label string. The original `products` array is untouched.
2. `reduce` starts with `0` and adds `price * stock` for each product. Always pass the starting value - without it
   `reduce` uses the first element, which breaks for empty arrays and for objects.
3. Grouping with `reduce` builds an object. `??=` assigns an empty array only if the key does not exist yet.
4. `const [first] = products` takes the first element; `const { name, price } = first` pulls two properties.
5. `{ ...first, price: price * 0.9 }` creates a **new** object - `first.price` is still 120. This
   "copy, don't mutate" pattern is how state updates work in React.
6. `find` returns the first matching item or `undefined`; optional chaining `?.` avoids a crash if nothing matches.
   `some` answers "is there at least one?".

## Another worked example

The first example read and reshaped a list of products. This one **changes** data that is nested two levels deep -
an order with a customer and a list of lines - without touching the original. It also shows the trap that a single
spread does not protect you from.

```javascript
const order = {
  id: 501,
  customer: { name: "Mitu", city: "Khulna" },
  lines: [
    { sku: "RICE", qty: 2, price: 90 },
    { sku: "OIL", qty: 1, price: 180 },
  ],
};

const shallow = { ...order };
shallow.customer.city = "Dhaka";                       // also changes order!
console.log("after shallow copy:", order.customer.city);

const moved = { ...order, customer: { ...order.customer, city: "Sylhet" } };
console.log(order.customer.city, "->", moved.customer.city);

const more = {
  ...order,
  lines: order.lines.map(l => (l.sku === "OIL" ? { ...l, qty: l.qty + 1 } : l)),
};
const total = o => o.lines.reduce((sum, l) => sum + l.qty * l.price, 0);
console.log("totals:", total(order), total(more));
console.log("unchanged line reused:", more.lines[0] === order.lines[0]);

const backup = structuredClone(order);
backup.lines[0].qty = 99;
console.log("original qty:", order.lines[0].qty);
```

What is new here:

* `{ ...order }` is a **shallow** copy: `shallow.customer` is the very same object as `order.customer`, so the
  first line printed is `after shallow copy: Dhaka`.
* To change a nested value, spread **every level on the path** to it. The next line is `Dhaka -> Sylhet`.
* `map` plus spread updates one line of an array; the other line is reused, not copied. The output is
  `totals: 360 540` and `unchanged line reused: true`.
* `structuredClone` makes a deep copy, so editing the backup leaves the order alone: `original qty: 2`.

## Common mistakes

* **Using `==`.** `"0" == false` is `true`. Use `===`.
* **Mutating shared data.** `const copy = original;` copies the *reference*, not the object. Changing `copy`
  changes `original`. Use spread for a shallow copy, or `structuredClone` for a deep copy.
* **Forgetting `return` in a block-bodied arrow.** `arr.map(x => { x * 2 })` returns `undefined` for every item;
  write `x => x * 2` or `x => { return x * 2; }`.
* **`reduce` without an initial value** on an empty array throws a `TypeError`.
* **Floating-point money.** `0.1 + 0.2` is `0.30000000000000004`. Store money as integer poisha/cents.
* **`const` confusion.** `const list = []; list.push(1);` is allowed - `const` stops reassignment, not mutation.

## Try it yourself

Three short drills. Run each one with `node` or in the Playground.

1. **Squares of the even numbers.** From `[1, 2, 3, 4, 5, 6]`, use `filter` and `map`, then print the result joined
   with commas. *Expected:* `4,16,36`.
2. **Longest name.** Use `reduce` on `["Rina", "Ayesha", "Karim"]` to find the longest string.
   *Expected:* `Ayesha`.
3. **Count by city.** For `["Dhaka", "Sylhet", "Dhaka", "Dhaka"]`, build an object of counts with `reduce` and print
   it with `JSON.stringify`. *Expected:* `{"Dhaka":3,"Sylhet":1}`.

If a chain gives a strange result, print the array after each step - one `console.log` per stage finds the guilty
one quickly.

## Mini assignment

Using the `products` array, write code that prints: (1) the names of all electronics sorted by price, highest first
(copy the array with `[...products]` before calling `sort`, because `sort` mutates); (2) the average price rounded to
two decimals; (3) an object mapping each product id to its name, built with `reduce` or `Object.fromEntries`. Run it
with `node assignment.js`.

## Summary

* Use `const` by default, `let` when reassigning, and `===` for comparisons.
* Functions are values; arrow functions and default parameters keep code short.
* `map`, `filter` and `reduce` transform data without mutating the original.
* Destructuring and spread read and copy objects and arrays - the foundation of immutable updates.
* Next: code that waits - **promises and async/await**.
