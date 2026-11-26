# Student Management API - Java + Spring Boot

A production-style REST API built with **Spring Boot 3.5 (Java 21)**. It implements the shared
[API contract](../../API_CONTRACT.md) exactly, so the React client in
`starter-projects/full-stack/student-portal-react` works against it unchanged (and against the Django
version too - only run one backend at a time, both use port 8000).

| Feature | How |
|---|---|
| Layered architecture | controller → service → repository, with DTOs and entities kept apart |
| Database | H2 stored in `./data`, schema managed by **Flyway** migrations, accessed with **Spring Data JPA** |
| Validation | Bean Validation annotations on request records (`@NotBlank`, `@Email`, `@Past`, `@Min`/`@Max`) |
| Errors | one `@RestControllerAdvice` producing the contract's error JSON for every error |
| Paging | `?page=0&size=20&sort=lastName,asc&search=kha` (sort fields are whitelisted) |
| Security | stateless **JWT** (jjwt 0.12.6) with a `roles` claim, BCrypt password hashes, roles `ADMIN` / `USER` |
| Docs | OpenAPI + Swagger UI (springdoc) |
| Logging | SLF4J + Logback (Spring Boot default) |
| CORS | `http://localhost:5173` (the Vite dev server) allowed |
| Tests | 36 tests: Mockito unit tests + `@SpringBootTest` / MockMvc integration tests |

> New here? Read [`docs/LEARNING_GUIDE.md`](docs/LEARNING_GUIDE.md) - it walks through the code
> milestone by milestone.

## Requirements

- JDK 21+ and Maven 3.9+ (`java -version`, `mvn -version`)
- Nothing else: the database is embedded.

## Run

```bash
mvn spring-boot:run
# or build a jar and run it
mvn -q package -DskipTests
java -jar target/student-management-1.0.0.jar
```

The API listens on **http://localhost:8000**.

- Swagger UI: http://localhost:8000/swagger-ui.html (log in, click **Authorize**, paste the `accessToken`)
- OpenAPI JSON: http://localhost:8000/v3/api-docs

On first start Flyway creates the tables, adds 5 courses, and `DataSeeder` creates two development
accounts plus 12 sample students:

| Username | Password | Role |
|---|---|---|
| `admin` | `admin12345` | ADMIN (read + write) |
| `student` | `student12345` | USER (read only) |

To start again from an empty database, stop the app and delete the `data/` folder.

### Configuration

All settings are in `src/main/resources/application.properties`; any of them can be overridden with
an environment variable (Spring maps `APP_JWT_SECRET` to `app.jwt.secret`, and so on):

| Variable | Default | Meaning |
|---|---|---|
| `SERVER_PORT` | `8000` | HTTP port |
| `APP_JWT_SECRET` | a dev-only value | HMAC key, at least 32 characters. **Change in production.** |
| `APP_JWT_EXPIRATIONSECONDS` | `3600` | token lifetime in seconds |
| `APP_CORS_ALLOWEDORIGINS` | `http://localhost:5173` | comma-separated list |
| `APP_SEED_ENABLED` | `true` | create the dev accounts. **Set to `false` in production.** |
| `APP_SEED_SAMPLEDATA` | `true` | add sample students when the table is empty |
| `SPRING_DATASOURCE_URL` | `jdbc:h2:file:./data/students` | database location |

## Test

```bash
mvn test
```

Tests use an in-memory H2 database (`src/test/resources/application-test.properties`), so they never
touch `./data`.

| Test class | Kind | What it covers |
|---|---|---|
| `service/StudentServiceTest` | unit (Mockito) | normalising input, 409 on duplicate email, 404, sort whitelist, search |
| `service/EnrollmentServiceTest` | unit (Mockito) | double enrolment, unknown student |
| `AuthIntegrationTest` | integration | login, `roles` claim in the JWT, register, 401 without/with bad token, 403 for USER writes, Swagger is public |
| `StudentIntegrationTest` | integration | CRUD, 400 validation, malformed JSON, 409, pagination, sorting, search |
| `CourseAndEnrollmentIntegrationTest` | integration | courses, enrolments, cascade delete |

## API examples (curl)

On Windows PowerShell use `curl.exe` and escape inner quotes, or use Swagger UI instead.

```bash
# 1. Log in and keep the token
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin12345"}' | sed 's/.*"accessToken":"\([^"]*\)".*/\1/')

# 2. List students: page 0, 5 per page, sorted by last name, filtered by "kha"
curl -s "http://localhost:8000/api/students?page=0&size=5&sort=lastName,asc&search=kha" \
  -H "Authorization: Bearer $TOKEN"
# {"content":[{"id":1,"firstName":"Ayesha","lastName":"Khan",...}],"page":0,"size":5,"totalElements":1,"totalPages":1}

# 3. Create a student (ADMIN) -> 201
curl -s -X POST http://localhost:8000/api/students \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"firstName":"Sara","lastName":"Ali","email":"sara@example.org","dateOfBirth":"2011-02-03","grade":8}'

# 4. Update (full replace) and delete
curl -s -X PUT http://localhost:8000/api/students/1 \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"firstName":"Ayesha","lastName":"Khan","email":"ayesha@example.org","dateOfBirth":"2010-03-14","grade":10}'
curl -s -o /dev/null -w "%{http_code}\n" -X DELETE http://localhost:8000/api/students/2 \
  -H "Authorization: Bearer $TOKEN"                                  # 204

# 5. Courses and enrolments
curl -s http://localhost:8000/api/courses -H "Authorization: Bearer $TOKEN"
curl -s -X POST http://localhost:8000/api/students/1/enrollments \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"courseId":1}'
curl -s http://localhost:8000/api/students/1/enrollments -H "Authorization: Bearer $TOKEN"

# 6. Errors all look the same
curl -s http://localhost:8000/api/students
# {"status":401,"error":"Unauthorized","message":"Authentication required","path":"/api/students"}
curl -s -X POST http://localhost:8000/api/students -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" -d '{"firstName":"","lastName":"Y","email":"bad","grade":15}'
# {"status":400,"error":"Bad Request","message":"Validation failed",
#  "fieldErrors":{"email":"must be a well-formed email address","firstName":"must not be blank",
#  "grade":"must be less than or equal to 12"},"path":"/api/students"}

# 7. Register a normal user (role USER: can read, gets 403 on writes)
curl -s -X POST http://localhost:8000/api/auth/register -H "Content-Type: application/json" \
  -d '{"username":"newuser","password":"secret123"}'
```

### The access token

`POST /api/auth/login` returns `{"accessToken": "...", "tokenType": "Bearer", "expiresIn": 3600}`;
`expiresIn` is in **seconds**. The token is an HS256-signed JWT whose payload looks like:

```json
{ "sub": "admin", "roles": ["ROLE_ADMIN"], "iat": 1763560000, "exp": 1763563600 }
```

A normal user gets `"roles": ["ROLE_USER"]`. The React client decodes the payload (it is only
Base64URL, not encrypted) and uses `roles` to decide whether to show admin buttons. That only
affects the UI; the server still checks the role on every write request. The claim is built in
`security/JwtService.generateToken`, and `AuthIntegrationTest.tokenPayloadContainsRolesClaim` checks it.

### Contract notes specific to this backend

- `dateOfBirth` is optional; when given it must be in the past. `grade` is required (1-12).
- Emails are trimmed and stored in lower case; uniqueness is case-insensitive. Names are trimmed.
- Allowed sort fields: `id, firstName, lastName, email, dateOfBirth, grade, createdAt` (others → 400).
  `size` is capped at 100. Default sort is `id,asc`.
- `POST /api/students` also returns a `Location` header.

## Architecture

```
                 HTTP request (JSON)
                        │
┌───────────────────────▼────────────────────────────────────────────────┐
│ Security filter chain        security/                                 │
│   CorsFilter → JwtAuthenticationFilter → AuthorizationFilter           │
│   no/bad token → 401  · wrong role → 403  (JSON written by             │
│   RestAuthenticationEntryPoint / RestAccessDeniedHandler)              │
└───────────────────────┬────────────────────────────────────────────────┘
                        │
┌───────────────────────▼──────────────┐     ┌─────────────────────────────┐
│ Controllers            controller/   │     │ GlobalExceptionHandler      │
│  @Valid request DTO → call service   │────▶│ exception/                  │
│  → choose status code                │ ex. │ any exception → error JSON  │
└───────────────────────┬──────────────┘     └─────────────────────────────┘
                        │ DTOs (dto/)                    ▲
┌───────────────────────▼──────────────┐                 │ throws
│ Services               service/      │─────────────────┘
│  business rules, @Transactional,     │
│  entity ↔ DTO mapping, logging       │
└───────────────────────┬──────────────┘
                        │ entities (entity/)
┌───────────────────────▼──────────────┐
│ Repositories           repository/   │  Spring Data JPA interfaces
└───────────────────────┬──────────────┘
                        │ SQL (Hibernate)
┌───────────────────────▼──────────────┐
│ H2 database  ./data/students.mv.db   │  schema from db/migration (Flyway)
└──────────────────────────────────────┘
```

## Project structure and what to learn from each package

```
src/main/java/com/beaprogrammer/studentmanagement
├── StudentManagementApplication.java   entry point, component scanning
├── controller/   AuthController, StudentController, CourseController
├── service/      StudentService, CourseService, EnrollmentService, AuthService
├── repository/   StudentRepository, CourseRepository, EnrollmentRepository, AppUserRepository
├── dto/          request/response records, PageResponse, ErrorResponse
├── entity/       Student, Course, Enrollment, AppUser, Role
├── exception/    ResourceNotFoundException, ConflictException, BadRequestException, GlobalExceptionHandler
├── security/     SecurityConfig, JwtService, JwtAuthenticationFilter, AppUserDetailsService, 401/403 handlers
└── config/       CorsConfig, OpenApiConfig, DataSeeder
src/main/resources
├── application.properties
└── db/migration/ V1__create_schema.sql, V2__seed_courses.sql
```

| Package | What to learn |
|---|---|
| `controller` | Mapping URLs to methods (`@GetMapping`, `@PathVariable`, `@RequestParam`), `@Valid`, picking status codes (`ResponseEntity`, `@ResponseStatus`), keeping controllers thin. |
| `service` | Where business rules live, constructor injection, `@Transactional` (read-only by default), JPA dirty checking, logging with SLF4J. |
| `repository` | Spring Data: derived queries from method names, a JPQL `@Query`, paging with `Pageable`, `@EntityGraph` against the N+1 problem. |
| `dto` | Why the API shape is separate from the database shape; records as DTOs; validation annotations. |
| `entity` | JPA mapping: `@Entity`, `@Id`, `@GeneratedValue`, `@ManyToOne`, lazy loading, `@PrePersist`, storing enums as strings. |
| `exception` | Custom exceptions + one `@RestControllerAdvice` = consistent errors and no try/catch in controllers. |
| `security` | The filter chain, stateless JWT auth, BCrypt, roles, URL-based authorization rules, custom 401/403 responses. |
| `config` | `@Configuration` / `@Bean`, CORS, OpenAPI metadata, conditional beans (`@ConditionalOnProperty`) for dev data. |
| `db/migration` | Versioned schema changes with Flyway; constraints (UNIQUE, CHECK, FK with ON DELETE CASCADE) as the last line of defence. |
| `src/test` | Unit vs integration tests, Mockito, MockMvc, test profiles, JsonPath assertions. |

## Docker

```bash
docker build -t student-management .
docker run --rm -p 8000:8000 -v student-data:/app/data \
  -e APP_JWT_SECRET="$(openssl rand -base64 48)" student-management
```

The image is multi-stage (Maven build stage, JRE-only runtime stage) and runs as a non-root user.

## Ideas to extend

1. `DELETE /api/students/{id}/enrollments/{courseId}` to drop a course.
2. Add `PUT`/`DELETE` for courses and an endpoint listing the students in a course.
3. Refresh tokens, or log-out via a token deny-list.
4. Switch to PostgreSQL: add the driver, change `SPRING_DATASOURCE_URL`; the Flyway SQL is portable.
5. Add Spring Boot Actuator for `/actuator/health` and metrics.
6. Use Testcontainers to run the integration tests against a real PostgreSQL.
7. Record who created/changed each student (`createdBy`, `updatedAt`) with Spring Data auditing.
