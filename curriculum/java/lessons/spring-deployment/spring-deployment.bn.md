---
title: "Spring Boot deploy করা: Migration, Probe ও CI"
objectives:
  - Flyway migration ও ddl-auto=validate দিয়ে production schema পরিচালনা করা।
  - health, liveness ও readiness probe এবং graceful shutdown কনফিগার করা।
  - কনফিগারেশন ও গোপন তথ্য artifact-এর বাইরে রাখা (12-factor ধাঁচে)।
  - সহজ একটি GitHub Actions pipeline দিয়ে অ্যাপ্লিকেশন build, test ও publish করা এবং rollback-এর পরিকল্পনা করা।
quiz:
  - question: V2__create_loan.sql migration-টি production-এ আগেই চলে গেছে, আর আপনার একটি নতুন কলাম দরকার। কী করবেন?
    options:
      - "V2 সম্পাদনা করে আবার deploy করবেন"
      - "ALTER TABLE সহ V3__add_loan_renewal_count.sql যোগ করবেন"
      - "ddl-auto=update সেট করবেন"
      - "flyway_schema_history মুছে ফেলবেন"
    explanation: প্রয়োগ হয়ে যাওয়া migration অপরিবর্তনীয় ইতিহাস; পরিবর্তন যায় নতুন, উচ্চতর একটি ভার্সনে।
  - question: liveness আর readiness probe-এর পার্থক্য কী?
    options:
      - "কোনো পার্থক্য নেই"
      - "Liveness জিজ্ঞেস করে 'process-টি সুস্থ, নাকি রিস্টার্ট করা দরকার?'; readiness জিজ্ঞেস করে 'এই মুহূর্তে কি এতে traffic পাঠানো যায়?'"
      - "Liveness ডেটাবেস যাচাই করে, readiness যাচাই করে ডিস্ক"
      - "Readiness শুধু Docker Compose-এর জন্য"
    explanation: চালু হতে থাকা বা বন্ধ হতে থাকা অ্যাপ জীবিত, কিন্তু প্রস্তুত নয়। প্রস্তুত নয় বলে রিস্টার্ট করলে অবস্থা আরও খারাপ হতো।
  - question: server.shutdown=graceful কী করে?
    options:
      - "SIGTERM অগ্রাহ্য করে"
      - "বন্ধ হওয়ার সময় নতুন রিকোয়েস্ট নেওয়া থামায় এবং চলমান রিকোয়েস্টগুলোকে একটি timeout-এর ভেতরে শেষ হতে দেয়"
      - "অ্যাপ স্বয়ংক্রিয়ভাবে রিস্টার্ট করে"
      - "অস্থায়ী ফাইল মুছে দেয়"
    explanation: spring.lifecycle.timeout-per-shutdown-phase-এর সাথে মিলে deploy-এর সময় রিকোয়েস্ট হারানো বন্ধ হয়।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: সাধারণ string sorting অক্ষর ধরে ধরে তুলনা করে, তাই V10 আসে V2-এর আগে - এজন্যই Flyway ভার্সনকে সংখ্যা হিসেবে parse করে।
  - question: "এই সাধারণ জাভা কোডটি কী প্রিন্ট করে?"
    explanation: >
      DB_URL সেট করা আছে, তাই ডিফল্ট ব্যবহার হয় না; PORT সেট করা নেই, তাই ডিফল্ট 8080 খাটে। একই artifact প্রতিটি
      environment-এ ভিন্ন আচরণ করে শুধু তার কনফিগারেশনের কারণে।
  - question: আপনাকে author-এর name কলামের নাম বদলে full_name করতে হবে, আর rollback করার সুযোগও রাখতে চান। নিরাপদ পরিকল্পনা কোনটি?
    options:
      - "একই release-এ কলামের নাম বদলে নতুন কোড deploy করা"
      - "full_name যোগ করে ডেটা কপি করা, এমন কোড deploy করা যা দুটিতেই লেখে ও full_name পড়ে, এবং পরের কোনো release-এ name বাদ দেওয়া"
      - "V1 সম্পাদনা করা, যেন কলামটির নাম শুরু থেকেই full_name ছিল"
      - "ddl-auto=update সেট করে Hibernate-কে নাম বদলাতে দেওয়া"
    explanation: >
      এটি expand and contract প্যাটার্ন। প্রতিটি ধাপে অ্যাপ্লিকেশনের আগের ভার্সন তার দরকারি কলামগুলো পায়, তাই পুরোনো
      image আবার deploy করা সম্ভব থাকে।
exercise:
  prompt: >
    Flyway migration-গুলোকে বর্ণানুক্রমে নয়, ভার্সন নম্বর অনুযায়ী সাজায়। সেই সাজানোটি লিখুন: শুধু
    V<version>__<description>.sql নামের ফাইল গ্রহণ করুন, যেখানে version হলো '_' বা '.' দিয়ে আলাদা করা সংখ্যা, ভার্সনগুলো
    অংশ ধরে ধরে সংখ্যা হিসেবে তুলনা করুন (1 < 1.1 < 2 < 10), migration-গুলো ক্রমে প্রিন্ট করুন, তারপর যেসব ফাইল মেলে না
    তাদের প্রতিটির জন্য একটি "ignored:" লাইন প্রিন্ট করুন। Starter কোড নামগুলো সাধারণ স্ট্রিং হিসেবে সাজায়।
  hint: "migration চিনতে regex V(\\d+(?:[._]\\d+)*)__.+\\.sql ব্যবহার করুন। [._] ধরে ভাগ করে ভার্সনকে int[] বানান এবং অ্যারেগুলো উপাদান ধরে ধরে তুলনা করুন; অনুপস্থিত অংশ 0 ধরা হবে।"
---

## কেন এটা গুরুত্বপূর্ণ

Library API নিজের ল্যাপটপে চালানো আর আসল ব্যবহারকারীর জন্য চালানো দুটি আলাদা কাজ। production-এ Hibernate-কে ইচ্ছেমতো
schema বানাতে দিতে পারেন না, config ফাইলে গোপন তথ্য টাইপ করে রাখতে পারেন না, deploy-এর সময় চলমান রিকোয়েস্ট ফেলে দেওয়া
চলে না, আর কোনো release বিগড়ে গেলে কয়েক মিনিটের মধ্যে ফেরার পথ থাকতে হবে। ইন্টারভিউয়ার "এটি কীভাবে deploy করবেন?"
জিজ্ঞেস করলে এই বিষয়গুলোই বোঝান, আর এগুলোই একটি portfolio প্রজেক্টকে production-ready চেহারা দেয়।

## সহজ ব্যাখ্যা

চারটি ধারণা একটি মজবুত প্রথম deployment-এর বেশিরভাগটা কভার করে:

1. **Schema migration।** ডেটাবেসের কাঠামো বদলায় শুধু ভার্সন করা SQL script দিয়ে - `V1__...sql`, `V2__...sql` - যা চালুর
   সময় **Flyway** ক্রমানুসারে প্রয়োগ করে এবং `flyway_schema_history` টেবিলে লিখে রাখে। Hibernate-কে রাখা হয়
   `ddl-auto: validate`-এ: সে যাচাই করে entity ও টেবিল মেলে কি না, কিন্তু কিছুই বদলায় না।
2. **artifact-এর বাইরে কনফিগারেশন।** একই JAR বা image সবখানে চলে; ডেটাবেস URL, credential ও JWT secret আসে environment
   variable থেকে ("12-factor app" নীতি)।
3. **Health ও lifecycle।** Spring Boot Actuator দেয় `/actuator/health`, সাথে liveness ও readiness group, যাতে platform
   জানে কখন traffic পাঠাবে আর কখন রিস্টার্ট করবে। `server.shutdown: graceful` নতুন ভার্সন পুরোনোটিকে সরানোর সময় চলমান
   রিকোয়েস্টগুলোকে শেষ হতে দেয়।
4. **স্বয়ংক্রিয় pipeline।** প্রতিটি push-এ কোড build ও test হয়; main branch থেকে ভার্সনযুক্ত একটি image তৈরি হয় যা
   deploy করা হয়। Rollback মানে আগের image tag-টি deploy করা।

## বাস্তব জীবনের উপমা

Database migration হলো **ভূমি অফিসের পরিবর্তন খাতার** মতো। পুরোনো কোনো এন্ট্রি কখনো ঘষে মোছেন না; কী বদলাল তা লিখে নতুন,
ক্রমিক নম্বরওয়ালা একটি এন্ট্রি যোগ করেন। এন্ট্রিগুলো ক্রমানুসারে আবার প্রয়োগ করে যে কেউ বর্তমান অবস্থা গড়ে তুলতে
পারে, আর যে দুটি অফিস একই এন্ট্রি প্রয়োগ করেছে তাদের রেকর্ডও একই। পুরোনো এন্ট্রি সম্পাদনা করলে - এই module-এর
চ্যালেঞ্জের সেই ভুল - অফিস দুটির মধ্যে অমিল হয়, আর রেজিস্ট্রি (Flyway) ঠিক না করা পর্যন্ত এগোতে অস্বীকার করে।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

Flyway যোগ করুন (ভার্সন Boot-ই পরিচালনা করে; PostgreSQL-এর জন্য বাড়তি database module লাগে):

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

## ধাপে ধাপে বিশ্লেষণ

1. Flyway চলে JPA চালু হওয়ার আগে। প্রথমবার চালুতে `flyway_schema_history` তৈরি করে, বাকি থাকা প্রতিটি script ভার্সনের
   ক্রমে প্রয়োগ করে এবং প্রতিটি script-এর checksum রেখে দেয়।
2. SQL আপনিই লেখেন, PostgreSQL-এর জন্য - identity কলাম, আসল unique constraint, এমনকি একটি **partial unique index**, যা
   ডেটাবেস স্তরেই নিশ্চিত করে "একটি বইয়ের একটিই সক্রিয় loan থাকতে পারে" - annotation দিয়ে যা প্রকাশ করা যায় না।
3. entity আর টেবিলে অমিল থাকলে `ddl-auto: validate` চালু হওয়াই ব্যর্থ করে - ভুলে যাওয়া migration-এর কথা আপনি জানেন
   deploy-এর সময়, গ্রাহকের কাছ থেকে নয়।
4. Probe: `/actuator/health/liveness` বলে অ্যাপ ভেঙে গেছে কি না; `/actuator/health/readiness` বলে সে traffic নিতে পারবে
   কি না (যেমন চালু বা বন্ধ হওয়ার সময় পারবে না)। container platform ও Kubernetes এগুলো কল করে।
5. deploy-এর সময় platform `SIGTERM` পাঠালে graceful shutdown সক্রিয় রিকোয়েস্টের জন্য সর্বোচ্চ 20 সেকেন্ড অপেক্ষা করে।
6. CI pipeline পুরো test suite চালায় - Testcontainers সহ, কারণ GitHub-এর Ubuntu runner-এ Docker থাকে - এবং commit SHA
   দিয়ে tag করা একটি image বানায়, যাতে প্রতিটি deploy করা ভার্সন খুঁজে বের করা ও আবার deploy করা যায়।
7. Rollback = আগের tag deploy করা। এটি কাজ করে শুধু তখনই, যখন migration আগের ভার্সনের সাথে **backward compatible**:
   আগে কলাম যোগ করুন, সেগুলো ব্যবহার করা কোড deploy করুন, আর পুরোনো কলাম সরান পরের কোনো release-এ।

## আরেকটি উদাহরণ

প্রথম উদাহরণে pipeline সাজানো হয়েছে। এবার দেখুন deploy-এর পরে যে সিদ্ধান্তটি নিতে হয়: একটি **deployment gate**, যা নতুন
ভার্সনের readiness probe-কে কয়েকবার জিজ্ঞেস করে এবং হয় সেটি রেখে দেয়, নয়তো rollback করে। আসল HTTP কলের জায়গায় এখানে
probe-এর ফলাফলের একটি লিস্ট।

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

এখানে নতুন যা আছে:

* চালু হতে থাকা অ্যাপ্লিকেশন শুরুতে `DOWN` থাকে, তাই একবার ব্যর্থতায় rollback করা চলবে না। gate অপেক্ষা করে।
* **পরপর** তিনটি `UP` চাওয়ায় "flapping" ভার্সন, যা মাঝে মাঝে সাড়া দেয়, বাতিল হয়।
* প্রথম রান probe 1 থেকে 4 প্রিন্ট করে streak `0 1 2 3` সহ এবং শেষ হয় `keep 1.4.0` দিয়ে। দ্বিতীয়টি পাঁচটি probe প্রিন্ট
  করে streak `0 1 0 1 0` সহ এবং শেষ হয় `rollback to 1.4.0` দিয়ে।
* Rollback করা মানে শুধু আগের tag-টি deploy করা, আর এজন্যই প্রতিটি build-এর নিজস্ব tag লাগে এবং migration-কে backward
  compatible থাকতে হয়।

## সাধারণ ভুলগুলো

* **production-এ `ddl-auto: update`** - ইতিহাস নেই, review নেই, rollback নেই, আর কিছু পরিবর্তন কখনোই প্রয়োগ হয় না।
* **প্রয়োগ হওয়া migration সম্পাদনা করা।** Flyway-এর checksum যাচাই পরের বার চালু হওয়া আটকে দেয়। সবসময় নতুন ভার্সন যোগ
  করুন।
* **কোড পরিবর্তনের একই release-এ ধ্বংসাত্মক migration** (পুরোনো ভার্সন এখনো যে কলাম পড়ে তার নাম বদলানো), যা rollback
  অসম্ভব করে দেয়।
* `application-prod.yml` বা CI ফাইলে **গোপন তথ্য** রাখা। platform-এর secret store ও environment variable ব্যবহার করুন।
* প্রতিটি probe-এ ধীর external service ডাকে এমন **health check**, ফলে কোনো dependency শুধু ধীর হলেই রিস্টার্ট হতে থাকে।
  liveness সস্তা রাখুন।
* "শুধু এই একবার" বলে **টেস্ট ছাড়া deploy** করা।

## নিজে চেষ্টা করুন

তিনটি অনুশীলন।

1. **আরও কড়া gate।** প্রথম probe লিস্টটি `neededInARow` `5` দিয়ে চালান। *প্রত্যাশিত:* ফলাফল `rollback to 1.3.2`, কারণ
   `UP` আছে মাত্র চারটি।
2. **probe কল করুন।** আপনার `SecurityConfig`-এ `/actuator/health/**` অনুমতি দিন, `prod` profile-এ অ্যাপ চালু করুন এবং port
   8080-এ `/actuator/health/liveness` ও `/actuator/health/readiness`-এ `curl` করুন। *প্রত্যাশিত:* দুটিই
   `{"status":"UP"}` উত্তর দেয়।
3. **graceful stop দেখুন।** 5 সেকেন্ড ঘুমায় এমন একটি অস্থায়ী endpoint যোগ করে সেটি কল করুন, আর রিকোয়েস্ট চলা অবস্থায়
   `Ctrl+C` দিয়ে অ্যাপ থামান। *প্রত্যাশিত:* রিকোয়েস্টটি তবুও তার response পায়, তারপর অ্যাপ বন্ধ হয়।

দরকার পড়ার আগেই rollback অনুশীলন করুন: যে পরিকল্পনা কখনো পরখ করা হয়নি তা শুধুই একটি আশা।

## ছোট অ্যাসাইনমেন্ট

আপনার Library API-কে Flyway-তে নিয়ে যান: entity দেখে `V1` ও `V2` লিখুন, `ddl-auto: validate`-এ বদলান এবং Compose-এর একটি
নতুন PostgreSQL-এর বিপরীতে চালু করুন। তারপর `V3__add_loan_renewal_count.sql` যোগ করুন, entity হালনাগাদ করুন এবং নিশ্চিত
হোন যে history টেবিলে তিনটি সারি আছে। ইচ্ছে করে `V2` সম্পাদনা করে চালুর error পড়ুন; তারপর আগের অবস্থায় ফেরান। সবশেষে
আপনার repository-তে GitHub Actions workflow তৈরি করে একটি সবুজ build পান।

## সারসংক্ষেপ

* production schema বদলায় শুধু ভার্সন করা Flyway migration দিয়ে; Hibernate কেবল validate করে।
* প্রয়োগ হওয়া migration কখনো সম্পাদনা করবেন না - নতুন ভার্সন যোগ করুন; rollback সম্ভব রাখতে migration backward
  compatible রাখুন।
* environment variable দিয়ে কনফিগার করুন, liveness/readiness probe উন্মুক্ত করুন এবং graceful shutdown চালু করুন।
* CI-তে build, test ও image তৈরি স্বয়ংক্রিয় করুন; rollback করতে পারার জন্য image-কে ভার্সন বা commit দিয়ে tag করুন।
* এরপর: performance মাপা ও উন্নত করা।
