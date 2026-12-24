---
title: "Spring Boot-এর জন্য Docker: Image ও Compose"
objectives:
  - image, container, layer কী এবং container কেন deployment-কে পুনরুৎপাদনযোগ্য করে তা ব্যাখ্যা করা।
  - Spring Boot 3.5 / Java 21 অ্যাপ্লিকেশনের জন্য non-root user হিসেবে চলা একটি multi-stage Dockerfile লেখা।
  - docker compose, environment variable ও health check দিয়ে PostgreSQL-এর সাথে API চালানো।
  - বিকল্পগুলো জানা - Cloud Native Buildpacks এবং development-এর জন্য Spring Boot-এর Docker Compose সাপোর্ট।
quiz:
  - question: multi-stage Dockerfile কেন ব্যবহার করবেন?
    options:
      - "একটি container-এ দুটি অ্যাপ্লিকেশন চালানোর জন্য"
      - "যাতে চূড়ান্ত image-এ শুধু JRE ও তৈরি JAR থাকে, Maven, source বা JDK নয়"
      - "Docker-এ অন্তত দুটি stage লাগে"
      - "build ধীর কিন্তু বেশি নিরাপদ করার জন্য"
    explanation: build stage-এ থাকে ভারী টুল; runtime stage শুধু ফলাফলটি কপি করে, তাই image ছোট হয় এবং attack surface কমে।
  - question: docker compose-এর ভেতরে API container "db" নামের service হিসেবে ঘোষিত PostgreSQL-এ যুক্ত হয়। সঠিক JDBC URL কোনটি?
    options:
      - "jdbc:postgresql://localhost:5432/library"
      - "jdbc:postgresql://db:5432/library"
      - "jdbc:postgresql://127.0.0.1:5432/library"
      - "jdbc:postgresql://host.docker.internal/library"
    explanation: Compose service-গুলোকে একটি shared network-এ রাখে, যেখানে প্রতিটি service-এর নামই hostname। container-এর ভেতরে localhost মানে container নিজেই।
  - question: container কেন non-root user হিসেবে চলা উচিত?
    options:
      - "Root জাভা চালাতে পারে না"
      - "অ্যাপ্লিকেশন আক্রান্ত হলে আক্রমণকারী container ও host-এ কম ক্ষমতা পায়"
      - "Spring Boot root হিসেবে চালু হতে অস্বীকার করে"
      - "এতে image ছোট হয়"
    explanation: ন্যূনতম ক্ষমতা (least privilege) কোনো দুর্বলতার ক্ষতি সীমিত রাখে।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: limit 2 দিলে শুধু প্রথম '='-এ ভাগ হয়, তাই মানের ভেতরে '=' থাকতে পারে। limit ছাড়া প্রতিটি টুকরোই আলাদা হয়।
  - question: "Spring Boot environment variable-কে property নামে মেলায়। এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: ছোট হাতের অক্ষর করে '_'-কে '.' বানালে পাওয়া যায় property নাম spring.datasource.url, যার তিনটি অংশ। এজন্যই image-এর ভেতরে কোনো ফাইল ছাড়াই container কনফিগার করা যায়।
  - question: "আপনি BookService.java-তে একটি লাইন বদলে লেসনের Dockerfile দিয়ে image আবার build করলেন। build stage-এর কোন ধাপগুলো আবার চলবে?"
    options:
      - "সবগুলো - Docker সবসময় প্রতিটি layer আবার build করে"
      - "শুধু COPY src src এবং তার পরের ./mvnw package ধাপ; dependency download cached থাকে"
      - "শুধু dependency download"
      - "কোনোটিই নয় - পুরোনো image পুরোটাই পুনরায় ব্যবহার হয়"
    explanation: instruction ও তার ইনপুট ফাইল অপরিবর্তিত থাকলে layer পুনরায় ব্যবহার হয়। pom.xml বদলায়নি, তাই dependency layer cached; src বদলেছে, তাই ওই COPY ও তার পরের সব ধাপ আবার build হয়।
exercise:
  prompt: >
    container কনফিগার করা হয় environment variable দিয়ে, প্রায়ই একটি .env ফাইল থেকে। .env-এর লাইনগুলো parse করুন: ফাঁকা
    লাইন ও # দিয়ে শুরু হওয়া comment বাদ দিন, শুধু প্রথম '='-এ ভাগ করুন, ডিফল্ট প্রয়োগ করুন (DB_HOST=localhost,
    DB_PORT=5432, DB_NAME=library) এবং পাওয়া Spring সেটিংগুলো প্রিন্ট করুন। password নিজে কখনো প্রিন্ট করবেন না -
    শুধু তার দৈর্ঘ্য। Starter কোড ফাঁকা লাইনে crash করে এবং ডিফল্টগুলো অগ্রাহ্য করে।
  hint: "env শুরু করুন ডিফল্টগুলো দিয়ে (new HashMap<>(Map.of(...))), line.isBlank() || line.startsWith(\"#\") হলে লাইনটি বাদ দিন, এবং line.split(\"=\", 2) ব্যবহার করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

"আমার মেশিনে তো চলে" সফটওয়্যার জগতের সবচেয়ে পুরোনো অজুহাত। Library API-র লাগে নির্দিষ্ট একটি Java ভার্সন, একটি
PostgreSQL ডেটাবেস, কিছু environment variable ও একটি port। **container image** অ্যাপ্লিকেশনকে তার runtime সহ একটি মাত্র
artifact-এ প্যাকেজ করে, যা আপনার ল্যাপটপে, CI-তে ও production server-এ একইভাবে চলে। Docker এখন backend developer-এর
প্রাথমিক সরঞ্জাম: চাকরির বিজ্ঞাপনে এটি চাওয়া হয়, আর portfolio যাঁরা দেখেন তাঁদের কাছে `docker compose up` দিয়ে একটি সচল
API পাওয়ার চেয়ে ভালো কিছু নেই।

## সহজ ব্যাখ্যা

* **image** হলো শুধু পড়ার উপযোগী একটি template: operating system-এর ভিত্তি, একটি Java runtime, আপনার JAR এবং চালু করার
  একটি command। এটি **Dockerfile** নামের একটি রেসিপি থেকে build করা হয়।
* **container** হলো image-এর একটি চলমান instance, অন্য process থেকে আলাদা, যার নিজস্ব filesystem ও network আছে।
* image তৈরি হয় **layer** দিয়ে। Dockerfile-এর প্রতিটি instruction একটি করে layer যোগ করে; অপরিবর্তিত layer cached থাকে,
  তাই কোড বদলানোর পর আবার build করলে শুধু শেষের ধাপগুলোই নতুন করে হয়।
* **Docker Compose** একসাথে থাকা কয়েকটি container - API ও PostgreSQL - একটি `compose.yaml`-এ বর্ণনা করে এবং এক command-এ
  চালু করে।

কনফিগারেশন container-এ ঢোকে **environment variable** দিয়ে, যা Spring Boot property-তে মেলায়
(`SPRING_DATASOURCE_URL` -> `spring.datasource.url`) - ঠিক যেমন configuration লেসনে শিখেছেন।

## বাস্তব জীবনের উপমা

Shipping container বিশ্ববাণিজ্য বদলে দিয়েছে, কারণ প্রতিটি container-এর আকৃতি একই: চট্টগ্রামের ক্রেন আর রটারডামের ক্রেন
ভেতরে কাপড় আছে না চাল, তা না জেনেই এটি সামলাতে পারে। Docker image সফটওয়্যারের জন্য সেই একই ধারণা। আপনার অ্যাপ যে Spring
Boot 3.5 সহ Java 21, তা server-এর জানার দরকার নেই - তার শুধু "একটি container" চালাতে পারলেই হয়। Dockerfile হলো packing
list; Compose হলো cargo plan, যা বলে কোন container-গুলো একসাথে যাবে এবং কীভাবে যুক্ত হবে।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

প্রজেক্টের root-এ `Dockerfile`:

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

`.dockerignore` build context ছোট রাখে এবং গোপন তথ্য image-এর বাইরে রাখে:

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

## ধাপে ধাপে বিশ্লেষণ

1. **build stage** পুরো JDK ব্যবহার করে। `src`-এর আগে `pom.xml` কপি করার মানে হলো ধীর dependency download cached থাকে এবং
   কেবল dependency বদলালে আবার চলে।
2. `./mvnw package -DskipTests` executable JAR বানায়। টেস্ট চলে image build হওয়ার আগে CI-তে, ভেতরে নয়।
3. **runtime stage** শুরু হয় অনেক ছোট JRE image থেকে এবং শুধু `app.jar` কপি করে। Maven, JDK ও source code কখনো
   production-এ পৌঁছায় না।
4. `useradd --system app` এবং `USER app` JVM-কে root ক্ষমতা ছাড়া চালায়।
5. `-XX:MaxRAMPercentage=75` JVM-কে container-এর memory limit দেখে heap-এর আকার ঠিক করতে দেয় (আধুনিক JVM container
   সম্পর্কে সচেতন), আর metaspace, thread ও buffer-এর জন্য জায়গা রেখে দেয়।
6. Compose-এ `api` থেকে `db`-তে পৌঁছানো যায় `db` hostname দিয়ে। `service_healthy` সহ `depends_on` শুধু "container চালু
   হয়েছে" নয়, `pg_isready` পর্যন্ত অপেক্ষা করে, ফলে চালুর সময় connection error এড়ানো যায়।
7. `${DB_PASSWORD}` পড়া হয় `compose.yaml`-এর পাশের `.env` ফাইল থেকে; ফাইলটি `.dockerignore` ও `.gitignore`-এ তালিকাভুক্ত।
   `pgdata` নামের volume রিস্টার্টের পরেও ডেটা রেখে দেয়।

জেনে রাখার মতো দুটি বিকল্প: `./mvnw spring-boot:build-image` Cloud Native Buildpacks দিয়ে একটি optimised, non-root image
বানায় - কোনো Dockerfile লাগে না। আর local development-এ `spring-boot-docker-compose` dependency (Boot 3.1+) IDE থেকে অ্যাপ
চালালে আপনার `compose.yaml`-এর service-গুলো স্বয়ংক্রিয়ভাবে চালু করে এবং connection-এর তথ্য জুড়ে দেয়।

## আরেকটি উদাহরণ

ধাপে ধাপে বিশ্লেষণে দাবি করা হয়েছে যে `src`-এর আগে `pom.xml` কপি করলে ধীর dependency download cached থাকে। Docker ছাড়াই
এই দাবি যাচাই করা যায়: layer cache-এর নিয়মটি এত ছোট যে সাধারণ জাভায় সিমুলেট করা যায়। প্রতিটি ধাপ লিখে রাখে সে build
context থেকে কী পড়ে, আর একটি বদলে যাওয়া ফাইল ঠিক করে দেয় কোন layer-গুলো পুনরায় ব্যবহার হবে।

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

এখানে নতুন যা আছে:

* cache একটি **শিকল**: একটি layer আবার build করতে হলে তার পরের প্রতিটি layer-ও আবার build হয়, এমনকি যে `RUN` ধাপের নিজের
  লেখা বদলায়নি সেটিও। `cacheBroken` flag-টি ঠিক এটাই।
* ভালো ক্রমে `src` বদলালে আউটপুটে আসে দুটি `CACHED` লাইন, দুটি `REBUILD` লাইন এবং `-> 2 of 4 layers rebuilt` -
  dependency download বাদ পড়ে।
* সরল `COPY . .` থাকলে একই কোড পরিবর্তনে আসে `-> 3 of 3 layers rebuilt`: প্রথম layer-ই `src` পড়ে, তাই প্রতিটি build-এ
  Maven সব dependency আবার ডাউনলোড করে।
* `pom.xml` বদলালে প্রথম ধাপেই cache ভাঙে (`-> 4 of 4 layers rebuilt`)। এটি সঠিক এবং কাম্য: নতুন dependency ডাউনলোড
  করতেই হবে।
* ব্যবহারিক নিয়মটি সরাসরি বেরিয়ে আসে: Dockerfile সাজান উপরে "কদাচিৎ বদলায়" থেকে নিচে "প্রতি commit-এ বদলায়" ক্রমে।

## সাধারণ ভুলগুলো

* **container-এর ভেতরে `localhost`।** এটি container-কেই নির্দেশ করে। Compose service-এর নাম ব্যবহার করুন।
* **JDK দিয়ে build করে সেটিই ship করা।** ভেতরে compiler সহ 600+ MB-এর image। multi-stage build ব্যবহার করুন।
* `ENV DB_PASSWORD=...` বা কপি করা `.env` দিয়ে **image-এ গোপন তথ্য রাখা**। image যার হাতে, সে-ই এগুলো পড়তে পারে।
* **সবখানে `latest` tag।** `postgres:latest` আপনার অজান্তেই বদলে যায়; `postgres:16-alpine`-এর মতো major version pin করুন।
* ডিফল্ট বলে **root হিসেবে চালানো**।
* `docker compose down -v` দিয়ে **ডেটা হারানো**, কারণ এটি named volume মুছে ফেলে।

## নিজে চেষ্টা করুন

সাধারণ জাভায় তিনটি ছোট অনুশীলন - Docker লাগবে না। প্রতিটি Playground-এ লিখুন, রান করুন এবং প্রত্যাশিত ফলাফলের সাথে
মিলিয়ে দেখুন।

1. **যে পরিবর্তন কিছুই ছোঁয় না।** উপরের উদাহরণে `build("good order, README changed:", good, "README.md")` কলটি যোগ
   করুন। *প্রত্যাশিত:* চারটি `CACHED` লাইন এবং `-> 0 of 4 layers rebuilt`।
2. **Property থেকে environment variable।** property নাম `spring.datasource.hikari.maximum-pool-size`-কে সেই environment
   variable-এ রূপ দিন যা Spring Boot এর জন্য পড়ে: প্রতিটি `.`-কে `_` করুন, প্রতিটি `-` সরিয়ে দিন এবং বড় হাতের অক্ষর
   করুন। *প্রত্যাশিত:* `SPRING_DATASOURCE_HIKARI_MAXIMUMPOOLSIZE`।
3. **port mapping পড়ুন।** Compose-এর `ports` এন্ট্রি `"8080:8080"`, `"5433:5432"` ও `"9090"`-এর জন্য `host -> container`
   প্রিন্ট করুন। `:` ছাড়া এন্ট্রি container port-কে host-এর একটি random port-এ প্রকাশ করে, তাই host হিসেবে `random`
   প্রিন্ট করুন। *প্রত্যাশিত:* `8080 -> 8080`, `5433 -> 5432`, `random -> 9090` (প্রতি লাইনে একটি)।

ফলাফল না মিললে রূপান্তরের প্রতিটি ধাপের পর মাঝের মানটি প্রিন্ট করুন - কোনো container কোনো সেটিং অগ্রাহ্য করলেও এই অভ্যাস
কাজে দেয়: `docker compose exec api env` দিয়ে দেখুন সে আসলে কী পেয়েছে।

## ছোট অ্যাসাইনমেন্ট

উপরের Dockerfile ও Compose ফাইল দিয়ে আপনার Library API-কে containerise করুন। `docker images` দিয়ে image-এর আকার মাপুন,
তারপর সাময়িকভাবে runtime base বদলে `eclipse-temurin:21-jdk` করে তুলনা করুন। প্রমাণ করুন যে `docker compose down &&
docker compose up -d`-এর পরেও ডেটা টিকে থাকে, তারপর প্রমাণ করুন যে `down -v`-এর পরে টিকে থাকে **না**। সবশেষে
`./mvnw spring-boot:build-image` চেষ্টা করুন এবং সেই image-এর আকার ও user তুলনা করুন
(`docker run --rm --entrypoint id <image>`)।

## সারসংক্ষেপ

* image অ্যাপকে তার runtime সহ প্যাকেজ করে; container হলো চলমান image; layer-এর কারণে rebuild দ্রুত হয়।
* multi-stage Dockerfile ব্যবহার করুন: JDK দিয়ে build করুন, JRE-তে non-root user হিসেবে চালান।
* Compose API ও PostgreSQL একসাথে চালায়; service-গুলো নাম দিয়ে একে অন্যকে খুঁজে পায়; কনফিগারেশন আসে environment variable
  ও git-ignored একটি `.env` থেকে।
* health check, pin করা ভার্সন ও named volume ব্যবহার করুন; Buildpacks ও `spring-boot-docker-compose` বিবেচনা করুন।
* এরপর: migration, health probe ও CI সহ containerised API deploy করা।
