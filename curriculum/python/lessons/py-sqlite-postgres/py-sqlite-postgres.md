---
id: py-sqlite-postgres
title: SQLite and PostgreSQL Fundamentals
module: py-sqlite-postgres
order: 1
difficulty: intermediate
minutes: 35
language: python
prerequisites: [py-sql]
objectives:
  - Compare SQLite (embedded) and PostgreSQL (client-server) and choose between them.
  - Connect to PostgreSQL with psycopg 3, using connection strings and environment variables.
  - Write portable code with placeholders (? vs %s), transactions and the DB-API pattern.
  - Use a repository function layer so the rest of the code does not care which database is used.
challenges: [py-sqlite-postgres-ch-parameterized-query]
quiz:
  - type: choice
    question: Which placeholder style does psycopg (PostgreSQL) use?
    options: ["?", "%s (or %(name)s for named parameters)", "$name", ":1 only"]
    answer: 1
    explanation: sqlite3 uses ? (qmark) and :name; psycopg uses %s and %(name)s - always passed as a separate argument, never with the % operator.
  - type: choice
    question: When is SQLite the better choice than PostgreSQL?
    options:
      - "A public web app with many concurrent writers"
      - "A desktop tool, test suite, prototype or small single-machine app with one writer at a time"
      - "When you need roles, replication and network access"
      - "Never"
    answer: 1
    explanation: SQLite is an embedded file database - zero setup, excellent for local and moderate workloads. Many concurrent writers and multi-server deployments call for PostgreSQL.
  - type: output
    question: What does this print?
    code: |
      import sqlite3
      con = sqlite3.connect(":memory:")
      con.execute("CREATE TABLE t (n INTEGER)")
      con.execute("INSERT INTO t VALUES (?)", ("42",))
      print(con.execute("SELECT typeof(n), n + 1 FROM t").fetchone())
    answer: "('integer', 43)"
    explanation: SQLite uses type affinity - the INTEGER column converts '42' to 42. PostgreSQL would also accept the literal, but it is strict about types in general and refuses many conversions SQLite allows.
  - type: choice
    question: Where should a database password for a production app come from?
    options:
      - "Hard-coded in settings.py"
      - "An environment variable or secret store, read at startup"
      - "A comment in the code"
      - "The Git repository README"
    answer: 1
    explanation: Configuration such as DATABASE_URL belongs in the environment, never in version control.
  - type: output
    question: What does this print?
    code: |
      import sqlite3
      con = sqlite3.connect(":memory:")
      con.execute("CREATE TABLE s (k TEXT PRIMARY KEY, v INTEGER)")
      sql = "INSERT INTO s VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = s.v + excluded.v"
      for key, value in [("tea", 2), ("milk", 1), ("tea", 5)]:
          con.execute(sql, (key, value))
      print(con.execute("SELECT k, v FROM s ORDER BY k").fetchall())
    answer: "[('milk', 1), ('tea', 7)]"
    explanation: The second tea row conflicts with the primary key, so the UPDATE part runs and adds 5 to the stored 2. excluded refers to the row that could not be inserted.
  - type: choice
    question: A user chooses the column to sort a product list by. How should the code build ORDER BY?
    options:
      - "Pass the column name as a ? or %s parameter"
      - "Look the choice up in a fixed allow-list of column names and put only that known string into the SQL"
      - "Concatenate whatever the user typed"
      - "Sorting by a user's choice is impossible with SQL"
    answer: 1
    explanation: Placeholders carry values, not identifiers. An allow-list keeps user text out of the SQL entirely.
  - type: choice
    question: Your tests pass on SQLite but the app runs on PostgreSQL. What is the most reliable way to catch dialect problems before release?
    options:
      - "Run the data-access tests in CI against a real PostgreSQL, for example in a Docker container"
      - "Read the code very carefully"
      - "Replace every query with SELECT *"
      - "Deploy and wait for bug reports"
    answer: 0
    explanation: SQLite accepts things PostgreSQL rejects, so only running against the real database proves the queries work there.
exercise:
  prompt: >
    Finish the `UserRepository` so `add` inserts with placeholders and returns the new id, and `find_by_email`
    returns the name or `None`. The rest of the program only talks to the repository. Expected output: `1`, `2`,
    `O'Neil`, `None`.
  language: python
  starter: |
    import sqlite3


    class UserRepository:
        def __init__(self, con):
            self.con = con
            con.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, name TEXT)")

        def add(self, email, name):
            return 0  # TODO

        def find_by_email(self, email):
            return "?"  # TODO


    repo = UserRepository(sqlite3.connect(":memory:"))
    print(repo.add("rina@example.com", "Rina"))
    print(repo.add("oneil@example.com", "O'Neil"))
    print(repo.find_by_email("oneil@example.com"))
    print(repo.find_by_email("nobody@example.com"))
  expectedOutput: |
    1
    2
    O'Neil
    None
  hint: In add, use with self.con - then cur = self.con.execute(...) and return cur.lastrowid. In find_by_email, fetchone() returns None when there is no row.
  solution: |
    import sqlite3


    class UserRepository:
        def __init__(self, con):
            self.con = con
            con.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT UNIQUE, name TEXT)")

        def add(self, email, name):
            with self.con:
                cur = self.con.execute("INSERT INTO users (email, name) VALUES (?, ?)", (email, name))
            return cur.lastrowid

        def find_by_email(self, email):
            row = self.con.execute("SELECT name FROM users WHERE email = ?", (email,)).fetchone()
            return row[0] if row else None


    repo = UserRepository(sqlite3.connect(":memory:"))
    print(repo.add("rina@example.com", "Rina"))
    print(repo.add("oneil@example.com", "O'Neil"))
    print(repo.find_by_email("oneil@example.com"))
    print(repo.find_by_email("nobody@example.com"))
---

## Why it matters

In tutorials, SQLite is everywhere because it needs no setup. In job postings, **PostgreSQL** is everywhere because
it is the most popular open-source database for production web applications - Django, FastAPI and Flask projects
deploy on it by default. A professional Python developer knows both: when SQLite is perfectly fine, when you must
move to PostgreSQL, and how to write data-access code that survives the move.

The good news: Python's database libraries follow a common standard (**DB-API 2.0**, PEP 249). Connections,
cursors, `execute`, `fetchone`, `commit` and `rollback` work the same way. The differences are in setup,
placeholder style, types and concurrency.

## The simple explanation

| | SQLite | PostgreSQL |
|---|---|---|
| Where it runs | inside your Python process; a single file | a separate server process, over the network |
| Setup | none (`import sqlite3`) | install/run the server (or Docker), create a user and database |
| Python driver | `sqlite3` (standard library) | `psycopg` 3 (`pip install "psycopg[binary]"`) |
| Placeholders | `?` and `:name` | `%s` and `%(name)s` |
| Types | flexible ("type affinity") | strict: `INTEGER`, `NUMERIC`, `TIMESTAMPTZ`, `JSONB`, `UUID`, arrays... |
| Concurrency | many readers, **one writer at a time** | many concurrent readers and writers |
| Users/permissions | none (file permissions) | roles, grants, row-level security |
| Typical use | tests, prototypes, desktop/mobile apps, small sites, data analysis | multi-user web apps, APIs, analytics |

Both speak SQL; most `SELECT`, `JOIN`, `GROUP BY` queries are identical. Watch for dialect differences such as
auto-increment (`INTEGER PRIMARY KEY` vs `GENERATED ALWAYS AS IDENTITY`), `RETURNING` (both support it now - SQLite
since 3.35), date functions and `ILIKE` (PostgreSQL only).

## Real-world analogy

SQLite is a notebook in your bag: always with you, nothing to set up, perfect for one person writing at a time.
PostgreSQL is the city library's records office: it runs on its own building, has staff (the server process), access
cards (roles) and many desks where dozens of people can update records simultaneously without tearing pages. You do
not build a records office for your shopping list, and you do not run a city on a pocket notebook.

## Code example

The same repository function against SQLite (runnable here):

```python
import sqlite3

SCHEMA = """
CREATE TABLE IF NOT EXISTS products (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL UNIQUE,
    price NUMERIC NOT NULL CHECK (price >= 0)
)
"""


def add_product(con, name: str, price: float) -> int:
    with con:                                            # one transaction
        cur = con.execute(
            "INSERT INTO products (name, price) VALUES (?, ?) RETURNING id",
            (name, price),
        )
        return cur.fetchone()[0]


def cheaper_than(con, limit: float) -> list[tuple[str, float]]:
    cur = con.execute("SELECT name, price FROM products WHERE price < ? ORDER BY price", (limit,))
    return cur.fetchall()


con = sqlite3.connect(":memory:")
con.execute(SCHEMA)
for name, price in [("Pen", 15), ("Notebook", 60), ("Bag", 900)]:
    print(name, "->", add_product(con, name, price))
print(cheaper_than(con, 100))
con.close()
```

And against PostgreSQL with psycopg 3 (needs a running server):

```python norun
# pip install "psycopg[binary]"
import os
import psycopg

# e.g. DATABASE_URL=postgresql://shop:secret@localhost:5432/shop
dsn = os.environ["DATABASE_URL"]

SCHEMA = """
CREATE TABLE IF NOT EXISTS products (
    id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name  TEXT NOT NULL UNIQUE,
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0)
)
"""

def add_product(conn, name: str, price: float) -> int:
    with conn.transaction():
        row = conn.execute(
            "INSERT INTO products (name, price) VALUES (%s, %s) RETURNING id",
            (name, price),
        ).fetchone()
        return row[0]

with psycopg.connect(dsn) as conn:          # psycopg 3: commits on success, closes at the end
    conn.execute(SCHEMA)
    print(add_product(conn, "Pen", 15))
    rows = conn.execute("SELECT name, price FROM products WHERE price < %s", (100,)).fetchall()
    print(rows)
```

Running PostgreSQL locally with Docker is a one-liner:

```bash norun
docker run --name shop-db -e POSTGRES_USER=shop -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=shop -p 5432:5432 -d postgres:17
psql postgresql://shop:secret@localhost:5432/shop -c "\dt"
```

## Step-by-step walkthrough

1. Both versions keep SQL in small functions (`add_product`, `cheaper_than`). The rest of the application calls these
   functions and never sees a cursor - switching databases touches only this layer.
2. SQLite `INTEGER PRIMARY KEY` auto-increments; PostgreSQL uses `GENERATED ALWAYS AS IDENTITY` (the modern
   replacement for `SERIAL`).
3. `RETURNING id` returns the new key in the same statement on both databases.
4. Placeholders: `?` for sqlite3, `%s` for psycopg. The values are passed as a **separate tuple** in both cases. Even
   though `%s` looks like Python string formatting, you must never use the `%` operator yourself.
5. Transactions: `with con:` in sqlite3, `with conn.transaction():` in psycopg 3. In psycopg 3, `with
   psycopg.connect(...) as conn:` also commits at the end and closes the connection (sqlite3's does not close).
6. The connection string comes from the `DATABASE_URL` environment variable, not from the code. Locally you set it in
   a `.env` file that Git ignores.
7. `NUMERIC(10, 2)` stores money exactly in PostgreSQL; in Python, psycopg returns it as `decimal.Decimal`.

Bigger projects often use an ORM such as **SQLAlchemy** or the **Django ORM**, which generate the right SQL dialect
for you - but they are built on exactly these drivers, and you still need to read the SQL they produce.

## Another worked example

The first example only added new products. A real price import meets products that **already exist**, and a list
page lets the user pick the sort order. Both are solved here in a way that runs on SQLite and, with `%s` instead of
`?`, on PostgreSQL too.

```python
import sqlite3

UPSERT = """
INSERT INTO products (name, price) VALUES (?, ?)
ON CONFLICT (name) DO UPDATE SET price = excluded.price
"""
SORT_COLUMNS = {"name": "name", "price": "price"}


def import_prices(con, rows):
    with con:
        con.executemany(UPSERT, rows)


def list_products(con, sort_by="name"):
    order = SORT_COLUMNS.get(sort_by, "name")      # only known strings reach the SQL
    return con.execute(f"SELECT name, price FROM products ORDER BY {order}").fetchall()


con = sqlite3.connect(":memory:")
con.execute("CREATE TABLE products (name TEXT PRIMARY KEY, price INTEGER NOT NULL)")
import_prices(con, [("Pen", 15), ("Bag", 900)])
import_prices(con, [("Pen", 20), ("Notebook", 60)])
print(list_products(con))
print(list_products(con, "price"))
print(list_products(con, "price; DROP TABLE products"))
con.close()
```

What is new here:

* `ON CONFLICT (name) DO UPDATE` is an **upsert**: insert a new row, or update the one with the same name.
  `excluded` means the row that was about to be inserted. SQLite and PostgreSQL share this syntax.
* The whole import runs in one transaction, so a bad row in the middle leaves the old prices untouched.
* `ORDER BY` cannot take a placeholder, so the user's choice is only a **key** into `SORT_COLUMNS`. The f-string
  receives text that you wrote, never text the user typed.
* The output is `[('Bag', 900), ('Notebook', 60), ('Pen', 20)]` (by name), then `[('Pen', 20), ('Notebook', 60),
  ('Bag', 900)]` (by price, cheapest first). The hostile third call safely falls back to name order and prints the
  first list again. There are still three products, and `Pen` has its new price `20`.

## Common mistakes

* **Testing on SQLite, deploying on PostgreSQL** and discovering type or dialect differences in production. Run at
  least CI tests against the real database (Docker makes this easy).
* **Using `%` or f-strings with psycopg**: `execute("... %s" % name)` is SQL injection again. Pass parameters.
* **Mixing placeholder styles** - `?` in psycopg or `%s` in sqlite3 gives syntax errors.
* **Hard-coding credentials** in code or committing `.env`.
* **Opening a new connection per query** in a web app. Use a connection pool (`psycopg_pool`) or the framework's.
* **Many writers on one SQLite file** - you get `database is locked` errors. That is the signal to move to PostgreSQL
  (or enable WAL mode for moderate workloads).

## Try it yourself

Three short drills. The first two run in the Playground; the third needs Docker or a local PostgreSQL.

1. **Count the rows.** Upsert `("Pen", 15)` three times into a table where `name` is the primary key. *Expected:* the
   table holds `1` row.
2. **See flexible types.** Insert the text `"abc"` into an `INTEGER` column of an in-memory SQLite table and select
   `typeof()` of it. *Expected:* `text` - SQLite stores it anyway.
3. **Ask PostgreSQL the same.** Create a table with an `INTEGER` column in PostgreSQL and insert `'abc'`.
   *Expected:* an error that says `invalid input syntax for type integer`.

Write down each difference you meet; that list is your porting checklist.

## Mini assignment

Write a `products_repo.py` with `create_schema`, `add_product`, `update_price` and `cheaper_than` against sqlite3 and
a `main.py` that only imports those functions. If you can, start PostgreSQL in Docker, copy the module to
`products_repo_pg.py`, switch to psycopg and `%s` placeholders, and make `main.py` choose the module based on an
environment variable `DB=sqlite|postgres`. List every line you had to change - that list is the real difference
between the two databases for your project.

## Summary

* SQLite is embedded, file-based and setup-free; PostgreSQL is a client-server database for concurrent,
  multi-user production systems.
* Both follow DB-API: `connect`, `execute`, `fetch*`, `commit`/`rollback`. sqlite3 uses `?`, psycopg uses `%s`.
* Always pass values as parameters, keep credentials in environment variables, and isolate SQL in a small
  repository layer.
* Next: how programs talk to each other over the network - **HTTP and APIs**.
