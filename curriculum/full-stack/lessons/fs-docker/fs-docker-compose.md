---
id: fs-docker-compose
title: "Multi-Stage Builds and Docker Compose for a Full Stack App"
module: fs-docker
order: 2
difficulty: intermediate
minutes: 50
language: javascript
prerequisites: [fs-docker-basics]
objectives:
  - Write multi-stage Dockerfiles that build a Spring Boot jar and a Vite React app into small runtime images.
  - Describe a frontend, backend and database stack in a compose.yaml file.
  - Connect services by name on the Compose network and keep database data in a named volume.
  - Start services in a safe order with health checks and depends_on conditions.
challenges: [fs-docker-ch-layer-cache, fs-docker-ch-port-mapping]
quiz:
  - type: choice
    question: What is the main benefit of a multi-stage build?
    options:
      - "The build runs on several machines"
      - "Build tools (JDK, Maven, node_modules) stay in the build stage; the final image contains only what is needed to run, so it is smaller and has less attack surface"
      - "It lets one image contain two applications"
      - "It disables the layer cache"
    answer: 1
    explanation: Only the files you COPY --from the build stage end up in the final image. A Spring Boot image drops from roughly 800 MB with a full JDK and Maven to a JRE plus one jar.
  - type: choice
    question: "Inside the Compose network, how should the backend container reach the PostgreSQL service named db?"
    options:
      - "jdbc:postgresql://localhost:5432/shop"
      - "jdbc:postgresql://db:5432/shop"
      - "jdbc:postgresql://127.0.0.1:5433/shop"
      - "It cannot - containers cannot talk to each other"
    answer: 1
    explanation: Compose puts all services on one network where each service name is a DNS name. localhost would mean the backend container itself.
  - type: choice
    question: "The backend has depends_on: [db] (short form) and crashes on startup with 'Connection refused'. Why?"
    options:
      - "depends_on is ignored by Compose"
      - "The short form only waits for the db container to START, not for PostgreSQL to be ready to accept connections"
      - "The database image is broken"
      - "The port mapping is wrong"
    answer: 1
    explanation: Add a healthcheck to db and use depends_on with condition service_healthy, and still make the app retry connections - in production nobody orders your startup for you.
  - type: output
    question: "Compose replaces ${VAR:-default} with the default when VAR is unset OR empty. This model does the same - what does it print?"
    code: |
      const env = { DB_PASSWORD: "" };
      const value = env.DB_PASSWORD || "devpass";
      console.log(`password=${value}`);
    answer: "password=devpass"
    explanation: The empty string is falsy, so || picks the default - matching the :- rule. (${VAR-default} without the colon only applies the default when VAR is unset.)
  - type: choice
    question: Which command stops the stack AND deletes the database volume?
    options: ["docker compose stop", "docker compose down", "docker compose down -v", "docker compose restart"]
    answer: 2
    explanation: down removes containers and the network; -v also removes named volumes. Use it deliberately - it deletes your local data.
  - type: output
    question: A service publishes ports in Compose as "HOST:CONTAINER". What does this print?
    code: |
      const mapping = "5433:5432";
      const [host, container] = mapping.split(":");
      console.log(`desktop client -> ${host}, backend -> db:${container}`);
    answer: "desktop client -> 5433, backend -> db:5432"
    explanation: Programs on your computer use the published host port 5433. Containers on the Compose network talk to the container port 5432 directly.
  - type: choice
    question: You changed Java code and ran `docker compose up -d`, but the API behaves as before. What is the most likely reason?
    options:
      - "Compose reused the existing image; rebuild it with docker compose up -d --build"
      - "The database cached the old code"
      - "Java code cannot run in containers"
      - "The named volume holds the old jar by design"
    answer: 0
    explanation: up does not rebuild an image that already exists. --build compiles the new source into a new image and recreates the container.
exercise:
  prompt: >
    Complete `interpolate` so it also supports Compose's `${NAME:-default}` form - the default is used when the
    variable is missing or empty. `${NAME}` without a default becomes an empty string when missing.
  language: javascript
  starter: |
    function interpolate(text, env) {
      return text.replace(/\$\{(\w+)\}/g, (match, name) => env[name] ?? "");
    }

    const env = { DB_USER: "shop", DB_PASSWORD: "" };
    console.log(interpolate("user=${DB_USER}", env));
    console.log(interpolate("password=${DB_PASSWORD:-devpass}", env));
    console.log(interpolate("url=jdbc:postgresql://${DB_HOST:-db}:${DB_PORT:-5432}/shop", env));
    console.log(interpolate("debug=${DEBUG}!", env));
  expectedOutput: |
    user=shop
    password=devpass
    url=jdbc:postgresql://db:5432/shop
    debug=!
  hint: "Extend the regular expression with an optional group: /\\$\\{(\\w+)(?::-([^}]*))?\\}/g. In the callback, return the default when it exists and the value is undefined or \"\"."
  solution: |
    function interpolate(text, env) {
      return text.replace(/\$\{(\w+)(?::-([^}]*))?\}/g, (match, name, fallback) => {
        const value = env[name];
        if (fallback !== undefined && (value === undefined || value === "")) return fallback;
        return value ?? "";
      });
    }

    const env = { DB_USER: "shop", DB_PASSWORD: "" };
    console.log(interpolate("user=${DB_USER}", env));
    console.log(interpolate("password=${DB_PASSWORD:-devpass}", env));
    console.log(interpolate("url=jdbc:postgresql://${DB_HOST:-db}:${DB_PORT:-5432}/shop", env));
    console.log(interpolate("debug=${DEBUG}!", env));
---

## Why it matters

A real full stack project is at least three processes: a frontend, a backend and a database. Asking every new
teammate to install the right JDK, Node and PostgreSQL versions and start them in the right order wastes a day and
still produces "works on my machine" bugs. With good images and one `compose.yaml`, the whole stack starts with a
single command - `docker compose up` - identically on every laptop and in CI. Small, production-ready images are what
you then ship to the server.

## The simple explanation

**Multi-stage builds.** Building an app needs heavy tools (a JDK and Maven, or Node and `node_modules`); running it
needs far less (a JRE and one jar, or just static files). A multi-stage Dockerfile has several `FROM` lines. Early
stages build; the last stage starts from a small base image and copies **only the build output** with
`COPY --from=<stage>`. Everything else is thrown away.

```text
 stage "build"  (maven + JDK, ~800 MB)          final image (JRE only, much smaller)
 +-----------------------------------+          +---------------------------+
 | pom.xml, src/, ~/.m2 dependencies | -- jar ->| eclipse-temurin:21-jre    |
 | target/shop-1.0.0.jar             |          | /app/app.jar              |
 +-----------------------------------+          +---------------------------+
          discarded                                  pushed and deployed
```

**Docker Compose** describes several containers in one YAML file. For each **service** you say which image to use
(or what to `build`), its environment variables, published ports, volumes and dependencies. Compose creates a
private **network** on which every service name is also a hostname - the backend reaches PostgreSQL at `db:5432`.
It also creates the named **volumes**, so `docker compose down` and `up` keep your data.

## Real-world analogy

A multi-stage build is a bakery with a kitchen and a shop window. The kitchen is full of mixers, flour sacks and
ovens (build tools); only the finished cakes go into the window (the runtime image). Customers never see the mixers,
and the window stays small and clean. Docker Compose is the shopping-mall floor plan: it lists every shop, its
address on the internal corridor (service names), which ones share a storeroom (volumes), and that the cafe opens
only after the water supply is confirmed working (`depends_on` with a health check).

## Code example

A multi-stage Dockerfile for a Spring Boot backend (`backend/Dockerfile`):

```dockerfile norun
# ---- build stage: full JDK and Maven ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B package -DskipTests

# ---- runtime stage: JRE plus the jar, nothing else ----
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /src/target/*.jar app.jar
EXPOSE 8080
USER 1000
ENTRYPOINT ["java", "-jar", "app.jar"]
```

And for a Vite React frontend served by Nginx (`frontend/Dockerfile`):

```dockerfile norun
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vite bakes VITE_* variables into the bundle at BUILD time - never put secrets here
ARG VITE_API_URL=/api
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

The whole stack in `compose.yaml` at the repository root:

```yaml norun
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: shop
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: ${DB_PASSWORD:-devpass}
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5433:5432"            # optional: lets you connect from a desktop SQL client
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U shop -d shop"]
      interval: 5s
      timeout: 3s
      retries: 10

  backend:
    build: ./backend
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/shop
      SPRING_DATASOURCE_USERNAME: shop
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD:-devpass}
    depends_on:
      db:
        condition: service_healthy
    ports:
      - "8080:8080"

  frontend:
    build: ./frontend
    depends_on:
      - backend
    ports:
      - "5173:80"              # nginx.conf proxies /api/ to http://backend:8080

volumes:
  pgdata:
```

```bash norun
docker compose up -d --build     # build images and start everything in the background
docker compose ps                # status and health of each service
docker compose logs -f backend   # follow one service's logs
docker compose exec db psql -U shop shop
docker compose down              # stop and remove containers (the pgdata volume stays)
```

What `condition: service_healthy` does, as a runnable model - each service starts only when its dependencies meet
their condition:

```javascript
const services = {
  db:       { dependsOn: {}, checksToHealthy: 3 },
  backend:  { dependsOn: { db: "service_healthy" }, checksToHealthy: 2 },
  frontend: { dependsOn: { backend: "service_started" }, checksToHealthy: 1 },
};
const state = {};
const total = Object.keys(services).length;

for (let t = 1; t <= 10 && Object.values(state).filter(s => s.healthy).length < total; t++) {
  const events = [];
  for (const [name, s] of Object.entries(state)) {
    if (!s.healthy && ++s.checks >= services[name].checksToHealthy) {
      s.healthy = true;
      events.push(`${name} healthy`);
    }
  }
  for (const [name, svc] of Object.entries(services)) {
    if (state[name]) continue;
    const ready = Object.entries(svc.dependsOn).every(([dep, condition]) =>
      state[dep] && (condition === "service_started" || state[dep].healthy));
    if (ready) {
      state[name] = { checks: 0, healthy: false };
      events.push(`start ${name}`);
    }
  }
  console.log(`t=${t}: ${events.join(", ") || "waiting"}`);
}
```

## Step-by-step walkthrough

1. `AS build` names the first stage. `dependency:go-offline` downloads Maven dependencies in their own layer, so they
   are cached until `pom.xml` changes - the same trick as copying `package.json` first.
2. The second `FROM` starts a fresh, small image. `COPY --from=build` takes only the jar; Maven, the JDK, the source
   code and the local repository never reach the final image.
3. The frontend build stage runs `npm run build`; the runtime stage is plain Nginx serving `dist/`. The final image
   has no Node.js at all. Its `nginx.conf` uses `try_files $uri /index.html` for client-side routes and proxies
   `/api/` to `http://backend:8080`, so the browser talks to one origin and CORS is not needed.
4. In `compose.yaml`, `db` uses an official image, a named volume for its data directory and a `healthcheck` that
   asks PostgreSQL itself whether it accepts connections.
5. `backend` uses `db` as the hostname in its JDBC URL. Spring Boot maps `SPRING_DATASOURCE_URL` to
   `spring.datasource.url`, so the same jar runs locally and in Compose with different settings.
6. `depends_on` with `condition: service_healthy` holds the backend back until the health check passes. In the model,
   `db` needs three checks, so the backend and frontend start only at `t=4`.
7. `${DB_PASSWORD:-devpass}` is read from your shell or a `.env` file next to `compose.yaml`, with a development
   default. The top-level `volumes:` declares `pgdata`, which survives `down` (but not `down -v`).
8. The old `version: "3.8"` line is obsolete in the current Compose specification - modern `docker compose` ignores
   it, so leave it out.

## Another worked example

The first model showed *waiting*. This one answers a different question: **in what order** does Compose start the
services, and what happens when two services depend on each other?

```javascript
function startOrder(services) {
  const order = [];
  const done = new Set();
  const visiting = new Set();

  function visit(name, path) {
    if (done.has(name)) return;
    if (!(name in services)) throw new Error(`undefined service: ${name}`);
    if (visiting.has(name)) throw new Error(`dependency cycle: ${[...path, name].join(" -> ")}`);
    visiting.add(name);
    for (const dependency of services[name]) visit(dependency, [...path, name]);
    visiting.delete(name);
    done.add(name);
    order.push(name);
  }

  for (const name of Object.keys(services)) visit(name, []);
  return order;
}

function report(services) {
  try {
    console.log(startOrder(services).join(", "));
  } catch (error) {
    console.log(error.message);
  }
}

report({ frontend: ["backend"], backend: ["db", "cache"], db: [], cache: [] });
report({ backend: ["worker"], worker: ["backend"] });
report({ backend: ["mail"] });
```

What is new here:

* A service is added only after everything it depends on, however the services are listed in the file. This walk is
  called a **topological sort**.
* A **cycle** has no valid start order, so it must be reported. Compose also refuses a file with circular
  `depends_on`.
* A dependency on a service that does not exist is caught early, which is usually a typo in the name.
* The output is `db, cache, backend, frontend`, then `dependency cycle: backend -> worker -> backend`, then
  `undefined service: mail`.

## Common mistakes

* **`localhost` in connection strings** inside containers. Use the service name (`db`, `backend`).
* **Short-form `depends_on`** and expecting the database to be ready. Use a health check and `service_healthy`, and
  give the app connection retries anyway.
* **Single-stage images with the full JDK, Maven or `node_modules`** - huge images, slow deploys, more
  vulnerabilities.
* **`docker compose down -v` by habit** - it deletes the database volume.
* **Secrets committed in `compose.yaml`.** Use `${VAR}` with a git-ignored `.env`, or Compose secrets.
* **Publishing the database port in production.** `5433:5432` is a development convenience; in production only the
  reverse proxy should be reachable.
* **Forgetting `--build`** after changing code, then wondering why the old version is still running.

## Try it yourself

Use the two JavaScript models.

1. **A slower database.** Set `db.checksToHealthy` to `5` in the first model. *Expected:* `start backend` now
   appears at `t=6`.
2. **A cache.** Add a `cache` service with no dependencies and `checksToHealthy: 1`, and make `backend` also need it
   as `service_healthy`. *Expected:* `start cache` is printed at `t=1`, and `backend` still starts at `t=4`.
3. **Shutdown order.** Add `stopOrder(services)`, which returns the reverse of `startOrder`. *Expected:* for the
   first report it gives `frontend, backend, cache, db`.

Draw the services and arrows on paper first; most Compose mistakes are visible in the drawing.

## Mini assignment

Containerise a full stack project of yours: a multi-stage Dockerfile for the backend (Spring Boot jar or Django with
Gunicorn), a multi-stage Dockerfile for the React app ending in `nginx:alpine`, and a `compose.yaml` with the
database, a health check, a named volume and `depends_on: condition: service_healthy`. Check the image sizes with
`docker images` and compare them with a single-stage build. Add a "Run with Docker" section to your README - one
command, `docker compose up --build`, should be all a reviewer needs.

## Summary

* Multi-stage builds compile in a heavy stage and copy only the output into a small runtime image.
* A Spring Boot image needs a JRE and the jar; a Vite app needs only static files behind Nginx.
* `compose.yaml` declares services, environment, ports, volumes and dependencies; service names are hostnames.
* Use health checks with `condition: service_healthy`, named volumes for data, and `${VAR:-default}` for config.
* Next: automate building, testing and shipping these images on every push with **CI/CD**.
