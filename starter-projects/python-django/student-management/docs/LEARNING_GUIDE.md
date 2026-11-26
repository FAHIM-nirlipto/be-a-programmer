# Learning guide - build the Student Management API milestone by milestone

This project is finished, but you will learn far more by **rebuilding it** in small steps
than by reading it once. Each milestone below says *what* to build, *which files* show the
finished version, *what to understand*, and a small exercise. Commit after every milestone.

Suggested setup: create an empty folder next to this one, follow the milestones there, and
peek at this project only when you are stuck.

---

## Milestone 1 - Data model

**Goal:** describe students, courses and enrolments as Python classes.

Read: `students/models.py`

Understand:
- A `models.Model` subclass = a database table; each field = a column.
- `unique=True` on `email` creates a UNIQUE index - the database enforces it, not just Python.
- `ForeignKey` = "many enrolments point at one student". `on_delete=CASCADE` deletes a
  student's enrolments when the student is deleted.
- `Enrollment` is an explicit *through* model for a many-to-many relation, because we want
  an extra column (`enrolled_at`).
- `UniqueConstraint(fields=["student", "course"])` makes double enrolment impossible.

Exercise: add an optional `phone` field to `Student`. Where else would you have to change
code for it to appear in the API? (Answer: the serializer's `fields` list.)

## Milestone 2 - Database and migrations

**Goal:** turn the models into real tables.

```bash
python manage.py makemigrations   # writes students/migrations/0001_initial.py
python manage.py migrate          # runs it against db.sqlite3
python manage.py sqlmigrate students 0001   # see the actual SQL!
python manage.py dbshell          # or open db.sqlite3 in "DB Browser for SQLite"
```

Understand:
- A migration is a versioned, reviewable change to the schema. Commit them to git.
- `config/settings/base.py` -> `DATABASES` points at a SQLite file whose path comes from
  the `DATABASE_PATH` environment variable.
- Try the ORM in `python manage.py shell`:
  ```python
  from students.models import Student
  Student.objects.filter(grade=9).order_by("last_name")[:5]
  print(Student.objects.filter(email__icontains="khan").query)   # the generated SQL
  ```

## Milestone 3 - CRUD endpoints

**Goal:** list, read, create, update and delete students over HTTP.

Read: `students/serializers.py`, `students/views.py`, `students/urls.py`, `config/urls.py`

Understand:
- A **serializer** converts model objects to JSON and validates incoming JSON.
  `firstName = CharField(source="first_name")` is how we expose camelCase JSON while
  keeping snake_case Python.
- A **ModelViewSet** gives you list/retrieve/create/update/destroy in a few lines.
- The **router** generates the URLs. `trailing_slash=False` matches the contract's
  `/api/students/1` (no trailing slash).
- `http_method_names` removes PATCH because the contract only has PUT.

Exercise: open http://localhost:8000/api/docs and perform each operation once.

## Milestone 4 - Validation

**Goal:** reject bad input with a clear 400.

Read: `students/serializers.py` (field options + `validate_dateOfBirth`),
`config/exceptions.py`

Understand:
- Field options (`max_length`, `min_value`, `EmailField`) cover most rules.
- `validate_<field>()` methods hold custom rules ("date of birth must be in the past").
- Why is a duplicate email **409 Conflict** rather than 400? Because the input is
  well-formed - it just clashes with existing data. See `_ensure_email_free()` in
  `students/views.py`, and why we still catch `IntegrityError` (two requests at once).
- `config/exceptions.py` is registered once in settings and turns *every* error into
  `{status, error, message, fieldErrors, path}`. Centralised error handling means no view
  has to format errors itself.

Exercise: add a rule that `lastName` may not contain digits. Write the test first.

## Milestone 5 - Authentication and authorisation

**Goal:** log in, get a JWT, and protect the endpoints.

Read: `accounts/views.py`, `accounts/tokens.py`, `accounts/permissions.py`,
`REST_FRAMEWORK` + `SIMPLE_JWT` in `config/settings/base.py`

Understand:
- **Authentication** = who are you? (`JWTAuthentication` reads `Authorization: Bearer ...`).
  Missing or invalid -> **401**.
- **Authorisation** = what may you do? (`IsAdminOrReadOnly`). Logged in but not allowed ->
  **403**.
- Passwords are hashed by `create_user()` / `set_password()` - never stored in plain text.
- The login error message is the same for "unknown user" and "wrong password" on purpose.
- A JWT is signed, not encrypted. Paste one into https://jwt.io and look at the claims.
- `DEFAULT_PERMISSION_CLASSES = IsAuthenticated` makes the API secure by default; the auth
  views opt out with `AllowAny`.

Exercise: log in as `student` and try to delete a student. Which status code do you get,
and which line of code decided it?

## Milestone 6 - REST features: paging, search, sorting, nested resources

Read: `config/pagination.py`, `config/sorting.py`, `students/filters.py`, the
`enrollments` action in `students/views.py`

Understand:
- Paging slices the QuerySet -> SQL `LIMIT/OFFSET`; only one page is ever loaded.
- The response shape `{content,page,size,totalElements,totalPages}` is not DRF's default -
  writing the 60-line pagination class yourself shows there is no magic.
- `search` uses `Q(...) | Q(...)` to OR conditions together.
- Sorting uses a **whitelist** of fields. Never pass raw user input to `order_by()`.
- `/api/students/{id}/enrollments` is a *nested* resource built with `@action(detail=True)`.
  `select_related("course")` avoids the "N+1 queries" problem.

Exercise: add `?grade=` support to the React client, or add sorting by `grade` + `lastName`
(`?sort=grade,desc&sort=lastName,asc`) and check the result.

## Milestone 7 - Tests

Read: `students/tests/base.py`, `students/tests/test_students_api.py`,
`students/tests/test_courses_api.py`, `accounts/tests.py`

```bash
python manage.py test -v 2
```

Understand:
- Every test runs inside a transaction that is rolled back - tests are independent.
- `setUpTestData` (once per class) vs `setUp` (before every test).
- `self.client.credentials(HTTP_AUTHORIZATION=...)` simulates a logged-in client.
- `subTest` runs the same check for several inputs (grade 0, 13, -1).
- Test the **unhappy paths** (401, 403, 400, 404, 409) at least as much as the happy ones.

Exercise: break something on purpose (e.g. remove `min_value=1` from `grade`) and watch
which test fails. Then put it back.

## Milestone 8 - Logging

Read: `LOGGING` in `config/settings/base.py`, the `logger.info(...)` calls in the views.

Understand:
- `logging.getLogger(__name__)` gives each module its own named logger (`students.views`).
- Log *events* ("Student 5 deleted by admin"), never secrets (passwords, tokens).
- Failed logins are logged as WARNING - useful for spotting attacks.
- Levels are configurable via `LOG_LEVEL`; tests silence them in `config/settings/test.py`.

Exercise: watch the `runserver` terminal while you use Swagger UI.

## Milestone 9 - API documentation

Open http://localhost:8000/api/docs.

Understand:
- drf-spectacular reads your serializers and views and generates an OpenAPI schema.
- `@extend_schema(...)` fills in what it cannot guess (APIViews, custom actions).
- Our custom pagination and sorting classes describe themselves via
  `get_paginated_response_schema()` and `get_schema_operation_parameters()`.
- Check the schema in CI: `python manage.py spectacular --validate --fail-on-warn --file schema.yml`

## Milestone 10 - Demo

Prepare a 5-minute demo as if presenting to a team:

1. `python manage.py migrate && python manage.py seed && python manage.py runserver 8000`
2. In Swagger UI: log in as `student`, list students with search + sort, try to create one
   (403). Log in as `admin`, create one, trigger a 400 and a 409, enrol the student in a course.
3. Start the React client (`starter-projects/full-stack/student-portal-react`) and show it
   working against this backend - then mention that the Java backend speaks the same contract.
4. Run `python manage.py test` and show 42 green tests.
5. Explain one design decision you would change, and why.

---

## Where to go next

- Add refresh tokens (`rest_framework_simplejwt.tokens.RefreshToken`).
- Switch the database to PostgreSQL (only `DATABASES` changes - why is that?).
- Add a `Teacher` model with its own CRUD, following the same pattern end to end.
- Serve it with gunicorn + `config.settings.prod` and make the Dockerfile production-ready.
