---
id: maven-gradle-commands
title: Maven and Gradle Command Reference
category: command-reference
tracks: [java]
languages: [bash]
summary: Side-by-side Maven 3.9 and Gradle 8 commands for building, testing, running and inspecting Java and Spring Boot projects.
---
# Maven and Gradle Command Reference

Use the **wrapper** that ships with the project so everyone builds with the same tool version:
`./mvnw` / `./gradlew` on Linux and macOS, `mvnw.cmd` / `gradlew.bat` (or `.\mvnw`, `.\gradlew`) on Windows.
Versions assumed: Maven 3.9, Gradle 8, Java 21, Spring Boot 3.5.

## Side by side

| Task | Maven | Gradle |
|---|---|---|
| show versions | `mvn -v` | `gradle --version` |
| compile | `mvn compile` | `gradle compileJava` (or `classes`) |
| run unit tests | `mvn test` | `gradle test` |
| run one test class | `mvn test -Dtest=PriceCalculatorTest` | `gradle test --tests PriceCalculatorTest` |
| run one test method | `mvn test -Dtest=PriceCalculatorTest#tenPercentOff` | `gradle test --tests 'PriceCalculatorTest.tenPercentOff'` |
| build the jar | `mvn package` | `gradle build` (or `jar` / `bootJar`) |
| build without tests | `mvn package -DskipTests` | `gradle build -x test` |
| full verification (tests + checks) | `mvn verify` | `gradle check` |
| clean output | `mvn clean` | `gradle clean` |
| clean + build | `mvn clean package` | `gradle clean build` |
| install to local repo | `mvn install` | `gradle publishToMavenLocal` (maven-publish plugin) |
| run Spring Boot app | `mvn spring-boot:run` | `gradle bootRun` |
| run with a profile | `mvn spring-boot:run -Dspring-boot.run.profiles=dev` | `gradle bootRun --args='--spring.profiles.active=dev'` |
| dependency tree | `mvn dependency:tree` | `gradle dependencies --configuration runtimeClasspath` |
| why is this library here? | `mvn dependency:tree -Dincludes=com.fasterxml.jackson.core` | `gradle dependencyInsight --dependency jackson-databind` |
| newer dependency versions | `mvn versions:display-dependency-updates` | (plugin, e.g. `com.github.ben-manes.versions`: `gradle dependencyUpdates`) |
| offline build | `mvn -o package` | `gradle build --offline` |
| list tasks/phases | `mvn help:describe -Dcmd=package` | `gradle tasks` |
| effective configuration | `mvn help:effective-pom` | `gradle properties` |
| quiet / batch (CI) | `mvn -B -q verify` | `gradle build --console=plain -q` |
| debug output | `mvn -X package` | `gradle build --info` / `--debug` / `--stacktrace` |
| generate / update the wrapper | `mvn wrapper:wrapper -Dmaven=3.9.9` | `gradle wrapper --gradle-version 8.10` |

Replace `mvn`/`gradle` with `./mvnw`/`./gradlew` in real projects.

## Maven lifecycle

```text
validate -> compile -> test -> package -> verify -> install -> deploy
```

Running a phase runs every phase before it. `clean` is a separate lifecycle, so `mvn clean package` first deletes
`target/`, then builds.

## Dependency scopes vs configurations

| Maven scope | Gradle configuration | Typical use |
|---|---|---|
| `compile` (default) | `implementation` | Spring, Jackson, your libraries |
| (library API) | `api` (`java-library` plugin) | types exposed in your public API |
| `provided` | `compileOnly` | Lombok, Servlet API in an external server |
| `runtime` | `runtimeOnly` | JDBC drivers |
| `test` | `testImplementation` | JUnit, Mockito, AssertJ |
| - | `testRuntimeOnly` | `junit-platform-launcher` |
| - | `annotationProcessor` | Lombok, MapStruct processors |

## Useful system properties and flags

```bash
./mvnw test -Dtest='*ServiceTest'            # wildcard test selection
./mvnw verify -Dsurefire.failIfNoSpecifiedTests=false
./mvnw package -Dmaven.test.skip=true        # skips COMPILING tests too (stronger than -DskipTests)
./mvnw -pl api -am package                   # multi-module: build module "api" and what it needs
./mvnw -U clean verify                       # force update of SNAPSHOT dependencies

./gradlew test --rerun                        # ignore up-to-date checks for this task (Gradle 7.6+)
./gradlew build --scan                        # build scan with timing and dependency details
./gradlew :api:build                          # multi-project: build the "api" project
./gradlew test --continue                     # keep going after a failing task
```

## Where things end up

| | Maven | Gradle |
|---|---|---|
| compiled classes | `target/classes` | `build/classes/java/main` |
| jar | `target/<artifactId>-<version>.jar` | `build/libs/<name>-<version>.jar` |
| test reports | `target/surefire-reports/` | `build/reports/tests/test/index.html` |
| local dependency cache | `~/.m2/repository` | `~/.gradle/caches` |

Add `target/`, `build/` and `.gradle/` to `.gitignore`; commit `mvnw`, `.mvn/wrapper/`, `gradlew`, `gradlew.bat`
and `gradle/wrapper/`.

## Troubleshooting

| Symptom | Likely cause | Try |
|---|---|---|
| `release version 21 not supported` | Maven/Gradle runs on an older JDK | `java -version`, set `JAVA_HOME` to JDK 21; Gradle: configure a toolchain |
| Gradle reports 0 tests | `useJUnitPlatform()` missing | add it to the `test` task |
| Maven runs no JUnit 5 tests | very old Surefire | use `maven-surefire-plugin` 3.x |
| `NoSuchMethodError` at runtime | two versions of a library | `dependency:tree` / `dependencyInsight`, pin or exclude |
| `Could not resolve dependency` | typo, no network, private repo | check coordinates, proxy settings, `-U` |
| `./mvnw: Permission denied` | executable bit lost | `chmod +x mvnw` (and commit it with `git update-index --chmod=+x mvnw`) |
