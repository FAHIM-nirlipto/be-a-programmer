---
title: Gradle
objectives:
  - জাভা 21 প্রজেক্টের build.gradle (Groovy) এবং build.gradle.kts (Kotlin) ফাইল পড়া।
  - dependency configuration ব্যবহার করা - implementation, api, runtimeOnly, testImplementation।
  - Gradle Wrapper দিয়ে সাধারণ task চালানো - build, test, clean, bootRun।
  - Gradle ও Maven তুলনা করা এবং বুঝেশুনে বেছে নেওয়া।
quiz:
  - question: Maven-এর test scope-এর সমতুল্য Gradle configuration কোনটি?
    options: ["implementation", "compileOnly", "testImplementation", "api"]
    explanation: testImplementation dependency শুধু টেস্টের compile ও runtime classpath-এ থাকে।
  - question: global ভাবে ইনস্টল করা gradle-এর বদলে ./gradlew চালানো উচিত কেন?
    options:
      - "টাইপ করতে কম সময় লাগে"
      - "wrapper প্রজেক্টটি ঠিক যে Gradle version দিয়ে বানানো হয়েছে সেটিই ডাউনলোড করে ব্যবহার করে"
      - "global Gradle জাভা build করতে পারে না"
      - "gradlew টেস্ট বাদ দেয়"
    explanation: wrapper `gradle/wrapper/gradle-wrapper.properties` এ Gradle version স্থির করে রাখে, তাই প্রতিটি মেশিন একইভাবে build করে।
  - question: "`java { toolchain { languageVersion = JavaLanguageVersion.of(21) } }` কী করে?"
    options:
      - "অপারেটিং সিস্টেমে স্থায়ীভাবে জাভা 21 ইনস্টল করে"
      - "Gradle-কে জাভা 21 JDK দিয়ে compile ও টেস্ট করতে বলে, দরকার হলে সেটি খুঁজে বা সংগ্রহ করে নেয়"
      - "source কোডকে জাভা 21 syntax-এ আপগ্রেড করে"
      - "শুধু IDE-এর theme বদলায়"
    explanation: toolchain দিয়ে যে JDK-তে Gradle চলে আর যে JDK-তে আপনার প্রজেক্ট compile হয়, দুটি আলাদা করা যায়।
  - question: "implementation আর api (java-library plugin) এর মধ্যে পার্থক্য কী?"
    options:
      - "কোনো পার্থক্য নেই"
      - "api dependency ব্যবহারকারী (consumer) প্রজেক্টের compile classpath-এ চলে যায়; implementation dependency ভেতরেই থাকে"
      - "implementation শুধু টেস্টের জন্য"
      - "api শুধু REST লাইব্রেরির জন্য"
    explanation: সাধারণত implementation ব্যবহার করুন; api তখনই, যখন আপনার লাইব্রেরির public মেথডে ওই dependency-র type দেখা যায়।
  - question: "exercise-এর mapper দিয়ে mapScope(\"provided\") কী প্রিন্ট করে?"
    explanation: Maven-এর provided scope (compile-এর সময় পাওয়া যায়, runtime-এ server সরবরাহ করে) Gradle-এর compileOnly-এর সাথে মেলে।
  - question: "একটি প্রজেক্টে JUnit 5 টেস্ট আছে, `./gradlew build` সফল হয়, কিন্তু test report-এ দেখা যায় কোনো টেস্টই চলেনি। সবচেয়ে সম্ভাব্য কারণ কী?"
    options:
      - "টেস্টগুলো এত দ্রুত যে রিপোর্টে ওঠে না"
      - "test task-এ useJUnitPlatform() নেই, তাই JUnit 5 টেস্ট খুঁজে পাওয়া যায় না"
      - "Gradle শুধু clean-এর পর টেস্ট চালায়"
      - "JUnit-কে implementation configuration ব্যবহার করতে হবে"
    explanation: useJUnitPlatform() না থাকলে test task পুরনো ধরনের JUnit টেস্ট খোঁজে, কিছুই পায় না এবং তবু সফল দেখায়। tasks.test-এর ভেতরে এটি যোগ করলে JUnit 5 টেস্ট চলে।
  - question: "build tool কীভাবে task graph ধরে এগোয় তা এখানে অনুকরণ করা হয়েছে: dependency আগে চলে, আর প্রতিটি task একবারই চলে। এটি কী প্রিন্ট করে?"
    explanation: build-এর দরকার jar, আর jar-এর দরকার compile, তাই compile আগে প্রিন্ট হয়। test যখন আবার compile চায় তখন সেটি আগেই হয়ে গেছে, তাই বাদ যায়, আর build আসে সবার শেষে।
exercise:
  prompt: >
    আপনি একটি প্রজেক্ট Maven থেকে Gradle-এ নিচ্ছেন। ইনপুটের প্রতিটি লাইন একটি Maven scope (`compile`, `test`,
    `runtime`, `provided`)। প্রতিটি লাইনের জন্য মিলে যাওয়া Gradle configuration প্রিন্ট করুন: compile -> implementation,
    test -> testImplementation, runtime -> runtimeOnly, provided -> compileOnly, আর অন্য যেকোনো কিছু -> `UNKNOWN`।
  hint: arrow label সহ switch expression এখানে চমৎকার মানায়, UNKNOWN-এর জন্য একটি default branch রাখুন।
---

## কেন এটা গুরুত্বপূর্ণ

জাভার জগতে Gradle হলো অন্য বড় build tool-টি। Android প্রজেক্ট শুধু এটিই ব্যবহার করে, Spring নিজেও এটি দিয়ে build হয়,
আর Spring Initializr Maven-এর পাশে এটিকেও অপশন হিসেবে দেয়। অনেক কোম্পানি বড় multi-module build-এর জন্য Gradle বেছে
নেয় এর গতির কারণে (incremental build, build cache, background daemon) এবং build ফাইলটি প্রোগ্রাম করা যায় এমন কোড বলে।
আপনার টিম Maven ব্যবহার করলেও open-source প্রজেক্টে আপনাকে Gradle build পড়তে হবে, আর ইন্টারভিউতে দুটির তুলনা
জিজ্ঞেস করবে।

## সহজ ব্যাখ্যা

Gradle Maven-এর মতো একই প্রজেক্ট layout (`src/main/java`, `src/test/java`) এবং একই repository (Maven Central) ব্যবহার
করে, কিন্তু build বর্ণনা করে XML-এর বদলে একটি **script**-এ:

* `settings.gradle(.kts)` - প্রজেক্টের নাম এবং multi-module build হলে module-এর তালিকা।
* `build.gradle` (Groovy DSL) অথবা `build.gradle.kts` (Kotlin DSL - type-check হয়, IDE completion ভালো; নতুন Gradle
  প্রজেক্টের default)।
* `gradlew`, `gradlew.bat`, `gradle/wrapper/` - **Gradle Wrapper**, যা Gradle version (8.x) স্থির করে দেয়।
* আউটপুট যায় `build/` এ (Maven ব্যবহার করে `target/`)।

**Plugin** নতুন সক্ষমতা যোগ করে: `java` (বা `java-library`), `application`, `org.springframework.boot`।

**Dependency configuration** Maven scope-এর জায়গা নেয়:

| Maven scope | Gradle configuration |
|---|---|
| compile | `implementation` (অথবা লাইব্রেরির public API-তে type দেখা গেলে `api`) |
| provided | `compileOnly` |
| runtime | `runtimeOnly` |
| test | `testImplementation` (এবং `testRuntimeOnly`) |

নির্দিষ্ট lifecycle phase-এর বদলে Gradle-এ আছে একে অন্যের উপর নির্ভরশীল **task**: `compileJava`, `test`, `jar`,
`build` (assemble + check), `clean`, আর Spring Boot থাকলে `bootRun` ও `bootJar`। কোনো task-এর ইনপুট বদলালে তবেই Gradle
সেটি আবার চালায় (*up-to-date check*)।

**Toolchain** Gradle-কে বলে কোন JDK দিয়ে compile করতে হবে, Gradle নিজে যে JDK-তে চলছে তার থেকে স্বাধীনভাবে।

## বাস্তব জীবনের উপমা

Maven যদি হয় একটি বাঁধা রেসিপি কার্ড যা প্রতিটি রান্নাঘর ধাপে ধাপে মেনে চলে, তাহলে Gradle হলো একটি প্রোগ্রাম করা যায়
এমন রান্নার robot। সে মনে রাখে কী আগেই তৈরি করেছে, পেঁয়াজ বদলালে তবেই আবার কাটে (incremental build), আর তৈরি
উপকরণ এক রান্নাঘর থেকে আরেকটির সাথে ভাগ করতে পারে (build cache)। এই নমনীয়তা শক্তিশালী, আর - যেকোনো প্রোগ্রামের মতোই -
কেউ বেশি সৃজনশীল হলে এটি জট পাকিয়ে যেতে পারে।

## ছবিতে ব্যাখ্যা

```text
 ./gradlew build
   compileJava -> processResources -> classes -> jar ----------\
   compileTestJava -> test --------------------------> check ---+--> build
   (কিছু না বদলালে UP-TO-DATE চিহ্নিত task বাদ যায়)

 Maven                         Gradle
 pom.xml (XML, declarative)    build.gradle(.kts) (Groovy/Kotlin কোড)
 target/                       build/
 phases (বাঁধা ক্রম)            task graph (হিসাব করে বের হয়)
 mvnw                          gradlew
```

## কোড উদাহরণ

JUnit 5 সহ একটি জাভা 21 অ্যাপ্লিকেশনের `build.gradle` (Groovy DSL):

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

একই build Kotlin DSL-এ (`build.gradle.kts`) - double quote আর parentheses লক্ষ করুন:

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

একটি Spring Boot 3.5 প্রজেক্ট দুটি plugin যোগ করে আর বেশিরভাগ version বাদ দেয়:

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

প্রতিদিনের কমান্ড (Windows-এ `gradlew.bat` বা `.\gradlew` ব্যবহার করুন):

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

## ধাপে ধাপে বিশ্লেষণ

1. `plugins` ব্লক `java` (compile/test/jar task) এবং `application` (`run` ও start script যোগ করে) প্রয়োগ করে।
2. `group` আর `version` হলো Maven-এর coordinates-এর মতোই ধারণা।
3. toolchain একটি জাভা 21 JDK চায়। Gradle ইনস্টল করা একটি ব্যবহার করে, অথবা toolchain resolver plugin configure করা
   থাকলে ডাউনলোড করে নেয়।
4. `repositories { mavenCentral() }` - Gradle Maven-এর একই central repository থেকে ডাউনলোড করে এবং jar গুলো
   `~/.gradle/caches` এ cache করে।
5. `implementation`, `runtimeOnly` ও `testImplementation` Maven scope-গুলোর প্রতিচ্ছবি। `platform(...)` একটি BOM
   import করে, যাতে সব JUnit module একই version পায়।
6. `useJUnitPlatform()` অবশ্যই লাগবে - না থাকলে Gradle JUnit 4 টেস্ট খোঁজে এবং চুপচাপ **শূন্যটি** টেস্ট চালায়।
7. Kotlin DSL-এ স্ট্রিং double quote-এ থাকে আর configuration গুলো function call। অর্থ হুবহু একই।

## আরেকটি উদাহরণ

প্রথম build ফাইলে ছিল একটি অ্যাপ্লিকেশন। এবার একটি স্কুল প্রজেক্টকে **দুটি module**-এ ভাগ করা হলো: `core`-এ থাকে domain
ক্লাসগুলো, আর `app` হলো সেগুলো ব্যবহার করা প্রোগ্রাম। `core`-এর একটি public মেথড Jackson-এর `JsonNode` রিটার্ন করে, আবার
ভেতরে ভেতরে একটি CSV লাইব্রেরিও ব্যবহার করে। এই দুই লাইব্রেরির কোনটি `app` দেখতে পাবে তা ঠিক করে configuration।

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

এখানে নতুন যা আছে:

* `settings.gradle.kts` module-গুলোর তালিকা দেয়। root থেকে `./gradlew build` দুটিই build করে, আর `core` আগে, কারণ `app`
  তার উপর নির্ভরশীল।
* `project(":core")` হলো পাশের module-এর উপর dependency। কোনো version নেই, আগে jar publish করারও দরকার নেই।
* `app` `import com.fasterxml.jackson.databind.JsonNode;` compile করতে পারে, কারণ `core` Jackson-কে `api` দিয়ে ঘোষণা
  করেছে।
* `app`-এ `import org.apache.commons.csv.CSVFormat;` compile হয় না,
  `package org.apache.commons.csv does not exist` আসে: `implementation` এটিকে consumer-এর compile classpath থেকে দূরে
  রাখে। তবে runtime-এ jar ঠিকই থাকে, তাই `core` কাজ করে।
* `./gradlew :app:run` শুধু একটি module-এর task চালায়; শুরুর `:app:` অংশটি module বেছে নেয়।

## সাধারণ ভুলগুলো

* **`useJUnitPlatform()` ভুলে যাওয়া।** কোনো টেস্ট না চলায় build সবুজ দেখায়। `build/reports/tests` এ test report
  দেখুন।
* **deprecated `compile` / `testCompile` configuration ব্যবহার।** Gradle 7 এ এগুলো সরানো হয়েছে।
  `implementation` / `testImplementation` ব্যবহার করুন।
* **সব জায়গায় `api`।** এটি প্রতিটি consumer-এর কাছে dependency ছড়িয়ে দেয় এবং build ধীর করে; default হিসেবে
  `implementation` রাখুন।
* **`build/` বা `.gradle/` commit করা।** দুটোই generate হওয়া; ignore করুন। তবে wrapper ফাইলগুলো (`gradlew`,
  `gradlew.bat`, `gradle/wrapper/*`) অবশ্যই commit করুন।
* **Groovy আর Kotlin syntax মেশানো।** `implementation 'x:y:1'` শুধু `.gradle` এ চলে; `.kts` এ লাগে
  `implementation("x:y:1")`।
* **build script-এ অতিরিক্ত নিজস্ব logic।** লুপ আর স্ট্রিং-কারসাজিতে ভরা build ফাইল একটি দ্বিতীয়, টেস্টবিহীন
  অ্যাপ্লিকেশন হয়ে দাঁড়ায়। এটিকে declarative রাখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। আগে কাগজে উত্তর দিন; Gradle প্রজেক্ট থাকলে wrapper দিয়ে মিলিয়ে নিন।

1. **একটি লাইন অনুবাদ করুন।** Mockito-র (`org.mockito:mockito-core:5.14.2`) Kotlin DSL লাইনটি লিখুন, Maven যেটিকে
   `<scope>test</scope>` দিয়ে ঘোষণা করে। *প্রত্যাশিত:* `testImplementation("org.mockito:mockito-core:5.14.2")`।
2. **api নাকি implementation?** একটি লাইব্রেরিতে public মেথড `public ImmutableList<String> names()` (Guava থেকে) আছে,
   আর `commons-lang3` ব্যবহার করে শুধু একটি private মেথডের ভেতরে। প্রতিটির জন্য configuration বেছে নিন।
   *প্রত্যাশিত:* Guava `api`, `commons-lang3` `implementation`।
3. **দ্বিতীয় রান অনুমান করুন।** কিছু না বদলে `./gradlew build` দুবার চালালেন। দ্বিতীয়বার `compileJava` আর `test` এর কী
   হয়? *প্রত্যাশিত:* দুটোই `UP-TO-DATE` দেখায় এবং কোনো কাজ করে না।

অনুমান ভুল হলে কমান্ডটি `--info` দিয়ে চালান: Gradle তখন জানিয়ে দেয় একটি task কেন চলল বা চলল না।

## ছোট অ্যাসাইনমেন্ট

Spring Initializr দিয়ে একই ছোট প্রজেক্ট দুবার বানান - একবার Maven, একবার Gradle (Groovy) - এবং দুটোতেই একই dependency
(`spring-boot-starter-validation`) যোগ করুন। `./mvnw test` ও `./gradlew test` চালিয়ে তুলনা করুন: দ্বিতীয় রানে build-এর
সময়, jar কোথায় তৈরি হয়, আর test report দেখতে কেমন। তারপর Groovy build-টিকে `build.gradle.kts` এ রূপান্তর করুন। দুজনের
একটি টিমের জন্য আপনি কোন tool বাছবেন এবং কেন, README-তে পাঁচ লাইনে তুলনা লিখুন।

## সারসংক্ষেপ

* Gradle Groovy বা Kotlin script ও task graph দিয়ে Maven-এর মতো একই প্রজেক্ট layout build করে।
* Configuration: `implementation`, `api`, `compileOnly`, `runtimeOnly`, `testImplementation`।
* সবসময় wrapper (`./gradlew`) ব্যবহার করুন, জাভা 21 toolchain সেট করুন, আর `useJUnitPlatform()` কল করুন।
* Gradle দ্রুত ও নমনীয়; Maven সহজ ও সবখানে একরকম - দুটোই পেশাদার পছন্দ।
* এরপর: জাভা প্রজেক্টের জন্য **Git ও GitHub** - build আউটপুট বাদে সবকিছুর version রাখা।
