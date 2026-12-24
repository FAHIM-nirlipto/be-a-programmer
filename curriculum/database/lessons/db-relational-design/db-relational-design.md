---
id: db-relational-design
title: Designing Tables and Relationships
module: db-relational-design
order: 1
difficulty: beginner
minutes: 35
language: sql
prerequisites: [db-fundamentals]
objectives:
  - Turn a written business description into entities, attributes and relationships.
  - Recognise one-to-one, one-to-many and many-to-many relationships.
  - Model a many-to-many relationship with a junction table and a composite key.
  - Choose surrogate or natural keys and sensible column types.
challenges: [db-relational-design-ch-junction-table, db-relational-design-ch-cardinality]
quiz:
  - type: choice
    question: A student takes many courses and a course has many students. How is this stored?
    options:
      - "A course_ids column in students holding a comma-separated list"
      - "A student_id column in courses"
      - "A third (junction) table such as enrollments with student_id and course_id"
      - "It cannot be stored in a relational database"
    answer: 2
    explanation: Many-to-many relationships always need a junction table whose rows pair one student with one course.
  - type: choice
    question: In the shop dataset, what is the relationship between customers and orders?
    options: ["one-to-one", "one-to-many", "many-to-many", "no relationship"]
    answer: 1
    explanation: One customer can place many orders, but each order belongs to exactly one customer (orders.customer_id).
  - type: output
    question: In the school dataset, how many rows does this return?
    code: |
      SELECT course_id FROM enrollments WHERE student_id = 4;
    answer: "4"
    explanation: Student 4 (Karim) has four enrolment rows - courses 3, 5, 10 and 9. Each row of the junction table is one student-course-term pairing.
  - type: choice
    question: Why does order_items store unit_price when products already has price?
    options:
      - "It is a mistake - it should be removed"
      - "To record the price at the moment of the order, which must not change when the catalogue price changes"
      - "Because SQLite cannot join tables"
      - "To make the table bigger"
    answer: 1
    explanation: This is a deliberate historical fact. Order 3 paid 5200 for a keyboard that now costs 5400. Copying the price is not duplication, it is a different fact.
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE e (student INTEGER, course INTEGER, PRIMARY KEY (student, course))")
      db.execute("INSERT OR IGNORE INTO e VALUES (1, 1), (1, 2), (1, 1), (2, 1)")
      print(db.execute("SELECT COUNT(*) FROM e").fetchone()[0])
    answer: "3"
    explanation: The composite primary key makes each (student, course) pair unique. The repeated pair (1, 1) is skipped by OR IGNORE, while (1, 2) and (2, 1) are different pairs, so three rows remain.
  - type: choice
    question: "Each user may have at most one profile. How does the database itself enforce this one-to-one rule?"
    options:
      - "A user_id foreign key in profiles that is also declared UNIQUE"
      - "A user_id foreign key in profiles with no other constraint"
      - "A comma-separated profile list in users"
      - "A junction table with a composite key over user_id and profile_id only"
    answer: 0
    explanation: A plain foreign key allows many profiles to point at the same user. UNIQUE removes that possibility. A junction table keyed on the pair would still let one user be paired with several profiles.
exercise:
  prompt: >
    The program models authors and books, but a book can have several authors and an author several books.
    Create the missing junction table `book_authors` with columns `book_id` and `author_id` (both foreign keys,
    composite primary key), so that the final query prints `2` - the number of authors of book 1.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    db.execute("CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL)")
    db.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL)")
    # TODO: create the book_authors junction table here

    db.execute("INSERT INTO authors VALUES (1, 'Hunt'), (2, 'Thomas'), (3, 'Fowler')")
    db.execute("INSERT INTO books VALUES (1, 'The Pragmatic Programmer'), (2, 'Refactoring')")
    try:
        db.execute("INSERT INTO book_authors VALUES (1, 1), (1, 2), (2, 3)")
        print(db.execute("SELECT COUNT(*) FROM book_authors WHERE book_id = 1").fetchone()[0])
    except sqlite3.Error as e:
        print("error:", e)
  expectedOutput: "2"
  hint: CREATE TABLE book_authors (book_id INTEGER NOT NULL REFERENCES books(id), author_id ..., PRIMARY KEY (book_id, author_id))
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    db.execute("CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL)")
    db.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL)")
    db.execute("""
        CREATE TABLE book_authors (
            book_id   INTEGER NOT NULL REFERENCES books(id),
            author_id INTEGER NOT NULL REFERENCES authors(id),
            PRIMARY KEY (book_id, author_id)
        )""")

    db.execute("INSERT INTO authors VALUES (1, 'Hunt'), (2, 'Thomas'), (3, 'Fowler')")
    db.execute("INSERT INTO books VALUES (1, 'The Pragmatic Programmer'), (2, 'Refactoring')")
    try:
        db.execute("INSERT INTO book_authors VALUES (1, 1), (1, 2), (2, 3)")
        print(db.execute("SELECT COUNT(*) FROM book_authors WHERE book_id = 1").fetchone()[0])
    except sqlite3.Error as e:
        print("error:", e)
---

## Why it matters

A schema is the foundation a whole application is built on. Code can be refactored in an afternoon; a badly
designed table that already holds three years of production data can take months to fix, because every report,
API and integration depends on it. Good design makes queries short and obvious. Bad design makes every query a
puzzle and lets wrong data sneak in.

## The simple explanation

Designing a relational schema is a translation job: from a business description in plain words into tables.

1. **Find the entities** - the nouns that the business keeps a list of: *customer, product, order, payment*.
   Each entity becomes a table.
2. **Find the attributes** - the facts about each entity: a customer has a *name, email, city*. Each becomes a
   column with a type (`INTEGER`, `TEXT`, `REAL`, a date stored as ISO text in SQLite).
3. **Choose a key** - how do we tell two rows apart? Usually a **surrogate key**: a meaningless number such as
   `id INTEGER PRIMARY KEY`. A **natural key** is a real-world value such as a product `sku` or an email; keep it
   too, with a `UNIQUE` constraint, but do not make other tables depend on it, because real-world values change.
4. **Find the relationships** - the verbs: a customer *places* orders. Decide the **cardinality**:
   * **one-to-many (1:N)** - one customer, many orders. Put a foreign key on the *many* side:
     `orders.customer_id`.
   * **many-to-many (M:N)** - an order contains many products and a product appears in many orders. Create a
     **junction table** (`order_items`) holding both foreign keys, usually with a **composite primary key**
     `(order_id, product_id)`. The junction table is also the natural home for facts about the pairing itself:
     `quantity`, `unit_price`.
   * **one-to-one (1:1)** - rare; for example a user and a user_profile. Use a foreign key that is also `UNIQUE`.
5. **Mark optional vs required** - `NOT NULL` for facts that must exist, nullable for facts that may be unknown
   (like `courses.teacher_id` when no teacher is assigned yet).

## Real-world analogy

Think of a wedding. Guests are one list, tables are another. Each guest sits at exactly one table, a table holds
many guests - one-to-many, so you write the table number next to each guest's name. But dishes and guests are
many-to-many: each guest eats several dishes and each dish is eaten by many guests. You would never write "chicken,
rice, dessert" in a single box on the guest card; the caterer keeps a separate *order sheet* with one line per
guest-and-dish pair, plus the quantity. That order sheet is the junction table.

## Visual explanation

The `shop` dataset as an entity-relationship sketch (`1` and `N` show cardinality):

```text
 categories 1 ----< N products N >----< N orders N >---- 1 customers
                         |                  |
                         +--- order_items --+      (junction: order_id + product_id,
                                                    quantity, unit_price)
                                            orders 1 ----< N payments
```

## Code example

A many-to-many relationship in action: which courses does each student take? The junction table `enrollments`
connects `students` and `courses`.

```sql dataset=school
SELECT s.first_name, c.code, e.term, e.score
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses  c ON c.id = e.course_id
WHERE s.id IN (1, 2)
ORDER BY s.first_name, c.code;
```

Design a brand new mini-schema and test it - DDL runs in the playground too:

```sql dataset=shop
CREATE TABLE suppliers (
    id     INTEGER PRIMARY KEY,
    name   TEXT NOT NULL,
    phone  TEXT UNIQUE
);
CREATE TABLE product_suppliers (
    product_id   INTEGER NOT NULL REFERENCES products(id),
    supplier_id  INTEGER NOT NULL REFERENCES suppliers(id),
    cost_price   REAL NOT NULL CHECK (cost_price >= 0),
    PRIMARY KEY (product_id, supplier_id)
);
INSERT INTO suppliers (id, name, phone) VALUES (1, 'Dhaka Paper Co', '01700000001'), (2, 'TechImport BD', '01700000002');
INSERT INTO product_suppliers VALUES (8, 1, 110.0), (9, 1, 70.0), (4, 2, 800.0), (5, 2, 4100.0);

SELECT p.name AS product, s.name AS supplier, ps.cost_price, p.price - ps.cost_price AS margin
FROM product_suppliers ps
JOIN products p  ON p.id = ps.product_id
JOIN suppliers s ON s.id = ps.supplier_id
ORDER BY margin DESC;
```

## Step-by-step walkthrough

1. `enrollments` has no `id` column. Its primary key is `(student_id, course_id, term)`: a student may take the
   same course again in another term, but not twice in the same term.
2. The first query starts from the junction table and joins out to both sides. You will study `JOIN` in detail
   two modules from now; for now notice that the junction table is the bridge.
3. In the second example `suppliers` gets a surrogate key `id` and a natural key `phone` protected by `UNIQUE`.
4. `product_suppliers` is the junction table for "a product can come from several suppliers and a supplier sells
   several products". The composite primary key stops the same pair being stored twice.
5. `cost_price` describes the *pair*, not the product or the supplier alone, so it belongs in the junction table.
6. `p.price - ps.cost_price AS margin` computes a value at query time. Do not store values you can calculate.

## Another worked example

The first example used a many-to-many relationship. A small library needs the other two kinds: every member has
exactly one library card (**one-to-one**), and a member borrows many times (**one-to-many**). This program builds
those tables and then tries to break the rules, to show that the schema itself refuses bad data.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("PRAGMA foreign_keys = ON")
db.execute("CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT NOT NULL)")
db.execute("""CREATE TABLE cards (
    card_no   TEXT PRIMARY KEY,
    member_id INTEGER NOT NULL UNIQUE REFERENCES members(id))""")
db.execute("""CREATE TABLE loans (
    id          INTEGER PRIMARY KEY,
    member_id   INTEGER NOT NULL REFERENCES members(id),
    copy_code   TEXT NOT NULL,
    returned_on TEXT)""")

db.execute("INSERT INTO members VALUES (1, 'Rina'), (2, 'Sumon')")
db.execute("INSERT INTO cards VALUES ('C-100', 1)")
db.execute("INSERT INTO loans (member_id, copy_code) VALUES (1, 'BK7-1'), (1, 'BK9-2')")

attempts = [
    ("second card for Rina", "INSERT INTO cards VALUES ('C-101', 1)"),
    ("loan for member 9", "INSERT INTO loans (member_id, copy_code) VALUES (9, 'BK1-1')"),
    ("delete Rina", "DELETE FROM members WHERE id = 1"),
    ("delete Sumon", "DELETE FROM members WHERE id = 2"),
]
for label, sql in attempts:
    try:
        db.execute(sql)
        print(label, "-> allowed")
    except sqlite3.IntegrityError as e:
        print(label, "-> refused:", e)
```

What is new here:

* `UNIQUE` on `cards.member_id` turns an ordinary foreign key into one-to-one. The first line printed is
  `second card for Rina -> refused: UNIQUE constraint failed: cards.member_id`.
* A foreign key protects both directions. A loan for a member who does not exist is refused, and Rina cannot be
  deleted while her card and loans still point to her. Both print `refused: FOREIGN KEY constraint failed`.
* Sumon has no card and no loans, so nothing depends on him: the last line is `delete Sumon -> allowed`.
* `returned_on` has no `NOT NULL`: NULL means "the book is still out". The column is optional on purpose.
* SQLite checks foreign keys only after `PRAGMA foreign_keys = ON`. Most other database systems always check them.

## Common mistakes

* **Comma-separated lists in a column** (`tags = 'red,blue'`). You cannot join, index or constrain them. Use a
  child or junction table.
* **Foreign key on the wrong side.** In one-to-many the key goes on the *many* side. A `customers.order_id` column
  could only ever hold one order.
* **Numbered columns** such as `phone1, phone2, phone3`. The day someone has four numbers the design breaks; use a
  `phones` child table.
* **Using a natural key that changes** (an email, a phone number) as the primary key other tables point to.
* **Storing derived values** like `age` (compute it from `birth_date`) or an order total that can drift out of sync
  with its items.
* **Wrong types**: prices as `TEXT`, dates in mixed formats. In SQLite store dates as ISO-8601 text
  (`2025-03-01`) so they sort correctly.

## Try it yourself

Three drills, from reading a relationship to designing one.

1. **Read a junction table.** Using the `shop` dataset, select all rows of `order_items` for order 8.
   *Expected:* `3` rows, for products 2, 3 and 9.
2. **Build one.** In the `shop` dataset, create `tags` and `product_tags` with a composite primary key, add two tags,
   give both to product 8, then insert one of the same pairs again. *Expected:* the last statement fails with a
   `UNIQUE constraint failed` error.
3. **Design on paper.** A cinema shows movies in halls at certain times, and sells tickets for numbered seats.
   *Expected:* four tables (`movies`, `halls`, `shows`, `tickets`); `shows` holds two foreign keys, and `tickets`
   has `UNIQUE (show_id, seat_no)` so that a seat cannot be sold twice.

For every relationship, say it aloud in both directions ("one hall has many shows, one show is in one hall"). The
sentence tells you where the foreign key goes.

## Mini assignment

A small clinic wants a database. Doctors have a name and a speciality. Patients have a name, phone and birth
date. A patient books appointments with a doctor at a date and time; an appointment can produce several
prescriptions, each for one medicine with a dose. Medicines have a name and a stock count.

Write down the entities, their keys, and every relationship with its cardinality. Then write the `CREATE TABLE`
statements, run them in the playground (any dataset), insert two rows per table and query them back.

## Summary

* Entities become tables, attributes become columns, relationships become foreign keys.
* One-to-many: foreign key on the many side. Many-to-many: a junction table with a composite key.
* Prefer surrogate primary keys; keep natural keys unique.
* Facts about a relationship (quantity, score, price at the time) live in the junction table.
* Next you will query these tables with SQL `SELECT`.
