---
id: db-fundamentals
title: What a Database Really Is
module: db-fundamentals
order: 1
difficulty: beginner
minutes: 30
language: sql
prerequisites: []
objectives:
  - Explain what a database and a DBMS are and why applications do not just use files.
  - Use the words table, row, column, primary key and foreign key correctly.
  - Read a table definition (CREATE TABLE) and say what each line promises.
  - Run your first SELECT and COUNT queries against a real dataset.
challenges: [db-fundamentals-ch-count-rows, db-fundamentals-ch-table-vocabulary]
quiz:
  - type: choice
    question: In the school dataset, what is one row of the students table?
    options:
      - "All the first names of every student"
      - "Everything the school stores about one single student"
      - "The definition of the students table"
      - "A list of every table in the database"
    answer: 1
    explanation: A row (also called a record or tuple) describes one thing - here one student. A column holds one attribute for every row.
  - type: output
    question: In the school dataset, what does this query return?
    code: |
      SELECT COUNT(*) FROM departments;
    answer: "5"
    explanation: The departments table has five rows - Mathematics, Science, Languages, Computing and Arts. COUNT(*) counts rows.
  - type: choice
    question: Why does the teachers table store department_id instead of the department name?
    options:
      - "Numbers are always faster to type"
      - "SQLite cannot store text in a teachers table"
      - "It points to exactly one row in departments, so the name is stored once and can be changed in one place"
      - "Because primary keys must be numbers in every database"
    answer: 2
    explanation: department_id is a foreign key. The name lives once in departments; every teacher just references it. Renaming a department is then a one-row change.
  - type: choice
    question: Which statement about a primary key is true?
    options:
      - "Two rows may share the same primary key if they are in different cities"
      - "It uniquely identifies each row and is never NULL"
      - "It must be the first column of the table"
      - "A table can have as many primary keys as it likes"
    answer: 1
    explanation: A primary key is unique and not null. A table has exactly one primary key, though that key may span several columns (a composite key).
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT)")
      db.execute("INSERT INTO t (name) VALUES ('a'), ('b'), ('c')")
      print(db.execute("SELECT MAX(id) FROM t").fetchone()[0])
    answer: "3"
    explanation: An INTEGER PRIMARY KEY column in SQLite is filled in automatically with 1, 2, 3... when you do not give a value.
exercise:
  prompt: >
    The program builds a tiny in-memory library database. It should print how many books are in the table,
    but it prints 0 because the books are never inserted. Add the INSERT statement for the three books listed in the
    comment so the program prints `3`.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, year INTEGER)")
    # TODO: insert 'Clean Code' (2008), 'The Pragmatic Programmer' (1999), 'Refactoring' (1999)

    count = db.execute("SELECT COUNT(*) FROM books").fetchone()[0]
    print(count)
  expectedOutput: "3"
  hint: Use db.execute("INSERT INTO books (title, year) VALUES (...), (...), (...)") - the id fills itself in.
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, year INTEGER)")
    db.execute(
        "INSERT INTO books (title, year) VALUES "
        "('Clean Code', 2008), ('The Pragmatic Programmer', 1999), ('Refactoring', 1999)"
    )

    count = db.execute("SELECT COUNT(*) FROM books").fetchone()[0]
    print(count)
---

## Why it matters

Your bank balance, the products in an online shop, the marks on your exam results, the messages in a chat app -
all of them live in a **database**. When an application restarts, crashes or runs on twenty servers at once, the
database is the one place where the truth survives. Developers who understand databases write applications that
are correct under pressure; developers who treat the database as a black box ship bugs that lose money.

Almost every job advert for a backend, full-stack, data or QA role lists SQL. It is one of the few skills that has
stayed valuable for more than forty years, and it will still matter long after today's favourite framework is gone.

## The simple explanation

A **database** is an organised collection of data that a program can store, search and change safely. The software
that manages it is the **DBMS** (database management system): SQLite, PostgreSQL, Oracle Database, MySQL and SQL
Server are all DBMSs.

Why not just write a text file? Because a file cannot answer "which customers in Dhaka spent more than 5000 taka
last month?" quickly, cannot stop two people from overwriting each other's changes, and cannot refuse a broken
value such as a negative price. A DBMS does all of that for you.

In a **relational** database the data is kept in **tables**:

| Word | Meaning | School example |
|---|---|---|
| table (relation) | a set of things of one kind | `students` |
| row (record, tuple) | one thing | the student Ayesha Khan |
| column (attribute, field) | one fact about every thing | `city` |
| primary key (PK) | the column(s) that identify a row uniquely | `students.id` |
| foreign key (FK) | a column that points to a primary key in another table | `teachers.department_id` |
| schema | the set of table definitions | the whole `CREATE TABLE` script |

You talk to a relational DBMS in **SQL** (Structured Query Language). SQL is *declarative*: you describe the
result you want, and the DBMS decides how to fetch it.

## Real-world analogy

Picture the office of a school. There is a cabinet of **student cards**, one card per student, each with the same
printed boxes: name, birth date, city, grade. The cabinet is a *table*, each card is a *row*, each printed box is a
*column*. Every card has a unique roll number written in the corner - that is the *primary key*.

The teachers' cabinet does not copy the whole department description onto each teacher's card. It just writes
"Department 2". If you want to know what department 2 is, you look it up in the departments cabinet. That
"Department 2" note is a *foreign key*. The school secretary who keeps everything tidy, refuses cards with a
missing name and stops two clerks from editing the same card at once is the *DBMS*.

## Visual explanation

```text
 departments                     teachers
 +----+-------------+            +----+----------------+---------------+
 | id | name        |            | id | full_name      | department_id |
 +----+-------------+            +----+----------------+---------------+
 |  1 | Mathematics | <----------|  1 | Nasrin Akter   |       1       |
 |  2 | Science     | <---+      |  3 | Maya Chowdhury |       2       |
 |  4 | Computing   |     +------|  4 | Tanvir Hasan   |       2       |
 +----+-------------+            +----+----------------+---------------+
   ^ primary key                   ^ primary key          ^ foreign key
```

## Code example

The `school` dataset is loaded into a fresh database every time you press **Run**, so you cannot break anything.

```sql dataset=school
-- 1. look at a few rows of a table
SELECT id, first_name, last_name, city, grade
FROM students
LIMIT 5;

-- 2. how many rows does each table have?
SELECT 'students' AS table_name, COUNT(*) AS row_count FROM students
UNION ALL SELECT 'teachers', COUNT(*) FROM teachers
UNION ALL SELECT 'courses', COUNT(*) FROM courses
UNION ALL SELECT 'enrollments', COUNT(*) FROM enrollments;
```

And this asks SQLite to describe its own schema - every DBMS keeps a catalogue of its tables:

```sql dataset=shop
SELECT name, type
FROM sqlite_schema
WHERE type = 'table'
ORDER BY name;
```

## Step-by-step walkthrough

1. `SELECT id, first_name, ... FROM students` asks for five named columns from the `students` table. The order
   of the columns in the result follows the order you wrote them.
2. `LIMIT 5` keeps only the first five rows. Without `ORDER BY` the database is free to return *any* five rows -
   SQLite usually returns them in primary-key order, but you must never rely on that.
3. `COUNT(*)` is an **aggregate function**: it turns many rows into one number, the number of rows.
4. `'students' AS table_name` is a literal text value given a column name with `AS` (an *alias*).
5. `UNION ALL` glues the results of several queries together, one under the other. Each query must return the
   same number of columns.
6. The comment lines starting with `--` are ignored by SQL. Use them generously.
7. In the second example `sqlite_schema` is SQLite's catalogue table. Oracle has `USER_TABLES`, PostgreSQL has
   `information_schema.tables` - same idea, different name.

## Common mistakes

* **Thinking a table has an order.** A table is a *set* of rows. Results come back in a predictable order only
  when you write `ORDER BY`.
* **Storing many values in one column.** A column `courses = 'MATH101, CS101'` is impossible to search or join
  properly. One fact per column, one row per thing - you will learn the rules in the Normalization module.
* **Using names as identifiers.** Two students can both be called "Rahim Uddin". Use a primary key such as `id`
  to identify rows, never a name.
* **Confusing the database with the DBMS.** "SQLite" is the software; `school.db` (or here the in-memory copy) is
  the database it manages.
* **Forgetting that SQL keywords are case-insensitive but data is not always.** `select` and `SELECT` are the same;
  `'dhaka'` and `'Dhaka'` are different values.

## Mini assignment

Open the SQL playground with the `hr` dataset and answer, using only `SELECT` and `COUNT(*)`:

1. How many employees, jobs, projects and departments are there?
2. Which column in `employees` is a foreign key to `employees` itself? (Read the `CREATE TABLE` in
   `datasets/sql/hr.sql`.) What real-world relationship does it describe?
3. Write down, in one sentence each, what one row of `assignments` means and what its primary key is.

## Summary

* A database stores data safely; a DBMS (SQLite, Oracle, PostgreSQL...) manages it and answers queries.
* Relational data lives in tables made of rows and columns.
* A primary key identifies each row; a foreign key points to a row in another (or the same) table.
* SQL is declarative: describe the result, let the DBMS find the fastest way.
* Next you will learn how to design tables and relationships from a plain-language description.
