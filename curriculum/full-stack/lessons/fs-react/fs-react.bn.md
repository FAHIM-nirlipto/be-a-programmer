---
title: "React: Component, Props, State এবং Effect"
objectives:
  - React-এর মডেল ব্যাখ্যা করা - UI হলো state-এর একটি ফাংশন, এবং state বদলালে React আবার render করে।
  - type সহ props দিয়ে function component বানানো এবং স্থায়ী key সহ লিস্ট render করা।
  - useState দিয়ে local state সামলানো এবং অ্যারে ও অবজেক্ট immutable-ভাবে আপডেট করা।
  - loading/error state, dependency ও cleanup সহ useEffect দিয়ে ডেটা আনা।
quiz:
  - question: কী কারণে একটি React component আবার render হয়?
    options:
      - "একটি সাধারণ local ভেরিয়েবল বদলালে"
      - "নতুন মান দিয়ে state setter call করলে (অথবা parent নতুন props দিয়ে আবার render হলে)"
      - "সরাসরি DOM-এ লিখলে"
      - "CSS বদলালে"
    explanation: state বা props বদলালে React আবার render করে। local ভেরিয়েবল বা DOM সরাসরি বদলালে React-কে পাশ কাটানো হয়।
  - question: "`tasks.push(newTask); setTasks(tasks);` প্রায়ই পর্দা আপডেট করে না কেন?"
    options:
      - "React-এ push করা নিষেধ"
      - "অ্যারের reference বদলায়নি, তাই React ভাবে state একই আছে"
      - "setTasks শুধু স্ট্রিং নেয়"
      - "এটি দুবার আপডেট করে"
    explanation: "React reference দিয়ে state তুলনা করে। একটি নতুন অ্যারে বানান: setTasks([...tasks, newTask])।"
  - question: React component কেবল props-এর ফাংশন। এই সাধারণ JavaScript কী প্রিন্ট করে?
    explanation: একই props সবসময় একই আউটপুট দেয় - এই অনুমানযোগ্যতার কারণেই component টেস্ট করা সহজ।
  - question: "`useEffect(() => {...}, [studentId])`-এর dependency অ্যারে কী বোঝায়?"
    options:
      - "প্রতিটি render-এ effect চালাও"
      - "প্রথম render-এর পর, এবং studentId বদলালে আবার effect চালাও"
      - "জীবনে মাত্র একবার চালাও"
      - "কখনো চালিও না"
    explanation: "খালি অ্যারে মানে 'কেবল প্রথম render-এর পর'; অ্যারে না থাকলে 'প্রতিটি render-এর পর'।"
  - question: API থেকে আনা task-এর লিস্টের item-গুলোর জন্য সবচেয়ে ভালো `key` কোনটি?
    options: ["অ্যারের index", "Math.random()", "ডেটাবেস থেকে আসা task-এর id", "task-এর title"]
    explanation: key হতে হবে স্থায়ী ও অনন্য। item সাজানো বা মোছা হলে index ভেঙে পড়ে; random key সবকিছু নতুন করে mount করায়।
  - question: এটি একটির পর একটি React state আপডেট প্রয়োগ হওয়ার অনুকরণ। এটি কী প্রিন্ট করে?
    explanation: দুটি সরাসরি আপডেটই একই পুরোনো মান থেকে হিসাব হয়েছে, তাই শেষেরটি জেতে এবং ফল 1। functional আপডেট প্রতিটি আগের ফলাফল পায়, তাই ফল 2।
  - question: firstName ও lastName state থেকে পুরো নাম দেখাতে হবে। সবচেয়ে ভালো পদ্ধতি কোনটি?
    options:
      - "useEffect-এ আপডেট হওয়া তৃতীয় একটি state ভেরিয়েবল fullName"
      - "render করার সময় দুটি state মান থেকে হিসাব করা"
      - "document.querySelector দিয়ে DOM-এ লিখে দেওয়া"
      - "একটি global ভেরিয়েবলে রাখা"
    explanation: state থেকে যা হিসাব করা যায় তা derived ডেটা। render-এর সময় হিসাব করলে কখনো অমিল হয় না এবং বাড়তি render লাগে না।
exercise:
  prompt: >
    React-এর সোনালি নিয়ম "কখনো state mutate করবেন না"। `toggleDone(tasks, id)` সম্পূর্ণ করুন যাতে map ও spread দিয়ে
    এটি একটি নতুন অ্যারে ফেরত দেয়, যেখানে কেবল মিলে যাওয়া task-এর `done` উল্টে যায়। প্রোগ্রাম প্রমাণ করে মূলটি অক্ষত।
  hint: "return tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t));"
---

## কেন এটা গুরুত্বপূর্ণ

`document.querySelector` আর হাতে DOM আপডেট করে interface বানানো একটি-দুটি বাটনের জন্য চলে, তারপর ভেঙে পড়ে: কোথাও
একটি counter আপডেট করতে ভুলে গেলেন, কোনো লিস্টে পুরোনো item থেকে গেল, পর্দায় কী থাকা উচিত তা নিয়ে কোডের দুটি অংশ
একমত নয়। **React** এই সবকিছুর বদলে একটি ধারণা দেয় - *বর্তমান ডেটার জন্য UI কেমন হওয়া উচিত তা বর্ণনা করুন, পেজ আপডেট
করার দায়িত্ব React-কে দিন*। এটি সবচেয়ে বেশি ব্যবহৃত front-end library, আর এটি যে মডেল শেখায় (component, props, state,
effect) তা React Native, Vue ও অন্যান্য জায়গাতেও কাজে লাগে।

## সহজ ব্যাখ্যা

* **Component** হলো এমন একটি ফাংশন যা JSX ফেরত দেয় - JavaScript/TypeScript-এর ভেতরে HTML-এর মতো syntax - যা UI-এর একটি
  অংশ বর্ণনা করে। component-এর নাম বড় হাতের অক্ষরে শুরু হয়।
* **Props** হলো component-এর ইনপুট, HTML attribute-এর মতো করে পাঠানো হয়। এগুলো read-only।
* **State** হলো component-এর নিজের ডেটা, যা সে বদলাতে পারে; তৈরি হয় `useState` দিয়ে। setter call করলে একটি **re-render**
  সূচিতে যায়: React আপনার ফাংশনটি আবার call করে এবং DOM-এর কেবল বদলে যাওয়া অংশ আপডেট করে।
* **Effect** (`useEffect`) render-এর *পরে* কোড চালায়, React-এর বাইরের কিছুর সাথে তাল মেলাতে - ডেটা আনা, timer,
  subscription।

```text
   props + state  --->  Component function  --->  JSX (description)  ---> React updates the DOM
        ^                                                                         |
        +------------- setState(newValue) on click / fetch result <---------------+
```

এই মডেল ঠিক রাখার নিয়ম:

1. **কখনো state mutate করবেন না।** নতুন অ্যারে/অবজেক্ট বানান (`[...list, item]`, `{ ...obj, field: value }`), যাতে React টের
   পায়।
2. **লিস্টে স্থায়ী `key` লাগে** - সাধারণত ডেটাবেসের id।
3. **Hook call করতে হয় component-এর top level-এ**, কখনো condition বা লুপের ভেতরে নয়।
4. **Derived মান হিসাব করুন, জমা রাখবেন না।** props বা state থেকে হিসাব করা গেলে সেটি state-এ রাখবেন না।

## বাস্তব জীবনের উপমা

React component হলো রেস্তোরাঁর ছাপানো মেনুর template-এর মতো। template (component) আর আজকের ডেটা (props ও state: দাম, শেষ
হয়ে যাওয়া পদ) মিলে টেবিলের মেনুটি তৈরি হয়। কোনো পদ শেষ হলে কেউ কলম নিয়ে প্রতিটি ছাপানো মেনু কাটতে বসে না (হাতে DOM
আপডেট); আপনি ডেটা বদলে আবার ছাপান (re-render)। React হলো চালাক প্রিন্টার, যে কেবল বদলে যাওয়া লাইনগুলোই বদলায়।

## কোড উদাহরণ

TypeScript + React-এ একটি ছোট task list (একটি React প্রজেক্ট লাগে, যেমন `npm create vite@latest`, তাই এটি `norun`):

```tsx norun
import { useEffect, useState } from "react";

type Task = { id: number; title: string; done: boolean };

function TaskItem({ task, onToggle }: { task: Task; onToggle: (id: number) => void }) {
  return (
    <li>
      <label>
        <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} />
        {task.done ? <s>{task.title}</s> : task.title}
      </label>
    </li>
  );
}

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/tasks", { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: Task[]) => setTasks(data))
      .catch(err => {
        if (err.name !== "AbortError") setError(err.message);
      })
      .finally(() => setLoading(false));
    return () => controller.abort();          // cleanup: cancel if the component unmounts
  }, []);                                     // [] = run once after the first render

  function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setTasks(prev => [...prev, { id: Date.now(), title: title.trim(), done: false }]);
    setTitle("");
  }

  function toggle(id: number) {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  const doneCount = tasks.filter(t => t.done).length;   // derived, not stored

  if (loading) return <p>Loading tasks...</p>;
  if (error) return <p role="alert">Could not load tasks: {error}</p>;

  return (
    <section>
      <h2>Tasks ({doneCount}/{tasks.length} done)</h2>
      <form onSubmit={addTask}>
        <label htmlFor="title">New task</label>
        <input id="title" value={title} onChange={e => setTitle(e.target.value)} />
        <button type="submit">Add</button>
      </form>
      <ul>
        {tasks.map(task => <TaskItem key={task.id} task={task} onToggle={toggle} />)}
      </ul>
    </section>
  );
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `TaskItem` type সহ props হিসেবে `task` ও `onToggle` পায়। এটি ডেটার মালিক নয়; parent-এর দেওয়া ফাংশন call করে ক্লিকের
   খবর উপরে পাঠায়। ডেটা নিচে নামে, event উপরে ওঠে।
2. `TaskList`-এ চারটি state আছে। প্রতিটি `useState` বর্তমান মান আর একটি setter ফেরত দেয়।
3. `useEffect(..., [])` প্রথম render-এর পর একবার ডেটা আনে। এটি `res.ok` যাচাই করে, ডেটা বা error জমা রাখে, এবং সবসময়
   `loading` বন্ধ করে। ফেরত দেওয়া ফাংশনটি component আগেই সরে গেলে রিকোয়েস্ট বাতিল করে।
4. input-টি একটি **controlled component**: এর মান আসে state থেকে, আর প্রতিটি কী-চাপ state আপডেট করে।
5. `addTask` ব্রাউজারের পুরো পেজ reload হওয়া form submit আটকায়, তারপর **functional update** `setTasks(prev => ...)`
   ব্যবহার করে - নতুন state পুরোনোর উপর নির্ভর করলে এটিই সবচেয়ে নিরাপদ।
6. `toggle` `map` + spread দিয়ে একটি নতুন অবজেক্ট সহ নতুন অ্যারে বানায় - কোনো mutation নেই।
7. `doneCount` render-এর সময় হিসাব হয়; state-এ রাখলে অমিল হওয়ার ঝুঁকি থাকত।
8. early return দিয়ে loading ও error অবস্থা দেখানো হয়; `key={task.id}` re-render-এর পরও React-কে item চিনতে দেয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে ছিল effect আর form। এবার দেখা যাক সেই চমকটি, যা প্রায় প্রতিটি React শিক্ষার্থী পান: "setter তিনবার call
করলাম, সংখ্যা মাত্র একবার বাড়ল কেন?" নিচের ছোট সাধারণ JavaScript প্রোগ্রামটি দুই render-এর মাঝে React কীভাবে state
আপডেট সারিতে রাখে তার অনুকরণ করে।

```javascript
function createState(initial) {
  let value = initial;
  let queue = [];
  return {
    read: () => value,                       // what this render can see
    set: update => queue.push(update),       // only queued, nothing changes yet
    render() {
      for (const u of queue) value = typeof u === "function" ? u(value) : u;
      queue = [];
      return value;
    },
  };
}

const likes = createState(0);

function handleClickDirect() {
  const current = likes.read();
  likes.set(current + 1);
  likes.set(current + 1);
  likes.set(current + 1);
  console.log("inside the handler:", likes.read());
}

function handleClickFunctional() {
  likes.set(c => c + 1);
  likes.set(c => c + 1);
  likes.set(c => c + 1);
}

handleClickDirect();
console.log("after first render:", likes.render());
handleClickFunctional();
console.log("after second render:", likes.render());
```

এখানে নতুন যা আছে:

* একটি render state-এর একটি স্থির **snapshot** দেখে। setter call করলে আপনার হাতে থাকা ভেরিয়েবল বদলায় না, তাই handler
  প্রিন্ট করে `inside the handler: 0`।
* `current + 1` দিয়ে তিনটি call-এর মানে একটাই - "মান 1 করো": `after first render: 1`।
* ফাংশন আপডেট সারিতে থাকা সর্বশেষ মানটি পায়, তাই তিনটি যোগ একটির উপর আরেকটি জমে:
  `after second render: 4`।
* React এই call-গুলো **batch**-ও করে এবং তিনবারের বদলে একবারই render করে।

## সাধারণ ভুলগুলো

* **State mutate করা** (`tasks.push`, `task.done = true`) - পর্দা আপডেট হয় না, অথবা অনিশ্চিতভাবে হয়।
* **Effect-এর dependency বাদ পড়া বা ভুল হওয়া।** effect-এর ভেতরে `studentId` পড়লেন অথচ অ্যারেতে রাখলেন না - পুরোনো ডেটা
  দেখাবে। lint rule (`react-hooks/exhaustive-deps`) এটি ধরে।
* **loading ও error না সামলে ডেটা আনা।** প্রথম ধীর network-এই ব্যবহারকারী সাদা পেজ বা crash দেখেন।
* যে লিস্ট সাজানো বা filter করা যায় তাতে **অ্যারের index-কে key** বানানো - input-এ ভুল মান দেখায়।
* **derived ডেটা state-এ রাখা** - মোট, filter করা লিস্ট ও গণনা হিসাব করে বের করা উচিত।
* **অসীম লুপ**: dependency অ্যারে ছাড়া যে effect প্রতি render-এ state বসায়, সে চিরকাল চলতে থাকে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। ছোট অ্যাসাইনমেন্টের Vite প্রজেক্ট অথবা অনলাইন React sandbox ব্যবহার করুন।

1. **সীমাওয়ালা counter।** একটি বাটন 1 করে বাড়ায়, কিন্তু কখনো 5-এর বেশি হয় না। *প্রত্যাশিত:* দশবার ক্লিকের পর পর্দায়
   `5` দেখায়।
2. **Derived filter।** state-এ নামের একটি লিস্ট ও একটি search লেখা রাখুন, আর render-এর সময় দৃশ্যমান নামগুলো হিসাব করুন।
   *প্রত্যাশিত:* `Rina, Karim, Mitu`-তে `ri` লিখলে `Rina` ও `Karim` দেখায় (বড়-ছোট হাতের পার্থক্য উপেক্ষা করুন)।
3. **Cleanup সহ effect।** `useEffect`-এ এমন একটি `setInterval` শুরু করুন যা সেকেন্ড গোনে, আর cleanup-এ সেটি clear করুন।
   *প্রত্যাশিত:* development-এর Strict Mode-এও সংখ্যাটি প্রতি সেকেন্ডে 1 করে বাড়ে, 2 করে নয়।

পর্দা না বদলালে প্রথমে নিজেকে জিজ্ঞেস করুন: "আমি কি React-কে নতুন মান দিয়েছি, নাকি পুরোনোটাকেই বদলেছি?"

## ছোট অ্যাসাইনমেন্ট

একটি Vite React + TypeScript প্রজেক্ট বানিয়ে task list-টি আবার তৈরি করুন। তিনটি বাটনের (All, Active, Done) একটি filter যোগ
করুন, যার নির্বাচনটি state, আর filter করা লিস্টটি *derived*। একটি "Clear done" বাটন যোগ করুন। fetch-কে `public/tasks.json`
নামের ছোট একটি JSON ফাইলের দিকে দিন। তারপর React DevTools খুলে একটি task toggle করুন এবং দেখুন কোন কোন component আবার
render হয়।

## সারসংক্ষেপ

* React component হলো props ও state থেকে UI বানানোর ফাংশন; state বদলালে React আবার render করে।
* props নিচে নামে, callback prop দিয়ে event উপরে ওঠে।
* spread, `map` ও `filter` দিয়ে state immutable-ভাবে আপডেট করুন; পুরোনো state-এর উপর নির্ভর করলে functional update নিন।
* `useEffect` বাইরের জগতের সাথে তাল মেলায় - loading, error, dependency ও cleanup সামলান।
* এরপর: অনেক component-এর দরকার হলে state কোথায় থাকবে - **state management**।
