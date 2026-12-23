---
title: "Big-O চিট শিট"
summary: "complexity class, পাইথন ও জাভার প্রচলিত collection অপারেশনের খরচ, sorting ও searching-এর খরচ, এবং যেকোনো snippet হিসাব করার একটি দ্রুত পদ্ধতি।"
---
# Big-O চিট শিট

ইনপুটের আকার `n` বাড়ার সাথে সাথে একটি algorithm-এর কাজ (সময়) বা মেমোরি (জায়গা) কীভাবে **বাড়ে**, Big-O সেটিই বর্ণনা করে -
worst case ধরে, ধ্রুবক গুণক উপেক্ষা করে। বিভিন্ন পদ্ধতি তুলনা করতে এটি ব্যবহার করুন - ঠিক কত মিলিসেকেন্ড লাগবে তা অনুমান
করতে নয়।

## এক নজরে complexity class

| Big-O | নাম | n = 10 | n = 1,000 | n = 1,000,000 | প্রচলিত উদাহরণ |
|---|---|---|---|---|---|
| O(1) | constant | 1 | 1 | 1 | dict lookup, list index, stack-এ push/pop |
| O(log n) | logarithmic | 3 | 10 | 20 | binary search, balanced tree lookup |
| O(n) | linear | 10 | 1,000 | 1,000,000 | list-এর উপর একবার ঘোরা, `x in list` |
| O(n log n) | linearithmic | 33 | 10,000 | 20,000,000 | ভালো sorting (Timsort, merge sort) |
| O(n²) | quadratic | 100 | 1,000,000 | 10¹² | একই ডেটার উপর nested loop, bubble sort |
| O(2ⁿ) | exponential | 1,024 | 10³⁰¹ | - | সরল recursive Fibonacci, সব subset |
| O(n!) | factorial | 3,628,800 | - | - | সব রকম ক্রম (brute-force travelling salesman) |

```text
 দ্রুত  O(1) < O(log n) < O(n) < O(n log n) < O(n^2) < O(2^n) < O(n!)  ধীর

 শুধু পাইথনে মোটামুটি কী সম্ভব (সেকেন্ডে প্রায় 10 million সরল ধাপ):
   n <= 10..20         যেকোনো কিছু, এমনকি O(2^n)
   n <= 3,000          O(n^2) চলবে
   n <= 1,000,000      O(n) বা O(n log n) লাগবে
   n >  100,000,000    প্রতি কুয়েরিতে O(log n) / O(1), অথবা streaming লাগবে
```

## একটি snippet কীভাবে হিসাব করবেন

| প্যাটার্ন | খরচ |
|---|---|
| পরপর কয়েকটি statement | খরচগুলো **যোগ** করুন, সবচেয়ে বড় পদটি রাখুন |
| n আইটেমের উপর লুপ, বডি O(1) | O(n) |
| লুপের ভেতরে লুপ (দুটোই n-এর উপর) | O(n²) - **গুণ** করুন |
| n-এর উপর লুপ, ভেতরের লুপ m-এর উপর | O(n·m) |
| প্রতি ধাপে ভেরিয়েবল অর্ধেক (বা দ্বিগুণ) হয় | O(log n) |
| n-এর উপর লুপ, ভেতরে অর্ধেক করার লুপ | O(n log n) |
| n-1-এর উপর প্রতি স্তরে 2টি call-এর recursion | O(2ⁿ) |
| একটি call-এ n অর্ধেক করা recursion | O(log n); দুটি call + O(n) merge-এর কাজ হলে: O(n log n) |

নিয়ম: ধ্রুবক বাদ দিন (O(3n) → O(n)), ছোট পদ বাদ দিন (O(n² + n) → O(n²)), স্বাধীন ইনপুটগুলো আলাদা রাখুন
(O(n + m), O(n·m)), এবং built-in call-এর ভেতরের **লুকানো লুপগুলো গুনুন**।

## পাইথন collection-এর খরচ (average case)

| অপারেশন | `list` | `dict` | `set` | `collections.deque` |
|---|---|---|---|---|
| Index `x[i]` | O(1) | - | - | O(n) (দুই প্রান্তে O(1)) |
| key দিয়ে lookup `d[k]` | - | O(1) | - | - |
| Membership `x in c` | **O(n)** | O(1) | O(1) | O(n) |
| শেষে append | O(1)* | O(1) insert | O(1) add | O(1) |
| শেষ থেকে pop | O(1) | - | - | O(1) |
| সামনে insert / pop | **O(n)** | - | - | O(1) `appendleft` / `popleft` |
| মাঝখানে insert / delete | O(n) | key দিয়ে O(1) delete | O(1) remove | O(n) |
| `len(c)` | O(1) | O(1) | O(1) | O(1) |
| সবগুলোর উপর ঘোরা | O(n) | O(n) | O(n) | O(n) |
| Copy / k আইটেমের slice | O(n) / O(k) | O(n) | O(n) | O(n) |
| `min` / `max` / `sum` | O(n) | O(n) | O(n) | O(n) |
| Sort | O(n log n) | - | - | - |

\* amortised: মাঝেমধ্যে list তার স্টোরেজ বড় করে (O(n)), তবে অনেকগুলো append-এর গড় করলে প্রতিটি O(1)।

স্ট্রিং: `s + t` একটি নতুন স্ট্রিং তৈরি করে, O(len(s) + len(t)); লুপের ভেতরে `+=` দিয়ে টেক্সট বানানো O(n²) হতে পারে -
টুকরোগুলো একটি list-এ জমিয়ে `"".join(parts)` ব্যবহার করুন, যা O(n)। সাধারণ ক্ষেত্রে `sub in s` হলো O(len(s))।

কাজের আরও কয়েকটি: `heapq.heappush` / `heappop` O(log n); সাজানো list-এ `bisect.bisect_left` O(log n) (তবে insert-এর
কারণে `bisect.insort` O(n)); `collections.Counter(items)` O(n)।

## জাভার সমতুল্য

| পাইথন | জাভা | নোট |
|---|---|---|
| `list` | `ArrayList` | `get(i)` O(1), `add` amortised O(1), `add(0, x)` / `remove(0)` O(n), `contains` O(n) |
| `deque` | `ArrayDeque` | দুই প্রান্তে O(1); stack ও queue-এর জন্য এটিই ব্যবহার করুন |
| - | `LinkedList` | প্রান্তে O(1), `get(i)` O(n); বাস্তবে `ArrayList`-এর চেয়ে দ্রুত হয় খুব কমই |
| `dict` | `HashMap` | `get` / `put` / `containsKey` গড়ে O(1) |
| `set` | `HashSet` | `add` / `contains` / `remove` গড়ে O(1) |
| sorted dict | `TreeMap` / `TreeSet` | প্রতি অপারেশনে O(log n), key ক্রমানুসারে থাকে |
| `heapq` | `PriorityQueue` | `offer` / `poll` O(log n), `peek` O(1) |
| `sorted(x)` | `Collections.sort` / `Arrays.sort` | O(n log n); অবজেক্টে stable TimSort, primitive-এ dual-pivot quicksort |

## Searching ও sorting

| Algorithm | Best | Average | Worst | বাড়তি জায়গা | Stable | নোট |
|---|---|---|---|---|---|---|
| Linear search | O(1) | O(n) | O(n) | O(1) | - | যেকোনো list |
| Binary search | O(1) | O(log n) | O(log n) | O(1) | - | শুধু সাজানো ডেটায় |
| Bubble sort | O(n) | O(n²) | O(n²) | O(1) | হ্যাঁ | শুধু শেখানোর জন্য |
| Selection sort | O(n²) | O(n²) | O(n²) | O(1) | না | swap কম |
| Insertion sort | O(n) | O(n²) | O(n²) | O(1) | হ্যাঁ | ছোট বা প্রায়-সাজানো ডেটায় দারুণ |
| Merge sort | O(n log n) | O(n log n) | O(n log n) | O(n) | হ্যাঁ | আচরণ অনুমানযোগ্য |
| Quicksort | O(n log n) | O(n log n) | O(n²) | O(log n) | না | বাস্তবে দ্রুত; খারাপ pivot ক্ষতি করে |
| Heap sort | O(n log n) | O(n log n) | O(n log n) | O(1) | না | in place |
| Timsort (পাইথন, জাভা অবজেক্ট) | O(n) | O(n log n) | O(n log n) | O(n) | হ্যাঁ | `sorted()` এটিই ব্যবহার করে |

comparison-ভিত্তিক কোনো sort worst case-এ O(n log n)-এর চেয়ে ভালো করতে পারে না। ছোট পূর্ণসংখ্যার key হলে counting sort /
radix sort O(n + k) হতে পারে।

## Space complexity মনে রাখুন

* বাড়তি ভেরিয়েবল ও counter: O(1)।
* ইনপুটের একটি নতুন list, set বা dict বানানো: O(n)।
* recursion প্রতিটি চলমান call-এর জন্য একটি stack frame ব্যবহার করে: গভীরতা d মানে O(d) মেমোরি - recursive binary search
  O(log n), list-এর সরল recursive যোগফল O(n) (আর পাইথন প্রায় 1000 frame-এ থেমে যায়)।
* n × n আকারের একটি 2-D টেবিল: O(n²) - পাইথন int-এর 10,000 × 10,000 টেবিল কয়েক গিগাবাইট।

## চিরচেনা গতি বাড়ানোর উপায়

| ধীর প্যাটার্ন | দ্রুত প্যাটার্ন | কী থেকে → কী |
|---|---|---|
| লুপের ভেতরে `if x in big_list` | একবার `big_set = set(big_list)` বানান | O(n·m) → O(n + m) |
| duplicate খুঁজতে প্রতিটি জোড়া তুলনা | `seen` set দিয়ে একবার ঘোরা | O(n²) → O(n) |
| লুপের ভেতরে sort | লুপের আগে একবার sort | O(k · n log n) → O(n log n + k) |
| queue হিসেবে `list.pop(0)` | `deque.popleft()` | প্রতি pop-এ O(n) → O(1) |
| সাজানো ডেটায় বারবার linear search | `bisect` / binary search | প্রতি কুয়েরিতে O(n) → O(log n) |
| overlapping call-সহ সরল recursion | `functools.cache` (memoisation) বা একটি লুপ | O(2ⁿ) → O(n) |
| লুপে `s += piece` | `"".join(pieces)` | O(n²) → O(n) |
