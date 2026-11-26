# Django examples

The Django track's main worked example is a complete, tested REST API:

**[`starter-projects/python-django/student-management`](../../starter-projects/python-django/student-management)**

Set it up with its [README](../../starter-projects/python-django/student-management/README.md),
then read the code in this order - each step builds on the previous one:

| # | File | What you learn |
|---|---|---|
| 1 | `students/models.py` | Models, fields, constraints, relations (ForeignKey, many-to-many *through*) |
| 2 | `students/migrations/0001_initial.py` | What `makemigrations` generates (try `manage.py sqlmigrate students 0001`) |
| 3 | `config/settings/base.py` -> `dev.py` / `prod.py` / `test.py` | Settings split by environment, env vars |
| 4 | `students/serializers.py` | JSON <-> model, camelCase fields, validation |
| 5 | `students/views.py` + `students/urls.py` + `config/urls.py` | ViewSets, routers, URL mounting, 409 conflicts, transactions |
| 6 | `config/exceptions.py` | One custom exception handler for every error |
| 7 | `config/pagination.py`, `config/sorting.py`, `students/filters.py` | Paging, sorting, search (django-filter) |
| 8 | `accounts/views.py`, `accounts/tokens.py`, `accounts/permissions.py` | Register/login, JWT, 401 vs 403, roles |
| 9 | `students/management/commands/seed.py` | Writing your own `manage.py` command |
| 10 | `students/tests/base.py` -> `test_students_api.py` -> `test_courses_api.py`, `accounts/tests.py` | API testing with `APITestCase` |
| 11 | `docs/LEARNING_GUIDE.md` | Rebuild the whole thing yourself, milestone by milestone |

Related small examples in [`coding-examples/python`](../python):
[`sqlite-crud`](../python/sqlite-crud) (raw SQL - what the Django ORM does for you) and
[`pytest-basics`](../python/pytest-basics) (testing fundamentals).
