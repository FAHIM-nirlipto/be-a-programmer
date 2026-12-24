---
title: সার্চিং ও সর্টিং অ্যালগরিদম
objectives:
  - linear search ও binary search লেখা এবং কোনটি কখন খাটে তা ব্যাখ্যা করা।
  - সাজানো লিস্টে binary search ধাপে ধাপে trace করা।
  - একটি সহজ sort (insertion sort) লেখা এবং merge sort কীভাবে কাজ করে তা বর্ণনা করা।
  - বাস্তব কোডে key ও reverse সহ পাইথনের sorted() ও list.sort() ব্যবহার করা।
quiz:
  - question: কোনো লিস্টে binary search ব্যবহারের আগে কোন শর্তটি অবশ্যই পূরণ হতে হবে?
    options: ["তাতে শুধু int থাকতে হবে", "লিস্টটি সাজানো হতে হবে", "দৈর্ঘ্য জোড় হতে হবে", "কোনো ডুপ্লিকেট থাকা চলবে না"]
    explanation: binary search একটি তুলনার ভিত্তিতে লিস্টের অর্ধেক ফেলে দেয়, যা কেবল লিস্ট সাজানো থাকলেই কাজ করে।
  - question: 1,000,000 আইটেমের সাজানো লিস্টে binary search এর সর্বোচ্চ কয়টি তুলনা লাগে?
    options: ["প্রায় 20", "প্রায় 1,000", "প্রায় 500,000", "1,000,000"]
    explanation: প্রতিটি ধাপে পরিসর অর্ধেক হয়। 2 এর ঘাত 20 দশ লক্ষের একটু বেশি, তাই প্রায় 20 ধাপ।
  - question: এটি কী প্রিন্ট করে?
    explanation: key=len দৈর্ঘ্য অনুযায়ী সাজায় - fig (3), kiwi (4), apple (5), banana (6) - বর্ণানুক্রমে নয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: list.sort() নিজের জায়গায় সাজায় এবং None ফেরত দেয়; sorted(nums) নতুন লিস্ট ফেরত দিত।
  - question: পাইথনের built-in sort কোন সর্টিং অ্যালগরিদম ব্যবহার করে, এবং তার worst case complexity কত?
    options: ["Bubble sort, O(n^2)", "Timsort, O(n log n)", "Quicksort, O(n^2)", "Binary sort, O(log n)"]
    explanation: পাইথন Timsort ব্যবহার করে (Python 3.11+ এর merge policy Powersort), যা একটি stable O(n log n) merge/insertion hybrid।
  - question: এটি কী প্রিন্ট করে?
    explanation: প্রথম mid হলো ইনডেক্স 3 (মান 7), যা খুব ছোট, তাই low হয় 4। পরের mid ইনডেক্স 5 (মান 11), দ্বিতীয় ধাপেই পাওয়া যায়।
  - question: অর্ডারের একটি লিস্ট আগে থেকে তারিখ অনুযায়ী সাজানো। আপনি sorted() দিয়ে গ্রাহকের নাম অনুযায়ী সাজালেন। এরপর একজন গ্রাহকের অর্ডারগুলো কোন ক্রমে থাকবে?
    options:
      - "এলোমেলো"
      - "তখনো তারিখের ক্রমে, কারণ পাইথনের sort stable"
      - "তারিখের উল্টো ক্রমে"
      - "টাকার পরিমাণ অনুযায়ী"
    explanation: stable sort সমান key র আইটেমগুলোর আগের আপেক্ষিক ক্রম অক্ষত রাখে, তাই প্রতিটি গ্রাহকের অর্ডার পুরোনো থেকে নতুন ক্রমেই থাকে।
exercise:
  prompt: >
    `linear_search(items, target)` সম্পূর্ণ করুন যাতে এটি target এর প্রথম উপস্থিতির ইনডেক্স ফেরত দেয়, না থাকলে -1।
    প্রোগ্রামটি প্রিন্ট করবে `2`, `-1` এবং `0`।
  hint: for i in range(len(items)) দিয়ে লুপ চালান এবং items[i] == target হওয়ামাত্র i ফেরত দিন। -1 ফেরত দিন শুধু লুপের পরে।
---

## কেন এটা গুরুত্বপূর্ণ

খোঁজা আর সাজানো - কম্পিউটার প্রায় সবকিছুর চেয়ে এই দুটি কাজ বেশি করে। contact খোঁজা, দাম দিয়ে পণ্য ফিল্টার করা, যেকোনো কিছুর
"top 10" দেখা, ডেটাবেসে একটি record পাওয়া - প্রতিবারই একটি search বা sort অ্যালগরিদম চলে। দৈনন্দিন কাজে আপনি বেশিরভাগ সময়
built-in `sorted()` কল করবেন বা ডেটাবেসকে `ORDER BY` বলবেন - কিন্তু অ্যালগরিদমগুলো *কীভাবে* কাজ করে তা জানলে বুঝবেন **কেন**
সাজানো লিস্টে দশ লক্ষের বদলে 20 ধাপে খোঁজা যায়, কেন সাজানোর খরচ করা সার্থক, আর গতি নিয়ে কীভাবে ভাবতে হয়। এগুলো টেকনিক্যাল
ইন্টারভিউয়েরও ক্লাসিক বিষয়।

## সহজ ব্যাখ্যা

**Linear search** শুরু থেকে একটি একটি করে আইটেম দেখে, target পাওয়া বা লিস্ট শেষ হওয়া পর্যন্ত। সাজানো বা এলোমেলো যেকোনো লিস্টে
কাজ করে। n আইটেমে n টি তুলনা লাগতে পারে: **O(n)**।

**Binary search** কাজ করে শুধু **সাজানো** লিস্টে। মাঝের আইটেমটি দেখুন:

* সেটিই target হলে - কাজ শেষ;
* target ছোট হলে - সেটি কেবল বাঁ অর্ধেকে থাকতে পারে, তাই ডান অর্ধেক ফেলে দিন;
* target বড় হলে - বাঁ অর্ধেক ফেলে দিন।

প্রতিটি ধাপে বাকি পরিসর অর্ধেক হয়, তাই দশ লক্ষ আইটেমে লাগে প্রায় 20 ধাপ: **O(log n)**।

**Sorting** আইটেমগুলো ক্রমানুসারে সাজায়। **bubble sort** (ভুল ক্রমের পাশাপাশি আইটেম বারবার অদলবদল) ও **insertion sort** (হাতের তাস
সাজানোর মতো প্রতিটি আইটেম নিয়ে বাঁয়ে সরিয়ে তার জায়গায় বসানো) বোঝা সহজ, কিন্তু সময় লাগে **O(n²)**। পেশাদার অ্যালগরিদম -
**merge sort** (লিস্ট দুই ভাগ করে, প্রতিটি ভাগ recursive ভাবে সাজিয়ে, দুটি সাজানো ভাগ জোড়া দেওয়া) ও পাইথনের **Timsort** - নেয়
**O(n log n)**। বাস্তব কোডে `sorted(items)` (নতুন লিস্ট ফেরত দেয়) বা `items.sort()` (নিজের জায়গায় সাজায়) ব্যবহার করুন; দুটোই
`key=` ও `reverse=True` নেয়, আর দুটোই **stable** - সমান আইটেমের আগের ক্রম অক্ষত থাকে।

## বাস্তব জীবনের উপমা

index ছাড়া একটি উপন্যাসে কোনো শব্দ খোঁজা হলো linear search: পাতার পর পাতা পড়তে থাকেন। **অভিধানে** শব্দ খোঁজা হলো binary
search: মাঝামাঝি কোথাও খোলেন, দেখেন "mango" আসে "lemon" এর পরে, আর পুরো প্রথম অর্ধেক উপেক্ষা করেন। এটি পারেন কেবল অভিধান
সাজানো বলে - তাই প্রকাশক একবার সাজানোর পরিশ্রম করেন, যাতে লক্ষ লক্ষ পাঠকের প্রতিটি খোঁজায় সময় বাঁচে।

## ছবিতে ব্যাখ্যা

10 আইটেমের সাজানো লিস্টে `target = 23` এর binary search:

```text
 index:   0   1   2   3   4   5   6   7   8   9
 value:   2   5   8  12  16  23  38  56  72  91

 step 1:  low=0                 high=9          mid=(0+9)//2=4   value 16 < 23  -> low = mid+1 = 5
          [ 2   5   8  12  16  23  38  56  72  91 ]
                              ^mid
 step 2:  low=5     high=9      mid=(5+9)//2=7   value 56 > 23  -> high = mid-1 = 6
                                [ 23  38  56  72  91 ]
                                          ^mid
 step 3:  low=5  high=6         mid=(5+6)//2=5   value 23 == 23 -> found at index 5
                                [ 23  38 ]
                                   ^mid

 3 comparisons instead of 6 with linear search. If low ever becomes greater than high, the target is not there.
```

`[5, 2, 4, 1]` এ insertion sort - বাঁ অংশটি সবসময় সাজানো থাকে:

```text
 [5 | 2 4 1]   take 2, slide left past 5      -> [2 5 | 4 1]
 [2 5 | 4 1]   take 4, slide left past 5      -> [2 4 5 | 1]
 [2 4 5 | 1]   take 1, slide past 5, 4, 2     -> [1 2 4 5]
```

## কোড উদাহরণ

```python
def binary_search(items, target):
    low, high = 0, len(items) - 1
    while low <= high:
        mid = (low + high) // 2
        if items[mid] == target:
            return mid
        elif items[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

def insertion_sort(items):
    result = list(items)                 # do not modify the caller's list
    for i in range(1, len(result)):
        current = result[i]
        j = i - 1
        while j >= 0 and result[j] > current:
            result[j + 1] = result[j]    # shift the bigger item right
            j -= 1
        result[j + 1] = current
    return result

def merge_sort(items):
    if len(items) <= 1:
        return items
    mid = len(items) // 2
    left, right = merge_sort(items[:mid]), merge_sort(items[mid:])
    merged, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i]); i += 1
        else:
            merged.append(right[j]); j += 1
    return merged + left[i:] + right[j:]

data = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
print(binary_search(data, 23), binary_search(data, 7))
print(insertion_sort([5, 2, 4, 1, 3]))
print(merge_sort([38, 27, 43, 3, 9, 82, 10]))

students = [("Rina", 88), ("Tom", 72), ("Ali", 88), ("Mei", 95)]
by_score = sorted(students, key=lambda s: s[1], reverse=True)
print(by_score)
print(sorted(students, key=lambda s: (-s[1], s[0])))
```

## ধাপে ধাপে বিশ্লেষণ

1. `binary_search` দুটি ইনডেক্স `low` ও `high` রাখে, যা লিস্টের তখনো খোঁজার যোগ্য অংশটি চিহ্নিত করে। অংশটি খালি না হওয়া পর্যন্ত
   লুপ চলে (`low <= high` - একটি আইটেম বাকি থাকলে `=` টি গুরুত্বপূর্ণ)।
2. `items[mid]` এর সাথে তুলনার পর `low` বা `high` কে `mid` **পেরিয়ে** সরায়, তাই পরিসর সবসময় ছোট হয়। বদলে `low = mid` লিখলে
   চিরকাল ঘুরতে পারে।
3. `insertion_sort` লিস্টটি কপি করে, তারপর প্রতিটি আইটেমের জন্য বড় আইটেমগুলোকে এক ঘর ডানে সরিয়ে ফাঁকা জায়গায় সেটি বসায়।
   আগে থেকে সাজানো লিস্টে ভেতরের লুপ কখনো চলে না - O(n) - তাই Timsort ছোট অংশে insertion sort ব্যবহার করে।
4. `merge_sort` recursive: দৈর্ঘ্য 0 বা 1 এর লিস্ট আগে থেকেই সাজানো (base case); নাহলে দুই অর্ধেক সাজিয়ে সামনের ছোট আইটেমটি
   বারবার নিয়ে জোড়া দেয়।
5. `sorted(..., key=lambda s: s[1], reverse=True)` tuple গুলোকে score অনুযায়ী সাজায়, সর্বোচ্চ আগে। sort stable বলে মূল লিস্টের
   মতোই Rina থাকে Ali র আগে (দুজনেরই 88)।
6. `key=lambda s: (-s[1], s[0])` score অনুযায়ী বড় থেকে ছোট, তারপর নাম অনুযায়ী ছোট থেকে বড় সাজায় - টাই ভাঙার প্রচলিত উপায়।

জাভার standard library তেও একই টুল আছে:

```java norun
int[] data = {2, 5, 8, 12, 16, 23};
int index = Arrays.binarySearch(data, 23);           // requires a sorted array
List<String> names = new ArrayList<>(List.of("Tom", "Ali", "Rina"));
Collections.sort(names);                              // stable merge sort (TimSort) for objects
names.sort(Comparator.comparing(String::length).reversed());
```

## আরেকটি উদাহরণ

সাধারণ binary search target এর *কোনো একটি* অবস্থান ফেরত দেয়। বাস্তবের প্রশ্ন প্রায়ই আলাদা: "50 গুলোর দল কোথায় **শুরু**, আর
কয়টি আছে?" লুপে ছোট একটি পরিবর্তন দুটোরই উত্তর দেয়, অনেক ডুপ্লিকেট থাকলেও।

```python
def first_at_least(items, target):
    low, high = 0, len(items)            # high is one past the end here
    while low < high:
        mid = (low + high) // 2
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid                   # mid may be the answer, keep it
    return low

def count_of(items, target):
    start = first_at_least(items, target)
    end = first_at_least(items, target + 1)
    return end - start

marks = [35, 40, 50, 50, 50, 62, 78]
print("first 50 at index:", first_at_least(marks, 50))
print("number of 50s:", count_of(marks, 50))
print("number of 55s:", count_of(marks, 55))
print("students with 60 or more:", len(marks) - first_at_least(marks, 60))
```

এখানে নতুন যা আছে:

* মিল পেলেই লুপ থামে না। এটি পরিসর ছোট করতে থাকে যতক্ষণ না `low` হয় প্রথম সেই অবস্থান যার মান target থেকে **ছোট নয়**।
* এই সংস্করণ আলাদা কিন্তু সমান বৈধ একটি রীতি ব্যবহার করে: `high = len(items)`, `while low < high` ও `high = mid`। তিনটি একসাথে
  থাকলেই এটি নিরাপদ - আগের সংস্করণের সাথে মেশাবেন না।
* গোনা মানে দুটি search: `50` এর শুরু ও `51` এর শুরু। দশ লক্ষ 50 থাকলেও লাগে O(log n)। `+ 1` এর কৌশলটি পূর্ণসংখ্যা ধরে নেয়।
* আউটপুট হলো `first 50 at index: 2`, `number of 50s: 3`, `number of 55s: 0` এবং `students with 60 or more: 2`। পাইথনের
  `bisect.bisect_left` `first_at_least` এর একই কাজ করে।

## সাধারণ ভুলগুলো

* **এলোমেলো ডেটায় binary search।** কোনো এরর ছাড়াই ভুল উত্তর দেয়। আগে সাজান, নয়তো linear search ব্যবহার করুন।
* **সীমানায় off-by-one।** `while low < high` শেষ বাকি প্রার্থীটি মিস করে; `high = len(items)` শেষের এক ঘর পরে পড়ে। একটি রীতি
  বেছে নিন (`high = len - 1`, `low <= high`) এবং তাতেই থাকুন।
* **`mid` পেরিয়ে না যাওয়া।** `low = mid` এ পরিসর ছোট হওয়া থেমে যেতে পারে - অসীম লুপ।
* **`items = items.sort()`।** `sort()` ফেরত দেয় `None`; আপনার লিস্টটি হারিয়ে গেল।
* **production কোডে নিজের sort লেখা।** built-in sort দ্রুত, stable ও পরীক্ষিত। শেখার জন্য নিজে লিখুন, তারপর `sorted()` ব্যবহার করুন।
* **লুপের ভেতরে বারবার sort করা।** একবার সাজান, তারপর অনেকবার খুঁজুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **হাতে trace করুন।** `[2, 5, 8, 12, 16, 23, 38, 56, 72, 91]` এ `72` এর binary search করে যে `mid` ইনডেক্সগুলো দেখলেন তা
   লিখুন। *প্রত্যাশিত:* `4`, `7`, `8`।
2. **দুটি key দিয়ে সাজান।** `["pear", "fig", "apple", "date"]` কে দৈর্ঘ্য অনুযায়ী, দৈর্ঘ্য সমান হলে বর্ণানুক্রমে সাজান।
   *প্রত্যাশিত:* `['fig', 'date', 'pear', 'apple']`।
3. **swap গুনুন।** `[3, 2, 1]` এ bubble sort চালিয়ে কয়টি swap হয় গুনুন। *প্রত্যাশিত:* `3`।

কোনো search অদ্ভুত আচরণ করলে আগে দৈর্ঘ্য 0, 1 ও 2 এর লিস্টে টেস্ট করুন - সীমানার বাগ সেখানেই ধরা পড়ে।

## ছোট অ্যাসাইনমেন্ট

`list(range(0, 2_000_000, 2))` দিয়ে একটি সাজানো লিস্ট বানান (বিশ লক্ষের নিচের সব জোড় সংখ্যা)। এমন একটি ফাংশন লিখুন যা
`1_999_998`, `1_000_000` এবং `7` (যা লিস্টে নেই) খুঁজতে linear search ও binary search এর কয়টি তুলনা লাগে তা গোনে, আর একটি ছোট
তুলনা টেবিল প্রিন্ট করে। তারপর bubble sort লিখে `[9, 4, 7, 1, 8]` সাজান এবং প্রতিটি বাইরের pass এর পর লিস্টটি প্রিন্ট করুন, যাতে
বড় মানগুলো "বুদবুদের মতো" শেষে ভেসে উঠতে দেখতে পান।

## সারসংক্ষেপ

* Linear search: যেকোনো লিস্ট, O(n)। Binary search: শুধু সাজানো লিস্ট, প্রতি ধাপে পরিসর অর্ধেক, O(log n)।
* সহজ sort (bubble, insertion) O(n²); merge sort ও Timsort O(n log n)।
* বাস্তব কোডে `key=` ও `reverse=True` সহ `sorted()` / `list.sort()` ব্যবহার করুন; দুটোই stable।
* সীমানা খেয়াল রাখুন: `low <= high`, `low = mid + 1`, `high = mid - 1`।
* এরপর আপনি **Big-O notation** দিয়ে অ্যালগরিদমের গতি বর্ণনা ও তুলনা করতে শিখবেন।
