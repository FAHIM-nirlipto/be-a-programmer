# data-jpa-security - Spring Data JPA and Spring Security

A tiny course catalogue. A `Course` has many `Lesson`s, everybody can read, only an admin can write.

## Run

You need JDK 21+ and Maven 3.9+. The database (H2) runs in memory, so there is nothing else to install.

```bash
mvn test               # 17 tests
mvn spring-boot:run    # http://localhost:8080/api/courses   (stop with Ctrl+C)
```

Expected: **17 passed** (`Tests run: 17, Failures: 0, Errors: 0`).
The log also shows `Unique index or primary key violation`: `TransactionRollbackTest` causes that error on purpose.

## Try the security rules

**Demo users only.** The passwords are public, and the app accepts connections from your own computer only.

| User | Password | Role |
|---|---|---|
| `demo-user` | `demo-user-password` | `USER` |
| `demo-admin` | `demo-admin-password` | `ADMIN` |

```bash
curl -i http://localhost:8080/api/courses                                                        # 200
curl -i -X DELETE http://localhost:8080/api/courses/SQL-1                                        # 401
curl -i -X DELETE -u demo-user:demo-user-password http://localhost:8080/api/courses/SQL-1        # 403
curl -i -X DELETE -u demo-admin:demo-admin-password http://localhost:8080/api/courses/SQL-1      # 204
```

On Windows PowerShell write `curl.exe` instead of `curl`.

- **401 Unauthorized** - "I do not know who you are": no login, or a wrong password.
- **403 Forbidden** - "I know you, but you may not do this".

## Files

| File | What it teaches |
|---|---|
| `course/Course.java`, `Lesson.java` | `@OneToMany` / `@ManyToOne`, lazy loading, cascade |
| `course/CourseRepository.java` | Derived queries, `@Query` with JPQL, `join fetch` |
| `course/CourseService.java` | `@Transactional`, and the same loop without it |
| `config/SecurityConfig.java` | URL rules, roles, HTTP Basic, demo users |
| `CourseRepositoryTest.java` | Testing queries with `@DataJpaTest` |
| `NPlusOneTest.java` | Counting SQL statements |
| `TransactionRollbackTest.java` | What is left in the database after a failure |
| `CourseSecurityTest.java` | MockMvc tests for 200, 201, 204, 400, 401, 403, 404 and 409 |

## Key ideas

- **N+1 problem.** `findAll()` runs 1 query for 5 courses. Reading the lessons of each course then runs 5 more:
  6 queries. `join fetch` does the same work with 1. Both numbers are proven in `NPlusOneTest`.
- **`@Transactional` is all or nothing.** In `importAll` the second course fails, so the first one is rolled back
  too. Without the annotation the first course stays behind.
- **Two traps.** Spring rolls back on a `RuntimeException`, but *not* on a checked exception unless you add
  `rollbackFor`. And `@Transactional` does nothing when a method is called from the same class (`this.method()`),
  because the call does not go through Spring's proxy.
- **Closed by default.** `anyRequest().denyAll()` means a forgotten URL is blocked, not public.
- **HTTP Basic sends the password with every request.** On a real network, use it only over HTTPS.

## Exercises

1. Uncomment the SQL logging line in `application.properties`, call the API and find the `join`.
2. In `CourseService.list()` use `findAll()` instead of `findAllWithLessons()`. All tests still pass, so
   how would you notice the problem? Compare the SQL log, then write a test that catches it.
3. Add the derived query `findByTitleContainingIgnoreCase(String text)` and test it.
4. Add a role `EDITOR` that may create courses but not delete them. Write the MockMvc tests first.
5. Replace `join fetch` with `@EntityGraph(attributePaths = "lessons")`. Does `NPlusOneTest` still pass?
