# Be A Programmer backend image. Build from the repository root:
#   docker build -f docker/backend.Dockerfile -t be-a-programmer-backend .
# The image contains the JDK (javac/java for Java exercises), Python 3 (Python + SQL exercises) and Node.js
# (JavaScript exercises). Learner code runs in short-lived child processes INSIDE this container, so the container
# boundary isolates it from the host. Run it without extra privileges (see docker-compose.yml).

FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY backend/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY backend/src ./src
RUN mvn -q -B -DskipTests package

FROM eclipse-temurin:21-jdk
RUN apt-get update \
 && apt-get install -y --no-install-recommends python3 nodejs curl \
 && rm -rf /var/lib/apt/lists/* \
 && useradd --create-home --uid 10001 app
WORKDIR /app
COPY --from=build /src/target/be-a-programmer-backend-*.jar /app/app.jar
COPY curriculum /app/content/curriculum
COPY datasets /app/content/datasets
COPY execution-engine /app/content/execution-engine
RUN mkdir -p /app/data /tmp/bap-runs && chown -R app:app /app /tmp/bap-runs
USER app
ENV CONTENT_ROOT=/app/content \
    DB_URL="jdbc:h2:file:/app/data/beaprogrammer;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE;DEFAULT_NULL_ORDERING=HIGH" \
    RUNNER_PYTHON=python3 \
    RUN_WORK_DIR=/tmp/bap-runs
EXPOSE 8095
HEALTHCHECK --interval=30s --timeout=5s --start-period=120s CMD curl -fs http://localhost:8095/actuator/health || exit 1
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=60", "-jar", "/app/app.jar"]
