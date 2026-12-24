---
id: dj-cbv
title: "Class-Based Views and Generic Views"
module: dj-cbv
order: 1
difficulty: intermediate
minutes: 50
language: python
prerequisites: [dj-admin]
objectives:
  - Explain how as_view() and dispatch() turn a class into a view function.
  - Rewrite Campus Events pages with ListView, DetailView, CreateView, UpdateView and DeleteView.
  - Customise generic views by overriding get_queryset, get_context_data and form_valid.
  - Combine mixins such as LoginRequiredMixin and UserPassesTestMixin in the correct order.
challenges: [dj-cbv-ch-mixin-order]
quiz:
  - type: choice
    question: Why do URL patterns use EventListView.as_view() instead of EventListView?
    options:
      - "as_view() is only needed for the admin"
      - "path() needs a callable that takes a request; as_view() returns a function that creates a new instance per request and calls dispatch()"
      - "as_view() caches the HTML"
      - "Classes cannot be imported into urls.py"
    answer: 1
    explanation: Django's URL resolver calls a function with (request, **kwargs). as_view() builds that function; each request gets a fresh instance, so attributes never leak between requests.
  - type: choice
    question: Which template does ListView with model = Event look for by default?
    options: ["event_list.html", "events/event_list.html", "events/list.html", "templates/events.html"]
    answer: 1
    explanation: The default is <app_label>/<model_name>_list.html. DetailView uses _detail, CreateView and UpdateView use _form, DeleteView uses _confirm_delete.
  - type: output
    question: What does this print?
    code: |
      class View: pass
      class LoginRequiredMixin: pass
      class EventCreateView(LoginRequiredMixin, View): pass
      print([c.__name__ for c in EventCreateView.__mro__])
    answer: "['EventCreateView', 'LoginRequiredMixin', 'View', 'object']"
    explanation: Python's method resolution order lists base classes left to right, so the mixin's dispatch() is found before the view's.
  - type: choice
    question: In a CreateView, where do you set event.organizer = request.user before saving?
    options: ["In get_context_data", "In form_valid, via form.instance.organizer = self.request.user, then return super().form_valid(form)", "In get_queryset", "In the template"]
    answer: 1
    explanation: form_valid runs only after validation. Setting form.instance before super().form_valid() means the saved object already has its organiser.
  - type: output
    question: What does this print?
    code: |
      class Base:
          def get_context_data(self):
              return {"object_list": [1, 2]}
      class Child(Base):
          def get_context_data(self):
              ctx = super().get_context_data()
              ctx["count"] = len(ctx["object_list"])
              return ctx
      print(Child().get_context_data())
    answer: "{'object_list': [1, 2], 'count': 2}"
    explanation: Calling super() first keeps everything the parent provides and then adds extra keys - the standard way to extend generic views.
  - type: output
    question: What does this print?
    code: |
      class View:
          def dispatch(self, method):
              handler = getattr(self, method, None)
              return handler() if handler else 405
      class Page(View):
          def get(self):
              return 200
      print(Page().dispatch("get"), Page().dispatch("delete"))
    answer: "200 405"
    explanation: dispatch looks up a method with the same name as the HTTP verb. Page has get() but no delete(), so the second call answers 405.
  - type: choice
    question: A logged-in user who is not the organiser opens the edit page of a view that uses LoginRequiredMixin and a UserPassesTestMixin. What happens?
    options:
      - "A redirect to the login page"
      - "A 403 Forbidden response"
      - "The edit form is shown read-only"
      - "A 404 because the object is hidden"
    answer: 1
    explanation: The login check passes, then test_func returns False for a signed-in user, which raises PermissionDenied (403). Only anonymous users are redirected to login.
exercise:
  prompt: >
    Finish `View.dispatch` for this mini framework. Lower-case the request method. If it is "head" and the class has
    no `head` method, use "get" instead (Django does this too). If the method is not in `http_method_names` or the
    class has no method with that name, return `(405, "Method Not Allowed")`. Otherwise call the handler with the
    request and the URL kwargs and return its result.
  language: python
  starter: |
    class View:
        http_method_names = ["get", "post", "put", "patch", "delete", "head", "options"]

        def __init__(self, **initkwargs):
            for key, value in initkwargs.items():
                setattr(self, key, value)

        @classmethod
        def as_view(cls, **initkwargs):
            def view(request, **kwargs):
                self = cls(**initkwargs)
                self.request, self.kwargs = request, kwargs
                return self.dispatch(request, **kwargs)
            return view

        def dispatch(self, request, **kwargs):
            # TODO: pick the handler by HTTP method, or return 405
            return self.get(request, **kwargs)

    class EventDetailView(View):
        def get(self, request, slug):
            return 200, f"detail of {slug}"

    class RegisterView(View):
        def get(self, request, slug):
            return 200, f"confirm {slug}"

        def post(self, request, slug):
            return 302, f"/events/{slug}/"

    detail = EventDetailView.as_view()
    register = RegisterView.as_view()
    print(detail({"method": "GET"}, slug="ai-meetup"))
    print(detail({"method": "POST"}, slug="ai-meetup"))
    print(detail({"method": "HEAD"}, slug="ai-meetup"))
    print(register({"method": "POST"}, slug="ai-meetup"))
    print(register({"method": "TRACE"}, slug="ai-meetup"))
    print(detail({"method": "BREW"}, slug="ai-meetup"))
  expectedOutput: |
    (200, 'detail of ai-meetup')
    (405, 'Method Not Allowed')
    (200, 'detail of ai-meetup')
    (302, '/events/ai-meetup/')
    (405, 'Method Not Allowed')
    (405, 'Method Not Allowed')
  hint: method = request["method"].lower(); handle the head fallback; then handler = getattr(self, method, None) if method in self.http_method_names else None.
  solution: |
    class View:
        http_method_names = ["get", "post", "put", "patch", "delete", "head", "options"]

        def __init__(self, **initkwargs):
            for key, value in initkwargs.items():
                setattr(self, key, value)

        @classmethod
        def as_view(cls, **initkwargs):
            def view(request, **kwargs):
                self = cls(**initkwargs)
                self.request, self.kwargs = request, kwargs
                return self.dispatch(request, **kwargs)
            return view

        def dispatch(self, request, **kwargs):
            method = request["method"].lower()
            if method == "head" and not hasattr(self, "head"):
                method = "get"
            handler = getattr(self, method, None) if method in self.http_method_names else None
            if handler is None:
                return 405, "Method Not Allowed"
            return handler(request, **kwargs)

    class EventDetailView(View):
        def get(self, request, slug):
            return 200, f"detail of {slug}"

    class RegisterView(View):
        def get(self, request, slug):
            return 200, f"confirm {slug}"

        def post(self, request, slug):
            return 302, f"/events/{slug}/"

    detail = EventDetailView.as_view()
    register = RegisterView.as_view()
    print(detail({"method": "GET"}, slug="ai-meetup"))
    print(detail({"method": "POST"}, slug="ai-meetup"))
    print(detail({"method": "HEAD"}, slug="ai-meetup"))
    print(register({"method": "POST"}, slug="ai-meetup"))
    print(register({"method": "TRACE"}, slug="ai-meetup"))
    print(detail({"method": "BREW"}, slug="ai-meetup"))
---

## Why it matters

Look back at the Campus Events views: list published events, show one event or 404, show a form and save it,
check the user owns the object, redirect after success. Every Django project writes these same shapes again and
again. **Class-based views (CBVs)** package them as reusable classes. With **generic views** a typical CRUD page is
five lines, and behaviour such as "login required" or "only the organiser" is added by mixing in a class. You will
meet CBVs in most professional codebases - and Django REST Framework is built on exactly the same ideas - so you
need to read them confidently, not just copy them.

## The simple explanation

A function view is one function that handles everything. A class-based view is a class where:

* `as_view()` (a class method) returns a normal view function for `urls.py`;
* each request creates a **new instance** and calls `dispatch()`;
* `dispatch()` looks at `request.method` and calls the method with that name: `get()`, `post()`... or returns
  **405** if there is none.

**Generic views** are ready-made subclasses for common jobs:

| Generic view | Job | Default template | Main hooks |
|---|---|---|---|
| `ListView` | list objects, optional pagination | `events/event_list.html` | `get_queryset`, `paginate_by` |
| `DetailView` | one object by `pk` or `slug`, else 404 | `events/event_detail.html` | `get_queryset`, `get_object` |
| `CreateView` | form to create | `events/event_form.html` | `form_valid`, `get_success_url` |
| `UpdateView` | form to edit | `events/event_form.html` | same |
| `DeleteView` | confirm and delete | `events/event_confirm_delete.html` | `success_url` |

You customise them by setting attributes (`model`, `paginate_by`) or overriding small methods, usually calling
`super()` first. **Mixins** add behaviour from the side: `LoginRequiredMixin`, `PermissionRequiredMixin`,
`UserPassesTestMixin`. Mixins go **to the left** of the view class, because Python looks up methods from left to
right (the MRO) and the mixin's `dispatch()` must run before the view does its work.

## Real-world analogy

A function view is a hand-written letter: complete freedom, but you write every line each time. A generic view is
a printed form from the campus office - "Event name: ____, Date: ____" - you fill in only what differs. Mixins
are rubber stamps you add on top: "STAFF ONLY", "ORGANISER SIGNATURE REQUIRED". The stamp has to be checked before
anyone processes the form, which is why it sits on top (leftmost).

## Code example

```python norun
# events/models.py - CreateView/UpdateView redirect here after saving
from django.urls import reverse

class Event(models.Model):
    # ... fields ...
    def get_absolute_url(self):
        return reverse("events:detail", kwargs={"slug": self.slug})
```

```python norun
# events/views.py
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.urls import reverse_lazy
from django.views.generic import CreateView, DeleteView, DetailView, ListView, UpdateView

from .forms import EventForm
from .models import Event


class EventListView(ListView):
    model = Event
    paginate_by = 10                       # adds page_obj and is_paginated to the context

    def get_queryset(self):
        return Event.objects.filter(is_published=True).select_related("venue").order_by("starts_at")


class EventDetailView(DetailView):
    model = Event                          # slug_url_kwarg="slug" and slug_field="slug" are the defaults

    def get_queryset(self):
        return Event.objects.filter(is_published=True)


class EventCreateView(LoginRequiredMixin, CreateView):
    model = Event
    form_class = EventForm

    def form_valid(self, form):
        form.instance.organizer = self.request.user
        return super().form_valid(form)    # saves and redirects to get_absolute_url()


class OrganizerOnlyMixin(UserPassesTestMixin):
    def test_func(self):
        return self.get_object().organizer == self.request.user


class EventUpdateView(LoginRequiredMixin, OrganizerOnlyMixin, UpdateView):
    model = Event
    form_class = EventForm


class EventDeleteView(LoginRequiredMixin, OrganizerOnlyMixin, DeleteView):
    model = Event
    success_url = reverse_lazy("events:list")   # lazy: urls.py is not loaded yet at import time
```

```python norun
# events/urls.py
app_name = "events"
urlpatterns = [
    path("", views.EventListView.as_view(), name="list"),
    path("new/", views.EventCreateView.as_view(), name="create"),
    path("<slug:slug>/", views.EventDetailView.as_view(), name="detail"),
    path("<slug:slug>/edit/", views.EventUpdateView.as_view(), name="edit"),
    path("<slug:slug>/delete/", views.EventDeleteView.as_view(), name="delete"),
    path("<slug:slug>/register/", views.register, name="register"),    # FBVs and CBVs mix freely
]
```

How the machinery fits together, in runnable plain Python:

```python
EVENTS = [
    {"title": "AI Meetup", "organizer": "rina", "is_published": True},
    {"title": "Robot Race", "organizer": "karim", "is_published": True},
    {"title": "Draft Party", "organizer": "rina", "is_published": False},
]

class View:
    @classmethod
    def as_view(cls):
        def view(request, **kwargs):
            self = cls()                       # a fresh instance for every request
            self.request = request
            return self.dispatch(request, **kwargs)
        return view

    def dispatch(self, request, **kwargs):
        handler = getattr(self, request["method"].lower(), None)
        return handler(request, **kwargs) if handler else (405, "Method Not Allowed")

class LoginRequiredMixin:
    def dispatch(self, request, **kwargs):
        if not request.get("user"):
            return 302, "/accounts/login/?next=" + request["path"]
        return super().dispatch(request, **kwargs)

class ListView(View):
    rows = []

    def get_queryset(self):
        return list(self.rows)

    def get_context_data(self):
        return {"object_list": self.get_queryset()}

    def get(self, request):
        context = self.get_context_data()
        return 200, ", ".join(e["title"] for e in context["object_list"]) or "(empty)"

class EventListView(ListView):
    rows = EVENTS

    def get_queryset(self):
        return [e for e in super().get_queryset() if e["is_published"]]

class MyEventsView(LoginRequiredMixin, ListView):
    rows = EVENTS

    def get_queryset(self):
        return [e for e in super().get_queryset() if e["organizer"] == self.request["user"]]

event_list = EventListView.as_view()
my_events = MyEventsView.as_view()
print(event_list({"method": "GET", "path": "/events/"}))
print(event_list({"method": "POST", "path": "/events/"}))
print(my_events({"method": "GET", "path": "/events/mine/", "user": "rina"}))
print(my_events({"method": "GET", "path": "/events/mine/"}))
print([c.__name__ for c in MyEventsView.__mro__])
```

## Step-by-step walkthrough

1. `as_view()` returns the inner `view` function; `urls.py` only ever sees functions. A new instance per request
   means `self.request` is safe to use.
2. `dispatch()` maps `GET` to `get()`. `EventListView` has no `post()`, so a POST gets 405 - the same thing
   `@require_GET` gave you in the function-view lesson, for free.
3. `EventListView.get_queryset()` calls `super()` and narrows the result. That pattern - override one hook, reuse
   the rest - is how you customise every generic view.
4. `MyEventsView` lists `LoginRequiredMixin` first. The printed MRO shows Python will find the mixin's `dispatch()`
   before `View.dispatch()`; the mixin checks the user and then calls `super().dispatch()` to continue the chain.
   An anonymous request is redirected to the login page with `?next=`.
5. In the real code, `form_valid` sets the organiser before saving, `get_absolute_url` tells CreateView and
   UpdateView where to go next, and `OrganizerOnlyMixin.test_func` returns 403 for logged-in non-owners.
6. `reverse_lazy` is needed in class attributes because they are evaluated when the module is imported, before the
   URLconf is ready.

## Another worked example

Organisers want their list of events paginated, three per page, with the page number read from the URL. This script
adds a small `PaginationMixin` to a list view, using the same override-and-call-`super()` pattern.

```python
class ListView:
    rows = []

    def __init__(self, query=None):
        self.query = query or {}

    def get_context_data(self):
        return {"object_list": list(self.rows)}

class PaginationMixin:
    paginate_by = 3

    def get_context_data(self):
        context = super().get_context_data()
        items = context["object_list"]
        pages = max(1, -(-len(items) // self.paginate_by))
        number = min(max(int(self.query.get("page", 1)), 1), pages)
        start = (number - 1) * self.paginate_by
        context["object_list"] = items[start:start + self.paginate_by]
        context["page"] = f"page {number} of {pages}"
        return context

class EventListView(PaginationMixin, ListView):
    rows = ["AI", "Robots", "Chess", "Music", "Drama", "Quiz", "Art"]

for query in [{}, {"page": "3"}, {"page": "99"}]:
    context = EventListView(query).get_context_data()
    print(context["page"], context["object_list"])
```

What is new here:

* A mixin can change the context, not only guard access in `dispatch()`.
* `-(-a // b)` is division rounded up, so 7 items at 3 per page make 3 pages.
* A page number that is too large is clamped to the last page. Django's real `ListView` instead returns 404.
* The output is `page 1 of 3 ['AI', 'Robots', 'Chess']`, then `page 3 of 3 ['Art']`, and the same line again for
  page `99`.

## Common mistakes

* **Mixin on the right.** `class EventCreateView(CreateView, LoginRequiredMixin)` - `CreateView.dispatch` is found
  first and the login check never runs. Mixins go left.
* **Forgetting `.as_view()`.** `path("", views.EventListView)` passes the class instead of a view function. Recent
  Django versions catch this in the system check (`urls.E009`, telling you to pass `EventListView.as_view()`);
  otherwise you get a `TypeError` about `__init__()` arguments as soon as the URL is requested.
* **Not calling `super()` in overrides.** Overriding `get_context_data` without `super()` drops `object_list`,
  `page_obj` and friends from the template.
* **Using `reverse()` in a class attribute.** It runs at import time and can fail with a circular import; use
  `reverse_lazy` or override `get_success_url()`.
* **Forcing everything into CBVs.** A one-off view with unusual flow is often clearer as a function. Choose the
  style that reads best.

## Try it yourself

Use the runnable plain-Python framework from this lesson.

1. Add a `post` method to `EventListView` that returns `(201, "created")`, then send a POST to `event_list`.
   *Expected:* `(201, 'created')` instead of 405.
2. Call `my_events` with `"user": "karim"`.
   *Expected:* `(200, 'Robot Race')`.
3. Change the class line to `class MyEventsView(ListView, LoginRequiredMixin)`, then print the MRO and make the
   anonymous call again.
   *Expected:* the MRO is `['MyEventsView', 'ListView', 'View', 'LoginRequiredMixin', 'object']`, so the login check
   never runs and the anonymous call crashes with `KeyError: 'user'` instead of redirecting.

Write down your prediction first, then run it and explain any difference.

## Mini assignment

Convert the Campus Events list, detail and create pages to `ListView`, `DetailView` and `CreateView`, keeping the
same URL names so no template changes are needed. Add `paginate_by = 5` and render the `page_obj` links. Then add
`EventUpdateView` with the organiser-only mixin and test it as the organiser, as another user (403) and logged out
(redirect). Finally, swap the order of the mixins in one view and observe what changes - then swap them back.

## Summary

* `as_view()` turns a class into a view function; `dispatch()` routes by HTTP method and returns 405 otherwise.
* Generic views (`ListView`, `DetailView`, `CreateView`, `UpdateView`, `DeleteView`) cover CRUD with defaults for
  templates and context names.
* Customise by overriding hooks such as `get_queryset`, `get_context_data` and `form_valid`, calling `super()`.
* Mixins add cross-cutting rules and belong on the left; use `reverse_lazy` in class attributes.
* You now have the full Django core toolkit; the next stage applies it to REST APIs with Django REST Framework.
