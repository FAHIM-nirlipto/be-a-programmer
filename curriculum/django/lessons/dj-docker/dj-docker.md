---
id: dj-docker
title: "Docker for Django: Images, Containers and Compose"
module: dj-docker
order: 1
difficulty: advanced
minutes: 50
language: python
prerequisites: [dj-deployment]
objectives:
  - Explain images, containers, layers and volumes, and why Docker makes deployments reproducible.
  - Write a production-minded Dockerfile for Django (slim base, layer caching, non-root user, Gunicorn).
  - Run Django, PostgreSQL, Redis and a Celery worker together with docker compose.
  - Avoid the common pitfalls - secrets in images, cache-busting layer order, localhost confusion.
challenges: [dj-docker-ch-layer-order]
quiz:
  - type: choice
    question: Inside the web container, DATABASES uses HOST "localhost" and the connection is refused although the db service is running. Why?
    options:
      - "PostgreSQL does not support Docker"
      - "Each container has its own localhost; in compose, other services are reached by their service name, e.g. HOST=db"
      - "The port must be 80"
      - "Django cannot connect to databases in containers"
    answer: 1
    explanation: localhost inside a container is the container itself. Compose puts services on a shared network where the service name is the hostname.
  - type: choice
    question: Why copy requirements.txt and run pip install before COPY . . in the Dockerfile?
    options:
      - "pip needs the source code to be absent"
      - "Docker caches layers; if requirements.txt did not change, the slow install layer is reused even when your code changes"
      - "It makes the image smaller"
      - "It is required by Django"
    answer: 1
    explanation: A layer is rebuilt when its inputs or any earlier layer change. Putting rarely changing steps first keeps rebuilds fast.
  - type: output
    question: This mimics layer caching. Which steps are rebuilt? What does it print?
    code: |
      steps = ["FROM", "COPY requirements", "RUN pip", "COPY code", "RUN collectstatic"]
      first_changed = steps.index("COPY code")
      print(len(steps) - first_changed, steps[first_changed:][-1])
    answer: "2 RUN collectstatic"
    explanation: Once one layer changes, it and every layer after it are rebuilt; the earlier ones come from cache.
  - type: choice
    question: Where should DJANGO_SECRET_KEY come from in a containerised deployment?
    options:
      - "An ENV line in the Dockerfile"
      - "Copied .env file baked into the image"
      - "Runtime environment variables or a secret store provided when the container starts (compose env_file, orchestrator secrets)"
      - "Hard-coded in settings.py"
    answer: 2
    explanation: Anything in the image is visible to everyone who can pull it (docker history / inspect). Secrets are injected at run time.
  - type: output
    question: This mimics how a hostname is resolved inside the web container on the compose network. What does it print?
    code: |
      hosts = {"web": "172.18.0.4", "db": "172.18.0.2", "redis": "172.18.0.3"}
      def resolve(container, name):
          if name == "localhost":
              return container
          return name if name in hosts else "unknown host"
      print(resolve("web", "localhost"), resolve("web", "db"), resolve("web", "postgres"))
    answer: "web db unknown host"
    explanation: Inside a container, localhost is that container itself. Other services are found by their compose service name (db), not by the image name (postgres) - a name that is not a service cannot be resolved.
  - type: choice
    question: Students upload event posters. After every "docker compose up --build" the posters are gone, but the database rows that point to them are still there. What is the cause?
    options:
      - "PostgreSQL deletes file paths on restart"
      - "The posters were written to the container's own filesystem, which is thrown away when the container is recreated; the database survives because it is on a named volume"
      - "collectstatic removes the media folder"
      - "The .dockerignore file lists media/"
    answer: 1
    explanation: A recreated container starts from the image again, so files written into its writable layer are lost. Mount a volume at the media folder (media:/app/media) or use object storage. The .dockerignore entry only keeps local media out of the build.
exercise:
  prompt: >
    The simulator prints which Dockerfile steps Docker would rebuild after you edit `events/views.py`. With the current
    order every build reinstalls all dependencies. Reorder `STEPS` - and add a `COPY requirements.txt .` step whose
    only input is `requirements.txt` - so that only the code copy and collectstatic are rebuilt.
  language: python
  starter: |
    STEPS = [
        ("FROM python:3.12-slim", set()),
        ("COPY . .", {"*"}),
        ("RUN pip install -r requirements.txt", set()),
        ("RUN python manage.py collectstatic --noinput", set()),
    ]
    changed = {"events/views.py"}

    rebuild = False
    count = 0
    for instruction, inputs in STEPS:
        if inputs & changed or ("*" in inputs and changed):
            rebuild = True
        if rebuild:
            count += 1
        print("REBUILD" if rebuild else "CACHED", instruction)
    print(f"rebuilt {count} of {len(STEPS)} steps")
  expectedOutput: |
    CACHED FROM python:3.12-slim
    CACHED COPY requirements.txt .
    CACHED RUN pip install -r requirements.txt
    REBUILD COPY . .
    REBUILD RUN python manage.py collectstatic --noinput
    rebuilt 2 of 5 steps
  hint: The new step ("COPY requirements.txt .", {"requirements.txt"}) and the pip install step must come before ("COPY . .", {"*"}).
  solution: |
    STEPS = [
        ("FROM python:3.12-slim", set()),
        ("COPY requirements.txt .", {"requirements.txt"}),
        ("RUN pip install -r requirements.txt", set()),
        ("COPY . .", {"*"}),
        ("RUN python manage.py collectstatic --noinput", set()),
    ]
    changed = {"events/views.py"}

    rebuild = False
    count = 0
    for instruction, inputs in STEPS:
        if inputs & changed or ("*" in inputs and changed):
            rebuild = True
        if rebuild:
            count += 1
        print("REBUILD" if rebuild else "CACHED", instruction)
    print(f"rebuilt {count} of {len(STEPS)} steps")
---

## Why it matters

The deployment lesson needed a long list of steps on a server: install the right Python, system libraries for
PostgreSQL, Redis, nginx, environment variables, a process manager. Do it twice and you will do it differently twice.
Then a teammate on macOS cannot reproduce a bug from the Linux server, and the new intern spends a day installing
PostgreSQL.

**Docker** packages the application and everything it needs into an **image** that runs the same way on a laptop, in
CI and in production. `docker compose up` starts Django, PostgreSQL, Redis and a Celery worker with one command.
Most hosting platforms deploy containers, and "Dockerised the application" is a standard expectation in a backend
portfolio.

## The simple explanation

* **Image** - a read-only template: base OS + Python + your dependencies + your code. Built from a `Dockerfile`.
* **Layer** - each instruction in the Dockerfile produces a cached layer. If an instruction and everything before it
  are unchanged, Docker reuses the cached layer.
* **Container** - a running instance of an image, with its own filesystem, network and processes.
* **Volume** - storage that survives containers being recreated (database files, uploaded media).
* **Compose** - a YAML file (`compose.yaml`) describing several containers (services) and how they connect.

A container's filesystem is disposable: anything written inside it disappears when it is recreated, unless it is
in a volume.

## Real-world analogy

A Docker image is a **shipping container packed at the factory**. The ship, the train and the truck do not care what
is inside; they all handle the same standard box. The packing list (Dockerfile) is followed in order, and if the first
pallets are identical to last week's shipment, the warehouse reuses them instead of repacking (layer cache) - which is
why you put the heavy, rarely changing pallets (dependencies) at the back of the container and the small, frequently
changing boxes (your code) at the front.

## Visual explanation

```text
 Dockerfile                                  layer cache after editing events/views.py
 FROM python:3.12-slim                       cached
 ENV PYTHONDONTWRITEBYTECODE=1 ...           cached
 COPY requirements.txt .                     cached   (requirements.txt unchanged)
 RUN pip install -r requirements.txt         cached   (the slow step!)
 COPY . .                                    REBUILT  (code changed)
 RUN python manage.py collectstatic          REBUILT  (comes after a changed layer)

 compose.yaml:   web --- db (postgres:17)     volumes: pgdata, media
                  |  \-- redis (redis:7)
                worker (same image, celery command)
```

## Code example

```dockerfile
# Dockerfile
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
RUN DJANGO_SECRET_KEY=build-only python manage.py collectstatic --noinput \
    && useradd --create-home appuser \
    && chown -R appuser /app
USER appuser

EXPOSE 8000
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3"]
```

```text
# .dockerignore
.git
.venv
__pycache__/
*.pyc
.env
media/
staticfiles/
```

```yaml
# compose.yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: campus
      POSTGRES_USER: campus
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U campus -d campus"]
      interval: 5s
      retries: 10

  redis:
    image: redis:7-alpine

  web:
    build: .
    env_file: .env
    environment:
      DATABASE_URL: postgres://campus:${POSTGRES_PASSWORD}@db:5432/campus
      REDIS_URL: redis://redis:6379
    ports:
      - "8000:8000"
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started
    volumes:
      - media:/app/media

  worker:
    build: .
    command: celery -A config worker --loglevel=info
    env_file: .env
    environment:
      DATABASE_URL: postgres://campus:${POSTGRES_PASSWORD}@db:5432/campus
      REDIS_URL: redis://redis:6379
    depends_on: [db, redis]

volumes:
  pgdata:
  media:
```

Everyday commands:

```bash
docker compose up --build -d
docker compose exec web python manage.py migrate
docker compose exec web python manage.py createsuperuser
docker compose logs -f web worker
docker compose down            # add -v only if you really want to delete the database volume
```

## Step-by-step walkthrough

1. `python:3.12-slim` is a small official base image; pin the minor version so builds are reproducible.
2. `PYTHONUNBUFFERED=1` makes logs appear immediately in `docker logs`; `PYTHONDONTWRITEBYTECODE=1` avoids `.pyc`
   clutter.
3. Copying `requirements.txt` alone first means the expensive `pip install` layer is reused until dependencies change.
4. `.dockerignore` keeps `.git`, virtualenvs and **`.env` secrets** out of the build context and the image.
5. `collectstatic` runs at build time (static files are part of the code). It gets a throwaway secret only because
   settings demand one; the real secret arrives at run time.
6. `USER appuser` - a process escaping the app should not be root inside the container.
7. Gunicorn binds to `0.0.0.0` *inside* the container, because traffic arrives from the container network (nginx or
   the platform's load balancer); the host decides what is published with `ports`.
8. In compose, `db` and `redis` are hostnames. The healthcheck plus `condition: service_healthy` delays the web
   container until PostgreSQL accepts connections. The `worker` reuses the same image with a different command.
9. Named volumes `pgdata` and `media` survive `docker compose down`; `down -v` deletes them.

## Another worked example

The exercise and the challenge of this lesson model the **layer cache**. The other idea beginners find hard to
believe is that a container's filesystem is disposable. This small pure-Python model shows what happens to two files
the web container writes - an uploaded poster and a generated report - when the container is recreated by the next
deploy.

```python
IMAGE = {"/app/manage.py": "code v1", "/app/staticfiles/app.css": "css v1"}
VOLUMES = {"media": {}}          # named volumes live outside any container


class Container:
    def __init__(self, image, mounts):
        self.files = dict(image)             # a fresh copy of the image layers
        self.mounts = mounts                 # {path prefix: volume name}

    def write(self, path, content):
        for prefix, volume in self.mounts.items():
            if path.startswith(prefix):
                VOLUMES[volume][path] = content
                return
        self.files[path] = content           # writable layer: dies with the container

    def exists(self, path):
        return path in self.files or any(path in v for v in VOLUMES.values())


web = Container(IMAGE, {"/app/media/": "media"})
web.write("/app/media/poster.png", "uploaded poster")
web.write("/app/tmp/report.csv", "generated report")
print("before:", web.exists("/app/media/poster.png"), web.exists("/app/tmp/report.csv"))

# docker compose up --build  ->  the old container is removed, a new one is created
web = Container(IMAGE, {"/app/media/": "media"})
print("after: ", web.exists("/app/media/poster.png"), web.exists("/app/tmp/report.csv"))
print("code still there:", web.exists("/app/manage.py"))
```

What is new here:

* A container starts as a **fresh copy of the image**. Everything it writes afterwards goes into a thin writable layer
  that belongs to that one container - `self.files` in the model.
* A path below a mount point (`/app/media/`, the `media:/app/media` line in `compose.yaml`) is redirected into the
  **volume**, which lives outside the container - the module-level `VOLUMES` dictionary.
* While the first container runs, both files exist: `before: True True`. That is exactly why the problem is not
  noticed during development.
* After the redeploy the output is `after:  True False`: the poster is still there because it is in the volume, the
  report in `/app/tmp/` is gone with the old container. `code still there: True` - code comes from the image, so it
  is always back.
* The rule to take away: **image = code, volume = data**. Anything a user would miss after a redeploy (uploads,
  database files) must live in a volume or in an external service, never in the container's own filesystem.

## Common mistakes

* **`COPY . .` before `pip install`** - every code edit reinstalls all dependencies (see the challenge).
* **Secrets in the image** - `ENV SECRET_KEY=...` or copying `.env`; anyone with the image can read them.
* **Using `localhost` for other services** instead of the service name.
* **Running migrations automatically in every replica at start-up** - several containers race; run them once as a
  release step or a one-off job.
* **Writing uploads into the container filesystem** - they vanish on redeploy; use a volume or object storage.
* **Huge images** from full `python:3.12` bases, build tools left in the final image, or no `.dockerignore`.

## Try it yourself

Three short drills. The first two are small Python programs for the Playground; the third needs only the
`compose.yaml` above and a piece of paper.

1. **A dependency change.** Take the fixed `STEPS` list from the exercise (five steps) and set
   `changed = {"requirements.txt"}`. Before running it, predict the result. *Expected:* `FROM` is `CACHED`, the other
   four steps are `REBUILD`, and the last line is `rebuilt 4 of 5 steps` - a new dependency costs a full install, and
   that is correct.
2. **Start order.** Store `depends = {"db": [], "redis": [], "web": ["db", "redis"], "worker": ["db", "redis"],
   "nginx": ["web"]}`. Write a function `start(service)` that first starts everything the service depends on, then
   appends the service to a `started` list (never twice). Call it for `"nginx"` and then `"worker"` and print the
   list joined with spaces. *Expected:* `db redis web nginx worker`.
3. **Read the compose file.** Without running anything, answer: (a) which hostname and port does the worker use to
   reach Redis, (b) which services can a browser on the host machine reach directly, (c) what is lost after
   `docker compose down -v`? *Expected:* (a) `redis:6379`; (b) only `web`, through the published port `8000` -
   `db` and `redis` publish no ports; (c) the `pgdata` and `media` volumes, so the whole database and every upload.

Whenever a containerised app behaves strangely, ask two questions first: "which container am I in?" (that decides
what `localhost` means) and "where is this file really stored?" (image, writable layer or volume).

## Mini assignment

Containerise the Campus Events project: write the `Dockerfile`, `.dockerignore` and `compose.yaml` with web, worker,
db and redis. Measure the build time from scratch, then edit a view and rebuild - the second build should take seconds.
Run `docker history` on your image and confirm no secret appears. Finally, run the test suite inside the container
with `docker compose run --rm web python manage.py test`.

## Summary

* Image = layered, cached template; container = running instance; volume = data that survives.
* Order the Dockerfile from rarely to frequently changing: base, dependencies, code, build steps.
* Use a slim base, `.dockerignore`, a non-root user and Gunicorn as the command; inject secrets at run time.
* Compose wires web, worker, PostgreSQL and Redis together by service name.
* Next: **production configuration** - settings, environment variables and the final checklist.
