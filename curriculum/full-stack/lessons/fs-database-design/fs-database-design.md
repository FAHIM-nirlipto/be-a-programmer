---
id: fs-database-design
title: "Designing Tables: Entities, Keys and Relationships"
module: fs-database-design
order: 1
difficulty: intermediate
minutes: 45
language: sql
prerequisites: [fs-backend-framework-di]
objectives:
  - Turn a feature description into entities, attributes and relationships.
  - Choose primary keys (surrogate, natural, composite) and enforce relationships with foreign keys.
  - Model one-to-many with a foreign key column and many-to-many with a join table.
  - Use NOT NULL, UNIQUE and CHECK constraints so the database protects its own data.
challenges: [fs-database-design-ch-tags-join-table, fs-database-design-ch-spot-the-violation]
quiz:
  - type: choice
    question: A student can join many clubs and a club has many students. How do you model this?
    options:
      - "Add a club_id column to students"
      - "Add a student_ids text column with comma-separated ids to clubs"
      - "Create a join table club_members(club_id, student_id) with a foreign key to each side"
      - "Copy the student columns into the clubs table"
    answer: 2
    explanation: Many-to-many needs a third table whose rows are the links. One club_id column would allow only one club per student; a comma list cannot be joined, indexed or protected by foreign keys.
  - type: choice
    question: In a one-to-many relationship "a customer places many orders", where does the foreign key go?
    options: ["customers.order_id", "orders.customer_id", "In both tables", "In a separate join table"]
    answer: 1
    explanation: The foreign key lives on the "many" side. Each order row points at exactly one customer.
  - type: choice
    question: Why do many teams prefer a surrogate key (an auto-generated id) over using the email as the primary key of users?
    options:
      - "Emails cannot be stored in databases"
      - "Emails can change, and every foreign key pointing at the user would have to change with them"
      - "Surrogate keys are always shorter text"
      - "Primary keys must be numbers by law"
    answer: 1
    explanation: A primary key should never change. Keep the email as a UNIQUE column - you still get the uniqueness guarantee without using it as the identity.
  - type: output
    question: "The enrollments table has PRIMARY KEY (student_id, course_id, term). Student 3 already has a row for course 1 in 2025-T1. What is printed after running this in Python with sqlite3? (The INSERT repeats exactly that combination.)"
    code: |
      try:
          db.execute("INSERT INTO enrollments (student_id, course_id, term) VALUES (3, 1, '2025-T1')")
          print("inserted")
      except sqlite3.IntegrityError as e:
          print("rejected:", e)
    answer: "rejected: UNIQUE constraint failed: enrollments.student_id, enrollments.course_id, enrollments.term"
    explanation: A composite primary key makes the combination unique. The database, not your application code, guarantees that a student cannot be enrolled twice in the same course in the same term.
  - type: output
    question: A join table has a composite primary key. What does this print?
    code: |
      import sqlite3
      db = sqlite3.connect(":memory:")
      db.execute("CREATE TABLE likes (user_id INTEGER, post_id INTEGER, PRIMARY KEY (user_id, post_id))")
      for pair in [(1, 10), (1, 11), (1, 10), (2, 10)]:
          db.execute("INSERT OR IGNORE INTO likes VALUES (?, ?)", pair)
      print(db.execute("SELECT COUNT(*) FROM likes").fetchone()[0])
    answer: "3"
    explanation: The pair (1, 10) arrives twice. The composite key allows each pair once, and OR IGNORE silently skips the repeat, so 3 rows remain.
  - type: choice
    question: "A hospital system records that a patient can see the same doctor many times, each visit with its own date and diagnosis. Which design fits?"
    options:
      - "patients.doctor_id"
      - "An appointments table with its own id, patient_id, doctor_id, visit_at and diagnosis"
      - "A join table with PRIMARY KEY (patient_id, doctor_id)"
      - "A diagnosis column on doctors"
    answer: 1
    explanation: The visit is an entity of its own with attributes, and the same pair repeats. A key of only (patient_id, doctor_id) would allow just one visit ever.
exercise:
  prompt: >
    The schema below models books and authors as many-to-many through `book_authors`. Replace the TODO query so the
    program prints how many books each author wrote, as `<name>: <count>`, ordered by name. Authors with no books
    must appear with 0.
  language: python
  starter: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.executescript("""
    CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE books   (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
    CREATE TABLE book_authors (
        book_id   INTEGER NOT NULL REFERENCES books(id),
        author_id INTEGER NOT NULL REFERENCES authors(id),
        PRIMARY KEY (book_id, author_id)
    );
    INSERT INTO authors VALUES (1, 'Nasrin Akter'), (2, 'Imran Kabir'), (3, 'Maya Chowdhury'), (4, 'Tanvir Hasan');
    INSERT INTO books VALUES (1, 'SQL for Busy People'), (2, 'Backend in Bangla'), (3, 'Physics Made Simple');
    INSERT INTO book_authors VALUES (1, 1), (1, 2), (2, 2), (3, 3);
    """)

    # TODO: count books per author through the join table
    query = "SELECT name, 0 FROM authors ORDER BY name"
    for name, count in db.execute(query):
        print(f"{name}: {count}")
  expectedOutput: |
    Imran Kabir: 2
    Maya Chowdhury: 1
    Nasrin Akter: 1
    Tanvir Hasan: 0
  hint: "Start FROM authors, LEFT JOIN book_authors ON the author id, GROUP BY the author, and use COUNT(ba.book_id) - COUNT(*) would count 1 for an author with no books."
  solution: |
    import sqlite3

    db = sqlite3.connect(":memory:")
    db.executescript("""
    CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    CREATE TABLE books   (id INTEGER PRIMARY KEY, title TEXT NOT NULL);
    CREATE TABLE book_authors (
        book_id   INTEGER NOT NULL REFERENCES books(id),
        author_id INTEGER NOT NULL REFERENCES authors(id),
        PRIMARY KEY (book_id, author_id)
    );
    INSERT INTO authors VALUES (1, 'Nasrin Akter'), (2, 'Imran Kabir'), (3, 'Maya Chowdhury'), (4, 'Tanvir Hasan');
    INSERT INTO books VALUES (1, 'SQL for Busy People'), (2, 'Backend in Bangla'), (3, 'Physics Made Simple');
    INSERT INTO book_authors VALUES (1, 1), (1, 2), (2, 2), (3, 3);
    """)

    query = """
    SELECT a.name, COUNT(ba.book_id)
    FROM authors a
    LEFT JOIN book_authors ba ON ba.author_id = a.id
    GROUP BY a.id, a.name
    ORDER BY a.name
    """
    for name, count in db.execute(query):
        print(f"{name}: {count}")
---

## Why it matters

Code is easy to change; data is not. You can rewrite a React component in an afternoon, but a badly designed table
that already holds two million rows takes weeks of careful migration to fix. Almost every bug report that starts
with "the numbers in the report don't match" or "this customer appears twice" traces back to a table design
decision. As the developer who writes both the API and the schema, you are the one who decides - usually in the
first week of a project - whether the data stays trustworthy for years.

## The simple explanation

Database design starts from the **nouns** in the feature description. "Students enrol in courses taught by teachers"
gives you three **entities** - student, course, teacher - each becoming a **table**. The facts about each entity
(name, birth date, credits) are **attributes** and become **columns**.

Every table needs a **primary key** (PK): a column, or set of columns, that identifies one row and never changes.

* **Surrogate key** - a meaningless number generated by the database (`id INTEGER PRIMARY KEY`). The usual default.
* **Natural key** - a real-world value such as an ISBN or a course code. Keep it as a `UNIQUE` column rather than
  the PK when it might ever change.
* **Composite key** - several columns together, typical for join tables: `PRIMARY KEY (student_id, course_id, term)`.

Entities are connected by **relationships**, and the **cardinality** decides the design:

| Relationship | Example | How to store it |
|---|---|---|
| one-to-many (1:N) | a teacher teaches many courses | foreign key on the "many" side: `courses.teacher_id` |
| many-to-many (M:N) | students take many courses, courses have many students | a **join table**: `enrollments(student_id, course_id, ...)` |
| one-to-one (1:1) | a user has one profile | foreign key with `UNIQUE`, or simply the same table |

A **foreign key** (FK) is a column that must contain a value that exists as a primary key in another table. The
database then refuses orphans - an enrollment for student 999 who does not exist.

Finally, **constraints** let the database defend itself no matter which app, script or intern writes to it:
`NOT NULL` (must have a value), `UNIQUE` (no duplicates), `CHECK` (a rule such as `credits BETWEEN 1 AND 6`).

## Real-world analogy

Think of a school office's paper files. There is one folder per student (a table row) with a unique roll number on
the cover (the primary key). The course register does not copy each student's address; it just lists roll numbers
(foreign keys). And the attendance sheet for "Physics, Term 1" is a separate sheet that pairs roll numbers with a
course - that is the join table. If a student moves house, the office updates one folder, and every register is
automatically right.

## Visual explanation

```text
 departments 1 ──< teachers 1 ──< courses >── 1 departments
                                     1
                                     │
                                     ^ many
 students 1 ──────────────< enrollments
                     (student_id, course_id, term) = composite PK
                     score belongs to the pair, not to either side
```

## Code example

The `school` dataset already follows these rules. One-to-many: each course points to at most one teacher.

```sql dataset=school
SELECT t.full_name AS teacher, c.code, c.title
FROM teachers t
JOIN courses c ON c.teacher_id = t.id
WHERE t.id IN (1, 3, 5)
ORDER BY t.full_name, c.code;
```

Many-to-many: `enrollments` links students and courses, and stores facts about the link itself (term, score).

```sql dataset=school
SELECT s.first_name || ' ' || s.last_name AS student, c.code, e.term, e.score
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses  c ON c.id = e.course_id
WHERE s.id = 4
ORDER BY e.term, c.code;
```

Now design a new feature - "students can join clubs, each club has a teacher advisor, one member may be captain" -
and query it. Press **Run**: the tables only exist in this run's in-memory copy.

```sql dataset=school
CREATE TABLE clubs (
    id          INTEGER PRIMARY KEY,
    name        TEXT NOT NULL UNIQUE,
    advisor_id  INTEGER NOT NULL REFERENCES teachers(id)
);

CREATE TABLE club_members (
    club_id     INTEGER NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    student_id  INTEGER NOT NULL REFERENCES students(id),
    joined_on   TEXT NOT NULL,
    role        TEXT NOT NULL DEFAULT 'MEMBER' CHECK (role IN ('MEMBER', 'CAPTAIN')),
    PRIMARY KEY (club_id, student_id)
);

INSERT INTO clubs (id, name, advisor_id) VALUES (1, 'Coding Club', 6), (2, 'Debate Society', 5);
INSERT INTO club_members (club_id, student_id, joined_on, role) VALUES
 (1, 1, '2025-02-01', 'CAPTAIN'), (1, 4, '2025-02-03', 'MEMBER'), (1, 7, '2025-02-10', 'MEMBER'),
 (2, 1, '2025-03-05', 'MEMBER'), (2, 19, '2025-03-05', 'CAPTAIN');

SELECT cl.name AS club, t.full_name AS advisor,
       COUNT(*) AS members, SUM(m.role = 'CAPTAIN') AS captains
FROM clubs cl
JOIN teachers t ON t.id = cl.advisor_id
JOIN club_members m ON m.club_id = cl.id
GROUP BY cl.id, cl.name, t.full_name
ORDER BY cl.name;
```

## Step-by-step walkthrough

1. **Find the entities.** "Club" is a new noun with its own attributes, so it gets its own table. "Member" is not a
   new person - it is a *link* between an existing student and a club.
2. **Pick keys.** `clubs.id` is a surrogate key; `name` is still protected with `UNIQUE` so nobody creates two
   "Coding Club" rows.
3. **One-to-many: advisor.** A club has exactly one advisor and a teacher may advise several clubs, so the FK
   `advisor_id` sits in `clubs`, and `NOT NULL` makes the advisor mandatory.
4. **Many-to-many: membership.** `club_members` has a FK to each side and a composite PK `(club_id, student_id)`,
   which also stops the same student joining the same club twice.
5. **Attributes of the relationship** (`joined_on`, `role`) live in the join table, because they describe the
   *membership*, not the student or the club. `CHECK` limits `role` to known values.
6. `ON DELETE CASCADE` says: if a club is deleted, its membership rows go too. For `student_id` we kept the default,
   which blocks deleting a student who is still a member - a deliberate choice.
7. In application code the same design appears as `@ManyToOne` / `@ManyToMany` (or an explicit join entity) in JPA,
   and as `ForeignKey` / `ManyToManyField(through=...)` in Django. Use an explicit join entity whenever the link has
   its own attributes, as it does here.

## Another worked example

Clubs were many-to-many. Now a case with **one-to-one** and **two foreign keys to the same table**: a chat app where
each user has at most one profile and every message has a sender and a receiver.

```sql dataset=school
CREATE TABLE users (
    id    INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE
);
CREATE TABLE profiles (
    user_id  INTEGER PRIMARY KEY REFERENCES users(id),
    nickname TEXT NOT NULL
);
CREATE TABLE messages (
    id          INTEGER PRIMARY KEY,
    sender_id   INTEGER NOT NULL REFERENCES users(id),
    receiver_id INTEGER NOT NULL REFERENCES users(id),
    body        TEXT NOT NULL,
    CHECK (sender_id <> receiver_id)
);

INSERT INTO users VALUES (1, 'nila@example.org'), (2, 'omar@example.org'), (3, 'rumi@example.org');
INSERT INTO profiles VALUES (1, 'Nila'), (2, 'Omar');
INSERT INTO messages VALUES (1, 1, 2, 'Are you free?'), (2, 2, 1, 'After class'), (3, 3, 1, 'Hello');

SELECT m.id,
       COALESCE(sp.nickname, s.email) AS sender,
       COALESCE(rp.nickname, r.email) AS receiver,
       m.body
FROM messages m
JOIN users s ON s.id = m.sender_id
JOIN users r ON r.id = m.receiver_id
LEFT JOIN profiles sp ON sp.user_id = s.id
LEFT JOIN profiles rp ON rp.user_id = r.id
ORDER BY m.id;
```

What is new here:

* **One-to-one:** `profiles.user_id` is both the primary key and a foreign key, so a user cannot get a second
  profile.
* **Two roles, one table:** `sender_id` and `receiver_id` both point at `users`, so the query joins `users` twice
  with different aliases.
* `CHECK (sender_id <> receiver_id)` compares two columns of the same row and blocks messaging yourself.
* Rumi has no profile, so the `LEFT JOIN` keeps her message and `COALESCE` falls back to the email.
* The result rows are `1 | Nila | Omar | Are you free?`, `2 | Omar | Nila | After class` and
  `3 | rumi@example.org | Nila | Hello`.

## Common mistakes

* **Comma-separated lists in a column** (`tags = 'gift,sale'`). You cannot join, index or constrain them, and
  `LIKE '%sale%'` also matches "wholesale". Use a join table.
* **Forgetting foreign keys** "because the app checks it". Scripts, admin panels and future services skip your app.
  Note: SQLite only enforces them after `PRAGMA foreign_keys = ON` - PostgreSQL and MySQL/InnoDB always do.
* **Using a changeable value as the primary key** (email, phone number, a product name).
* **A join table without a unique key** on the pair - duplicates creep in and every count doubles.
* **Storing the same fact in two places** (the student's city in both `students` and `enrollments`). They will
  disagree one day. The next lesson turns this into a rule: normalization.
* **Making everything nullable.** Every nullable column is a question your code must answer forever: what does
  NULL mean here?

## Try it yourself

Write these in the SQL editor with the `school` dataset.

1. **A lookup table.** Create `rooms(id, code)` where `code` is required and unique, insert `A-101` and `B-202`, and
   select them ordered by code. *Expected:* two rows, `A-101` first.
2. **A guarded rule.** Add a table `bookings(room_id, day, slot)` with a composite primary key and a `CHECK` that
   `slot` is between 1 and 8. Insert the same booking twice. *Expected:* the second insert fails with a
   `UNIQUE constraint failed` error.
3. **A full design.** "A course has many assignments; a student submits each assignment at most once." Create
   `assignments` and `submissions`, then count submissions per assignment with a `LEFT JOIN`. *Expected:* an
   assignment with no submissions shows `0`, not a missing row.

Say each relationship aloud as "one X has many Y" before you type any SQL.

## Mini assignment

Design the tables for a small library app: members borrow copies of books; a book can have several authors and
several copies; a loan records when a copy was borrowed and returned. Draw the entities and relationships, write
the `CREATE TABLE` statements with keys and constraints, insert a few rows, and write one query that lists every
book currently on loan with the member's name. Decide and write down what should happen when a member is deleted.

## Summary

* Entities become tables, attributes become columns, and every table gets a primary key that never changes.
* One-to-many: a foreign key on the "many" side. Many-to-many: a join table with a FK to each side and a composite key.
* Attributes of a relationship belong in the join table.
* Constraints (`NOT NULL`, `UNIQUE`, `CHECK`, foreign keys) make the database protect its own data.
* Next: normalization, indexes and migrations.
