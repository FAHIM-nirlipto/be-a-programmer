---
title: "Deployment এর ভিত্তি: artifact, environment এবং configuration"
objectives:
  - React অ্যাপ, Spring Boot service ও Django প্রজেক্টের build artifact কী তা ব্যাখ্যা করা।
  - dev, staging ও production environment বর্ণনা করা এবং কেন সেগুলো শুধু configuration এ আলাদা হওয়া উচিত তা বোঝা।
  - environment variable থেকে configuration লোড করা এবং secret কোড ও log থেকে বাইরে রাখা।
  - static hosting ও application server এর মধ্যে বেছে নেওয়া, এবং reverse proxy ও HTTPS কী করে তা ব্যাখ্যা করা।
quiz:
  - question: Vite + React frontend এর build artifact কী?
    options:
      - ".tsx ফাইল সহ src/ ফোল্ডার"
      - "static HTML, JavaScript ও CSS ফাইলের একটি dist/ ফোল্ডার, যা যেকোনো web server পরিবেশন করতে পারে"
      - "চলমান একটি Node.js process"
      - "package.json ফাইল"
    explanation: npm run build অ্যাপটিকে compile ও bundle করে dist/ এ static ফাইল বানায়। এগুলো পরিবেশন করতে কোনো Node process লাগে না।
  - question: production এর জন্য আবার build না করে কেন একই artifact আগে staging এ এবং পরে production এ deploy করা উচিত?
    options:
      - "আবার build করা সম্ভব নয়"
      - "যাতে production এ ঠিক সেটাই যায় যা staging এ টেস্ট হয়েছে - আলাদা শুধু configuration"
      - "কারণ production সার্ভারে build চালানো যায় না"
      - "এতে ডিস্কে জায়গা বাঁচে"
    explanation: একবার build, অনেকবার deploy। আবার build করলে ভিন্ন dependency ভার্সন বা কোড ঢুকে যেতে পারে, মানে production এ এমন কিছু চলবে যা কেউ টেস্ট করেনি।
  - question: environment এ APP_PORT নামের কোনো ভেরিয়েবল নেই। এটি কী প্রিন্ট করে?
    explanation: os.environ.get ডিফল্ট "8080" (একটি স্ট্রিং) ফেরত দেয়, int() সেটিকে রূপান্তর করে, আর 8080 + 1 হলো 8081।
  - question: "Spring Boot বা Django অ্যাপের সামনে Nginx বা Caddy এর মতো reverse proxy সাধারণত কী করে?"
    options:
      - "জাভা কোড compile করে"
      - "HTTPS terminate করে, static ফাইল পরিবেশন করে এবং /api রিকোয়েস্টগুলো app server এ পাঠায়"
      - "ডেটাবেসের জায়গা নেয়"
      - "unit test চালায়"
    explanation: proxy TLS certificate রাখে, তৈরি frontend সরাসরি পরিবেশন করে এবং API রিকোয়েস্টগুলো ভেতরের একটি port এ থাকা অ্যাপে পাঠায়।
  - question: একটি deployment debug করতে একজন developer চালু হওয়ার সময় সব setting প্রিন্ট করলেন। কোনটি সমস্যা?
    options: ["PORT=8080", "LOG_LEVEL=INFO", "DB_PASSWORD=Xk9!pq2", "APP_ENV=staging"]
    explanation: log অনেক সিস্টেমে কপি হয় এবং অনেকে পড়ে। secret অবশ্যই mask করতে হবে (DB_PASSWORD=****) অথবা একেবারেই log করা যাবে না।
  - question: environment থেকে একটি flag পড়া হলো। এটি কী প্রিন্ট করে?
    explanation: যেকোনো অখালি স্ট্রিং truthy, তাই bool("false") হলো True। environment এর মান স্ট্রিং, তাই গ্রহণযোগ্য শব্দগুলোর সাথে তুলনা করতে হয়।
  - question: একজন সহকর্মী payment provider এর secret key `VITE_PAYMENT_SECRET` এ রেখে .gitignore এ `.env` যোগ করলেন। key টি কি নিরাপদ?
    options:
      - "হ্যাঁ, কারণ .env commit হয় না"
      - "না, VITE_ ভেরিয়েবল JavaScript bundle এ লেখা হয়ে যায়, যা প্রত্যেক দর্শক ডাউনলোড করে"
      - "হ্যাঁ, কারণ Vite environment variable encrypt করে"
      - "না, শুধু ভেরিয়েবলের নাম বেশি লম্বা বলে"
    explanation: Git থেকে বাইরে রাখলেই build আউটপুট থেকে বাইরে থাকে না। secret key এর জায়গা backend এ, যে নিজে provider কে কল করবে।
exercise:
  prompt: >
    অনেক প্রজেক্ট local setting একটি `.env` ফাইলে রাখে। `parse_env(text)` সম্পূর্ণ করুন যাতে এটি খালি লাইন ও `#` দিয়ে শুরু
    হওয়া লাইন উপেক্ষা করে, বাকি প্রতিটি লাইনকে প্রথম `=` এ ভাগ করে, key ও value র চারপাশের স্পেস ছেঁটে ফেলে, এবং value র
    চারপাশের এক জোড়া double quote সরিয়ে দেয়। প্রোগ্রামটিকে দেখানো চারটি লাইন প্রিন্ট করতে হবে।
  hint: "আগে line.strip() করে খালি বা # লাইন বাদ দিন। line.split('=', 1) শুধু প্রথম '=' এ ভাগ করে। quote এর জন্য: value যদি double quote দিয়ে শুরু ও শেষ হয়, value[1:-1] নিন।"
---

## কেন এটা গুরুত্বপূর্ণ

যে অ্যাপ্লিকেশন শুধু আপনার ল্যাপটপে চলে, তা কারো কাজে আসে না। **Deployment** হলো "টেস্ট পাস করেছে" থেকে "আসল ব্যবহারকারী URL
খুলছেন" পর্যন্ত সবকিছু: কোডকে চালানোর যোগ্য কিছুতে build করা, সার্ভারে রাখা, সেই সার্ভারের জন্য সঠিক setting দেওয়া এবং HTTPS এ
পৌঁছানোর ব্যবস্থা করা। একজন recruiter এর কাছে clone করতে হয় এমন repository র চেয়ে live link সহ portfolio প্রজেক্ট অনেক বেশি
মূল্যবান, আর full stack পদের ইন্টারভিউতে "এটি কীভাবে deploy করবেন?" একটি নিয়মিত প্রশ্ন।

## সহজ ব্যাখ্যা

Deployment দাঁড়িয়ে আছে চারটি ধারণার উপর।

**1. Build artifact।** আপনি source ফোল্ডারটি সার্ভারে কপি করেন না। একটি build ধাপ source code কে একটি *artifact* - চালানোর জন্য
তৈরি একটি প্যাকেজে - রূপান্তর করে:

| Stack | Build কমান্ড | Artifact |
|---|---|---|
| Vite + React | `npm run build` | `dist/` - static `index.html`, JS ও CSS ফাইল |
| Spring Boot | `mvn package` | `target/app-1.4.0.jar` - embedded Tomcat সহ চালানোর যোগ্য "fat" jar |
| Django | (কোনো compile ধাপ নেই) | কোড ও ইনস্টল করা requirement; `collectstatic` static ফাইল জড়ো করে; Gunicorn পরিবেশন করে |

artifact এর version থাকে (`1.4.0`, অথবা Git commit hash), যাতে সবসময় জানেন কোন কোড চলছে।

**2. Environment।** একই artifact কয়েকটি জায়গার ভেতর দিয়ে যায়:

```text
  dev (আপনার ল্যাপটপ)  -->  staging (শেষ যাচাইয়ের জন্য prod এর কপি)  -->  production (আসল ব্যবহারকারী)
  H2 / SQLite DB             টেস্ট ডেটা সহ PostgreSQL                       আসল ডেটা সহ PostgreSQL
  DEBUG চালু                 DEBUG বন্ধ                                     DEBUG বন্ধ, আসল domain, HTTPS
```

**3. Configuration থাকে environment এ, কোডে নয়।** ডেটাবেস URL, port, API key ও feature flag environment ভেদে বদলায়, তাই অ্যাপ চালু
হওয়ার সময় এগুলো **environment variable** থেকে পড়ে। বিখ্যাত *Twelve-Factor App* নির্দেশিকার এটি একটি নিয়ম। Spring Boot
`SPRING_DATASOURCE_URL` কে আপনা-আপনি `spring.datasource.url` এ মেলায়; Django settings `os.environ` পড়ে; Vite অ্যাপ `VITE_*`
ভেরিয়েবল পড়ে **build এর সময়** (এগুলো JavaScript এর ভেতরে গেঁথে যায়, তাই সেখানে কখনো secret রাখবেন না - bundle এর সবকিছু
সবার জন্য উন্মুক্ত)।

**4. Secret** (password, token, private key) হলো এমন configuration যা কখনো commit বা log করা যাবে না। এগুলো hosting platform, CI
secret store বা secrets manager থেকে ভেতরে দেওয়া হয়, এবং আউটপুটে কখনো এলে mask করা হয়।

## বাস্তব জীবনের উপমা

একটি রেস্তোরাঁ চেইন তার test kitchen এ (dev) রেসিপি তৈরি করে, একটি শাখার রান্নাঘরে কর্মীদের চেখে দেখার জন্য রাঁধে (staging),
তারপর গ্রাহকদের পরিবেশন করে (production)। রেসিপি কার্ডটি - অর্থাৎ artifact - সবখানে হুবহু এক। বদলায় স্থানীয় বিষয়: কোন
সরবরাহকারী মুরগি দেয়, ঠিকানা, ক্যাশ বাক্সের password। এগুলো রান্নাঘরের নোটিশ বোর্ডে লেখা থাকে (environment variable), রেসিপি
কার্ডে ছাপা থাকে না, আর ক্যাশ বাক্সের password নিশ্চয়ই সকালের ব্রিফিংয়ে (log) জোরে পড়ে শোনানো হয় না।

## কোড উদাহরণ

চালু হওয়ার এই কোডটি development এর জন্য যুক্তিসঙ্গত default সহ configuration পড়ে, যাচাই করে এবং secret mask করে একটি সারাংশ
প্রিন্ট করে:

```python
import os

DEFAULTS = {
    "APP_ENV": "dev",
    "APP_PORT": "8080",
    "APP_DB_URL": "sqlite:///dev.db",
    "APP_DB_PASSWORD": "",
    "APP_LOG_LEVEL": "DEBUG",
}
SECRET_WORDS = ("PASSWORD", "SECRET", "TOKEN")


def load_config(environ):
    config = {key: environ.get(key, default) for key, default in DEFAULTS.items()}
    errors = []
    if not config["APP_PORT"].isdigit():
        errors.append("APP_PORT must be a number")
    if config["APP_ENV"] == "prod" and not config["APP_DB_PASSWORD"]:
        errors.append("APP_DB_PASSWORD is required in prod")
    return config, errors


def safe_summary(config):
    lines = []
    for key in sorted(config):
        value = config[key]
        if any(word in key for word in SECRET_WORDS) and value:
            value = "****"
        lines.append(f"{key}={value}")
    return lines


# 1) whatever the real environment contains (probably nothing, so defaults win)
config, errors = load_config(os.environ)
print("real environment:", config["APP_ENV"], config["APP_PORT"])

# 2) a simulated production environment
prod_env = {"APP_ENV": "prod", "APP_PORT": "9000", "APP_DB_URL": "postgresql://db:5432/shop",
            "APP_DB_PASSWORD": "Xk9!pq2", "APP_LOG_LEVEL": "WARN"}
config, errors = load_config(prod_env)
print("\n".join(safe_summary(config)))
print("errors:", errors)

# 3) production with the password forgotten - fail fast at startup
config, errors = load_config({"APP_ENV": "prod"})
print("errors:", errors)
```

অ্যাপের পেছনে (সামনে) বসে একটি **reverse proxy**। React frontend ও API backend এর জন্য একটি ন্যূনতম Nginx configuration (এটি
configuration, তাই এখানে চালানো যায় না):

```nginx norun
server {
    listen 443 ssl;
    server_name shop.example.com;
    ssl_certificate     /etc/letsencrypt/live/shop.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/shop.example.com/privkey.pem;

    root /var/www/shop/dist;                  # the Vite build output
    location / {
        try_files $uri /index.html;            # let React Router handle client-side routes
    }
    location /api/ {
        proxy_pass http://127.0.0.1:8080;      # Spring Boot or Gunicorn, not exposed publicly
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
server {
    listen 80;
    server_name shop.example.com;
    return 301 https://$host$request_uri;      # force HTTPS
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `load_config` সরাসরি `os.environ` না পড়ে environment কে **প্যারামিটার** হিসেবে নেয়, তাই সাধারণ একটি dictionary দিয়ে টেস্ট
   করা সহজ - টেস্টিং মডিউলের test double এর ধারণা।
2. `environ.get(key, default)` environment এর মান থাকলে সেটি, না থাকলে development default ব্যবহার করে। environment variable
   সবসময় **স্ট্রিং**, এজন্যই port কে `isdigit()` দিয়ে যাচাই করা হয়।
3. `prod` এ password না থাকা একটি error। প্রথম গ্রাহক রিকোয়েস্টে ক্র্যাশ করার চেয়ে চালু হওয়ার সময়ই ব্যর্থ হওয়া ("fail fast")
   অনেক ভালো।
4. `safe_summary` PASSWORD, SECRET বা TOKEN আছে এমন যেকোনো key mask করে, তাই startup log কাজের এবং নিরাপদ।
5. Nginx ফাইলে proxy 443 এ certificate সহ শোনে (Let's Encrypt থেকে বিনামূল্যে, সাধারণত Certbot বা Caddy নিজে থেকে নবায়ন করে),
   static `dist/` ফোল্ডার নিজেই পরিবেশন করে এবং `/api/` পাঠায় `127.0.0.1:8080` এর অ্যাপে, যেখানে ইন্টারনেট থেকে সরাসরি পৌঁছানো
   যায় না।
6. `try_files $uri /index.html` এর জন্যই single-page app এ `/orders/42` refresh করলে কাজ করে: অজানা path পায় `index.html` আর React
   Router দায়িত্ব নেয়।
7. port-80 ব্লকটি প্রতিটি সাধারণ HTTP রিকোয়েস্টকে HTTPS এ redirect করে।

**Static hosting বনাম app server:** React `dist/` ফোল্ডারের দরকার শুধু একটি file server বা CDN (Netlify, GitHub Pages, S3 +
CloudFront, Nginx)। backend এর দরকার এমন একটি process যা সবসময় চলে - একটি VM, container platform বা PaaS (Render, Railway, Fly.io,
Heroku-ধাঁচের)। অনেক টিম দুটো আলাদা জায়গায় host করে এবং frontend কে API URL দেখিয়ে দেয়।

## আরেকটি উদাহরণ

configuration এর মান আসে **স্ট্রিং** হিসেবে, আর একই key একাধিক উৎস সেট করতে পারে। এই উদাহরণটি তিনটি স্তর (default, একটি config
ফাইল, environment variable) মেলায় এবং প্রতিটি মানকে সঠিক type এ রূপান্তর করে। environment জেতে।

```python
def to_bool(text):
    value = text.strip().lower()
    if value in ("1", "true", "yes", "on"):
        return True
    if value in ("0", "false", "no", "off"):
        return False
    raise ValueError(f"not a boolean: {text!r}")


SCHEMA = {"PORT": int, "DEBUG": to_bool, "SITE_NAME": str}


def build_config(*layers):
    merged = {}
    for name, values in layers:
        for key, raw in values.items():
            if key in SCHEMA:
                merged[key] = (raw, name)
    config = {}
    for key, convert in SCHEMA.items():
        raw, source = merged[key]
        config[key] = convert(raw)
        print(f"{key}={config[key]!r} (from {source})")
    return config


defaults = {"PORT": "8080", "DEBUG": "true", "SITE_NAME": "Shop"}
config_file = {"PORT": "8000", "SITE_NAME": "Dhaka Shop"}
environment = {"DEBUG": "False", "HOME": "/home/app"}

config = build_config(("default", defaults), ("file", config_file), ("env", environment))
print(config["PORT"] + 1, bool("False"), config["DEBUG"])
```

এখানে নতুন যা আছে:

* **Precedence** মানে স্রেফ মেলানোর ক্রম: পরের স্তর আগেরটিকে overwrite করে, তাই কোনো ফাইল না বদলেই সার্ভার একটি মান বদলাতে পারে।
* শুধু `SCHEMA` র key গুলো নেওয়া হয়, তাই `HOME` এর মতো সম্পর্কহীন environment variable উপেক্ষিত হয়।
* `bool("False")` হলো `True`, deployment এর একটি ক্লাসিক বাগ। `to_bool` শুধু পরিচিত শব্দ নেয় এবং টাইপিং ভুলে সরবে ব্যর্থ হয়।
* প্রতিটি মান কোথা থেকে এল তা প্রিন্ট করলে "port 8000 ব্যবহার করছে কেন?" প্রশ্নের উত্তর এক লাইনে পাওয়া যায়। secret এভাবে প্রিন্ট
  করবেন না।
* আউটপুট হলো `PORT=8000 (from file)`, `DEBUG=False (from env)`, `SITE_NAME='Dhaka Shop' (from file)` এবং `8001 True False`।

## সাধারণ ভুলগুলো

* **আসল password সহ `.env` বা `application-prod.yml` commit করা।** এগুলো `.gitignore` এ যোগ করুন, বদলে নকল মান সহ
  `.env.example` commit করুন।
* **`VITE_*` বা `REACT_APP_*` ভেরিয়েবলে secret রাখা।** এগুলো শেষ পর্যন্ত সেই JavaScript bundle এ থাকে যা প্রত্যেক দর্শক ডাউনলোড করে।
* **production এ `DEBUG = True`** (Django) - কেউ error ঘটালেই stack trace ও setting দেখিয়ে দেয়।
* **প্রতি environment এ নতুন করে build করা**, ফলে production এ টেস্ট না হওয়া build চলে।
* frontend এ **hard-coded `localhost:8080`**। proxy র পেছনে আপেক্ষিক `/api` path ব্যবহার করুন, অথবা API base URL এর জন্য build-time
  ভেরিয়েবল।
* **`try_files` ভুলে যাওয়া** - home পেজ কাজ করে, কিন্তু অন্য কোনো route refresh করলে 404।
* proxy র পাশাপাশি **অ্যাপের port ইন্টারনেটে খোলা রাখা**, যা HTTPS ও proxy র সব নিয়ম পাশ কাটিয়ে যায়।

## নিজে চেষ্টা করুন

দুই উদাহরণের configuration প্রোগ্রাম বদলান।

1. **আরও একটি স্তর।** শেষ স্তর হিসেবে `("cli", {"PORT": "9999"})` যোগ করুন। *প্রত্যাশিত:* `PORT=9999 (from cli)` এবং শেষ লাইন শুরু
   হয় `10000` দিয়ে।
2. **একটি বাধ্যতামূলক key।** কোথাও কোনো মান না দিয়ে `SCHEMA` তে `"DB_URL": str` যোগ করুন। যে `KeyError` আসে তার বদলে নিজের
   message দিন। *প্রত্যাশিত:* `missing configuration: DB_URL`।
3. **কড়া production।** কোড উদাহরণের `load_config` এ `APP_ENV` `prod` এবং `APP_LOG_LEVEL` `DEBUG` হলেও একটি error জানান।
   *প্রত্যাশিত:* `{"APP_ENV": "prod"}` এখন দুটি error দেয়।

configuration এর ভুলে অ্যাপ্লিকেশন চালু হওয়ার সময়ই থেমে যাওয়া উচিত, এক ঘণ্টা পরে কোনো গ্রাহককে চমকে দেওয়া নয়।

## ছোট অ্যাসাইনমেন্ট

আপনার একটি full stack প্রজেক্ট নিন এবং এক পৃষ্ঠার একটি `DEPLOY.md` লিখুন: প্রতিটি অংশের build কমান্ড ও artifact, প্রতিটি
configuration মানের একটি টেবিল - তার dev default ও production মান কোথা থেকে আসে, এবং কোনগুলো secret। প্রতিটি hard-coded URL ও
password environment variable এ সরান, `.env.example` যোগ করুন, এবং বাধ্যতামূলক secret না থাকলে backend যেন production এ চালু হতে
রাজি না হয় সেই ব্যবস্থা করুন।

## সারসংক্ষেপ

* একবার build করে version দেওয়া **artifact** (`dist/`, fat jar, Django release) বানান এবং সেই একই artifact কে dev, staging ও
  production এর ভেতর দিয়ে এগিয়ে নিন।
* environment গুলো আলাদা হয় শুধু **configuration** এ, যা আসে environment variable থেকে।
* secret কখনো Git, frontend bundle বা log এ যাবে না; বাধ্যতামূলক setting চালু হওয়ার সময় যাচাই করুন।
* static ফাইল যায় static hosting বা CDN এ; API চলে HTTPS সামলানো একটি **reverse proxy** র পেছনে থাকা app server এ।
* এরপর: চলমান deployment কে সুস্থ রাখা - health check, zero-downtime release, rollback ও log।
