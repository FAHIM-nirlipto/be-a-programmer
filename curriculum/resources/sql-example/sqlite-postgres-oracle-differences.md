---
id: sqlite-postgres-oracle-differences
title: SQLite vs PostgreSQL vs Oracle - Dialect Differences
category: sql-example
tracks: [database, python, java, django]
languages: [sql]
summary: Side-by-side guide to the SQL differences you hit when moving queries between SQLite 3.45+, PostgreSQL 16/17 and Oracle 19c/23ai.
---

# SQLite vs PostgreSQL vs Oracle

You practise on **SQLite** in the academy, many web projects run on **PostgreSQL**, and banks, telecoms and
governments often run **Oracle**. Core SQL (SELECT, JOIN, GROUP BY, window functions, CTEs) is about 90% the same
in all three. The remaining 10% is where migrations break. This page covers SQLite 3.45+, PostgreSQL 16/17 and
Oracle 19c, and notes the changes that arrived in Oracle 23ai.

## 1. Data types

| Concept | SQLite | PostgreSQL | Oracle |
|---|---|---|---|
| Type system | dynamic: a column has an *affinity*, values carry their own type (`STRICT` tables enforce types) | strict | strict |
| Whole number | `INTEGER` | `integer`, `bigint` | `NUMBER(10)` (`INTEGER` = `NUMBER(38)`) |
| Exact decimal / money | none (store integer cents) | `numeric(12,2)` | `NUMBER(12,2)` |
| Text | `TEXT` | `text`, `varchar(n)` | `VARCHAR2(n)` (max 4000 bytes, or 32767 with extended strings), `CLOB` |
| Boolean | integer `0`/`1` (`TRUE`/`FALSE` are keywords for 1/0) | `boolean` | `BOOLEAN` in **23ai** only; before that `NUMBER(1)` or `CHAR(1)` |
| Date / time | `TEXT` ISO-8601, `REAL` julian or `INTEGER` unix time | `date`, `timestamp`, `timestamptz` | `DATE` (always includes a time to the second), `TIMESTAMP`, `TIMESTAMP WITH TIME ZONE` |
| JSON | text + `json_*` functions (JSONB binary format since 3.45) | `json`, `jsonb` | `JSON` type (21c+), before that a CLOB with `IS JSON` |

## 2. Auto-generated ids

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

To read back the generated id: `last_insert_rowid()` or `RETURNING id` in SQLite, `RETURNING id` in PG, and
`RETURNING id INTO :v` in Oracle (inside PL/SQL or through the driver).

## 3. Strings, NULL and the empty string

| | SQLite | PostgreSQL | Oracle |
|---|---|---|---|
| Concatenate | `a \|\| b` | `a \|\| b`, `concat(a, b)` | `a \|\| b`, `CONCAT(a, b)` (2 args) |
| `'abc' \|\| NULL` | `NULL` | `NULL` (`concat` ignores NULL) | `'abc'` (NULL treated as empty) |
| `''` (empty string) | a real empty string | a real empty string | **stored as NULL** |
| `LIKE` case | case-insensitive for ASCII by default | case-sensitive (`ILIKE` for insensitive) | case-sensitive |
| Substring | `substr(s, 2, 3)` | `substr` / `substring(s from 2 for 3)` | `SUBSTR(s, 2, 3)` |
| Position | `instr(s, 'x')` | `strpos(s, 'x')` | `INSTR(s, 'x')` |
| Aggregate to list | `group_concat(x, ',')` | `string_agg(x, ',')` | `LISTAGG(x, ',') WITHIN GROUP (ORDER BY x)` |

Because Oracle treats `''` as NULL, `WHERE middle_name = ''` never matches in Oracle. Use `IS NULL` instead.

## 4. Dates

| Task | SQLite | PostgreSQL | Oracle |
|---|---|---|---|
| Now | `datetime('now')` (UTC) | `now()`, `current_timestamp` | `SYSDATE`, `SYSTIMESTAMP` |
| Date literal | `'2025-03-01'` (text) | `DATE '2025-03-01'` | `DATE '2025-03-01'` |
| Add 7 days | `date(d, '+7 days')` | `d + INTERVAL '7 days'` | `d + 7` or `d + INTERVAL '7' DAY` |
| Month bucket | `strftime('%Y-%m', d)` | `date_trunc('month', d)` / `to_char(d,'YYYY-MM')` | `TRUNC(d, 'MM')` / `TO_CHAR(d,'YYYY-MM')` |
| Difference in days | `julianday(a) - julianday(b)` | `a - b` (dates) | `a - b` (DATE gives days) |
| Months between | manual | `age(a, b)` | `MONTHS_BETWEEN(a, b)` |

Never compare an Oracle `DATE` with a plain string such as `'01-03-2025'`. The conversion then depends on the
session's `NLS_DATE_FORMAT`. Use `DATE '2025-03-01'` or `TO_DATE('2025-03-01','YYYY-MM-DD')`.

## 5. Top-N and pagination

```sql
-- SQLite and PostgreSQL
SELECT * FROM products ORDER BY price DESC LIMIT 5 OFFSET 10;
-- PostgreSQL 13+ and Oracle 12c+ (SQL standard)
SELECT * FROM products ORDER BY price DESC OFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY;
SELECT * FROM products ORDER BY price DESC FETCH FIRST 5 ROWS WITH TIES;
-- Oracle 11g and older: ROWNUM, applied BEFORE ORDER BY unless nested
SELECT * FROM (SELECT * FROM products ORDER BY price DESC) WHERE ROWNUM <= 5;
```

SQLite has no `FETCH FIRST` clause. Use `LIMIT`.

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

SQLite also has `INSERT OR IGNORE` and `INSERT OR REPLACE`. Be careful with `REPLACE`: it *deletes* the old row
and inserts a new one, so `ON DELETE` actions and triggers fire.

## 7. SELECT without a table, DUAL, booleans

| | SQLite | PostgreSQL | Oracle 19c | Oracle 23ai |
|---|---|---|---|---|
| `SELECT 1+1;` | works | works | needs `FROM dual` | works (FROM optional) |
| `WHERE active` (boolean column) | works (0/1) | works | not possible (no BOOLEAN in SQL) | works |
| `IF NOT EXISTS` on CREATE | yes | yes | no (catch ORA-00955) | yes |

## 8. Identifiers and case

* **SQLite**: identifiers are case-insensitive. `"Name"` with double quotes is an identifier, `'Name'` is a string.
  (For compatibility, SQLite treats an unknown double-quoted word as a string literal. Do not rely on it.)
* **PostgreSQL**: unquoted names are folded to **lower case**. `CREATE TABLE "Users"` must then always be written
  `"Users"`.
* **Oracle**: unquoted names are folded to **UPPER case**, so data dictionary views show `EMPLOYEES`. Quoted
  mixed-case names are a lifelong burden. Identifiers can be up to 128 bytes long from 12.2 (30 bytes before that).

## 9. Transactions and DDL

| | SQLite | PostgreSQL | Oracle |
|---|---|---|---|
| Start | `BEGIN` (else autocommit per statement) | `BEGIN` (else autocommit) | implicit with the first DML |
| DDL inside a transaction | transactional, can be rolled back | transactional, can be rolled back | **implicit COMMIT** before and after every DDL |
| Default isolation | serializable (single writer) | READ COMMITTED | READ COMMITTED |
| Readers block writers? | in rollback-journal mode, yes; in WAL mode, no | no (MVCC) | no (undo-based multi-versioning) |
| Row locks | whole database file write lock | row-level, `SELECT ... FOR UPDATE` | row-level, `SELECT ... FOR UPDATE [NOWAIT / SKIP LOCKED]` |

## 10. Foreign keys

SQLite does not enforce foreign keys until you run `PRAGMA foreign_keys = ON;` on **each connection**. PostgreSQL
and Oracle always enforce them. None of the three creates an index on the foreign-key column automatically.

## 11. Execution plans

| | Command | What you get |
|---|---|---|
| SQLite | `EXPLAIN QUERY PLAN SELECT ...` | tree of SCAN / SEARCH / TEMP B-TREE steps (estimate only) |
| PostgreSQL | `EXPLAIN SELECT ...`, `EXPLAIN (ANALYZE, BUFFERS) SELECT ...` | cost estimates; with ANALYZE, actual rows, loops, time and buffers |
| Oracle | `EXPLAIN PLAN FOR SELECT ...;` then `SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY);` | estimated plan with rows, bytes, cost, predicate information |
| Oracle (real run) | `SELECT /*+ GATHER_PLAN_STATISTICS */ ...;` then `DBMS_XPLAN.DISPLAY_CURSOR(NULL, NULL, 'ALLSTATS LAST')` | estimated (E-Rows) vs actual (A-Rows) rows per step |

## 12. Procedural code

| | SQLite | PostgreSQL | Oracle |
|---|---|---|---|
| Stored procedures / functions | none: write the logic in the host language (`create_function` in Python) | `CREATE FUNCTION` / `CREATE PROCEDURE` in PL/pgSQL (also SQL, Python, ...) | PL/SQL procedures, functions and **packages** |
| Triggers | `BEFORE/AFTER/INSTEAD OF`, `FOR EACH ROW` only, `RAISE(ABORT, 'msg')` | row and statement triggers calling a trigger function | row, statement, compound and system triggers; `:NEW` / `:OLD` |
| Anonymous block | none | `DO $$ BEGIN ... END $$;` | `BEGIN ... END;` followed by `/` in SQL*Plus |
| Raise an error | `RAISE(ABORT, ...)` in triggers | `RAISE EXCEPTION '...'` | `RAISE_APPLICATION_ERROR(-20001, '...')` |

## 13. The same query in three dialects

Question: "the top 3 non-cancelled orders of 2025 by value, with the customer's name and the month".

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

## Migration checklist

1. Map the types first, especially money (`REAL` becomes `NUMBER(12,2)` / `numeric`) and dates (text becomes `DATE`/`timestamp`).
2. Search the code for `LIMIT`, `||` with NULLs, `''` comparisons, `datetime('now')`, `INSERT OR REPLACE` and `group_concat`.
3. Check identifier case and quoted names.
4. Re-check transaction code that runs DDL (Oracle commits implicitly).
5. Re-create the indexes, including the indexes on foreign keys, and compare execution plans on realistic data volumes.
