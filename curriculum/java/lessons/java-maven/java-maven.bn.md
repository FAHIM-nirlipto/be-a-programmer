---
title: Maven
objectives:
  - build tool কী করে এবং প্রতিটি পেশাদার জাভা প্রজেক্টে কেন একটি থাকে তা ব্যাখ্যা করা।
  - pom.xml পড়া ও লেখা - coordinates, properties, dependency ও plugin।
  - Maven lifecycle-এর phase চালানো - compile, test, package, verify, install।
  - সঠিক dependency scope বেছে নেওয়া এবং dependency tree পরীক্ষা করা।
quiz:
  - question: কোন তিনটি মান মিলে একটি Maven artifact-এর coordinates হয়?
    options: ["name, version, author", "groupId, artifactId, version", "package, class, method", "repository, branch, tag"]
    explanation: groupId (প্রতিষ্ঠান), artifactId (প্রজেক্ট) এবং version মিলে Maven repository-র প্রতিটি artifact-কে চিহ্নিত করে।
  - question: JUnit-এর scope কী হওয়া উচিত?
    options: ["compile", "provided", "runtime", "test"]
    explanation: টেস্ট লাইব্রেরি লাগে শুধু টেস্ট compile ও রান করতে, এবং এগুলো অ্যাপ্লিকেশনের ভেতরে package হওয়া উচিত নয়।
  - question: আপনি `mvn package` চালালেন। কোন কোন phase চলবে?
    options:
      - "শুধু package"
      - "validate, compile, test, package (এবং মাঝের সবকিছু)"
      - "package এবং install"
      - "clean এবং package"
    explanation: একটি lifecycle phase তার আগের সব phase প্রথমে চালায়। এজন্যই mvn package আপনার টেস্টও চালায়।
  - question: দুটি লাইব্রেরির একই dependency-র ভিন্ন ভিন্ন version দরকার। কে কী টেনে আনছে তা কোন কমান্ড দেখায়?
    options: ["mvn clean", "mvn dependency:tree", "mvn site", "mvn compile -o"]
    explanation: dependency:tree পুরো transitive graph প্রিন্ট করে এবং conflict-এর কারণে যে version বাদ পড়েছে তা চিহ্নিত করে।
  - question: "এই লেসনের exercise-এর version comparator দিয়ে compare(\"3.9.10\", \"3.9.9\") কী রিটার্ন করে?"
    explanation: অংশগুলো টেক্সট হিসেবে নয়, সংখ্যা হিসেবে তুলনা করা হয় - 10 বড় 9 এর চেয়ে, যদিও স্ট্রিং হিসেবে "10" < "9"।
  - question: "Maven 3.10.0 কি 3.9.0 এর চেয়ে নতুন? এটি কী প্রিন্ট করে?"
    explanation: টেক্সট হিসেবে "3.10.0" থাকে "3.9.0" এর আগে, কারণ '1' অক্ষরটি '9' এর চেয়ে ছোট, তাই প্রথম লাইন false। সংখ্যা হিসেবে তুলনা করলে 10 বড় 9 এর চেয়ে - version নম্বর এভাবেই তুলনা করতে হয়।
  - question: "সব টেস্ট pass করছে, কিন্তু package করা অ্যাপ্লিকেশন চালু হতেই `No suitable driver found` দিয়ে fail করছে। JDBC driver-টি `<scope>test</scope>` দিয়ে ঘোষণা করা। টেস্টগুলো এটা ধরতে পারল না কেন?"
    options:
      - "যে টেস্টের ডেটাবেস লাগে Maven সেগুলো বাদ দেয়"
      - "test scope-এর dependency টেস্টের classpath-এ থাকে কিন্তু package করা অ্যাপ্লিকেশনে থাকে না"
      - "driver-টি ~/.m2 এর ভুল ফোল্ডারে ডাউনলোড হয়েছে"
      - "Surefire শুধু সেই টেস্ট চালায় যাদের নাম IT দিয়ে শেষ হয়"
    explanation: scope ঠিক করে একটি লাইব্রেরি কোন কোন classpath-এ থাকবে। test scope টেস্ট চলার সময় driver দেয়, তাই টেস্ট pass করে, কিন্তু অ্যাপ্লিকেশনের runtime classpath-এ এটি থাকে না। JDBC driver-এর জায়গা runtime scope।
exercise:
  prompt: >
    Maven version নম্বর তুলনা করে, যেমন version range-এ এবং নতুন রিলিজ খোঁজার সময়। ইনপুট: এক লাইনে দুটি version, যেমন
    `3.9.10 3.9.9`। দ্বিতীয়টির তুলনায় প্রথম version কেমন তা বোঝাতে `NEWER`, `OLDER` বা `SAME` প্রিন্ট করুন।
    অংশ ধরে ধরে সংখ্যা হিসেবে তুলনা করুন; অনুপস্থিত অংশ 0 ধরা হবে (তাই `3.9` আর `3.9.0` সমান)। starter কোডটি
    স্ট্রিংগুলোকে টেক্সট হিসেবে তুলনা করে, যা ভুল।
  hint: দুটি স্ট্রিংকেই "\\." দিয়ে split করুন, লম্বাটির দৈর্ঘ্য পর্যন্ত লুপ চালান, প্রতিটি অংশ Integer.parseInt দিয়ে পার্স করুন (অংশ না থাকলে 0 নিন)।
---

## কেন এটা গুরুত্বপূর্ণ

শেখার জন্য `javac Main.java` দিয়ে একটি ফাইল compile করাই যথেষ্ট। কিন্তু একটি আসল প্রজেক্টে থাকে শত শত ক্লাস, ডজন ডজন
লাইব্রেরি (Spring, Jackson, JUnit, একটি JDBC driver), রিলিজের আগে যেগুলো pass করতেই হবে এমন টেস্ট, আর এমন একটি টিম যার
প্রতিটি ল্যাপটপে ও CI server-এ *হুবহু একই build* দরকার। হাতে jar ডাউনলোড করা আর লম্বা `javac -cp` কমান্ড টাইপ করা বড়
পরিসরে চলে না। **Maven** প্রজেক্টকে একটি ফাইলে বর্ণনা করে, লাইব্রেরিগুলো (এবং *সেগুলোর* যা যা লাগে) ডাউনলোড করে, আর
এক কমান্ডেই compile, test ও package করে। বেশিরভাগ Spring Boot প্রজেক্ট এবং বেশিরভাগ enterprise জাভা codebase এটি
ব্যবহার করে।

## সহজ ব্যাখ্যা

Maven চলে **convention over configuration** নীতিতে। Maven যেখানে ফাইল আশা করে সেখানে রাখলে আপনাকে প্রায় কিছুই configure
করতে হয় না:

```text
my-app/
├── pom.xml                      প্রজেক্টের বর্ণনা
├── mvnw, mvnw.cmd, .mvn/        Maven Wrapper - টিমের জন্য Maven version স্থির করে দেয়
└── src/
    ├── main/java/...            production কোড
    ├── main/resources/...       application.properties, templates
    └── test/java/...            JUnit টেস্ট
target/                          build-এর আউটপুট (কখনো commit করবেন না)
```

**POM** (`pom.xml`, Project Object Model) ঘোষণা করে:

* **Coordinates** - `groupId` (আপনার প্রতিষ্ঠান, যেমন `com.school`), `artifactId` (প্রজেক্টের নাম), `version`
  (development চলাকালে `1.0.0-SNAPSHOT`)।
* **Properties** - যেমন `maven.compiler.release` দিয়ে জাভার version।
* **Dependencies** - coordinates দিয়ে লাইব্রেরি, প্রতিটির একটি **scope** থাকে:
  `compile` (default, সবখানে), `test` (শুধু টেস্টে - JUnit, Mockito), `runtime` (চালাতে লাগে কিন্তু compile করতে নয় -
  JDBC driver), `provided` (server সরবরাহ করে, যেমন বাইরের Tomcat-এ Servlet API)।
* **Plugins** - যে টুলগুলো আসল কাজ করে: compiler plugin, Surefire (unit test), Spring Boot plugin।

Dependency গুলো **Maven Central** থেকে আপনার লোকাল cache `~/.m2/repository` তে ডাউনলোড হয়। *Transitive*
dependency (আপনার লাইব্রেরিগুলোর যা লাগে) আপনাআপনি চলে আসে।

**lifecycle** হলো phase-এর একটি ক্রমানুসার তালিকা। কোনো একটি phase চালালে তার আগের সব phase-ও চলে:

`validate -> compile -> test -> package -> verify -> install -> deploy`

## বাস্তব জীবনের উপমা

`pom.xml` হলো একটি রেস্টুরেন্ট chain-এর রেসিপি কার্ড। এতে ঠিক কোন ব্র্যান্ড ও কী পরিমাণ উপকরণ (dependency ও version) এবং
রান্নার ধাপ নির্দিষ্ট ক্রমে (lifecycle) লেখা থাকে। chain-এর যেকোনো শাখা - যেকোনো ডেভেলপারের ল্যাপটপ, যেকোনো CI server -
কার্ডটি মেনে একই খাবার তৈরি করে। কেন্দ্রীয় গুদাম (Maven Central) উপকরণ পৌঁছে দেয়, আর প্রতিটি রান্নাঘরে একটি ভাঁড়ার
(`~/.m2`) থাকে, যাতে প্রতিদিন নতুন করে লবণ অর্ডার করতে না হয়।

## ছবিতে ব্যাখ্যা

```text
 mvn package
   validate --> compile --> test --> package
                  |           |          |
         src/main/java    Surefire    target/my-app-1.0.0-SNAPSHOT.jar
          -> target/classes  src/test/java চালায়

 Dependency resolution
 pom.xml: spring-boot-starter-web 3.5.x
            ├── spring-webmvc
            ├── jackson-databind      <- transitive, আপনাআপনি ডাউনলোড হয়
            └── tomcat-embed-core
 Maven Central --ডাউনলোড--> ~/.m2/repository (cache) --> classpath
```

## কোড উদাহরণ

JUnit 5 সহ সাধারণ জাভা 21 প্রজেক্টের একটি সম্পূর্ণ `pom.xml`:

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

অন্যদিকে Spring Boot প্রজেক্ট বেশিরভাগ version একটি **parent POM** থেকে উত্তরাধিকার সূত্রে পায়:

```xml norun
<parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.5.0</version>
</parent>
<!-- dependencies then need no <version>: the parent manages them -->
```

প্রতিদিন যে কমান্ডগুলো টাইপ করবেন:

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

## ধাপে ধাপে বিশ্লেষণ

1. `modelVersion` সবসময় `4.0.0`। coordinates দিয়ে প্রজেক্টটিকে `com.school:student-registry:1.0.0-SNAPSHOT` নামে
   খোঁজা যায়; `SNAPSHOT` মানে "কাজ চলছে, বদলাতে পারে"।
2. `maven.compiler.release` = 21 দিলে জাভা 21 এর জন্য compile হয় এবং আপনি যে শুধু জাভা 21 এর API ব্যবহার করছেন তাও
   যাচাই হয়। encoding property ইংরেজি ছাড়া অন্য ভাষার লেখা থাকলে "unmappable character" warning এড়ায়।
3. SQLite driver-এর scope `runtime`: আপনার কোড কথা বলে JDBC interface-এর সাথে, driver লাগে শুধু প্রোগ্রাম চলার সময়।
4. JUnit-এর scope `test`, তাই এটি কখনো production jar-এ যায় না। `${junit.version}` একটি property পুনর্ব্যবহার করে।
5. Surefire 3.x `mvn test` চলার সময় JUnit 5 টেস্ট আপনাআপনি খুঁজে নেয়।
6. Spring Boot parent থাকলে তার *dependency management* শত শত লাইব্রেরির সামঞ্জস্যপূর্ণ version ঠিক করে দেয় - আপনি
   `<version>` ছাড়াই coordinates লেখেন।
7. `./mvnw` `.mvn/wrapper/maven-wrapper.properties` এ লেখা Maven version (যেমন 3.9.9) ডাউনলোড করে, তাই নতুন সহকর্মীর
   শুধু একটি JDK থাকলেই চলে।

## আরেকটি উদাহরণ

প্রথম POM-এ ছিল দুটি সরাসরি dependency, কোনো conflict ছিল না। আসল প্রজেক্ট এত ভদ্র হয় না। একটি `report-service` দুটি
অভ্যন্তরীণ লাইব্রেরি ব্যবহার করে, আর runtime-এ Jackson-এর ভেতরে `NoSuchMethodError` দিয়ে crash করে। কারণ হলো transitive
dependency-গুলোর মধ্যে **version conflict**; `mvn dependency:tree -Dverbose` সেটি দেখিয়ে দেয়, আর POM-এর দুটি ছোট অংশ
তা ঠিক করে।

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

এখানে নতুন যা আছে:

* Maven conflict মেটায় **"nearest wins"** নিয়মে, "newest wins" নয়। `jackson-databind` 2.13.5 প্রজেক্ট থেকে দুই ধাপ
  দূরে, 2.18.2 তিন ধাপ দূরে, তাই *পুরনোটি* বেছে নেওয়া হয় এবং `http-core` এমন একটি মেথড কল করে যা তাতে নেই - সেখান থেকেই
  `NoSuchMethodError`।
* tree-তে হেরে যাওয়া version-টি `omitted for conflict with 2.13.5` দিয়ে চিহ্নিত থাকে। build অদ্ভুত আচরণ করলে এই
  কথাটিই খুঁজবেন।
* `<dependencyManagement>` কোনো dependency **যোগ করে না**। এটি শুধু বলে "এই লাইব্রেরি সরাসরি বা transitive যেভাবেই
  আসুক, এই version ব্যবহার করো"। Spring Boot parent শত শত লাইব্রেরির জন্য ঠিক এই কৌশলই ব্যবহার করে।
* `<exclusions>` একটি লাইব্রেরির একটি transitive dependency সরিয়ে দেয় - এখানে একটি পুরনো logging jar, যা `api-client`
  টেনে আনে কিন্তু প্রজেক্ট চায় না।
* পরিবর্তনের পর একই কমান্ড `pdf-export` এর নিচে প্রিন্ট করে
  `com.fasterxml.jackson.core:jackson-databind:jar:2.18.2:compile (version managed from 2.13.5)`, আর
  `commons-logging` লাইনটি আর থাকে না।

## সাধারণ ভুলগুলো

* **`target/` commit করা।** এটি generate হওয়া আউটপুট; `.gitignore` এ যোগ করুন।
* **ভুল scope।** JUnit `compile` scope-এ থাকলে production jar অযথা ফুলে ওঠে; JDBC driver `test` scope-এ থাকলে অ্যাপ
  runtime-এ "No suitable driver" দিয়ে fail করে।
* **সব জায়গায় version hard-code করা।** property বা parent/BOM ব্যবহার করুন, যাতে সম্পর্কিত লাইব্রেরিগুলো একসাথে বদলায়।
* **`-DskipTests` কে অভ্যাস বানানো।** ভাঙা টেস্ট একটি তথ্য। জেনেবুঝে ঠিক করুন বা মুছে ফেলুন।
* **Version conflict।** runtime-এ `NoSuchMethodError` মানে প্রায়ই path-এ একটি লাইব্রেরির দুটি version ছিল এবং ভুলটি
  জিতেছে। `mvn dependency:tree` পড়ুন এবং version pin করুন বা `<exclusion>` যোগ করুন।
* **যেমন-তেমন version-এর global Maven ব্যবহার।** wrapper ব্যবহার করুন, যাতে সবাই একইভাবে build করে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। আগে কাগজে উত্তর দিন, তারপর লেসনের সাথে (অথবা Maven ইনস্টল থাকলে আসল প্রজেক্টে) মিলিয়ে দেখুন।

1. **artifact-টির নাম বলুন।** কোড উদাহরণের `pom.xml` এর পুরো coordinates `groupId:artifactId:version` আকারে এবং
   `mvn package` যে ফাইলটি বানায় তার নাম লিখুন।
   *প্রত্যাশিত:* `com.school:student-registry:1.0.0-SNAPSHOT` এবং `target/student-registry-1.0.0-SNAPSHOT.jar`।
2. **scope বাছুন।** প্রতিটি লাইব্রেরির জন্য scope ঠিক করুন: Mockito, PostgreSQL JDBC driver, আপনার service ক্লাসে
   ব্যবহৃত `jackson-databind`, এবং অ্যাপ বাইরের Tomcat-এ deploy হলে Servlet API।
   *প্রত্যাশিত:* `test`, `runtime`, `compile`, `provided`।
3. **version সাজান।** `3.9.9`, `3.10.0`, `3.9` ও `3.9.10` কে পুরনো থেকে নতুন ক্রমে সাজান, exercise-এর comparator যেভাবে
   তুলনা করে সেভাবে। *প্রত্যাশিত:* `3.9`, `3.9.9`, `3.9.10`, `3.10.0`।

কোনো উত্তর না মিললে ফলাফল মুখস্থ না করে পেছনের নিয়মটিতে ফিরে যান - coordinates, scope বা সংখ্যাভিত্তিক তুলনা; এই তিনটি
নিয়মই Maven-এর বেশিরভাগ চমক ব্যাখ্যা করে।

## ছোট অ্যাসাইনমেন্ট

Maven 3.9 ইনস্টল করুন (অথবা Spring Initializr-এর wrapper ব্যবহার করুন)।
`mvn archetype:generate -DgroupId=com.school -DartifactId=grades -DarchetypeArtifactId=maven-archetype-quickstart
-DinteractiveMode=false` দিয়ে একটি প্রজেক্ট বানান, তারপর POM-কে জাভা 21 ও JUnit 5 এ আপডেট করুন। টেস্টসহ একটি
`GradeCalculator` ক্লাস যোগ করুন, এবং `mvn test`, `mvn package` ও
`java -cp target/grades-1.0-SNAPSHOT.jar com.school.App` চালান। শেষে `jackson-databind` যোগ করে `mvn dependency:tree`
চালান - এটি কোন কোন transitive dependency নিয়ে এলো তার তালিকা করুন।

## সারসংক্ষেপ

* Maven convention মেনে জাভা প্রজেক্ট build করে: `src/main/java`, `src/test/java`, আউটপুট `target/` এ।
* `pom.xml` এ থাকে coordinates, properties, dependency (scope সহ) ও plugin।
* phase গুলো ক্রমানুসারে চলে; `mvn package` compile করে, টেস্ট চালায় এবং jar বানায়।
* wrapper (`mvnw`), version-এর জন্য Spring Boot parent, আর conflict-এর জন্য `dependency:tree` ব্যবহার করুন।
* এরপর: **Gradle**, অন্য বড় build tool-টি, এবং দুটির তুলনা।
