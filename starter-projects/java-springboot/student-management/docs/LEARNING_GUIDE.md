# Learning guide - Student Management API

This guide walks you through the project in the order a real developer would build it. Each milestone
says **what to read**, **what to notice**, **what to try**, and a **checkpoint** you can verify.
Budget roughly one study session per milestone.

Before you start: run the app once (`mvn spring-boot:run`) and the tests once (`mvn test`) so you know
everything works on your machine. If you did the console project
(`starter-projects/java-console/student-management-console`), keep it open - many ideas map 1:1.

| Console project | This project |
|---|---|
| `Student` class | `entity/Student` (JPA entity) + `dto/StudentResponse` (API shape) |
| `StudentForm` record | `dto/StudentRequest` record with validation annotations |
| `StudentRepository` interface + 2 implementations | `repository/StudentRepository` - Spring Data writes the implementation |
| `StudentService` with hand-written checks | `service/StudentService` + Bean Validation |
| `ConsoleMenu` | `controller/StudentController` |
| `App.main` wiring objects by hand | Spring's dependency injection |
| `catch (StudentAppException e)` in the menu | `exception/GlobalExceptionHandler` |

---

## Milestone 1 - The data model

**Read:** `entity/Student.java`, `entity/Course.java`, `entity/Enrollment.java`, `entity/AppUser.java`, `entity/Role.java`

**Notice**
- An `@Entity` is a Java class that maps to a table; each field maps to a column.
- `Enrollment` is a separate entity rather than a hidden `@ManyToMany` join table, because the link
  itself has data (`enrolledAt`). This is a common real-world pattern.
- `@ManyToOne(fetch = LAZY)` - the related row is only loaded if you touch it.
- `@PrePersist` fills `createdAt` just before the first insert.
- Roles are stored as text (`EnumType.STRING`). Storing ordinals (0, 1) would silently break if
  someone reordered the enum.
- Entities have a `protected` no-arg constructor: JPA needs it, application code should not use it.

**Try:** add a `phone` field to `Student`. Start the app. It fails with a *schema validation* error -
good! Hibernate is set to `ddl-auto=validate` and the column does not exist yet. You will fix that in
Milestone 2.

**Checkpoint:** you can draw the four tables and their relationships on paper.

---

## Milestone 2 - The database and migrations

**Read:** `src/main/resources/db/migration/V1__create_schema.sql`, `V2__seed_courses.sql`, and the
database section of `application.properties`.

**Notice**
- **Flyway** owns the schema. On start-up it runs every `V<n>__name.sql` file it has not run yet and
  records it in `flyway_schema_history`. Migrations are never edited after they ran - you add a new one.
- Hibernate only *validates* the schema. This split (migrations create, ORM validates) is how most
  production teams work, because schema changes become reviewable, versioned SQL.
- The database enforces rules too: `UNIQUE (email)`, `CHECK (grade BETWEEN 1 AND 12)`, foreign keys
  with `ON DELETE CASCADE`. The application checks first (for nice error messages); the database is the
  last line of defence.
- H2 stores its data in `./data/students.mv.db`. Delete the folder to start fresh.

**Try:** finish the `phone` exercise: create `V3__add_student_phone.sql` with
`ALTER TABLE student ADD COLUMN phone VARCHAR(20);` and restart. Look at the log: Flyway migrates to
version 3. (Undo afterwards by removing the field, the file, and the `data/` folder.)

**Checkpoint:** you can explain why `spring.jpa.hibernate.ddl-auto=update` is risky in production.

---

## Milestone 3 - CRUD with repositories and services

**Read:** `repository/StudentRepository.java`, then `service/StudentService.java`.

**Notice**
- `StudentRepository` is only an interface. Spring Data generates the class at runtime. You get
  `save`, `findById`, `findAll(Pageable)`, `delete`... for free, and *derived queries* like
  `existsByEmailIgnoreCase` are built from the method name.
- `search(...)` shows a JPQL `@Query` - it talks about `Student` and `firstName`, not `student` and
  `first_name`.
- `@Transactional(readOnly = true)` on the class, `@Transactional` on write methods. All database work
  inside one method either fully succeeds or is fully rolled back.
- `update(...)` never calls `save()`. Inside a transaction the entity is *managed*: Hibernate notices
  the changes ("dirty checking") and writes them on commit.
- The service returns DTOs, never entities. The controller cannot accidentally expose a column.
- `EnrollmentRepository` uses `@EntityGraph` so loading enrolments also loads their courses in one
  query instead of N+1 queries. Set `spring.jpa.show-sql=true` and compare with and without it.

**Try:** add `GET /api/students/count` returning `{"count": 12}` - repository (`count()` already
exists), service method, controller method.

**Checkpoint:** you can follow a `PUT /api/students/1` from controller to SQL `UPDATE`.

---

## Milestone 4 - Validation and error handling

**Read:** `dto/StudentRequest.java`, `dto/ErrorResponse.java`, `exception/GlobalExceptionHandler.java`,
and the three custom exceptions.

**Notice**
- Validation rules are *declared* on the request record (`@NotBlank`, `@Size`, `@Email`, `@Past`,
  `@Min`, `@Max`). `@Valid` in the controller triggers them before your code runs.
- There are two kinds of validation: **shape** (is this a valid email?) handled by annotations, and
  **state** (is this email already taken?) handled by the service, because it needs the database.
- Services just `throw new ConflictException(...)`. One `@RestControllerAdvice` maps each exception
  type to a status code and the contract's JSON body. No controller contains try/catch.
- The catch-all `Exception` handler logs the stack trace but returns a generic message - never leak
  internals to clients.
- `DataIntegrityViolationException` → 409 covers a race: two requests with the same email at the same
  instant both pass the service check; the database `UNIQUE` constraint stops the second.

**Try:** send `{"firstName":"","email":"x","grade":0}` to `POST /api/students` (Swagger UI is easiest)
and read the `fieldErrors`. Then add a rule: `lastName` must not contain digits (`@Pattern`). Add a test.

**Checkpoint:** you can name the status code for: bad email, unknown id, duplicate email, wrong JSON.

---

## Milestone 5 - Authentication and authorization

**Read, in this order:** `security/SecurityConfig.java`, `security/JwtService.java`,
`security/JwtAuthenticationFilter.java`, `security/AppUserDetailsService.java`, `service/AuthService.java`,
`security/RestAuthenticationEntryPoint.java`, `security/RestAccessDeniedHandler.java`, `config/DataSeeder.java`.

**Notice**
- **Authentication** = who are you (login → token). **Authorization** = what may you do (roles).
- Passwords are stored as BCrypt hashes. BCrypt is deliberately slow and salted.
- Login uses Spring's `AuthenticationManager`, which loads the user and compares hashes for us.
- The JWT is signed with HMAC-SHA. Paste a token into https://jwt.io: you can *read* the payload
  (`sub`, `roles`, `exp`) - so never put secrets in it - but you cannot change it without the key.
- The app is **stateless**: no HTTP session; each request carries its token. That is why CSRF
  protection is disabled (it protects cookie-based sessions).
- `JwtAuthenticationFilter` only *identifies* the user. The rules in `SecurityConfig` then decide:
  no user → 401, wrong role → 403. Errors from filters never reach `@RestControllerAdvice`, so the
  entry point and access-denied handler write the same JSON body themselves.
- The filter is deliberately *not* a `@Component` - read its Javadoc for why.
- Seed accounts exist only when `app.seed.enabled=true`. Production must disable this and set a real
  `APP_JWT_SECRET`.

**Try**
1. Log in as `student` and try `DELETE /api/students/1` → 403.
2. Set `app.jwt.expiration-seconds=30`, log in, wait, call an endpoint → 401 "Invalid or expired token".
3. Change one character in a token → 401.

**Checkpoint:** you can explain the difference between 401 and 403 and which class produces each.

---

## Milestone 6 - REST design

**Read:** `controller/StudentController.java`, `CourseController.java`, `AuthController.java`,
`dto/PageResponse.java`, and the contract in `starter-projects/API_CONTRACT.md`.

**Notice**
- Resources are nouns (`/api/students`), HTTP methods are verbs. Enrolments are a *sub-resource*:
  `/api/students/{id}/enrollments`.
- Status codes carry meaning: 200 OK, 201 Created (+ `Location` header), 204 No Content, 400, 401,
  403, 404, 409.
- `PUT` is a full replacement: a field you omit (e.g. `dateOfBirth`) becomes `null`. A partial update
  would be `PATCH`.
- Paging: Spring builds a `Pageable` from `?page=&size=&sort=`. We return our own `PageResponse` rather
  than Spring's `Page` so the JSON shape is stable and matches the contract.
- Sort fields are whitelisted in `StudentService` - never let clients sort by arbitrary properties.
- CORS (`config/CorsConfig.java`) only matters for browsers. Your React app on port 5173 needs it;
  curl does not.

**Try:** `GET /api/students?page=1&size=5&sort=grade,desc&sort=lastName,asc` (two sort keys). Then
`sort=passwordHash` → 400.

**Checkpoint:** you can design the URL and status codes for "drop a course" without looking anything up.

---

## Milestone 7 - Testing

**Read:** `src/test/.../service/StudentServiceTest.java`, then `IntegrationTestBase.java` and the three
`*IntegrationTest` classes.

**Notice**
- **Unit tests** (Mockito) replace the repository with a fake. They are fast and test one class's logic.
  `ArgumentCaptor` lets you inspect what was passed to a mock.
- **Integration tests** (`@SpringBootTest` + MockMvc) start the whole app with an in-memory database and
  send real HTTP requests through security, validation, controllers, services, JPA and Flyway.
- The `test` profile (`application-test.properties`) swaps the file DB for `jdbc:h2:mem:` and turns off
  sample data, so tests are repeatable.
- `@BeforeEach` empties the tables, so tests do not depend on each other or on their order.
- `jsonPath("$.fieldErrors.email")` asserts on parts of the JSON response.

**Try:** write a test for `GET /api/students?search=` with an email fragment, and a unit test for
`CourseService.create` rejecting a duplicate code. Run a single class with
`mvn test -Dtest=StudentIntegrationTest`.

**Checkpoint:** `mvn test` is green and you added at least two tests of your own.

---

## Milestone 8 - Logging

**Read:** the `log.info(...)` / `log.warn(...)` / `log.error(...)` calls in the services and
`GlobalExceptionHandler`, and the logging section of `application.properties`.

**Notice**
- Code depends on the **SLF4J** API; Spring Boot provides **Logback** as the implementation.
- Use placeholders: `log.info("Created student id={}", id)` - no string building when the level is off.
- Levels: `DEBUG` for developer detail, `INFO` for business events, `WARN` for recoverable problems,
  `ERROR` for bugs. Pass the exception as the last argument to get its stack trace.
- Never log passwords or tokens.

**Try:** set `logging.level.org.hibernate.SQL=DEBUG` to see SQL, or add `logging.file.name=logs/app.log`
to also write a file (`*.log` is git-ignored).

**Checkpoint:** you can find, in the console, the log line produced when you delete a student.

---

## Milestone 9 - API documentation

**Read:** `config/OpenApiConfig.java`, the `@Tag` / `@Operation` / `@Schema` annotations.

**Notice**
- springdoc builds the OpenAPI document from your controllers and DTOs automatically:
  http://localhost:8000/v3/api-docs. The annotations only add descriptions and examples.
- `@SecurityScheme` adds the **Authorize** button; `@SecurityRequirements` (empty) on `AuthController`
  marks login/register as public.
- The OpenAPI file can generate client code (e.g. TypeScript types for the React app).

**Try:** add an `@Operation(description = ...)` explaining the `search` parameter and see it appear in
Swagger UI.

**Checkpoint:** a classmate can use your API from Swagger UI without reading the code.

---

## Milestone 10 - Demo

Put it all together and present it (5 minutes is plenty):

1. `mvn test` - show the green run and the number of tests.
2. Start the app; show the Flyway and `DataSeeder` log lines.
3. In Swagger UI: log in as `student`, list students with paging and search, try to create one → 403.
4. Log in as `admin`: create a student, trigger a 400 and a 409, enrol the student in a course,
   list enrolments, delete the student → 204, fetch it again → 404.
5. Start the React client (`starter-projects/full-stack/student-portal-react`) and show it working
   against this backend - then explain why it would work unchanged against the Django backend.
6. Explain one design decision you would defend in a code review (e.g. DTOs vs entities, Flyway vs
   `ddl-auto`, stateless JWT vs sessions).

**Stretch goals:** the "Ideas to extend" list in the README, a Docker run
(`docker build -t student-management .`), or replacing H2 with PostgreSQL.
