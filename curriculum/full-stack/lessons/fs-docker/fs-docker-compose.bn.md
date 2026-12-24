---
title: "Full stack অ্যাপের জন্য multi-stage build ও Docker Compose"
objectives:
  - Spring Boot jar ও Vite React অ্যাপকে ছোট runtime image এ build করার multi-stage Dockerfile লেখা।
  - একটি compose.yaml ফাইলে frontend, backend ও ডেটাবেসের stack বর্ণনা করা।
  - Compose নেটওয়ার্কে service গুলোকে নাম দিয়ে যুক্ত করা এবং ডেটাবেসের ডেটা named volume এ রাখা।
  - health check ও depends_on condition দিয়ে service গুলো নিরাপদ ক্রমে চালু করা।
quiz:
  - question: multi-stage build এর প্রধান সুবিধা কী?
    options:
      - "build একাধিক মেশিনে চলে"
      - "build টুল (JDK, Maven, node_modules) build stage এই থেকে যায়; চূড়ান্ত image এ থাকে শুধু চালাতে যা লাগে, তাই সেটি ছোট এবং আক্রমণের জায়গাও কম"
      - "এতে একটি image এ দুটি অ্যাপ্লিকেশন রাখা যায়"
      - "এটি layer cache বন্ধ করে"
    explanation: build stage থেকে আপনি যেগুলো COPY --from করেন শুধু সেই ফাইলগুলোই চূড়ান্ত image এ যায়। পুরো JDK ও Maven সহ প্রায় 800 MB থেকে Spring Boot image নেমে আসে JRE আর একটি jar এ।
  - question: "Compose নেটওয়ার্কের ভেতরে backend container কীভাবে db নামের PostgreSQL service এ পৌঁছাবে?"
    options:
      - "jdbc:postgresql://localhost:5432/shop"
      - "jdbc:postgresql://db:5432/shop"
      - "jdbc:postgresql://127.0.0.1:5433/shop"
      - "পারবে না - container গুলো পরস্পরের সাথে কথা বলতে পারে না"
    explanation: Compose সব service কে একটি নেটওয়ার্কে রাখে যেখানে প্রতিটি service এর নাম একটি DNS নাম। localhost মানে হতো backend container নিজেই।
  - question: "backend এ depends_on: [db] (ছোট আকার) আছে এবং চালু হতেই 'Connection refused' দিয়ে ক্র্যাশ করে। কেন?"
    options:
      - "Compose depends_on উপেক্ষা করে"
      - "ছোট আকারটি শুধু db container চালু হওয়া পর্যন্ত অপেক্ষা করে, PostgreSQL সংযোগ নিতে প্রস্তুত হওয়া পর্যন্ত নয়"
      - "ডেটাবেস image টি ভাঙা"
      - "port mapping ভুল"
    explanation: db তে একটি healthcheck যোগ করুন এবং condition service_healthy সহ depends_on ব্যবহার করুন, আর তবুও অ্যাপে সংযোগ পুনরায় চেষ্টা রাখুন - production এ কেউ আপনার হয়ে চালুর ক্রম সাজিয়ে দেবে না।
  - question: "VAR unset অথবা খালি হলে Compose ${VAR:-default} এর জায়গায় default বসায়। এই মডেলটিও তাই করে - এটি কী প্রিন্ট করে?"
    explanation: খালি স্ট্রিং falsy, তাই || default টি বেছে নেয় - :- নিয়মের সাথে মেলে। (colon ছাড়া ${VAR-default} শুধু VAR unset থাকলে default বসায়।)
  - question: কোন কমান্ডটি stack বন্ধ করে **এবং** ডেটাবেসের volume ও মুছে ফেলে?
    options: ["docker compose stop", "docker compose down", "docker compose down -v", "docker compose restart"]
    explanation: down container ও নেটওয়ার্ক সরায়; -v named volume ও সরায়। ভেবেচিন্তে ব্যবহার করুন - এটি আপনার local ডেটা মুছে ফেলে।
  - question: Compose এ একটি service "HOST:CONTAINER" আকারে port publish করে। এটি কী প্রিন্ট করে?
    explanation: আপনার কম্পিউটারের প্রোগ্রাম publish করা host port 5433 ব্যবহার করে। Compose নেটওয়ার্কের container গুলো সরাসরি container port 5432 এ কথা বলে।
  - question: আপনি জাভা কোড বদলে `docker compose up -d` চালালেন, কিন্তু API আগের মতোই আচরণ করছে। সবচেয়ে সম্ভাব্য কারণ কী?
    options:
      - "Compose আগের image ই ব্যবহার করেছে; docker compose up -d --build দিয়ে আবার build করুন"
      - "ডেটাবেস পুরোনো কোড cache করে রেখেছে"
      - "container এ জাভা কোড চলে না"
      - "named volume ডিজাইন অনুযায়ী পুরোনো jar ধরে রাখে"
    explanation: image আগে থেকে থাকলে up সেটি আবার build করে না। --build নতুন source কে নতুন image এ compile করে এবং container টি নতুন করে তৈরি করে।
exercise:
  prompt: >
    `interpolate` সম্পূর্ণ করুন যাতে এটি Compose এর `${NAME:-default}` আকারটিও সমর্থন করে - ভেরিয়েবলটি অনুপস্থিত বা খালি হলে
    default ব্যবহার হবে। default ছাড়া `${NAME}` অনুপস্থিত হলে খালি স্ট্রিং হবে।
  hint: "regular expression টিতে একটি ঐচ্ছিক group যোগ করুন: /\\$\\{(\\w+)(?::-([^}]*))?\\}/g। callback এ default থাকলে এবং মান undefined বা \"\" হলে default ফেরত দিন।"
---

## কেন এটা গুরুত্বপূর্ণ

একটি বাস্তব full stack প্রজেক্টে অন্তত তিনটি process থাকে: একটি frontend, একটি backend ও একটি ডেটাবেস। প্রতিটি নতুন সহকর্মীকে সঠিক
ভার্সনের JDK, Node ও PostgreSQL ইনস্টল করে সঠিক ক্রমে চালু করতে বললে একটি দিন নষ্ট হয় এবং তবুও "আমার মেশিনে তো চলে" ধরনের বাগ
তৈরি হয়। ভালো image ও একটি `compose.yaml` থাকলে পুরো stack একটি মাত্র কমান্ডে চালু হয় - `docker compose up` - প্রতিটি ল্যাপটপে ও CI
তে হুবহু একইভাবে। এরপর ছোট, production-এর উপযোগী image ই আপনি সার্ভারে পাঠান।

## সহজ ব্যাখ্যা

**Multi-stage build।** অ্যাপ build করতে ভারী টুল লাগে (JDK ও Maven, অথবা Node ও `node_modules`); চালাতে লাগে অনেক কম (একটি JRE ও
একটি jar, অথবা শুধু static ফাইল)। multi-stage Dockerfile এ কয়েকটি `FROM` লাইন থাকে। প্রথম দিকের stage গুলো build করে; শেষ stage একটি
ছোট base image থেকে শুরু করে এবং `COPY --from=<stage>` দিয়ে **শুধু build এর আউটপুট** কপি করে। বাকি সব ফেলে দেওয়া হয়।

```text
 stage "build"  (maven + JDK, ~800 MB)          চূড়ান্ত image (শুধু JRE, অনেক ছোট)
 +-----------------------------------+          +---------------------------+
 | pom.xml, src/, ~/.m2 dependencies | -- jar ->| eclipse-temurin:21-jre    |
 | target/shop-1.0.0.jar             |          | /app/app.jar              |
 +-----------------------------------+          +---------------------------+
          ফেলে দেওয়া হয়                                  push ও deploy হয়
```

**Docker Compose** একটি YAML ফাইলে কয়েকটি container বর্ণনা করে। প্রতিটি **service** এর জন্য আপনি বলেন কোন image ব্যবহার হবে (বা কী
`build` হবে), তার environment variable, publish করা port, volume ও dependency। Compose একটি private **নেটওয়ার্ক** তৈরি করে যেখানে
প্রতিটি service এর নাম একটি hostname ও বটে - backend PostgreSQL এ পৌঁছায় `db:5432` এ। এটি named **volume** ও তৈরি করে, তাই
`docker compose down` ও `up` এর পরেও আপনার ডেটা থাকে।

## বাস্তব জীবনের উপমা

multi-stage build হলো রান্নাঘর ও শো-কেস সহ একটি bakery। রান্নাঘর mixer, ময়দার বস্তা ও oven এ ভরা (build টুল); শো-কেসে যায় শুধু তৈরি
কেক (runtime image)। গ্রাহক mixer কখনো দেখেন না, আর শো-কেস ছোট ও পরিচ্ছন্ন থাকে। Docker Compose হলো একটি shopping mall এর floor plan:
প্রতিটি দোকান, ভেতরের করিডোরে তার ঠিকানা (service এর নাম), কোন দোকানগুলো একটি গুদাম ভাগ করে (volume), আর পানির সরবরাহ চালু আছে
নিশ্চিত হওয়ার পরেই cafe খোলে (health check সহ `depends_on`) - সবই তাতে লেখা।

## কোড উদাহরণ

Spring Boot backend এর একটি multi-stage Dockerfile (`backend/Dockerfile`):

```dockerfile norun
# ---- build stage: full JDK and Maven ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B package -DskipTests

# ---- runtime stage: JRE plus the jar, nothing else ----
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /src/target/*.jar app.jar
EXPOSE 8080
USER 1000
ENTRYPOINT ["java", "-jar", "app.jar"]
```

আর Nginx দিয়ে পরিবেশিত Vite React frontend এর জন্য (`frontend/Dockerfile`):

```dockerfile norun
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vite bakes VITE_* variables into the bundle at BUILD time - never put secrets here
ARG VITE_API_URL=/api
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
```

repository র root এ `compose.yaml` এ পুরো stack:

```yaml norun
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: shop
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: ${DB_PASSWORD:-devpass}
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5433:5432"            # optional: lets you connect from a desktop SQL client
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U shop -d shop"]
      interval: 5s
      timeout: 3s
      retries: 10

  backend:
    build: ./backend
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/shop
      SPRING_DATASOURCE_USERNAME: shop
      SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD:-devpass}
    depends_on:
      db:
        condition: service_healthy
    ports:
      - "8080:8080"

  frontend:
    build: ./frontend
    depends_on:
      - backend
    ports:
      - "5173:80"              # nginx.conf proxies /api/ to http://backend:8080

volumes:
  pgdata:
```

```bash norun
docker compose up -d --build     # build images and start everything in the background
docker compose ps                # status and health of each service
docker compose logs -f backend   # follow one service's logs
docker compose exec db psql -U shop shop
docker compose down              # stop and remove containers (the pgdata volume stays)
```

`condition: service_healthy` কী করে তা চালানোর যোগ্য একটি মডেলে দেখুন - প্রতিটি service তখনই চালু হয় যখন তার dependency গুলো শর্ত পূরণ
করে:

```javascript
const services = {
  db:       { dependsOn: {}, checksToHealthy: 3 },
  backend:  { dependsOn: { db: "service_healthy" }, checksToHealthy: 2 },
  frontend: { dependsOn: { backend: "service_started" }, checksToHealthy: 1 },
};
const state = {};
const total = Object.keys(services).length;

for (let t = 1; t <= 10 && Object.values(state).filter(s => s.healthy).length < total; t++) {
  const events = [];
  for (const [name, s] of Object.entries(state)) {
    if (!s.healthy && ++s.checks >= services[name].checksToHealthy) {
      s.healthy = true;
      events.push(`${name} healthy`);
    }
  }
  for (const [name, svc] of Object.entries(services)) {
    if (state[name]) continue;
    const ready = Object.entries(svc.dependsOn).every(([dep, condition]) =>
      state[dep] && (condition === "service_started" || state[dep].healthy));
    if (ready) {
      state[name] = { checks: 0, healthy: false };
      events.push(`start ${name}`);
    }
  }
  console.log(`t=${t}: ${events.join(", ") || "waiting"}`);
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `AS build` প্রথম stage এর নাম দেয়। `dependency:go-offline` Maven dependency গুলো আলাদা layer এ ডাউনলোড করে, তাই `pom.xml` না বদলানো
   পর্যন্ত cache এ থাকে - আগে `package.json` কপি করার সেই একই কৌশল।
2. দ্বিতীয় `FROM` একটি নতুন, ছোট image দিয়ে শুরু করে। `COPY --from=build` শুধু jar টি নেয়; Maven, JDK, source code ও local repository
   কখনোই চূড়ান্ত image এ পৌঁছায় না।
3. frontend এর build stage `npm run build` চালায়; runtime stage হলো `dist/` পরিবেশন করা সাধারণ Nginx। চূড়ান্ত image এ Node.js একেবারেই
   নেই। এর `nginx.conf` client-side route এর জন্য `try_files $uri /index.html` ব্যবহার করে এবং `/api/` কে `http://backend:8080` এ proxy
   করে, তাই ব্রাউজার একটি মাত্র origin এর সাথে কথা বলে এবং CORS লাগে না।
4. `compose.yaml` এ `db` ব্যবহার করে official image, data directory র জন্য একটি named volume এবং একটি `healthcheck` যা PostgreSQL কেই
   জিজ্ঞেস করে সে সংযোগ নিচ্ছে কি না।
5. `backend` তার JDBC URL এ hostname হিসেবে `db` ব্যবহার করে। Spring Boot `SPRING_DATASOURCE_URL` কে `spring.datasource.url` এ মেলায়,
   তাই একই jar আলাদা setting দিয়ে local এ ও Compose এ চলে।
6. `condition: service_healthy` সহ `depends_on` health check পাস না করা পর্যন্ত backend কে আটকে রাখে। মডেলে `db` এর তিনটি check লাগে, তাই
   backend ও frontend চালু হয় `t=4` এ।
7. `${DB_PASSWORD:-devpass}` পড়া হয় আপনার shell বা `compose.yaml` এর পাশে থাকা `.env` ফাইল থেকে, development এর একটি default সহ।
   উপরের স্তরের `volumes:` `pgdata` ঘোষণা করে, যা `down` এ টিকে থাকে (`down -v` তে নয়)।
8. পুরোনো `version: "3.8"` লাইনটি বর্তমান Compose specification এ অপ্রচলিত - আধুনিক `docker compose` এটি উপেক্ষা করে, তাই বাদ দিন।

## আরেকটি উদাহরণ

প্রথম মডেলটি *অপেক্ষা* দেখিয়েছে। এটি আরেকটি প্রশ্নের উত্তর দেয়: Compose service গুলো **কোন ক্রমে** চালু করে, আর দুটি service পরস্পরের
উপর নির্ভর করলে কী হয়?

```javascript
function startOrder(services) {
  const order = [];
  const done = new Set();
  const visiting = new Set();

  function visit(name, path) {
    if (done.has(name)) return;
    if (!(name in services)) throw new Error(`undefined service: ${name}`);
    if (visiting.has(name)) throw new Error(`dependency cycle: ${[...path, name].join(" -> ")}`);
    visiting.add(name);
    for (const dependency of services[name]) visit(dependency, [...path, name]);
    visiting.delete(name);
    done.add(name);
    order.push(name);
  }

  for (const name of Object.keys(services)) visit(name, []);
  return order;
}

function report(services) {
  try {
    console.log(startOrder(services).join(", "));
  } catch (error) {
    console.log(error.message);
  }
}

report({ frontend: ["backend"], backend: ["db", "cache"], db: [], cache: [] });
report({ backend: ["worker"], worker: ["backend"] });
report({ backend: ["mail"] });
```

এখানে নতুন যা আছে:

* ফাইলে service গুলো যে ক্রমেই লেখা থাকুক, একটি service যোগ হয় কেবল সে যার উপর নির্ভর করে তার সব যোগ হওয়ার পর। এই পদ্ধতিকে বলে
  **topological sort**।
* **cycle** থাকলে চালুর কোনো বৈধ ক্রম নেই, তাই তা জানাতে হয়। circular `depends_on` থাকা ফাইল Compose ও প্রত্যাখ্যান করে।
* অস্তিত্বহীন service এর উপর নির্ভরতা আগেই ধরা পড়ে, যা সাধারণত নামের টাইপিং ভুল।
* আউটপুট হলো `db, cache, backend, frontend`, তারপর `dependency cycle: backend -> worker -> backend`, তারপর `undefined service: mail`।

## সাধারণ ভুলগুলো

* container এর ভেতরের **connection string এ `localhost`**। service এর নাম (`db`, `backend`) ব্যবহার করুন।
* **ছোট আকারের `depends_on`** লিখে ডেটাবেস প্রস্তুত আশা করা। health check ও `service_healthy` ব্যবহার করুন, আর তবুও অ্যাপে connection retry
  রাখুন।
* **পুরো JDK, Maven বা `node_modules` সহ single-stage image** - বিশাল image, ধীর deploy, বেশি vulnerability।
* **অভ্যাসবশত `docker compose down -v`** - এটি ডেটাবেসের volume মুছে ফেলে।
* **`compose.yaml` এ secret commit করা।** git-ignore করা `.env` সহ `${VAR}`, অথবা Compose secrets ব্যবহার করুন।
* **production এ ডেটাবেসের port publish করা।** `5433:5432` development এর সুবিধা; production এ শুধু reverse proxy তে পৌঁছানো উচিত।
* কোড বদলানোর পর **`--build` ভুলে যাওয়া**, তারপর ভাবা পুরোনো ভার্সন কেন এখনো চলছে।

## নিজে চেষ্টা করুন

দুটি JavaScript মডেল ব্যবহার করুন।

1. **ধীর একটি ডেটাবেস।** প্রথম মডেলে `db.checksToHealthy` `5` করুন। *প্রত্যাশিত:* `start backend` এখন `t=6` এ দেখা যায়।
2. **একটি cache।** dependency ছাড়া ও `checksToHealthy: 1` সহ একটি `cache` service যোগ করুন, এবং `backend` কে এটিও `service_healthy` হিসেবে
   দরকার করুন। *প্রত্যাশিত:* `start cache` প্রিন্ট হয় `t=1` এ, আর `backend` আগের মতোই `t=4` এ চালু হয়।
3. **বন্ধ করার ক্রম।** `stopOrder(services)` যোগ করুন, যা `startOrder` এর উল্টো ক্রম ফেরত দেয়। *প্রত্যাশিত:* প্রথম report এর জন্য
   `frontend, backend, cache, db`।

আগে কাগজে service আর তীরগুলো আঁকুন; বেশিরভাগ Compose ভুল আঁকাতেই ধরা পড়ে।

## ছোট অ্যাসাইনমেন্ট

আপনার একটি full stack প্রজেক্ট containerise করুন: backend এর জন্য একটি multi-stage Dockerfile (Spring Boot jar, অথবা Gunicorn সহ Django),
React অ্যাপের জন্য `nginx:alpine` এ শেষ হওয়া একটি multi-stage Dockerfile, এবং ডেটাবেস, health check, named volume ও
`depends_on: condition: service_healthy` সহ একটি `compose.yaml`। `docker images` দিয়ে image এর আকার দেখে single-stage build এর সাথে তুলনা
করুন। README তে একটি "Run with Docker" অংশ যোগ করুন - একটি কমান্ড, `docker compose up --build`, দিয়েই একজন reviewer এর কাজ হওয়া উচিত।

## সারসংক্ষেপ

* multi-stage build ভারী stage এ compile করে এবং শুধু আউটপুট ছোট runtime image এ কপি করে।
* Spring Boot image এর দরকার JRE ও jar; Vite অ্যাপের দরকার শুধু Nginx এর পেছনে static ফাইল।
* `compose.yaml` service, environment, port, volume ও dependency ঘোষণা করে; service এর নামই hostname।
* `condition: service_healthy` সহ health check, ডেটার জন্য named volume এবং configuration এর জন্য `${VAR:-default}` ব্যবহার করুন।
* এরপর: প্রতিটি push এ **CI/CD** দিয়ে এই image গুলো build, test ও পাঠানো স্বয়ংক্রিয় করা।
