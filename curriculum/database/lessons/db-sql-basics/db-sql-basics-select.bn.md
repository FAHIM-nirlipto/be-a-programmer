---
title: "ডেটা পড়া: SELECT, WHERE এবং ORDER BY"
objectives:
  - SELECT দিয়ে কলাম বাছাই করা, AS দিয়ে সেগুলোর নতুন নাম দেওয়া এবং হিসাব করে নতুন কলাম তৈরি করা।
  - তুলনা, AND/OR, IN, BETWEEN ও LIKE ব্যবহার করে WHERE দিয়ে রো ফিল্টার করা।
  - IS NULL ও IS NOT NULL দিয়ে অনুপস্থিত মান সঠিকভাবে সামলানো।
  - ORDER BY দিয়ে সাজানো, DISTINCT দিয়ে ডুপ্লিকেট বাদ দেওয়া এবং LIMIT/OFFSET দিয়ে পেজ ভাগ করা।
quiz:
  - question: school ডেটাসেটে এই কুয়েরি কোন সংখ্যাটি রিটার্ন করে?
    explanation: 1, 3, 7, 8, 12, 15 ও 19 নম্বর শিক্ষার্থী Dhaka-তে থাকে।
  - question: কোন WHERE clause দিয়ে সেই শিক্ষার্থীদের পাওয়া যায় যাদের কোনো email রেকর্ডে নেই?
    options: ["WHERE email = NULL", "WHERE email = ''", "WHERE email IS NULL", "WHERE NOT email"]
    explanation: NULL মানে অজানা, আর = NULL দিয়ে যেকোনো তুলনার ফলও অজানা, তাই এটি কখনো মেলে না। IS NULL ব্যবহার করুন।
  - question: shop ডেটাসেটে এই কুয়েরি কী রিটার্ন করে?
    explanation: 1000-2000 দামের প্রোডাক্ট হলো mouse (1200), hoodie (1500) ও desk lamp (1900)। বড় থেকে ছোট সাজালে প্রথমে আসে Desk Lamp।
  - question: "WHERE status = 'PAID' OR status = 'SHIPPED' AND customer_id = 1 এর আসল অর্থ কী?"
    options:
      - "(PAID অথবা SHIPPED) এবং customer 1"
      - "PAID (যেকোনো customer) অথবা (SHIPPED এবং customer 1)"
      - "এটি একটি syntax error"
      - "শুধু সেই অর্ডারগুলো যেগুলো একই সাথে PAID এবং SHIPPED"
    explanation: "AND, OR এর চেয়ে আগে কাজ করে। দুটো একসাথে ব্যবহার করলেই parentheses দিন - WHERE (status = 'PAID' OR status = 'SHIPPED') AND customer_id = 1।"
  - question: school ডেটাসেটে এই কুয়েরি কয়টি রো রিটার্ন করে?
    explanation: "শহরগুলো হলো Dhaka, Chattogram, Sylhet, Khulna, Rajshahi, Barishal ও Rangpur - সাতটি আলাদা মান।"
  - question: shop ডেটাসেটে এই কুয়েরি কী রিটার্ন করে?
    explanation: ছয়জন customer Dhaka-র বাইরে থাকেন। joined_on অনুযায়ী বড় থেকে ছোট সাজালে সবচেয়ে নতুনজন প্রথমে আসেন - Barishal-এর Jamil Ahmed, যিনি 2025-01-03 তারিখে যোগ দিয়েছেন।
  - question: একটি প্রোডাক্ট লিস্টে প্রতি পেজে 10টি প্রোডাক্ট দেখানো হয়, নাম অনুযায়ী সাজানো। কোন clause দিয়ে পেজ 3 পাওয়া যায়?
    options:
      - "ORDER BY name LIMIT 3 OFFSET 10"
      - "ORDER BY name LIMIT 10 OFFSET 30"
      - "ORDER BY name LIMIT 10 OFFSET 20"
      - "LIMIT 10 OFFSET 20 (পেজিংয়ের জন্য ORDER BY লাগে না)"
    explanation: পেজ 3 শুরু হয় পেজ 1 ও 2 এর 20টি রো-র পরে, তাই 20টি বাদ দিয়ে 10টি নিতে হবে। offset হলো (page - 1) * page size। ORDER BY না থাকলে পেজগুলো স্থির থাকে না - একই প্রোডাক্ট দুই পেজে চলে আসতে পারে।
---

## কেন এটা গুরুত্বপূর্ণ

ক্যারিয়ারজুড়ে আপনি যত SQL লিখবেন তার বেশিরভাগই `SELECT`। প্রতিটি প্রোডাক্ট লিস্ট, ড্যাশবোর্ডের প্রতিটি টাইল, প্রতিটি
"অর্ডার খুঁজুন" স্ক্রিন এবং প্রতিটি রিপোর্ট আসলে একটি কুয়েরি, যা সঠিক রো ও কলাম বেছে নিয়ে সেগুলোকে সঠিক ক্রমে সাজায়।
এই কাজটা ডেটাবেসের ভেতরেই ভালোভাবে করা - সব রো জাভা বা পাইথনে তুলে এনে সেখানে ফিল্টার করার বদলে - এটাই পার্থক্য গড়ে
দেয় এমন একটি API-র মধ্যে যা 5 ms-এ উত্তর দেয়, আর এমন একটির মধ্যে যা দশ লাখ রো পেলেই মুখ থুবড়ে পড়ে।

## সহজ ব্যাখ্যা

একটি `SELECT` স্টেটমেন্ট হলো নির্দিষ্ট অংশ দিয়ে গড়া একটি বাক্য। শুধু `SELECT` বাধ্যতামূলক; বাকিগুলো ঐচ্ছিক, তবে
লিখলে এই ক্রমেই লিখতে হবে:

```sql norun
SELECT   columns or expressions      -- what to show
FROM     table                       -- where to look
WHERE    condition                   -- which rows to keep
ORDER BY column [ASC|DESC]           -- how to sort
LIMIT    n OFFSET m;                 -- how many to return
```

মূল উপাদানগুলো:

* `SELECT *` সব কলাম রিটার্ন করে - ঘেঁটে দেখার জন্য ঠিক আছে, কিন্তু অ্যাপ্লিকেশনের কোডে খারাপ (কলাম বদলালেই কোড ভেঙে
  যায়)।
* `SELECT price * 1.15 AS price_with_vat` হিসাব করে একটি নতুন কলাম বানায়; `AS` সেটির একটি নাম দেয় (alias)।
* `WHERE` সেই রোগুলো রাখে যেগুলোর ক্ষেত্রে শর্তটি সত্য: `=`, `<>` (বা `!=`), `<`, `<=`, `>`, `>=`।
* `AND`, `OR`, `NOT` দিয়ে শর্ত জোড়া লাগান। একসাথে মেশালে parentheses ব্যবহার করুন।
* `IN ('Dhaka', 'Sylhet')` হলো কয়েকটি `OR` লেখার সংক্ষিপ্ত উপায়।
* `BETWEEN 10 AND 20` দুই প্রান্তকেই অন্তর্ভুক্ত করে।
* `LIKE 'S%'` টেক্সটের প্যাটার্ন মেলায়: `%` = যেকোনো সংখ্যক অক্ষর, `_` = ঠিক একটি অক্ষর। SQLite-এ `LIKE` ASCII
  অক্ষরের ক্ষেত্রে বড়-ছোট হাতের পার্থক্য ধরে না; PostgreSQL ও Oracle-এ ধরে।
* `IS NULL` / `IS NOT NULL` অনুপস্থিত মান পরীক্ষা করে।
* `DISTINCT` ফলাফলের ডুপ্লিকেট রো বাদ দেয়।
* `ORDER BY a DESC, b` প্রথমে `a` অনুযায়ী বড় থেকে ছোট সাজায়, তারপর সমান হলে `b` অনুযায়ী।
* `LIMIT 5 OFFSET 10` প্রথম 10টি রো বাদ দিয়ে পরের 5টি রিটার্ন করে (Oracle ও SQL standard-এ লেখা হয়
  `OFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY`)।

## বাস্তব জীবনের উপমা

ধরুন আপনি একজন লাইব্রেরিয়ানের সাহায্য চাইছেন। "আমাকে **লাইব্রেরিতে থাকা** (FROM) সেই বইগুলোর **নাম ও লেখক**
(SELECT) দেখান যেগুলো **2015 সালের পরে প্রকাশিত এবং ডেটাবেস বিষয়ক** (WHERE), **সবচেয়ে নতুনটি আগে** (ORDER BY),
**শুধু প্রথম দশটি** (LIMIT)।" লাইব্রেরিয়ানকে আপনি কখনো বলে দেন না আগে কোন তাকের দিকে হাঁটতে হবে - আপনি শুধু ফলাফলটা
বর্ণনা করেন। SQL-ও ঠিক সেভাবে কাজ করে, আর ডেটাবেসের *query optimizer* হলো সেই লাইব্রেরিয়ান, যিনি পথটা ঠিক করেন।

## ছবিতে ব্যাখ্যা

আপনি যে ক্রমে কুয়েরি **লেখেন**, ডেটাবেস সেই ক্রমে সেটি **মূল্যায়ন করে না**:

```text
 written:    SELECT -> FROM -> WHERE -> ORDER BY -> LIMIT
 evaluated:  FROM -> WHERE -> SELECT -> DISTINCT -> ORDER BY -> LIMIT

 FROM students            20 rows
   WHERE grade >= 11       8 rows survive
     SELECT name, grade    keep 2 columns
       ORDER BY grade DESC sort them
         LIMIT 3           3 rows returned
```

এ কারণেই `SELECT`-এ বানানো কলাম alias `WHERE`-এ ব্যবহার করা যায় না (তখনও সেটির অস্তিত্বই নেই), কিন্তু `ORDER BY`-তে
ব্যবহার করা যায়।

## কোড উদাহরণ

```sql dataset=school
-- Senior students (grade 11 or 12) outside Dhaka, oldest first
SELECT first_name || ' ' || last_name AS student,
       city,
       grade,
       birth_date
FROM students
WHERE grade IN (11, 12)
  AND city <> 'Dhaka'
ORDER BY birth_date;
```

```sql dataset=shop
-- Active products under 1000 taka whose name contains "Note", plus a price with 15% VAT
SELECT sku, name, price, ROUND(price * 1.15, 2) AS price_with_vat
FROM products
WHERE active = 1
  AND price < 1000
  AND name LIKE '%note%'
ORDER BY price DESC;
```

```sql dataset=school
-- Who has no email on file? And which cities do our students come from?
SELECT first_name, last_name FROM students WHERE email IS NULL ORDER BY last_name;
SELECT DISTINCT city FROM students ORDER BY city;
```

## ধাপে ধাপে বিশ্লেষণ

1. `first_name || ' ' || last_name` টেক্সট জোড়া লাগায় `||` অপারেটর দিয়ে (standard SQL; Oracle ও PostgreSQL-এও তাই।
   SQL Server ব্যবহার করে `+`, MySQL ব্যবহার করে `CONCAT`)। `student` alias-টি নতুন কলামটির নাম দেয়।
2. `WHERE grade IN (11, 12) AND city <> 'Dhaka'` সেই রোগুলো রাখে যেখানে *দুটো* শর্তই সত্য।
3. `ORDER BY birth_date` কাজ করে কারণ তারিখগুলো ISO টেক্সট (`2007-03-22`), যা আসল তারিখের মতো একই ক্রমে সাজে।
4. shop কুয়েরিতে টিকে যাওয়া প্রতিটি রো-র জন্য `ROUND(price * 1.15, 2)` হিসাব করা হয়।
5. `name LIKE '%note%'` খুঁজে পায় "Python Notebook Guide" ও "Dotted Notebook A5" - SQLite-এর `LIKE` ASCII-র
   ক্ষেত্রে case-insensitive, তাই `note` মিলে যায় `Note` এর সাথে।
6. তৃতীয় উদাহরণে দুটি স্টেটমেন্ট আছে। Playground প্রতিটির জন্য আলাদা একটি টেবিল দেখায়।
7. `DISTINCT` পুরো ফলাফল-রো-র উপর কাজ করে; `SELECT DISTINCT city, grade` প্রতিটি *জোড়া* একবার করে রিটার্ন করত।

## আরেকটি উদাহরণ

প্রথম উদাহরণগুলোতে আমরা সরল `AND` শর্ত দিয়ে ফিল্টার করেছি। বাস্তবের একটি shop স্ক্রিনে আরও তিনটি জিনিস লাগে:
**পেজে** ভাগ করা প্রোডাক্ট লিস্ট, এমন ফিল্টার যেখানে `OR` আর `AND` একসাথে আছে, এবং এমন একটি মান অনুযায়ী সাজানো
"সেরা 3" যা কোনো কলামে সংরক্ষিতই নেই। তিনটিতেই শুধু সেই clause-গুলো লাগে যা আপনি ইতিমধ্যে জানেন।

```sql dataset=shop
-- 1) Page 2 of the catalogue: 5 products per page, cheapest first
SELECT name, price
FROM products
WHERE active = 1
ORDER BY price, name
LIMIT 5 OFFSET 5;

-- 2) Orders that are PAID or SHIPPED and were placed from April 2025 on
SELECT id, customer_id, status, ordered_at
FROM orders
WHERE (status = 'PAID' OR status = 'SHIPPED')
  AND ordered_at >= '2025-04-01'
ORDER BY ordered_at;

-- 3) Where is the most money tied up in stock (outside Books and Stationery)?
SELECT name, stock, price * stock AS stock_value
FROM products
WHERE category_id NOT IN (1, 3)
  AND stock > 0
ORDER BY stock_value DESC, name
LIMIT 3;
```

এখানে নতুন যা আছে:

* **পেজিং।** `LIMIT 5 OFFSET 5` সবচেয়ে সস্তা পাঁচটি প্রোডাক্ট বাদ দিয়ে পরের পাঁচটি রিটার্ন করে: Developer T-Shirt
  (550), Python Notebook Guide (720), Learn Java in Steps (850), Wireless Mouse (1200) ও Hoodie (1500)। সাজানোর
  দ্বিতীয় কলাম `name` হলো *tie-breaker*: দুটি প্রোডাক্টের দাম সমান হলেও তাদের ক্রম নির্দিষ্ট থাকে, ফলে একই প্রোডাক্ট
  কখনো দুই পেজে দেখা দিতে পারে না।
* **Parentheses উত্তর বদলে দেয়।** ব্র্যাকেট থাকলে কুয়েরি 2 দুটি অর্ডার রিটার্ন করে: 11 (SHIPPED) ও 13 (PAID)।
  ব্র্যাকেট সরিয়ে দিলে `AND` আগে প্রয়োগ হয়, তখন তারিখের ফিল্টার শুধু SHIPPED অর্ডারগুলোকে সীমিত করে - মার্চ মাসে PAID
  হওয়া অর্ডার 7 ফলাফলে ঢুকে পড়ে এবং আপনি তিনটি রো পান।
* **ISO টেক্সট তারিখের মতোই তুলনা হয়।** `ordered_at >= '2025-04-01'` শর্তটি `2025-05-18 10:50:00` টেক্সটের উপর
  কাজ করে, কারণ বছর, মাস ও দিন বড় একক থেকে ছোট এককের ক্রমে লেখা।
* **`NOT IN` এবং alias দিয়ে সাজানো।** `category_id NOT IN (1, 3)` Books ও Stationery বাদ দেয়। `stock_value` তৈরি
  হয় `SELECT`-এ, তাই `ORDER BY`-তে (যা পরে চলে) এটি ব্যবহার করা যায়, কিন্তু `WHERE`-এ দিলে ব্যর্থ হতো। ফলাফল:
  Wireless Mouse (72000.0), Mechanical Keyboard (64800.0), Noise Cancelling Headphones (49000.0)।

## সাধারণ ভুলগুলো

* **`= NULL`।** এটি কখনো কিছুর সাথেই মেলে না। `IS NULL` ব্যবহার করুন। একই ফাঁদ `<> NULL` এর ক্ষেত্রেও আছে।
* **Parentheses ছাড়া AND ও OR মেশানো।** `AND` আগে মূল্যায়িত হয়; ব্র্যাকেট দিন, বাগ উধাও হয়ে যাবে।
* **WHERE-এ SELECT-এর alias ব্যবহার করা।** `WHERE price_with_vat < 500` ব্যর্থ হয়, কারণ `WHERE` চলে `SELECT`-এর
  আগে। এক্সপ্রেশনটি আবার লিখুন অথবা subquery ব্যবহার করুন।
* **ORDER BY ছাড়া ক্রম আশা করা।** এটি না থাকলে ক্রমটা নিছক storage engine-এর একটা কাকতালীয় ব্যাপার।
* **ORDER BY ছাড়া LIMIT।** *সেরা* বলতে কী বোঝাচ্ছেন তা না বললে "সেরা 5" কথাটার কোনো অর্থ নেই।
* **কোটেশন চিহ্ন।** টেক্সট মানে single quote বসে: `'Dhaka'`। Standard SQL-এ double quote হলো identifier-এর (কলামের
  নাম) জন্য; ঐতিহাসিক কারণে SQLite `"Dhaka"`-কে টেক্সট হিসেবে মেনে নেয়, কিন্তু Oracle ও PostgreSQL এটি প্রত্যাখ্যান
  করবে।
* **ডেটার বড়-ছোট হাতের অক্ষর।** `WHERE city = 'dhaka'` কিছুই রিটার্ন করে না, কারণ সংরক্ষিত মানটি `Dhaka`।

## নিজে চেষ্টা করুন

`school` ডেটাসেটের উপর তিনটি ছোট অনুশীলন। প্রতিটি কুয়েরি SQL playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের
সাথে মিলিয়ে দেখুন।

1. **একটি grade।** grade 9-এর সব শিক্ষার্থীর first name বর্ণানুক্রমে দেখান। *প্রত্যাশিত:* 4টি রো -
   `Ayesha`, `Farzana`, `Riya`, `Shakib`।
2. **AND-এর ভেতরে OR।** যেসব শিক্ষার্থী Sylhet **অথবা** Khulna-তে থাকে **এবং** grade 9 বা তার উপরে পড়ে, তাদের
   first name, city ও grade দেখান; সবচেয়ে উঁচু grade আগে, তারপর first name অনুযায়ী। *প্রত্যাশিত:* এই ক্রমে 4টি রো -
   `Nayeem` (12), `Tania` (12), `Karim` (11), `Riya` (9)।
3. **পেজ 2।** সব শিক্ষার্থীকে সবচেয়ে ছোট থেকে সবচেয়ে বড় বয়স অনুযায়ী সাজান (সর্বশেষ `birth_date` আগে) এবং প্রতি পেজে
   3 জন শিক্ষার্থী ধরলে **দ্বিতীয়** পেজটি রিটার্ন করুন। *প্রত্যাশিত:* `Fahim`, `Jubayer`, `Nusrat`।

আপনার ফলাফলে প্রত্যাশার চেয়ে বেশি রো এলে `WHERE` clause-টি "and" ও "or" শব্দগুলোসহ জোরে পড়ুন - সাধারণত এক জোড়া
parentheses বাদ পড়াই এর কারণ।

## ছোট অ্যাসাইনমেন্ট

`hr` ডেটাসেট ব্যবহার করে প্রতিটি প্রশ্নের জন্য একটি করে কুয়েরি লিখুন এবং উত্তরগুলো যুক্তিসঙ্গত কি না যাচাই করুন:

1. 2023 সালে বা তার পরে নিয়োগ পাওয়া সব employee, সবচেয়ে নতুনজন আগে (`hire_date >= '2023-01-01'`)।
2. যেসব employee-র last name `R` দিয়ে শুরু, তাদের পুরো নাম ও email দেখান।
3. যেসব employee-র কোনো department নেই (`department_id IS NULL`)।
4. সবচেয়ে বেশি তিনটি salary, নাম ও salary সহ।
5. যেসব প্রজেক্ট এখনও চলছে (`end_date IS NULL`), সবচেয়ে বড় budget আগে।

## সারসংক্ষেপ

* `SELECT ... FROM ... WHERE ... ORDER BY ... LIMIT` - লেখা হয় এই ক্রমে, মূল্যায়িত হয় FROM-WHERE-SELECT-ORDER ক্রমে।
* তুলনা, `AND`/`OR`/`NOT`, `IN`, `BETWEEN`, `LIKE` দিয়ে ফিল্টার করুন; অনুপস্থিত মান পরীক্ষা করুন `IS NULL` দিয়ে।
* `DISTINCT` ডুপ্লিকেট বাদ দেয়; ক্রম নিশ্চিত করার একমাত্র উপায় `ORDER BY`।
* এরপর আপনি `INSERT`, `UPDATE` ও `DELETE` দিয়ে ডেটা বদলাবেন।
