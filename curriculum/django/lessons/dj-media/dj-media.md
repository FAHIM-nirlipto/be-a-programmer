---
id: dj-media
title: "Media Uploads: Event Posters"
module: dj-media
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [dj-static]
objectives:
  - Tell media files (uploaded by users) apart from static files (shipped by developers).
  - Configure MEDIA_ROOT and MEDIA_URL and serve uploads in development.
  - Add an ImageField with upload_to and handle request.FILES in a form view.
  - Validate uploads by extension and size, and know why user files are untrusted.
challenges: [dj-media-ch-upload-path]
quiz:
  - type: choice
    question: An HTML form uploads a poster but request.FILES is always empty. What is the most likely cause?
    options:
      - "MEDIA_URL is wrong"
      - "The <form> tag is missing enctype=\"multipart/form-data\""
      - "Pillow is not installed"
      - "The view uses POST instead of GET"
    answer: 1
    explanation: Without multipart encoding the browser sends only the file name as text, never the file content.
  - type: choice
    question: What is the difference between MEDIA_ROOT and MEDIA_URL?
    options:
      - "They are the same thing"
      - "MEDIA_ROOT is the folder on disk where files are saved; MEDIA_URL is the URL prefix browsers use to fetch them"
      - "MEDIA_ROOT is for images and MEDIA_URL for videos"
      - "MEDIA_URL is where collectstatic copies files"
    answer: 1
    explanation: The database stores only the relative name (posters/2026/11/ai.png); .path joins it with MEDIA_ROOT and .url with MEDIA_URL.
  - type: output
    question: What does this print?
    code: |
      from datetime import datetime
      print(datetime(2026, 11, 19).strftime("posters/%Y/%m/"))
    answer: "posters/2026/11/"
    explanation: upload_to strings are passed through strftime, so %Y and %m become the upload year and zero-padded month.
  - type: output
    question: What does this print?
    code: |
      import re
      name = " my poster (final).png ".strip().replace(" ", "_")
      print(re.sub(r"(?u)[^-\w.]", "", name))
    answer: "my_poster_final.png"
    explanation: This is what Django's get_valid_filename does - spaces become underscores and anything other than letters, digits, -, _ and . is removed.
  - type: output
    question: What does this print?
    code: |
      name = "Report.FINAL.PDF"
      ext = name.rsplit(".", 1)[1].lower() if "." in name else ""
      print(ext, ext in {"jpg", "png"})
    answer: "pdf False"
    explanation: Only the text after the last dot is the extension, and lower() makes the comparison case-insensitive. pdf is not in the allowed set.
  - type: choice
    question: An organiser replaces an event's poster with a new one. What happens to the old file by default?
    options:
      - "Django deletes it at once"
      - "It stays in storage until your own code or a cleanup job removes it"
      - "It is moved into STATIC_ROOT"
      - "It is overwritten even if the new file has another name"
    answer: 1
    explanation: Django does not delete old files when a FileField changes or a row is deleted. You clean up deliberately, so that a file another row still uses is not lost.
exercise:
  prompt: >
    Write `validate_upload(name, size)`. Check the extension first: it is the text after the last dot, compared
    case-insensitively with ALLOWED; a name without a dot has the extension "". If it is not allowed return
    `rejected: extension '<ext>' not allowed`. Then, if size is larger than MAX_BYTES, return
    `rejected: file too large (<size in MB with one decimal> MB > 2 MB)`. Otherwise return `ok`.
  language: python
  starter: |
    ALLOWED = {"jpg", "jpeg", "png", "webp"}
    MAX_BYTES = 2 * 1024 * 1024

    def validate_upload(name, size):
        # TODO: check the extension, then the size
        return "ok"

    UPLOADS = [("poster.JPG", 500_000), ("party.gif", 1_000), ("huge.png", 3 * 1024 * 1024),
               ("noext", 10), ("evil.png.exe", 100)]
    for name, size in UPLOADS:
        print(name, validate_upload(name, size))
  expectedOutput: |
    poster.JPG ok
    party.gif rejected: extension 'gif' not allowed
    huge.png rejected: file too large (3.0 MB > 2 MB)
    noext rejected: extension '' not allowed
    evil.png.exe rejected: extension 'exe' not allowed
  hint: ext = name.rsplit(".", 1)[1].lower() if "." in name else "". Format the size with f"{size / 1024 / 1024:.1f}".
  solution: |
    ALLOWED = {"jpg", "jpeg", "png", "webp"}
    MAX_BYTES = 2 * 1024 * 1024

    def validate_upload(name, size):
        ext = name.rsplit(".", 1)[1].lower() if "." in name else ""
        if ext not in ALLOWED:
            return f"rejected: extension '{ext}' not allowed"
        if size > MAX_BYTES:
            return f"rejected: file too large ({size / 1024 / 1024:.1f} MB > 2 MB)"
        return "ok"

    UPLOADS = [("poster.JPG", 500_000), ("party.gif", 1_000), ("huge.png", 3 * 1024 * 1024),
               ("noext", 10), ("evil.png.exe", 100)]
    for name, size in UPLOADS:
        print(name, validate_upload(name, size))
---

## Why it matters

Organisers want a poster on every Campus Events page. Unlike `site.css`, posters are not written by developers:
**users upload them while the site is running**. Django calls these **media files**. They bring new questions:
where are they stored, how does the browser fetch them, what happens when two people upload `poster.png`, and how
do you stop someone uploading a 2 GB video or a script disguised as an image? Uploads are one of the most
abused entry points of any website, so handling them carefully is a professional must.

## The simple explanation

* **Static files**: part of your code, collected at deploy time (previous lesson).
* **Media files**: created by users at run time, stored by a **storage** backend - the local disk by default,
  often S3-compatible object storage in production.

Two settings:

| Setting | Meaning | Campus Events value |
|---|---|---|
| `MEDIA_ROOT` | folder on disk where uploads are saved | `BASE_DIR / "media"` |
| `MEDIA_URL` | URL prefix for those files | `"media/"` |

A `FileField` or `ImageField` stores only a **relative file name** in the database, such as
`posters/2026/11/ai_meetup.png`. The file itself lives in storage. `event.poster.url` gives
`/media/posters/2026/11/ai_meetup.png`; `event.poster.path` gives the full disk path.

`upload_to` decides the folder. It can be a string - `"posters/%Y/%m/"` is passed through `strftime` - or a
function `upload_to(instance, filename)` that returns the full relative path. `ImageField` additionally checks that
the file really is an image and needs the **Pillow** package (`python -m pip install Pillow`).

## Real-world analogy

The campus notice board is a good model. The board's frame and printed header were installed by the university
(static). The flyers are pinned up by students during the term (media). The caretaker files every flyer in a
cabinet drawer labelled by year and month (`upload_to`), writes the drawer location on an index card (the
database column), and refuses flyers that are too big for the board or that are not actually flyers (validation).
If two students bring a flyer called "party", the caretaker adds a mark so neither replaces the other.

## Code example

```python norun
# campus/settings.py
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

# campus/urls.py - development only: let runserver serve uploaded files
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # ... admin/, events/, accounts/ ...
]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
```

```python norun
# events/models.py
from django.core.validators import FileExtensionValidator

class Event(models.Model):
    # ... existing fields ...
    poster = models.ImageField(
        upload_to="posters/%Y/%m/",
        blank=True,
        validators=[FileExtensionValidator(["jpg", "jpeg", "png", "webp"])],
    )

# events/forms.py
class EventForm(forms.ModelForm):
    class Meta:
        model = Event
        fields = ["title", "slug", "description", "venue", "starts_at", "capacity", "poster"]

    def clean_poster(self):
        poster = self.cleaned_data.get("poster")
        if poster and poster.size > 2 * 1024 * 1024:
            raise forms.ValidationError("The poster must be 2 MB or smaller.")
        return poster

# events/views.py
@login_required
def event_create(request):
    form = EventForm(request.POST or None, request.FILES or None)
    if request.method == "POST" and form.is_valid():
        event = form.save(commit=False)
        event.organizer = request.user
        event.save()
        return redirect("events:detail", slug=event.slug)
    return render(request, "events/event_form.html", {"form": form})
```

```html
<!-- events/templates/events/event_form.html -->
<form method="post" enctype="multipart/form-data">
  {% csrf_token %}
  {{ form.as_p }}
  <button type="submit">Save</button>
</form>

<!-- event_detail.html -->
{% if event.poster %}<img src="{{ event.poster.url }}" alt="Poster for {{ event.title }}">{% endif %}
```

After adding the field run `python manage.py makemigrations events` and `python manage.py migrate`.

How the stored name is built - runnable:

```python
import re
from datetime import datetime

def get_valid_filename(name):
    name = str(name).strip().replace(" ", "_")
    return re.sub(r"(?u)[^-\w.]", "", name)

def build_upload_path(upload_to, filename, now, existing):
    folder = now.strftime(upload_to)
    path = folder + get_valid_filename(filename)
    counter = 1
    while path in existing:                       # Django appends a random suffix instead
        stem, dot, ext = path.rpartition(".")
        path = f"{stem.split('__')[0]}__{counter}.{ext}"
        counter += 1
    existing.add(path)
    return path

stored = set()
now = datetime(2026, 11, 19, 10, 30)
for name in ["AI Meetup poster.png", "AI Meetup poster.png", "../../etc/passwd.png", "café night!.jpg"]:
    print(build_upload_path("posters/%Y/%m/", name, now, stored))
print("MEDIA_URL + name =", "/media/" + sorted(stored)[0])
```

## Step-by-step walkthrough

1. `strftime("posters/%Y/%m/")` turns the `upload_to` string into `posters/2026/11/`, so one folder never collects
   millions of files.
2. `get_valid_filename` replaces spaces with underscores and strips everything except letters, digits, `-`, `_`
   and `.`. Note that `\w` is Unicode-aware, so `café` survives while `!` is dropped.
3. The path-traversal attempt `../../etc/passwd.png` loses its slashes and becomes a harmless file name. Django
   goes further: it uses only the base name of the uploaded file and its storage refuses paths outside
   `MEDIA_ROOT`.
4. The second identical upload gets a different name. Django's `FileSystemStorage` keeps the first file and adds
   an underscore plus seven random characters to the new one, e.g. `AI_Meetup_poster_x8Kd2Qa.png`.
5. In the view, uploaded files arrive in `request.FILES`, not `request.POST`, which is why the form receives both.
   `request.FILES or None` keeps an unbound form on GET.
6. `clean_poster` and `FileExtensionValidator` reject bad files before anything is saved. The exercise writes the
   same checks in plain Python.

## Another worked example

Campus Events also lets organisers attach a PDF schedule. A file called `schedule.pdf` may really be anything, so
besides the extension and the size we check the first bytes of the file, called its **magic number**.

```python
MAX_BYTES = 1024 * 1024
SIGNATURES = {"pdf": b"%PDF-", "png": b"\x89PNG"}

def check_attachment(name, content):
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if ext not in SIGNATURES:
        return "rejected: type"
    if len(content) > MAX_BYTES:
        return "rejected: size"
    if not content.startswith(SIGNATURES[ext]):
        return "rejected: content does not match extension"
    return "ok"

uploads = [
    ("schedule.pdf", b"%PDF-1.7 ..."),
    ("schedule.pdf", b"<script>alert(1)</script>"),
    ("notes.txt", b"hello"),
    ("big.pdf", b"%PDF-" + b"0" * MAX_BYTES),
]
for name, content in uploads:
    print(f"{name}: {check_attachment(name, content)}")
```

What is new here:

* The check looks at the file's content, which a simple rename cannot fake.
* The order is cheap first: extension, then size, then content.
* A matching signature does not prove a file is safe. It is one more layer, not the only one.
* The output is `schedule.pdf: ok`, then `schedule.pdf: rejected: content does not match extension`, then
  `notes.txt: rejected: type`, then `big.pdf: rejected: size`.

## Common mistakes

* **Missing `enctype="multipart/form-data"`.** The form validates as if no file was chosen.
* **Passing only `request.POST` to the form.** `EventForm(request.POST)` never sees the file; pass `request.FILES`.
* **Serving media with `static()` in production.** That helper only works when `DEBUG = True`. In production, let
  nginx or object storage serve `MEDIA_ROOT`, ideally from a separate domain.
* **Trusting the file name or content type.** Both are chosen by the client. Validate extension and size, let
  `ImageField` verify the image, and never execute or include uploaded files.
* **Expecting deleted rows to delete files.** Deleting an `Event` or replacing its poster leaves the old file on
  disk. Clean up deliberately (a periodic job or explicit `poster.delete(save=False)`).
* **Using `{{ event.poster.url }}` when there is no file** - it raises *The 'poster' attribute has no file
  associated with it*. Wrap it in `{% if event.poster %}`.

## Try it yourself

Use the functions from this lesson in a plain Python file.

1. Call `get_valid_filename("  my  CV (v2).pdf ")`.
   *Expected:* `my__CV_v2.pdf` (two underscores, because there were two spaces).
2. Add `"jpg": b"\xff\xd8\xff"` to `SIGNATURES` and check `("a.JPG", b"\xff\xd8\xff\xe0")`.
   *Expected:* `a.JPG: ok`.
3. Write `poster_path(slug, filename)` that returns `posters/<slug>/<cleaned filename>` and call it with
   `("ai-meetup", "final poster.png")`.
   *Expected:* `posters/ai-meetup/final_poster.png`.

Try to break your own validator with strange names before an attacker does.

## Mini assignment

Install Pillow, add the `poster` field with `upload_to="posters/%Y/%m/"`, migrate, and upload two posters with the
same name through your create form. Look inside `media/posters/` to see how Django renamed the second one. Then
replace the string with a function `poster_path(instance, filename)` that stores files as
`posters/<event slug>/<cleaned filename>`, and add the 2 MB check in `clean_poster`. Try uploading a renamed
`.txt` file as `.png` and read the error `ImageField` gives you.

## Summary

* Media files are uploaded by users; static files are shipped with the code.
* `MEDIA_ROOT` is the disk folder, `MEDIA_URL` the browser prefix; the database stores only the relative name.
* `upload_to` (string with strftime codes or a function) decides the folder; storage cleans and de-duplicates names.
* Forms need `enctype="multipart/form-data"` and `request.FILES`; validate extension and size.
* Next: the Django admin - a ready-made back office for events, venues and registrations.
