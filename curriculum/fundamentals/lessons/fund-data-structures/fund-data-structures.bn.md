---
title: "ডেটা স্ট্রাকচার: স্ট্যাক, কিউ, লিংকড লিস্ট ও হ্যাশ ম্যাপ"
objectives:
  - LIFO ও FIFO ব্যাখ্যা করা এবং লিস্টকে স্ট্যাক ও collections.deque কে কিউ হিসেবে ব্যবহার করা।
  - node অবজেক্ট দিয়ে একটি singly linked list বানানো এবং তার ভেতর দিয়ে হেঁটে যাওয়া।
  - হ্যাশ ম্যাপ কীভাবে key রাখে ও খোঁজে এবং collision কী তা বর্ণনা করা।
  - কোন কোন অপারেশন লাগবে তার ভিত্তিতে সমস্যার জন্য সঠিক data structure বেছে নেওয়া।
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: স্ট্যাক হলো last in, first out। প্রথম pop c সরায়, দ্বিতীয়টি b সরিয়ে ফেরত দেয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: কিউ হলো first in, first out। popleft আগে আসা Ana কে সরায়, থাকে দুজন।
  - question: ব্রাউজারের Back বোতামের জন্য কোন structure সবচেয়ে মানানসই?
    options: ["কিউ", "স্ট্যাক", "সেট", "URL অনুযায়ী সাজানো linked list"]
    explanation: যে পেজটি সবচেয়ে সম্প্রতি দেখেছেন সেটিতেই প্রথমে ফিরে যান - last in, first out।
  - question: দশ লক্ষ আইটেমের ব্যস্ত কিউতে list.pop(0) কেন খারাপ পছন্দ?
    options:
      - "এটি এরর তোলে"
      - "এটি ভুল প্রান্ত থেকে সরায়"
      - "বাকি প্রতিটি আইটেমকে এক ঘর বাঁয়ে সরাতে হয়, তাই প্রতিটি pop এর খরচ O(n)"
      - "লিস্টে দশ লক্ষ আইটেম রাখা যায় না"
    explanation: deque.popleft() কিছু না সরিয়ে O(1) সময়ে সামনে থেকে সরায়।
  - question: singly linked list এর প্রতিটি node কী রাখে?
    options:
      - "শুধু তার মান"
      - "তার মান এবং পরের node এর একটি reference"
      - "তার ইনডেক্স নম্বর"
      - "পুরো লিস্টের একটি কপি"
    explanation: next reference ই node গুলোকে জোড়ে; শেষ node এর next হলো None।
  - question: এটি কী প্রিন্ট করে?
    explanation: স্ট্যাক আইটেমগুলো ঢোকানোর উল্টো ক্রমে ফেরত দেয়, তাই এটি দিয়ে একটি সারি উল্টানো যায়।
  - question: হ্যাশ ম্যাপের দুটি আলাদা key একই bucket এ পড়ল। কী হয়?
    options:
      - "দ্বিতীয় key প্রথমটিকে মুছে লেখে"
      - "প্রোগ্রাম এরর তোলে"
      - "দুটিই রাখা হয় এবং আলাদা করতে key তুলনা করা হয়"
      - "দ্বিতীয় key উপেক্ষা করা হয়"
    explanation: এটিই collision। ম্যাপ দুটি entry ই রাখে এবং সঠিকটি পেতে key সমতা ব্যবহার করে। অনেক collision এ খোঁজা ধীর হয়, ভুল হয় না।
exercise:
  prompt: >
    Stack ক্লাসের `push` ও `pop` মেথড দুটি সম্পূর্ণ করুন (self._items এ রাখা পাইথন লিস্টটি ব্যবহার করুন)। প্রোগ্রাম তখন
    প্রিন্ট করবে `3`, `2` এবং `True`।
  hint: স্ট্যাকের top হলো লিস্টের শেষ প্রান্ত - push করতে append, আর pop করতে list.pop()।
---

## কেন এটা গুরুত্বপূর্ণ

**data structure** হলো ডেটা সাজানোর এমন উপায় যাতে আপনার দরকারি অপারেশনগুলো দ্রুত ও সহজ হয়। আপনি এরই মধ্যে লিস্ট, ডিকশনারি ও
সেট ব্যবহার করেছেন। এগুলোর পেছনে - এবং প্রতিটি ডেটাবেস, অপারেটিং সিস্টেম ও ওয়েব ফ্রেমওয়ার্কের পেছনে - আছে কয়েকটি ক্লাসিক
structure। undo বোতাম হলো **স্ট্যাক**। প্রিন্ট কিউ, কাস্টমার সাপোর্টের টিকেট লাইন, ওয়েব সার্ভারের জমে থাকা রিকোয়েস্ট হলো
**কিউ**। "next" লিংকওয়ালা মিউজিক প্লেলিস্ট হলো **linked list**। cache, ডেটাবেস index আর পাইথনের প্রতিটি `dict` হলো **হ্যাশ
ম্যাপ**। এগুলো জানলে সবকিছু জোর করে লিস্টে না ঢুকিয়ে সঠিক টুলটি বেছে নিতে পারবেন - আর টেকনিক্যাল ইন্টারভিউতে এগুলো সবচেয়ে
প্রচলিত বিষয়গুলোর অন্যতম।

## সহজ ব্যাখ্যা

**স্ট্যাক - Last In, First Out (LIFO)।** আপনি শুধু *top* ছোঁন: `push` উপরে একটি আইটেম রাখে, `pop` উপরেরটি তুলে নেয়, `peek`
দেখে। পাইথনে লিস্ট একটি নিখুঁত স্ট্যাক: `append` ও `pop()` দুটোই শেষ প্রান্তে O(1) সময়ে কাজ করে।

**কিউ - First In, First Out (FIFO)।** আইটেম *পেছনে* যোগ হয় এবং *সামনে* থেকে বের হয়। `collections.deque` ব্যবহার করুন: পেছনে
`append`, সামনে থেকে `popleft`, দুটোই O(1)। (লিস্টের `pop(0)` কে বাকি সব আইটেম সরাতে হয়, যা O(n)।)

**Linked list।** **node** এর একটি শিকল; প্রতিটি node একটি মান ও পরের node এর reference রাখে। সামনে ঢোকানো O(1) - কিছু সরাতে
হয় না - কিন্তু 500তম আইটেমে যেতে 500টি লিংক অনুসরণ করতে হয়, O(n)। পাইথনে built-in linked list ক্লাস নেই (deque ভেতরে linked
block দিয়ে তৈরি); ছোট একটি `Node` ক্লাস দিয়ে নিজে বানাতে হয়, যা reference বোঝার চমৎকার অনুশীলন।

**হ্যাশ ম্যাপ।** key → value জোড়া রাখে। একটি *hash function* key কে একটি সংখ্যায় বদলায় যা একটি **bucket** বেছে দেয়, তাই
খোঁজা, ঢোকানো ও মোছা গড়ে O(1)। দুটি key একই bucket এ পড়লে - একে বলে **collision** - structure দুটোকেই সেখানে রাখে এবং
আলাদা করতে key তুলনা করে। পাইথনের `dict` ও জাভার `HashMap` হ্যাশ ম্যাপ।

## বাস্তব জীবনের উপমা

* **স্ট্যাক** হলো ক্যান্টিনের প্লেটের স্তূপ: ধোয়া প্লেট উপরে রাখেন, উপর থেকেই নেন। নিচের প্লেটটি সবচেয়ে বেশি অপেক্ষা করে।
* **কিউ** হলো ব্যাংকের কাউন্টারের লাইন: যিনি আগে এসেছেন তিনি আগে সেবা পান। লাইন ভাঙা মানে বাগ।
* **linked list** হলো গুপ্তধন খোঁজার খেলা: প্রতিটি সূত্র বলে পরের সূত্র কোথায়। 1 থেকে 6 নম্বর সূত্র না পেরিয়ে 7 নম্বরে লাফানো
  যায় না, কিন্তু শুরুতে নতুন সূত্র যোগ করা সহজ।
* **হ্যাশ ম্যাপ** হলো কোট রাখার কাউন্টার: কোট জমা দিয়ে 42 নম্বর টিকেট পান। ফেরত নিতে কর্মচারী সব হুক না খুঁজে সোজা 42 নম্বর
  হুকে যান।

## ছবিতে ব্যাখ্যা

```text
 STACK (LIFO)                     QUEUE (FIFO)
   push 3 ->  +---+                 back                       front
              | 3 |  <- top         append ->  [ D | C | B | A ]  -> popleft() returns A
              | 2 |
              | 1 |                 first in, first out
              +---+
   pop() returns 3

 LINKED LIST
   head
    |
    v
  +-----+------+     +-----+------+     +-----+------+
  |  7  | next-+---->| 12  | next-+---->|  5  | None |
  +-----+------+     +-----+------+     +-----+------+

  insert 3 at the front:  new Node(3) -> next = old head;  head = new node   (O(1), nothing shifts)

 HASH MAP
   key "mango" --hash--> 9124...  % 8 = bucket 4
   bucket: 0    1    2    3    4                 5   6   7
         [  ] [  ] [  ] [  ] [mango:90, kiwi:40] [ ] [ ] [ ]
                               \__ collision: both keys in bucket 4, compared one by one
```

## কোড উদাহরণ

```python
from collections import deque

# Stack: undo history
history = []
for action in ["type A", "type B", "bold"]:
    history.append(action)
print("undo:", history.pop(), "| next undo:", history[-1])

# Queue: support tickets served in arrival order
tickets = deque(["#101", "#102"])
tickets.append("#103")
while tickets:
    print("serving", tickets.popleft())

# Linked list built from nodes
class Node:
    def __init__(self, value, next_node=None):
        self.value = value
        self.next = next_node

class LinkedList:
    def __init__(self):
        self.head = None

    def push_front(self, value):
        self.head = Node(value, self.head)

    def find(self, value):
        current = self.head
        while current is not None:
            if current.value == value:
                return True
            current = current.next
        return False

    def to_list(self):
        values, current = [], self.head
        while current:
            values.append(current.value)
            current = current.next
        return values

songs = LinkedList()
for title in ["C", "B", "A"]:
    songs.push_front(title)
print(songs.to_list(), songs.find("B"), songs.find("Z"))

# Hash map: Python's dict, plus a peek at hashing
stock = {"mango": 90, "kiwi": 40}
stock["lychee"] = 120
print(stock["kiwi"], "lychee" in stock)
print(hash("kiwi") == hash("kiwi"))   # same key -> same hash -> same bucket
```

## ধাপে ধাপে বিশ্লেষণ

1. undo history হলো স্ট্যাক হিসেবে ব্যবহৃত সাধারণ লিস্ট: সর্বশেষ কাজটি শেষে থাকে, তাই `pop()` `bold` কে undo করে আর
   `history[-1]` পরে কোনটি undo হবে তা দেখে।
2. টিকেট কিউ `deque` ব্যবহার করে। deque খালি না হওয়া পর্যন্ত `while tickets:` চলে; `popleft` আসার ক্রমে সেবা দেয়: #101, #102,
   #103।
3. `Node(value, self.head)` এমন একটি node বানায় যার `next` পুরোনো head কে নির্দেশ করে, তারপর লিস্টের `head` নতুন node এ সরে
   যায়। C, তারপর B, তারপর A সামনে push করলে হয় `A -> B -> C`।
4. `find` `current = current.next` দিয়ে শিকল ধরে হাঁটে, মান পাওয়া বা `None` পর্যন্ত - O(n), মাঝখানে যাওয়ার কোনো শর্টকাট নেই।
5. ডিকশনারিতে খোঁজার সময় কিছুই হাঁটতে হয় না: key র hash সোজা তার bucket এ নিয়ে যায়। সমান key একই রানের ভেতরে সবসময় সমান
   hash দেয় (নিরাপত্তার জন্য প্রতি রানে স্ট্রিংয়ের hash বদলায়, তাই আমরা একটি hash প্রিন্ট না করে দুটি hash তুলনা করি)।

জাভায় চারটির জন্যই তৈরি ক্লাস আছে:

```java norun
Deque<String> stack = new ArrayDeque<>();   stack.push("a");   stack.pop();        // stack
Queue<String> queue = new ArrayDeque<>();   queue.offer("a");  queue.poll();       // queue
LinkedList<Integer> list = new LinkedList<>();  list.addFirst(7);                  // doubly linked list
Map<String, Integer> stock = new HashMap<>();   stock.put("kiwi", 40);  stock.get("kiwi");
```

## আরেকটি উদাহরণ

কম্পিউটার প্রতিটি প্রোগ্রামকে পালা করে অল্প সময় দিয়ে অনেক প্রোগ্রামের মধ্যে একটি processor ভাগ করে। একে বলে **round robin**
scheduling, আর কিউ স্বাভাবিকভাবেই এটি করতে পারে: সামনের কাজটি নিন, কিছুক্ষণ কাজ করুন, শেষ না হলে পেছনে রাখুন। এখানে একটি
প্রিন্টার প্রতি পালায় সর্বোচ্চ 3 পৃষ্ঠা প্রিন্ট করে।

```python
from collections import deque

PAGES_PER_TURN = 3
jobs = deque([("report", 5), ("ticket", 1), ("thesis", 8)])
turns = {}
finished = []

while jobs:
    name, pages = jobs.popleft()
    printed = min(pages, PAGES_PER_TURN)
    remaining = pages - printed
    turns[name] = turns.get(name, 0) + 1
    print(f"{name}: printed {printed}, left {remaining}")
    if remaining > 0:
        jobs.append((name, remaining))      # back of the line
    else:
        finished.append(name)

print("finished order:", finished)
print("turns:", turns)
```

এখানে নতুন যা আছে:

* একই কাজ কিউ থেকে বের হয়ে আবার যোগ দিতে পারে। কিউতে কখনো খোঁজা হয় না; আমরা শুধু দুই প্রান্ত ব্যবহার করি।
* এক পৃষ্ঠার `ticket` কে পুরো report শেষ হওয়ার অপেক্ষা করতে হয় না: প্রথম পালাতেই শেষ হয়, তাই ছোট কাজ লম্বা কাজের পেছনে
  আটকে থাকে না।
* একটি ডিকশনারি (হ্যাশ ম্যাপ) পালা গোনে - দুটি structure একসাথে কাজ করছে, প্রতিটি যে কাজে সেরা সেটিতে।
* আউটপুটে ছয়টি পালা, তারপর `finished order: ['ticket', 'report', 'thesis']` এবং
  `turns: {'report': 2, 'ticket': 1, 'thesis': 3}`।

## সাধারণ ভুলগুলো

* **কিউ হিসেবে `list.pop(0)` ব্যবহার।** কাজ করে, কিন্তু প্রতি কলে O(n); `deque.popleft()` ব্যবহার করুন।
* **খালি স্ট্যাকে pop।** `[].pop()` তোলে `IndexError: pop from empty list`। আগে `if stack:` দিয়ে দেখুন।
* **linked list এর বাকি অংশ হারানো।** ঢোকানোর সময় পুরোনো node কে নির্দেশ করা pointer সরানোর **আগে** নতুন node এর `next`
  বসান, নাহলে শিকল কেটে যায়।
* **traversal এ এগোতে ভুলে যাওয়া।** `current = current.next` ছাড়া `while current:` লুপ কখনো শেষ হয় না।
* **mutable হ্যাশ ম্যাপ key।** লিস্ট dict key হতে পারে না, কারণ বদলালে তার hash বদলে যেত। tuple ব্যবহার করুন।
* **অভ্যাসবশে বেছে নেওয়া।** কোন অপারেশন বেশি হবে তা জিজ্ঞেস করুন: key দিয়ে খোঁজা → হ্যাশ ম্যাপ; সর্বশেষটি আগে → স্ট্যাক;
  আসার ক্রম → কিউ; সামনে ঘন ঘন ঢোকানো → linked list বা deque।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **স্ট্যাক দিয়ে উল্টান।** `"stack"` এর প্রতিটি অক্ষর একটি লিস্টে push করুন, খালি না হওয়া পর্যন্ত pop করে ফলাফল জোড়া দিন।
   *প্রত্যাশিত:* `kcats`।
2. **কিউর ক্রম।** একটি `deque` এ `1, 2, 3` যোগ করুন, সামনে থেকে একটি সরান, `4` যোগ করুন, তারপর বাকিটা লিস্ট হিসেবে প্রিন্ট
   করুন। *প্রত্যাশিত:* `[2, 3, 4]`।
3. **node গুনুন।** `LinkedList` ক্লাসে শিকল ধরে হাঁটে এমন একটি `size()` মেথড যোগ করুন এবং গানের লিস্টে কল করুন।
   *প্রত্যাশিত:* `3`।

linked list এর কোড লেখার আগে কাগজে বাক্স ও তীর আঁকুন - বেশিরভাগ ভুল এতে এড়ানো যায়।

## ছোট অ্যাসাইনমেন্ট

দুটি স্ট্যাক `back` ও `forward` দিয়ে ছোট একটি "ব্রাউজার" বানান। `visit URL` (বর্তমান পেজ `back` এ push করুন, `forward` খালি
করুন), `back` ও `forward` (বর্তমান পেজ স্ট্যাক দুটির মধ্যে সরান) কমান্ডগুলো সমর্থন করুন। visit a, visit b, visit c, back, back,
forward, visit d, forward এর মতো কমান্ডের একটি লিস্ট দিন - এবং প্রতিটি ধাপের পর বর্তমান পেজ প্রিন্ট করুন। তারপর একটি
`history` কিউ (`maxlen=5` সহ `deque`) যোগ করুন যা শুধু শেষ পাঁচটি দেখা পেজ রাখে, এবং শেষে প্রিন্ট করুন।

## সারসংক্ষেপ

* **স্ট্যাক** (LIFO): লিস্টের `append` / `pop()`। undo, back বোতাম, bracket মেলানো, স্বয়ং call stack।
* **কিউ** (FIFO): `deque.append` / `popleft()`। টিকেট, task, breadth-first search।
* **Linked list**: `next` reference সহ node; সামনে ঢোকানো O(1), কোনো আইটেমে পৌঁছানো O(n)।
* **হ্যাশ ম্যাপ**: hashing key কে সোজা bucket এ পাঠায়; গড়ে O(1) খোঁজা। পাইথনের `dict`, জাভার `HashMap`।
* এরপর আপনি এই ধারণাগুলো ক্লাসিক **searching ও sorting algorithm** এ ব্যবহার করবেন।
