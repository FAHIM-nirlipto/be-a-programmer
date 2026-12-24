---
title: "Docker এর ভিত্তি: image, container, layer, port এবং volume"
objectives:
  - image ও container এর পার্থক্য, এবং container ও virtual machine এর পার্থক্য ব্যাখ্যা করা।
  - FROM, WORKDIR, COPY, RUN, ENV, EXPOSE ও CMD/ENTRYPOINT ব্যবহার করে Dockerfile পড়া ও লেখা।
  - Dockerfile এর instruction এমন ক্রমে সাজানো যাতে layer cache rebuild দ্রুত করে।
  - docker run দিয়ে port publish করা এবং volume এ ডেটা রাখা।
quiz:
  - question: image ও container এর সম্পর্ক কী?
    options:
      - "দুটো একই জিনিস"
      - "image হলো read-only template; container হলো সেখান থেকে তৈরি একটি চলমান (বা থামানো) instance, যার নিজস্ব writable layer আছে"
      - "container হলো compress করা image"
      - "image হলো একটি virtual machine"
    explanation: ক্লাস আর তার অবজেক্টের মতো - একটি image থেকে অনেকগুলো স্বাধীন container চালু করা যায়।
  - question: "এই Dockerfile এ developer একটি source ফাইল এডিট করলেন। বদলে যাওয়া COPY ধাপটি সহ কয়টি ধাপ আবার চালাতে হবে?"
    explanation: source ফাইল কপি হয় শুধু COPY . . দিয়ে - সেই ধাপ ও তার পরের সব ধাপ নতুন করে build হয়। package.json বদলায়নি বলে npm ci cache থেকেই আসে।
  - question: "docker run -p 8080:80 nginx কী করে?"
    options:
      - "container এর ভেতরের port 8080 কে host এর port 80 তে মেলায়"
      - "container এর port 80 কে host এর port 8080 তে publish করে, তাই http://localhost:8080 nginx এ পৌঁছায়"
      - "nginx কে 80 MB memory তে সীমিত করে"
      - "nginx এর 8080টি কপি চালু করে"
    explanation: ফরম্যাটটি হলো HOST:CONTAINER। -p ছাড়া container এর port এ পৌঁছানো যায় শুধু তার নেটওয়ার্কের অন্য container থেকে।
  - question: আপনি একটি container এ PostgreSQL চালিয়ে ডেটা insert করলেন, তারপর docker rm করে নতুন একটি চালু করলেন। ডেটা কোথায় গেল?
    options:
      - "আপনা-আপনি সেখানেই আছে"
      - "data directory টি container এর চেয়ে বেশি দিন টিকে থাকে এমন volume (বা bind mount) এ না রাখা থাকলে ডেটা হারিয়ে গেছে"
      - "image এর ভেতরে চলে গেছে"
      - "Docker সেটি Docker Hub এ আপলোড করেছে"
    explanation: container এর writable layer container এর সাথেই মুছে যায়। ডেটাবেস রাখতে /var/lib/postgresql/data তে একটি named volume mount করুন।
  - question: .dockerignore ফাইল কেন গুরুত্বপূর্ণ?
    options:
      - "এতে container রান করার সময় দ্রুত চালু হয়"
      - "এটি node_modules, target/, .git ও .env কে build context এর বাইরে রাখে - ছোট ও দ্রুত build, এবং secret ফাঁস হয় না"
      - "এতে কোন কোন port উপেক্ষা করতে হবে তার তালিকা থাকে"
      - "এটি ছাড়া Docker build করতে রাজি হয় না"
    explanation: build context এর সবকিছু builder এর কাছে পাঠানো হয় এবং COPY . . সেগুলো কপি করতে পারে - যে secret আপনি কখনো পাঠাতে চাননি সেগুলোও।
  - question: container আগে তার নিজের writable layer থেকে ফাইল পড়ে, তারপর image থেকে। এটি কী প্রিন্ট করে?
    explanation: পরিবর্তন থাকে শুধু ওই container এর নিজস্ব writable layer এ। image read-only, আর দ্বিতীয় container এখনো আসলটি দেখে।
  - question: একটি Dockerfile এ `COPY . .` এর পরে `RUN rm .env` আছে। secret টি কি image থেকে চলে গেল?
    options:
      - "হ্যাঁ, rm সেটি পুরোপুরি মুছে ফেলে"
      - "না, ফাইলটি আগের COPY layer এ থেকেই যায়; .dockerignore দিয়ে বাইরে রাখতে হবে"
      - "হ্যাঁ, কারণ layer গুলো মিলিয়ে দেওয়া হয় এবং মোছা ফাইল বিলুপ্ত হয়"
      - "না, কারণ build এর সময় RUN কমান্ড চলে না"
    explanation: layer শুধু যোগ হয়, কখনো এডিট হয় না। পরের ধাপ ফাইলটি কেবল আড়াল করে, আর image যার কাছে আছে সে আগের layer পড়তে পারে।
exercise:
  prompt: >
    `docker_run(cfg)` সম্পূর্ণ করুন যাতে এটি development এর একটি PostgreSQL container এর কমান্ড বানায়। ক্রম: `docker run -d
    --name <name>`, তারপর প্রতি port এ একটি করে `-p HOST:CONTAINER`, তারপর key অনুযায়ী সাজানো প্রতিটি ভেরিয়েবলের একটি করে
    `-e KEY=value`, তারপর প্রতি volume এ একটি করে `-v VOLUME:PATH`, এবং সবশেষে image। starter কোডে তিনটি ভুল আছে।
  hint: "Docker image এর নাম না পাওয়া পর্যন্ত option পড়ে, তাই image অবশ্যই শেষে যাবে। -p হলো HOST:CONTAINER। স্থির ক্রম পেতে sorted(cfg['env']) এর উপর লুপ চালান।"
---

## কেন এটা গুরুত্বপূর্ণ

"আমার মেশিনে তো চলে" মানে সাধারণত "আমার মেশিনে Java 21, PostgreSQL 17, সঠিক environment variable এবং এমন একটি ফোল্ডার আছে যা
আর কারো নেই"। **Docker** একটি অ্যাপ্লিকেশনকে তার চালানোর জন্য যা যা লাগে *তার সবকিছু সহ* - runtime, system library, ফাইল ও start
কমান্ড - একটি **image** এ প্যাক করে, যা আপনার ল্যাপটপ, সহকর্মীর Windows PC, CI runner ও production সার্ভারে একইভাবে চলে। বেশিরভাগ
কোম্পানি এখন container deploy করে, আর "এই অ্যাপটি Dockerise করুন" নতুন full stack developer দের দেওয়া প্রথম দিকের কাজগুলোর একটি।

## সহজ ব্যাখ্যা

* **image** হলো একটি read-only template: filesystem এর একটি snapshot, সাথে metadata (কোন কমান্ড চালু করতে হবে, অ্যাপ কোন port
  ব্যবহার করে)। আপনি এটি **Dockerfile** নামের রেসিপি থেকে build করেন, বা Docker Hub এর মতো registry থেকে pull করেন।
* **container** হলো image এর একটি চলমান instance। এটি image এর উপর একটি পাতলা **writable layer**, নিজস্ব process space ও network
  address পায়। একটি image থেকে দশটি container চালু করলে দশটি বিচ্ছিন্ন কপি পাবেন।
* container virtual machine নয়। VM নিজস্ব operating system kernel সহ পুরো একটি কম্পিউটার অনুকরণ করে; container host এর kernel ভাগ
  করে এবং শুধু process গুলোকে আলাদা রাখে, তাই প্রায় এক সেকেন্ডে চালু হয় এবং অনেক কম memory নেয়। (Windows ও macOS এ Docker Desktop
  ওই kernel দিতে একটি ছোট Linux VM চালায়।)

image তৈরি হয় **layer** দিয়ে। Dockerfile এর যে instruction ফাইল বদলায় (`COPY`, `RUN`, `ADD`) সেটি একটি layer যোগ করে। Docker layer
cache করে: আবার build করলে একটি ধাপ পুনরায় ব্যবহার হয় যদি instruction ও তার input না বদলায় **এবং** তার আগের প্রতিটি ধাপ পুনরায়
ব্যবহার হয়ে থাকে। প্রথম বদলে যাওয়া ধাপ - এবং তার পরের সবকিছু - নতুন করে build হয়।

```text
  Dockerfile                          layer (নিচেরটি = প্রথম)
  FROM eclipse-temurin:21-jre   -->   [ base image: Ubuntu + Java 21 runtime ]   ভাগাভাগি, একবারই ডাউনলোড
  WORKDIR /app                  -->   [ /app directory          ]
  COPY target/shop.jar app.jar  -->   [ app.jar (45 MB)          ]  <- প্রতিটি কোড পরিবর্তনে বদলায়
  EXPOSE 8080                         (শুধু metadata)
  CMD ["java","-jar","app.jar"]       (শুধু metadata)
```

আরও দুটি ধারণা ছবিটি সম্পূর্ণ করে:

* **Port**: container এর নিজস্ব নেটওয়ার্ক আছে। `-p 8080:80` container এর port 80 কে host এর port 8080 তে publish করে
  (`HOST:CONTAINER`)। Dockerfile এর `EXPOSE` শুধু port টি *নথিবদ্ধ* করে; কিছুই publish করে না।
* **Volume**: writable layer container এর সাথেই মরে যায়। যে ডেটা টিকে থাকতে হবে - ডেটাবেসের ফাইল, আপলোড করা ছবি - তা যায় Docker এর
  পরিচালিত একটি **named volume** এ (`-v pgdata:/var/lib/postgresql/data`), অথবা host এর একটি ফোল্ডারের **bind mount** এ
  (`-v ./uploads:/app/uploads`), যা development এ সুবিধাজনক।

## বাস্তব জীবনের উপমা

image হলো কারখানায় প্যাক করা একটি হিমায়িত তৈরি খাবার: রেসিপি, উপকরণ ও রান্নার নির্দেশনা একসাথে সিল করা। container হলো তেমন একটি
খাবার গরম করে প্লেটে রাখা - একই রেসিপি থেকে একশটি হুবহু খাবার গরম করা যায়, আর একটি খেলে অন্যগুলো বদলায় না। layer হলো production
line এ খাবারটি জোড়া লাগানোর ধাপ: শুধু sauce বদলালে কারখানা ভাত আবার ফলায় না; sauce station পর্যন্ত সব আগেরটিই নেয়, তারপরের ধাপগুলো
আবার করে। volume হলো গ্রাহকের নিজের টিফিন বক্স - প্লেট ফেলে দিলেও সেটি থেকে যায়।

## কোড উদাহরণ

ভালো caching এর জন্য সাজানো একটি Node.js API র Dockerfile (configuration, এখানে চালানো যায় না):

```dockerfile norun
# small official base image with Node 24
FROM node:24-alpine
# all following paths are relative to /app
WORKDIR /app
# dependencies first: this layer stays cached until the lock file changes
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
# source code changes often, so it comes late
COPY src ./src
ENV NODE_ENV=production
# documentation for humans and tools - it does not publish anything
EXPOSE 3000
# do not run as root
USER node
# exec (JSON) form: the app receives stop signals directly
CMD ["node", "src/server.js"]
```

(Dockerfile এর comment অবশ্যই আলাদা লাইনে `#` দিয়ে শুরু হবে - instruction এর পরে থাকা `#` instruction এর আর্গুমেন্ট হিসেবে চলে যায়।)

```bash norun
docker build -t shop-api:1.0.0 .                 # build an image from the Dockerfile in this folder
docker run -d --name api -p 3000:3000 \
  -e DATABASE_URL=postgresql://db:5432/shop shop-api:1.0.0
docker ps                                        # running containers
docker logs -f api                               # stdout of the container
docker exec -it api sh                           # a shell inside the running container
docker stop api && docker rm api                 # stop and delete the container (image stays)
```

cache এর ক্রম এত গুরুত্বপূর্ণ কেন? নিচের চালানোর যোগ্য মডেলটি প্রতিটি layer কে তার parent এর id, তার instruction ও কপি করা ফাইল থেকে
হিসাব করা একটি id দেয় - Docker ও এই ধারণাই ব্যবহার করে - এবং দুইবার build করে, দ্বিতীয়বার একটি source ফাইল বদলানোর পর:

```python
import hashlib


def build(steps, files, cache):
    parent = "base"
    for step in steps:
        copied = ""
        if step.startswith("COPY"):
            src = step.split()[1]
            copied = "".join(f"{name}={body};" for name, body in sorted(files.items())
                             if src == "." or name == src or name.startswith(src + "/"))
        layer_id = hashlib.sha256(f"{parent}|{step}|{copied}".encode()).hexdigest()[:10]
        print(f"  {'CACHED ' if layer_id in cache else 'BUILD  '}{layer_id}  {step}")
        cache.add(layer_id)
        parent = layer_id


good = ["FROM node:24-alpine", "WORKDIR /app", "COPY package.json", "RUN npm ci", "COPY src", "CMD node src/server.js"]
bad = ["FROM node:24-alpine", "WORKDIR /app", "COPY .", "RUN npm ci", "CMD node src/server.js"]
v1 = {"package.json": "deps-v1", "src/server.js": "hello"}
v2 = {"package.json": "deps-v1", "src/server.js": "hello, world"}    # one source edit

for name, steps in (("good order", good), ("bad order", bad)):
    cache = set()
    print(name, "- first build")
    build(steps, v1, cache)
    print(name, "- after editing src/server.js")
    build(steps, v2, cache)
```

## ধাপে ধাপে বিশ্লেষণ

1. `FROM` base image বেছে নেয়। `latest` এর বদলে official ও নির্দিষ্ট tag (`node:24-alpine`, `eclipse-temurin:21-jre`) পছন্দ করুন,
   যাতে build পুনরুৎপাদনযোগ্য হয়।
2. `WORKDIR` একটি directory বানিয়ে তাতে ঢোকে; পরের `COPY` ও `RUN` এর path সেটির সাপেক্ষে।
3. `npm ci` এর *আগে* শুধু `package.json` ও lock ফাইল কপি করাই caching এর আসল কৌশল: dependency সত্যিই না বদলানো পর্যন্ত ধীর install
   ধাপটি পুনরায় ব্যবহার হয়। মডেলে, কোড এডিটের পর ভালো ক্রমটি শুধু `COPY src` ও `CMD` আবার build করে, আর খারাপ ক্রমটি প্রতিটি dependency
   আবার install করে।
4. প্রতিটি layer id তার parent এর id র উপর নির্ভর করে - এজন্যই একটি পরিবর্তন পরের সব ধাপে গড়িয়ে যায়, এমনকি `CMD` এর মতো ধাপেও যা নিজে
   বদলায়নি।
5. `ENV` image এর ভেতরে default সেট করে; আসল secret রান করার সময় `-e` বা env ফাইল দিয়ে দেওয়া হয়, কখনো image এ গেঁথে দেওয়া হয় না, কারণ
   image pull করতে পারা যে কেউ তার layer পড়তে পারে।
6. `USER node` root ক্ষমতা ছেড়ে দেয়। JSON (exec) আকারের `CMD` process টিকে সরাসরি PID 1 হিসেবে চালায়, তাই `docker stop` সেটিকে
   সুন্দরভাবে বন্ধ করতে পারে।
7. `docker run` এ `-d` background এ চালায়, `--name` একটি সুবিধাজনক নাম দেয়, `-p` port publish করে, `-e` environment variable সেট করে,
   আর image এর নাম আসে শেষে।

## আরেকটি উদাহরণ

প্রথম মডেলটি ছিল image build নিয়ে। এটি container **চালানো** নিয়ে: container মুছলে কী টিকে থাকে। একটি upload service একটি ফাইল লেখে
তার writable layer এ, আরেকটি একটি volume এ।

```python
class Docker:
    def __init__(self):
        self.volumes = {}
        self.containers = {}

    def run(self, name, mounts=None):
        if name in self.containers:
            raise ValueError(f"name {name!r} is already in use")
        mounts = mounts or {}
        for volume in mounts.values():
            self.volumes.setdefault(volume, {})
        self.containers[name] = {"layer": {}, "mounts": mounts}

    def target(self, name, path):
        box = self.containers[name]
        for folder, volume in box["mounts"].items():
            if path.startswith(folder + "/"):
                return self.volumes[volume]
        return box["layer"]

    def write(self, name, path, data):
        self.target(name, path)[path] = data

    def read(self, name, path):
        return self.target(name, path).get(path, "(missing)")

    def rm(self, name):
        del self.containers[name]


d = Docker()
mounts = {"/app/uploads": "uploads-data"}
d.run("web", mounts)
d.write("web", "/app/uploads/photo.jpg", "cat picture")
d.write("web", "/app/cache.txt", "temporary")
try:
    d.run("web", mounts)
except ValueError as e:
    print("error:", e)

d.rm("web")
d.run("web", mounts)
print(d.read("web", "/app/uploads/photo.jpg"))
print(d.read("web", "/app/cache.txt"))
```

এখানে নতুন যা আছে:

* volume থাকে container এর **বাইরে**, তাই container মুছলেও সেটি অক্ষত থাকে।
* কোথায় লেখা যাবে তা ঠিক করে mount path: `/app/uploads` এর নিচের path যায় volume এ, বাকি সব writable layer এ।
* container এর নাম অনন্য। পুরোনোটি না মোছা পর্যন্ত দ্বিতীয় `docker run --name web` ব্যর্থ হয়।
* আউটপুট হলো `error: name 'web' is already in use`, তারপর `cat picture`, তারপর `(missing)`।

## সাধারণ ভুলগুলো

* **dependency install এর আগে `COPY . .`** - প্রতিটি কোড পরিবর্তনে সব আবার install হয়।
* **`.dockerignore` না থাকা**: `node_modules`, `target/`, `.git` ও `.env` build context এ ঢুকে পড়ে, build ধীর হয় এবং image এ secret ফাঁস
  হয়।
* volume ছাড়া **container এর ভেতরে গুরুত্বপূর্ণ ডেটা লেখা**, তারপর `docker rm` এ হারানো।
* **`-p` এর ক্রম গুলিয়ে ফেলা** - এটি `HOST:CONTAINER`। আর শুধু `EXPOSE` কিছুই publish করে না।
* অন্য container বা host এ পৌঁছাতে **container এর ভেতর থেকে `localhost` এ সংযোগ করা**। container এর ভেতরে `localhost` মানে container
  নিজেই; shared network এ অন্য container এর নাম ব্যবহার করুন (অথবা Docker Desktop এ host এর জন্য `host.docker.internal`)।
* production image এ **`latest` tag ব্যবহার** এবং **root হিসেবে চালানো**।
* **shell আকারের `CMD node server.js`** - অ্যাপ `/bin/sh` এর অধীনে চলে, SIGTERM নাও পেতে পারে, এবং পরিচ্ছন্নভাবে বন্ধ হওয়ার বদলে
  10 সেকেন্ড timeout এর পর kill হয়।

## নিজে চেষ্টা করুন

দুটি পাইথন মডেল নিয়ে কাজ করুন।

1. **নতুন একটি dependency।** build মডেলে `v2` এর `package.json` বদলে `"deps-v2"` করুন। *প্রত্যাশিত:* ভালো ক্রমে `COPY package.json`
   থেকে নিচের সবকিছুতে লেখা `BUILD`, আর শুধু প্রথম দুটি ধাপ `CACHED`।
2. **volume ছাড়া।** mount ছাড়া `d.run("web")` কল করুন, ছবিটি লিখুন, container মুছে আবার চালু করুন। *প্রত্যাশিত:* ছবি পড়লে `(missing)`
   প্রিন্ট হয়।
3. **দুটি container, একটি volume।** `{"/data": "uploads-data"}` সহ `worker` চালু করুন, সেখান থেকে `/data/note.txt` লিখুন, `worker` মুছুন
   এবং `d.volumes["uploads-data"]` প্রিন্ট করুন। *প্রত্যাশিত:* dictionary তে `web` এর লেখা ছবি এবং `worker` এর লেখা note দুটোই আছে।

আসল কোনো container মোছার আগে জিজ্ঞেস করুন তার ডেটা কোথায় আছে।

## ছোট অ্যাসাইনমেন্ট

Docker Desktop (বা Linux এ Docker Engine) ইনস্টল করুন। `docker run --rm -p 8080:80 nginx:1.27-alpine` চালিয়ে
`http://localhost:8080` খুলুন। তারপর আপনার একটি ছোট backend এর Dockerfile লিখুন, একটি `.dockerignore` যোগ করুন, দুইবার build করুন এবং
কোন ধাপে `CACHED` লেখা তা টুকে রাখুন। একটি source ফাইল বদলে আবার build করুন এবং দেখুন dependency install এখনো cache থেকে আসছে কি না।
শেষে named volume সহ PostgreSQL চালান, একটি টেবিল তৈরি করুন, container মুছুন, একই volume দিয়ে নতুন একটি চালু করুন এবং নিশ্চিত করুন
টেবিলটি টিকে আছে।

## সারসংক্ষেপ

* **image** হলো layer দিয়ে গড়া read-only template; **container** হলো writable layer সহ বিচ্ছিন্ন একটি চলমান instance।
* Dockerfile হলো রেসিপি: `FROM`, `WORKDIR`, `COPY`, `RUN`, `ENV`, `EXPOSE`, `USER`, `CMD`।
* layer cache প্রথম পরিবর্তন পর্যন্ত ধাপগুলো পুনরায় ব্যবহার করে; কম বদলায় এমন ধাপ (dependency) বেশি বদলায় এমন ধাপের (source code) আগে রাখুন।
* `-p HOST:CONTAINER` port publish করে; volume container এর আয়ুর পরেও ডেটা রাখে।
* এরপর: আসল Spring Boot ও Vite অ্যাপের জন্য multi-stage build, এবং **Docker Compose** দিয়ে পুরো stack চালানো।
