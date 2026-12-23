---
title: "SQLite বনাম PostgreSQL বনাম Oracle - dialect-এর পার্থক্য"
summary: "SQLite 3.45+, PostgreSQL 16/17 এবং Oracle 19c/23ai-এর মধ্যে কুয়েরি সরাতে গেলে যেসব SQL পার্থক্যে আটকাবেন, সেগুলোর পাশাপাশি তুলনামূলক গাইড।"
---

# SQLite বনাম PostgreSQL বনাম Oracle

একাডেমিতে আপনি **SQLite**-এ অনুশীলন করেন, অনেক ওয়েব প্রজেক্ট চলে **PostgreSQL**-এ, আর ব্যাংক, টেলিকম ও সরকারি
প্রতিষ্ঠানগুলো প্রায়ই **Oracle** চালায়। মূল SQL (SELECT, JOIN, GROUP BY, window function, CTE) তিনটিতেই প্রায় 90%
একই রকম। বাকি 10%-এই migration ভেঙে পড়ে। এই পৃষ্ঠায় SQLite 3.45+, PostgreSQL 16/17 ও Oracle 19c আলোচনা করা
হয়েছে, এবং Oracle 23ai-তে আসা পরিবর্তনগুলোও উল্লেখ করা হয়েছে।

## 1. ডেটা টাইপ

| ধারণা | SQLite | PostgreSQL | Oracle |
|---|---|---|---|
| টাইপ সিস্টেম | dynamic: column-এর একটি *affinity* থাকে, মানগুলো নিজের টাইপ নিজে বহন করে (`STRICT` টেবিল টাইপ বাধ্যতামূলক করে) | strict | strict |
| পূর্ণসংখ্যা | `INTEGER` | `integer`, `bigint` | `NUMBER(10)` (`INTEGER` = `NUMBER(38)`) |
| নির্ভুল দশমিক / টাকা | নেই (পয়সাকে integer হিসেবে রাখুন) | `numeric(12,2)` | `NUMBER(12,2)` |
| টেক্সট | `TEXT` | `text`, `varchar(n)` | `VARCHAR2(n)` (সর্বোচ্চ 4000 byte, extended string চালু থাকলে 32767), `CLOB` |
| Boolean | integer `0`/`1` (`TRUE`/`FALSE` হলো 1/0-এর keyword) | `boolean` | `BOOLEAN` শুধু **23ai**-তে; তার আগে `NUMBER(1)` বা `CHAR(1)` |
| তারিখ / সময় | `TEXT` ISO-8601, `REAL` julian বা `INTEGER` unix time | `date`, `timestamp`, `timestamptz` | `DATE` (সবসময় সেকেন্ড পর্যন্ত সময়ও থাকে), `TIMESTAMP`, `TIMESTAMP WITH TIME ZONE` |
| JSON | text + `json_*` ফাংশন (3.45 থেকে JSONB binary ফরম্যাট) | `json`, `jsonb` | `JSON` টাইপ (21c+), তার আগে `IS JSON` সহ একটি CLOB |

## 2. স্বয়ংক্রিয়ভাবে তৈরি id

```sql
-- SQLite: INTEGER PRIMARY KEY is an alias for the rowid
CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT);

-- PostgreSQL 10+ (standard), or the older serial
CREATE TABLE t (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text);

-- Oracle 12c+
CREATE TABLE t (id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name VARCHAR2(100));
-- Oracle classic: a sequence
CREATE SEQUENCE t_seq;
INSERT INTO t (id, name) VALUES (t_seq.NEXTVAL, 'x');
```

তৈরি হওয়া id ফেরত পেতে: SQLite-এ `last_insert_rowid()` বা `RETURNING id`, PG-তে `RETURNING id`, আর Oracle-এ
`RETURNING id INTO :v` (PL/SQL-এর ভেতরে অথবা driver-এর মাধ্যমে)।

## 3. স্ট্রিং, NULL এবং খালি স্ট্রিং

| | SQLite | PostgreSQL | Oracle |
|---|---|---|---|
| জোড়া লাগানো | `a \|\| b` | `a \|\| b`, `concat(a, b)` | `a \|\| b`, `CONCAT(a, b)` (2টি argument) |
| `'abc' \|\| NULL` | `NULL` | `NULL` (`concat` NULL উপেক্ষা করে) | `'abc'` (NULL-কে খালি ধরা হয়) |
| `''` (খালি স্ট্রিং) | সত্যিকারের খালি স্ট্রিং | সত্যিকারের খালি স্ট্রিং | **NULL হিসেবে সংরক্ষিত হয়** |
| `LIKE`-এ ছোট-বড় অক্ষর | ডিফল্টভাবে ASCII-র জন্য case-insensitive | case-sensitive (insensitive-এর জন্য `ILIKE`) | case-sensitive |
| Substring | `substr(s, 2, 3)` | `substr` / `substring(s from 2 for 3)` | `SUBSTR(s, 2, 3)` |
| অবস্থান | `instr(s, 'x')` | `strpos(s, 'x')` | `INSTR(s, 'x')` |
| Aggregate করে তালিকা | `group_concat(x, ',')` | `string_agg(x, ',')` | `LISTAGG(x, ',') WITHIN GROUP (ORDER BY x)` |

Oracle যেহেতু `''`-কে NULL হিসেবে ধরে, তাই Oracle-এ `WHERE middle_name = ''` কখনোই মেলে না। এর বদলে `IS NULL`
ব্যবহার করুন।

## 4. তারিখ

| কাজ | SQLite | PostgreSQL | Oracle |
|---|---|---|---|
| এখনকার সময় | `datetime('now')` (UTC) | `now()`, `current_timestamp` | `SYSDATE`, `SYSTIMESTAMP` |
| Date literal | `'2025-03-01'` (text) | `DATE '2025-03-01'` | `DATE '2025-03-01'` |
| 7 দিন যোগ | `date(d, '+7 days')` | `d + INTERVAL '7 days'` | `d + 7` বা `d + INTERVAL '7' DAY` |
| মাস অনুযায়ী ভাগ | `strftime('%Y-%m', d)` | `date_trunc('month', d)` / `to_char(d,'YYYY-MM')` | `TRUNC(d, 'MM')` / `TO_CHAR(d,'YYYY-MM')` |
| দিনের পার্থক্য | `julianday(a) - julianday(b)` | `a - b` (date) | `a - b` (DATE থেকে দিন পাওয়া যায়) |
| মাঝের মাস | হাতে হিসাব করতে হয় | `age(a, b)` | `MONTHS_BETWEEN(a, b)` |

Oracle-এর `DATE`-কে কখনোই `'01-03-2025'`-এর মতো সাধারণ স্ট্রিংয়ের সাথে তুলনা করবেন না। তখন রূপান্তরটি session-এর
`NLS_DATE_FORMAT`-এর ওপর নির্ভর করে। `DATE '2025-03-01'` বা `TO_DATE('2025-03-01','YYYY-MM-DD')` ব্যবহার করুন।

## 5. Top-N এবং pagination

```sql
-- SQLite and PostgreSQL
SELECT * FROM products ORDER BY price DESC LIMIT 5 OFFSET 10;
-- PostgreSQL 13+ and Oracle 12c+ (SQL standard)
SELECT * FROM products ORDER BY price DESC OFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY;
SELECT * FROM products ORDER BY price DESC FETCH FIRST 5 ROWS WITH TIES;
-- Oracle 11g and older: ROWNUM, applied BEFORE ORDER BY unless nested
SELECT * FROM (SELECT * FROM products ORDER BY price DESC) WHERE ROWNUM <= 5;
```

SQLite-এ `FETCH FIRST` clause নেই। `LIMIT` ব্যবহার করুন।

## 6. Upsert

```sql
-- SQLite 3.24+ and PostgreSQL 9.5+
INSERT INTO stock (sku, qty) VALUES ('A1', 5)
ON CONFLICT (sku) DO UPDATE SET qty = stock.qty + excluded.qty;

-- Oracle (all versions; PostgreSQL 15+ also has MERGE)
MERGE INTO stock s
USING (SELECT 'A1' AS sku, 5 AS qty FROM dual) src
ON (s.sku = src.sku)
WHEN MATCHED THEN UPDATE SET s.qty = s.qty + src.qty
WHEN NOT MATCHED THEN INSERT (sku, qty) VALUES (src.sku, src.qty);
```

SQLite-এ `INSERT OR IGNORE` এবং `INSERT OR REPLACE`-ও আছে। `REPLACE` নিয়ে সাবধান থাকুন: এটি পুরোনো row-টি *মুছে*
ফেলে নতুন একটি ঢোকায়, ফলে `ON DELETE` action এবং trigger চালু হয়ে যায়।

## 7. টেবিল ছাড়া SELECT, DUAL, boolean

| | SQLite | PostgreSQL | Oracle 19c | Oracle 23ai |
|---|---|---|---|---|
| `SELECT 1+1;` | চলে | চলে | `FROM dual` লাগে | চলে (FROM ঐচ্ছিক) |
| `WHERE active` (boolean column) | চলে (0/1) | চলে | সম্ভব নয় (SQL-এ BOOLEAN নেই) | চলে |
| CREATE-এ `IF NOT EXISTS` | হ্যাঁ | হ্যাঁ | না (ORA-00955 catch করুন) | হ্যাঁ |

## 8. Identifier এবং অক্ষরের case

* **SQLite**: identifier case-insensitive। double quote-এর ভেতরে `"Name"` হলো identifier, আর `'Name'` হলো স্ট্রিং।
  (compatibility-র খাতিরে SQLite অচেনা double-quoted শব্দকে string literal হিসেবে ধরে নেয়। এর ওপর ভরসা করবেন না।)
* **PostgreSQL**: quote ছাড়া নামগুলো **lower case**-এ বদলে যায়। `CREATE TABLE "Users"` লিখলে এরপর সবসময় `"Users"`
  লিখতে হবে।
* **Oracle**: quote ছাড়া নামগুলো **UPPER case**-এ বদলে যায়, তাই data dictionary view-তে `EMPLOYEES` দেখা যায়। quote করা
  mixed-case নাম সারাজীবনের বোঝা। 12.2 থেকে identifier সর্বোচ্চ 128 byte লম্বা হতে পারে (তার আগে 30 byte)।

## 9. Transaction এবং DDL

| | SQLite | PostgreSQL | Oracle |
|---|---|---|---|
| শুরু | `BEGIN` (না দিলে প্রতিটি statement-এ autocommit) | `BEGIN` (না দিলে autocommit) | প্রথম DML-এর সাথে আপনা-আপনি (implicit) |
| Transaction-এর ভেতরে DDL | transactional, rollback করা যায় | transactional, rollback করা যায় | প্রতিটি DDL-এর আগে ও পরে **implicit COMMIT** |
| ডিফল্ট isolation | serializable (একজনই writer) | READ COMMITTED | READ COMMITTED |
| reader কি writer-কে আটকায়? | rollback-journal mode-এ হ্যাঁ; WAL mode-এ না | না (MVCC) | না (undo-ভিত্তিক multi-versioning) |
| Row lock | পুরো ডেটাবেস ফাইলের ওপর write lock | row-level, `SELECT ... FOR UPDATE` | row-level, `SELECT ... FOR UPDATE [NOWAIT / SKIP LOCKED]` |

## 10. Foreign key

**প্রতিটি connection-এ** `PRAGMA foreign_keys = ON;` না চালানো পর্যন্ত SQLite foreign key প্রয়োগ করে না। PostgreSQL
এবং Oracle সবসময়ই প্রয়োগ করে। তিনটির কোনোটিই foreign-key column-এ নিজে থেকে index তৈরি করে না।

## 11. Execution plan

| | কমান্ড | কী পাবেন |
|---|---|---|
| SQLite | `EXPLAIN QUERY PLAN SELECT ...` | SCAN / SEARCH / TEMP B-TREE ধাপের একটি tree (শুধু অনুমান) |
| PostgreSQL | `EXPLAIN SELECT ...`, `EXPLAIN (ANALYZE, BUFFERS) SELECT ...` | cost-এর অনুমান; ANALYZE দিলে আসল row, loop, সময় ও buffer |
| Oracle | `EXPLAIN PLAN FOR SELECT ...;` তারপর `SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);` | row, byte, cost ও predicate information সহ অনুমানিত plan |
| Oracle (আসল রান) | `SELECT /*+ GATHER_PLAN_STATISTICS */ ...;` তারপর `DBMS_XPLAN.DISPLAY_CURSOR(NULL, NULL, 'ALLSTATS LAST')` | প্রতিটি ধাপে অনুমানিত (E-Rows) বনাম আসল (A-Rows) row |

## 12. Procedural কোড

| | SQLite | PostgreSQL | Oracle |
|---|---|---|---|
| Stored procedure / function | নেই: লজিকটি host language-এ লিখুন (পাইথনে `create_function`) | PL/pgSQL-এ `CREATE FUNCTION` / `CREATE PROCEDURE` (SQL, Python, ... দিয়েও হয়) | PL/SQL procedure, function এবং **package** |
| Trigger | `BEFORE/AFTER/INSTEAD OF`, শুধু `FOR EACH ROW`, `RAISE(ABORT, 'msg')` | row ও statement trigger, যেগুলো একটি trigger function ডাকে | row, statement, compound ও system trigger; `:NEW` / `:OLD` |
| Anonymous block | নেই | `DO $$ BEGIN ... END $$;` | `BEGIN ... END;` এবং SQL*Plus-এ এর পরে `/` |
| Error তোলা | trigger-এর ভেতরে `RAISE(ABORT, ...)` | `RAISE EXCEPTION '...'` | `RAISE_APPLICATION_ERROR(-20001, '...')` |

## 13. একই কুয়েরি তিন dialect-এ

প্রশ্ন: "2025 সালের বাতিল হয়নি এমন order-গুলোর মধ্যে মূল্যের দিক থেকে শীর্ষ 3টি, customer-এর নাম ও মাস সহ"।

```sql
-- SQLite
SELECT o.id, c.name, strftime('%Y-%m', o.ordered_at) AS month, SUM(oi.quantity * oi.unit_price) AS total
FROM orders o JOIN customers c ON c.id = o.customer_id JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'CANCELLED' AND o.ordered_at >= '2025-01-01' AND o.ordered_at < '2026-01-01'
GROUP BY o.id, c.name, month
ORDER BY total DESC LIMIT 3;
```

```sql
-- PostgreSQL
SELECT o.id, c.name, to_char(o.ordered_at, 'YYYY-MM') AS month, SUM(oi.quantity * oi.unit_price) AS total
FROM orders o JOIN customers c ON c.id = o.customer_id JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'CANCELLED' AND o.ordered_at >= DATE '2025-01-01' AND o.ordered_at < DATE '2026-01-01'
GROUP BY o.id, c.name, month
ORDER BY total DESC LIMIT 3;
```

```sql
-- Oracle 19c
SELECT o.id, c.name, TO_CHAR(o.ordered_at, 'YYYY-MM') AS month, SUM(oi.quantity * oi.unit_price) AS total
FROM orders o JOIN customers c ON c.id = o.customer_id JOIN order_items oi ON oi.order_id = o.id
WHERE o.status <> 'CANCELLED' AND o.ordered_at >= DATE '2025-01-01' AND o.ordered_at < DATE '2026-01-01'
GROUP BY o.id, c.name, TO_CHAR(o.ordered_at, 'YYYY-MM')     -- 19c cannot GROUP BY a select alias (23ai can)
ORDER BY total DESC
FETCH FIRST 3 ROWS ONLY;
```

## Migration চেকলিস্ট

1. প্রথমে টাইপগুলো map করুন, বিশেষ করে টাকা (`REAL` হবে `NUMBER(12,2)` / `numeric`) এবং তারিখ (text হবে `DATE`/`timestamp`)।
2. কোডে `LIMIT`, NULL-এর সাথে `||`, `''`-এর তুলনা, `datetime('now')`, `INSERT OR REPLACE` এবং `group_concat` খুঁজে দেখুন।
3. identifier-এর case এবং quote করা নামগুলো যাচাই করুন।
4. যে transaction কোড DDL চালায় সেটি আবার পরীক্ষা করুন (Oracle আপনা-আপনি commit করে)।
5. foreign key-র index সহ সব index আবার তৈরি করুন, এবং বাস্তবসম্মত পরিমাণ ডেটায় execution plan তুলনা করুন।
