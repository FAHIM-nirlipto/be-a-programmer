---
id: java-gradle
title: Gradle
module: java-gradle
order: 1
difficulty: intermediate
minutes: 35
language: java
prerequisites: [java-maven]
objectives:
  - Read a build.gradle (Groovy) and build.gradle.kts (Kotlin) file for a Java 21 project.
  - Use dependency configurations - implementation, api, runtimeOnly, testImplementation.
  - Run common tasks with the Gradle Wrapper - build, test, clean, bootRun.
  - Compare Gradle with Maven and choose sensibly.
challenges: [java-gradle-ch-api-vs-implementation, java-gradle-ch-wrapper-permission]
quiz:
  - type: choice
    question: Which configuration is the Gradle equivalent of Maven's test scope?
    options: ["implementation", "compileOnly", "testImplementation", "api"]
    answer: 2
    explanation: testImplementation dependencies are on the test compile and runtime classpath only.
  - type: choice
    question: Why should you run ./gradlew instead of a globally installed gradle?
    options:
      - "It is faster to type"
      - "The wrapper downloads and uses the exact Gradle version the project was built with"
      - "Global Gradle cannot build Java"
      - "gradlew skips the tests"
    answer: 1
    explanation: The wrapper pins the Gradle version in gradle/wrapper/gradle-wrapper.properties, so every machine builds the same way.
  - type: choice
    question: What does `java { toolchain { languageVersion = JavaLanguageVersion.of(21) } }` do?
    options:
      - "Installs Java 21 on the operating system permanently"
      - "Makes Gradle compile and test with a Java 21 JDK, finding or provisioning one if needed"
      - "Upgrades the source code to Java 21 syntax"
      - "Only changes the IDE theme"
    answer: 1
    explanation: Toolchains decouple the JDK that runs Gradle from the JDK used to compile your project.
  - type: choice
    question: "What is the difference between implementation and api (java-library plugin)?"
    options:
      - "There is none"
      - "api dependencies leak to consumers' compile classpath; implementation dependencies stay internal"
      - "implementation is for tests only"
      - "api is for REST libraries only"
    answer: 1
    explanation: Prefer implementation; use api only when types from the dependency appear in your library's public methods.
  - type: output
    question: "Using the exercise's mapper, what does mapScope(\"provided\") print?"
    code: |
      System.out.println(mapScope("provided"));
    answer: "compileOnly"
    explanation: Maven's provided scope (available at compile time, supplied at runtime by the server) matches Gradle's compileOnly.
  - type: choice
    question: "A project has JUnit 5 tests, `./gradlew build` succeeds, but the test report shows that no tests ran. What is the most likely cause?"
    options:
      - "The tests are too fast to be reported"
      - "The test task is missing useJUnitPlatform(), so JUnit 5 tests are not discovered"
      - "Gradle only runs tests after clean"
      - "JUnit must use the implementation configuration"
    answer: 1
    explanation: Without useJUnitPlatform() the test task looks for older JUnit tests, finds none and still reports success. Adding it inside tasks.test makes the JUnit 5 tests run.
  - type: output
    question: "This imitates how a build tool walks a task graph: dependencies run first, and each task runs only once. What does it print?"
    code: |
      import java.util.*;

      public class Main {
          static Map<String, List<String>> deps = Map.of(
                  "build", List.of("jar", "test"),
                  "jar", List.of("compile"),
                  "test", List.of("compile"),
                  "compile", List.of());
          static Set<String> done = new HashSet<>();

          static void run(String task) {
              if (!done.add(task)) return;
              for (String d : deps.get(task)) run(d);
              System.out.println(task);
          }

          public static void main(String[] args) {
              run("build");
          }
      }
    answer: |
      compile
      jar
      test
      build
    explanation: build needs jar, and jar needs compile, so compile is printed first. When test asks for compile again it is already done, so it is skipped, and build comes last.
exercise:
  prompt: >
    You are migrating a project from Maven to Gradle. Each input line is a Maven scope (`compile`, `test`,
    `runtime`, `provided`). Print the matching Gradle configuration for each line: compile -> implementation,
    test -> testImplementation, runtime -> runtimeOnly, provided -> compileOnly, and anything else -> `UNKNOWN`.
  language: java
  input: "compile\ntest\nruntime\nprovided\nsystem\n"
  starter: |
    import java.util.*;

    public class Main {
        static String mapScope(String scope) {
            return "implementation";
        }

        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            while (in.hasNextLine()) {
                String line = in.nextLine().trim();
                if (!line.isEmpty()) System.out.println(mapScope(line));
            }
        }
    }
  expectedOutput: |
    implementation
    testImplementation
    runtimeOnly
    compileOnly
    UNKNOWN
  hint: A switch expression with arrow labels is perfect here, with a default branch for UNKNOWN.
  solution: |
    import java.util.*;

    public class Main {
        static String mapScope(String scope) {
            return switch (scope) {
                case "compile" -> "implementation";
                case "test" -> "testImplementation";
                case "runtime" -> "runtimeOnly";
                case "provided" -> "compileOnly";
                default -> "UNKNOWN";
            };
        }

        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            while (in.hasNextLine()) {
                String line = in.nextLine().trim();
                if (!line.isEmpty()) System.out.println(mapScope(line));
            }
        }
    }
---

## Why it matters

Gradle is the other big build tool in the Java world. Android projects use it exclusively, Spring itself is built
with it, and Spring Initializr offers it as an option next to Maven. Many companies pick Gradle for large
multi-module builds because of its speed (incremental builds, a build cache, a background daemon) and because the
build file is code you can program. Even if your team uses Maven, you will read Gradle builds in open-source
projects and interviews will ask you to compare the two.

## The simple explanation

Gradle uses the same project layout as Maven (`src/main/java`, `src/test/java`) and the same repositories
(Maven Central), but describes the build in a **script** instead of XML:

* `settings.gradle(.kts)` - the project name and, for multi-module builds, the list of modules.
* `build.gradle` (Groovy DSL) or `build.gradle.kts` (Kotlin DSL - type-checked, with better IDE completion; the
  default for new Gradle projects).
* `gradlew`, `gradlew.bat`, `gradle/wrapper/` - the **Gradle Wrapper**, which pins the Gradle version (8.x).
* Output goes to `build/` (Maven uses `target/`).

**Plugins** add capabilities: `java` (or `java-library`), `application`, `org.springframework.boot`.

**Dependency configurations** replace Maven scopes:

| Maven scope | Gradle configuration |
|---|---|
| compile | `implementation` (or `api` in a library whose public API exposes the types) |
| provided | `compileOnly` |
| runtime | `runtimeOnly` |
| test | `testImplementation` (and `testRuntimeOnly`) |

Instead of fixed lifecycle phases, Gradle has **tasks** that depend on each other: `compileJava`, `test`, `jar`,
`build` (assemble + check), `clean`, and with Spring Boot `bootRun` and `bootJar`. Gradle only re-runs a task when
its inputs changed (*up-to-date checks*).

**Toolchains** tell Gradle which JDK to compile with, independent of the JDK that runs Gradle itself.

## Real-world analogy

If Maven is a fixed recipe card that every kitchen follows step by step, Gradle is a kitchen robot you program. It
remembers what it already prepared and only re-chops the onions if the onions changed (incremental builds), and it
can share prepared ingredients between kitchens (build cache). The flexibility is powerful, and - like any program -
it can become messy if people get too creative.

## Visual explanation

```text
 ./gradlew build
   compileJava -> processResources -> classes -> jar ----------\
   compileTestJava -> test --------------------------> check ---+--> build
   (tasks marked UP-TO-DATE are skipped when nothing changed)

 Maven                         Gradle
 pom.xml (XML, declarative)    build.gradle(.kts) (Groovy/Kotlin code)
 target/                       build/
 phases (fixed order)          task graph (computed)
 mvnw                          gradlew
```

## Code example

`build.gradle` (Groovy DSL) for a Java 21 application with JUnit 5:

```groovy norun
plugins {
    id 'java'
    id 'application'
}

group = 'com.school'
version = '1.0.0-SNAPSHOT'

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(21)
    }
}

repositories {
    mavenCentral()
}

dependencies {
    implementation 'com.fasterxml.jackson.core:jackson-databind:2.18.2'
    runtimeOnly 'org.xerial:sqlite-jdbc:3.47.1.0'

    testImplementation platform('org.junit:junit-bom:5.11.4')
    testImplementation 'org.junit.jupiter:junit-jupiter'
    testRuntimeOnly 'org.junit.platform:junit-platform-launcher'
}

application {
    mainClass = 'com.school.Main'
}

tasks.named('test') {
    useJUnitPlatform()
}
```

The same build in the Kotlin DSL (`build.gradle.kts`) - note the double quotes and parentheses:

```kotlin norun
plugins {
    java
    application
}

java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(21)
    }
}

repositories { mavenCentral() }

dependencies {
    implementation("com.fasterxml.jackson.core:jackson-databind:2.18.2")
    testImplementation(platform("org.junit:junit-bom:5.11.4"))
    testImplementation("org.junit.jupiter:junit-jupiter")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

application { mainClass = "com.school.Main" }

tasks.test { useJUnitPlatform() }
```

A Spring Boot 3.5 project adds two plugins and drops most versions:

```groovy norun
plugins {
    id 'java'
    id 'org.springframework.boot' version '3.5.0'
    id 'io.spring.dependency-management' version '1.1.7'
}
dependencies {
    implementation 'org.springframework.boot:spring-boot-starter-web'
    testImplementation 'org.springframework.boot:spring-boot-starter-test'
}
```

Everyday commands (use `gradlew.bat` or `.\gradlew` on Windows):

```bash
./gradlew --version          # Gradle, Kotlin, JVM versions
./gradlew build              # compile, test, jar
./gradlew test --tests '*PriceCalculatorTest'   # run selected tests
./gradlew clean              # delete build/
./gradlew run                # application plugin: run mainClass
./gradlew bootRun            # Spring Boot: run the app
./gradlew dependencies --configuration runtimeClasspath   # dependency tree
./gradlew tasks              # list available tasks
```

## Step-by-step walkthrough

1. The `plugins` block applies `java` (compile/test/jar tasks) and `application` (adds `run` and start scripts).
2. `group` and `version` are the same coordinates idea as in Maven.
3. The toolchain asks for a Java 21 JDK. Gradle uses an installed one or, with a toolchain resolver plugin
   configured, downloads it.
4. `repositories { mavenCentral() }` - Gradle downloads from the same central repository as Maven and caches jars in
   `~/.gradle/caches`.
5. `implementation`, `runtimeOnly` and `testImplementation` mirror the Maven scopes. `platform(...)` imports a BOM
   so all JUnit modules share one version.
6. `useJUnitPlatform()` is required - without it Gradle looks for JUnit 4 tests and silently runs **zero** tests.
7. In the Kotlin DSL, strings use double quotes and configurations are function calls. The meaning is identical.

## Another worked example

The first build file described one application. Now a school project is split into **two modules**: `core` holds the
domain classes, and `app` is the program that uses them. `core` has a public method that returns Jackson's `JsonNode`,
and it also uses a CSV library internally. The configurations decide which of those two libraries `app` can see.

```kotlin norun
// ---- settings.gradle.kts (project root) ----
rootProject.name = "school"
include("core", "app")

// ---- core/build.gradle.kts ----
plugins { `java-library` }               // gives us the api configuration
repositories { mavenCentral() }
dependencies {
    // JsonNode appears in a public method of core, so users of core need it too
    api("com.fasterxml.jackson.core:jackson-databind:2.18.2")
    // used only inside core's methods
    implementation("org.apache.commons:commons-csv:1.12.0")
}

// ---- app/build.gradle.kts ----
plugins { application }
repositories { mavenCentral() }
dependencies {
    implementation(project(":core"))     // depend on the other module
}
application { mainClass = "com.school.app.Main" }
```

What is new here:

* `settings.gradle.kts` lists the modules. `./gradlew build` from the root builds both, and `core` first, because
  `app` depends on it.
* `project(":core")` is a dependency on a sibling module. There is no version and no need to publish a jar first.
* `app` can compile `import com.fasterxml.jackson.databind.JsonNode;` because `core` declared Jackson with `api`.
* `import org.apache.commons.csv.CSVFormat;` in `app` fails to compile with
  `package org.apache.commons.csv does not exist`: `implementation` keeps it off the consumer's compile classpath.
  The jar is still there at runtime, so `core` works.
* `./gradlew :app:run` runs a task of one module only; the leading `:app:` selects the module.

## Common mistakes

* **Forgetting `useJUnitPlatform()`.** The build is green because no tests ran. Check the test report in
  `build/reports/tests`.
* **Using the deprecated `compile` / `testCompile` configurations.** They were removed in Gradle 7. Use
  `implementation` / `testImplementation`.
* **`api` everywhere.** It leaks dependencies to every consumer and slows builds; default to `implementation`.
* **Committing `build/` or `.gradle/`.** Both are generated; ignore them. Do commit the wrapper files (`gradlew`,
  `gradlew.bat`, `gradle/wrapper/*`).
* **Mixing Groovy and Kotlin syntax.** `implementation 'x:y:1'` works only in `.gradle`; `.kts` needs
  `implementation("x:y:1")`.
* **Too much custom logic in the build script.** A build file full of loops and string hacks becomes a second,
  untested application. Keep it declarative.

## Try it yourself

Three short drills. Answer on paper first; if you have a Gradle project, confirm with the wrapper.

1. **Translate one line.** Write the Kotlin DSL line for Mockito (`org.mockito:mockito-core:5.14.2`), which Maven
   declares with `<scope>test</scope>`. *Expected:* `testImplementation("org.mockito:mockito-core:5.14.2")`.
2. **api or implementation?** A library has the public method `public ImmutableList<String> names()` (from Guava) and
   uses `commons-lang3` only inside a private method. Choose a configuration for each.
   *Expected:* Guava `api`, `commons-lang3` `implementation`.
3. **Predict the second run.** You run `./gradlew build` twice without changing anything. What happens to
   `compileJava` and `test` the second time? *Expected:* both are reported `UP-TO-DATE` and do no work.

If a prediction is wrong, run the command with `--info`: Gradle then tells you why a task was or was not executed.

## Mini assignment

Generate the same small project twice with Spring Initializr - once with Maven, once with Gradle (Groovy) - and add
the same dependency (`spring-boot-starter-validation`) to both. Run `./mvnw test` and `./gradlew test` and compare:
build time on the second run, where the jar ends up, and how the test reports look. Then convert the Groovy build to
`build.gradle.kts`. Write a five-line comparison in the README of which tool you would choose for a two-person team
and why.

## Summary

* Gradle builds the same project layout as Maven with a Groovy or Kotlin script and a task graph.
* Configurations: `implementation`, `api`, `compileOnly`, `runtimeOnly`, `testImplementation`.
* Always use the wrapper (`./gradlew`), set a Java 21 toolchain, and call `useJUnitPlatform()`.
* Gradle is fast and flexible; Maven is simpler and more uniform - both are professional choices.
* Next: **Git and GitHub** for Java projects - versioning everything except the build output.
