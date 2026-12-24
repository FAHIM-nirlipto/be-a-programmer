---
id: spring-deployment
title: "Deploying Spring Boot: Migrations, Probes and CI"
module: spring-deployment
order: 1
difficulty: advanced
minutes: 50
language: java
prerequisites: [spring-docker]
objectives:
  - Manage the production schema with Flyway migrations and ddl-auto=validate.
  - Configure health, liveness and readiness probes and graceful shutdown.
  - Keep configuration and secrets outside the artifact (12-factor style).
  - Build, test and publish the application with a simple GitHub Actions pipeline, and plan a rollback.
challenges: [spring-deployment-ch-flyway-checksum]
quiz:
  - type: choice
    question: A migration V2__create_loan.sql has already run in production and you need a new column. What do you do?
    options:
      - "Edit V2 and redeploy"
      - "Add V3__add_loan_renewal_count.sql containing an ALTER TABLE"
      - "Set ddl-auto=update"
      - "Delete flyway_schema_history"
    answer: 1
    explanation: Applied migrations are immutable history; changes go into a new, higher version.
  - type: choice
    question: What is the difference between the liveness and the readiness probe?
    options:
      - "There is none"
      - "Liveness asks 'is the process healthy or should it be restarted?'; readiness asks 'may traffic be sent to it right now?'"
      - "Liveness checks the database, readiness checks the disk"
      - "Readiness is only for Docker Compose"
    answer: 1
    explanation: A starting or draining app is alive but not ready. Restarting it because it is not ready would make things worse.
  - type: choice
    question: What does server.shutdown=graceful do?
    options:
      - "Ignores SIGTERM"
      - "On shutdown, stops accepting new requests and lets in-flight requests finish within a timeout"
      - "Restarts the app automatically"
      - "Deletes temporary files"
    answer: 1
    explanation: Combined with spring.lifecycle.timeout-per-shutdown-phase, deploys stop dropping requests.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      List<String> files = new ArrayList<>(List.of("V10__a.sql", "V2__b.sql", "V1__c.sql"));
      Collections.sort(files);
      System.out.println(files);
    answer: "[V10__a.sql, V1__c.sql, V2__b.sql]"
    explanation: Plain string sorting compares character by character, so V10 sorts before V2 - which is why Flyway parses versions as numbers.
  - type: output
    question: "What does this plain-Java code print?"
    code: |
      var env = java.util.Map.of("DB_URL", "jdbc:postgresql://db/library");
      String url = env.getOrDefault("DB_URL", "jdbc:postgresql://localhost/library");
      String port = env.getOrDefault("PORT", "8080");
      System.out.println(url.contains("localhost") + " " + port);
    answer: "false 8080"
    explanation: >
      DB_URL is set, so the default is not used; PORT is not set, so the default 8080 applies. One artifact behaves
      differently in each environment only through its configuration.
  - type: choice
    question: You must rename the column name of author to full_name, and you want to be able to roll back. What is the safe plan?
    options:
      - "Rename the column and deploy the new code in one release"
      - "Add full_name and copy the data, deploy code that writes both and reads full_name, and drop name in a later release"
      - "Edit V1 so that the column was always called full_name"
      - "Set ddl-auto=update and let Hibernate rename it"
    answer: 1
    explanation: >
      This is the expand and contract pattern. At every step the previous version of the application still finds the
      columns it needs, so redeploying the old image stays possible.
exercise:
  prompt: >
    Flyway orders migrations by version number, not alphabetically. Write the ordering: accept only files named
    V<version>__<description>.sql, where version is numbers separated by '_' or '.', compare versions part by part
    as numbers (1 < 1.1 < 2 < 10), print the migrations in order, then print one "ignored:" line per file that does
    not match. The starter sorts the names as plain strings.
  language: java
  starter: |
    import java.util.*;

    public class Main {
        public static void main(String[] args) {
            List<String> files = new ArrayList<>(List.of(
                    "V2__create_loan.sql",
                    "V10__add_fines.sql",
                    "README.md",
                    "V1__create_book_and_author.sql",
                    "V1_1__seed_genres.sql",
                    "V3__add_book_isbn_index.sql"));
            Collections.sort(files);   // TODO: numeric version order, and ignore non-migrations
            for (String f : files) System.out.println(f);
        }
    }
  expectedOutput: |
    V1__create_book_and_author.sql
    V1_1__seed_genres.sql
    V2__create_loan.sql
    V3__add_book_isbn_index.sql
    V10__add_fines.sql
    ignored: README.md
  hint: "Use the regex V(\\d+(?:[._]\\d+)*)__.+\\.sql to recognise migrations. Turn the version into an int[] by splitting on [._], and compare arrays element by element; a missing part counts as 0."
  solution: |
    import java.util.*;
    import java.util.regex.Matcher;
    import java.util.regex.Pattern;

    public class Main {
        static final Pattern MIGRATION = Pattern.compile("V(\\d+(?:[._]\\d+)*)__.+\\.sql");

        static int[] version(String file) {
            Matcher m = MIGRATION.matcher(file);
            m.matches();
            return Arrays.stream(m.group(1).split("[._]")).mapToInt(Integer::parseInt).toArray();
        }

        static int compareVersions(int[] a, int[] b) {
            for (int i = 0; i < Math.max(a.length, b.length); i++) {
                int x = i < a.length ? a[i] : 0;
                int y = i < b.length ? b[i] : 0;
                if (x != y) return Integer.compare(x, y);
            }
            return 0;
        }

        public static void main(String[] args) {
            List<String> files = new ArrayList<>(List.of(
                    "V2__create_loan.sql",
                    "V10__add_fines.sql",
                    "README.md",
                    "V1__create_book_and_author.sql",
                    "V1_1__seed_genres.sql",
                    "V3__add_book_isbn_index.sql"));
            List<String> migrations = new ArrayList<>();
            List<String> ignored = new ArrayList<>();
            for (String f : files) {
                if (MIGRATION.matcher(f).matches()) migrations.add(f); else ignored.add(f);
            }
            migrations.sort((a, b) -> compareVersions(version(a), version(b)));
            for (String f : migrations) System.out.println(f);
            for (String f : ignored) System.out.println("ignored: " + f);
        }
    }
---

## Why it matters

Running the Library API on your laptop and running it for real users are different jobs. In production you cannot
let Hibernate improvise the schema, you cannot type secrets into a config file, a deploy must not drop the
requests that are in flight, and when a release goes wrong you need a way back within minutes. These are the
topics interviewers mean when they ask "how would you deploy this?", and they are what turns a portfolio project
into something that looks production-ready.

## The simple explanation

Four ideas cover most of a solid first deployment:

1. **Schema migrations.** The database structure is changed only by versioned SQL scripts - `V1__...sql`,
   `V2__...sql` - applied in order by **Flyway** at startup and recorded in a `flyway_schema_history` table.
   Hibernate is set to `ddl-auto: validate`: it checks that entities and tables match but never changes anything.
2. **Configuration outside the artifact.** The same JAR or image runs everywhere; environment variables provide the
   database URL, credentials and JWT secret (the "12-factor app" principle).
3. **Health and lifecycle.** Spring Boot Actuator exposes `/actuator/health`, plus liveness and readiness groups, so
   the platform knows when to send traffic and when to restart. `server.shutdown: graceful` lets running requests
   finish when a new version replaces the old one.
4. **Automated pipeline.** Every push builds and tests the code; the main branch produces a versioned image that is
   deployed. Rolling back means deploying the previous image tag.

## Real-world analogy

Database migrations are like the **land registry's change log**. You never rub out an old entry; you add a new,
numbered entry that says what changed. Anyone can rebuild the current state by replaying the entries in order,
and two offices that applied the same entries have the same records. Editing an old entry - the mistake in this
module's challenge - makes the offices disagree, and the registry (Flyway) refuses to continue until it is fixed.

## Visual explanation

```text
 git push ─> CI: mvn verify (unit + Testcontainers tests) ─> docker build ─> push image library:1.4.0
                                                                             │
 deploy 1.4.0 ───────────────────────────────────────────────────────────────┘
   container starts
     ├─ Flyway: V1 ✓ V2 ✓ V3 ✓ (already applied)  V4 → apply  → history table updated
     ├─ Hibernate: ddl-auto=validate → entities match tables? yes
     ├─ readiness probe /actuator/health/readiness → UP → load balancer sends traffic
   old 1.3.2 container receives SIGTERM
     └─ graceful shutdown: refuse new requests, finish in-flight ones (≤ 20 s), exit
 problem? → redeploy library:1.3.2 (migrations must stay backward compatible for this to work)
```

## Code example

Add Flyway (Boot manages the version; PostgreSQL needs the extra database module):

```xml
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-core</artifactId>
</dependency>
<dependency>
    <groupId>org.flywaydb</groupId>
    <artifactId>flyway-database-postgresql</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
```

`src/main/resources/db/migration/V1__create_book_and_author.sql`:

```sql
CREATE TABLE author (
    id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(120) NOT NULL
);

CREATE TABLE book (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title          VARCHAR(200) NOT NULL,
    isbn           VARCHAR(20)  NOT NULL UNIQUE,
    published_year INT          NOT NULL,
    author_id      BIGINT       NOT NULL REFERENCES author (id)
);
CREATE INDEX idx_book_author ON book (author_id);
```

`src/main/resources/db/migration/V2__create_loan.sql`:

```sql
CREATE TABLE loan (
    id             BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    book_id        BIGINT       NOT NULL REFERENCES book (id),
    borrower_email VARCHAR(254) NOT NULL,
    loaned_at      DATE         NOT NULL,
    due_date       DATE         NOT NULL,
    returned_at    DATE
);
-- at most one active loan per book
CREATE UNIQUE INDEX uq_loan_active_book ON loan (book_id) WHERE returned_at IS NULL;
```

`application-prod.yml`:

```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: validate
    open-in-view: false
  flyway:
    enabled: true
  lifecycle:
    timeout-per-shutdown-phase: 20s
server:
  shutdown: graceful
  forward-headers-strategy: framework     # behind a reverse proxy / load balancer
management:
  endpoint:
    health:
      probes:
        enabled: true                      # /actuator/health/liveness and /readiness
  endpoints:
    web:
      exposure:
        include: health,info
```

`.github/workflows/ci.yml`:

```yaml
name: ci
on:
  push:
    branches: [main]
  pull_request:
jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write                  # lets GITHUB_TOKEN push to ghcr.io
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "21"
          cache: maven
      - run: ./mvnw -B verify            # unit, slice and Testcontainers tests
      - name: Build and push image
        if: github.ref == 'refs/heads/main'
        env:
          TOKEN: ${{ secrets.GITHUB_TOKEN }}
        run: |
          IMAGE="ghcr.io/${GITHUB_REPOSITORY,,}:${GITHUB_SHA}"    # ,, = lowercase, required for image names
          echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
          docker build -t "$IMAGE" .
          docker push "$IMAGE"
```

## Step-by-step walkthrough

1. Flyway runs before JPA initialises. It creates `flyway_schema_history` on first start, applies every pending
   script in version order and stores each script's checksum.
2. The SQL is written by you, for PostgreSQL - identity columns, a real unique constraint and even a **partial
   unique index** that enforces "a book can only have one active loan" at the database level, something annotations
   cannot express.
3. `ddl-auto: validate` makes startup fail if an entity and a table disagree - you learn about a forgotten migration
   at deploy time, not from a customer.
4. Probes: `/actuator/health/liveness` reflects whether the app is broken; `/actuator/health/readiness` whether it can
   take traffic (for example, not during startup or shutdown). Container platforms and Kubernetes call them.
5. Graceful shutdown waits up to 20 seconds for active requests when the platform sends `SIGTERM` during a deploy.
6. The CI pipeline runs the whole test suite - including Testcontainers, since GitHub's Ubuntu runners have
   Docker - and builds an image tagged with the commit SHA, so every deployed version is traceable and re-deployable.
7. Rollback = deploy the previous tag. This only works if migrations are **backward compatible** with the previous
   version: add columns first, deploy code that uses them, and remove old columns in a later release.

## Another worked example

The first example set up the pipeline. This one shows the decision that runs after a deploy: a **deployment gate**
that asks the new version's readiness probe several times and either keeps it or rolls back. A list of probe
results stands in for the real HTTP calls.

```java
import java.util.*;

public class Main {
    static String deploy(String newTag, String oldTag, List<String> probes, int neededInARow) {
        int ok = 0;
        for (int attempt = 1; attempt <= probes.size(); attempt++) {
            String status = probes.get(attempt - 1);
            ok = status.equals("UP") ? ok + 1 : 0;       // one failure resets the streak
            System.out.println("  probe " + attempt + ": " + status + " (streak " + ok + ")");
            if (ok == neededInARow) return "keep " + newTag;
        }
        return "rollback to " + oldTag;
    }

    public static void main(String[] args) {
        System.out.println(deploy("1.4.0", "1.3.2", List.of("DOWN", "UP", "UP", "UP", "UP"), 3));
        System.out.println(deploy("1.5.0", "1.4.0", List.of("DOWN", "UP", "DOWN", "UP", "DOWN"), 3));
    }
}
```

What is new here:

* A starting application is `DOWN` at first, so one failure must not cause a rollback. The gate waits.
* Requiring three `UP` results **in a row** rejects a "flapping" version that answers only now and then.
* The first run prints probes 1 to 4 with streaks `0 1 2 3` and ends with `keep 1.4.0`. The second prints five
  probes with streaks `0 1 0 1 0` and ends with `rollback to 1.4.0`.
* Rolling back is just deploying the previous tag, which is why every build needs its own tag and why
  migrations must stay backward compatible.

## Common mistakes

* **`ddl-auto: update` in production** - no history, no review, no rollback, and some changes are never applied.
* **Editing applied migrations.** Flyway's checksum validation stops the next startup. Always add a new version.
* **Destructive migrations in the same release as the code change** (renaming a column the old version still reads),
  which makes rollback impossible.
* **Secrets in `application-prod.yml`** or in the CI file. Use the platform's secret store and environment variables.
* **Health checks that call slow external services** on every probe, causing restarts when a dependency is merely
  slow. Keep liveness cheap.
* **Deploying without the tests** "just this once".

## Try it yourself

Three drills.

1. **Stricter gate.** Run the first probe list with `neededInARow` equal to `5`. *Expected:* the result is
   `rollback to 1.3.2`, because there are only four `UP` results.
2. **Call the probes.** Permit `/actuator/health/**` in your `SecurityConfig`, start the app with the `prod` profile
   and `curl` `/actuator/health/liveness` and `/actuator/health/readiness` on port 8080. *Expected:* both answer with
   `{"status":"UP"}`.
3. **Watch a graceful stop.** Add a temporary endpoint that sleeps for 5 seconds, call it, and stop the app with
   `Ctrl+C` while the request is running. *Expected:* the request still gets its response and then the app exits.

Practise the rollback before you need it: a plan that has never been tried is only a hope.

## Mini assignment

Move your Library API to Flyway: write `V1` and `V2` from your entities, switch to `ddl-auto: validate`, and start
against a fresh PostgreSQL from Compose. Then add `V3__add_loan_renewal_count.sql`, update the entity, and confirm
the history table shows three rows. Deliberately edit `V2` and read the startup error; revert it. Finally create the
GitHub Actions workflow in your repository and get a green build.

## Summary

* Production schemas change only through versioned Flyway migrations; Hibernate just validates.
* Never edit an applied migration - add a new version; keep migrations backward compatible to allow rollbacks.
* Configure via environment variables, expose liveness/readiness probes and enable graceful shutdown.
* Automate build, test and image creation in CI; tag images by version or commit so you can roll back.
* Next: measuring and improving performance.
