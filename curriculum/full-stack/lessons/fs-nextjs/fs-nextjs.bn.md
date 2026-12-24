---
title: "Next.js ও Rendering Strategy: আপনার HTML তৈরি হয় কোথায়?"
objectives:
  - client, server, static ও streamed rendering তুলনা করা এবং পেজের প্রতিটি অংশের জন্য একটি বেছে নেওয়া।
  - App Router দিয়ে route বানানো - ফোল্ডার, layout, dynamic segment ও loading অবস্থা।
  - কোনটি Client Component হতেই হবে তা ঠিক করা, আর গোপন তথ্য ও ভারী কোড সার্ভারে রাখা।
  - cacheLife, cacheTag ও updateTag দিয়ে cache করা ডেটার আয়ু ঠিক করা এবং পরিবর্তনের পর তা নতুন করা।
quiz:
  - question: সাধারণ client-rendered React অ্যাপ থেকে একটি search engine বা ধীর ফোন সবার আগে কী পায়?
    options:
      - "সব ডেটাসহ সম্পূর্ণ পেজ"
      - "প্রায় ফাঁকা একটি HTML ফাইল আর একটি JavaScript bundle-এর link"
      - "ডেটাসহ একটি JSON ফাইল"
      - "পেজটির একটি ছবি"
    explanation: কাজের কিছু দেখানোর আগে ব্রাউজারকে JavaScript নামাতে ও চালাতে হয়, তারপর ডেটা আনতে হয়। অন্য strategy-গুলো আগে তৈরি HTML পাঠায়।
  - question: App Router-এ কোনটিকে Client Component হতেই হবে?
    options:
      - "API থেকে পড়া কোর্সের একটি তালিকা"
      - "কয়েকটি link সহ একটি footer"
      - "একটি search box, যা টাইপ করার সাথে সাথে তালিকা filter করে"
      - "গোপন API key ব্যবহার করে এমন একটি পেজ"
    explanation: টাইপ করতে state ও event handler লাগে, যা ব্রাউজারে চলে। বাকি তিনটি শুধু ডেটা দেখায়, অথবা সার্ভার ছাড়া চলে না।
  - question: কোন ফাইলটি থাকলে সব কোর্সের নামের জন্যই /courses/python-basics ধরনের URL কাজ করবে?
    options:
      - "app/courses/python-basics.tsx"
      - "app/courses/[slug]/page.tsx"
      - "app/courses/slug/page.tsx"
      - "app/(courses)/page.tsx"
    explanation: চৌকো ব্র্যাকেট dynamic segment বানায়, আর শুধু page নামের ফাইলই একটি ফোল্ডারকে দৃশ্যমান route করে। গোল ব্র্যাকেট ফাইল গুছিয়ে রাখে, URL-এ আসে না।
  - question: এই cache-এর key-তে argument-ও থাকে। এটি কী প্রিন্ট করে?
    explanation: প্রতিটি আলাদা argument-এর নিজের এন্ট্রি আছে। python ও react একবার করে load হয়; python-এর পরের দুটি কলের উত্তর আসে cache থেকে।
  - question: একটি কোর্সের বাকি আসন প্রতি মিনিটে বদলায়, কিন্তু বর্ণনা স্থির। ভালো ডিজাইন কোনটি?
    options:
      - "প্রতি রিকোয়েস্টে পুরো পেজ render করা"
      - "বর্ণনা cache করা, আর আসন সংখ্যা একটি Suspense-এর ভেতরে stream করা"
      - "পুরো পেজ এক দিনের জন্য cache করা"
      - "useEffect দিয়ে সবকিছু ব্রাউজারে load করা"
    explanation: strategy বাছতে হয় অংশ ধরে ধরে। স্থির অংশ static shell থেকে সঙ্গে সঙ্গে আসে, সার্ভারের জন্য অপেক্ষা করে শুধু ছোট তাজা অংশটুকু।
  - question: একটি cache এন্ট্রি তৈরি হয়েছে 0 সেকেন্ডে, revalidate 60। এটি কী প্রিন্ট করে?
    explanation: revalidate-এর সময় পার হওয়ার পরের দর্শক তখনো সঙ্গে সঙ্গে পুরোনো কপিই পান, আর তাঁর আসাটাই নতুন করার কাজ শুরু করে। নতুন তথ্য দেখেন এর পরের দর্শকেরা।
  - question: 'একটি ফাইল "use client" দিয়ে শুরু এবং process.env.PAYMENT_SECRET পড়ে। কোনটি সত্যি?'
    options:
      - "কাজ করবে, কারণ Next.js মানটি encrypt করে"
      - "Next.js মানটি ব্রাউজারে পাঠায় না, তাই কোড একটি ফাঁকা string পায়; যে কোডের গোপন তথ্য লাগে, তার জায়গা সার্ভারে"
      - "bundle-এ গোপন তথ্যটি সবাই দেখতে পাবে"
      - "ফাইলটি আপনাআপনি Server Component হয়ে যাবে"
    explanation: ব্রাউজারের bundle-এ যায় শুধু NEXT_PUBLIC_ দিয়ে শুরু হওয়া variable। গোপন variable-এর নাম বদলে এর সমাধান করবেন না, তাহলে সেটি সত্যিই প্রকাশ্য হয়ে যাবে।
exercise:
  prompt: >
    Next.js-এ নতুন একটি টিমের জন্য সিদ্ধান্ত নেওয়ার helper লিখুন। পেজের প্রতিটি অংশের জন্য: interactive অংশ `client`; তা না হলে
    ব্যবহারকারীর উপর নির্ভর করা অংশ `stream`; তা না হলে 5 মিনিটের কম সময়ে বদলায় এমন অংশ `stream`; বাকি সব `cache`।
    শুরুর কোড সবকিছুর জন্যই `cache` বলে।
  hint: লেখার ক্রমেই শর্তগুলো পরীক্ষা করুন - interactive, তারপর perUser, তারপর changesEveryMin < 5 - আর মিললেই return করুন।
---

## কেন এটা গুরুত্বপূর্ণ

এ পর্যন্ত আপনি যত React অ্যাপ বানিয়েছেন, সবগুলোর শুরু একই রকম: ব্রাউজার প্রায় ফাঁকা একটি HTML ফাইল পায়, JavaScript bundle নামায়,
চালায়, API-র কাছে ডেটা চায়, তারপরই কেবল কিছু দেখায়। ভালো ল্যাপটপে টেরই পাবেন না। কিন্তু গ্রামের দুর্বল নেটওয়ার্কে সস্তা ফোনে দর্শক
কয়েক সেকেন্ড সাদা পর্দার দিকে তাকিয়ে থাকেন। Facebook-এ শেয়ার করা link-এ preview আসে না, কারণ preview তৈরির রোবট কোনো লেখাই পায়নি।

HTML তো অন্য জায়গায়, বা অন্য সময়েও তৈরি হতে পারত: প্রতিবার সার্ভারে, অথবা একবারে আগেভাগে। **Next.js** এমন একটি React framework,
যেখানে আপনি এটি বেছে নিতে পারেন, এমনকি একই পেজের প্রতিটি অংশের জন্য আলাদা করে। React-এর অনেক চাকরির বিজ্ঞাপনে এটি চাওয়া হয়।
তবে এর পেছনের ধারণাগুলো framework-টির চেয়েও পুরোনো, আর framework বদলে গেলেও সেগুলো টিকে থাকবে।

## সহজ ব্যাখ্যা

এত সংক্ষেপের আড়ালে প্রশ্ন একটাই: **HTML কোথায় ও কখন তৈরি হয়?**

| Strategy | HTML তৈরি হয় | যেখানে মানায় | মূল্য |
|---|---|---|---|
| **CSR** client-side rendering | ব্রাউজারে, load হওয়ার পরে | login-এর আড়ালে থাকা dashboard | প্রথম দৃশ্য ধীর, preview দুর্বল |
| **SSR** server-side rendering | সার্ভারে, প্রতিটি রিকোয়েস্টে | ব্যক্তিগত বা সবসময় তাজা পেজ | প্রতিবার সার্ভারের খাটুনি |
| **SSG** static generation | একবার, build করার সময় | ডকুমেন্টেশন, landing পেজ | বদলাতে হলে নতুন build |
| **ISR** incremental regeneration | আগেভাগে, মাঝে মাঝে নতুন করে | দোকান, খবর, কোর্স | দর্শক পুরোনো কপি দেখতে পারেন |
| **Streaming** | আগে কাঠামো, ধীর অংশ পরে | যে পেজে দুটিই মেশানো | loading অবস্থা ডিজাইন করতে হয় |

**Hydration** হলো HTML পৌঁছানোর পরের ধাপ: তৈরি HTML-এ React event handler জুড়ে দেয়, তখন button কাজ করে।

এই লেসনে বর্ণনা করা হয়েছে **Next.js 16.5**, সাথে **App Router** ও **Cache Components**, যা `create-next-app` দিয়ে বানানো নতুন
প্রজেক্টে চালুই থাকে। পুরোনো প্রজেক্টে আগের caching মডেল থাকতে পারে, যেমন `fetch`-এ `next: { revalidate: 60 }`; ধারণা একই,
লেখার ধরন আলাদা। কোনো টিউটোরিয়াল দেখলে আগে দেখে নিন সেটি কোন version-এর।

component দুই রকম:

* **Server Component** হলো default। এগুলো সার্ভারে চলে, `async` হতে পারে, ডেটাবেস বা গোপন তথ্য পড়তে পারে, আর এদের কোড ব্রাউজারে
  যায় না। এরা `useState`, `useEffect` বা `onClick` ব্যবহার করতে পারে না।
* **Client Component** শুরু হয় `"use client"` দিয়ে। এটিই আপনার চেনা React। প্রথমবার দেখানোর জন্য এগুলোও সার্ভারে HTML হয়, তারপর
  hydrate হয়।

ফোল্ডার থেকেই route হয়। একটি ফোল্ডার URL-এর একটি অংশ, আর `page.tsx` সেটিকে দৃশ্যমান করে:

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

## বাস্তব জীবনের উপমা

একটি রেস্তোরাঁ কল্পনা করুন। **SSG** হলো বুফে: সকালে রান্না, অতিথি এসেই খান, তবে মেনু বাঁধা। **SSR** প্রতিটি প্লেট রাঁধে অর্ডারের পরে:
সবসময় তাজা, কিন্তু সবাইকে অপেক্ষা করতে হয়। **CSR** আপনাকে কাঁচা উপকরণ আর রেসিপি দেয়, টেবিলে বসে রাঁধেন আপনি নিজে। **ISR** হলো পাশের
বেকারি: রুটি তৈরি থাকে, আর কোনো রুটির বয়স এক ঘণ্টা পেরোলে পরের ক্রেতা তখনো সেটিই পান, তবে ওভেনে নতুন একটি ঢুকে যায়।

**Streaming** করে বুদ্ধিমান রেস্তোরাঁ। পানি, রুটি আর সালাদ সঙ্গে সঙ্গে টেবিলে আসে, কারণ সেগুলো তৈরিই ছিল। মাছ আসে ভাজা হলে, আর
ততক্ষণ কাউকে খালি টেবিলের দিকে তাকিয়ে থাকতে হয় না।

## ছবিতে ব্যাখ্যা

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
 | [ ♥ Favourite ]          client  ('use client')   |   reacts to a click
 | Seats left: ...          streamed (<Suspense>)    |   fresh on every visit
 +--------------------------------------------------+
```

## কোড উদাহরণ

কাল্পনিক স্কুল "Shikhi Coding House"-এর একটি কোর্সের পেজ। প্রথমে ডেটার ফাংশনগুলো, যা শুধু সার্ভারে চলে:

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

শিক্ষক দাম বদলালে এক ঘণ্টা অপেক্ষা করা চলে না। একটি **Server Action** সেভ করে এবং নতুন করে:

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

## ধাপে ধাপে বিশ্লেষণ

1. `CoursePage` নিজে কোনো কিছুর জন্য অপেক্ষা করে না। তাই Next.js পেজের কাঠামো আগেভাগে তৈরি রেখে সঙ্গে সঙ্গে পাঠাতে পারে।
2. `"use cache"` `getCourse`-এর ফলাফল জমা রাখে। argument-টি key-র অংশ, তাই প্রতিটি slug-এর আলাদা এন্ট্রি হয়।
3. `cacheLife("hours")` এন্ট্রির আয়ু ঠিক করে। version 16.5-এ এই profile-এর মানে: এক ঘণ্টা পরে নতুন করো, আর কপিটির বয়স এক দিন
   পেরোলে তাজাটির জন্য অপেক্ষা না করে কখনো দেখিও না।
4. `getSeatsLeft`-এ কোনো cache directive নেই। `"use cache"` ছাড়া ডেটা রিকোয়েস্টের সময় load হয়, আর তাকে `<Suspense>`-এর ভেতরে
   থাকতে হয়; ফলে দর্শক আটকে থাকা পেজ নয়, "Checking seats..." দেখেন।
5. বাইরের `Suspense` লাগে, কারণ কেউ URL খোলার আগে slug জানা যায় না। `generateStaticParams` দিয়ে জনপ্রিয় কোর্সগুলোর তালিকা দিলে
   সেগুলো build-এর সময়ই তৈরি হয়ে যেত।
6. শুধু `FavouriteButton`-এর কোডই ব্রাউজারে যায়। `"use client"` এমন ছোট প্রান্তের component-এই রাখুন; এই ফাইল যা যা import করে, তা-ও
   ব্রাউজারের bundle-এ ঢুকে পড়ে।
7. সার্ভার থেকে client-এ যাওয়া props serialise করার মতো হতে হবে: লেখা, সংখ্যা, সাধারণ অবজেক্ট। শুধু দরকারি ফিল্ড পাঠান, কারণ যা
   পাঠাবেন তার সবই ব্রাউজারে পড়া যায়।
8. `updateTag` পুরোনো এন্ট্রি সঙ্গে সঙ্গে বাতিল করে, তাই শিক্ষক নিজের পরিবর্তন দেখতে পান। `revalidateTag(tag, "max")` এর ঢিলেঢালা
   রূপ: নতুন কপি তৈরি হতে হতে দর্শক পুরোনোটি পান।

## আরেকটি উদাহরণ

"দর্শক পুরোনো কপি দেখতে পারেন" কথাটি ঝাপসা। এই মডেল সেটিকে নিখুঁত করে। ঘড়িটি একটি ভেরিয়েবল, তাই কোন দর্শক কী পাচ্ছেন স্পষ্ট দেখা
যায়। দাম বদলায় 30 সেকেন্ডে।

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

এখানে নতুন যা আছে:

* 50 সেকেন্ডের দর্শক দেখেন `1500 (from cache)`, অথচ দাম 20 সেকেন্ড ধরে 1800। এটিই গতির মূল্য, আর টিমের কারো না কারো এতে সম্মতি থাকতে
  হবে।
* 70 সেকেন্ডে এন্ট্রির বয়স 60 সেকেন্ড পেরিয়েছে। এই দর্শক *তখনো* `1500` পান, কিন্তু তাঁর আসাটাই নতুন করার কাজ শুরু করে, তাই 75
  সেকেন্ডে দেখা যায় `1800 (from cache)`। এই প্যাটার্নের নাম **stale-while-revalidate**।
* নিরিবিলি একটি রাতের পরে এন্ট্রির বয়স `EXPIRE` ছাড়িয়ে যায়, তখন দর্শককে অপেক্ষা করতে হয়: `9000s: 1800 (waited)`।
* ছয়বার দেখতে সার্ভারে কল লেগেছে মাত্র তিনটি। মিনিটে এক হাজার দর্শক হলে সাশ্রয় বিশাল।
* তাই product owner-কে জিজ্ঞেস করার প্রশ্ন "cache করব, না করব না?" নয়, বরং "এই সংখ্যাটি কত পুরোনো হলে চলে?"

## সাধারণ ভুলগুলো

* **পেজের একেবারে উপরে `"use client"`।** error message চলে যায়, সাথে যায় সব সুবিধাও। interactive টুকরোটিকে আলাদা ছোট ফাইলে নিন।
* **ব্যক্তিগত কিছু তার key ছাড়া cache করা।** যা যা ফলাফল বদলায়, cache করা ফাংশনকে তার সবই argument হিসেবে পেতে হবে। নাহলে
  দুজন ব্যবহারকারী একই উত্তর ভাগাভাগি করে ফেলতে পারেন।
* **Server Component থেকে নিজেরই API route কল করা।** আপনি তো সার্ভারেই আছেন। ডেটার ফাংশনটি সরাসরি ডাকুন।
* **ফাংশনের মতো দেখায় বলে Server Action-কে বিশ্বাস করা।** এগুলো আসলে সবার জন্য খোলা POST endpoint। user ও ইনপুট যাচাই করুন।
* **Hydration error।** সার্ভার `new Date().toLocaleTimeString()` render করল, ব্রাউজার করল পরের সেকেন্ডটি, আর React আপত্তি জানাল।
  এমন মান এক পাশেই render করুন।
* **`next dev` দিয়ে গতি মাপা।** development-এ পেজ চাওয়ামাত্র তৈরি হয়। মাপুন `next build` ও তারপর `next start` দিয়ে।
* **সবকিছুতে Next.js।** login-এর আড়ালে থাকা অফিসের dashboard অনেক সময় Vite দিয়েই সহজ।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন: দুটি কাগজে, একটি Playground-এ।

1. **strategy বাছুন।** (ক) privacy policy, (খ) একজন শিক্ষার্থীর নিজের ফলাফল, (গ) মিনিটে দশ হাজার দর্শকের খবরের home page,
   (ঘ) টেনে টেনে রুটিন বানানোর editor। *প্রত্যাশিত:* (ক) static, (খ) প্রতি রিকোয়েস্টে render, সাধারণত stream করে, (গ) অল্প আয়ুর
   cache, (ঘ) একটি Client Component।
2. **ফোল্ডার পড়ুন।** এই ফাইলগুলো থেকে কোন কোন URL হয়: `app/(shop)/cart/page.tsx`, `app/blog/_lib/data.ts`,
   `app/blog/[year]/[slug]/page.tsx`? *প্রত্যাশিত:* `/cart`; কোনোটিই না; `/blog/<year>/<slug>`, যেমন `/blog/2026/eid`।
3. **চাওয়ামাত্র নতুন করা।** উপরের উদাহরণে `updateTag()` ফাংশন যোগ করুন, যা `entry = null` করে, আর 30 সেকেন্ডে, অর্থাৎ 50 সেকেন্ডের
   দর্শনের আগে, সেটি কল করুন। *প্রত্যাশিত:* `50s: 1800 (waited)`, তারপর `70s: 1800 (from cache)` ও
   `75s: 1800 (from cache)`।

পেজের কোনো অংশ নিয়ে দ্বিধা হলে দুটি প্রশ্ন করুন: এটি কি সবার জন্য এক, আর এটি কত পুরোনো হলে চলে?

## ছোট অ্যাসাইনমেন্ট

`npx create-next-app@latest` দিয়ে একটি প্রজেক্ট বানিয়ে ছোট একটি স্কুলের জন্য তিনটি পেজ তৈরি করুন: home page, কোর্সের তালিকা, আর
dynamic segment সহ কোর্সের পেজ। ডেটা নিন এমন একটি ফাংশন থেকে, যেটি ইচ্ছে করে দুই সেকেন্ড দেরি করে। বর্ণনা cache করুন, আসন stream
করুন। তারপর ব্রাউজারের DevTools-এ JavaScript বন্ধ করে reload দিন: কোন লেখা এখনো আছে, আর কোন button আর কাজ করে না? `next build`-এর
আউটপুট দেখুন, সেখানে প্রতিটি route-এর পাশে তার strategy লেখা থাকে। আসন সংখ্যা আসতে দুই সেকেন্ড লাগলেও পেজটি কেন দ্রুত মনে হয়, একজন
client-কে বোঝানোর জন্য তিন বাক্যে লিখুন।

## সারসংক্ষেপ

* আসল প্রশ্ন হলো HTML কোথায় ও কখন তৈরি হয়: ব্রাউজারে, সার্ভারে, build-এর সময়, নাকি মিলিয়ে-মিশিয়ে।
* ফোল্ডারই route। `page` সেটিকে দৃশ্যমান করে, `[slug]` হলো dynamic, `layout` সবার জন্য এক কাঠামো।
* Server Component হলো default। `"use client"` শুধু ছোট interactive অংশে ব্যবহার করুন।
* যা সবার জন্য এক, তা আয়ু ও tag দিয়ে cache করুন। যা তাজা বা ব্যক্তিগত হতেই হবে, তা stream করুন।
* পুরোনো কপি দেখানো একটি ব্যবসায়িক সিদ্ধান্ত: প্রতিটি তথ্য কত পুরোনো হতে পারে, আগে একমত হয়ে নিন।
* এরপর: stack-এর বাকি অর্ধেক, শুরুতে **backend fundamentals**।
