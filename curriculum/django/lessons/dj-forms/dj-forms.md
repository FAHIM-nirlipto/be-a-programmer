---
id: dj-forms
title: Forms and Validation
module: dj-forms
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [dj-migrations]
objectives:
  - Explain the bound/unbound form life cycle and what is_valid() and cleaned_data do.
  - Build a ModelForm for Event and handle it in a view with Post/Redirect/Get.
  - Write clean_<field>() and clean() methods for field and cross-field validation.
  - Render forms with errors and {% csrf_token %} in a template.
challenges: [dj-forms-ch-clean-registration]
quiz:
  - type: choice
    question: When is form.cleaned_data available?
    options:
      - "Immediately after EventForm(request.POST)"
      - "After is_valid() has been called (it holds the fields that passed validation)"
      - "Only in the template"
      - "Only for ModelForms"
    answer: 1
    explanation: is_valid() runs full validation; cleaned_data then holds converted Python values (int, date, model instances...) for valid fields.
  - type: output
    question: What does this print?
    code: |
      raw = {"capacity": " 40 "}
      cleaned = {"capacity": int(raw["capacity"].strip())}
      print(type(raw["capacity"]).__name__, type(cleaned["capacity"]).__name__, cleaned["capacity"] + 1)
    answer: "str int 41"
    explanation: Everything in request.POST is text. Cleaning converts it to the right Python type, which is why you read cleaned_data, never request.POST, after validation.
  - type: choice
    question: Where do you check that ends_at is after starts_at?
    options: ["clean_starts_at()", "clean_ends_at() only", "clean() - it can see all cleaned fields", "In the template"]
    answer: 2
    explanation: A rule that compares two fields belongs in clean(), which runs after every clean_<field>() method.
  - type: choice
    question: What does form.save(commit=False) on a ModelForm return?
    options:
      - "Nothing; it only validates"
      - "An unsaved model instance, so you can set extra fields (like organizer) before calling save()"
      - "A dict of cleaned data"
      - "A saved instance with commit disabled for later transactions"
    answer: 1
    explanation: Use it to fill fields that are not in the form, e.g. event.organizer = request.user, then event.save().
  - type: output
    question: What does this print?
    code: |
      errors = {}
      title = "   "
      if not title.strip():
          errors.setdefault("title", []).append("This field is required.")
      print(len(errors), errors["title"][0])
    answer: "1 This field is required."
    explanation: Django's CharField strips whitespace by default, so a title of only spaces counts as empty and gets this exact message.
  - type: output
    question: What does this print?
    code: |
      data = {}
      form_is_bound = data is not None
      print(form_is_bound, bool(data))
    answer: "True False"
    explanation: A form is bound when data was passed at all, even an empty dictionary. EventForm(request.POST) with an empty POST is bound and reports "required" errors, while EventForm() shows a clean empty form.
  - type: choice
    question: A ModelForm lists title and capacity. An attacker adds is_published=true to the POST body. What happens?
    options:
      - "The event is published"
      - "The extra value is ignored, because only the listed fields are read and saved"
      - "Django returns 500"
      - "The form is always invalid"
    answer: 1
    explanation: A form only processes its own fields. This is why listing fields explicitly is a security measure, and why fields = "__all__" is risky.
exercise:
  prompt: >
    Django's form validation calls a `clean_<fieldname>()` method for every field that has one, collects each
    `ValidationError` into `errors[field]`, and stores the returned value in `cleaned_data`. Implement
    `is_valid()` in `MiniForm` so the program prints the expected output. Use `getattr(self, "clean_" + name, None)`;
    fields without a cleaner are copied as they are.
  language: python
  starter: |
    class ValidationError(Exception):
        pass

    class MiniForm:
        fields = []

        def __init__(self, data):
            self.data = data
            self.cleaned_data = {}
            self.errors = {}

        def is_valid(self):
            # TODO: for each name in self.fields, run clean_<name> if it exists
            return True

    class EventForm(MiniForm):
        fields = ["title", "capacity", "slug"]

        def clean_title(self):
            title = self.data.get("title", "").strip()
            if not title:
                raise ValidationError("This field is required.")
            return title

        def clean_capacity(self):
            raw = self.data.get("capacity", "")
            if not raw.isdigit() or not 1 <= int(raw) <= 500:
                raise ValidationError("Enter a whole number between 1 and 500.")
            return int(raw)

    good = EventForm({"title": " AI Meetup ", "capacity": "120", "slug": "ai-meetup"})
    print(good.is_valid(), good.cleaned_data)
    bad = EventForm({"title": "  ", "capacity": "9000", "slug": "x"})
    print(bad.is_valid(), bad.errors, bad.cleaned_data)
  expectedOutput: |
    True {'title': 'AI Meetup', 'capacity': 120, 'slug': 'ai-meetup'}
    False {'title': ['This field is required.'], 'capacity': ['Enter a whole number between 1 and 500.']} {'slug': 'x'}
  hint: Loop over self.fields. If a cleaner exists, call it inside try/except ValidationError and store str(exc) in a list under errors[name]; otherwise copy self.data.get(name). Return not self.errors.
  solution: |
    class ValidationError(Exception):
        pass

    class MiniForm:
        fields = []

        def __init__(self, data):
            self.data = data
            self.cleaned_data = {}
            self.errors = {}

        def is_valid(self):
            for name in self.fields:
                cleaner = getattr(self, "clean_" + name, None)
                if cleaner is None:
                    self.cleaned_data[name] = self.data.get(name)
                    continue
                try:
                    self.cleaned_data[name] = cleaner()
                except ValidationError as exc:
                    self.errors.setdefault(name, []).append(str(exc))
            return not self.errors

    class EventForm(MiniForm):
        fields = ["title", "capacity", "slug"]

        def clean_title(self):
            title = self.data.get("title", "").strip()
            if not title:
                raise ValidationError("This field is required.")
            return title

        def clean_capacity(self):
            raw = self.data.get("capacity", "")
            if not raw.isdigit() or not 1 <= int(raw) <= 500:
                raise ValidationError("Enter a whole number between 1 and 500.")
            return int(raw)

    good = EventForm({"title": " AI Meetup ", "capacity": "120", "slug": "ai-meetup"})
    print(good.is_valid(), good.cleaned_data)
    bad = EventForm({"title": "  ", "capacity": "9000", "slug": "x"})
    print(bad.is_valid(), bad.errors, bad.cleaned_data)
---

## Why it matters

Every time a user types something - creating an event, registering, logging in - your site receives untrusted
text. People leave fields empty, type "fifty" into a number box, paste 10,000 characters, or submit the form from
a script that skips your HTML entirely. Django **forms** handle the whole job in one place: they render HTML
inputs, convert text into Python values, validate them, collect friendly error messages and redisplay the form
with what the user typed. A ModelForm even builds itself from your model and saves the result.

## The simple explanation

A form has a small life cycle:

1. **Unbound** form - `EventForm()` - no data; used to show an empty form on GET.
2. **Bound** form - `EventForm(request.POST)` - holds the submitted text.
3. **`is_valid()`** - runs validation in order: each field's own checks (required, max_length, type conversion),
   then your `clean_<field>()` methods, then `clean()` for rules involving several fields.
4. If valid: read **`form.cleaned_data`** (proper Python types) or call **`form.save()`** on a ModelForm.
5. If invalid: **`form.errors`** maps field names to messages; re-render the same template and Django shows them
   next to the inputs, keeping the user's input.

A **ModelForm** declares `class Meta: model = Event; fields = [...]` and gets its fields, labels, widgets and basic
validation (including `unique`) from the model. Always list `fields` explicitly so a new model field is never
editable by accident.

Every POST form also needs `{% csrf_token %}`; without it `CsrfViewMiddleware` answers *403 CSRF verification
failed*.

## Real-world analogy

A form is the clerk at the event-registration desk with a checklist. You hand over a paper slip (raw POST data).
The clerk checks each box in order: is the name filled in, is the number really a number, is the date in the
future? Then one last check across boxes: "the end time cannot be before the start time." If anything fails, the
slip comes back with red notes beside the wrong boxes - and everything you filled in correctly is still there. Only
a slip with no red notes goes into the filing cabinet (`save()`).

## Code example

```python norun
# events/forms.py
from django import forms
from django.utils import timezone

from .models import Event


class EventForm(forms.ModelForm):
    class Meta:
        model = Event
        fields = ["title", "slug", "description", "venue", "starts_at", "capacity"]
        widgets = {"starts_at": forms.DateTimeInput(attrs={"type": "datetime-local"})}

    def clean_starts_at(self):
        starts_at = self.cleaned_data["starts_at"]
        if starts_at < timezone.now():
            raise forms.ValidationError("An event cannot start in the past.")
        return starts_at

    def clean(self):
        cleaned = super().clean()
        venue, capacity = cleaned.get("venue"), cleaned.get("capacity")
        if venue and capacity and capacity > venue.capacity:
            self.add_error("capacity", f"{venue.name} only holds {venue.capacity} people.")
        return cleaned
```

```python norun
# events/views.py
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect, render

from .forms import EventForm


@login_required
def event_create(request):
    if request.method == "POST":
        form = EventForm(request.POST)
        if form.is_valid():
            event = form.save(commit=False)
            event.organizer = request.user          # not a form field
            event.save()
            return redirect(event)                  # uses get_absolute_url()
    else:
        form = EventForm()
    return render(request, "events/event_form.html", {"form": form})
```

```html
<!-- events/templates/events/event_form.html -->
{% extends "base.html" %}
{% block content %}
<h1>New event</h1>
<form method="post" novalidate>
  {% csrf_token %}
  {{ form.as_div }}
  <button type="submit">Create</button>
</form>
{% endblock %}
```

`form.as_div` arrived in Django 4.1 and is the default rendering style from Django 5.0 on; `{{ form }}` renders
the same way. The validation pipeline in plain Python:

```python
from datetime import datetime

class ValidationError(Exception):
    pass

VENUE_CAPACITY = {"Main Hall": 300, "Lab 2": 40}

def clean_event(data):
    cleaned, errors = {}, {}

    def field(name, func):
        try:
            cleaned[name] = func(data.get(name, ""))
        except ValidationError as exc:
            errors.setdefault(name, []).append(str(exc))

    def title(v):
        v = v.strip()
        if not v:
            raise ValidationError("This field is required.")
        if len(v) > 200:
            raise ValidationError("Ensure this value has at most 200 characters.")
        return v

    def capacity(v):
        if not v.strip().isdigit():
            raise ValidationError("Enter a whole number.")
        return int(v)

    def venue(v):
        if v not in VENUE_CAPACITY:
            raise ValidationError("Select a valid choice.")
        return v

    def starts_at(v):
        try:
            return datetime.fromisoformat(v)
        except ValueError:
            raise ValidationError("Enter a valid date/time.")

    field("title", title)
    field("capacity", capacity)
    field("venue", venue)
    field("starts_at", starts_at)

    # clean(): cross-field rule, only when both fields are valid
    if "venue" in cleaned and "capacity" in cleaned and cleaned["capacity"] > VENUE_CAPACITY[cleaned["venue"]]:
        errors.setdefault("capacity", []).append(f"{cleaned['venue']} only holds {VENUE_CAPACITY[cleaned['venue']]} people.")
    return cleaned, errors

print(clean_event({"title": " Robot Race ", "capacity": "30", "venue": "Lab 2", "starts_at": "2026-12-01T18:00"}))
print(clean_event({"title": "", "capacity": "80", "venue": "Lab 2", "starts_at": "tomorrow"})[1])
```

## Step-by-step walkthrough

1. On GET the view builds an unbound `EventForm()` and renders empty inputs.
2. On POST, `EventForm(request.POST)` is bound. `is_valid()` first runs each model-derived field: required check,
   `max_length=200`, converting `"30"` to `30`, turning a venue id into a `Venue` object.
3. `clean_starts_at()` runs only if `starts_at` passed its own checks, and must **return** the value.
4. `clean()` runs last. It uses `.get()` because a field that failed earlier is missing from `cleaned_data`;
   `add_error()` attaches the message to a specific field. The runnable version shows the same order: the capacity
   rule runs only when both `venue` and `capacity` are valid.
5. `save(commit=False)` gives an unsaved `Event`; the view sets `organizer` and saves, then redirects (PRG).
6. If invalid, the view falls through to `render()` with the bound form, so errors and typed values reappear.

## Another worked example

The first program validated data and returned errors. This one completes the circle that the user sees: an empty
form on GET, and after a bad POST the **same form again** with the typed values and the messages next to the right
inputs.

```python
from html import escape

FIELDS = ["name", "seats"]

def validate(data):
    errors = {}
    if not data.get("name", "").strip():
        errors["name"] = "This field is required."
    if not data.get("seats", "").isdigit():
        errors["seats"] = "Enter a whole number."
    return errors

def render(data=None):
    bound = data is not None
    errors = validate(data) if bound else {}
    lines = []
    for name in FIELDS:
        value = escape(data.get(name, "")) if bound else ""
        line = f'<input name="{name}" value="{value}">'
        if name in errors:
            line += f" <em>{errors[name]}</em>"
        lines.append(line)
    return "\n".join(lines)

print(render())
print("---")
print(render({"name": 'Rina "R" <3', "seats": "two"}))
print("---")
print(render({}))
```

What is new here:

* `render()` with no argument is the **unbound** form: empty inputs and no messages, even though the fields are
  required.
* The bound form puts the user's text back into `value`. The first input of the second block is
  `<input name="name" value="Rina &quot;R&quot; &lt;3">`; without `escape` the quote would break out of the
  attribute.
* That input has no message because the name is fine. The second one reads
  `<input name="seats" value="two"> <em>Enter a whole number.</em>`, so the user sees exactly what to correct.
* `render({})` is bound but empty, so both fields show their errors. Django decides "bound or not" the same way:
  by whether data was passed, not by whether it has content.

## Common mistakes

* **Reading `request.POST` instead of `cleaned_data`.** You get unvalidated strings.
* **Forgetting to return a value from `clean_<field>()`.** The field silently becomes `None`.
* **`fields = "__all__"` or `exclude`** on a ModelForm - new model fields such as `is_published` become editable.
* **Missing `{% csrf_token %}`** - 403 *CSRF verification failed. Request aborted.*
* **Creating a new unbound form after an invalid POST** - the user loses everything and sees no errors.
* **Validating only in HTML** (`required`, `maxlength`). Browsers and scripts can skip it; server-side validation
  is the real check.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **A new cleaner.** Add `clean_slug()` to `EventForm` in the exercise that lowercases the value, and print the
   `slug` of a form built with `{"title": "A", "capacity": "5", "slug": "My-Slug"}` after `is_valid()`.
   *Expected:* `my-slug`.
2. **A cross-field rule.** Write `check(data)` that returns `"End must be after start"` when `data["end"]` is not
   greater than `data["start"]` (both `HH:MM` strings), otherwise `"ok"`. Print it for 10:00-09:00 and 10:00-11:30.
   *Expected:* `End must be after start` and `ok`.
3. **Collect all errors.** Call `clean_event` from the code example with an empty dictionary and print how many
   fields have errors. *Expected:* `4`.

If a value disappears from `cleaned_data`, check two things: did the field have an error, and does your
`clean_<field>()` method end with `return`?

## Mini assignment

Build `EventForm` and `event_create` as above with the template, try submitting an empty form, a past date, and a
capacity bigger than the venue. Then add a `RegistrationForm(forms.Form)` with a `confirm` checkbox
(`BooleanField(required=True)`) for the register page. In the runnable example, add an `ends_at` field and a
cross-field rule "must be after starts_at".

## Summary

* Forms convert and validate untrusted input: unbound -> bound -> `is_valid()` -> `cleaned_data` or `errors`.
* `ModelForm` builds fields from a model and can `save()`; list `fields` explicitly.
* Order of validation: field checks, `clean_<field>()`, then `clean()` for cross-field rules.
* Re-render the bound form on errors; redirect after success.
* Every POST form needs `{% csrf_token %}`.
* Next you will let users log in with Django's **authentication** system.
