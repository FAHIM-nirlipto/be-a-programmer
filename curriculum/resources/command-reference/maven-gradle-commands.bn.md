---
title: Maven এবং Gradle কমান্ড রেফারেন্স
summary: Java ও Spring Boot প্রজেক্ট build, test, run ও inspect করার জন্য Maven 3.9 এবং Gradle 8 কমান্ড পাশাপাশি।
---
# Maven এবং Gradle কমান্ড রেফারেন্স

প্রজেক্টের সাথে আসা **wrapper** ব্যবহার করুন, যাতে সবাই একই ভার্সনের টুল দিয়ে build করে:
Linux ও macOS এ `./mvnw` / `./gradlew`, Windows এ `mvnw.cmd` / `gradlew.bat` (অথবা `.\mvnw`, `.\gradlew`)।
ধরে নেওয়া ভার্সন: Maven 3.9, Gradle 8, Java 21, Spring Boot 3.5।

## পাশাপাশি তুলনা

| কাজ | Maven | Gradle |
|---|---|---|
| ভার্সন দেখা | `mvn -v` | `gradle --version` |
| compile | `mvn compile` | `gradle compileJava` (অথবা `classes`) |
| unit test চালানো | `mvn test` | `gradle test` |
| একটি test class চালানো | `mvn test -Dtest=PriceCalculatorTest` | `gradle test --tests PriceCalculatorTest` |
| একটি test method চালানো | `mvn test -Dtest=PriceCalculatorTest#tenPercentOff` | `gradle test --tests 'PriceCalculatorTest.tenPercentOff'` |
| jar বানানো | `mvn package` | `gradle build` (অথবা `jar` / `bootJar`) |
| টেস্ট ছাড়া build | `mvn package -DskipTests` | `gradle build -x test` |
| পূর্ণ যাচাই (test + check) | `mvn verify` | `gradle check` |
| আউটপুট পরিষ্কার | `mvn clean` | `gradle clean` |
| clean + build | `mvn clean package` | `gradle clean build` |
| local repo তে install | `mvn install` | `gradle publishToMavenLocal` (maven-publish plugin) |
| Spring Boot অ্যাপ চালানো | `mvn spring-boot:run` | `gradle bootRun` |
| profile সহ চালানো | `mvn spring-boot:run -Dspring-boot.run.profiles=dev` | `gradle bootRun --args='--spring.profiles.active=dev'` |
| dependency tree | `mvn dependency:tree` | `gradle dependencies --configuration runtimeClasspath` |
| এই library টি এখানে কেন? | `mvn dependency:tree -Dincludes=com.fasterxml.jackson.core` | `gradle dependencyInsight --dependency jackson-databind` |
| dependency র নতুন ভার্সন | `mvn versions:display-dependency-updates` | (plugin, যেমন `com.github.ben-manes.versions`: `gradle dependencyUpdates`) |
| offline build | `mvn -o package` | `gradle build --offline` |
| task/phase এর তালিকা | `mvn help:describe -Dcmd=package` | `gradle tasks` |
| effective configuration | `mvn help:effective-pom` | `gradle properties` |
| quiet / batch (CI) | `mvn -B -q verify` | `gradle build --console=plain -q` |
| debug আউটপুট | `mvn -X package` | `gradle build --info` / `--debug` / `--stacktrace` |
| wrapper তৈরি / আপডেট | `mvn wrapper:wrapper -Dmaven=3.9.9` | `gradle wrapper --gradle-version 8.10` |

আসল প্রজেক্টে `mvn`/`gradle` এর বদলে `./mvnw`/`./gradlew` ব্যবহার করুন।

## Maven lifecycle

```text
validate -> compile -> test -> package -> verify -> install -> deploy
```

কোনো phase চালালে তার আগের সব phase ও চলে। `clean` আলাদা একটি lifecycle, তাই `mvn clean package` প্রথমে `target/` মুছে ফেলে,
তারপর build করে।

## Dependency scope বনাম configuration

| Maven scope | Gradle configuration | সাধারণ ব্যবহার |
|---|---|---|
| `compile` (ডিফল্ট) | `implementation` | Spring, Jackson, আপনার library গুলো |
| (library API) | `api` (`java-library` plugin) | আপনার public API তে উন্মুক্ত টাইপ |
| `provided` | `compileOnly` | Lombok, external server এ Servlet API |
| `runtime` | `runtimeOnly` | JDBC driver |
| `test` | `testImplementation` | JUnit, Mockito, AssertJ |
| - | `testRuntimeOnly` | `junit-platform-launcher` |
| - | `annotationProcessor` | Lombok, MapStruct processor |

## দরকারি system property এবং flag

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

## কোন জিনিস কোথায় তৈরি হয়

| | Maven | Gradle |
|---|---|---|
| compile হওয়া ক্লাস | `target/classes` | `build/classes/java/main` |
| jar | `target/<artifactId>-<version>.jar` | `build/libs/<name>-<version>.jar` |
| test report | `target/surefire-reports/` | `build/reports/tests/test/index.html` |
| local dependency cache | `~/.m2/repository` | `~/.gradle/caches` |

`.gitignore` এ `target/`, `build/` ও `.gradle/` যোগ করুন; আর `mvnw`, `.mvn/wrapper/`, `gradlew`, `gradlew.bat`
এবং `gradle/wrapper/` commit করুন।

## Troubleshooting

| লক্ষণ | সম্ভাব্য কারণ | যা করবেন |
|---|---|---|
| `release version 21 not supported` | Maven/Gradle পুরনো JDK তে চলছে | `java -version` দেখুন, `JAVA_HOME` কে JDK 21 এ সেট করুন; Gradle: একটি toolchain configure করুন |
| Gradle 0টি টেস্ট দেখায় | `useJUnitPlatform()` নেই | `test` task এ যোগ করুন |
| Maven কোনো JUnit 5 টেস্ট চালায় না | অনেক পুরনো Surefire | `maven-surefire-plugin` 3.x ব্যবহার করুন |
| runtime এ `NoSuchMethodError` | একটি library র দুটি ভার্সন | `dependency:tree` / `dependencyInsight` দেখে pin বা exclude করুন |
| `Could not resolve dependency` | টাইপো, network নেই, private repo | coordinate ও proxy setting যাচাই করুন, `-U` দিন |
| `./mvnw: Permission denied` | executable bit হারিয়ে গেছে | `chmod +x mvnw` (এবং `git update-index --chmod=+x mvnw` দিয়ে commit করুন) |
