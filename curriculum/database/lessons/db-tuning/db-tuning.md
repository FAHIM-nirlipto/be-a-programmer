---
id: db-tuning
title: Performance Tuning
module: db-tuning
order: 1
difficulty: advanced
minutes: 50
language: sql
prerequisites: [db-security]
objectives:
  - Follow a measure-first tuning method instead of guessing.
  - Explain what AWR, ASH and ADDM provide and read the most common wait events.
  - Show why bind variables reduce hard parsing and how to spot literal SQL in V$SQL.
  - Keep optimizer statistics current with DBMS_STATS and connect tuning back to execution plans.
challenges: [db-tuning-ch-bind-variables, db-tuning-ch-wait-events]
quiz:
  - type: choice
    question: Users say "the system is slow since Tuesday". What is the best first step?
    options:
      - "Add indexes to the biggest tables"
      - "Increase the SGA"
      - "Compare a performance report (e.g. AWR) for a slow period with one from a normal period and find where time is spent"
      - "Restart the database"
    answer: 2
    explanation: Measure first. Tuning without knowing where the time goes is guessing, and guesses often make things worse.
  - type: choice
    question: Many sessions wait on "enq - TX - row lock contention". What is the most likely cause?
    options:
      - "Slow disks"
      - "Sessions trying to change rows that another uncommitted transaction has locked"
      - "Too many hard parses"
      - "Missing optimizer statistics"
    answer: 1
    explanation: TX row lock waits mean blockers; look for long transactions, missing commits or hot rows (e.g. a counter table).
  - type: output
    question: What does this Python model of the shared pool print?
    code: |
      cache = set()
      for emp_id in [7, 8, 7, 9]:
          cache.add(f"SELECT * FROM employees WHERE id = {emp_id}")
      print(len(cache))
    answer: "3"
    explanation: With literals every distinct value creates a new statement text (ids 7, 8, 9), so three cursors must be hard parsed. With a bind variable there would be one.
  - type: choice
    question: What does the wait event "log file sync" measure?
    options:
      - "Time sessions wait at COMMIT for LGWR to write redo to disk"
      - "Time reading index blocks"
      - "Time sorting in TEMP"
      - "Network latency to the client"
    answer: 0
    explanation: It is commit latency. Committing after every single row in a loop or slow redo storage makes it grow.
  - type: choice
    question: Which licence is required to query AWR and ASH views such as DBA_HIST_ACTIVE_SESS_HISTORY on Oracle Enterprise Edition?
    options: ["None", "Oracle Diagnostics Pack", "Oracle Partitioning", "Oracle RAC"]
    answer: 1
    explanation: AWR, ASH and ADDM are part of the separately licensed Diagnostics Pack. Statspack is the free alternative.
  - type: output
    question: Sessions block each other as shown (waiter, blocker). What does this print?
    code: |
      blocked_by = {12: 30, 30: 45, 51: 45}
      sid = 12
      while sid in blocked_by:
          sid = blocked_by[sid]
      print(sid)
    answer: "45"
    explanation: Session 12 waits for 30, which waits for 45. Session 45 waits for nobody, so it is the root blocker and the one to investigate.
  - type: choice
    question: A batch job inserts 100000 rows and commits after each one. log file sync is the top wait. What is the most sensible change?
    options:
      - "Add an index on the target table"
      - "Commit once per batch of a few thousand rows (where the business rules allow it)"
      - "Increase the number of sessions"
      - "Gather statistics every minute"
    answer: 1
    explanation: Every commit waits for redo to reach disk. 100 commits instead of 100000 remove almost all of that waiting. The batch size must still keep restart and recovery correct.
exercise:
  prompt: >
    The program models Oracle's shared pool: each new SQL text is a hard parse. It runs five lookups with
    literals and reports 5 hard parses. Change `lookup()` to use one statement text with a `?` placeholder (a bind
    variable), so the output becomes `hard parses: 1`, `executions: 5`, `total salary: 300000`.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE emp (id INTEGER PRIMARY KEY, salary INTEGER)")
    db.executemany("INSERT INTO emp VALUES (?, ?)", [(i, i * 20000) for i in range(1, 6)])

    shared_pool = {}          # SQL text -> number of executions


    def run(sql, params=()):
        shared_pool[sql] = shared_pool.get(sql, 0) + 1
        return db.execute(sql, params).fetchone()[0]


    def lookup(emp_id):
        return run(f"SELECT salary FROM emp WHERE id = {emp_id}")


    total = sum(lookup(i) for i in range(1, 6))
    print("hard parses:", len(shared_pool))
    print("executions:", sum(shared_pool.values()))
    print("total salary:", total)
  expectedOutput: |
    hard parses: 1
    executions: 5
    total salary: 300000
  hint: Pass the SQL text "SELECT salary FROM emp WHERE id = ?" and the tuple (emp_id,) to run().
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE emp (id INTEGER PRIMARY KEY, salary INTEGER)")
    db.executemany("INSERT INTO emp VALUES (?, ?)", [(i, i * 20000) for i in range(1, 6)])

    shared_pool = {}          # SQL text -> number of executions


    def run(sql, params=()):
        shared_pool[sql] = shared_pool.get(sql, 0) + 1
        return db.execute(sql, params).fetchone()[0]


    def lookup(emp_id):
        return run("SELECT salary FROM emp WHERE id = ?", (emp_id,))


    total = sum(lookup(i) for i in range(1, 6))
    print("hard parses:", len(shared_pool))
    print("executions:", sum(shared_pool.values()))
    print("total salary:", total)
---

## Why it matters

A query that takes 2 seconds is a nuisance when it runs once a day and a disaster when the checkout page runs it
200 times a minute. Performance problems cost money (bigger servers, lost customers) and they are some of the most
stressful incidents in a DBA's life, because everybody is watching. The good news: tuning is a method, not magic.
People who measure, find the top consumer of time and fix that one thing solve most problems quickly. People who
change ten parameters at once usually make it worse.

## The simple explanation

**Response time = service time (CPU) + wait time.** A session is either working on the CPU or waiting for something:
a disk read, a lock, a commit to be written, the network. Oracle records every wait under a named **wait event**.
Tuning means finding where the time actually goes and reducing the biggest part.

The method:

1. **Define the problem** in numbers: which operation, how slow, since when, compared with what.
2. **Measure**: what is the database spending time on during the slow period?
3. **Find the top consumer**: usually one or two SQL statements or one wait event dominate.
4. **Fix one thing**: a better plan (index, rewritten SQL, fresh statistics), less work (fewer calls, binds), or less
   contention (shorter transactions).
5. **Measure again** and compare with the baseline.

Oracle's tools for step 2:

* **AWR** (Automatic Workload Repository) takes snapshots of performance statistics, by default every hour, and
  keeps them for 8 days. An **AWR report** between two snapshots lists top wait events and top SQL by elapsed time,
  CPU, reads and executions.
* **ASH** (Active Session History) samples every active session once a second - perfect for "what happened at
  10:42?".
* **ADDM** analyses AWR snapshots and suggests findings ("SQL 7xk2... consumed 61% of DB time").
* AWR, ASH and ADDM require the **Diagnostics Pack** licence on Enterprise Edition. **Statspack** is the free
  older alternative. On Oracle Database Free you can explore them for learning.

Common wait events:

| Event | Meaning | Typical fix |
|---|---|---|
| `db file sequential read` | single-block reads, usually index lookups | better index / plan, fewer rows visited |
| `db file scattered read` / `direct path read` | multi-block reads, full scans | index, partition pruning, or accept for reports |
| `log file sync` | waiting at COMMIT for redo to reach disk | commit less often in batches, faster redo storage |
| `enq: TX - row lock contention` | waiting for a row locked by another transaction | short transactions, find the blocker |
| `latch: shared pool`, `library cache` | parsing pressure | **bind variables** |
| `CPU` (DB CPU) | doing actual work | reduce logical reads: better plans |

## Real-world analogy

A doctor does not prescribe medicine because "patients are often tired". She measures temperature, blood pressure
and blood tests, finds the cause, treats it and measures again. AWR is the blood test of the database; wait events
are the symptoms with names. Guess-tuning ("add memory, add indexes") is the doctor who gives everyone antibiotics.

## Visual explanation

```text
 DB time of a slow hour (from an AWR report)

 db file sequential read  ##########################  52%   <- start here
 DB CPU                   ############                24%
 log file sync            #####                       10%
 enq: TX - row lock       ###                          6%
 other                    ####                         8%

 Top SQL by elapsed time:  sql_id 7xk2b...  "SELECT ... FROM order_items WHERE product_id = :1"
                           executions 1.2M, 9 ms each, plan: TABLE ACCESS FULL  -> missing index

 literals:  WHERE id = 7 / = 8 / = 9   -> 3 cursors, 3 hard parses (shared pool churn)
 binds:     WHERE id = :id             -> 1 cursor,  1 hard parse, many soft parses
```

## Code example

Oracle 19c/23ai queries a DBA runs during an investigation (practise on Oracle Database Free:
`docker run -d -p 1521:1521 -e ORACLE_PWD=Learn123 container-registry.oracle.com/database/free`, connect with SQLcl
or SQL Developer as `system`):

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

The plan you saw in the Execution Plans lesson is the next step once you know *which* SQL is slow:
`SELECT * FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR('7xk2b...', NULL, 'ALLSTATS LAST'));`.

A runnable SQLite/Python demonstration of two tuning ideas - fewer distinct statement texts with binds, and work
saved by an index. It counts things instead of timing them, so the output is the same on every machine:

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

## Step-by-step walkthrough

1. Query 1 shows the current non-idle waits - a live snapshot during an incident.
2. Query 2 ranks statements by elapsed time; `buffer_gets` (logical reads) is often the best measure of work.
3. Query 3 finds applications that build SQL with literals: hundreds of cursors with the same
   `force_matching_signature` mean hard parsing, shared pool pressure and `library cache` waits. The proper fix is
   bind variables in the application; `CURSOR_SHARING=FORCE` is a temporary bandage.
4. Query 4 finds blockers behind `enq: TX` waits; the fix is usually in the application's transaction design.
5. `DBMS_STATS` gives the optimizer accurate row counts and value distributions. Stale statistics after a big load
   are a classic cause of a sudden plan change. Oracle gathers them automatically in a nightly maintenance window,
   but large batch loads should gather explicitly afterwards.
6. In the Python demo, 50 literal texts versus 1 bind text is the shared-pool story in miniature, and the plan
   switches from `SCAN order_items` to `SEARCH order_items USING INDEX ix_items_product` after the index.

## Another worked example

The first demo was about parsing and indexes. This one is a different incident: "the application hangs". The
evidence is a list of waiting sessions, the same columns you get from `v$session`. We must find the **root
blocker**, because killing or fixing a session in the middle of the chain solves nothing.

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

What is new here:

* Sessions form a **chain**: 12 waits for 30, and 30 waits for 45. Following the links finds the start.
* The root blocker is waiting on `SQL*Net message from client`. It is not working at all: it is idle, holding a row
  lock, waiting for the application to send the next command. Usually someone forgot to commit.
* No index or parameter would help. The fix is in the application's transaction design.
* The output is `root blocker: 45 blocks [12, 30, 51]` and
  `root is doing: SQL*Net message from client (600s)`.

## Common mistakes

* **Tuning without a baseline.** If you do not know what "normal" looked like, you cannot prove you fixed anything.
* **Changing several things at once** - when it improves (or breaks), you do not know why.
* **Ratio tuning** ("the buffer cache hit ratio is only 95%!"). Ratios hide the real cost; look at time.
* **Literal SQL from applications** - always bind values (`?`, `:id`), which also prevents SQL injection.
* **Committing after every row** in batch jobs - `log file sync` explodes. Commit every few thousand rows or once.
* **Adding indexes for every slow query.** Each index slows inserts and updates; check the plan and the workload.
* **Using AWR/ASH on a production EE database without the Diagnostics Pack licence** - a real audit risk.

## Try it yourself

Three short drills.

1. **Find the top wait.** DB time is 100 s: index reads 52 s, CPU 24 s, log file sync 10 s, locks 6 s, other 8 s. If
   you halve only the top item, what is the new total? *Expected:* `74` seconds.
2. **Count the parses.** In the code example, change `range(50)` to `range(200)` in both sets. *Expected:* `200`
   distinct texts with literals and `1` with binds.
3. **Another chain.** Add the session `(70, 12, "enq: TX - row lock contention", 5)` to the worked example.
   *Expected:* session 45 now blocks `[12, 30, 51, 70]`.

For every change you propose at work, write the number you expect to improve before you make it.

## Mini assignment

Write a tuning report for an imaginary incident: "order search takes 8 s since Monday's data load". Describe the
measurements you would take (AWR comparison, top SQL, plan with `DISPLAY_CURSOR`), two plausible root causes
(stale statistics after the load; missing index on a new filter column) and how each would show up in the evidence.
Then reproduce a small version in SQLite: load 50,000 rows with Python, time a query before and after adding an
index (using `time.perf_counter`) and record both plans.

## Summary

* Response time = CPU + waits. Measure where the time goes before changing anything.
* AWR snapshots, ASH samples and ADDM findings (Diagnostics Pack) point to the top waits and top SQL.
* Know the common waits: sequential/scattered reads, log file sync, TX row lock contention, parse-related latches.
* Bind variables mean one cursor instead of thousands - less parsing and no SQL injection.
* Keep statistics fresh with `DBMS_STATS`, fix one thing at a time, and measure again.
