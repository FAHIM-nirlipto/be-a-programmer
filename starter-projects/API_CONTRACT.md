# Student Management API - shared contract

The **Java + Spring Boot** and **Python + Django** starter projects implement this exact contract, and the
**React full-stack client** (`starter-projects/full-stack/student-portal-react`) talks to either one. This is a
deliberate lesson: a clear API contract lets frontends and backends be swapped independently.

Base URL: `http://localhost:8000` for both backends (only run one at a time). All bodies are JSON.

## Auth

| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/api/auth/register` | `{ "username", "password" }` (password >= 8 chars) | `201 { "id", "username" }` |
| POST | `/api/auth/login` | `{ "username", "password" }` | `200 { "accessToken", "tokenType": "Bearer", "expiresIn" }` |

The access token is a JWT whose payload carries the role as `"roles": ["ROLE_ADMIN"]` or `["ROLE_USER"]`, so clients can adapt the UI before the first 403. `expiresIn` is in seconds.

All `/api/students/**` and `/api/courses/**` calls need `Authorization: Bearer <accessToken>`.
Missing/invalid token → `401`. Write operations (`POST/PUT/DELETE`) need role `ADMIN`; a normal user gets `403`.
Both backends seed an admin account **admin / admin12345** and a user **student / student12345** in development.

## Students

```json
{ "id": 1, "firstName": "Ayesha", "lastName": "Khan", "email": "ayesha@example.org",
  "dateOfBirth": "2010-03-14", "grade": 9, "createdAt": "2026-01-01T10:00:00Z" }
```

| Method | Path | Notes |
|---|---|---|
| GET | `/api/students?page=0&size=20&sort=lastName,asc&search=kha` | paged; `search` matches first/last name or email, case-insensitive |
| GET | `/api/students/{id}` | 404 if missing |
| POST | `/api/students` | 201 + body; 400 on validation error; 409 if email exists |
| PUT | `/api/students/{id}` | full update |
| DELETE | `/api/students/{id}` | 204 |

Validation: `firstName`, `lastName` required (1-50 chars); `email` required, valid, unique; `dateOfBirth` in the past;
`grade` 1..12.

## Courses and enrolments

```json
{ "id": 1, "code": "CS101", "title": "Introduction to Programming", "credits": 3 }
```

| Method | Path |
|---|---|
| GET | `/api/courses` (list, not paged) |
| POST | `/api/courses` (ADMIN) |
| POST | `/api/students/{id}/enrollments` body `{ "courseId": 1 }` (ADMIN) → 201; 409 if already enrolled |
| GET | `/api/students/{id}/enrollments` → `[ { "courseId", "code", "title", "enrolledAt" } ]` |

## Paged response

```json
{ "content": [ ... ], "page": 0, "size": 20, "totalElements": 57, "totalPages": 3 }
```

## Errors (every error, every backend)

```json
{ "status": 400, "error": "Bad Request", "message": "Validation failed",
  "fieldErrors": { "email": "must be a well-formed email address" }, "path": "/api/students" }
```

`fieldErrors` is present only for validation errors.
