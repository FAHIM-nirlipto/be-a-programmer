---
title: "Performance Tuning"
objectives:
  - আন্দাজ না করে আগে-মাপো tuning পদ্ধতি অনুসরণ করা।
  - AWR, ASH ও ADDM কী দেয় তা ব্যাখ্যা করা এবং সবচেয়ে সাধারণ wait event গুলো পড়া।
  - bind ভেরিয়েবল কেন hard parse কমায় তা দেখানো এবং V$SQL এ literal SQL চিহ্নিত করা।
  - DBMS_STATS দিয়ে optimizer statistics হালনাগাদ রাখা এবং tuning কে আবার execution plan এর সাথে যুক্ত করা।
quiz:
  - question: ব্যবহারকারীরা বলছেন "মঙ্গলবার থেকে সিস্টেম ধীর"। প্রথম সেরা পদক্ষেপ কী?
    options:
      - "সবচেয়ে বড় টেবিলগুলোতে index যোগ করা"
      - "SGA বাড়ানো"
      - "ধীর সময়ের একটি performance রিপোর্ট (যেমন AWR) স্বাভাবিক সময়েরটির সাথে তুলনা করে দেখা সময় কোথায় যাচ্ছে"
      - "ডেটাবেস restart করা"
    explanation: আগে মাপুন। সময় কোথায় যাচ্ছে না জেনে tuning মানে আন্দাজ, আর আন্দাজ প্রায়ই অবস্থা আরও খারাপ করে।
  - question: অনেক session "enq - TX - row lock contention" এ অপেক্ষা করছে। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "ধীর disk"
      - "session গুলো এমন row বদলাতে চাইছে যা অন্য একটি uncommitted transaction lock করে রেখেছে"
      - "অতিরিক্ত hard parse"
      - "optimizer statistics নেই"
    explanation: TX row lock অপেক্ষা মানে blocker আছে; দীর্ঘ transaction, হারিয়ে যাওয়া commit বা hot row (যেমন একটি counter টেবিল) খুঁজুন।
  - question: shared pool এর এই পাইথন মডেল কী প্রিন্ট করে?
    explanation: literal থাকলে প্রতিটি আলাদা মান একটি নতুন statement text তৈরি করে (id 7, 8, 9), তাই তিনটি cursor hard parse করতে হয়। bind ভেরিয়েবল থাকলে একটিই হতো।
  - question: wait event "log file sync" কী মাপে?
    options:
      - "COMMIT এর সময় LGWR এর redo disk এ লেখার জন্য session এর অপেক্ষা"
      - "index block পড়ার সময়"
      - "TEMP এ sort করার সময়"
      - "client পর্যন্ত network latency"
    explanation: এটি commit latency। লুপে প্রতিটি row এর পর commit করা বা ধীর redo storage একে বাড়িয়ে দেয়।
  - question: Oracle Enterprise Edition এ DBA_HIST_ACTIVE_SESS_HISTORY এর মতো AWR ও ASH view query করতে কোন licence লাগে?
    options: ["কোনোটি নয়", "Oracle Diagnostics Pack", "Oracle Partitioning", "Oracle RAC"]
    explanation: AWR, ASH ও ADDM আলাদা licence করা Diagnostics Pack এর অংশ। Statspack হলো বিনামূল্যের বিকল্প।
  - question: session গুলো দেখানো মতো একে অন্যকে আটকে রেখেছে (waiter, blocker)। এটি কী প্রিন্ট করে?
    explanation: Session 12 অপেক্ষা করছে 30 এর জন্য, আর 30 করছে 45 এর জন্য। 45 কারো জন্য অপেক্ষা করছে না, তাই সে-ই root blocker, তদন্ত তাকে নিয়েই।
  - question: একটি batch job 100000টি row insert করে প্রতিটির পর commit করে। log file sync সবচেয়ে বড় wait। সবচেয়ে যুক্তিসঙ্গত পরিবর্তন কী?
    options:
      - "target টেবিলে একটি index যোগ করা"
      - "কয়েক হাজার row এর প্রতি batch এ একবার commit করা (যেখানে ব্যবসায়িক নিয়ম অনুমতি দেয়)"
      - "session এর সংখ্যা বাড়ানো"
      - "প্রতি মিনিটে statistics সংগ্রহ করা"
    explanation: প্রতিটি commit redo disk এ পৌঁছানোর অপেক্ষা করে। 100000 এর বদলে 100টি commit সেই অপেক্ষার প্রায় সবটাই দূর করে। তবে batch এর আকার এমন হতে হবে যাতে restart ও recovery সঠিক থাকে।
exercise:
  prompt: >
    প্রোগ্রামটি Oracle এর shared pool এর মডেল: প্রতিটি নতুন SQL text একটি hard parse। এটি literal দিয়ে পাঁচটি lookup
    চালায় এবং 5টি hard parse দেখায়। `lookup()` কে বদলে `?` placeholder (bind ভেরিয়েবল) সহ একটিমাত্র statement text
    ব্যবহার করান, যাতে আউটপুট হয় `hard parses: 1`, `executions: 5`, `total salary: 300000`।
  hint: run() এ SQL text "SELECT salary FROM emp WHERE id = ?" এবং tuple (emp_id,) পাঠান।
---

## কেন এটা গুরুত্বপূর্ণ

2 সেকেন্ড নেওয়া একটি কুয়েরি দিনে একবার চললে বিরক্তিকর, আর checkout পেজ মিনিটে 200 বার চালালে বিপর্যয়। performance সমস্যায়
টাকা যায় (বড় সার্ভার, হারানো গ্রাহক), আর এগুলো DBA জীবনের সবচেয়ে চাপের ঘটনাগুলোর মধ্যে পড়ে, কারণ সবাই তাকিয়ে থাকে। সুখবর:
tuning জাদু নয়, একটি পদ্ধতি। যারা মাপেন, সময়ের সবচেয়ে বড় ভোক্তাকে খুঁজে সেই একটি জিনিস ঠিক করেন, তারা বেশিরভাগ সমস্যা
দ্রুত সমাধান করেন। যারা একসাথে দশটি parameter বদলান তারা সাধারণত অবস্থা আরও খারাপ করেন।

## সহজ ব্যাখ্যা

**Response time = service time (CPU) + wait time।** একটি session হয় CPU তে কাজ করছে, নয়তো কিছুর জন্য অপেক্ষা করছে: disk
থেকে পড়া, lock, commit লেখা হওয়া, network। Oracle প্রতিটি অপেক্ষা একটি নামওয়ালা **wait event** হিসেবে রেকর্ড করে। tuning মানে
সময় আসলে কোথায় যাচ্ছে তা খুঁজে সবচেয়ে বড় অংশটি কমানো।

পদ্ধতি:

1. **সমস্যাটি সংখ্যায় সংজ্ঞায়িত করুন**: কোন কাজ, কতটা ধীর, কবে থেকে, কিসের তুলনায়।
2. **মাপুন**: ধীর সময়টায় ডেটাবেস কিসে সময় খরচ করছে?
3. **সবচেয়ে বড় ভোক্তা খুঁজুন**: সাধারণত এক বা দুটি SQL statement বা একটি wait event আধিপত্য করে।
4. **একটি জিনিস ঠিক করুন**: ভালো plan (index, নতুন করে লেখা SQL, তাজা statistics), কম কাজ (কম কল, bind), অথবা কম contention
   (ছোট transaction)।
5. **আবার মাপুন** এবং baseline এর সাথে তুলনা করুন।

ধাপ 2 এর জন্য Oracle এর হাতিয়ার:

* **AWR** (Automatic Workload Repository) performance statistics এর snapshot নেয়, default এ প্রতি ঘণ্টায়, এবং 8 দিন রাখে।
  দুটি snapshot এর মধ্যকার **AWR report** elapsed time, CPU, read ও execution অনুযায়ী শীর্ষ wait event ও শীর্ষ SQL তালিকা
  করে।
* **ASH** (Active Session History) প্রতি সেকেন্ডে প্রতিটি active session এর নমুনা নেয় - "10:42 এ কী হয়েছিল?" এর জন্য আদর্শ।
* **ADDM** AWR snapshot বিশ্লেষণ করে ফলাফল প্রস্তাব করে ("SQL 7xk2... DB time এর 61% খেয়েছে")।
* Enterprise Edition এ AWR, ASH ও ADDM এর জন্য **Diagnostics Pack** licence লাগে। **Statspack** হলো বিনামূল্যের পুরনো বিকল্প।
  Oracle Database Free তে শেখার জন্য এগুলো ঘেঁটে দেখতে পারেন।

সাধারণ wait event:

| Event | মানে | সাধারণ সমাধান |
|---|---|---|
| `db file sequential read` | single-block read, সাধারণত index lookup | ভালো index / plan, কম row পরিদর্শন |
| `db file scattered read` / `direct path read` | multi-block read, full scan | index, partition pruning, অথবা রিপোর্টের জন্য মেনে নেওয়া |
| `log file sync` | COMMIT এ redo disk এ পৌঁছানোর অপেক্ষা | batch করে কম commit, দ্রুত redo storage |
| `enq: TX - row lock contention` | অন্য transaction এর lock করা row র অপেক্ষা | ছোট transaction, blocker খুঁজুন |
| `latch: shared pool`, `library cache` | parsing এর চাপ | **bind ভেরিয়েবল** |
| `CPU` (DB CPU) | আসল কাজ করা | logical read কমান: ভালো plan |

## বাস্তব জীবনের উপমা

"রোগীরা প্রায়ই ক্লান্ত থাকে" বলে একজন ডাক্তার ওষুধ লেখেন না। তিনি তাপমাত্রা, রক্তচাপ ও রক্ত পরীক্ষা মাপেন, কারণ খুঁজে বের করেন,
চিকিৎসা করেন এবং আবার মাপেন। AWR হলো ডেটাবেসের রক্ত পরীক্ষা; wait event হলো নামওয়ালা উপসর্গ। আন্দাজে tuning ("memory দাও,
index দাও") হলো সেই ডাক্তার যিনি সবাইকে antibiotic দেন।

## ছবিতে ব্যাখ্যা

```text
 একটি ধীর ঘণ্টার DB time (AWR report থেকে)

 db file sequential read  ##########################  52%   <- এখান থেকে শুরু করুন
 DB CPU                   ############                24%
 log file sync            #####                       10%
 enq: TX - row lock       ###                          6%
 অন্যান্য                    ####                         8%

 elapsed time অনুযায়ী শীর্ষ SQL:  sql_id 7xk2b...  "SELECT ... FROM order_items WHERE product_id = :1"
                           execution 1.2M, প্রতিটি 9 ms, plan: TABLE ACCESS FULL  -> index নেই

 literal:  WHERE id = 7 / = 8 / = 9   -> 3টি cursor, 3টি hard parse (shared pool churn)
 bind:     WHERE id = :id             -> 1টি cursor, 1টি hard parse, অনেক soft parse
```

## কোড উদাহরণ

তদন্তের সময় একজন DBA যে Oracle 19c/23ai কুয়েরি চালান (Oracle Database Free তে অনুশীলন করুন:
`docker run -d -p 1521:1521 -e ORACLE_PWD=Learn123 container-registry.oracle.com/database/free`, `system` হিসেবে SQLcl
বা SQL Developer দিয়ে সংযোগ করুন):

```sql norun
-- 1. What are sessions waiting on right now?
SELECT event, COUNT(*) AS sessions
FROM v$session
WHERE status = 'ACTIVE' AND wait_class <> 'Idle'
GROUP BY event ORDER BY sessions DESC;

-- 2. Top SQL by elapsed time since startup
SELECT sql_id, executions, ROUND(elapsed_time / 1e6, 1) AS elapsed_s,
       buffer_gets, SUBSTR(sql_text, 1, 60) AS sql_text
FROM v$sql ORDER BY elapsed_time DESC FETCH FIRST 10 ROWS ONLY;

-- 3. Literal SQL: same shape, different text (force_matching_signature groups them)
SELECT force_matching_signature, COUNT(*) AS versions, MIN(sql_text) AS example
FROM v$sql
GROUP BY force_matching_signature
HAVING COUNT(*) > 50 ORDER BY versions DESC;

-- 4. Who is blocking whom?
SELECT sid, serial#, blocking_session, event, seconds_in_wait
FROM v$session WHERE blocking_session IS NOT NULL;

-- 5. Fresh optimizer statistics for a schema / one table
EXEC DBMS_STATS.GATHER_SCHEMA_STATS('HR');
EXEC DBMS_STATS.GATHER_TABLE_STATS('SHOP', 'ORDER_ITEMS', cascade => TRUE);

-- 6. AWR (Diagnostics Pack): take a snapshot, then build a report between two snapshot ids
EXEC DBMS_WORKLOAD_REPOSITORY.CREATE_SNAPSHOT;
@?/rdbms/admin/awrrpt.sql
```

Execution Plan লেসনে যে plan দেখেছিলেন সেটিই পরের ধাপ, যখন জেনে যান *কোন* SQL ধীর:
`SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR('7xk2b...', NULL, 'ALLSTATS LAST'));`।

দুটি tuning ধারণার চালানোর যোগ্য SQLite/Python প্রদর্শন - bind দিয়ে কম আলাদা statement text, আর index দিয়ে বেঁচে যাওয়া কাজ।
এটি সময় না মেপে জিনিস গোনে, তাই প্রতিটি মেশিনে আউটপুট একই:

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE order_items (order_id INTEGER, product_id INTEGER, qty INTEGER)")
db.executemany("INSERT INTO order_items VALUES (?, ?, ?)",
               [(o, o % 50, 1) for o in range(1, 5001)])

# 1. Literals vs binds: how many different statement texts would need a hard parse?
literal_texts = {f"SELECT SUM(qty) FROM order_items WHERE product_id = {p}" for p in range(50)}
bind_texts = {"SELECT SUM(qty) FROM order_items WHERE product_id = ?" for p in range(50)}
print("distinct texts with literals:", len(literal_texts))
print("distinct texts with binds   :", len(bind_texts))

# 2. Index or not: read the plan before and after
def plan(sql):
    return " / ".join(row[3] for row in db.execute("EXPLAIN QUERY PLAN " + sql, (7,)))

q = "SELECT SUM(qty) FROM order_items WHERE product_id = ?"
print("before:", plan(q))
db.execute("CREATE INDEX ix_items_product ON order_items(product_id)")
db.execute("ANALYZE")                      # SQLite's version of gathering statistics
print("after :", plan(q))
```

## ধাপে ধাপে বিশ্লেষণ

1. কুয়েরি 1 বর্তমান non-idle wait দেখায় - ঘটনার সময়ের একটি সরাসরি snapshot।
2. কুয়েরি 2 elapsed time অনুযায়ী statement সাজায়; `buffer_gets` (logical read) প্রায়ই কাজের পরিমাণের সেরা মাপ।
3. কুয়েরি 3 literal দিয়ে SQL বানানো অ্যাপ্লিকেশন খুঁজে বের করে: একই `force_matching_signature` ওয়ালা শত শত cursor মানে hard
   parsing, shared pool এর চাপ ও `library cache` wait। সঠিক সমাধান অ্যাপ্লিকেশনে bind ভেরিয়েবল; `CURSOR_SHARING=FORCE` একটি
   সাময়িক পট্টি।
4. কুয়েরি 4 `enq: TX` wait এর পেছনের blocker খোঁজে; সমাধান সাধারণত অ্যাপ্লিকেশনের transaction design এ।
5. `DBMS_STATS` optimizer কে সঠিক row সংখ্যা ও মানের বণ্টন দেয়। বড় load এর পর পুরনো statistics হঠাৎ plan বদলে যাওয়ার চিরাচরিত
   কারণ। Oracle রাতের maintenance window তে নিজেই সংগ্রহ করে, তবে বড় batch load এর পর স্পষ্ট করে সংগ্রহ করা উচিত।
6. পাইথন demo তে 50টি literal text বনাম 1টি bind text হলো shared pool এর গল্পের ক্ষুদ্র সংস্করণ, আর index যোগের পর plan
   `SCAN order_items` থেকে `SEARCH order_items USING INDEX ix_items_product` এ বদলায়।

## আরেকটি উদাহরণ

প্রথম demo ছিল parsing আর index নিয়ে। এবার ভিন্ন একটি ঘটনা: "অ্যাপ্লিকেশন আটকে আছে"। প্রমাণ হলো অপেক্ষমাণ session এর একটি
তালিকা, `v$session` থেকে যে কলামগুলো পান সেগুলোই। আমাদের **root blocker** খুঁজতে হবে, কারণ শিকলের মাঝখানের কোনো session
kill বা ঠিক করলে কিছুই সমাধান হয় না।

```python
# (sid, blocking_session, event, seconds_in_wait)
sessions = [
    (12, 30, "enq: TX - row lock contention", 95),
    (30, 45, "enq: TX - row lock contention", 140),
    (45, None, "SQL*Net message from client", 600),
    (51, 45, "enq: TX - row lock contention", 60),
    (60, None, "db file sequential read", 0),
]

blocked_by = {sid: blocker for sid, blocker, _, _ in sessions if blocker is not None}


def root_of(sid):
    while sid in blocked_by:
        sid = blocked_by[sid]
    return sid


victims = {}
for sid in blocked_by:
    victims.setdefault(root_of(sid), []).append(sid)

info = {sid: (event, seconds) for sid, _, event, seconds in sessions}
for root, waiting in victims.items():
    event, seconds = info[root]
    print("root blocker:", root, "blocks", sorted(waiting))
    print("root is doing:", event, f"({seconds}s)")
```

এখানে নতুন যা আছে:

* session গুলো একটি **শিকল** তৈরি করে: 12 অপেক্ষা করে 30 এর জন্য, আর 30 করে 45 এর জন্য। সংযোগ ধরে এগোলে শুরুটা পাওয়া যায়।
* root blocker অপেক্ষা করছে `SQL*Net message from client` এ। সে মোটেও কাজ করছে না: অলস বসে একটি row lock ধরে আছে, আর
  অ্যাপ্লিকেশনের পরের কমান্ডের অপেক্ষায়। সাধারণত কেউ commit করতে ভুলে গেছে।
* কোনো index বা parameter এখানে সাহায্য করবে না। সমাধান অ্যাপ্লিকেশনের transaction design এ।
* আউটপুট হলো `root blocker: 45 blocks [12, 30, 51]` এবং
  `root is doing: SQL*Net message from client (600s)`।

## সাধারণ ভুলগুলো

* **baseline ছাড়া tuning।** "স্বাভাবিক" কেমন ছিল না জানলে কিছু ঠিক করেছেন তা প্রমাণ করতে পারবেন না।
* **একসাথে কয়েকটি জিনিস বদলানো** - ভালো (বা খারাপ) হলে জানবেন না কেন।
* **Ratio tuning** ("buffer cache hit ratio মাত্র 95%!")। ratio আসল খরচ লুকায়; সময় দেখুন।
* **অ্যাপ্লিকেশন থেকে literal SQL** - সবসময় মান bind করুন (`?`, `:id`), যা SQL injection ও ঠেকায়।
* **batch job এ প্রতি row র পর commit** - `log file sync` বিস্ফোরিত হয়। প্রতি কয়েক হাজার row তে বা একবার commit করুন।
* **প্রতিটি ধীর কুয়েরির জন্য index।** প্রতিটি index insert ও update ধীর করে; plan ও workload দেখুন।
* **Diagnostics Pack licence ছাড়া production EE ডেটাবেসে AWR/ASH ব্যবহার** - সত্যিকারের audit ঝুঁকি।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন।

1. **শীর্ষ wait খুঁজুন।** DB time 100 s: index read 52 s, CPU 24 s, log file sync 10 s, lock 6 s, অন্যান্য 8 s। কেবল শীর্ষ
   আইটেমটি অর্ধেক করলে নতুন মোট কত? *প্রত্যাশিত:* `74` সেকেন্ড।
2. **parse গুনুন।** কোড উদাহরণে দুটি set এর `range(50)` বদলে `range(200)` করুন। *প্রত্যাশিত:* literal এ `200`টি আলাদা text,
   bind এ `1`টি।
3. **আরেকটি শিকল।** আরেকটি উদাহরণে `(70, 12, "enq: TX - row lock contention", 5)` session টি যোগ করুন।
   *প্রত্যাশিত:* session 45 এখন আটকাচ্ছে `[12, 30, 51, 70]`।

কর্মক্ষেত্রে যে পরিবর্তনই প্রস্তাব করুন, করার আগে লিখে রাখুন কোন সংখ্যাটি ভালো হবে বলে আশা করছেন।

## ছোট অ্যাসাইনমেন্ট

একটি কাল্পনিক ঘটনার tuning রিপোর্ট লিখুন: "সোমবারের data load এর পর থেকে order search এ 8 s লাগছে"। আপনি কী কী মাপবেন (AWR
তুলনা, শীর্ষ SQL, `DISPLAY_CURSOR` দিয়ে plan), দুটি সম্ভাব্য মূল কারণ (load এর পর পুরনো statistics; নতুন filter কলামে index
নেই) এবং প্রতিটি প্রমাণে কীভাবে ধরা পড়বে তা বর্ণনা করুন। তারপর SQLite এ ছোট একটি সংস্করণ পুনরুৎপাদন করুন: পাইথন দিয়ে 50,000
row load করুন, index যোগের আগে ও পরে একটি কুয়েরির সময় মাপুন (`time.perf_counter` দিয়ে) এবং দুটি plan-ই টুকে রাখুন।

## সারসংক্ষেপ

* Response time = CPU + wait। কিছু বদলানোর আগে সময় কোথায় যাচ্ছে মাপুন।
* AWR snapshot, ASH নমুনা ও ADDM এর ফলাফল (Diagnostics Pack) শীর্ষ wait ও শীর্ষ SQL দেখিয়ে দেয়।
* সাধারণ wait গুলো জানুন: sequential/scattered read, log file sync, TX row lock contention, parse সংক্রান্ত latch।
* bind ভেরিয়েবল মানে হাজারের বদলে একটি cursor - কম parsing, আর SQL injection নেই।
* `DBMS_STATS` দিয়ে statistics তাজা রাখুন, একবারে একটি জিনিস ঠিক করুন, এবং আবার মাপুন।
