---
id: dj-static
title: "Static Files: CSS, JavaScript and Images"
module: dj-static
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [dj-middleware]
objectives:
  - Place app and project static files where Django's finders look for them.
  - Link static files from templates with {% load static %} and {% static %}.
  - Explain what collectstatic does and why STATIC_ROOT exists.
  - Understand cache busting with ManifestStaticFilesStorage and the STORAGES setting.
challenges: [dj-static-ch-static-root]
quiz:
  - type: choice
    question: Where should the Campus Events app keep its stylesheet so it cannot clash with another app's file of the same name?
    options:
      - "events/static/site.css"
      - "events/static/events/css/site.css"
      - "campus/settings/static/site.css"
      - "staticfiles/events/site.css"
    answer: 1
    explanation: Like templates, all apps' static folders are merged into one namespace, so the extra events/ folder keeps names unique. staticfiles/ is the collectstatic output and must not be edited by hand.
  - type: choice
    question: What does python manage.py collectstatic do?
    options:
      - "Compresses images in place"
      - "Copies every static file found by the finders into STATIC_ROOT, so a web server can serve them from one folder"
      - "Uploads files to a CDN automatically"
      - "Starts a static file server on port 8000"
    answer: 1
    explanation: In production Django should not serve CSS and JS itself. collectstatic gathers them into one directory for nginx, WhiteNoise or a CDN.
  - type: output
    question: What does this print?
    code: |
      import os
      root, ext = os.path.splitext("events/css/site.css")
      print(root + ".abc123" + ext)
    answer: "events/css/site.abc123.css"
    explanation: splitext splits off the last extension. Manifest storage inserts the content hash between the name and the extension the same way.
  - type: choice
    question: Why do hashed file names like site.79c4bf4b954b.css help?
    options:
      - "They make files smaller"
      - "Browsers can cache the file for a year; when the content changes, the name changes, so users get the new version"
      - "They hide the CSS from users"
      - "Django requires them in DEBUG mode"
    answer: 1
    explanation: The hash depends on the content. Same content, same URL (cached); new content, new URL (downloaded fresh). This is called cache busting.
  - type: output
    question: What does this print?
    code: |
      sources = [{"a.css": "project"}, {"a.css": "app", "b.js": "app"}]
      collected = {}
      for files in sources:
          for path, origin in files.items():
              collected.setdefault(path, origin)
      print(collected["a.css"], collected["b.js"], len(collected))
    answer: "project app 2"
    explanation: setdefault only stores a path the first time, so the project file wins over the app file with the same path, just as the first source found wins in collectstatic.
  - type: choice
    question: A deployed page has no CSS. DEBUG is False and the server runs, but collectstatic was skipped in this deploy. What is the right fix?
    options:
      - "Set DEBUG = True in production"
      - "Run collectstatic as part of the deploy and let WhiteNoise or nginx serve STATIC_ROOT"
      - "Move the CSS into MEDIA_ROOT"
      - "Write /static/... by hand in the templates"
    answer: 1
    explanation: With DEBUG False, Django does not serve static files itself. They must be collected into STATIC_ROOT and served by a web server or WhiteNoise. Turning DEBUG on leaks internal details to visitors.
exercise:
  prompt: >
    Implement `hashed_name(path, content)` like ManifestStaticFilesStorage: take the MD5 hex digest of the content,
    keep the first 12 characters, and insert it before the extension, e.g. `events/css/site.css` becomes
    `events/css/site.<12 hex chars>.css`. Notice in the output that identical content gives the same hash and an edit
    gives a new one.
  language: python
  starter: |
    import hashlib
    import os

    FILES = {
        "events/css/site.css": "body { color: #10b981; }",
        "events/js/app.js": "console.log('campus');",
        "events/css/print.css": "body { color: #10b981; }",
    }

    def hashed_name(path, content):
        # TODO: insert the first 12 hex characters of the MD5 of content before the extension
        return path

    for path, content in FILES.items():
        print(path, "->", hashed_name(path, content))
    FILES["events/css/site.css"] = "body { color: #f97316; }"
    print("after edit:", hashed_name("events/css/site.css", FILES["events/css/site.css"]))
  expectedOutput: |
    events/css/site.css -> events/css/site.79c4bf4b954b.css
    events/js/app.js -> events/js/app.09c2491037c5.js
    events/css/print.css -> events/css/print.79c4bf4b954b.css
    after edit: events/css/site.3e35aa2c49ec.css
  hint: root, ext = os.path.splitext(path); digest = hashlib.md5(content.encode()).hexdigest()[:12]; return f"{root}.{digest}{ext}".
  solution: |
    import hashlib
    import os

    FILES = {
        "events/css/site.css": "body { color: #10b981; }",
        "events/js/app.js": "console.log('campus');",
        "events/css/print.css": "body { color: #10b981; }",
    }

    def hashed_name(path, content):
        root, ext = os.path.splitext(path)
        digest = hashlib.md5(content.encode()).hexdigest()[:12]
        return f"{root}.{digest}{ext}"

    for path, content in FILES.items():
        print(path, "->", hashed_name(path, content))
    FILES["events/css/site.css"] = "body { color: #f97316; }"
    print("after edit:", hashed_name("events/css/site.css", FILES["events/css/site.css"]))
---

## Why it matters

So far Campus Events is plain black-on-white HTML. Real sites need stylesheets, JavaScript, fonts, icons and a
logo. These files never change per request - every visitor gets the same `site.css` - so they are called
**static files**. Django handles them very differently in development and in production, and the mismatch is a
classic source of "it worked on my laptop, but on the server the page has no CSS" incidents. Understanding the
three settings involved, and the one command that connects them, prevents that.

## The simple explanation

Static files are files your **developers** ship with the code. (Files your **users** upload - posters, avatars -
are *media*, covered in the next lesson.) Three settings matter:

| Setting | Meaning | Campus Events value |
|---|---|---|
| `STATIC_URL` | URL prefix used in the browser | `"static/"` |
| `STATICFILES_DIRS` | extra folders with project-wide static files | `[BASE_DIR / "static"]` |
| `STATIC_ROOT` | the single folder `collectstatic` copies everything into | `BASE_DIR / "staticfiles"` |

Django *finds* static files in two kinds of places: each folder in `STATICFILES_DIRS`, then the `static/` folder
of each app in `INSTALLED_APPS` (in that order). The first file found for a given path wins.

* **Development** (`DEBUG = True`, `django.contrib.staticfiles` installed): `runserver` serves files straight from
  those folders. No copying needed.
* **Production**: you run `python manage.py collectstatic`, which copies everything into `STATIC_ROOT`, and a fast
  server (nginx, WhiteNoise, a CDN) serves that folder.

In templates you never hard-code `/static/...`; you write `{% static 'events/css/site.css' %}` so the prefix -
and, in production, the hashed file name - can change without touching HTML.

## Real-world analogy

Think of a campus print shop preparing a festival booklet. During drafting, each club keeps its own pages in its
own office, and the editor walks around to read them (development: Django finds files in each app). Before
printing, every page is collected into one box at the print shop (`collectstatic` into `STATIC_ROOT`), because
the printer cannot run around campus. If two clubs hand in a page with the same number, only the first one is put
in the box - which is why clubs label their pages with their club name (the `events/` namespace folder).

## Code example

Project layout:

```text
campus/
├── manage.py
├── static/                     <- STATICFILES_DIRS: project-wide files
│   └── img/logo.svg
├── events/
│   └── static/
│       └── events/             <- namespace folder = app name
│           ├── css/site.css
│           └── js/app.js
└── staticfiles/                <- STATIC_ROOT: created by collectstatic, never edit, add to .gitignore
```

```python norun
# campus/settings.py
STATIC_URL = "static/"
STATICFILES_DIRS = [BASE_DIR / "static"]
STATIC_ROOT = BASE_DIR / "staticfiles"

# Production: hashed names for cache busting (STORAGES replaced STATICFILES_STORAGE, removed in 5.1)
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.ManifestStaticFilesStorage"},
}
```

```html
<!-- templates/base.html -->
{% load static %}
<!doctype html>
<html>
<head>
  <link rel="stylesheet" href="{% static 'events/css/site.css' %}">
</head>
<body>
  <img src="{% static 'img/logo.svg' %}" alt="Campus Events">
  {% block content %}{% endblock %}
  <script src="{% static 'events/js/app.js' %}"></script>
</body>
</html>
```

```bash
python manage.py findstatic events/css/site.css   # which folder would this come from?
python manage.py collectstatic --noinput          # copy everything into STATIC_ROOT
```

What `collectstatic` does, as runnable Python:

```python
STATIC_ROOT = "staticfiles"
STATICFILES_DIRS = [("static", {"img/logo.svg": "<svg/>", "events/css/site.css": "/* project override */"})]
APP_STATIC = [
    ("events", {"events/css/site.css": "/* app version */", "events/js/app.js": "console.log(1);"}),
    ("django.contrib.admin", {"admin/css/base.css": "/* admin */"}),
]

collected = {}
for source, files in STATICFILES_DIRS + APP_STATIC:
    for path, content in files.items():
        if path in collected:
            print(f"Found another file with the destination path '{path}' in {source}. It will be ignored.")
            continue
        collected[path] = (source, content)

print(f"{len(collected)} static files copied to '{STATIC_ROOT}'.")
for path, (source, content) in sorted(collected.items()):
    print(f"  /static/{path}  <- {source}: {content}")
```

## Step-by-step walkthrough

1. Sources are searched in order: `STATICFILES_DIRS` first, then app `static/` folders in `INSTALLED_APPS`
   order. The project's `events/css/site.css` therefore beats the app's file with the same path - a handy way to
   override a third-party app's CSS, and a confusing bug when it happens by accident.
2. Duplicates are skipped with a message (real `collectstatic` prints a similar warning when run with
   `--verbosity 2`, and `findstatic` lists all candidates).
3. Every collected file ends up under one root, and its URL is `STATIC_URL + path`. That is all
   `{% static %}` computes in development.
4. With `ManifestStaticFilesStorage`, `collectstatic` also writes copies such as `site.79c4bf4b954b.css` plus a
   `staticfiles.json` manifest mapping original to hashed names; `{% static %}` then outputs the hashed URL.
   The exercise builds that hashed name.
5. Because a hashed URL changes whenever the content changes, the server can tell browsers to cache static files
   for a very long time.
6. In production with `DEBUG = False`, `runserver` no longer serves static files. A common, simple setup is the
   WhiteNoise package (a middleware placed right after `SecurityMiddleware`) or nginx serving `STATIC_ROOT`.

## Another worked example

A teammate added a `events/img/banner.png` to the stylesheet with `url(...)`, but never committed the image. With
manifest storage the deploy should fail loudly instead of shipping a broken page. This script imitates that check.

```python
import re

STATIC_FILES = {
    "events/css/site.css": "body { background: url('../img/banner.png'); } h1 { background: url('../img/star.svg'); }",
    "events/img/star.svg": "<svg/>",
}

def resolve(css_path, reference):
    parts = css_path.split("/")[:-1]
    for piece in reference.split("/"):
        if piece == "..":
            parts.pop()
        else:
            parts.append(piece)
    return "/".join(parts)

missing = []
for path, content in STATIC_FILES.items():
    if not path.endswith(".css"):
        continue
    for reference in re.findall(r"url\('([^']+)'\)", content):
        target = resolve(path, reference)
        status = "ok" if target in STATIC_FILES else "MISSING"
        print(f"{reference} -> {target}: {status}")
        if status == "MISSING":
            missing.append(target)

print("collectstatic fails" if missing else "collectstatic succeeds")
```

What is new here:

* References inside CSS are relative to the CSS file's folder, so `..` must be resolved before looking the file up.
* Manifest storage rewrites those `url(...)` references to hashed names, which is why every target must exist.
* A failed build at deploy time is much cheaper than a broken page seen by users.
* The output is `../img/banner.png -> events/img/banner.png: MISSING`, then
  `../img/star.svg -> events/img/star.svg: ok`, then `collectstatic fails`.

## Common mistakes

* **Running collectstatic without `STATIC_ROOT`.** It stops with *ImproperlyConfigured: You're using the
  staticfiles app without having set the STATIC_ROOT setting to a filesystem path.*
* **Forgetting `{% load static %}`.** Every template that uses `{% static %}` must load it, including child
  templates - it is not inherited from `base.html`. The error is *Invalid block tag ... 'static'*.
* **Putting `STATIC_ROOT` inside `STATICFILES_DIRS`.** Django refuses (*The STATICFILES_DIRS setting should not
  contain the STATIC_ROOT setting*), because collecting would copy files into one of its own sources.
* **Missing files with manifest storage.** If CSS references an image that does not exist, `collectstatic` fails
  and, with `DEBUG = False`, `{% static %}` raises *Missing staticfiles manifest entry*. Run `collectstatic` as
  part of every deploy.
* **Committing `staticfiles/` to git.** It is build output; add it to `.gitignore`.

## Try it yourself

Do these three drills with a small script or your own Campus Events project.

1. Add `events/img/banner.png` to the `STATIC_FILES` dictionary of the worked example and run it again.
   *Expected:* both references are `ok` and the last line is `collectstatic succeeds`.
2. In the runnable `collectstatic` code, give the `events` app a file `img/logo.svg`.
   *Expected:* one more "Found another file" message, and `img/logo.svg` is still taken from `static`.
3. With your project, run `python manage.py findstatic --verbosity 2 admin/css/base.css`.
   *Expected:* it prints the path of the file inside the installed `django.contrib.admin` package and the folders
   it searched.

Predict each result before you run it; a wrong prediction shows exactly which rule to re-read.

## Mini assignment

Create `events/static/events/css/site.css` with a few rules, link it from `base.html` and confirm it loads with
`runserver`. Use `findstatic` to see where it comes from. Then set `STATIC_ROOT`, run `collectstatic` and look
inside `staticfiles/` - you will find the admin's CSS there too. Finally enable `ManifestStaticFilesStorage`,
collect again, set `DEBUG = False` temporarily (with `ALLOWED_HOSTS = ["localhost", "127.0.0.1"]`) and view the
page source: which URL does `{% static %}` produce now?

## Summary

* Static files are shipped by developers; media files are uploaded by users.
* Keep app files in `<app>/static/<app>/...` and project files in a `STATICFILES_DIRS` folder.
* Link them with `{% load static %}` and `{% static 'path' %}`, never hard-coded URLs.
* `collectstatic` copies everything into `STATIC_ROOT` for production; manifest storage adds content hashes.
* Next: media uploads - files your users send, like event posters.
