---
id: fs-deployment-basics
title: "Deployment Basics: Artifacts, Environments and Configuration"
module: fs-deployment
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [fs-testing-basics]
objectives:
  - Explain what a build artifact is for a React app, a Spring Boot service and a Django project.
  - Describe dev, staging and production environments and why they should differ only in configuration.
  - Load configuration from environment variables and keep secrets out of code and logs.
  - Choose between static hosting and an application server, and explain what a reverse proxy and HTTPS do.
challenges: [fs-deployment-ch-config-precedence]
quiz:
  - type: choice
    question: What is the build artifact of a Vite + React frontend?
    options:
      - "The src/ folder with the .tsx files"
      - "A dist/ folder of static HTML, JavaScript and CSS files that any web server can serve"
      - "A running Node.js process"
      - "The package.json file"
    answer: 1
    explanation: npm run build compiles and bundles the app into static files in dist/. No Node process is needed to serve them.
  - type: choice
    question: Why should the same artifact be deployed to staging and then to production, instead of rebuilding for production?
    options:
      - "Rebuilding is not possible"
      - "So that what reaches production is exactly what was tested on staging - only the configuration differs"
      - "Because production servers cannot run a build"
      - "It saves disk space"
    answer: 1
    explanation: Build once, deploy many. A rebuild may pick up different dependency versions or code, which means production runs something nobody tested.
  - type: output
    question: The environment has no APP_PORT variable. What does this print?
    code: |
      import os
      port = int(os.environ.get("APP_PORT", "8080"))
      print(port + 1)
    answer: "8081"
    explanation: os.environ.get returns the default "8080" (a string), int() converts it, and 8080 + 1 is 8081.
  - type: choice
    question: "What does a reverse proxy such as Nginx or Caddy typically do in front of a Spring Boot or Django app?"
    options:
      - "Compiles the Java code"
      - "Terminates HTTPS, serves static files and forwards /api requests to the app server"
      - "Replaces the database"
      - "Runs the unit tests"
    answer: 1
    explanation: The proxy holds the TLS certificate, serves the built frontend directly and passes API requests to the app on an internal port.
  - type: choice
    question: A developer printed all settings at startup to debug a deployment. Which one is a problem?
    options: ["PORT=8080", "LOG_LEVEL=INFO", "DB_PASSWORD=Xk9!pq2", "APP_ENV=staging"]
    answer: 2
    explanation: Logs are copied to many systems and read by many people. Secrets must be masked (DB_PASSWORD=****) or not logged at all.
  - type: output
    question: A flag is read from the environment. What does this print?
    code: |
      value = "false"
      print(bool(value), value.strip().lower() in ("1", "true", "yes"))
    answer: "True False"
    explanation: Any non-empty string is truthy, so bool("false") is True. Environment values are strings and must be compared with the accepted words.
  - type: choice
    question: A teammate puts the payment provider's secret key in `VITE_PAYMENT_SECRET` and adds `.env` to .gitignore. Is the key safe?
    options:
      - "Yes, because .env is not committed"
      - "No, VITE_ variables are written into the JavaScript bundle that every visitor downloads"
      - "Yes, because Vite encrypts environment variables"
      - "No, only because the variable name is too long"
    answer: 1
    explanation: Keeping it out of Git does not keep it out of the build output. A secret key belongs on the backend, which calls the provider itself.
exercise:
  prompt: >
    Many projects keep local settings in a `.env` file. Complete `parse_env(text)` so that it ignores blank lines and
    lines starting with `#`, splits each other line on the FIRST `=`, strips spaces around key and value, and removes
    one pair of surrounding double quotes from the value. The program must print the four lines shown.
  language: python
  starter: |
    def parse_env(text):
        result = {}
        for line in text.splitlines():
            key, value = line.split("=")
            result[key] = value
        return result


    sample = """
    # local development settings
    APP_ENV = dev
    DB_URL=postgresql://localhost:5432/shop?sslmode=disable
    GREETING="Hello, Dhaka"

    """
    config = parse_env(sample)
    for key in sorted(config):
        print(f"{key}={config[key]}")
    print(len(config), "keys")
  expectedOutput: |
    APP_ENV=dev
    DB_URL=postgresql://localhost:5432/shop?sslmode=disable
    GREETING=Hello, Dhaka
    3 keys
  hint: "Use line.strip() first and skip empty or # lines. line.split('=', 1) splits only on the first '='. For quotes: if value starts and ends with a double quote, take value[1:-1]."
  solution: |
    def parse_env(text):
        result = {}
        for line in text.splitlines():
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            key, value = line.split("=", 1)
            key, value = key.strip(), value.strip()
            if len(value) >= 2 and value.startswith('"') and value.endswith('"'):
                value = value[1:-1]
            result[key] = value
        return result


    sample = """
    # local development settings
    APP_ENV = dev
    DB_URL=postgresql://localhost:5432/shop?sslmode=disable
    GREETING="Hello, Dhaka"

    """
    config = parse_env(sample)
    for key in sorted(config):
        print(f"{key}={config[key]}")
    print(len(config), "keys")
---

## Why it matters

An application that only runs on your laptop helps nobody. **Deployment** is everything between "the tests pass"
and "real users open the URL": building the code into something runnable, putting it on a server, giving it the
right settings for that server, and making it reachable over HTTPS. A portfolio project with a live link is worth far
more to a recruiter than a repository they have to clone, and "how would you deploy this?" is a standard interview
question for full stack roles.

## The simple explanation

Deployment rests on four ideas.

**1. Build artifacts.** You do not copy your source folder to the server. A build step turns source code into an
*artifact* - a ready-to-run package:

| Stack | Build command | Artifact |
|---|---|---|
| Vite + React | `npm run build` | `dist/` - static `index.html`, JS and CSS files |
| Spring Boot | `mvn package` | `target/app-1.4.0.jar` - an executable "fat" jar with an embedded Tomcat |
| Django | (no compile step) | the code plus installed requirements; `collectstatic` gathers static files; served by Gunicorn |

Artifacts are versioned (`1.4.0`, or the Git commit hash) so you always know which code is running.

**2. Environments.** The same artifact moves through several places:

```text
  dev (your laptop)  -->  staging (a copy of prod, for final checks)  -->  production (real users)
  H2 / SQLite DB          PostgreSQL with test data                       PostgreSQL with real data
  DEBUG on                DEBUG off                                       DEBUG off, real domain, HTTPS
```

**3. Configuration lives in the environment, not in the code.** Database URLs, ports, API keys and feature flags
change between environments, so the app reads them from **environment variables** at startup. This is one rule of
the well-known *Twelve-Factor App* guidelines. Spring Boot maps `SPRING_DATASOURCE_URL` onto
`spring.datasource.url` automatically; Django settings read `os.environ`; a Vite app reads `VITE_*` variables
**at build time** (they are baked into the JavaScript, so never put secrets there - everything in the bundle is
public).

**4. Secrets** (passwords, tokens, private keys) are configuration that must never be committed or logged. They are
injected by the hosting platform, a CI secret store or a secrets manager, and masked if they ever appear in output.

## Real-world analogy

A restaurant chain develops a recipe in its test kitchen (dev), cooks it for staff tasting in a branch kitchen
(staging), then serves it to customers (production). The recipe card - the artifact - is identical everywhere. What
changes is local: which supplier delivers the chicken, the address, the till password. Those are written on the
kitchen's notice board (environment variables), not printed on the recipe card, and the till password is certainly
not read aloud at the morning briefing (the logs).

## Code example

This startup code reads configuration with sensible defaults for development, validates it, and prints a summary
with secrets masked:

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

Behind the app sits a **reverse proxy**. A minimal Nginx configuration for a React frontend plus an API backend
(configuration, so not runnable here):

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

## Step-by-step walkthrough

1. `load_config` takes the environment as a **parameter** instead of reading `os.environ` directly, so it is easy to
   test with a plain dictionary - the test-double idea from the testing module.
2. `environ.get(key, default)` uses the environment value when present and the development default otherwise.
   Environment variables are always **strings**, which is why the port is validated with `isdigit()`.
3. In `prod`, a missing password is an error. Failing at startup ("fail fast") is far better than starting and
   crashing on the first customer request.
4. `safe_summary` masks any key containing PASSWORD, SECRET or TOKEN, so the startup log is useful and safe.
5. In the Nginx file, the proxy listens on 443 with a certificate (free from Let's Encrypt, usually renewed
   automatically by Certbot or by Caddy), serves the static `dist/` folder itself and forwards `/api/` to the app on
   `127.0.0.1:8080`, which the internet cannot reach directly.
6. `try_files $uri /index.html` is what makes refreshing `/orders/42` work in a single-page app: unknown paths get
   `index.html` and React Router takes over.
7. The port-80 block redirects every plain HTTP request to HTTPS.

**Static hosting vs an app server:** the React `dist/` folder needs only a file server or CDN (Netlify, GitHub Pages,
S3 + CloudFront, Nginx). The backend needs a process that runs continuously - a VM, a container platform or a PaaS
(Render, Railway, Fly.io, Heroku-style). Many teams host the two separately and point the frontend at the API URL.

## Another worked example

Configuration values arrive as **strings**, and several sources can set the same key. This example merges three
layers (defaults, a config file, environment variables) and converts each value to a proper type. The environment
wins.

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

What is new here:

* **Precedence** is just the order of merging: a later layer overwrites an earlier one, so a server can change one
  value without editing any file.
* Only keys in `SCHEMA` are taken, so unrelated environment variables such as `HOME` are ignored.
* `bool("False")` is `True`, a classic deployment bug. `to_bool` accepts only known words and fails loudly on a typo.
* Printing where each value came from makes "why is it using port 8000?" a one-line answer. Do not print secrets
  this way.
* The output is `PORT=8000 (from file)`, `DEBUG=False (from env)`, `SITE_NAME='Dhaka Shop' (from file)` and
  `8001 True False`.

## Common mistakes

* **Committing `.env` or `application-prod.yml` with real passwords.** Add them to `.gitignore`, commit an
  `.env.example` with fake values instead.
* **Secrets in `VITE_*` or `REACT_APP_*` variables.** They end up in the JavaScript bundle that every visitor
  downloads.
* **`DEBUG = True` in production** (Django) - it shows stack traces and settings to anyone who triggers an error.
* **Rebuilding per environment**, so production runs an untested build.
* **Hard-coded `localhost:8080`** in the frontend. Use a relative `/api` path behind the proxy, or a build-time
  variable for the API base URL.
* **Forgetting `try_files`** - the home page works but refreshing any other route returns 404.
* **Exposing the app port to the internet** next to the proxy, which bypasses HTTPS and any rules the proxy enforces.

## Try it yourself

Change the configuration programs from the two examples.

1. **One more layer.** Add `("cli", {"PORT": "9999"})` as the last layer. *Expected:* `PORT=9999 (from cli)` and
   the last line starts with `10000`.
2. **A required key.** Add `"DB_URL": str` to `SCHEMA` without giving it a value anywhere. Replace the resulting
   `KeyError` with your own message. *Expected:* `missing configuration: DB_URL`.
3. **Stricter production.** In `load_config` from the code example, also report an error when `APP_ENV` is `prod`
   and `APP_LOG_LEVEL` is `DEBUG`. *Expected:* `{"APP_ENV": "prod"}` now produces two errors.

A configuration mistake should stop the application at startup, not surprise a customer an hour later.

## Mini assignment

Take a full stack project of yours and write a one-page `DEPLOY.md`: the build command and artifact for each part,
a table of every configuration value with its dev default and where the production value comes from, and which of
them are secrets. Move every hard-coded URL and password into environment variables, add `.env.example`, and make
the backend refuse to start in production when a required secret is missing.

## Summary

* Build once into a versioned **artifact** (`dist/`, a fat jar, a Django release) and promote that same artifact
  through dev, staging and production.
* Environments differ only by **configuration**, which comes from environment variables.
* Secrets never go into Git, the frontend bundle or logs; validate required settings at startup.
* Static files go to static hosting or a CDN; the API runs on an app server behind a **reverse proxy** that handles
  HTTPS.
* Next: keeping a running deployment healthy - health checks, zero-downtime releases, rollback and logs.
