# ---- Stage 1: build the jar with Maven -----------------------------------------------------------
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build

# Copy the pom first and download dependencies. Docker caches this layer, so later builds that only
# change source code skip the slow download step.
COPY pom.xml .
RUN mvn -q -B dependency:go-offline

COPY src ./src
RUN mvn -q -B package -DskipTests

# ---- Stage 2: a small runtime image with only the JRE and the jar --------------------------------
FROM eclipse-temurin:21-jre
WORKDIR /app

# Run as an unprivileged user, never as root.
RUN groupadd --system app && useradd --system --gid app --home-dir /app app \
    && mkdir -p /app/data && chown -R app:app /app
USER app

COPY --from=build --chown=app:app /build/target/student-management-*.jar /app/app.jar

# The H2 database files live here; mount a volume to keep data between container restarts.
VOLUME /app/data
EXPOSE 8000

# Override in production, e.g. docker run -e APP_JWT_SECRET=... -e APP_SEED_ENABLED=false
ENV JAVA_OPTS=""
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar /app/app.jar"]
