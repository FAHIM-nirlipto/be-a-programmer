---
id: db-transactions
title: Transactions, ACID and Isolation Levels
module: db-transactions
order: 1
difficulty: intermediate
minutes: 50
language: sql
prerequisites: [db-indexes]
objectives:
  - Explain the four ACID properties with a money-transfer example.
  - Group statements into a transaction with BEGIN, COMMIT and ROLLBACK.
  - Name the classic concurrency anomalies (dirty read, non-repeatable read, phantom, lost update).
  - Compare the isolation levels of SQLite, PostgreSQL and Oracle.
challenges: [db-transactions-ch-transfer, db-transactions-ch-isolation, db-transactions-ch-predict-rollback]
quiz:
  - type: choice
    question: Money is taken from account A, then the server crashes before it is added to account B. Which ACID property guarantees A gets the money back after restart?
    options: ["Atomicity", "Consistency", "Isolation", "Durability"]
    answer: 0
    explanation: Atomicity means all statements of a transaction take effect or none do. The unfinished transaction is rolled back during recovery.
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:", isolation_level=None)
      db.execute("CREATE TABLE t (x INTEGER)")
      db.execute("BEGIN")
      db.execute("INSERT INTO t VALUES (1)")
      db.execute("INSERT INTO t VALUES (2)")
      db.execute("ROLLBACK")
      db.execute("INSERT INTO t VALUES (3)")
      print(db.execute("SELECT COUNT(*), SUM(x) FROM t").fetchone())
    answer: "(1, 3)"
    explanation: The first two inserts belong to a transaction that is rolled back. The third runs in autocommit mode and stays, so one row with value 3 remains.
  - type: choice
    question: What is the default isolation level in Oracle and in PostgreSQL?
    options: ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"]
    answer: 1
    explanation: Both default to READ COMMITTED - each statement sees data committed before that statement started. Neither ever shows uncommitted data (no dirty reads).
  - type: choice
    question: Two clerks read stock = 10, each sells one item and writes back 9. The final stock is 9 instead of 8. What is this anomaly called?
    options: ["Dirty read", "Phantom read", "Lost update", "Deadlock"]
    answer: 2
    explanation: The second write overwrote the first. Avoid it with an atomic UPDATE ... SET stock = stock - 1, SELECT ... FOR UPDATE, or optimistic locking with a version column.
exercise:
  prompt: >
    A seat booking for a group must be all-or-nothing: if any seat is already taken, nobody in the group is booked.
    The program books seat 12A twice, so the booking fails - but two rows remain in the table. Wrap the inserts in a
    transaction (BEGIN, COMMIT on success, ROLLBACK on error) so the program prints `booking failed` and then `0`.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:", isolation_level=None)   # autocommit; we control transactions
    db.execute("CREATE TABLE seats (seat TEXT PRIMARY KEY, passenger TEXT NOT NULL)")

    group = [("12A", "Rina"), ("12B", "Sami"), ("12A", "Tuli")]
    try:
        for seat, name in group:
            db.execute("INSERT INTO seats (seat, passenger) VALUES (?, ?)", (seat, name))
        print("booked")
    except sqlite3.IntegrityError:
        print("booking failed")

    print(db.execute("SELECT COUNT(*) FROM seats").fetchone()[0])
  expectedOutput: |
    booking failed
    0
  hint: Execute "BEGIN" before the loop, "COMMIT" after it, and "ROLLBACK" inside the except block.
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:", isolation_level=None)   # autocommit; we control transactions
    db.execute("CREATE TABLE seats (seat TEXT PRIMARY KEY, passenger TEXT NOT NULL)")

    group = [("12A", "Rina"), ("12B", "Sami"), ("12A", "Tuli")]
    try:
        db.execute("BEGIN")
        for seat, name in group:
            db.execute("INSERT INTO seats (seat, passenger) VALUES (?, ?)", (seat, name))
        db.execute("COMMIT")
        print("booked")
    except sqlite3.IntegrityError:
        db.execute("ROLLBACK")
        print("booking failed")

    print(db.execute("SELECT COUNT(*) FROM seats").fetchone()[0])
---

## Why it matters

Most business operations are several statements that only make sense together: take money from one account and
add it to another; create an order and reduce the stock; insert an invoice and its lines. If the program crashes,
the network drops or a constraint fails halfway, you must never be left with half an operation. And when hundreds
of users do this at the same time, they must not trample each other's changes.

**Transactions** solve both problems. They are the reason banks trust relational databases, and "explain ACID"
and "what isolation level do you use?" are standard interview questions for every backend role.

## The simple explanation

A transaction is a group of statements that the database treats as **one unit of work**:

```sql norun
BEGIN;                                            -- start (Oracle starts one implicitly)
UPDATE accounts SET balance = balance - 500 WHERE id = 1;
UPDATE accounts SET balance = balance + 500 WHERE id = 2;
COMMIT;                                           -- make it permanent ... or ROLLBACK; to undo everything
```

The guarantees are called **ACID**:

| Letter | Property | Meaning |
|---|---|---|
| A | Atomicity | all statements happen, or none do |
| C | Consistency | constraints hold before and after; the database moves from one valid state to another |
| I | Isolation | concurrent transactions do not see each other's half-done work |
| D | Durability | once COMMIT returns, the change survives a crash (it is in the log on disk) |

Isolation has **levels**, because perfect isolation costs performance. Each level allows fewer anomalies:

```text
 Level              Dirty read   Non-repeatable read   Phantom read
 ----------------   ----------   -------------------   ------------
 READ UNCOMMITTED   possible     possible              possible
 READ COMMITTED     -            possible              possible
 REPEATABLE READ    -            -                     possible (*)
 SERIALIZABLE       -            -                     -
 (*) PostgreSQL's REPEATABLE READ also prevents phantoms (snapshot isolation).
```

* **Dirty read** - reading another transaction's uncommitted change.
* **Non-repeatable read** - reading the same row twice and getting different values.
* **Phantom** - re-running a query and seeing new rows appear.
* **Lost update** - two transactions read, modify and write the same value; one change is lost.

Database defaults: **Oracle** and **PostgreSQL** use READ COMMITTED (Oracle also offers SERIALIZABLE and
READ ONLY; neither ever allows dirty reads). **SQLite** is SERIALIZABLE: only one writer at a time holds the
database lock, so transactions behave as if they ran one after another.

## Real-world analogy

A transaction is like moving house with a removal company that promises "everything or nothing": either all your
furniture arrives at the new flat, or the truck turns back and everything goes back where it was. You will never
end up with the bed in one flat and the mattress in the other (atomicity). Once you sign the delivery note, the
furniture stays even if it rains tomorrow (durability). And the neighbours do not see your half-empty flat while
the move is in progress (isolation).

## Code example

A runnable demo of commit and rollback with Python's `sqlite3`. `isolation_level=None` puts the connection in
autocommit mode so that **we** decide when transactions start and end:

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, balance INTEGER NOT NULL CHECK (balance >= 0))")
db.execute("INSERT INTO accounts VALUES (1, 'Rina', 1000), (2, 'Sami', 200)")

def show(label):
    rows = db.execute("SELECT owner, balance FROM accounts ORDER BY id").fetchall()
    total = sum(b for _, b in rows)
    print(f"{label:22} {rows}  total={total}")

def transfer(src, dst, amount):
    db.execute("BEGIN")
    try:
        db.execute("UPDATE accounts SET balance = balance + ? WHERE id = ?", (amount, dst))
        db.execute("UPDATE accounts SET balance = balance - ? WHERE id = ?", (amount, src))
        db.execute("COMMIT")
        return "committed"
    except sqlite3.IntegrityError as e:
        db.execute("ROLLBACK")
        return f"rolled back ({e})"

show("start")
print(transfer(1, 2, 300)); show("after 300 Rina->Sami")
print(transfer(2, 1, 900)); show("after 900 Sami->Rina")
```

## Step-by-step walkthrough

1. Two accounts start with 1000 and 200 - a total of 1200 that must never change.
2. `transfer(1, 2, 300)` starts a transaction with `BEGIN`, adds 300 to Sami, removes 300 from Rina, and
   `COMMIT`s. Total still 1200.
3. `transfer(2, 1, 900)` first **adds** 900 to Rina - that statement succeeds. Then it tries to remove 900 from
   Sami, who only has 500. The `CHECK (balance >= 0)` constraint fails.
4. Without a transaction, Rina would keep the extra 900 and money would have been created out of nothing. Because
   both statements are inside one transaction, `ROLLBACK` undoes the first update too. The total is still 1200.
5. Notice that the constraint (consistency) detected the problem, but only the transaction (atomicity) could undo
   the statement that had already succeeded. They work as a team.
6. In Oracle there is no `BEGIN` for SQL: a transaction starts automatically with the first DML statement and
   ends with `COMMIT` or `ROLLBACK`. DDL such as `CREATE TABLE` commits implicitly in Oracle. In PostgreSQL DDL is
   transactional and can be rolled back.

## Common mistakes

* **Relying on autocommit for multi-step work.** Each statement commits alone; a failure in the middle leaves
  half the work done.
* **Forgetting to ROLLBACK after an error.** The transaction stays open, holding locks, and the next statements run
  inside it.
* **Long transactions.** Keeping a transaction open while waiting for a user or a web call holds locks and blocks
  others. Do the slow work first, then open a short transaction.
* **Read-modify-write in application code.** `stock = select...; stock -= 1; update...` causes lost updates. Use
  `UPDATE products SET stock = stock - 1 WHERE id = ? AND stock > 0` or `SELECT ... FOR UPDATE` (Oracle,
  PostgreSQL).
* **Assuming every database behaves the same.** Python's `sqlite3` module historically opened transactions
  implicitly before DML; Python 3.12 adds an `autocommit` attribute. Read your driver's documentation.
* **Deadlocks.** Two transactions lock rows in opposite order and wait forever. The database kills one; your code
  should retry. Always lock rows in a consistent order.

## Mini assignment

Extend the code example: add a `transfers` history table and insert one row per successful transfer **inside the
same transaction** as the two updates. Then make the history insert fail (for example with a `NOT NULL` column you
leave empty) and prove that neither balance changed. Finally write two sentences explaining which ACID letter each
part of your test demonstrates.

## Summary

* A transaction is a unit of work: `BEGIN`, statements, then `COMMIT` or `ROLLBACK`.
* ACID = Atomicity, Consistency, Isolation, Durability.
* Isolation levels trade safety for concurrency; anomalies are dirty, non-repeatable and phantom reads plus lost
  updates.
* Oracle and PostgreSQL default to READ COMMITTED; SQLite behaves as SERIALIZABLE with a single writer.
* Keep transactions short, always roll back on error, and retry deadlock victims.
* Next: **normalisation**, designing tables so that consistent data is easy to keep consistent.
