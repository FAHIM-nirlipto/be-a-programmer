---
id: dj-serializers
title: "Serializers: Converting and Validating API Data"
module: dj-serializers
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [dj-drf]
objectives:
  - Explain the two jobs of a serializer - output (model to JSON) and input (JSON to validated data).
  - Write a ModelSerializer with read-only, write-only and computed fields.
  - Add field-level (validate_<field>) and object-level (validate) validation.
  - Use is_valid(), errors, validated_data and save() in the right order.
challenges: [dj-serializers-ch-validate-event, dj-serializers-ch-is-valid-errors]
quiz:
  - type: choice
    question: What happens if you read serializer.data or call serializer.save() before calling is_valid() on a serializer created with data=?
    options:
      - "It works, validation is optional"
      - "DRF raises an AssertionError telling you to call is_valid() first"
      - "The data is saved without validation"
      - "It returns an empty dict silently"
    answer: 1
    explanation: DRF asserts that is_valid() has been called before save(), validated_data or errors are used on an input serializer.
  - type: choice
    question: Field validation for title and capacity failed. Does your validate(self, attrs) method run?
    options:
      - "Yes, always"
      - "No - object-level validation only runs after every field passed its own validation"
      - "Only if raise_exception=True"
      - "Only on update, not create"
    answer: 1
    explanation: DRF first validates each field. Only when all fields are valid does it call validate() with the cleaned attrs.
  - type: output
    question: This mimics serializer error output. What does it print?
    code: |
      errors = {}
      data = {"title": "", "capacity": 0}
      if not data["title"]:
          errors.setdefault("title", []).append("This field may not be blank.")
      if data["capacity"] < 1:
          errors.setdefault("capacity", []).append("Must be at least 1.")
      print(len(errors), sorted(errors))
    answer: "2 ['capacity', 'title']"
    explanation: Two fields failed, each gets its own list of messages - the same shape as serializer.errors.
  - type: choice
    question: Where should you put a rule like "ends_at must be after starts_at"?
    options:
      - "validate_ends_at, because it is about ends_at"
      - "validate(self, attrs), because it needs two fields at once"
      - "In the view, after save()"
      - "In the model's __str__"
    answer: 1
    explanation: Rules that compare several fields belong in object-level validate(). The error is reported under non_field_errors (or a field you name).
  - type: output
    question: This mimics the order of validation. What does it print?
    code: |
      data = {"capacity": "abc"}
      errors = {}
      try:
          capacity = int(data["capacity"])
      except ValueError:
          errors["capacity"] = ["A valid integer is required."]
      if not errors:
          errors["non_field_errors"] = ["checked together"]
      print(sorted(errors))
    answer: "['capacity']"
    explanation: The field failed to convert, so the object-level step is skipped, just as DRF skips validate() when any field has an error.
  - type: choice
    question: An API client sends "organizer" = "admin" in the JSON of a new event. The serializer declares organizer as a ReadOnlyField. What happens?
    options:
      - "The event is created with admin as organizer"
      - "The value is ignored, and the organiser comes from save(organizer=request.user)"
      - "The server answers 500"
      - "is_valid() always returns False"
    answer: 1
    explanation: Read-only fields are not taken from input. DRF drops the value silently, and the trusted value is passed to save() by the view.
exercise:
  prompt: >
    This hand-written "serializer" validates event payloads the way DRF does. Field checks already work, but the
    third payload ends before it starts and is wrongly reported as valid. Add the object-level rule: only when there
    are no field errors, compare `starts` and `ends` and report `"End must be after start."` under
    `non_field_errors`.
  language: python
  starter: |
    import json

    def validate(data):
        errors = {}
        if not data.get("title", "").strip():
            errors.setdefault("title", []).append("This field may not be blank.")
        if data.get("capacity", 0) < 1:
            errors.setdefault("capacity", []).append("Ensure this value is greater than or equal to 1.")
        return errors

    payloads = [
        {"title": "Hack Night", "capacity": 40, "starts": "2026-05-01T18:00", "ends": "2026-05-01T22:00"},
        {"title": "", "capacity": 0, "starts": "2026-05-01T18:00", "ends": "2026-05-01T22:00"},
        {"title": "Late Show", "capacity": 10, "starts": "2026-05-01T18:00", "ends": "2026-05-01T17:00"},
    ]
    for p in payloads:
        errors = validate(p)
        print("valid" if not errors else "invalid " + json.dumps(errors, sort_keys=True))
  expectedOutput: |
    valid
    invalid {"capacity": ["Ensure this value is greater than or equal to 1."], "title": ["This field may not be blank."]}
    invalid {"non_field_errors": ["End must be after start."]}
  hint: ISO date-time strings of the same format compare correctly as strings; or use datetime.fromisoformat. Add the check just before return, guarded by "if not errors".
  solution: |
    import json
    from datetime import datetime

    def validate(data):
        errors = {}
        if not data.get("title", "").strip():
            errors.setdefault("title", []).append("This field may not be blank.")
        if data.get("capacity", 0) < 1:
            errors.setdefault("capacity", []).append("Ensure this value is greater than or equal to 1.")
        if not errors:
            starts = datetime.fromisoformat(data["starts"])
            ends = datetime.fromisoformat(data["ends"])
            if ends <= starts:
                errors["non_field_errors"] = ["End must be after start."]
        return errors

    payloads = [
        {"title": "Hack Night", "capacity": 40, "starts": "2026-05-01T18:00", "ends": "2026-05-01T22:00"},
        {"title": "", "capacity": 0, "starts": "2026-05-01T18:00", "ends": "2026-05-01T22:00"},
        {"title": "Late Show", "capacity": 10, "starts": "2026-05-01T18:00", "ends": "2026-05-01T17:00"},
    ]
    for p in payloads:
        errors = validate(p)
        print("valid" if not errors else "invalid " + json.dumps(errors, sort_keys=True))
---

## Why it matters

In the previous module you wrote `event_to_dict()` by hand and checked `title` with an `if`. Now imagine the
`Event` model grows to fifteen fields, three endpoints return events, and the mobile team asks for one more field.
You would update five places and forget one. Worse, every missing validation is a bug - or a security hole - waiting
to happen: a negative capacity, an event that ends before it starts, a client that sets `id` or `created_by`
itself.

A **serializer** is the single place that says *what an event looks like on the wire* and *what counts as valid
input*. It is the most important class in any DRF project, and interviewers love to ask how its validation steps
are ordered.

## The simple explanation

A serializer has two directions:

* **Output (serialization):** `EventSerializer(event).data` turns a model instance (or a queryset with
  `many=True`) into plain Python dicts that the renderer turns into JSON.
* **Input (deserialization):** `EventSerializer(data=request.data)` takes untrusted input. You call `is_valid()`;
  it runs every check and fills either `serializer.validated_data` or `serializer.errors`. Then `save()` calls
  `create()` or `update()`.

`ModelSerializer` reads your model and generates fields and basic validators automatically (max length, required,
unique, choices), so you only write the extra rules.

Validation runs in a fixed order:

1. Each field converts and checks its own value (`to_internal_value`, field validators, `max_length`...).
2. Your `validate_<field_name>(self, value)` methods run for fields that passed step 1.
3. Only if **all** fields are valid, serializer-level `validators` such as `UniqueTogetherValidator` run.
4. Finally `validate(self, attrs)` runs for your rules that involve several fields.

## Real-world analogy

A serializer is the **customs desk at an airport**. Going out, it stamps and packs your suitcase in a standard
format (output). Coming in, it inspects every bag (field validation), checks your passport against your visa
(cross-field validation) and only then lets you into the country (`save()`). If something is wrong you get a form
listing every problem at once, not one problem per trip - exactly like `serializer.errors`.

## Visual explanation

```text
 request.data (untrusted)                       serializer.errors  -> 400
        |                                                ^
        v                                                | any failure
 +---------------- is_valid() -----------------+         |
 | 1. field conversion + built-in validators   |---------+
 | 2. validate_title(), validate_capacity()    |---------+
 | 3. validate(attrs)  (only if 1+2 passed)    |---------+
 +---------------------------------------------+
        | all good
        v
 serializer.validated_data --save()--> create()/update() --> Event row
                                                  |
                         serializer.data <--------+  (output for the Response)
```

## Code example

```python norun
# events/serializers.py
from django.utils import timezone
from rest_framework import serializers

from .models import Event, Venue


class VenueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Venue
        fields = ["id", "name", "capacity"]


class EventSerializer(serializers.ModelSerializer):
    venue = VenueSerializer(read_only=True)                       # nested output
    venue_id = serializers.PrimaryKeyRelatedField(                # simple input
        queryset=Venue.objects.all(), source="venue", write_only=True)
    organizer = serializers.ReadOnlyField(source="organizer.username")
    seats_left = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = ["id", "title", "starts_at", "ends_at", "capacity",
                  "venue", "venue_id", "organizer", "seats_left"]
        read_only_fields = ["id"]

    def get_seats_left(self, obj):
        return obj.capacity - obj.registrations.count()

    def validate_starts_at(self, value):
        if value < timezone.now():
            raise serializers.ValidationError("Events cannot start in the past.")
        return value

    def validate(self, attrs):
        if attrs["ends_at"] <= attrs["starts_at"]:
            raise serializers.ValidationError({"ends_at": "End must be after start."})
        venue = attrs.get("venue")
        if venue and attrs["capacity"] > venue.capacity:
            raise serializers.ValidationError({"capacity": f"{venue.name} holds only {venue.capacity} people."})
        return attrs
```

Using it in a view:

```python norun
# events/views.py
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import Event
from .serializers import EventSerializer


@api_view(["GET", "POST"])
def event_list(request):
    if request.method == "GET":
        serializer = EventSerializer(Event.objects.select_related("venue", "organizer"), many=True)
        return Response(serializer.data)
    serializer = EventSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)                 # 400 with serializer.errors on failure
    serializer.save(organizer=request.user)                   # extra kwargs go into validated_data
    return Response(serializer.data, status=status.HTTP_201_CREATED)
```

## Step-by-step walkthrough

1. `ModelSerializer` with `Meta.fields` lists exactly what is exposed. Always list fields explicitly; `"__all__"`
   leaks every new column you add later.
2. `venue = VenueSerializer(read_only=True)` nests the venue on output, while `venue_id` with `source="venue"` and
   `write_only=True` accepts a simple id on input. This read-nested/write-id pair is a common, clean pattern.
3. `ReadOnlyField(source="organizer.username")` follows a relation; the client can never set it.
4. `SerializerMethodField` calls `get_seats_left(obj)` for computed values. Beware: one query per event - you
   will fix that with `annotate` in Database Optimization.
5. `validate_starts_at` receives the already-converted `datetime`, not a string. Return the (possibly cleaned)
   value or raise `ValidationError`.
6. `validate(attrs)` sees all fields together. Raising with a dict attaches the message to a specific field;
   raising with a string puts it under `non_field_errors`.
7. `is_valid(raise_exception=True)` raises `ValidationError`, which DRF converts to a 400 response whose body is
   `serializer.errors`.
8. `save(organizer=request.user)` merges trusted server-side values into `validated_data` before `create()`.

## Another worked example

Students import events from a spreadsheet, so one request carries a list of rows. A real DRF serializer does this
with `many=True`, and the errors come back as a list in the same order. This plain-Python version shows the idea,
including partial updates.

```python
def validate_row(data, partial=False):
    errors = {}
    if not partial or "title" in data:
        if not str(data.get("title", "")).strip():
            errors["title"] = ["This field is required."]
    if not partial or "capacity" in data:
        try:
            if int(data.get("capacity", "")) < 1:
                errors["capacity"] = ["Must be at least 1."]
        except ValueError:
            errors["capacity"] = ["A valid integer is required."]
    return errors

rows = [{"title": "Chess Night", "capacity": "30"}, {"title": " ", "capacity": "many"}, {"capacity": "5"}]
print([validate_row(row) for row in rows])
print("PATCH:", validate_row({"capacity": "0"}, partial=True))
```

What is new here:

* Each row gets its own error dict, and an empty dict means that row is fine.
* `partial=True` (used for PATCH) checks only the fields that were sent, so a missing `title` is not an error.
* Input often arrives as text, and converting it is the first validation step.
* The first line of output is
  `[{}, {'title': ['This field is required.'], 'capacity': ['A valid integer is required.']}, {'title': ['This field is required.']}]`
  and the second is `PATCH: {'capacity': ['Must be at least 1.']}`.

## Common mistakes

* **Calling `save()` before `is_valid()`.** DRF raises `AssertionError: You must call .is_valid() before calling
  .save()`.
* **Forgetting to `return value` / `return attrs`.** A `validate_<field>` that returns nothing silently turns the
  value into `None`; a `validate()` that returns nothing makes `is_valid()` fail with an `AssertionError`
  (*.validate() should return the validated data*).
* **Expecting `validate()` to run when a field failed.** It does not; fix field errors first.
* **Trusting client-sent ownership fields.** Put `organizer` in read-only fields and pass it to `save()`.
* **Using `fields = "__all__"`** on models with internal columns such as `is_staff` or `password`.
* **Writable nested serializers without `create()`.** DRF refuses to guess how to save nested data and raises an
  error telling you to write `create()`/`update()` yourself.

## Try it yourself

Use the plain-Python `validate_row` from the worked example.

1. Call `validate_row({"title": "Quiz", "capacity": "12"})`.
   *Expected:* `{}`.
2. Call `validate_row({}, partial=True)`.
   *Expected:* `{}`, because nothing was sent, so nothing is checked.
3. Add an object-level rule: when there are no field errors and `capacity` is over 500, add
   `non_field_errors` with the message `"Too large for any campus hall."`. Then validate `{"title": "Fair", "capacity": "900"}`.
   *Expected:* `{'non_field_errors': ['Too large for any campus hall.']}`.

For each drill, say which step of the DRF order your code is imitating.

## Mini assignment

Write a `RegistrationSerializer` for `Registration(event, student, created_at)`. Expose `id`, `event`,
`student` (read-only username) and `created_at` (read-only). Add `validate_event` that rejects events that have
already started, and a `validate` that rejects a second registration by the same student for the same event.
Test it in `python manage.py shell` with good and bad data and print `serializer.errors` each time.

## Summary

* Serializers turn models into JSON (`.data`) and untrusted input into `validated_data`.
* Order: field checks, then `validate_<field>`, then `validate(attrs)` only if every field passed.
* Always call `is_valid()` before `save()`; `raise_exception=True` gives you an automatic 400.
* Expose fields explicitly; make ownership and ids read-only and set them in `save(...)`.
* Next: **ViewSets** remove the repetitive list/create/detail code from your views.
