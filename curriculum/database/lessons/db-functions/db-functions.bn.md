---
title: "Built-in ও User-Defined Function"
objectives:
  - SQLite এর পরিচিত string, numeric ও date function ব্যবহার করা এবং তাদের Oracle সমতুল্যের নাম জানা।
  - একটি PL/SQL function লেখা, SQL থেকে কল করা এবং কখন DETERMINISTIC চিহ্নিত করতে হয় তা জানা।
  - WHERE এ index করা কলামকে function এ মুড়লে কেন index অকেজো হয় তা ব্যাখ্যা করা ও ঠিক করা।
  - Oracle এ function-based index এবং SQLite এ expression index তৈরি করা।
quiz:
  - question: এই SQLite কুয়েরি কী ফেরত দেয়?
    explanation: substr অবস্থান 1 থেকে 4টি অক্ষর নেয় ('data'), upper একে 'DATA' বানায়, length('oracle') হলো 6।
  - question: PL/SQL এ procedure আর function এর প্রধান পার্থক্য কী?
    options:
      - "function কে অবশ্যই মান RETURN করতে হয় এবং SQL expression এর ভেতরে কল করা যায়; procedure কল হয় statement হিসেবে"
      - "function এর parameter থাকতে পারে না"
      - "procedure বেশি দ্রুত"
      - "function টেবিল পড়তে পারে না"
    explanation: function RETURN এর মাধ্যমে ঠিক একটি মান ফেরত দেয়, তাই এটি SELECT বা WHERE এ বসতে পারে।
  - question: employees(email) এর উপর একটি index আছে। কোন WHERE অংশ এটি সরাসরি ব্যবহার করতে পারে?
    options:
      - "WHERE lower(email) = 'rina@corp.example'"
      - "WHERE email = 'rina@corp.example'"
      - "WHERE substr(email, 1, 4) = 'rina'"
      - "WHERE email || '' = 'rina@corp.example'"
    explanation: index কাঁচা email মান রাখে। কলামের চারপাশে যেকোনো function বা expression সেই মানগুলো আড়াল করে, যদি না মিল রেখে function-based index তৈরি করেন।
  - question: DETERMINISTIC Oracle কে কী প্রতিশ্রুতি দেয়?
    options:
      - "function কখনো error তোলে না"
      - "একই input সবসময় একই output দেয়, তাই ফলাফল cache করা যায় এবং function টি একটি index এর ভিত্তি হতে পারে"
      - "function সমান্তরালে চলে"
      - "function এর কোনো privilege লাগে না"
    explanation: Oracle এই প্রতিশ্রুতি বিশ্বাস করে; যে function বদলাতে থাকা টেবিল বা SYSDATE পড়ে তাকে DETERMINISTIC ঘোষণা করা চলবে না।
  - question: এই SQLite কুয়েরি কী ফেরত দেয়?
    explanation: এক দশমিকে round করলে 2.6, abs(-3) হলো 3, আর % হলো ভাগশেষ (17 = 3*5 + 2)। Oracle শেষেরটি লেখে MOD(17, 5)।
  - question: এই SQLite কুয়েরি কী ফেরত দেয়?
    explanation: coalesce প্রথম non-NULL আর্গুমেন্ট ফেরত দেয়। দুই মান সমান হওয়ায় nullif(5, 5) হলো NULL, তাই IS NULL সত্য (SQLite এ 1)। 25 December এ 10 দিন যোগ করলে পরের বছরে চলে যায়।
  - question: দশ লাখ order এর একটি রিপোর্ট তার SELECT তালিকায় PL/SQL function get_customer_name(customer_id) কল করে, আর function টি customers এর উপর নিজের SELECT চালায়। রিপোর্টটি ধীর। সেরা সমাধান কী?
    options:
      - "function কে DETERMINISTIC ঘোষণা করা, যাতে Oracle সব cache করে"
      - "প্রতি row তে function কল না করে কুয়েরিতে orders কে customers এর সাথে join করা"
      - "orders(customer_id) এর উপর index যোগ করা"
      - "function এর নাম ছোট করা"
    explanation: function মানে দশ লাখ পর্যন্ত context switch ও দশ লাখ ছোট কুয়েরি। join করলে ডেটাবেস এক দফাতেই সব নাম আনতে পারে। এখানে DETERMINISTIC মিথ্যা হতো, কারণ function টি বদলাতে পারে এমন টেবিল পড়ে।
exercise:
  prompt: >
    `create_function` দিয়ে পাইথন function `band(salary)` রেজিস্টার করুন যাতে SQL একে কল করতে পারে। 150000 বা তার বেশি
    বেতনে এটি `senior`, 80000 বা তার বেশিতে `mid`, নয়তো `junior` ফেরত দেবে। কুয়েরিটি প্রতিটি নাম তার band সহ প্রিন্ট করবে:
    `Sajid senior`, `Tushar mid`, `Rakib junior`।
  hint: 150000 ও 80000 সীমা দিয়ে if / elif / else ব্যবহার করুন, বড় সীমাটি আগে যাচাই করুন।
---

## কেন এটা গুরুত্বপূর্ণ

রিপোর্টে কাঁচা কলাম প্রায় কখনোই দেখানো হয় না। নাম সাজানো হয়, তারিখ মাসে রূপান্তরিত হয়, টাকার অঙ্ক round হয়, কোড শব্দে
অনূদিত হয়। **Single-row function** এই কাজ কুয়েরির ভেতরেই, ডেটার কাছাকাছি করে। logic যখন আপনার ব্যবসার নিজস্ব - একটি কর
হার, একটি বেতন band - তখন আপনি একবার নিজের **user-defined function** লেখেন আর প্রতিটি কুয়েরি সেটি কল করতে পারে। তবে
অসাবধানে ব্যবহার করলে function-ই সবচেয়ে সাধারণ কারণগুলোর একটি যার জন্য "শুধু email দিয়ে filter করা" কুয়েরি হঠাৎ দশ লাখ
row scan করে।

## সহজ ব্যাখ্যা

function কিছু মান নেয় এবং যে row তে প্রয়োগ হয় তার প্রতিটির জন্য ঠিক **একটি মান** ফেরত দেয়।

| কাজ | SQLite | Oracle |
|---|---|---|
| বড় / ছোট হাতের অক্ষর | `upper(s)`, `lower(s)` | `UPPER`, `LOWER`, `INITCAP` |
| স্ট্রিংয়ের অংশ | `substr(s, start, len)` | `SUBSTR(s, start, len)` |
| দৈর্ঘ্য | `length(s)` | `LENGTH(s)` |
| replace / trim | `replace`, `trim` | `REPLACE`, `TRIM`, `LPAD`, `RPAD` |
| round / truncate | `round(x, 1)`, `CAST(x AS INTEGER)` | `ROUND(x, 1)`, `TRUNC(x)` |
| ভাগশেষ | `a % b` | `MOD(a, b)` |
| আজ | `date('now')` | `SYSDATE`, `CURRENT_DATE` |
| তারিখ format | `strftime('%Y-%m', d)` | `TO_CHAR(d, 'YYYY-MM')` |
| তারিখের হিসাব | `date(d, '+30 days')`, `julianday(a) - julianday(b)` | `d + 30`, `ADD_MONTHS(d, 1)`, `MONTHS_BETWEEN` |
| NULL সামলানো | `coalesce`, `ifnull`, `nullif` | `COALESCE`, `NVL`, `NULLIF` |

Oracle এ **user-defined function** হলো `RETURN` অংশসহ PL/SQL:

```sql norun
CREATE OR REPLACE FUNCTION salary_band (p_salary IN NUMBER)
    RETURN VARCHAR2
    DETERMINISTIC
IS
BEGIN
    RETURN CASE
             WHEN p_salary >= 150000 THEN 'senior'
             WHEN p_salary >=  80000 THEN 'mid'
             ELSE 'junior'
           END;
END salary_band;
/

SELECT first_name, salary, salary_band(salary) AS band FROM employees;
```

`DETERMINISTIC` প্রতিশ্রুতি দেয় যে একই input সবসময় একই output দেবে। Oracle তখন ফলাফল cache করতে পারে, এবং কেবল
deterministic function-ই function-based index এর ভিত্তি হতে পারে।

## বাস্তব জীবনের উপমা

function হলো বিমানবন্দরের মুদ্রা বিনিময় কাউন্টার: একটি অঙ্ক দিন, রূপান্তরিত একটি অঙ্ক ফেরত নিন, প্রত্যেক যাত্রীর জন্য একইভাবে।
built-in function হলো বিমানবন্দরের আগে থেকেই চালু কাউন্টার; user-defined function হলো নিজের হার-নিয়মে আপনার খোলা কাউন্টার।
"Deterministic" মানে আপনার হারের বোর্ড দিনের মধ্যে কখনো বদলায় না, তাই দুবার জিজ্ঞেস করা যাত্রীকে স্মৃতি থেকেই উত্তর দেওয়া যায়।

## ছবিতে ব্যাখ্যা

```text
 index করা কলামে function কেন ক্ষতি করে

 email এর index (সাজানো)             WHERE email = 'rina@corp.example'
 +------------------------+           -> index এ binary search: কয়েক ধাপ
 | arnob@corp.example     |
 | kaniz@corp.example     |         WHERE lower(email) = 'rina@corp.example'
 | rina@corp.example  <---|           -> index রাখে email, lower(email) নয়
 | zahid@corp.example     |           -> প্রতিটি row এর জন্য lower() হিসাব: full scan
 +------------------------+
                                    সমাধান: expression টিকেই index করুন
                                    Oracle: CREATE INDEX ix ON employees (LOWER(email));
                                    SQLite: CREATE INDEX ix ON employees (lower(email));
```

## কোড উদাহরণ

`hr` ডেটাসেটে built-in function - **Run** চাপুন:

```sql dataset=hr
SELECT upper(last_name) || ', ' || first_name               AS employee,
       substr(email, 1, instr(email, '@') - 1)              AS username,
       strftime('%Y', hire_date)                            AS hire_year,
       CAST((julianday('2026-01-01') - julianday(hire_date)) / 365.25 AS INTEGER) AS years,
       round(salary / 12.0, 0)                              AS monthly
FROM employees
WHERE department_id = 2
ORDER BY years DESC;
```

index এর প্রভাব, এটিও চালানো যায়। দুটি plan তুলনা করুন: প্রথমটি index এ `SEARCH` করতে পারে, দ্বিতীয়টিকে `SCAN` করতে হয়:

```sql dataset=hr
CREATE INDEX ix_emp_hire ON employees (hire_date);

EXPLAIN QUERY PLAN
SELECT first_name FROM employees WHERE hire_date >= '2023-01-01';

EXPLAIN QUERY PLAN
SELECT first_name FROM employees WHERE strftime('%Y', hire_date) >= '2023';
```

SQLite এ user-defined function রেজিস্টার করা হয় host ভাষা থেকে। এই পাইথন script PL/SQL এর `salary_band` function এর প্রতিরূপ:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE employees (first_name TEXT, salary INTEGER)")
db.executemany("INSERT INTO employees VALUES (?, ?)",
               [("Sajid", 210000), ("Tushar", 125000), ("Rakib", 65000)])


def salary_band(salary):
    if salary >= 150000:
        return "senior"
    if salary >= 80000:
        return "mid"
    return "junior"


db.create_function("salary_band", 1, salary_band, deterministic=True)
for row in db.execute("SELECT first_name, salary_band(salary) FROM employees"):
    print(*row)
```

Oracle সরাসরি একটি expression ও index করতে পারে:

```sql norun
CREATE INDEX ix_emp_email_lower ON employees (LOWER(email));
SELECT * FROM employees WHERE LOWER(email) = 'rina@corp.example';   -- now uses the index

-- 12c+: a function defined only for one query
WITH FUNCTION years_between(d1 DATE, d2 DATE) RETURN NUMBER IS
BEGIN RETURN TRUNC(MONTHS_BETWEEN(d2, d1) / 12); END;
SELECT first_name, years_between(hire_date, DATE '2026-01-01') FROM employees
/
```

Oracle এর অংশগুলো Oracle Database Free তে অনুশীলন করুন (`docker run -p 1521:1521 -e ORACLE_PWD=... container-registry.oracle.com/database/free`, তারপর SQLcl দিয়ে `FREEPDB1` এ সংযোগ করুন)।

## ধাপে ধাপে বিশ্লেষণ

1. `upper(last_name) || ', ' || first_name` একটি function কে concatenation এর ভেতরে বসায় - function ইচ্ছামতো জোড়া যায়।
2. `instr(email, '@')` `@` এর অবস্থান খোঁজে; `substr(..., 1, pos - 1)` তার আগের অংশ কেটে নেয়।
3. `strftime('%Y', hire_date)` বছরটি text হিসেবে বের করে; Oracle ব্যবহার করে `EXTRACT(YEAR FROM hire_date)`।
4. `julianday` তারিখকে দিনের সংখ্যায় বদলায় যাতে বিয়োগ করা যায়; 365.25 দিয়ে ভাগ করলে আনুমানিক বছর পাওয়া যায়।
5. `salary / 12.0` দশমিক ভাগ নিশ্চিত করে; `round(..., 0)` সেটি round করে।
6. `hire_date >= ...` এর plan `ix_emp_hire` ব্যবহার করতে পারে; `strftime(...)` এর plan পারে না, কারণ index এ তারিখ আছে,
   বছর নয়। condition টিকে কাঁচা কলামের উপর range হিসেবে লিখলে নতুন index ছাড়াই ঠিক হয়ে যায়।
7. `create_function(..., deterministic=True)` SQLite কে সেই কথাই বলে যা `DETERMINISTIC` Oracle কে বলে।

## আরেকটি উদাহরণ

HR একটি probation তালিকা চায়: 2024 থেকে যারা নিয়োগ পেয়েছেন, সংক্ষিপ্ত display name, department (কয়েকজনের এখনো ঠিক হয়নি),
ছয় মাসের probation শেষ হওয়ার তারিখ এবং চাকরির বেতন band এর কতটা উপরে আছেন। প্রথম উদাহরণ শুধু মান সাজিয়েছিল; এটিকে একটি
`NULL` সামলাতে হবে, তারিখের হিসাব করতে হবে এবং প্রতি row তে সিদ্ধান্ত নিতে হবে। দ্বিতীয় অংশে SQLite এর function-based index
এর রূপ দেখানো হয়েছে।

```sql dataset=hr
SELECT e.first_name || ' ' || substr(e.last_name, 1, 1) || '.'      AS short_name,
       coalesce(d.name, 'Unassigned')                              AS department,
       replace(e.email, '@corp.example', '')                       AS login,
       date(e.hire_date, '+6 months')                              AS probation_ends,
       CASE WHEN date(e.hire_date, '+6 months') > '2025-09-01'
            THEN 'on probation' ELSE 'confirmed' END               AS status,
       round(100.0 * e.salary / j.max_salary, 1)                   AS pct_of_band
FROM employees e
JOIN jobs j ON j.id = e.job_id
LEFT JOIN departments d ON d.id = e.department_id
WHERE e.hire_date >= '2024-01-01'
ORDER BY e.hire_date;

-- an expression index makes a function in WHERE searchable again
EXPLAIN QUERY PLAN
SELECT first_name FROM employees WHERE lower(email) = 'rakib@corp.example';

CREATE INDEX ix_emp_email_lower ON employees (lower(email));

EXPLAIN QUERY PLAN
SELECT first_name FROM employees WHERE lower(email) = 'rakib@corp.example';
```

এখানে নতুন যা আছে:

* `coalesce(d.name, 'Unassigned')` সেই `NULL` সামলায় যা `LEFT JOIN` Pavel এর জন্য তৈরি করে, যার এখনো কোনো department নেই।
  এটি না থাকলে তার department এর ঘরটি খালি থাকত। Oracle প্রোগ্রামাররা একই কাজে প্রায়ই `NVL` লেখেন।
* `date(e.hire_date, '+6 months')` হলো তারিখের হিসাব (Oracle: `ADD_MONTHS(hire_date, 6)`), আর তার চারপাশের `CASE` হিসাব করা
  তারিখকে একটি শব্দে বদলায়। function যতবার খুশি অন্য expression কে জোগান দিতে পারে।
* ফলাফলে ঠিক তিনটি row, আগে নিয়োগ পাওয়া আগে: `Sharmin N.` (Engineering, শেষ `2024-12-03`, `confirmed`, 61.1),
  `Oishee C.` (Support, শেষ `2025-08-17`, `confirmed`, 47.5) এবং `Pavel M.` (`Unassigned`, শেষ `2026-02-01`,
  `on probation`, 50)।
* `WHERE` অংশটি কাঁচা `hire_date` কলামকে একটি ধ্রুবকের সাথে তুলনা করে, তাই `hire_date` এর index ব্যবহারযোগ্য থাকে। function
  গুলো আছে `SELECT` তালিকায়, যেখানে বাড়তি কোনো খরচ নেই।
* প্রথম plan বলে `SCAN employees`। `CREATE INDEX ... (lower(email))` এর পর একই কুয়েরি দেখায়
  `SEARCH employees USING INDEX ix_emp_email_lower (<expr>=?)`: index এখন ছোট হাতের মান রাখে, তাই function আর কিছু আড়াল
  করে না।

## সাধারণ ভুলগুলো

* **`WHERE` এ index করা কলামে function।** `WHERE TRUNC(created_at) = DATE '2025-03-01'` scan করে। লিখুন `created_at
  >= DATE '2025-03-01' AND created_at < DATE '2025-03-02'`, অথবা function-based index যোগ করুন।
* **`DETERMINISTIC` নিয়ে মিথ্যা বলা।** যে function টেবিল পড়ে বা `SYSDATE` ব্যবহার করে সে পুরনো cache করা উত্তর দিতে পারে।
* **বড় ফলাফলের প্রতিটি row তে এমন PL/SQL function কল করা যা নিজের কুয়েরি চালায়।** প্রতিটি কল একটি context switch ও একটি
  কুয়েরি; join সাধারণত অনেক দ্রুত। (12c+ এর `PRAGMA UDF` ও 19c এর scalar subquery caching সাহায্য করে, কিন্তু রোগ সারায় না।)
* **side effect ওয়ালা function।** `SELECT` এ ব্যবহৃত function insert বা update করতে পারবে না; করতে গেলে Oracle
  `ORA-14551` তোলে।
* **function এর নাম portable ধরে নেওয়া।** `instr`, `substr`, `length` দুই জায়গাতেই আছে; `strftime`, `NVL`,
  `MONTHS_BETWEEN` নেই।

## নিজে চেষ্টা করুন

`hr` ডেটাসেটে তিনটি ছোট অনুশীলন। প্রতিটি কুয়েরি SQL Playground এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **আদ্যক্ষর।** `id = 1` এর employee র `first_name` ও `last_name` এর প্রথম অক্ষর জুড়ে আদ্যক্ষর দেখান। *প্রত্যাশিত:* `ZH`।
2. **2022 এ নিয়োগ, index-বান্ধবভাবে।** `hire_date` কে function এ **না** মুড়ে 2022 সালে নিয়োগ পাওয়া employee গুনুন -
   `>=` ও `<` সহ range ব্যবহার করুন। *প্রত্যাশিত:* `2`।
3. **দিনে কোম্পানির বয়স।** `julianday`, `min` ও `max` দিয়ে সবচেয়ে আগের ও সবচেয়ে পরের `hire_date` এর মধ্যে পূর্ণ দিনের সংখ্যা
   দেখান। *প্রত্যাশিত:* `4230`।

ফলাফল না মিললে আগে ভেতরের function টি একা select করে দেখুন (`SELECT julianday(min(hire_date)) ...`), তারপর এক এক function
করে বাইরের দিকে expression গড়ে তুলুন।

## ছোট অ্যাসাইনমেন্ট

`shop` ডেটাসেটে একটি SQLite কুয়েরি লিখুন যা প্রতিটি order এর জন্য দেখায় বড় হাতের অক্ষরে customer এর নাম, `YYYY-MM` আকারে
order এর মাস, সপ্তাহের দিনের নাম (ইঙ্গিত: `CASE` সহ `strftime('%w', ...)`) এবং নিকটতম 100 তে round করা order total। তারপর
`EXPLAIN QUERY PLAN` দিয়ে দেখুন `strftime('%Y-%m', ordered_at) = '2025-03'` filter টি `ordered_at` এর index ব্যবহার করতে
পারে কি না, এবং এটিকে এমন range condition হিসেবে নতুন করে লিখুন যা পারে।

## সারসংক্ষেপ

* Single-row function মান রূপান্তর করে: স্ট্রিং, সংখ্যা, তারিখ, NULL। SQLite ও Oracle এ নাম আলাদা।
* User-defined function একটি মান ফেরত দেয় এবং SQL থেকে কল করা যায়; procedure যায় না।
* `DETERMINISTIC` একটি প্রতিশ্রুতি - এটি সৎ রাখুন।
* index করা কলামের চারপাশে function সাধারণত index অকেজো করে; range হিসেবে লিখুন বা expression টিকে index করুন।
* এরপর: trigger, যে কোড ডেটা বদলালে নিজে থেকেই চলে।
