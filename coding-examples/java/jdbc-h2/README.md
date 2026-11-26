# Plain JDBC with H2

CRUD and a transaction using nothing but `java.sql` and the H2 driver - the foundation that JPA,
Hibernate and Spring Data are built on. Understanding this makes the "magic" in the Spring Boot
starter project much less magical.

## Run

```bash
mvn test                    # 8 tests
mvn -q compile exec:java    # the guided demo in Main.java
```

H2 runs inside the JVM (`jdbc:h2:mem:...`), so there is nothing to install.

## Files

| File | What it shows |
|---|---|
| `Student.java` | a record for one row |
| `StudentDao.java` | `PreparedStatement` CRUD, generated keys, `ResultSet` mapping, try-with-resources |
| `EnrolmentService.java` | a transaction: `setAutoCommit(false)` → `commit()` / `rollback()` |
| `Main.java` | runs everything and prints the results, including a failed (rolled back) batch |
| `StudentDaoTest.java` | CRUD, constraints, SQL injection prevention |
| `EnrolmentServiceTest.java` | commit on success, full rollback on failure |

## Key ideas

- **`PreparedStatement` + `?` placeholders, always.** Values are sent separately from the SQL text,
  so input like `' OR '1'='1` is treated as data. Never build SQL with `+`.
- **Close everything** (`Connection`, `PreparedStatement`, `ResultSet`) with try-with-resources.
- **Transactions** make several statements atomic. The DAO never commits; the service decides where
  the transaction starts and ends - exactly what `@Transactional` does for you in Spring.
- **Let the database enforce rules** too (`UNIQUE`, `CHECK`, `NOT NULL`).

## Exercises

1. Add a `course` table and an `enrolment(student_id, course_id)` table with foreign keys.
2. Write `findByGrade(int grade)` and test it.
3. Use `addBatch()` / `executeBatch()` in `enrolClass` and compare with one-by-one inserts.
4. Change the URL to `jdbc:h2:./demo` and run the demo twice - what happens and why?
