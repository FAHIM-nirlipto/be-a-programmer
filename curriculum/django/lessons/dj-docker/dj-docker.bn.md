---
title: "Django-র জন্য Docker: Image, Container এবং Compose"
objectives:
  - image, container, layer ও volume কী এবং Docker কেন deployment-কে পুনরুৎপাদনযোগ্য করে তা ব্যাখ্যা করা।
  - Django-র জন্য production-উপযোগী একটি Dockerfile লেখা (slim base, layer caching, non-root user, Gunicorn)।
  - docker compose দিয়ে Django, PostgreSQL, Redis এবং একটি Celery worker একসাথে চালানো।
  - প্রচলিত ফাঁদগুলো এড়ানো - image-এর ভেতরে secret, cache নষ্ট করা layer-ক্রম, localhost নিয়ে বিভ্রান্তি।
quiz:
  - question: "web container-এর ভেতরে DATABASES-এ HOST দেওয়া আছে \"localhost\", আর db সার্ভিস চালু থাকা সত্ত্বেও connection refused হচ্ছে। কেন?"
    options:
      - "PostgreSQL Docker সাপোর্ট করে না"
      - "প্রতিটি container-এর নিজস্ব localhost আছে; compose-এ অন্য সার্ভিসে পৌঁছাতে হয় তার সার্ভিসের নাম দিয়ে, যেমন HOST=db"
      - "port অবশ্যই 80 হতে হবে"
      - "Django container-এর ভেতরের ডেটাবেসে কানেক্ট করতে পারে না"
    explanation: container-এর ভেতরে localhost মানে ওই container নিজেই। Compose সার্ভিসগুলোকে একটি শেয়ার্ড network-এ রাখে, যেখানে সার্ভিসের নামই হলো hostname।
  - question: Dockerfile-এ COPY . . এর আগে requirements.txt কপি করে pip install চালানো হয় কেন?
    options:
      - "pip-এর জন্য সোর্স কোড অনুপস্থিত থাকা দরকার"
      - "Docker layer cache করে রাখে; requirements.txt না বদলালে আপনার কোড বদলালেও ধীরগতির install layer-টি আবার ব্যবহার হয়"
      - "এতে image ছোট হয়"
      - "Django-র জন্য এটি বাধ্যতামূলক"
    explanation: কোনো layer-এর ইনপুট অথবা তার আগের যেকোনো layer বদলালে সেটি নতুন করে build হয়। যে ধাপগুলো কদাচিৎ বদলায় সেগুলো আগে রাখলে rebuild দ্রুত হয়।
  - question: এটি layer caching-এর অনুকরণ। কোন ধাপগুলো নতুন করে build হয়? এটি কী প্রিন্ট করে?
    explanation: একটি layer বদলালে সেটি এবং তার পরের প্রতিটি layer নতুন করে build হয়; আগেরগুলো cache থেকে আসে।
  - question: container-ভিত্তিক deployment-এ DJANGO_SECRET_KEY কোথা থেকে আসা উচিত?
    options:
      - "Dockerfile-এর একটি ENV লাইন থেকে"
      - "কপি করা .env ফাইল থেকে, যা image-এর ভেতরেই গেঁথে দেওয়া"
      - "runtime environment variable অথবা কোনো secret store থেকে, যা container চালু হওয়ার সময় দেওয়া হয় (compose env_file, orchestrator secrets)"
      - "settings.py-তে সরাসরি লিখে দেওয়া"
    explanation: image-এর ভেতরে যা-ই থাকুক, image যে pull করতে পারে সে-ই তা দেখতে পায় (docker history / inspect)। secret দেওয়া হয় run time-এ।
  - question: এটি দেখায়, compose network-এ web container-এর ভেতরে একটি hostname কীভাবে resolve হয়। এটি কী প্রিন্ট করে?
    explanation: container-এর ভেতরে localhost মানে ওই container নিজেই। অন্য সার্ভিস খুঁজে পাওয়া যায় তার compose সার্ভিস-নাম (db) দিয়ে, image-এর নাম (postgres) দিয়ে নয় - যে নামটি কোনো সার্ভিস নয়, সেটি resolve করা যায় না।
  - question: "শিক্ষার্থীরা ইভেন্টের পোস্টার আপলোড করে। প্রতিবার \"docker compose up --build\" চালানোর পর পোস্টারগুলো হারিয়ে যায়, অথচ সেগুলোর দিকে নির্দেশ করা ডেটাবেসের row-গুলো ঠিকই থাকে। কারণ কী?"
    options:
      - "PostgreSQL রিস্টার্টের সময় ফাইলের path মুছে ফেলে"
      - "পোস্টারগুলো লেখা হয়েছিল container-এর নিজস্ব filesystem-এ, যা container নতুন করে তৈরি হলে ফেলে দেওয়া হয়; ডেটাবেস টিকে থাকে কারণ সেটি একটি named volume-এ আছে"
      - "collectstatic media ফোল্ডার মুছে দেয়"
      - ".dockerignore ফাইলে media/ লেখা আছে"
    explanation: "নতুন করে তৈরি container আবার image থেকেই শুরু হয়, তাই তার writable layer-এ লেখা ফাইলগুলো হারিয়ে যায়। media ফোল্ডারে একটি volume mount করুন (media:/app/media) অথবা object storage ব্যবহার করুন। .dockerignore-এর এন্ট্রিটি শুধু লোকাল media-কে build-এর বাইরে রাখে।"
exercise:
  prompt: >
    আপনি `events/views.py` এডিট করার পর Docker কোন কোন Dockerfile ধাপ নতুন করে build করত, এই সিমুলেটরটি তা প্রিন্ট করে।
    এখনকার ক্রমে প্রতিটি build-এ সব dependency আবার ইনস্টল হয়। `STEPS`-এর ক্রম বদলান - এবং একটি `COPY requirements.txt .`
    ধাপ যোগ করুন যার একমাত্র ইনপুট `requirements.txt` - যাতে শুধু কোড কপি এবং collectstatic নতুন করে build হয়।
  hint: "নতুন ধাপ (\"COPY requirements.txt .\", {\"requirements.txt\"}) এবং pip install ধাপটি অবশ্যই (\"COPY . .\", {\"*\"}) এর আগে আসতে হবে।"
---

## কেন এটা গুরুত্বপূর্ণ

Deployment লেসনে সার্ভারে অনেকগুলো ধাপের একটি লম্বা তালিকা লেগেছিল: সঠিক পাইথন ইনস্টল করা, PostgreSQL-এর system library,
Redis, nginx, environment variable, একটি process manager। কাজটি দুইবার করলে দুইবার দুই রকম করে করবেন। তারপর দেখা যাবে
macOS-এ কাজ করা সহকর্মী Linux সার্ভারের একটি বাগ নিজের মেশিনে আনতেই পারছেন না, আর নতুন ইন্টার্নের পুরো একটি দিন চলে যাচ্ছে
PostgreSQL ইনস্টল করতে।

**Docker** অ্যাপ্লিকেশন এবং তার যা যা লাগে সবকিছুকে একটি **image**-এ প্যাকেজ করে, যা ল্যাপটপে, CI-তে এবং production-এ
একইভাবে চলে। `docker compose up` এক কমান্ডেই Django, PostgreSQL, Redis এবং একটি Celery worker চালু করে দেয়। বেশিরভাগ
হোস্টিং প্ল্যাটফর্ম container-ই deploy করে, আর backend পোর্টফোলিওতে "অ্যাপ্লিকেশনটি Dockerise করেছি" কথাটি এখন সবাই স্বাভাবিকভাবেই
আশা করে।

## সহজ ব্যাখ্যা

* **Image** - একটি read-only টেমপ্লেট: base OS + পাইথন + আপনার dependency + আপনার কোড। এটি তৈরি হয় একটি `Dockerfile`
  থেকে।
* **Layer** - Dockerfile-এর প্রতিটি instruction একটি cache করা layer তৈরি করে। কোনো instruction এবং তার আগের সবকিছু
  অপরিবর্তিত থাকলে Docker cache করা layer-টিই আবার ব্যবহার করে।
* **Container** - একটি image-এর চলমান রূপ (instance), যার নিজস্ব filesystem, network ও প্রসেস আছে।
* **Volume** - এমন storage, যা container নতুন করে তৈরি হলেও টিকে থাকে (ডেটাবেসের ফাইল, আপলোড করা media)।
* **Compose** - একটি YAML ফাইল (`compose.yaml`), যা কয়েকটি container (সার্ভিস) এবং তারা কীভাবে একে অপরের সাথে যুক্ত তা
  বর্ণনা করে।

container-এর filesystem ফেলে দেওয়ার জিনিস: এর ভেতরে যা-ই লেখা হোক, container নতুন করে তৈরি হলে তা হারিয়ে যায়, যদি না
সেটি কোনো volume-এ থাকে।

## বাস্তব জীবনের উপমা

Docker image হলো **কারখানাতেই প্যাক করা একটি শিপিং কন্টেইনার**। জাহাজ, ট্রেন বা ট্রাক - কারোরই জানার দরকার নেই ভেতরে কী
আছে; সবাই একই মাপের স্ট্যান্ডার্ড বাক্সটি সামলায়। প্যাকিং লিস্ট (Dockerfile) ক্রম ধরে অনুসরণ করা হয়, আর প্রথম দিকের
প্যালেটগুলো যদি গত সপ্তাহের চালানের সাথে হুবহু মিলে যায়, গুদাম সেগুলো নতুন করে প্যাক না করে আগেরগুলোই ব্যবহার করে (layer
cache) - এ কারণেই ভারী, কদাচিৎ বদলানো প্যালেটগুলো (dependency) কন্টেইনারের পেছনে রাখা হয়, আর ছোট, ঘন ঘন বদলানো বাক্সগুলো
(আপনার কোড) রাখা হয় সামনে।

## ছবিতে ব্যাখ্যা

```text
 Dockerfile                                  layer cache after editing events/views.py
 FROM python:3.12-slim                       cached
 ENV PYTHONDONTWRITEBYTECODE=1 ...           cached
 COPY requirements.txt .                     cached   (requirements.txt unchanged)
 RUN pip install -r requirements.txt         cached   (the slow step!)
 COPY . .                                    REBUILT  (code changed)
 RUN python manage.py collectstatic          REBUILT  (comes after a changed layer)

 compose.yaml:   web --- db (postgres:17)     volumes: pgdata, media
                  |  \-- redis (redis:7)
                worker (same image, celery command)
```

## কোড উদাহরণ

```dockerfile
# Dockerfile
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
RUN DJANGO_SECRET_KEY=build-only python manage.py collectstatic --noinput \
    && useradd --create-home appuser \
    && chown -R appuser /app
USER appuser

EXPOSE 8000
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3"]
```

```text
# .dockerignore
.git
.venv
__pycache__/
*.pyc
.env
media/
staticfiles/
```

```yaml
# compose.yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_DB: campus
      POSTGRES_USER: campus
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U campus -d campus"]
      interval: 5s
      retries: 10

  redis:
    image: redis:7-alpine

  web:
    build: .
    env_file: .env
    environment:
      DATABASE_URL: postgres://campus:${POSTGRES_PASSWORD}@db:5432/campus
      REDIS_URL: redis://redis:6379
    ports:
      - "8000:8000"
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started
    volumes:
      - media:/app/media

  worker:
    build: .
    command: celery -A config worker --loglevel=info
    env_file: .env
    environment:
      DATABASE_URL: postgres://campus:${POSTGRES_PASSWORD}@db:5432/campus
      REDIS_URL: redis://redis:6379
    depends_on: [db, redis]

volumes:
  pgdata:
  media:
```

প্রতিদিনের কমান্ড:

```bash
docker compose up --build -d
docker compose exec web python manage.py migrate
docker compose exec web python manage.py createsuperuser
docker compose logs -f web worker
docker compose down            # add -v only if you really want to delete the database volume
```

## ধাপে ধাপে বিশ্লেষণ

1. `python:3.12-slim` একটি ছোট অফিশিয়াল base image; minor ভার্সনটি pin করে রাখুন, যাতে build প্রতিবার একই রকম হয়।
2. `PYTHONUNBUFFERED=1` থাকলে লগ সাথে সাথে `docker logs`-এ দেখা যায়; `PYTHONDONTWRITEBYTECODE=1` `.pyc` ফাইলের জঞ্জাল
   এড়ায়।
3. আগে শুধু `requirements.txt` কপি করার মানে হলো, dependency না বদলানো পর্যন্ত ব্যয়বহুল `pip install` layer-টি বারবার
   ব্যবহার হবে।
4. `.dockerignore` `.git`, virtualenv এবং **`.env`-এর secret**-কে build context ও image-এর বাইরে রাখে।
5. `collectstatic` চলে build time-এ (static ফাইল কোডেরই অংশ)। একে একটি ফেলনা secret দেওয়া হয় শুধু এ কারণে যে settings একটি
   secret চায়; আসল secret আসে run time-এ।
6. `USER appuser` - কোনো প্রসেস অ্যাপ থেকে বেরিয়ে গেলেও container-এর ভেতরে তার root হওয়া উচিত নয়।
7. Gunicorn container-এর *ভেতরে* `0.0.0.0`-এ bind করে, কারণ ট্রাফিক আসে container network থেকে (nginx অথবা প্ল্যাটফর্মের
   load balancer); বাইরে কী publish হবে তা host ঠিক করে `ports` দিয়ে।
8. compose-এ `db` ও `redis` হলো hostname। healthcheck এবং `condition: service_healthy` মিলে web container-কে ততক্ষণ
   আটকে রাখে, যতক্ষণ না PostgreSQL কানেকশন নিতে শুরু করে। `worker` একই image ব্যবহার করে, শুধু কমান্ডটি আলাদা।
9. named volume `pgdata` ও `media` `docker compose down`-এর পরও টিকে থাকে; `down -v` এগুলো মুছে ফেলে।

## আরেকটি উদাহরণ

এই লেসনের exercise ও চ্যালেঞ্জ **layer cache**-এর মডেল তৈরি করে। আরেকটি ধারণা নতুনদের বিশ্বাস করতে কষ্ট হয় - container-এর
filesystem আসলে ফেলে দেওয়ার জিনিস। এই ছোট খাঁটি-পাইথন মডেলটি দেখায়, web container যে দুটি ফাইল লেখে - একটি আপলোড করা
পোস্টার এবং একটি তৈরি করা রিপোর্ট - পরের deploy-এ container নতুন করে তৈরি হলে সেগুলোর কী হয়।

```python
IMAGE = {"/app/manage.py": "code v1", "/app/staticfiles/app.css": "css v1"}
VOLUMES = {"media": {}}          # named volumes live outside any container


class Container:
    def __init__(self, image, mounts):
        self.files = dict(image)             # a fresh copy of the image layers
        self.mounts = mounts                 # {path prefix: volume name}

    def write(self, path, content):
        for prefix, volume in self.mounts.items():
            if path.startswith(prefix):
                VOLUMES[volume][path] = content
                return
        self.files[path] = content           # writable layer: dies with the container

    def exists(self, path):
        return path in self.files or any(path in v for v in VOLUMES.values())


web = Container(IMAGE, {"/app/media/": "media"})
web.write("/app/media/poster.png", "uploaded poster")
web.write("/app/tmp/report.csv", "generated report")
print("before:", web.exists("/app/media/poster.png"), web.exists("/app/tmp/report.csv"))

# docker compose up --build  ->  the old container is removed, a new one is created
web = Container(IMAGE, {"/app/media/": "media"})
print("after: ", web.exists("/app/media/poster.png"), web.exists("/app/tmp/report.csv"))
print("code still there:", web.exists("/app/manage.py"))
```

এখানে নতুন যা আছে:

* একটি container শুরু হয় **image-এর একটি টাটকা কপি** হিসেবে। এরপর সে যা-ই লেখে, তা যায় একটি পাতলা writable layer-এ, যা
  শুধু ওই একটি container-এরই - মডেলে এটি `self.files`।
* কোনো mount point-এর নিচের path (`/app/media/`, অর্থাৎ `compose.yaml`-এর `media:/app/media` লাইনটি) ঘুরিয়ে দেওয়া হয়
  **volume**-এ, যা container-এর বাইরে থাকে - মডেলে এটি module-level `VOLUMES` ডিকশনারি।
* প্রথম container চলাকালীন দুটি ফাইলই আছে: `before: True True`। ঠিক এ কারণেই development-এর সময় সমস্যাটি চোখে পড়ে না।
* নতুন deploy-এর পর আউটপুট হয় `after:  True False`: পোস্টারটি এখনো আছে কারণ সেটি volume-এ, আর `/app/tmp/`-এর রিপোর্টটি
  পুরোনো container-এর সাথেই চলে গেছে। `code still there: True` - কোড আসে image থেকে, তাই সেটি সবসময়ই ফিরে আসে।
* যে নিয়মটি মনে রাখবেন: **image = কোড, volume = ডেটা**। নতুন deploy-এর পর ব্যবহারকারী যা না পেলে খুঁজবে (আপলোড, ডেটাবেসের
  ফাইল), তা অবশ্যই কোনো volume-এ অথবা বাইরের কোনো সার্ভিসে থাকবে - কখনোই container-এর নিজস্ব filesystem-এ নয়।

## সাধারণ ভুলগুলো

* **`pip install`-এর আগে `COPY . .`** - কোডে প্রতিটি এডিটের পর সব dependency আবার ইনস্টল হয় (চ্যালেঞ্জটি দেখুন)।
* **image-এর ভেতরে secret** - `ENV SECRET_KEY=...` লেখা অথবা `.env` কপি করা; image যার হাতে আছে সে-ই এগুলো পড়তে পারে।
* **অন্য সার্ভিসের জন্য সার্ভিসের নামের বদলে `localhost` ব্যবহার করা**।
* **চালু হওয়ার সময় প্রতিটি replica-তে নিজে থেকে migration চালানো** - কয়েকটি container একসাথে একই কাজ করতে গিয়ে race
  condition তৈরি করে; migration একবারই চালান, release-এর একটি ধাপ হিসেবে অথবা এককালীন job হিসেবে।
* **আপলোড container-এর filesystem-এ লেখা** - redeploy-এ সেগুলো উধাও হয়ে যায়; volume অথবা object storage ব্যবহার করুন।
* **বিশাল image** - পূর্ণাঙ্গ `python:3.12` base, চূড়ান্ত image-এ রয়ে যাওয়া build tool, অথবা `.dockerignore` না থাকার
  কারণে।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রথম দুটি Playground-এ চালানোর মতো ছোট পাইথন প্রোগ্রাম; তৃতীয়টির জন্য লাগবে শুধু উপরের `compose.yaml`
আর এক টুকরো কাগজ।

1. **dependency বদলালে।** exercise-এর ঠিক করা `STEPS` লিস্টটি নিন (পাঁচটি ধাপ) এবং `changed = {"requirements.txt"}`
   সেট করুন। রান করার আগে ফলাফল অনুমান করুন। *প্রত্যাশিত:* `FROM` হবে `CACHED`, বাকি চারটি ধাপ `REBUILD`, আর শেষ লাইন
   `rebuilt 4 of 5 steps` - নতুন dependency মানে পুরো install আবার, এবং সেটাই সঠিক।
2. **চালু হওয়ার ক্রম।** `depends = {"db": [], "redis": [], "web": ["db", "redis"], "worker": ["db", "redis"],
   "nginx": ["web"]}` রাখুন। একটি ফাংশন `start(service)` লিখুন, যা আগে সার্ভিসটি যেগুলোর উপর নির্ভর করে সেগুলো চালু
   করে, তারপর সার্ভিসটিকে একটি `started` লিস্টে যোগ করে (কখনোই দুইবার নয়)। প্রথমে `"nginx"` এবং তারপর `"worker"`-এর
   জন্য এটি কল করুন এবং লিস্টটি স্পেস দিয়ে জুড়ে প্রিন্ট করুন। *প্রত্যাশিত:* `db redis web nginx worker`।
3. **compose ফাইলটি পড়ুন।** কিছু রান না করেই উত্তর দিন: (a) worker কোন hostname ও port দিয়ে Redis-এ পৌঁছায়, (b) host
   মেশিনের একটি ব্রাউজার কোন কোন সার্ভিসে সরাসরি পৌঁছাতে পারে, (c) `docker compose down -v`-এর পর কী হারিয়ে যায়?
   *প্রত্যাশিত:* (a) `redis:6379`; (b) শুধু `web`, publish করা port `8000` দিয়ে - `db` ও `redis` কোনো port publish
   করে না; (c) `pgdata` ও `media` volume, অর্থাৎ পুরো ডেটাবেস এবং প্রতিটি আপলোড।

container-এ চলা অ্যাপ অদ্ভুত আচরণ করলে আগে দুটি প্রশ্ন করুন: "আমি কোন container-এ আছি?" (এর উপরই নির্ভর করে `localhost`
মানে কী) এবং "এই ফাইলটি আসলে কোথায় রাখা আছে?" (image, writable layer নাকি volume)।

## ছোট অ্যাসাইনমেন্ট

Campus Events প্রজেক্টটিকে container-এ নিয়ে আসুন: web, worker, db ও redis সহ `Dockerfile`, `.dockerignore` এবং
`compose.yaml` লিখুন। একদম শূন্য থেকে build করতে কত সময় লাগে মাপুন, তারপর একটি view এডিট করে আবার build করুন - দ্বিতীয়
build-এ কয়েক সেকেন্ডের বেশি লাগার কথা নয়। আপনার image-এ `docker history` চালিয়ে নিশ্চিত হোন যে কোনো secret দেখা যাচ্ছে না।
সবশেষে `docker compose run --rm web python manage.py test` দিয়ে container-এর ভেতরে test suite রান করুন।

## সারসংক্ষেপ

* Image = স্তরে স্তরে সাজানো, cache করা টেমপ্লেট; container = তার চলমান instance; volume = যে ডেটা টিকে থাকে।
* Dockerfile সাজান কদাচিৎ বদলানো থেকে ঘন ঘন বদলানোর ক্রমে: base, dependency, কোড, build-এর ধাপ।
* slim base, `.dockerignore`, non-root user এবং কমান্ড হিসেবে Gunicorn ব্যবহার করুন; secret দিন run time-এ।
* Compose সার্ভিসের নাম দিয়ে web, worker, PostgreSQL ও Redis-কে একসাথে জুড়ে দেয়।
* এরপর: **production configuration** - settings, environment variable এবং চূড়ান্ত চেকলিস্ট।
