---
id: db-normalization
title: Normalisation - 1NF, 2NF, 3NF and BCNF
module: db-normalization
order: 1
difficulty: intermediate
minutes: 45
language: sql
prerequisites: [db-transactions]
objectives:
  - Recognise insert, update and delete anomalies in a badly designed table.
  - Apply the first, second and third normal forms step by step, and know what BCNF adds.
  - Use functional dependencies to decide which table a column belongs in.
  - Decide when deliberate denormalisation is justified.
challenges: [db-normalization-ch-flat-report, db-normalization-ch-identify-nf]
quiz:
  - type: choice
    question: A table has a column phone_numbers containing '01711..., 01812...'. Which normal form does it break?
    options: ["1NF", "2NF", "3NF", "BCNF"]
    answer: 0
    explanation: 1NF requires atomic values - one value per cell. Several phone numbers belong in a separate table with one row per number.
  - type: choice
    question: "enrollments(student_id, course_id, term, score, course_title) has the key (student_id, course_id, term). Why is course_title a problem?"
    options:
      - "It breaks 1NF because titles contain spaces"
      - "It depends only on course_id, part of the key - a partial dependency that breaks 2NF"
      - "It is a transitive dependency that breaks only BCNF"
      - "It is fine; titles never change"
    answer: 1
    explanation: course_title is determined by course_id alone. Storing it per enrolment repeats it and risks update anomalies. It belongs in courses.
  - type: choice
    question: "employees(id, name, department_id, department_location). Which normal form is violated?"
    options: ["1NF", "2NF", "3NF", "None"]
    answer: 2
    explanation: id -> department_id -> department_location is a transitive dependency. The location depends on the department, not directly on the employee, so it belongs in departments.
  - type: output
    question: In the school dataset, how many different values of teacher_id appear in courses (NULL not counted)?
    code: |
      SELECT COUNT(DISTINCT teacher_id) FROM courses;
    answer: "8"
    explanation: All 8 teachers teach at least one course, and Nasrin, Maya and Sadia teach two each. In a flat spreadsheet each teacher's name would be typed once per course row; in the normalised design it is stored once in teachers.
  - type: output
    question: What does this Python program print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE s (student TEXT, course TEXT, teacher TEXT)")
      db.execute("INSERT INTO s VALUES ('Rina', 'Math', 'Nasrin'), ('Sami', 'Math', 'Nasrin')")
      db.execute("UPDATE s SET teacher = 'Rafiq' WHERE student = 'Rina'")
      print(db.execute("SELECT COUNT(DISTINCT teacher) FROM s WHERE course = 'Math'").fetchone()[0])
    answer: "2"
    explanation: The teacher of Math is stored once per student. Updating only one copy leaves the table saying that Math has two teachers - an update anomaly. In a normalised design the teacher is stored once in a courses table.
  - type: choice
    question: "A single table stores (student, course, teacher). The only student enrolled in Physics leaves and the row is deleted, and now nobody knows who teaches Physics. What is this called?"
    options:
      - "A delete anomaly"
      - "A deadlock"
      - "A phantom read"
      - "A dirty read"
    answer: 0
    explanation: Deleting one fact (an enrolment) destroyed another fact (who teaches the course) because both lived in the same row. Separate tables remove the problem.
---

## Why it matters

A bad table design does not fail on day one. It fails slowly: a customer's address is changed in one row but not
in three others, a product cannot be added because it has no order yet, deleting the last enrolment of a course
also deletes the only record of who teaches it. These **anomalies** produce reports that disagree with each
other, and once data is inconsistent nobody knows which copy is true.

**Normalisation** is a set of simple tests that remove those risks by storing every fact **exactly once**. It is
how the school, shop and hr datasets in this academy were designed, and it is one of the first things a
reviewer checks in a schema.

## The simple explanation

Start from the spreadsheet the school office used before the database existed:

```text
 student      | city  | courses                 | teacher         | teacher_dept
 -------------+-------+-------------------------+-----------------+-------------
 Ayesha Khan  | Dhaka | MATH101, SCI101         | Nasrin, Maya    | Maths, Sci.
 Rahim Uddin  | Ctg   | MATH201                 | Rafiq Islam     | Mathematics
```

**Functional dependency**: "A determines B" (A -> B) if knowing A tells you exactly one B. `course_id -> title`,
`teacher_id -> department_id`, `student_id -> city`.

**1NF - atomic values, no repeating groups.** One value per cell, one row per fact. The `courses` cell above holds
a list, so split it: one row per student per course.

**2NF - no partial dependencies.** In a table whose key has several columns, every non-key column must depend on
the **whole** key. In `(student_id, course_id) -> score, title`, the title depends on `course_id` alone, so it
moves to a `courses` table.

**3NF - no transitive dependencies.** Non-key columns depend on the key, the whole key **and nothing but the key**.
`course_id -> teacher_id -> teacher_dept`: the department depends on the teacher, not the course, so it lives in
`teachers`.

**BCNF** tightens 3NF: every determinant (anything on the left of an arrow) must be a candidate key. Tables that
violate BCNF but satisfy 3NF are rare - usually they have two overlapping composite candidate keys.

The result is exactly the school schema:

```text
 departments(id, name)
 teachers(id, full_name, department_id -> departments, ...)
 students(id, first_name, last_name, city, ...)
 courses(id, code, title, department_id -> departments, teacher_id -> teachers)
 enrollments(student_id -> students, course_id -> courses, term, score)
             PRIMARY KEY (student_id, course_id, term)
```

## Real-world analogy

A family keeps the grandmother's phone number written on a sticky note in five different rooms. When she changes
her number, somebody updates three of the notes and forgets two - and now the family has two "true" numbers. The
normalised solution is one address book by the phone, and every other room just says "see the address book". That
pointer is a foreign key; the address book is the table where the fact lives once.

## Code example

The normalised tables can always rebuild the original spreadsheet with joins - nothing was lost:

```sql dataset=school
SELECT s.first_name || ' ' || s.last_name AS student,
       s.city,
       c.code,
       t.full_name AS teacher,
       d.name      AS teacher_dept
FROM enrollments e
JOIN students s     ON s.id = e.student_id
JOIN courses c      ON c.id = e.course_id
LEFT JOIN teachers t ON t.id = c.teacher_id
LEFT JOIN departments d ON d.id = t.department_id
WHERE s.id IN (1, 2)
ORDER BY student, c.code;
```

And the update anomaly disappears: renaming a teacher is one row, and every report sees it immediately.

```sql dataset=school
UPDATE teachers SET full_name = 'Dr. Maya Chowdhury' WHERE id = 3;

SELECT c.code, c.title, t.full_name
FROM courses c
JOIN teachers t ON t.id = c.teacher_id
WHERE t.id = 3;
```

## Step-by-step walkthrough

1. The spreadsheet had lists in cells (breaks 1NF) and repeated teacher and department names (breaks 2NF and 3NF).
2. Splitting the list into one row per enrolment gives 1NF. The natural key becomes `(student, course, term)`.
3. Everything that depends only on the student (name, city) moves to `students`; everything that depends only on
   the course (title, credits) moves to `courses`. That is 2NF: `enrollments` keeps only `score`, which needs the
   whole key.
4. The teacher's department depended on the teacher, not the course, so it moves to `teachers` - 3NF.
5. The first query joins five tables to recreate the spreadsheet rows for Ayesha and Rahim. Every value comes from
   exactly one place.
6. The second script updates one teacher row. Both courses Maya teaches show the new name - no copy was missed,
   because there are no copies.

## When to denormalise

Normalised designs are right for **transactional** systems (OLTP), where data changes constantly. For **reporting**
(data warehouses, dashboards), teams deliberately store redundant data - star schemas, summary tables, a
`order_total` column kept up to date by the application or a trigger - because reads vastly outnumber writes.
Denormalise only when you have measured a real read problem, and document who keeps the copies in sync.

Note that the shop's `order_items.unit_price` looks like a duplicate of `products.price` but is not: it records
the price **at the time of the order**, a different fact.

## Another worked example

A school canteen writes every order on one sheet. This time we do the decomposition **with SQL**: load the sheet,
read off the dependencies, split it into four tables with `SELECT DISTINCT`, and then rebuild it to prove that
nothing was lost.

The dependencies are `order_no -> ordered_on, phone`, `phone -> customer name`, `item -> price` and
`(order_no, item) -> qty`.

```sql dataset=school
CREATE TABLE order_sheet (
    order_no INTEGER, ordered_on TEXT, phone TEXT, customer TEXT,
    item TEXT, price INTEGER, qty INTEGER,
    PRIMARY KEY (order_no, item)
);
INSERT INTO order_sheet VALUES
 (1, '2025-05-01', '0171', 'Rina', 'Tea',     10, 2),
 (1, '2025-05-01', '0171', 'Rina', 'Singara', 15, 4),
 (2, '2025-05-02', '0182', 'Sami', 'Tea',     10, 1),
 (3, '2025-05-03', '0171', 'Rina', 'Tea',     10, 3);

CREATE TABLE c_customers AS SELECT DISTINCT phone, customer AS name FROM order_sheet;
CREATE TABLE c_items     AS SELECT DISTINCT item, price FROM order_sheet;
CREATE TABLE c_orders    AS SELECT DISTINCT order_no, ordered_on, phone FROM order_sheet;
CREATE TABLE c_lines     AS SELECT order_no, item, qty FROM order_sheet;

SELECT o.order_no, c.name, l.item, i.price, l.qty
FROM c_lines l
JOIN c_orders o    ON o.order_no = l.order_no
JOIN c_customers c ON c.phone = o.phone
JOIN c_items i     ON i.item = l.item
ORDER BY o.order_no, l.item;
```

What is new here:

* Each arrow's left side became the key of a table: `phone` for customers, `item` for items, `order_no` for
  orders, and `(order_no, item)` for the lines.
* `customer` depended on `order_no` only **through** `phone` - a transitive dependency, so it got its own table.
* The join returns the same `4` rows as the original sheet. A split that can be joined back without losing or
  inventing rows is called **lossless**.
* "Tea costs 10" is now stored once instead of three times. If the canteen must remember the price at the time of
  each order, a `unit_price` column belongs in `c_lines` as well.
* `CREATE TABLE ... AS SELECT` copies data but **not** keys or constraints. In a real migration you write the
  `CREATE TABLE` statements with keys first, then use `INSERT INTO ... SELECT DISTINCT`.

## Common mistakes

* **Storing lists in a column** (comma-separated ids, JSON arrays of foreign keys). You cannot join or constrain
  them properly.
* **Copying descriptive columns into child tables** "to save a join". Joins on keys are cheap; inconsistent data
  is expensive.
* **Over-normalising.** Splitting a person's first and last name into separate tables is not normalisation - it
  only adds joins.
* **Confusing "same value" with "same fact".** Historical prices, snapshot addresses on invoices and audit data
  are legitimately stored again.
* **Denormalising without a sync plan.** Every copy needs an owner and a way to stay correct.

## Try it yourself

Three short drills, from recognising a problem to testing a dependency with a query.

1. **Name the broken form.** `marks(student_id, subject, marks, student_name)` has the key
   `(student_id, subject)`. *Expected:* it breaks 2NF, because `student_name` depends on `student_id` alone; move
   it to a `students` table.
2. **Split a table.** `books(id, title, publisher_id, publisher_city)` has the key `id`. *Expected:* it breaks
   3NF; the result is `books(id, title, publisher_id)` and `publishers(id, city)`.
3. **Test a dependency.** In the `shop` dataset, does `product_id -> unit_price` hold in `order_items`? Group by
   `product_id` and keep the groups with more than one distinct `unit_price`. *Expected:* 3 rows, for products 1,
   5 and 7 - so the dependency does not hold, and `unit_price` rightly stays in `order_items`.

A dependency is a rule about the business, not just about today's data: a query can disprove it, but only the
business can confirm it.

## Mini assignment

A gym tracks everything in one sheet: `member_name, member_phone, plan_name, plan_price, trainer_name,
trainer_phone, session_date, session_room`. Write down the functional dependencies you can see, decompose the sheet
into 3NF tables with primary and foreign keys, write the `CREATE TABLE` statements, and finally write the `SELECT`
with joins that recreates the original sheet.

## Summary

* Normalisation stores each fact once to avoid insert, update and delete anomalies.
* 1NF: atomic values. 2NF: no dependency on part of a composite key. 3NF: no dependency through another non-key
  column. BCNF: every determinant is a candidate key.
* Joins rebuild the flat view whenever a report needs it.
* Denormalise deliberately for read-heavy reporting, never by accident.
* Next: **query optimisation** - making well-designed queries fast.
