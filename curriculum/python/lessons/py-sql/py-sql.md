---
id: py-sql
title: SQL Databases from Python with sqlite3
module: py-sql
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [py-context-managers, py-exceptions]
objectives:
  - Connect to a SQLite database, create tables and insert rows with the sqlite3 module.
  - Always pass values with ? placeholders instead of building SQL strings.
  - Read results with fetchone, fetchall, iteration and sqlite3.Row.
  - Control transactions with commit, rollback and the connection context manager, and handle IntegrityError.
challenges: [py-sql-ch-top-customers, py-sql-ch-uncommitted-transaction]
quiz:
  - type: choice
    question: Which line is the safe way to look up a user by a name typed by the user?
    options:
      - "cur.execute(f\"SELECT * FROM users WHERE name = '{name}'\")"
      - "cur.execute(\"SELECT * FROM users WHERE name = ?\", (name,))"
      - "cur.execute(\"SELECT * FROM users WHERE name = \" + name)"
      - "cur.execute(\"SELECT * FROM users WHERE name = %s\" % name)"
    answer: 1
    explanation: Placeholders send the value separately from the SQL text, so quotes in the value cannot change the query (no SQL injection).
  - type: output
    question: What does this print?
    code: |
      import sqlite3
      con = sqlite3.connect(":memory:")
      con.execute("CREATE TABLE t (n INTEGER)")
      con.executemany("INSERT INTO t VALUES (?)", [(5,), (7,), (9,)])
      print(con.execute("SELECT COUNT(*), SUM(n) FROM t").fetchone())
    answer: "(3, 21)"
    explanation: fetchone returns one row as a tuple with one value per selected column.
  - type: choice
    question: What does `with con:` do for a sqlite3 connection?
    options:
      - "Opens and closes the connection"
      - "Commits the transaction if the block succeeds and rolls it back if it raises; the connection stays open"
      - "Locks the database file forever"
      - "Nothing"
    answer: 1
    explanation: The connection context manager manages the transaction, not the connection's lifetime. Call con.close() separately (or use contextlib.closing).
  - type: choice
    question: "Why does `(name,)` have a trailing comma in `execute(sql, (name,))`?"
    options:
      - "Style only"
      - "Without it, (name) is just a string, and sqlite3 would treat each character as a separate parameter"
      - "It makes the query faster"
      - "It is required by SQL"
    answer: 1
    explanation: A one-element tuple needs the comma. Passing a 5-letter string would supply 5 parameters and raise ProgrammingError.
  - type: output
    question: What does this print?
    code: |
      import sqlite3
      con = sqlite3.connect(":memory:")
      con.execute("CREATE TABLE u (email TEXT UNIQUE)")
      con.execute("INSERT INTO u VALUES ('a@x.com')")
      try:
          con.execute("INSERT INTO u VALUES ('a@x.com')")
      except sqlite3.IntegrityError as e:
          print(type(e).__name__)
      print(con.execute("SELECT COUNT(*) FROM u").fetchone()[0])
    answer: |
      IntegrityError
      1
    explanation: The UNIQUE constraint rejects the duplicate; the first row is still there.
  - type: output
    question: What does this print?
    code: |
      import sqlite3
      con = sqlite3.connect(":memory:")
      con.execute("CREATE TABLE p (name TEXT, stock INTEGER)")
      con.executemany("INSERT INTO p VALUES (?, ?)", [("pen", 3), ("ink", 0), ("pad", 9)])
      cur = con.execute("UPDATE p SET stock = stock - 1 WHERE stock > 0")
      print(cur.rowcount)
      print(con.execute("SELECT SUM(stock) FROM p").fetchone()[0])
    answer: |-
      2
      10
    explanation: Only pen and pad match the WHERE clause, so rowcount is 2. The stock becomes 2, 0 and 8, which sums to 10.
  - type: choice
    question: A function moves money between two accounts with two UPDATE statements and the second one raises an error. What keeps the data correct?
    options:
      - "Calling commit() after each UPDATE"
      - "Running both UPDATEs in one transaction, for example inside `with con:`"
      - "Using SELECT * before updating"
      - "Running the UPDATEs on two separate connections"
    answer: 1
    explanation: In one transaction the failure rolls back the first UPDATE too. Committing in between would leave money removed from one account and never added to the other.
exercise:
  prompt: >
    Create a `books` table in an in-memory database, insert the three books with `executemany` and ? placeholders,
    then print the titles published after 2000 ordered by year, one per line as `year title`.
  language: python
  starter: |
    import sqlite3

    books = [("Clean Code", 2008), ("The Pragmatic Programmer", 1999), ("Fluent Python", 2015)]

    con = sqlite3.connect(":memory:")
    # TODO: create table, insert books, query and print
    con.close()
  expectedOutput: |
    2008 Clean Code
    2015 Fluent Python
  hint: "CREATE TABLE books (title TEXT, year INTEGER); then con.executemany(\"INSERT INTO books VALUES (?, ?)\", books); then SELECT year, title ... WHERE year > ? ORDER BY year."
  solution: |
    import sqlite3

    books = [("Clean Code", 2008), ("The Pragmatic Programmer", 1999), ("Fluent Python", 2015)]

    con = sqlite3.connect(":memory:")
    con.execute("CREATE TABLE books (title TEXT, year INTEGER)")
    con.executemany("INSERT INTO books VALUES (?, ?)", books)
    con.commit()
    for year, title in con.execute("SELECT year, title FROM books WHERE year > ? ORDER BY year", (2000,)):
        print(year, title)
    con.close()
---

## Why it matters

Files and JSON are fine for a few hundred records. Real applications - shops, school systems, booking tools - need
to store thousands or millions of rows, search them quickly, keep them consistent when two things happen at once
and never lose half of an update. That is what **relational databases** do, and **SQL** is how you talk to them.

Python ships with `sqlite3`, a complete SQL database engine in the standard library. No server, no installation: the
whole database is one file (or lives in memory). It is used in phones, browsers and countless tools, and it is the
perfect place to learn the patterns - connections, cursors, placeholders, transactions - that are identical when you
later talk to PostgreSQL or MySQL.

## The simple explanation

* A **connection** (`sqlite3.connect("shop.db")` or `":memory:"`) is your session with the database.
* `execute(sql, parameters)` runs one SQL statement. It returns a **cursor** - an iterator over the result rows.
* **Placeholders** (`?`) mark where values go. You pass the values separately as a tuple. Never paste values into
  the SQL string yourself.
* Each row comes back as a **tuple** by default. Set `con.row_factory = sqlite3.Row` to access columns by name.
* Changes happen inside a **transaction**. They become permanent only after `con.commit()`. `con.rollback()`
  discards everything since the last commit.
* Constraints (`PRIMARY KEY`, `UNIQUE`, `NOT NULL`, `CHECK`, foreign keys) are enforced by the database; violating one
  raises `sqlite3.IntegrityError`.

## Real-world analogy

A bank teller window. You (Python) hand the teller (the database) a filled-in form (the SQL with blanks) and,
separately, the values for the blanks (parameters). The teller never lets you write on their ledger directly - that
is why placeholders are safe. A transaction is like a money transfer slip: debit one account and credit the other
are stamped together at the end (commit), or the whole slip is torn up (rollback). Nobody ever sees the money
taken from one account but not yet added to the other.

## Code example

```python
import sqlite3

con = sqlite3.connect(":memory:")          # use a file name like "shop.db" to persist data
con.row_factory = sqlite3.Row               # rows behave like read-only dicts
con.execute("PRAGMA foreign_keys = ON")     # SQLite needs this to enforce foreign keys

con.executescript("""
CREATE TABLE customers (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
);
CREATE TABLE orders (
    id          INTEGER PRIMARY KEY,
    customer_id INTEGER NOT NULL REFERENCES customers(id),
    amount      REAL NOT NULL CHECK (amount > 0)
);
""")

# insert with placeholders; lastrowid gives the new primary key
cur = con.execute("INSERT INTO customers (name, email) VALUES (?, ?)", ("Rina", "rina@example.com"))
rina_id = cur.lastrowid
con.execute("INSERT INTO customers (name, email) VALUES (?, ?)", ("O'Brien", "ob@example.com"))
con.executemany(
    "INSERT INTO orders (customer_id, amount) VALUES (?, ?)",
    [(rina_id, 250.0), (rina_id, 99.5), (2, 40.0)],
)
con.commit()

# query with a JOIN and GROUP BY
sql = """
SELECT c.name, COUNT(o.id) AS n, SUM(o.amount) AS total
FROM customers c JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
ORDER BY total DESC
"""
for row in con.execute(sql):
    print(f"{row['name']:<8} orders={row['n']} total={row['total']:.2f}")

# a transaction that fails half-way is rolled back as a whole
try:
    with con:                                   # commit on success, rollback on exception
        con.execute("INSERT INTO orders (customer_id, amount) VALUES (?, ?)", (rina_id, 10.0))
        con.execute("INSERT INTO customers (name, email) VALUES (?, ?)", ("Dup", "rina@example.com"))
except sqlite3.IntegrityError as e:
    print("rolled back:", e)

print("orders now:", con.execute("SELECT COUNT(*) FROM orders").fetchone()[0])
one = con.execute("SELECT name FROM customers WHERE email = ?", ("ob@example.com",)).fetchone()
print(one["name"] if one else "not found")
con.close()
```

## Step-by-step walkthrough

1. `sqlite3.connect(":memory:")` creates a temporary database that disappears when the connection closes. A file
   name creates or opens a file instead.
2. `row_factory = sqlite3.Row` lets us write `row['name']`. `PRAGMA foreign_keys = ON` is needed per connection in
   SQLite; other databases enforce foreign keys always.
3. `executescript` runs several statements at once - handy for schema setup (but it does not accept parameters).
4. `INSERT ... VALUES (?, ?)` with a tuple. The name `O'Brien` contains a quote; with placeholders that is no
   problem at all. With string formatting it would break the SQL - or let an attacker inject their own SQL.
5. `executemany` runs one statement for every tuple in the list - much faster than a Python loop of `execute` calls.
6. `con.commit()` makes the inserts permanent. In Python 3.12+ you can also choose the new `autocommit` parameter of
   `connect()`; the classic default shown here starts a transaction implicitly before INSERT/UPDATE/DELETE.
7. Iterating over `con.execute(sql)` streams rows one by one. `fetchone()` returns a single row or `None`;
   `fetchall()` returns a list.
8. `with con:` wraps the two inserts in one transaction. The second violates `UNIQUE(email)`, raises
   `IntegrityError`, and the context manager rolls back **both** inserts - the order count stays at 3.
9. `con.close()` releases the database. `with con:` does **not** close it.

## Another worked example

The first example inserted and summarised data. A shop also has to **change** data safely: a sale must reduce the
stock and record the sale together, and it must never sell more than there is. The trick is to put the check inside
the `UPDATE` itself and then ask how many rows it changed.

```python
import sqlite3

con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE products (name TEXT PRIMARY KEY, stock INTEGER NOT NULL)")
con.execute("CREATE TABLE sales (product TEXT NOT NULL, qty INTEGER NOT NULL CHECK (qty > 0))")
con.execute("INSERT INTO products VALUES (?, ?)", ("keyboard", 5))
con.commit()


def sell(name, qty):
    try:
        with con:
            con.execute("INSERT INTO sales VALUES (?, ?)", (name, qty))
            cur = con.execute(
                "UPDATE products SET stock = stock - ? WHERE name = ? AND stock >= ?",
                (qty, name, qty),
            )
            if cur.rowcount == 0:
                raise ValueError("not enough stock")
        return "sold"
    except (ValueError, sqlite3.IntegrityError) as e:
        return f"refused: {e}"


print(sell("keyboard", 3))
print(sell("keyboard", 4))
print("stock:", con.execute("SELECT stock FROM products").fetchone()[0])
print("sales rows:", con.execute("SELECT COUNT(*) FROM sales").fetchone()[0])
con.close()
```

What is new here:

* `WHERE ... AND stock >= ?` checks and updates in **one statement**, so no other code can slip in between a
  separate `SELECT` and the `UPDATE`.
* `cur.rowcount` says how many rows changed. `0` is not an SQL error, so your code has to notice it.
* Raising inside `with con:` rolls back the whole block, including the sale row inserted just before.
* The output is `sold`, then `refused: not enough stock`, then `stock: 2` and `sales rows: 1` - the refused sale
  left no trace.

## Common mistakes

* **Building SQL with f-strings or `+`.** It breaks on quotes and opens the door to SQL injection. Use `?`.
* **Forgetting `commit()`.** Everything looks fine inside your program, but the data is gone after it exits (or other
  connections never see it).
* **Catching `IntegrityError` and carrying on as if nothing happened** - for example rolling back silently and
  losing earlier good rows, or counting a rejected row as saved.
* **`(value)` instead of `(value,)`** for a single parameter.
* **Using `SELECT *` and indexing by position**; a new column shifts every index. Name the columns or use
  `sqlite3.Row`.
* **Expecting `with con:` to close the connection.**
* **Placeholders for table or column names.** `?` only works for values; identifiers must come from a fixed
  allow-list in your code.

## Try it yourself

Three short drills. All of them run in the Playground with an in-memory database.

1. **First table.** Create `tasks(title TEXT, done INTEGER)`, insert three tasks with `executemany`, one of them
   done, and print the number that are not done. *Expected:* `2`.
2. **Safe search.** Add a task titled `Read O'Reilly book` with a `?` placeholder and find it again with `LIKE ?`
   and the parameter `"%O'R%"`. *Expected:* the full title is printed, with no SQL error.
3. **All or nothing.** Give `title` a `UNIQUE` constraint, then insert a new title and a duplicate inside one
   `with con:` block and catch `sqlite3.IntegrityError`. *Expected:* the row count is the same before and after.

After each drill, print the whole table once - seeing the rows is the quickest way to check your SQL.

## Mini assignment

Build a tiny contacts database: a `contacts` table with `id`, `name` and a `UNIQUE` `phone`. Write functions
`add_contact(con, name, phone) -> bool` (returns `False` on duplicate phone instead of crashing),
`search(con, text)` using `LIKE ?` with `f"%{text}%"` as the **parameter**, and `delete(con, contact_id)` which
reports whether a row was removed (`cursor.rowcount`). Test them in an in-memory database, then switch to a file and
confirm the data survives a restart only when you commit.

## Summary

* `sqlite3` gives you a full SQL database in the standard library; connect to a file or `":memory:"`.
* `execute(sql, params)` with `?` placeholders; `executemany` for batches; iterate or use `fetchone`/`fetchall`.
* `sqlite3.Row` gives named columns; constraints raise `IntegrityError`.
* Changes need `commit()`; `with con:` commits or rolls back a whole transaction but keeps the connection open.
* Next: how SQLite compares with **PostgreSQL**, the server database most Python web apps use in production.
