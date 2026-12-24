---
id: fs-nextjs
title: "Next.js and Rendering Strategies: Where Is Your HTML Made?"
module: fs-nextjs
order: 1
difficulty: intermediate
minutes: 50
language: javascript
prerequisites: [fs-accessibility]
objectives:
  - Compare client, server, static and streamed rendering, and choose one for each part of a page.
  - Build routes with the App Router - folders, layouts, dynamic segments and loading states.
  - Decide what must be a Client Component and keep secrets and heavy code on the server.
  - Give cached data a lifetime and refresh it after a change with cacheLife, cacheTag and updateTag.
challenges: [fs-nextjs-ch-route-matcher, fs-nextjs-ch-old-price]
quiz:
  - type: choice
    question: What does a search engine or a slow phone receive first from a plain client-rendered React app?
    options:
      - "The complete page with all data"
      - "An almost empty HTML file and a link to a JavaScript bundle"
      - "A JSON file with the data"
      - "A picture of the page"
    answer: 1
    explanation: The browser must download and run the JavaScript, and then fetch the data, before anything useful appears. The other strategies send finished HTML first.
  - type: choice
    question: Which component must be a Client Component in the App Router?
    options:
      - "A list of courses that is read from an API"
      - "A footer with links"
      - "A search box that filters a list while the user types"
      - "A page that uses a secret API key"
    answer: 2
    explanation: Typing needs state and event handlers, which run in the browser. The other three only show data or need the server.
  - type: choice
    question: Which file makes the URL /courses/python-basics work for every course name?
    options:
      - "app/courses/python-basics.tsx"
      - "app/courses/[slug]/page.tsx"
      - "app/courses/slug/page.tsx"
      - "app/(courses)/page.tsx"
    answer: 1
    explanation: Square brackets make a dynamic segment, and only a file called page makes a folder into a visible route. Round brackets group files and do not appear in the URL.
  - type: output
    question: This imitates a cache whose key includes the argument. What does it print?
    code: |
      const cache = new Map();
      let loads = 0;
      function getCourse(slug) {
        if (!cache.has(slug)) { loads++; cache.set(slug, { slug }); }
        return cache.get(slug);
      }
      ["python", "react", "python", "python"].forEach(getCourse);
      console.log(loads, cache.size);
    answer: "2 2"
    explanation: Each different argument has its own entry. python and react are loaded once each; the two later calls for python are answered from the cache.
  - type: choice
    question: The seats left in a course change every minute, but the description is stable. What is a good design?
    options:
      - "Render the whole page on every request"
      - "Cache the description, and stream the seats inside a Suspense boundary"
      - "Cache the whole page for one day"
      - "Load everything in the browser with useEffect"
    answer: 1
    explanation: The strategy is chosen per part. The stable part appears at once from the static shell, and only the small fresh part waits for the server.
  - type: output
    question: A cached entry was made at second 0, with revalidate 60. What does this print?
    code: |
      const revalidate = 60;
      const state = age => (age <= revalidate ? "fresh" : "old copy now, refresh behind");
      console.log(state(45));
      console.log(state(61));
    answer: |
      fresh
      old copy now, refresh behind
    explanation: After the revalidate time the next visitor still gets the old copy immediately, and that visit starts the refresh. Only later visitors see the new content.
  - type: choice
    question: A file begins with "use client" and reads process.env.PAYMENT_SECRET. What is true?
    options:
      - "It works, because Next.js encrypts the value"
      - "Next.js does not send the value to the browser, so the code gets an empty string; code that needs the secret belongs on the server"
      - "The secret is visible to everybody in the bundle"
      - "The file automatically becomes a Server Component"
    answer: 1
    explanation: Only variables whose names start with NEXT_PUBLIC_ go into the browser bundle. Never solve this by renaming the secret, because then it really is public.
exercise:
  prompt: >
    Write the decision helper for a team that is new to Next.js. For each part of a page: interactive parts are
    `client`; otherwise parts that depend on the user are `stream`; otherwise parts that change within 5 minutes are
    `stream`; everything else is `cache`. The starter answers `cache` for everything.
  language: javascript
  starter: |
    const parts = [
      { name: "course description", changesEveryMin: 1440 },
      { name: "seats left", changesEveryMin: 1 },
      { name: "hello, Rina", perUser: true, changesEveryMin: 1440 },
      { name: "favourite button", interactive: true },
      { name: "price list", changesEveryMin: 60 },
    ];

    function strategy(part) {
      return "cache";
    }

    for (const part of parts) console.log(`${part.name}: ${strategy(part)}`);
  expectedOutput: |
    course description: cache
    seats left: stream
    hello, Rina: stream
    favourite button: client
    price list: cache
  hint: Test the conditions in the order of the text - interactive, then perUser, then changesEveryMin < 5 - and return at once.
  solution: |
    const parts = [
      { name: "course description", changesEveryMin: 1440 },
      { name: "seats left", changesEveryMin: 1 },
      { name: "hello, Rina", perUser: true, changesEveryMin: 1440 },
      { name: "favourite button", interactive: true },
      { name: "price list", changesEveryMin: 60 },
    ];

    function strategy(part) {
      if (part.interactive) return "client";
      if (part.perUser || part.changesEveryMin < 5) return "stream";
      return "cache";
    }

    for (const part of parts) console.log(`${part.name}: ${strategy(part)}`);
---

## Why it matters

The React apps you have built so far start in the same way: the browser receives an almost empty HTML file, downloads
a JavaScript bundle, runs it, asks an API for data, and only then shows something. On a good laptop you hardly notice.
On a cheap phone with a weak connection in a village, the visitor looks at a white screen for seconds. A link shared
on Facebook has no preview, because the preview robot found no content.

The HTML could also be made somewhere else, or at another time: on the server for each visit, or once in advance.
**Next.js** is a React framework that lets you choose, even separately for each part of one page. Many job
advertisements for React ask for it. But the ideas behind it are older than the framework, and they will survive it.

## The simple explanation

There is one question behind all the abbreviations: **where and when is the HTML made?**

| Strategy | HTML is made | Good for | Price |
|---|---|---|---|
| **CSR** client-side rendering | in the browser, after loading | dashboards behind a login | slow first view, weak previews |
| **SSR** server-side rendering | on the server, for each request | personal or always fresh pages | server work on every visit |
| **SSG** static generation | once, at build time | documentation, landing pages | a change needs a new build |
| **ISR** incremental regeneration | in advance, renewed from time to time | shops, news, courses | visitors may see an older copy |
| **Streaming** | shell first, slow parts follow | pages that mix both | you must design loading states |

**Hydration** is the step after the HTML arrives: React attaches event handlers to the finished HTML, so buttons work.

This lesson describes **Next.js 16.5** with the **App Router** and **Cache Components**, which new projects from
`create-next-app` have switched on. Older projects may use the previous caching model, with options such as
`next: { revalidate: 60 }` on `fetch`; the ideas are the same, the syntax is not. Always check which version a tutorial
describes.

Two kinds of component:

* **Server Components** are the default. They run on the server, can be `async`, can read a database or a secret, and
  their code is not sent to the browser. They cannot use `useState`, `useEffect` or `onClick`.
* **Client Components** begin with `"use client"`. They are the React you know. They too are rendered to HTML on the
  server for the first view, and are then hydrated.

Folders make the routes. A folder is a part of the URL, and `page.tsx` makes it visible:

```text
app/
├── layout.tsx                 frame for all pages (header, footer)
├── page.tsx                   /
├── (info)/about/page.tsx      /about            round brackets: only for order, not in the URL
└── courses/
    ├── page.tsx               /courses
    ├── loading.tsx            shown while a page below is loading
    ├── _components/Card.tsx   underscore: never a route
    └── [slug]/page.tsx        /courses/python-basics, /courses/react ...
```

## Real-world analogy

Think of a restaurant. **SSG** is a buffet: cooked in the morning, guests eat at once, but the menu is fixed. **SSR**
cooks every plate after the order: always fresh, but everybody waits. **CSR** brings you raw ingredients and a recipe,
and you cook at the table. **ISR** is the bakery next door: bread lies ready, and when a loaf is older than an hour,
the next customer still gets it, while a new one goes into the oven.

**Streaming** is what a clever restaurant does. Water, bread and salad are on the table immediately, because they were
ready. The fish follows when it is done, and nobody has stared at an empty table.

## Visual explanation

```text
 CSR        |--empty HTML--|---- JS ----|---- data ----|  content           (user waits for everything)
 SSR        |---- server makes page ----|  content  |-- hydrate --|
 static     | content |-- hydrate --|                                       (made before the visit)
 streaming  | shell + cached parts |-- hydrate --|
                  '...... seats ......|  3 seats left                       (the fresh part arrives later)

 one page, three strategies

 +--------------------------------------------------+
 | Python Basics            cached  ('use cache')    |   same for everybody, changes rarely
 | 12 lessons, 1500 taka    cached                   |
 | [ Favourite ]            client  ('use client')   |   reacts to a click
 | Seats left: ...          streamed (<Suspense>)    |   fresh on every visit
 +--------------------------------------------------+
```

## Code example

A course page for the invented school "Shikhi Coding House". First the data functions, which run only on the server:

```tsx norun
// app/lib/courses.ts
import "server-only";                              // the build fails if a Client Component imports this
import { cacheLife, cacheTag } from "next/cache";

export type Course = { slug: string; title: string; price: number; summary: string };

export async function getCourse(slug: string): Promise<Course | null> {
  "use cache";
  cacheLife("hours");                              // refresh after one hour at the earliest
  cacheTag(`course-${slug}`);                      // a name, so that we can refresh it on demand
  const res = await fetch(`${process.env.API_URL}/courses/${slug}`);
  return res.ok ? res.json() : null;
}

export async function getSeatsLeft(slug: string): Promise<number> {
  const res = await fetch(`${process.env.API_URL}/courses/${slug}/seats`);   // not cached: asked every time
  return (await res.json()).left;
}
```

```tsx norun
// app/courses/[slug]/page.tsx  - Server Components, because nothing says "use client"
import { Suspense } from "react";
import { getCourse, getSeatsLeft } from "@/app/lib/courses";
import FavouriteButton from "../_components/FavouriteButton";

type Props = { params: Promise<{ slug: string }> };

export default function CoursePage({ params }: Props) {
  return (
    <main>
      <Suspense fallback={<p>Loading course...</p>}>
        <CourseDetails params={params} />
      </Suspense>
    </main>
  );
}

async function CourseDetails({ params }: Props) {
  const { slug } = await params;                   // params is a Promise since Next.js 15
  const course = await getCourse(slug);
  if (!course) return <p>We do not have this course.</p>;
  return (
    <>
      <h1>{course.title}</h1>
      <p>{course.summary}</p>
      <p>{course.price} taka</p>
      <FavouriteButton slug={course.slug} />
      <Suspense fallback={<p>Checking seats...</p>}>
        <Seats slug={slug} />
      </Suspense>
    </>
  );
}

async function Seats({ slug }: { slug: string }) {
  return <p>Seats left: {await getSeatsLeft(slug)}</p>;
}
```

```tsx norun
// app/courses/_components/FavouriteButton.tsx
"use client";
import { useState } from "react";

export default function FavouriteButton({ slug }: { slug: string }) {
  const [on, setOn] = useState(false);
  return <button aria-pressed={on} onClick={() => setOn(!on)} data-slug={slug}>Favourite</button>;
}
```

When a teacher changes the price, waiting an hour is not acceptable. A **Server Action** saves and refreshes:

```tsx norun
// app/lib/actions.ts
"use server";
import { updateTag } from "next/cache";
import { requireTeacher, savePrice } from "./teachers";

export async function changePrice(slug: string, formData: FormData) {
  await requireTeacher();                          // anyone can send this POST, so check here
  const price = Number(formData.get("price"));
  if (!Number.isInteger(price) || price < 0) throw new Error("Invalid price");
  await savePrice(slug, price);
  updateTag(`course-${slug}`);                     // the next read gets the new price
}
```

## Step-by-step walkthrough

1. `CoursePage` itself waits for nothing. So Next.js can prepare the frame of the page in advance and send it at once.
2. `"use cache"` stores the result of `getCourse`. The argument is part of the key, so each slug has its own entry.
3. `cacheLife("hours")` gives the entry a lifetime. In version 16.5 this profile means: renew after one hour, and
   never serve a copy older than one day without waiting for a fresh one.
4. `getSeatsLeft` has no cache directive. Data without `"use cache"` is loaded at request time, and it must sit inside
   `<Suspense>`, so the visitor sees "Checking seats..." and not a blocked page.
5. The outer `Suspense` is needed because the slug is known only when somebody opens the URL. With
   `generateStaticParams` you could list popular courses, and they would be finished at build time.
6. `FavouriteButton` is the only component whose code goes to the browser. Keep `"use client"` at such small leaves;
   everything that this file imports also joins the browser bundle.
7. Props from server to client must be serialisable: text, numbers, plain objects. Pass only the needed fields, since
   everything you pass can be read in the browser.
8. `updateTag` makes the old entry invalid immediately, so the teacher sees the own change. `revalidateTag(tag, "max")`
   is the relaxed form: visitors get the old copy while a new one is made.

## Another worked example

"The visitor may see an old copy" sounds vague. This model makes it exact. The clock is a variable, so you can see
what each visitor receives. The price changes at second 30.

```javascript
const REVALIDATE = 60;      // after this age: serve the old copy, refresh in the background
const EXPIRE = 3600;        // after this age: the visitor must wait
const priceAt = now => (now < 30 ? 1500 : 1800);

let entry = null;           // { price, madeAt }
let serverCalls = 0;

function load(now) {
  serverCalls++;
  entry = { price: priceAt(now), madeAt: now };
}

function visit(now) {
  const age = entry ? now - entry.madeAt : Infinity;
  if (age > EXPIRE) {
    load(now);
    return `${entry.price} (waited)`;
  }
  const shown = entry.price;
  if (age > REVALIDATE) {
    load(now);              // happens after the answer was sent
    return `${shown} (old copy, refresh started)`;
  }
  return `${shown} (from cache)`;
}

for (const second of [0, 20, 50, 70, 75, 9000]) {
  console.log(`${second}s: ${visit(second)}`);
}
console.log("server calls:", serverCalls);
```

What is new here:

* The visitor at second 50 sees `1500 (from cache)`, although the price has been 1800 for 20 seconds. That is the
  price of speed, and somebody in the team must have agreed to it.
* At second 70 the entry is older than 60 seconds. This visitor *still* gets `1500`, but the visit starts the refresh,
  so second 75 shows `1800 (from cache)`. This pattern is called **stale-while-revalidate**.
* After a quiet night the entry is older than `EXPIRE`, and the visitor waits: `9000s: 1800 (waited)`.
* Six visits needed only three server calls. With a thousand visitors per minute the saving is enormous.
* The question for the product owner is therefore not "cache or no cache?", but "how old may this number be?"

## Common mistakes

* **`"use client"` at the top of the page.** The error message disappears, and so do all advantages. Move the
  interactive piece into its own small file.
* **Caching something personal without its key.** A cached function must receive everything that changes the result as
  an argument. Otherwise two users could share one answer.
* **Calling your own API route from a Server Component.** You are already on the server. Call the data function.
* **Trusting Server Actions because they look like functions.** They are public POST endpoints. Check user and input.
* **Hydration errors.** If the server renders `new Date().toLocaleTimeString()` and the browser renders another second,
  React complains. Render such values only on one side.
* **Judging speed with `next dev`.** Development renders pages on demand. Measure `next build` plus `next start`.
* **Using Next.js for everything.** An internal dashboard behind a login is often simpler with Vite.

## Try it yourself

Three drills: two on paper, one in the Playground.

1. **Choose a strategy.** (a) privacy policy, (b) a student's own results, (c) news home page with ten thousand
   visitors per minute, (d) drag-and-drop timetable editor. *Expected:* (a) static, (b) rendered per request, usually
   streamed, (c) cached with a short lifetime, (d) a Client Component.
2. **Read the folders.** Which URLs do these files create: `app/(shop)/cart/page.tsx`, `app/blog/_lib/data.ts`,
   `app/blog/[year]/[slug]/page.tsx`? *Expected:* `/cart`; none; `/blog/<year>/<slug>`, for example `/blog/2026/eid`.
3. **Refresh on demand.** In the worked example, add a function `updateTag()` that sets `entry = null`, and call it at
   second 30, before the visit at second 50. *Expected:* `50s: 1800 (waited)`, then `70s: 1800 (from cache)` and
   `75s: 1800 (from cache)`.

When you are unsure about a part of a page, ask two questions: is it the same for everybody, and how old may it be?

## Mini assignment

Create a project with `npx create-next-app@latest` and build three pages for a small school: a home page, a list of
courses, and a course page with a dynamic segment. Take the data from a function with an artificial delay of two
seconds. Cache the description and stream the seats. Then disable JavaScript in the browser's DevTools and reload:
which content is still there, and which button no longer works? Look at the output of `next build`, where every route
is marked with its strategy. Write three sentences for a client that explain why the page feels fast although the
seats need two seconds.

## Summary

* The real question is where and when the HTML is made: browser, server, build time, or a mixture.
* Folders are routes. `page` makes them visible, `[slug]` is dynamic, `layout` is the shared frame.
* Server Components are the default. Use `"use client"` only for small interactive parts.
* Cache what is the same for everybody, with a lifetime and a tag. Stream what must be fresh or personal.
* A stale copy is a business decision: agree on how old each piece of data may be.
* Next: the other half of the stack, beginning with **backend fundamentals**.
