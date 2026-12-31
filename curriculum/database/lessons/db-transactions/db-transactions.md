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
challenges: [db-transactions-ch-transfer, db-transactions-ch-isolation, db-transactions-ch-predict-rollback, db-transactions-ch-order-transfer]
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
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:", isolation_level=None)
      db.execute("CREATE TABLE t (x INTEGER)")
      db.execute("BEGIN")
      db.execute("INSERT INTO t VALUES (10)")
      db.execute("SAVEPOINT s1")
      db.execute("INSERT INTO t VALUES (20)")
      db.execute("ROLLBACK TO s1")
      db.execute("INSERT INTO t VALUES (30)")
      db.execute("COMMIT")
      print([r[0] for r in db.execute("SELECT x FROM t ORDER BY x")])
    answer: "[10, 30]"
    explanation: ROLLBACK TO undoes only what happened after the savepoint, here the insert of 20. The transaction itself stays open, so 30 is added and COMMIT keeps 10 and 30.
  - type: choice
    question: "You run UPDATE stock SET qty = qty - 1 WHERE item = 'pen' AND qty >= 1 and it reports 0 rows changed. What should the program conclude?"
    options:
      - "The database crashed"
      - "There was not enough stock (or no such item), so the sale must not continue"
      - "The update succeeded and there is nothing more to do"
      - "The statement must be repeated until it changes a row"
    answer: 1
    explanation: The check and the change happen in one atomic statement. Zero changed rows means the condition was false, so the program should cancel or roll back the order.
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

## Another worked example

An online order has two parts: the items the customer must get, and an optional extra (gift wrap with a card).
If the extra is out of stock, we do not want to lose the whole order - only the extra. A **savepoint** is a
bookmark inside a transaction that allows exactly this. The example also prevents lost updates by checking the
stock inside the `UPDATE` itself.

```python
import sqlite3

db = sqlite3.connect(":memory:", isolation_level=None)
db.execute("CREATE TABLE stock (item TEXT PRIMARY KEY, qty INTEGER NOT NULL)")
db.execute("CREATE TABLE order_lines (item TEXT, qty INTEGER)")
db.execute("INSERT INTO stock VALUES ('mouse', 5), ('keyboard', 1), ('gift wrap', 0)")

def reserve(item, qty):
    cur = db.execute("UPDATE stock SET qty = qty - ? WHERE item = ? AND qty >= ?", (qty, item, qty))
    if cur.rowcount == 0:
        return False
    db.execute("INSERT INTO order_lines VALUES (?, ?)", (item, qty))
    return True

db.execute("BEGIN")
print("mouse:", reserve("mouse", 2))
print("keyboard:", reserve("keyboard", 1))

db.execute("SAVEPOINT extras")
db.execute("INSERT INTO order_lines VALUES ('greeting card', 1)")
if not reserve("gift wrap", 1):
    db.execute("ROLLBACK TO extras")
    print("extras dropped")
db.execute("RELEASE extras")
db.execute("COMMIT")

print(db.execute("SELECT item, qty FROM order_lines").fetchall())
print(db.execute("SELECT item, qty FROM stock ORDER BY item").fetchall())
```

What is new here:

* `SAVEPOINT extras` marks a point; `ROLLBACK TO extras` undoes only the work after it. The greeting card line
  disappears, while the mouse and the keyboard stay.
* `RELEASE extras` removes the bookmark. Nothing is permanent until the final `COMMIT`.
* `WHERE item = ? AND qty >= ?` checks and changes in one statement, and `rowcount` tells the program whether it
  worked. No other transaction can slip in between a separate read and write.
* The output is `mouse: True`, `keyboard: True`, `extras dropped`, then `[('mouse', 2), ('keyboard', 1)]` and
  `[('gift wrap', 0), ('keyboard', 0), ('mouse', 3)]`.
* Oracle and PostgreSQL also support `SAVEPOINT` and `ROLLBACK TO`.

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

## Try it yourself

Three drills on the `shop` dataset. Put all the statements of one drill into the playground and run them together.

1. **Undo a disaster.** `BEGIN`, delete every row of `payments`, count them, `ROLLBACK`, and count again.
   *Expected:* `0` inside the transaction and `12` after the rollback.
2. **Keep a change.** `BEGIN`, reduce the stock of product 5 by 1, `COMMIT`, then select its stock.
   *Expected:* `11`.
3. **Half a rollback.** `BEGIN`, set the stock of product 8 to 0, create a savepoint, set the stock of product 9
   to 0, roll back to the savepoint, and `COMMIT`. *Expected:* product 8 has stock `0` and product 9 still has
   `500`.

Before each run, write down the value you expect. If you are wrong, find the statement where the transaction
really started or ended.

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
