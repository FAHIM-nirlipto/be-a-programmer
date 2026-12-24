---
title: "State Management: Frontend-এ ডেটা কোথায় থাকে"
objectives:
  - state-কে শ্রেণিতে ভাগ করা - local UI state, shared app state, server state এবং URL state।
  - state উপরে তোলা এবং React Context দিয়ে prop drilling এড়ানো।
  - একটি reducer লেখা - pure ফাংশন (state, action) => newState - এবং useReducer দিয়ে ব্যবহার করা।
  - কখন একটি library (Redux Toolkit, Zustand, TanStack Query) যোগ করা সার্থক তা জানা।
quiz:
  - question: দুটি পাশাপাশি (sibling) component-এর একই state দরকার। প্রথমে কী চেষ্টা করবেন?
    options:
      - "Redux ইনস্টল করা"
      - "state-টি তাদের নিকটতম সাধারণ parent-এ তোলা এবং props হিসেবে নিচে পাঠানো"
      - "একটি global ভেরিয়েবলে রাখা"
      - "দুটি component-এই কপি রাখা"
    explanation: state উপরে তোলাই সবচেয়ে সরল সমাধান। props পাঠানো কষ্টকর হলেই কেবল context বা library-র দিকে যান।
  - question: একটি reducer-এর কোন বৈশিষ্ট্য থাকতেই হবে?
    options:
      - "এটি অবশ্যই ডেটা আনবে"
      - "এটি হবে pure - input mutate না করে বা side effect না ঘটিয়ে (state, action) থেকে নতুন state ফেরত দেবে"
      - "এটি অবশ্যই async হবে"
      - "এটিকে অবশ্যই class ব্যবহার করতে হবে"
    explanation: pure হওয়ায় reducer অনুমানযোগ্য ও টেস্টযোগ্য হয়, আর React reference দেখে পরিবর্তন ধরতে পারে।
  - question: এটি কী প্রিন্ট করে?
    explanation: দুটি increment 2 ও 5 যোগ করে; অজানা action state অপরিবর্তিত ফেরত দেয়।
  - question: আপনার অ্যাপ API থেকে আনা product-এর লিস্ট চারটি ভিন্ন পেজে দেখায়। এটি কোন শ্রেণির state?
    options: ["Local UI state", "Server state (backend-এর মালিকানাধীন ডেটার একটি cache)", "URL state", "Form state"]
    explanation: server state-এর নিজস্ব বিষয় আছে - caching, refetch, বাসি হয়ে যাওয়া - যা TanStack Query-র মতো টুল ভালো সামলায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: set মান বদলে দেয়, delete parameter সরিয়ে দেয়, আর না থাকা parameter-এর জন্য get null দেয়।
  - question: একজন ব্যবহারকারী product-এর লিস্ট filter করে বন্ধুকে link পাঠান। বন্ধু যেন একই লিস্ট দেখেন, সেজন্য filter কোথায় থাকা উচিত?
    options: ["filter component-এর useState-এ", "React Context-এ", "URL-এর search parameter-এ", "একটি reducer-এ"]
    explanation: কেবল URL-ই link-এর সাথে যায় এবং refresh-এর পরও টেকে। component state, context ও reducer থাকে একটি ব্রাউজার ট্যাবের memory-তে।
exercise:
  prompt: >
    `counterReducer` সম্পূর্ণ করুন যাতে এটি "increment", "decrement" (কখনো 0-এর নিচে নয়) ও "reset" action সমর্থন করে
    এবং অজানা action-এ একই state অবজেক্ট ফেরত দেয়। প্রোগ্রামটি action-এর একটি লিস্ট পরপর চালায়।
  hint: "action.type-এর উপর switch ব্যবহার করে নতুন অবজেক্ট ফেরত দিন, যেমন { ...state, count: Math.max(0, state.count - 1) }।"
---

## কেন এটা গুরুত্বপূর্ণ

অ্যাপে কয়েকটির বেশি পর্দা হলেই কঠিন প্রশ্নটি আর "এই মানটি কীভাবে রাখব?" থাকে না, হয়ে যায় "এটি **কোথায়** থাকা
উচিত?"। state খুব নিচে রাখলে cart-এর মোট নিয়ে দুটি component একমত হয় না। সবকিছু একটি global store-এ রাখলে প্রতিটি
কী-চাপে পুরো অ্যাপ re-render হয়, আর সহজ feature-এও পাঁচটি ফাইল লাগে। ভালো state management মূলত ভালো *জায়গা বাছাই*, আর
interviewer-রা যে বিষয়গুলো দিয়ে সত্যিকার অ্যাপ বানানো junior-কে শুধু tutorial অনুসরণ করা জনের থেকে আলাদা করেন, এটি তার
একটি।

## সহজ ব্যাখ্যা

টুল বাছার আগে state-কে চার ভাগে ভাগ করুন:

| ধরন | উদাহরণ | সাধারণত কোথায় থাকে |
|---|---|---|
| Local UI state | dropdown-টি খোলা কি না, input-এর লেখা | component-এর `useState` |
| Shared app state | login করা ব্যবহারকারী, theme, cart | উপরে তোলা state, Context, বা ছোট store |
| Server state | API থেকে আসা product, student, post | fetch/cache স্তর (TanStack Query, SWR) |
| URL state | বর্তমান পেজ, search শব্দ, filter | URL (router-এর search params) |

তারপর যে সবচেয়ে সরল কৌশলটি কাজ করে তা প্রয়োগ করুন:

1. **Local রাখুন।** বেশিরভাগ state একটি component-এরই।
2. sibling-দের দরকার হলে নিকটতম সাধারণ parent-এ **state উপরে তুলুন** এবং props দিয়ে নিচে পাঠান।
3. অনেক গভীরে থাকা অনেক component-এর একই মান দরকার হলে (theme, বর্তমান ব্যবহারকারী) **Context** - যেসব স্তর মানটি ব্যবহার
   করে না তাদের ভেতর দিয়ে props পাঠাতে হয় না ("prop drilling" থেকে মুক্তি)।
4. আপডেট অনেক আর পরস্পর-সম্পর্কিত হলে **reducer**। reducer হলো একটি pure ফাংশন `(state, action) => newState`।
   component-রা কী ঘটেছে তা জানিয়ে action *dispatch* করে (`{ type: "added", item }`), আর state কীভাবে বদলাবে তা ঠিক করে
   reducer। logic থাকে এক টেস্টযোগ্য জায়গায়।
5. অ্যাপ বড় হলে **library**: Redux Toolkit (সুগঠিত, চমৎকার DevTools), Zustand (ছোট ও সরল), আর server state-এর জন্য
   TanStack Query।

```text
   component --dispatch({type:"added", item})--> reducer(state, action) --> new state
        ^                                                                       |
        +----------------------------- re-render <------------------------------+
```

## বাস্তব জীবনের উপমা

একটি পরিবারের তথ্যের কথা ভাবুন। আপনার টুথব্রাশ হলো local state - আর কারও দরকার নেই। Wi-Fi পাসওয়ার্ড হলো shared state -
ফ্রিজের গায়ে (context) লেখা, সবাই দেখতে পায়। বিদ্যুৎ বিল হলো server state - আসল সংখ্যাটি থাকে বিদ্যুৎ কোম্পানির কাছে,
আপনার টেবিলের কপিটি বাসি হতে পারে। reducer হলো পরিবারের নিয়মের খাতা: "কেউ বাজার করলে টাকাটা মাসিক budget-এর পাতায় যোগ
হবে"। সবাই জানায় *কী ঘটেছে*; *পাতাটি কীভাবে বদলাবে* তা ঠিক করে একটিই নিয়ম।

## কোড উদাহরণ

সাধারণ JavaScript-এ একটি shopping cart reducer (চালানো যায়), তারপর React-এ এটি কীভাবে যুক্ত হয়।

```javascript
const initialCart = { items: [], coupon: null };

function cartReducer(state, action) {
  switch (action.type) {
    case "added": {
      const existing = state.items.find(i => i.id === action.item.id);
      const items = existing
        ? state.items.map(i => (i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i))
        : [...state.items, { ...action.item, qty: 1 }];
      return { ...state, items };
    }
    case "removed":
      return { ...state, items: state.items.filter(i => i.id !== action.id) };
    case "couponApplied":
      return { ...state, coupon: action.code };
    default:
      return state;
  }
}

function total(state) {                       // derived value, never stored
  const sum = state.items.reduce((s, i) => s + i.price * i.qty, 0);
  return state.coupon === "SAVE10" ? Math.round(sum * 0.9) : sum;
}

let cart = initialCart;
const actions = [
  { type: "added", item: { id: "p1", name: "Notebook", price: 120 } },
  { type: "added", item: { id: "p2", name: "Pen", price: 60 } },
  { type: "added", item: { id: "p1", name: "Notebook", price: 120 } },
  { type: "couponApplied", code: "SAVE10" },
  { type: "removed", id: "p2" },
];
for (const a of actions) {
  const before = cart;
  cart = cartReducer(cart, a);
  console.log(a.type.padEnd(14), "items:", cart.items.map(i => `${i.name}x${i.qty}`).join(", "),
              "| total:", total(cart), "| new object:", before !== cart);
}
console.log("initial state untouched:", initialCart.items.length === 0);
```

```tsx norun
// In React: the same reducer, shared through context
const CartContext = createContext<{ state: Cart; dispatch: Dispatch<CartAction> } | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialCart);
  return <CartContext.Provider value={{ state, dispatch }}>{children}</CartContext.Provider>;
}

function AddToCartButton({ product }: { product: Product }) {
  const cart = useContext(CartContext)!;
  return <button onClick={() => cart.dispatch({ type: "added", item: product })}>Add</button>;
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `cartReducer` তিনটি action সামলায়। প্রতিটি শাখা spread, `map` ও `filter` দিয়ে **নতুন** state অবজেক্ট ফেরত দেয়;
   পুরোনো state-এ কখনো হাত পড়ে না।
2. আগে থেকে থাকা product যোগ করলে পরিমাণ বাড়ে; নতুন হলে `qty: 1` সহ শেষে যুক্ত হয়।
3. অজানা action একই state অবজেক্ট ফেরত দেয় - React তখন বোঝে কিছু বদলায়নি এবং re-render বাদ দিতে পারে।
4. `total` হলো state থেকে হিসাব করা derived মান, তাই item-এর সাথে এর কখনো অমিল হতে পারে না।
5. লুপটি React-এর মতো করে action-গুলো পরপর চালায়। প্রতিবার `before !== cart` `true` দেখায়, অর্থাৎ প্রতিটি আপডেট নতুন
   অবজেক্ট বানিয়েছে; শেষ লাইনটি প্রমাণ করে `initialCart` বদলায়নি।
6. React-এ `useReducer` state ধরে রাখে এবং আপনাকে `dispatch` দেয়; context সেই দুটিকে `CartProvider`-এর ভেতরের যেকোনো
   component-এর কাছে prop drilling ছাড়াই পৌঁছে দেয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণে reducer দিয়ে cart সামলানো হয়েছিল। এবার টেবিলের চতুর্থ ধরনটি: **URL state**। একটি product পেজের filter
ঠিকানা থেকে পড়া হয়, বদলানো হয় এবং আবার ঠিকানায় লেখা হয়, তাই refresh করলে বা link শেয়ার করলে একই লিস্ট দেখা যায়।

```javascript
const defaults = { q: "", category: "all", page: 1 };

function readFilters(search) {
  const params = new URLSearchParams(search);
  return {
    q: params.get("q") ?? defaults.q,
    category: params.get("category") ?? defaults.category,
    page: Math.max(1, Number(params.get("page")) || 1),
  };
}

function writeFilters(filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== defaults[key]) params.set(key, value);
  }
  const text = params.toString();
  return text ? `?${text}` : "";
}

function changeFilter(filters, key, value) {
  const resetPage = key === "page" ? {} : { page: 1 };
  return { ...filters, [key]: value, ...resetPage };
}

let filters = readFilters("?category=books&page=4");
console.log(JSON.stringify(filters));
filters = changeFilter(filters, "q", "java");
console.log(writeFilters(filters));
console.log(JSON.stringify(readFilters("?page=banana")));
console.log(writeFilters(defaults) === "");
```

এখানে নতুন যা আছে:

* সত্যের একমাত্র উৎস URL: component আরেকটি কপি না রেখে সেখান থেকেই filter পড়ে।
* URL-এর সবকিছুই লেখা (text), তাই `page`-কে সংখ্যায় রূপান্তর করে যাচাই করা হয়। প্রথম লাইনটি
  `{"q":"","category":"books","page":4}`।
* filter বদলালে পেজ আবার 1 হয়, নাহলে ব্যবহারকারী খালি ৪ নম্বর পেজে গিয়ে পড়তে পারেন। দ্বিতীয় লাইনটি
  `?q=java&category=books`।
* ভাঙা মান নিরাপদে ডিফল্টে ফিরে যায়: `{"q":"","category":"all","page":1}`।
* ডিফল্ট মানগুলো ঠিকানায় রাখা হয় না, তাই শেষ লাইনটি `true` প্রিন্ট করে। React Router-এ `useSearchParams` এই পড়া ও লেখার
  কাজটি দেয়।

## সাধারণ ভুলগুলো

* **ডিফল্ট হিসেবে global store।** input-এর লেখা আর modal-এর flag Redux-এ রাখলে আনুষ্ঠানিকতা আর re-render বাড়ে। local state
  local-ই রাখুন।
* **server ডেটা অনেকগুলো local state-এ কপি করা।** প্রতিটি কপি ভিন্নভাবে বাসি হয়। একটি cache স্তর ব্যবহার করুন।
* **reducer-এর ভেতরে mutate করা** (`state.items.push(...)`) - React re-render না-ও করতে পারে, আর time-travel debugging ভেঙে
  যায়।
* **reducer-এ side effect** (fetch, `Date.now()`, random id)। এগুলো event handler বা effect-এ করুন এবং ফলাফল action-এ দিন।
* **সবকিছুর জন্য একটি বিশাল context।** কোনো একটি মান বদলালেই সব consumer re-render হয়। বিষয় অনুযায়ী context ভাগ করুন।
* **URL-কে ভুলে যাওয়া।** state-এ রাখা filter ও পেজ নম্বর refresh করলে হারিয়ে যায় এবং link হিসেবে শেয়ার করা যায় না।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। সাধারণ JavaScript-এ লিখে `node` দিয়ে রান করুন।

1. **Todo reducer।** `added` ও `toggled` action সামলান। দুটি todo যোগ করে প্রথমটি toggle করুন।
   *প্রত্যাশিত:* `done`-এর মানগুলো `true, false`।
2. **Purity প্রমাণ করুন।** শুরুর state-কে `Object.freeze` করুন (অবজেক্ট ও তার অ্যারে দুটোই) এবং strict mode-এ আপনার `added`
   action চালান। *প্রত্যাশিত:* কোনো `TypeError` নেই; `push` ব্যবহার করলে পাবেন।
3. **State-এর শ্রেণি বলুন।** এগুলোকে চিহ্নিত করুন: পাসওয়ার্ড field-এর দেখাও/লুকাও বাটন, API থেকে আসা course-এর লিস্ট,
   refresh-এর পরও টিকে থাকতে হবে এমন নির্বাচিত tab, login করা ব্যবহারকারীর নাম। *প্রত্যাশিত:* local, server, URL, shared।

কোনো মান কার দরকার তা বলতে না পারলে local রাখুন; পরে উপরে তোলা ছোট একটি বদল।

## ছোট অ্যাসাইনমেন্ট

`cartReducer`-এ `quantityChanged` (পরিমাণ বসায়; 0 দিলে item সরে যায়) এবং `cleared` যোগ করুন। এমন পাঁচটি `console.assert`
যাচাই লিখুন যা action চালিয়ে ফলাফল *এবং* আগের state অবজেক্ট অপরিবর্তিত থাকা - দুটোই পরীক্ষা করে। তারপর comment-এ খসড়া
লিখুন, একটি e-commerce অ্যাপের state-এর কোন অংশগুলো local রাখবেন, কোনটি context-এ, কোনটিকে server state ধরবেন আর কোনটি
URL-এ রাখবেন।

## সারসংক্ষেপ

* আগে state-এর শ্রেণি ঠিক করুন: local, shared, server, নাকি URL।
* local state-কে অগ্রাধিকার দিন, দরকার হলে উপরে তুলুন, prop drilling এড়াতে context ব্যবহার করুন।
* reducer হলো pure ফাংশন, যা action থেকে নতুন state বানায় - টেস্ট করা ও বোঝা সহজ।
* derived মান জমা না রেখে হিসাব করুন; server ডেটার জন্য caching স্তর ব্যবহার করুন।
* এরপর: **responsive design** দিয়ে এই interface-গুলোকে সব screen size-এ কাজ করানো।
