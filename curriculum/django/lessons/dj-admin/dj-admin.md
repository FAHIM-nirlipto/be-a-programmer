---
id: dj-admin
title: "The Django Admin: A Back Office in Minutes"
module: dj-admin
order: 1
difficulty: beginner
minutes: 40
language: python
prerequisites: [dj-media]
objectives:
  - Create a superuser and register models in admin.py.
  - Customise the change list with list_display, list_filter, search_fields and ordering.
  - Edit related rows with inlines and speed up forms with prepopulated_fields and autocomplete_fields.
  - Write an admin action and know what the admin should and should not be used for.
challenges: [dj-admin-ch-modeladmin-reading]
quiz:
  - type: choice
    question: Which flag must a user have to log in to the admin site at all?
    options: ["is_superuser", "is_staff (and is_active)", "is_authenticated", "has_perm('admin.login')"]
    answer: 1
    explanation: is_staff lets an active user into the admin. What they can see inside is then controlled by permissions (superusers get everything).
  - type: choice
    question: With search_fields = ["title", "venue__name"], an admin types "ai hall". Which events match?
    options:
      - "Events whose title contains the exact text 'ai hall'"
      - "Events where every word ('ai' and 'hall') appears in at least one of the search fields"
      - "Events where either word appears in the title only"
      - "Search does not work across relations"
    answer: 1
    explanation: The admin splits the query into words; each word must match (case-insensitive contains) at least one field. venue__name follows the foreign key.
  - type: output
    question: What does this print?
    code: |
      fields = ["title", "venue"]
      row = {"title": "AI Meetup", "venue": "Main Hall"}
      print(all(any(t in row[f].lower() for f in fields) for t in "meetup main".split()))
    answer: "True"
    explanation: '"meetup" is in the title and "main" is in the venue, so every term matches some field.'
  - type: choice
    question: 'Why is prepopulated_fields = {"slug": ("title",)} useful?'
    options:
      - "It makes the slug unique in the database"
      - "It fills the slug field from the title with JavaScript as you type, in the admin form"
      - "It changes existing slugs when a title is edited"
      - "It is required for SlugField"
    answer: 1
    explanation: It is a typing aid in the add form only. Uniqueness still comes from unique=True on the model.
  - type: output
    question: What does this print?
    code: |
      events = [{"t": "A", "pub": True}, {"t": "B", "pub": False}, {"t": "C", "pub": True}]
      counts = {}
      for e in events:
          counts[e["pub"]] = counts.get(e["pub"], 0) + 1
      print(counts)
    answer: "{True: 2, False: 1}"
    explanation: A list_filter sidebar on a BooleanField groups rows by value in the same way - "Yes" and "No" with the matching rows.
  - type: output
    question: What does this print?
    code: |
      selected = [{"pub": False}, {"pub": True}, {"pub": False}]
      updated = 0
      for row in selected:
          if not row["pub"]:
              row["pub"] = True
              updated += 1
      print(updated, len(selected))
    answer: "2 3"
    explanation: Only the two unpublished rows change and are counted. A real queryset.update() would report every matched row, so filter first if you want to count only real changes.
  - type: choice
    question: An action must send an email from Event.save() for every published event. Why is queryset.update(is_published=True) not enough?
    options:
      - "update() cannot change boolean fields"
      - "update() runs one SQL UPDATE and does not call save() or send model signals"
      - "update() works only for superusers"
      - "update() deletes the rows first"
    answer: 1
    explanation: update() works directly in the database. When save() logic or signals must run, loop over the queryset and call save() on each object.
exercise:
  prompt: >
    Implement `search(rows, fields, query)` with the admin's rules: split the query on whitespace into terms; a row
    matches when **every** term is found (case-insensitively, as a substring) in **at least one** of the fields.
    An empty query returns all rows. The starter only looks for the whole query in the title.
  language: python
  starter: |
    EVENTS = [
        {"title": "AI Meetup", "venue": "Main Hall", "organizer": "rina"},
        {"title": "Robot Race", "venue": "Lab 2", "organizer": "karim"},
        {"title": "Chai and Code", "venue": "Main Hall Cafe", "organizer": "sami"},
        {"title": "AI Ethics Panel", "venue": "Lab 2", "organizer": "rina"},
    ]
    SEARCH_FIELDS = ["title", "venue", "organizer"]

    def search(rows, fields, query):
        # TODO: every term must match at least one field
        return [r for r in rows if query.lower() in r["title"].lower()]

    for q in ["ai", "ai lab", "main rina", "HALL", "", "zzz"]:
        titles = [r["title"] for r in search(EVENTS, SEARCH_FIELDS, q)]
        print(f"{q!r}: {', '.join(titles) or '(none)'}")
  expectedOutput: |
    'ai': AI Meetup, Chai and Code, AI Ethics Panel
    'ai lab': AI Ethics Panel
    'main rina': AI Meetup
    'HALL': AI Meetup, Chai and Code
    '': AI Meetup, Robot Race, Chai and Code, AI Ethics Panel
    'zzz': (none)
  hint: terms = query.lower().split(); keep a row if all(any(term in row[f].lower() for f in fields) for term in terms). all() of an empty list is True, which handles the empty query.
  solution: |
    EVENTS = [
        {"title": "AI Meetup", "venue": "Main Hall", "organizer": "rina"},
        {"title": "Robot Race", "venue": "Lab 2", "organizer": "karim"},
        {"title": "Chai and Code", "venue": "Main Hall Cafe", "organizer": "sami"},
        {"title": "AI Ethics Panel", "venue": "Lab 2", "organizer": "rina"},
    ]
    SEARCH_FIELDS = ["title", "venue", "organizer"]

    def search(rows, fields, query):
        terms = query.lower().split()
        return [r for r in rows
                if all(any(term in r[f].lower() for f in fields) for term in terms)]

    for q in ["ai", "ai lab", "main rina", "HALL", "", "zzz"]:
        titles = [r["title"] for r in search(EVENTS, SEARCH_FIELDS, q)]
        print(f"{q!r}: {', '.join(titles) or '(none)'}")
---

## Why it matters

Before Campus Events has a single public page for organisers, someone has to create venues, fix a typo in an
event title, or remove a duplicate registration. Building those screens by hand would take days. Django's
**admin** generates them from your models: list pages with search and filters, add/edit forms with validation,
delete confirmations that show related rows, and a history log - all respecting permissions. Many companies run
their internal back office on it for years. Knowing how to shape it well is one of Django's biggest productivity
wins.

## The simple explanation

The admin is an app (`django.contrib.admin`) that is already in `INSTALLED_APPS` and routed at `/admin/` in a new
project. To use it:

1. Create an account that may log in: `python manage.py createsuperuser`.
2. **Register** each model in the app's `admin.py`, optionally with a `ModelAdmin` class that describes how it
   should look.

The most useful `ModelAdmin` options:

| Option | Effect on the admin |
|---|---|
| `list_display` | columns of the change list (fields, methods, related lookups via methods) |
| `list_filter` | filter sidebar (booleans, dates, foreign keys, choices) |
| `search_fields` | search box; `venue__name` follows relations |
| `ordering` / `date_hierarchy` | default sort / date drill-down bar |
| `prepopulated_fields` | fill `slug` from `title` while typing |
| `autocomplete_fields` | searchable dropdown for foreign keys with many rows |
| `list_select_related` | use a JOIN for foreign keys shown in columns |
| `inlines` | edit child rows (registrations) on the parent's page |
| `actions` | bulk operations on selected rows |

Who may log in is decided by `is_staff` (plus `is_active`); what they may do inside is decided by the `view`,
`add`, `change` and `delete` permissions from the Authorization lesson.

## Real-world analogy

The public site is the shop floor - carefully designed for customers. The admin is the stockroom behind the "staff
only" door: plain shelves, labels and a clipboard, built for speed rather than beauty. Staff need a key (is_staff)
to enter, and some shelves are locked to some staff (permissions). You would never send customers into the
stockroom to buy something - in the same way, the admin is not a substitute for your public pages.

## Code example

```python norun
# events/admin.py
from django.contrib import admin

from .models import Event, Registration, Venue


@admin.register(Venue)
class VenueAdmin(admin.ModelAdmin):
    list_display = ["name", "building", "capacity"]
    search_fields = ["name", "building"]          # required for autocomplete_fields below


class RegistrationInline(admin.TabularInline):
    model = Registration
    extra = 0
    autocomplete_fields = ["user"]
    readonly_fields = ["registered_at"]


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ["title", "venue", "starts_at", "is_published", "registration_count"]
    list_filter = ["is_published", "venue", "starts_at"]
    search_fields = ["title", "venue__name", "organizer__username"]
    ordering = ["-starts_at"]
    date_hierarchy = "starts_at"
    prepopulated_fields = {"slug": ("title",)}
    autocomplete_fields = ["venue", "organizer"]
    list_select_related = ["venue"]
    inlines = [RegistrationInline]
    actions = ["publish"]

    @admin.display(description="Registrations")
    def registration_count(self, obj):
        return obj.registrations.count()

    @admin.action(description="Publish selected events")
    def publish(self, request, queryset):
        updated = queryset.update(is_published=True)
        self.message_user(request, f"{updated} event(s) published.")


admin.site.site_header = "Campus Events administration"
```

`autocomplete_fields = ["user"]` works because Django's built-in `UserAdmin` already defines `search_fields`.
(`registration_count` runs one COUNT per row; for big lists, override `get_queryset` with `annotate()` as shown in
the ORM lessons.)

What the change list does with those options, in runnable Python:

```python
EVENTS = [
    {"title": "AI Meetup", "venue": "Main Hall", "starts_at": "2026-12-03", "is_published": True},
    {"title": "Robot Race", "venue": "Lab 2", "starts_at": "2026-11-28", "is_published": True},
    {"title": "Chai and Code", "venue": "Cafe", "starts_at": "2026-12-10", "is_published": False},
]
list_display = ["title", "venue", "starts_at", "is_published"]
ordering = "-starts_at"

def changelist(rows, filters):
    rows = [r for r in rows if all(r[k] == v for k, v in filters.items())]
    key = ordering.lstrip("-")
    rows = sorted(rows, key=lambda r: r[key], reverse=ordering.startswith("-"))
    print(" | ".join(f"{c:<12}" for c in list_display))
    for r in rows:
        print(" | ".join(f"{str(r[c]):<12}" for c in list_display))
    print(f"{len(rows)} event(s)\n")

def sidebar(rows, field):
    values = sorted({r[field] for r in rows}, key=str)
    for v in values:
        print(f"By {field}: {v} ({sum(1 for r in rows if r[field] == v)})")

changelist(EVENTS, {})
changelist(EVENTS, {"is_published": True})
sidebar(EVENTS, "is_published")
```

## Step-by-step walkthrough

1. `@admin.register(Event)` is the same as `admin.site.register(Event, EventAdmin)` - it tells the default admin
   site to build pages for `Event` using `EventAdmin`.
2. `list_display` can contain field names and the names of methods. `@admin.display(description=...)` sets the
   column header. In the runnable version each name becomes a column.
3. `list_filter` builds the sidebar; the admin turns a click into a query-string filter such as
   `?is_published__exact=1`, which the plain-Python `changelist(EVENTS, {"is_published": True})` imitates.
4. `ordering = ["-starts_at"]`: a leading minus means descending, exactly like `order_by("-starts_at")`.
5. `search_fields` are combined with OR across fields and AND across words (the exercise implements this rule).
6. `RegistrationInline` shows the registrations of an event as rows inside the event's edit page; `extra = 0`
   avoids empty blank rows.
7. The `publish` action appears in the "Action" dropdown. `queryset.update()` runs one UPDATE for all selected
   rows (note: it does not call `save()` or send model signals).

## Another worked example

Organisers must not publish an event that has no venue, and they want a CSV list of the selected events. This script
imitates two admin actions, one that skips bad rows and reports them, and one that builds a file.

```python
import csv
import io

events = [
    {"title": "AI Meetup", "venue": "Main Hall", "is_published": False},
    {"title": "Robot Race", "venue": None, "is_published": False},
    {"title": "Chai and Code", "venue": "Cafe", "is_published": False},
]

def publish(selected):
    ready = [e for e in selected if e["venue"]]
    for event in ready:
        event["is_published"] = True
    print(f"{len(ready)} event(s) published.")
    for event in selected:
        if not event["venue"]:
            print(f"Skipped (no venue): {event['title']}")

def export_csv(selected):
    buffer = io.StringIO()
    writer = csv.writer(buffer, lineterminator="\n")
    writer.writerow(["title", "venue", "published"])
    for e in selected:
        writer.writerow([e["title"], e["venue"] or "-", e["is_published"]])
    return buffer.getvalue()

publish(events)
print(export_csv(events), end="")
```

What is new here:

* An action can validate the selection and tell the admin what was skipped, using `self.message_user` in real code.
* A real action may return an `HttpResponse` with `content_type="text/csv"`, and the browser downloads the file.
* The `csv` module handles commas and quotes inside values, so never build CSV by joining strings yourself.
* The output is `2 event(s) published.`, `Skipped (no venue): Robot Race`, then the header `title,venue,published`
  and the rows `AI Meetup,Main Hall,True`, `Robot Race,-,False` and `Chai and Code,Cafe,True`.

## Common mistakes

* **Model does not appear in the admin.** It was not registered, or the logged-in user lacks the `view`/`change`
  permission for it.
* **`autocomplete_fields` error at start-up.** The related model's admin must define `search_fields`; Django's
  system check reports `admin.E040` otherwise (and `admin.E039` if the related model is not registered at all).
* **Slow change lists.** A foreign key or a method in `list_display` can cause one query per row. Use
  `list_select_related` and annotations.
* **Building the public UI in the admin.** It is meant for trusted staff. Customising it heavily for end users fights
  the framework.
* **Weak admin security.** Use strong passwords, give staff only the permissions they need, and consider moving the
  admin away from the predictable `/admin/` path in production.

## Try it yourself

Work with the runnable `changelist` code from this lesson.

1. Set `ordering = "title"` and print the unfiltered list.
   *Expected:* `AI Meetup`, `Chai and Code`, `Robot Race`.
2. Call `changelist(EVENTS, {"venue": "Lab 2", "is_published": True})`.
   *Expected:* one row, `Robot Race`, and `1 event(s)`.
3. Call `sidebar(EVENTS, "venue")`.
   *Expected:* three lines in alphabetical order (`Cafe`, `Lab 2`, `Main Hall`), each with `(1)`.

Then make the same changes in your real `EventAdmin` and compare what the admin shows.

## Mini assignment

Run `createsuperuser`, register `Venue`, `Event` and `Registration` with the `ModelAdmin` classes above, and add
three venues and five events through the admin. Try the search box with two words, click the filters, and run the
**Publish** action. Then create a staff user who is in the Moderators group only and log in as them: which models
and buttons are missing? Finally add `readonly_fields = ["created_at"]` to `EventAdmin` and see where it appears.

## Summary

* The admin generates CRUD screens from your models; register them in `admin.py`.
* `ModelAdmin` options shape the list (`list_display`, `list_filter`, `search_fields`, `ordering`) and the form
  (`prepopulated_fields`, `autocomplete_fields`, `inlines`, `readonly_fields`).
* Actions run bulk operations; `queryset.update()` skips `save()` and signals.
* Access needs `is_staff`; everything inside respects model permissions.
* Next: class-based views - the same reuse ideas applied to your public pages.
