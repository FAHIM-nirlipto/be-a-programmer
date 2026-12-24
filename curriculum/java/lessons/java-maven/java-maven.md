---
id: java-maven
title: Maven
module: java-maven
order: 1
difficulty: intermediate
minutes: 40
language: java
prerequisites: [java-mockito]
objectives:
  - Explain what a build tool does and why every professional Java project has one.
  - Read and write a pom.xml - coordinates, properties, dependencies and plugins.
  - Run the Maven lifecycle phases - compile, test, package, verify, install.
  - Choose the right dependency scope and inspect the dependency tree.
challenges: [java-maven-ch-scope-errors, java-maven-ch-lifecycle]
quiz:
  - type: choice
    question: Which three values form a Maven artifact's coordinates?
    options: ["name, version, author", "groupId, artifactId, version", "package, class, method", "repository, branch, tag"]
    answer: 1
    explanation: groupId (organisation), artifactId (project) and version identify every artifact in a Maven repository.
  - type: choice
    question: Which scope should JUnit have?
    options: ["compile", "provided", "runtime", "test"]
    answer: 3
    explanation: Test libraries are needed only to compile and run tests, and must not be packaged into the application.
  - type: choice
    question: You run `mvn package`. Which phases run?
    options:
      - "Only package"
      - "validate, compile, test, package (and everything in between)"
      - "package and install"
      - "clean and package"
    answer: 1
    explanation: A lifecycle phase runs every earlier phase first. That is why mvn package also runs your tests.
  - type: choice
    question: Two libraries need different versions of the same dependency. Which command shows who pulls in what?
    options: ["mvn clean", "mvn dependency:tree", "mvn site", "mvn compile -o"]
    answer: 1
    explanation: dependency:tree prints the full transitive graph and marks versions that were omitted because of conflicts.
  - type: output
    question: "Using the version comparator from this lesson's exercise, what does compare(\"3.9.10\", \"3.9.9\") return?"
    code: |
      // compares numeric parts left to right; returns 1, 0 or -1
      System.out.println(compare("3.9.10", "3.9.9"));
    answer: "1"
    explanation: Parts are compared as numbers, not text - 10 is greater than 9, even though "10" < "9" as strings.
  - type: output
    question: "Is Maven 3.10.0 newer than 3.9.0? What does this print?"
    code: |
      public class Main {
          public static void main(String[] args) {
              String a = "3.10.0", b = "3.9.0";
              System.out.println(a.compareTo(b) > 0);
              int x = Integer.parseInt(a.split("\\.")[1]);
              int y = Integer.parseInt(b.split("\\.")[1]);
              System.out.println(x > y);
          }
      }
    answer: |
      false
      true
    explanation: As text, "3.10.0" sorts before "3.9.0" because the character '1' is smaller than '9', so the first line is false. Compared as numbers, 10 is greater than 9 - which is how version numbers must be compared.
  - type: choice
    question: "All tests pass, but the packaged application fails at start-up with `No suitable driver found`. The JDBC driver is declared with `<scope>test</scope>`. Why did the tests not catch it?"
    options:
      - "Maven skips tests that need a database"
      - "A test-scoped dependency is on the test classpath but is left out of the packaged application"
      - "The driver was downloaded to the wrong folder in ~/.m2"
      - "Surefire only runs tests whose names end with IT"
    answer: 1
    explanation: Scope decides which classpaths a library is on. test scope makes the driver available while tests run, so they pass, but it is not on the runtime classpath of the application. A JDBC driver belongs in runtime scope.
exercise:
  prompt: >
    Maven compares version numbers, for example in version ranges and when it looks for newer releases. Input: two
    versions on one line, e.g.
    `3.9.10 3.9.9`. Print `NEWER`, `OLDER` or `SAME` describing the first version compared to the second.
    Compare numerically part by part; missing parts count as 0 (so `3.9` equals `3.9.0`). The starter compares
    the strings as text, which is wrong.
  language: java
  input: "3.9.10 3.9.9\n"
  starter: |
    import java.util.*;

    public class Main {
        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String a = in.next(), b = in.next();
            int c = a.compareTo(b);
            System.out.println(c > 0 ? "NEWER" : c < 0 ? "OLDER" : "SAME");
        }
    }
  expectedOutput: "NEWER"
  hint: Split both strings on "\\.", loop up to the longer length, parse each part with Integer.parseInt (use 0 when a part is missing).
  solution: |
    import java.util.*;

    public class Main {
        static int compare(String a, String b) {
            String[] x = a.split("\\.");
            String[] y = b.split("\\.");
            for (int i = 0; i < Math.max(x.length, y.length); i++) {
                int p = i < x.length ? Integer.parseInt(x[i]) : 0;
                int q = i < y.length ? Integer.parseInt(y[i]) : 0;
                if (p != q) return p > q ? 1 : -1;
            }
            return 0;
        }

        public static void main(String[] args) {
            Scanner in = new Scanner(System.in);
            String a = in.next(), b = in.next();
            int c = compare(a, b);
            System.out.println(c > 0 ? "NEWER" : c < 0 ? "OLDER" : "SAME");
        }
    }
---

## Why it matters

Compiling one file with `javac Main.java` is fine for learning. A real project has hundreds of classes, dozens of
libraries (Spring, Jackson, JUnit, a JDBC driver), tests that must pass before release, and a team that needs
*exactly the same build* on every laptop and on the CI server. Downloading jars by hand and typing long `javac
-cp` commands does not scale. **Maven** describes the project in one file, downloads the libraries (and the
libraries *they* need), compiles, tests and packages everything with one command. Most Spring Boot projects and
most enterprise Java codebases use it.

## The simple explanation

Maven follows **convention over configuration**. If you put files where Maven expects them, you barely configure
anything:

```text
my-app/
├── pom.xml                      the project description
├── mvnw, mvnw.cmd, .mvn/        Maven Wrapper - pins the Maven version for the team
└── src/
    ├── main/java/...            production code
    ├── main/resources/...       application.properties, templates
    └── test/java/...            JUnit tests
target/                          build output (never commit it)
```

The **POM** (`pom.xml`, Project Object Model) declares:

* **Coordinates** - `groupId` (your organisation, like `com.school`), `artifactId` (project name), `version`
  (`1.0.0-SNAPSHOT` while in development).
* **Properties** - for example the Java version via `maven.compiler.release`.
* **Dependencies** - libraries by their coordinates, each with a **scope**:
  `compile` (default, everywhere), `test` (tests only - JUnit, Mockito), `runtime` (needed to run but not to
  compile - JDBC drivers), `provided` (supplied by the server, e.g. the Servlet API in an external Tomcat).
* **Plugins** - tools that do the work: the compiler plugin, Surefire (unit tests), the Spring Boot plugin.

Dependencies are downloaded from **Maven Central** into your local cache `~/.m2/repository`. *Transitive*
dependencies (what your libraries need) come automatically.

The **lifecycle** is an ordered list of phases. Running one phase runs all the phases before it:

`validate -> compile -> test -> package -> verify -> install -> deploy`

## Real-world analogy

A `pom.xml` is a recipe card in a restaurant chain. It lists the ingredients with exact brands and sizes
(dependencies and versions) and the cooking steps in a fixed order (lifecycle). Any branch of the chain - any
developer's laptop, any CI server - follows the card and gets the same dish. The central warehouse
(Maven Central) delivers the ingredients, and each kitchen keeps a pantry (`~/.m2`) so it does not reorder salt every
day.

## Visual explanation

```text
 mvn package
   validate --> compile --> test --> package
                  |           |          |
         src/main/java    Surefire    target/my-app-1.0.0-SNAPSHOT.jar
          -> target/classes  runs src/test/java

 Dependency resolution
 pom.xml: spring-boot-starter-web 3.5.x
            ├── spring-webmvc
            ├── jackson-databind      <- transitive, downloaded automatically
            └── tomcat-embed-core
 Maven Central --download--> ~/.m2/repository (cache) --> classpath
```

## Code example

A complete `pom.xml` for a plain Java 21 project with JUnit 5:

```xml norun
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.school</groupId>
    <artifactId>student-registry</artifactId>
    <version>1.0.0-SNAPSHOT</version>
    <packaging>jar</packaging>

    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <junit.version>5.11.4</junit.version>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.xerial</groupId>
            <artifactId>sqlite-jdbc</artifactId>
            <version>3.47.1.0</version>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>${junit.version}</version>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-surefire-plugin</artifactId>
                <version>3.5.2</version>
            </plugin>
        </plugins>
    </build>
</project>
```

A Spring Boot project instead inherits most versions from a **parent POM**:

```xml norun
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.5.0</version>
</parent>
<!-- dependencies then need no <version>: the parent manages them -->
```

The commands you will type every day:

```bash
mvn -v                         # Maven, Java and OS versions
./mvnw clean test              # use the project's pinned Maven (mvnw.cmd on Windows)
mvn clean package              # compile + test + build target/*.jar
mvn package -DskipTests        # build without running tests (use sparingly)
mvn verify                     # package + integration checks
mvn install                    # put the jar in ~/.m2 for your other local projects
mvn dependency:tree            # who brings in which library
mvn spring-boot:run            # run a Spring Boot app
```

## Step-by-step walkthrough

1. `modelVersion` is always `4.0.0`. The coordinates make this project addressable as
   `com.school:student-registry:1.0.0-SNAPSHOT`; `SNAPSHOT` means "work in progress, may change".
2. `maven.compiler.release` = 21 compiles for Java 21 and also checks you only use Java 21 APIs. The encoding
   property avoids "unmappable character" warnings with non-English text.
3. The SQLite driver has `runtime` scope: your code talks to the JDBC interfaces, and the driver is only needed when
   the program runs.
4. JUnit has `test` scope, so it never ends up in the production jar. `${junit.version}` reuses a property.
5. Surefire 3.x discovers JUnit 5 tests automatically when `mvn test` runs.
6. With the Spring Boot parent, the parent's *dependency management* fixes compatible versions of hundreds of
   libraries - you write the coordinates without `<version>`.
7. `./mvnw` downloads the Maven version recorded in `.mvn/wrapper/maven-wrapper.properties` (for example 3.9.9),
   so a new teammate needs only a JDK.

## Another worked example

The first POM had two direct dependencies and no conflicts. Real projects are not so polite. A `report-service`
uses two internal libraries, and at runtime it crashes with `NoSuchMethodError` inside Jackson. The cause is a
**version conflict** between transitive dependencies; `mvn dependency:tree -Dverbose` shows it, and two small POM
sections fix it.

```xml norun
<!-- mvn dependency:tree -Dverbose   (shortened)
     com.school:report-service:jar:1.0.0-SNAPSHOT
     +- com.school:pdf-export:jar:2.1.0:compile
     |  \- com.fasterxml.jackson.core:jackson-databind:jar:2.13.5:compile
     \- com.school:api-client:jar:4.0.0:compile
        \- com.school:http-core:jar:1.8.0:compile
           \- (com.fasterxml.jackson.core:jackson-databind:jar:2.18.2:compile - omitted for conflict with 2.13.5)
-->
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>com.fasterxml.jackson.core</groupId>
            <artifactId>jackson-databind</artifactId>
            <version>2.18.2</version>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>com.school</groupId>
        <artifactId>pdf-export</artifactId>
        <version>2.1.0</version>
    </dependency>
    <dependency>
        <groupId>com.school</groupId>
        <artifactId>api-client</artifactId>
        <version>4.0.0</version>
        <exclusions>
            <exclusion>
                <groupId>commons-logging</groupId>
                <artifactId>commons-logging</artifactId>
            </exclusion>
        </exclusions>
    </dependency>
</dependencies>
```

What is new here:

* Maven resolves a conflict with **"nearest wins"**, not "newest wins". `jackson-databind` 2.13.5 is two steps
  from the project, 2.18.2 is three steps away, so the *older* one is chosen and `http-core` calls a method that
  does not exist in it - hence `NoSuchMethodError`.
* The tree marks the loser with `omitted for conflict with 2.13.5`. That phrase is the thing to search for when a
  build behaves strangely.
* `<dependencyManagement>` does **not** add a dependency. It only says "whenever this library appears, directly
  or transitively, use this version". This is the same mechanism the Spring Boot parent uses for hundreds of
  libraries.
* `<exclusions>` removes one transitive dependency of one library - here an old logging jar that `api-client`
  drags in and the project does not want.
* After the change, the same command prints
  `com.fasterxml.jackson.core:jackson-databind:jar:2.18.2:compile (version managed from 2.13.5)` under
  `pdf-export`, and the `commons-logging` line is gone.

## Common mistakes

* **Committing `target/`.** It is generated output; add it to `.gitignore`.
* **Wrong scope.** JUnit in `compile` scope bloats the production jar; a JDBC driver in `test` scope makes the app
  fail at runtime with "No suitable driver".
* **Hard-coding versions everywhere.** Use properties or a parent/BOM so related libraries move together.
* **`-DskipTests` as a habit.** Broken tests are information. Fix or delete them consciously.
* **Version conflicts.** `NoSuchMethodError` at runtime often means two versions of a library were on the path and
  the wrong one won. Read `mvn dependency:tree` and pin the version or add an `<exclusion>`.
* **Using a global Maven of a random version.** Prefer the wrapper so everybody builds the same way.

## Try it yourself

Three short drills. Answer them on paper first, then check against the lesson (or a real project if you have
Maven installed).

1. **Name the artifact.** For the `pom.xml` in the code example, write the full coordinates in the form
   `groupId:artifactId:version` and the name of the file that `mvn package` creates.
   *Expected:* `com.school:student-registry:1.0.0-SNAPSHOT` and `target/student-registry-1.0.0-SNAPSHOT.jar`.
2. **Pick the scope.** Choose a scope for each library: Mockito, the PostgreSQL JDBC driver, `jackson-databind`
   used in your service classes, and the Servlet API when the app is deployed to an external Tomcat.
   *Expected:* `test`, `runtime`, `compile`, `provided`.
3. **Order the versions.** Sort `3.9.9`, `3.10.0`, `3.9` and `3.9.10` from oldest to newest, comparing them the
   way the exercise's comparator does. *Expected:* `3.9`, `3.9.9`, `3.9.10`, `3.10.0`.

If an answer differs, go back to the rule behind it - coordinates, scopes or numeric comparison - rather than
memorising the result; the same three rules explain most Maven surprises.

## Mini assignment

Install Maven 3.9 (or use the wrapper from Spring Initializr). Create a project with
`mvn archetype:generate -DgroupId=com.school -DartifactId=grades -DarchetypeArtifactId=maven-archetype-quickstart
-DinteractiveMode=false`, then update the POM to Java 21 and JUnit 5. Add a `GradeCalculator` class with a test,
and run `mvn test`, `mvn package` and `java -cp target/grades-1.0-SNAPSHOT.jar com.school.App`. Finally add
`jackson-databind` and run `mvn dependency:tree` - list the transitive dependencies it brought in.

## Summary

* Maven builds Java projects by convention: `src/main/java`, `src/test/java`, output in `target/`.
* `pom.xml` holds coordinates, properties, dependencies (with scopes) and plugins.
* Phases run in order; `mvn package` compiles, tests and builds the jar.
* Use the wrapper (`mvnw`), the Spring Boot parent for versions, and `dependency:tree` for conflicts.
* Next: **Gradle**, the other major build tool, and how it compares.
