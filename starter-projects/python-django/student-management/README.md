# Student Management API - Python + Django

A small but realistic REST API for managing students, courses and enrolments, built with
**Django 5.2 LTS** and **Django REST Framework**. It implements the shared
[API contract](../../API_CONTRACT.md) exactly, so the React client in
`starter-projects/full-stack/student-portal-react` works against it unchanged - and so does
the Java/Spring Boot version of the same API.

| What | How |
|---|---|
| Language / framework | Python 3.12+ (tested on 3.14.8), Django 5.2.19 LTS, DRF 3.16.1 |
| Auth | JWT access tokens (djangorestframework-simplejwt 5.5.1), roles ADMIN / USER |
| Filtering & docs | django-filter 26.2, drf-spectacular 0.30.0 (OpenAPI + Swagger UI) |
| CORS | django-cors-headers 4.9.0 (allows `http://localhost:5173`) |
| Database | SQLite (one file, no server to install) |
| Tests | Django test runner + DRF `APITestCase` - 42 tests |

Want to learn from it step by step? Read [docs/LEARNING_GUIDE.md](docs/LEARNING_GUIDE.md).

---

## 1. Set up

You need **Python 3.12 or newer** (`python --version`). Every command below runs from this
folder (`starter-projects/python-django/student-management`).

**Windows (PowerShell)**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1          # if blocked: Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
python -m pip install -r requirements.txt
```

**Linux / macOS**

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

A *virtual environment* (`.venv`) keeps this project's packages separate from every other
project on your machine. Activate it in each new terminal.

## 2. Create the database and demo data

```bash
python manage.py migrate     # creates db.sqlite3 and all tables
python manage.py seed        # admin/admin12345, student/student12345, 5 courses, 30 students
```

`seed` is safe to run again - it only adds what is missing.

## 3. Run

```bash
python manage.py runserver 8000
```

| URL | What |
|---|---|
| http://localhost:8000/api/docs | Swagger UI - try every endpoint in the browser (click **Authorize**, paste a token) |
| http://localhost:8000/api/schema | Raw OpenAPI schema (YAML) |
| http://localhost:8000/admin/ | Django admin - log in as admin / admin12345 |

## 4. Try it with curl

On Windows PowerShell use `curl.exe` (plain `curl` is an alias for something else), and
put JSON bodies in single quotes.

```bash
# Log in as the admin and copy the accessToken from the response
curl -X POST http://localhost:8000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"admin","password":"admin12345"}'
# {"accessToken":"eyJhbGciOi...","tokenType":"Bearer","expiresIn":3600}

TOKEN=eyJhbGciOi...          # PowerShell: $TOKEN = "eyJhbGciOi..."

# List students: page 0, 5 per page, sorted by last name, searching "kha"
curl "http://localhost:8000/api/students?page=0&size=5&sort=lastName,asc&search=kha" \
     -H "Authorization: Bearer $TOKEN"

# Create a student (ADMIN only)
curl -X POST http://localhost:8000/api/students \
     -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
     -d '{"firstName":"Ayesha","lastName":"Karim","email":"ayesha.karim@example.org","dateOfBirth":"2010-03-14","grade":9}'

# Update (full replace) and delete
curl -X PUT http://localhost:8000/api/students/31 -H "Authorization: Bearer $TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"firstName":"Ayesha","lastName":"Karim","email":"ayesha.karim@example.org","dateOfBirth":"2010-03-14","grade":10}'
curl -X DELETE http://localhost:8000/api/students/31 -H "Authorization: Bearer $TOKEN"

# Courses and enrolments
curl http://localhost:8000/api/courses -H "Authorization: Bearer $TOKEN"
curl -X POST http://localhost:8000/api/students/1/enrollments -H "Authorization: Bearer $TOKEN" \
     -H "Content-Type: application/json" -d '{"courseId": 3}'
curl http://localhost:8000/api/students/1/enrollments -H "Authorization: Bearer $TOKEN"

# Register a new (read-only) user
curl -X POST http://localhost:8000/api/auth/register -H "Content-Type: application/json" \
     -d '{"username":"newbie","password":"password123"}'
```

Errors always have the same shape:

```json
{"status":400,"error":"Bad Request","message":"Validation failed",
 "fieldErrors":{"email":"Enter a valid email address."},"path":"/api/students"}
```

| Status | When |
|---|---|
| 400 | validation failed (`fieldErrors` says which field and why), bad `page`/`size`/`sort` |
| 401 | no token, invalid/expired token, wrong username or password |
| 403 | logged in as USER but trying to POST/PUT/DELETE |
| 404 | student does not exist |
| 409 | email / course code / username already exists, or already enrolled |

## 5. Test

```bash
python manage.py test            # 42 tests, about 1 second
python manage.py test students   # just one app
python manage.py test -v 2       # list every test name
```

`manage.py test` automatically uses `config/settings/test.py` and a throw-away database,
so your `db.sqlite3` is never touched.

## 6. Architecture

```
student-management/
├── manage.py                  entry point for every command (picks the settings module)
├── config/                    project-wide wiring - not an "app"
│   ├── settings/
│   │   ├── base.py            shared settings, read from environment variables
│   │   ├── dev.py             DEBUG on, fixed dev secret key
│   │   ├── test.py            fast password hashing, quiet logs
│   │   └── prod.py            DEBUG off, requires DJANGO_SECRET_KEY
│   ├── urls.py                mounts /api/auth, /api/students, /api/courses, /api/docs, /admin
│   ├── exceptions.py          ONE place that turns every error into the contract's error body
│   ├── pagination.py          zero-based {content,page,size,totalElements,totalPages}
│   └── sorting.py             ?sort=lastName,desc  with a whitelist of sortable fields
├── accounts/                  register, login, roles
│   ├── serializers.py         validates {username,password}
│   ├── views.py               RegisterView, LoginView
│   ├── tokens.py              builds the JWT (adds username + role claims)
│   ├── permissions.py         IsAdminOrReadOnly: ADMIN = user.is_staff
│   └── tests.py
└── students/                  the business domain
    ├── models.py              Student, Course, Enrollment  (the database tables)
    ├── migrations/            generated SQL history of models.py
    ├── serializers.py         camelCase JSON <-> snake_case models + validation rules
    ├── filters.py             ?search= and ?grade= (django-filter)
    ├── views.py               StudentViewSet, CourseViewSet (+ enrolments action)
    ├── urls.py                router -> /students, /students/{id}, /courses
    ├── admin.py               Django admin screens
    ├── management/commands/seed.py
    └── tests/                 API tests (base.py has the shared helpers)
```

How a request flows:

```
HTTP request
  -> middleware (CORS, security)
  -> config/urls.py -> students/urls.py (router) -> StudentViewSet
  -> JWTAuthentication  (who are you?  401 if the token is missing/invalid)
  -> IsAdminOrReadOnly  (are you allowed?  403 for USER writing)
  -> filters (search, grade, sort) -> pagination
  -> StudentSerializer  (validate input -> 400, model -> camelCase JSON)
  -> Response   (any exception on the way -> config/exceptions.py -> contract error body)
```

## 7. Configuration

All settings that change between machines come from environment variables - see
[.env.example](.env.example). The most important ones:

| Variable | Default | Meaning |
|---|---|---|
| `DJANGO_SETTINGS_MODULE` | `config.settings.dev` | which settings file to use |
| `DJANGO_SECRET_KEY` | dev key in dev.py | signs JWTs - **required** in prod |
| `DATABASE_PATH` | `./db.sqlite3` | SQLite file location |
| `JWT_ACCESS_MINUTES` | `60` | token lifetime (`expiresIn` = this x 60) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | browser origins allowed to call the API |
| `LOG_LEVEL` | `INFO` | log level for our own code |

## 8. Docker (untested)

A [Dockerfile](Dockerfile) is included as a learning example. It has **not been tested**
yet because Docker was not available on the machine this project was written on.

```bash
docker build -t student-management-django .
docker run --rm -p 8000:8000 student-management-django
```

## 9. Notes and design decisions

- **Django 5.2 LTS** was chosen because it is the long-term-support release (security fixes
  until April 2028) and officially supports Python 3.14 from 5.2.8.
- **PATCH is disabled**: the contract only defines `PUT` (full update).
- **Duplicate email gives 409, not 400**: DRF would normally add a `UniqueValidator` (400);
  we declare the field ourselves and check in the view. The database's UNIQUE index is the
  final safety net for two simultaneous requests.
- **Emails are stored lower-case** and course codes upper-case, so `A@x.org` and `a@x.org`
  count as the same student.
- **All student fields are required**, including `dateOfBirth` (must be in the past) and
  `grade` (1-12).
- A missing/unknown `courseId` when enrolling is a **400** with `fieldErrors.courseId`.
- Only access tokens are issued (no refresh tokens) to keep the contract simple - when the
  token expires, log in again.
