# Spring Boot examples

| Project | What it shows |
|---|---|
| [`data-jpa-security`](data-jpa-security) | Small and focused: Spring Data JPA, the N+1 problem, transactions, HTTP Basic with two roles |
| [`starter-projects/java-springboot/student-management`](../../starter-projects/java-springboot/student-management) | The complete, tested REST API: layers, Flyway, JWT, paging, error handling |

New to databases in Java? Do [`java/jdbc-h2`](../java/jdbc-h2) first - it shows the SQL that JPA writes for you.

## Reading order for student-management

Start with `data-jpa-security`. Then set up student-management with its
[README](../../starter-projects/java-springboot/student-management/README.md) and read the code in this order.
Java paths are relative to `src/main/java/com/beaprogrammer/studentmanagement/`.

| # | File | What you learn |
|---|---|---|
| 1 | `entity/Student.java`, `Course.java`, `Enrollment.java` | Entities and relations |
| 2 | `src/main/resources/db/migration/V1__create_schema.sql` | The same tables as a Flyway migration |
| 3 | `repository/StudentRepository.java`, `EnrollmentRepository.java` | Queries, search and paging |
| 4 | `dto/StudentRequest.java`, `StudentResponse.java` | Validation; why entities stay out of the JSON |
| 5 | `service/StudentService.java`, `EnrollmentService.java` | Business rules and `@Transactional` |
| 6 | `controller/StudentController.java` | HTTP endpoints that only delegate |
| 7 | `exception/GlobalExceptionHandler.java` | One place that turns exceptions into error JSON |
| 8 | `security/SecurityConfig.java`, `JwtAuthenticationFilter.java`, `JwtService.java` | From HTTP Basic to JWT |
| 9 | `service/AuthService.java`, `security/AppUserDetailsService.java` | Real users stored in a database |
| 10 | `src/test/java/.../service/StudentServiceTest.java`, then `StudentIntegrationTest.java` | Unit tests with Mockito, then tests of the whole app |
| 11 | `docs/LEARNING_GUIDE.md` | Rebuild it yourself, milestone by milestone |
