---
id: spring-docker
title: "Docker for Spring Boot: Images and Compose"
module: spring-docker
order: 1
difficulty: intermediate
minutes: 45
language: java
prerequisites: [spring-testing]
objectives:
  - Explain images, containers, layers and why a container makes deployments reproducible.
  - Write a multi-stage Dockerfile for a Spring Boot 3.5 / Java 21 application that runs as a non-root user.
  - Run the API together with PostgreSQL using docker compose, environment variables and health checks.
  - Know the alternatives - Cloud Native Buildpacks and Spring Boot's Docker Compose support for development.
challenges: [spring-docker-ch-read-dockerfile, spring-docker-ch-compose-localhost]
quiz:
  - type: choice
    question: Why use a multi-stage Dockerfile?
    options:
      - "To run two applications in one container"
      - "So the final image contains only the JRE and the built JAR, not Maven, sources or the JDK"
      - "Docker requires at least two stages"
      - "To make the build slower but safer"
    answer: 1
    explanation: The build stage has heavy tools; the runtime stage copies just the result, giving a smaller image with less attack surface.
  - type: choice
    question: Inside docker compose, the API container connects to PostgreSQL defined as service "db". Which JDBC URL is right?
    options:
      - "jdbc:postgresql://localhost:5432/library"
      - "jdbc:postgresql://db:5432/library"
      - "jdbc:postgresql://127.0.0.1:5432/library"
      - "jdbc:postgresql://host.docker.internal/library"
    answer: 1
    explanation: Compose puts services on a shared network where each service name is a hostname. Inside a container, localhost is the container itself.
  - type: choice
    question: Why should the container run as a non-root user?
    options:
      - "Root cannot run Java"
      - "If the application is compromised, the attacker gets fewer privileges inside the container and on the host"
      - "Spring Boot refuses to start as root"
      - "It makes the image smaller"
    answer: 1
    explanation: Least privilege limits the damage of a vulnerability.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      String line = "DB_PASSWORD=a=b=c";
      String[] two = line.split("=", 2);
      String[] all = line.split("=");
      System.out.println(two[1] + " " + all.length);
    answer: "a=b=c 4"
    explanation: A limit of 2 splits only at the first '=', so values may contain '='. Without a limit you get every piece.
  - type: output
    question: "Spring Boot maps environment variables to property names. What does this plain-Java code print?"
    code: |
      String env = "SPRING_DATASOURCE_URL";
      String property = env.toLowerCase().replace('_', '.');
      System.out.println(property + " " + property.split("\\.").length);
    answer: "spring.datasource.url 3"
    explanation: Lower-casing and turning '_' into '.' gives the property name spring.datasource.url, which has three parts. That is why a container can be configured without any file inside the image.
  - type: choice
    question: "You changed one line in BookService.java and rebuild the image with the lesson's Dockerfile. Which steps of the build stage run again?"
    options:
      - "All of them - Docker always rebuilds every layer"
      - "Only COPY src src and the ./mvnw package step after it; the dependency download stays cached"
      - "Only the dependency download"
      - "None - the old image is reused completely"
    answer: 1
    explanation: A layer is reused while its instruction and its input files are unchanged. pom.xml did not change, so the dependency layer is cached; src changed, so that COPY and every step after it are rebuilt.
exercise:
  prompt: >
    Containers are configured through environment variables, often from an .env file. Parse the .env lines:
    skip blank lines and # comments, split only at the first '=', apply defaults (DB_HOST=localhost,
    DB_PORT=5432, DB_NAME=library) and print the derived Spring settings. Never print the password itself -
    only its length. The starter crashes on the blank line and ignores the defaults.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        public static void main(String[] args) {
            List<String> envFile = List.of(
                    "# database",
                    "DB_HOST=db",
                    "DB_NAME=library",
                    "",
                    "SPRING_PROFILES_ACTIVE=prod",
                    "DB_PASSWORD=s3cret=with=equals");
            Map<String, String> env = new HashMap<>();
            for (String line : envFile) {
                String[] p = line.split("=");
                env.put(p[0], p[1]);
            }
            System.out.println("SPRING_DATASOURCE_URL=jdbc:postgresql://" + env.get("DB_HOST") + ":"
                    + env.get("DB_PORT") + "/" + env.get("DB_NAME"));
            System.out.println("SPRING_PROFILES_ACTIVE=" + env.get("SPRING_PROFILES_ACTIVE"));
            System.out.println("DB_PASSWORD length=" + env.get("DB_PASSWORD").length());
        }
    }
  expectedOutput: |
    SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/library
    SPRING_PROFILES_ACTIVE=prod
    DB_PASSWORD length=18
  hint: "Start env with the defaults (new HashMap<>(Map.of(...))), skip lines where line.isBlank() || line.startsWith(\"#\"), and use line.split(\"=\", 2)."
  solution: |
    import java.util.*;

    public class Main {
        public static void main(String[] args) {
            List<String> envFile = List.of(
                    "# database",
                    "DB_HOST=db",
                    "DB_NAME=library",
                    "",
                    "SPRING_PROFILES_ACTIVE=prod",
                    "DB_PASSWORD=s3cret=with=equals");
            Map<String, String> env = new HashMap<>(Map.of(
                    "DB_HOST", "localhost",
                    "DB_PORT", "5432",
                    "DB_NAME", "library"));
            for (String line : envFile) {
                if (line.isBlank() || line.startsWith("#")) continue;
                String[] p = line.split("=", 2);
                env.put(p[0].trim(), p.length > 1 ? p[1].trim() : "");
            }
            System.out.println("SPRING_DATASOURCE_URL=jdbc:postgresql://" + env.get("DB_HOST") + ":"
                    + env.get("DB_PORT") + "/" + env.get("DB_NAME"));
            System.out.println("SPRING_PROFILES_ACTIVE=" + env.get("SPRING_PROFILES_ACTIVE"));
            System.out.println("DB_PASSWORD length=" + env.get("DB_PASSWORD").length());
        }
    }
---

## Why it matters

"It works on my machine" is the oldest excuse in software. The Library API needs a specific Java version, a
PostgreSQL database, environment variables and a port. A **container image** packages the application with its
runtime into one artifact that runs the same way on your laptop, in CI and on a production server. Docker is now
basic equipment for backend developers: job descriptions ask for it, and portfolio reviewers like nothing more
than `docker compose up` followed by a working API.

## The simple explanation

* An **image** is a read-only template: an operating-system base, a Java runtime, your JAR and a start command. It is
  built from a recipe called a **Dockerfile**.
* A **container** is a running instance of an image, isolated from other processes, with its own filesystem and
  network.
* Images are made of **layers**. Each Dockerfile instruction adds one; unchanged layers are cached, so rebuilding after
  a code change only redoes the last steps.
* **Docker Compose** describes several containers that belong together - the API and PostgreSQL - in one
  `compose.yaml` and starts them with one command.

Configuration enters containers through **environment variables**, which Spring Boot maps to properties
(`SPRING_DATASOURCE_URL` -> `spring.datasource.url`) exactly as you learned in the configuration lesson.

## Real-world analogy

Shipping containers changed world trade because every container has the same shape: a crane in Chittagong and a
crane in Rotterdam can handle it without knowing whether it holds clothes or rice. A Docker image is the same idea
for software. The server does not need to know that your app is Java 21 with Spring Boot 3.5 - it only needs to
run "a container". The Dockerfile is the packing list; Compose is the cargo plan saying which containers travel
together and how they connect.

## Visual explanation

```text
 Dockerfile (multi-stage)
 ┌──────────── stage "build" (eclipse-temurin:21-jdk) ────────────┐
 │ copy pom.xml + mvnw -> download dependencies (cached layer)    │
 │ copy src -> ./mvnw package -> target/library.jar               │
 └────────────────────────────────┬───────────────────────────────┘
                                  │ COPY --from=build  (only the JAR)
 ┌──────────── stage "runtime" (eclipse-temurin:21-jre) ──────────┐
 │ user: app (non-root)    ENTRYPOINT java -jar /app/app.jar      │
 └────────────────────────────────────────────────────────────────┘

 compose network "library_default"
   [ api : 8080 ] ──── jdbc:postgresql://db:5432/library ────> [ db : postgres:16 ]
        ^ published to host port 8080                            volume: pgdata
```

## Code example

`Dockerfile` in the project root:

```dockerfile
# ---- build stage ----
FROM eclipse-temurin:21-jdk AS build
WORKDIR /workspace
COPY mvnw pom.xml ./
COPY .mvn .mvn
RUN ./mvnw -q dependency:go-offline          # cached until pom.xml changes
COPY src src
RUN ./mvnw -q package -DskipTests && cp target/*.jar app.jar

# ---- runtime stage ----
FROM eclipse-temurin:21-jre
RUN groupadd --system app && useradd --system --gid app app
WORKDIR /app
COPY --from=build /workspace/app.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]
```

`.dockerignore` keeps the build context small and secrets out of the image:

```text
target/
.git/
.idea/
*.iml
.env
```

`compose.yaml`:

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: library
      POSTGRES_USER: library
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U library -d library"]
      interval: 5s
      retries: 10

  api:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_PROFILES_ACTIVE: prod
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/library
      SPRING_DATASOURCE_USERNAME: library
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:
```

```bash
echo "DB_PASSWORD=change-me-locally"      >  .env     # not committed
echo "JWT_SECRET=$(openssl rand -base64 32)" >> .env
docker compose up --build -d
docker compose logs -f api
curl -i localhost:8080/actuator/health
docker compose down            # add -v to also delete the database volume
```

## Step-by-step walkthrough

1. The **build stage** uses the full JDK. Copying `pom.xml` before `src` means the slow dependency download is
   cached and only re-runs when dependencies change.
2. `./mvnw package -DskipTests` builds the executable JAR. Tests run in CI before the image is built, not inside it.
3. The **runtime stage** starts from the much smaller JRE image and copies only `app.jar`. Maven, the JDK and the
   source code never reach production.
4. `useradd --system app` and `USER app` make the JVM run without root privileges.
5. `-XX:MaxRAMPercentage=75` lets the JVM size its heap from the container's memory limit (modern JVMs are
   container-aware) while leaving room for metaspace, threads and buffers.
6. In Compose, `db` is reachable from `api` under the hostname `db`. `depends_on` with `service_healthy` waits for
   `pg_isready` instead of just "container started", avoiding connection errors at boot.
7. `${DB_PASSWORD}` is read from the `.env` file next to `compose.yaml`; the file is listed in `.dockerignore` and
   `.gitignore`. The named volume `pgdata` keeps data across restarts.

Two alternatives worth knowing: `./mvnw spring-boot:build-image` builds an optimised, non-root image with Cloud
Native Buildpacks - no Dockerfile needed. And for local development, the `spring-boot-docker-compose` dependency
(Boot 3.1+) starts the services in your `compose.yaml` automatically when you run the app from the IDE and wires
the connection details for you.

## Another worked example

The walkthrough claimed that copying `pom.xml` before `src` keeps the slow dependency download cached. You can
check that claim without Docker: the rule of the layer cache is small enough to simulate in plain Java. Each step
lists what it reads from the build context, and one changed file decides which layers are reused.

```java
import java.util.*;

public class Main {
    record Step(String instruction, Set<String> reads) {}    // reads = what the step takes from the build context

    static void build(String title, List<Step> steps, String changed) {
        System.out.println(title);
        boolean cacheBroken = false;
        int rebuilt = 0;
        for (Step s : steps) {
            if (s.reads().contains(changed)) cacheBroken = true;    // from here on nothing is reused
            if (cacheBroken) rebuilt++;
            System.out.println("  " + (cacheBroken ? "REBUILD " : "CACHED  ") + s.instruction());
        }
        System.out.println("  -> " + rebuilt + " of " + steps.size() + " layers rebuilt");
    }

    public static void main(String[] args) {
        List<Step> good = List.of(
                new Step("COPY mvnw pom.xml ./", Set.of("pom.xml")),
                new Step("RUN ./mvnw dependency:go-offline", Set.of()),
                new Step("COPY src src", Set.of("src")),
                new Step("RUN ./mvnw package", Set.of()));
        List<Step> naive = List.of(
                new Step("COPY . .", Set.of("pom.xml", "src")),
                new Step("RUN ./mvnw dependency:go-offline", Set.of()),
                new Step("RUN ./mvnw package", Set.of()));
        build("good order, src changed:", good, "src");
        build("naive order, src changed:", naive, "src");
        build("good order, pom.xml changed:", good, "pom.xml");
    }
}
```

What is new here:

* The cache is a **chain**: once one layer has to be rebuilt, every layer after it is rebuilt too, even a `RUN`
  step whose own text did not change. That is the single `cacheBroken` flag.
* With the good order and a change in `src`, the output is two `CACHED` lines, two `REBUILD` lines and
  `-> 2 of 4 layers rebuilt` - the dependency download is skipped.
* With the naive `COPY . .` the same code change gives `-> 3 of 3 layers rebuilt`: the first layer already reads
  `src`, so Maven downloads every dependency again on each build.
* Changing `pom.xml` breaks the cache at the very first step (`-> 4 of 4 layers rebuilt`). That is correct and
  wanted: new dependencies must be downloaded.
* The practical rule follows directly: order a Dockerfile from "changes rarely" at the top to "changes on every
  commit" at the bottom.

## Common mistakes

* **`localhost` inside a container.** It points at the container itself. Use the Compose service name.
* **Building with the JDK and shipping it.** Images of 600+ MB with compilers inside. Use multi-stage builds.
* **Secrets in the image** via `ENV DB_PASSWORD=...` or a copied `.env`. Anyone with the image can read them.
* **`latest` tags everywhere.** `postgres:latest` changes under you; pin major versions like `postgres:16-alpine`.
* **Running as root** because it is the default.
* **Losing data** with `docker compose down -v`, which deletes named volumes.

## Try it yourself

Three short drills in plain Java - no Docker needed. Write each one in the Playground, run it and compare with the
expected result.

1. **A change that touches nothing.** In the worked example add the call
   `build("good order, README changed:", good, "README.md")`. *Expected:* four `CACHED` lines and
   `-> 0 of 4 layers rebuilt`.
2. **Property to environment variable.** Turn the property name `spring.datasource.hikari.maximum-pool-size` into
   the environment variable Spring Boot reads for it: replace every `.` with `_`, remove every `-` and make it
   upper case. *Expected:* `SPRING_DATASOURCE_HIKARI_MAXIMUMPOOLSIZE`.
3. **Read the port mappings.** For the Compose `ports` entries `"8080:8080"`, `"5433:5432"` and `"9090"` print
   `host -> container`. An entry without `:` publishes the container port on a random host port, so print
   `random` as the host. *Expected:* `8080 -> 8080`, `5433 -> 5432`, `random -> 9090` (one per line).

If a result differs, print the intermediate value after every step of the conversion - the same habit helps when a
container ignores a setting: print what it really received with `docker compose exec api env`.

## Mini assignment

Containerise your Library API with the Dockerfile and Compose file above. Measure the image size with `docker
images`, then temporarily change the runtime base to `eclipse-temurin:21-jdk` and compare. Prove that data survives
`docker compose down && docker compose up -d`, then that it does **not** survive `down -v`. Finally, try
`./mvnw spring-boot:build-image` and compare that image's size and user (`docker run --rm --entrypoint id <image>`).

## Summary

* An image packages the app with its runtime; a container is a running image; layers make rebuilds fast.
* Use a multi-stage Dockerfile: build with the JDK, run on the JRE as a non-root user.
* Compose runs the API and PostgreSQL together; services find each other by name; configuration comes from
  environment variables and a git-ignored `.env`.
* Use health checks, pinned versions and named volumes; consider Buildpacks and `spring-boot-docker-compose`.
* Next: deploying the containerised API with migrations, health probes and CI.
