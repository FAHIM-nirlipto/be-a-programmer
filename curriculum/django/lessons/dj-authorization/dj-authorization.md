---
id: dj-authorization
title: "Authorization: Permissions, Groups and Object Rules"
module: dj-authorization
order: 1
difficulty: intermediate
minutes: 40
language: python
prerequisites: [dj-authentication]
objectives:
  - Use the automatic add/change/delete/view permissions and the app_label.codename format.
  - Assign permissions through groups and check them with has_perm, decorators and {{ perms }}.
  - Write object-level rules such as "only the organiser may edit this event".
  - Choose between 403, 404 and a login redirect when access is denied.
challenges: [dj-authorization-ch-permission-bug]
quiz:
  - type: choice
    question: Which permission string does Django create automatically for changing an Event in the events app?
    options: ["event.change", "events.change_event", "change_events_event", "events.Event.change"]
    answer: 1
    explanation: Permissions are named <app_label>.<action>_<model_name in lowercase>. The four default actions are add, change, delete and view.
  - type: choice
    question: An inactive user (is_active=False) has is_superuser=True. What does user.has_perm("events.add_event") return with the default ModelBackend?
    options: ["True, superusers have every permission", "False, inactive users have no permissions", "It raises PermissionDenied", "It depends on the user's groups"]
    answer: 1
    explanation: ModelBackend returns no permissions for inactive users. The superuser shortcut only applies to active accounts.
  - type: output
    question: What does this print?
    code: |
      perms = {"events.add_event", "events.view_event"}
      print("events.change_event" in perms, len({p.split(".")[0] for p in perms}))
    answer: "False 1"
    explanation: change_event is not in the set; both permissions belong to the single app label "events".
  - type: choice
    question: What does @permission_required("events.add_event", raise_exception=True) do for a logged-in user without that permission?
    options: ["Redirects to the login page", "Returns 403 Forbidden", "Returns 404", "Runs the view anyway and logs a warning"]
    answer: 1
    explanation: With raise_exception=True it raises PermissionDenied, which Django renders as 403. Without it, the user is sent to the login page - confusing for someone already logged in.
  - type: output
    question: What does this print?
    code: |
      def can_edit(user, event):
          return user["superuser"] or event["organizer"] == user["name"]
      rina = {"name": "rina", "superuser": False}
      print(can_edit(rina, {"organizer": "rina"}), can_edit(rina, {"organizer": "karim"}))
    answer: "True False"
    explanation: An object-level rule compares the user with a field of the specific object, so the same user gets different answers for different events.
  - type: output
    question: A user has one permission of their own and belongs to two groups. What does this print?
    code: |
      groups = {
          "Organizers": {"events.add_event"},
          "Moderators": {"events.change_event", "events.delete_event"},
      }
      perms = {"events.view_event"}
      for name in ["Organizers", "Moderators"]:
          perms |= groups[name]
      print(len(perms), "events.delete_event" in perms, "events.publish_event" in perms)
    answer: "4 True False"
    explanation: A user's permissions are the union of their own permissions and those of every group they belong to - 1 + 1 + 2 = 4 here. publish_event was never granted to the user or to either group, so it is missing.
  - type: choice
    question: "The template shows the Delete button only inside `{% if perms.events.delete_event %}`, and the delete view has only `@login_required`. Sami, a plain student, sends a POST to /events/ai-meetup/delete/ with a script. What happens?"
    options:
      - "Nothing - the button was hidden, so the URL does not work for him"
      - "The event is deleted, because the view never checks the permission"
      - "Django returns 403 automatically because the template check failed"
      - "He is redirected to the login page"
    answer: 1
    explanation: A template check only decides what is drawn on the page. The view is the only place that can stop the action, and here it only asks "is somebody logged in?". Sami is logged in, so the delete runs. Every view must repeat the rule on the server.
  - type: output
    question: What does this print?
    code: |
      events = [{"slug": "a", "organizer": "rina"}, {"slug": "b", "organizer": "karim"}]
      mine = [e["slug"] for e in events if e["organizer"] == "rina"]
      print(mine, "b" in mine)
    answer: "['a'] False"
    explanation: This is authorization by filtering. Looking up event b inside Rina's own list finds nothing, which in a view becomes a 404.
  - type: choice
    question: An edit view does get_object_or_404(Event, slug=slug, organizer=request.user). What does another logged-in user get?
    options: ["200 with the edit form", "403 Forbidden", "404 Not Found", "500 Server Error"]
    answer: 2
    explanation: The ownership condition is part of the lookup, so for anyone else no row matches. This also hides whether the event exists. Note that it shuts out moderators too, unless you handle them separately.
exercise:
  prompt: >
    Implement `can_delete(user, event)` with these rules, checked in this order: inactive users may never delete;
    superusers always may; anyone holding the permission "events.delete_event" (directly or through a group) may;
    the organiser may delete their own event only while it has no registrations; everyone else may not.
  language: python
  starter: |
    GROUPS = {"Moderators": {"events.delete_event", "events.change_event"}}

    USERS = {
        "admin": {"active": True, "superuser": True, "perms": set(), "groups": []},
        "rina": {"active": True, "superuser": False, "perms": {"events.add_event"}, "groups": []},
        "karim": {"active": True, "superuser": False, "perms": set(), "groups": ["Moderators"]},
        "sami": {"active": True, "superuser": False, "perms": set(), "groups": []},
        "old": {"active": False, "superuser": True, "perms": set(), "groups": []},
    }

    EVENTS = {
        "ai-meetup": {"organizer": "rina", "registrations": 0},
        "robot-race": {"organizer": "rina", "registrations": 3},
    }

    def all_perms(user):
        result = set(user["perms"])
        for group in user["groups"]:
            result |= GROUPS[group]
        return result

    def can_delete(user, event, username):
        # TODO: apply the rules from the task, in order
        return event["organizer"] == username

    for name, slug in [("admin", "ai-meetup"), ("rina", "ai-meetup"), ("rina", "robot-race"),
                       ("karim", "robot-race"), ("sami", "ai-meetup"), ("old", "ai-meetup")]:
        print(name, slug, can_delete(USERS[name], EVENTS[slug], name))
  expectedOutput: |
    admin ai-meetup True
    rina ai-meetup True
    rina robot-race False
    karim robot-race True
    sami ai-meetup False
    old ai-meetup False
  hint: Use early returns - if not active return False; if superuser return True; if "events.delete_event" in all_perms(user) return True; finally return organiser and registrations == 0.
  solution: |
    GROUPS = {"Moderators": {"events.delete_event", "events.change_event"}}

    USERS = {
        "admin": {"active": True, "superuser": True, "perms": set(), "groups": []},
        "rina": {"active": True, "superuser": False, "perms": {"events.add_event"}, "groups": []},
        "karim": {"active": True, "superuser": False, "perms": set(), "groups": ["Moderators"]},
        "sami": {"active": True, "superuser": False, "perms": set(), "groups": []},
        "old": {"active": False, "superuser": True, "perms": set(), "groups": []},
    }

    EVENTS = {
        "ai-meetup": {"organizer": "rina", "registrations": 0},
        "robot-race": {"organizer": "rina", "registrations": 3},
    }

    def all_perms(user):
        result = set(user["perms"])
        for group in user["groups"]:
            result |= GROUPS[group]
        return result

    def can_delete(user, event, username):
        if not user["active"]:
            return False
        if user["superuser"]:
            return True
        if "events.delete_event" in all_perms(user):
            return True
        return event["organizer"] == username and event["registrations"] == 0

    for name, slug in [("admin", "ai-meetup"), ("rina", "ai-meetup"), ("rina", "robot-race"),
                       ("karim", "robot-race"), ("sami", "ai-meetup"), ("old", "ai-meetup")]:
        print(name, slug, can_delete(USERS[name], EVENTS[slug], name))
---

## Why it matters

Authentication told Campus Events *who* is visiting. Now the site has to decide what each person may do: any
student may register, only some people may create events, an organiser may edit *their own* event but not someone
else's, and the student-union moderators may remove anything offensive. Mistakes here are among the most common
real-world security bugs - "broken access control" sits at the top of the OWASP Top 10. The fix is rarely
clever code; it is a clear set of rules applied consistently in every view.

## The simple explanation

Django gives you three layers of building blocks:

1. **Flags on the user**: `is_active` (may log in at all), `is_staff` (may enter the admin site),
   `is_superuser` (has every permission).
2. **Model permissions**: for every model, `migrate` creates four permissions - `add`, `change`, `delete`, `view`.
   Their full name is `<app_label>.<action>_<modelname>`, e.g. `events.add_event`. You can add your own in
   `Meta.permissions`.
3. **Groups**: a named bag of permissions ("Organizers", "Moderators"). Put users in groups instead of granting
   permissions one by one.

You check them with `user.has_perm("events.add_event")`, the `@permission_required` decorator,
`PermissionRequiredMixin` for class-based views, or `{% if perms.events.add_event %}` in templates.

Model permissions answer "may this user change events *in general*?". They do not answer "may Rina change
*this* event?". The default `ModelBackend` has no object-level permissions, so rules about a specific object - the
organiser rule - are written by you, in the view or in a model method, usually by comparing a field with
`request.user`.

## Real-world analogy

A university building has a key card system. Your card opens the main door if it is active (authentication plus
`is_active`). The card also carries roles - "Lab assistant", "Cleaner" - that open whole categories of doors
(groups and model permissions). But your locker is different: the system does not care about your role, only
whether *this* locker is assigned to *you* (an object-level rule). The facilities manager's master card opens
everything (superuser) - unless it has been deactivated, in which case it opens nothing.

## Code example

```python norun
# events/models.py (extra permission for publishing)
class Event(models.Model):
    # ... fields from the Models lesson ...
    class Meta:
        permissions = [("publish_event", "Can publish event")]

    def can_be_edited_by(self, user):
        return user.is_active and (user == self.organizer or user.has_perm("events.change_event"))
```

```python norun
# events/views.py
from django.contrib.auth.decorators import login_required, permission_required
from django.core.exceptions import PermissionDenied

@login_required
@permission_required("events.add_event", raise_exception=True)
def event_create(request):
    ...

@login_required
def event_edit(request, slug):                     # path("<slug:slug>/edit/", views.event_edit, name="edit")
    event = get_object_or_404(Event, slug=slug)
    if not event.can_be_edited_by(request.user):
        raise PermissionDenied                     # 403
    ...

@login_required
def my_events(request):                            # authorization by filtering
    events = Event.objects.filter(organizer=request.user)
    return render(request, "events/my_events.html", {"events": events})
```

```html
{% if perms.events.add_event %}
  <a href="{% url 'events:create' %}">Create event</a>
{% endif %}
```

Groups are created in the admin, or in code with `Group.objects.create(name="Organizers")` followed by
`group.permissions.add(Permission.objects.get(codename="add_event"))` and `user.groups.add(group)`.

The same logic, runnable:

```python
GROUP_PERMS = {"Organizers": {"events.add_event", "events.change_event"}}

class User:
    def __init__(self, username, is_active=True, is_superuser=False, perms=(), groups=()):
        self.username = username
        self.is_active = is_active
        self.is_superuser = is_superuser
        self.perms = set(perms)
        self.groups = list(groups)

    def get_all_permissions(self):
        result = set(self.perms)
        for group in self.groups:
            result |= GROUP_PERMS[group]
        return result

    def has_perm(self, perm):
        if not self.is_active:
            return False
        if self.is_superuser:
            return True
        return perm in self.get_all_permissions()

def can_edit(user, event):
    if not user.is_active:
        return False
    return event["organizer"] == user.username or user.has_perm("events.change_event")

rina = User("rina")
karim = User("karim", groups=["Organizers"])
boss = User("boss", is_superuser=True)
gone = User("gone", is_active=False, is_superuser=True)
event = {"title": "AI Meetup", "organizer": "rina"}

for u in (rina, karim, boss, gone):
    print(u.username, u.has_perm("events.add_event"), can_edit(u, event))
```

## Step-by-step walkthrough

1. `has_perm` mirrors `ModelBackend`: inactive users get nothing, active superusers get everything, everyone else
   gets the union of their own and their groups' permissions. That is why `gone` prints `False False` even though
   it is a superuser.
2. `rina` has no model permissions at all, yet `can_edit` is `True` for her own event - the object-level rule
   (`organizer == user`) grants it.
3. `karim` gets `events.add_event` and `events.change_event` from the Organizers group, so he may edit any event.
   Decide deliberately whether that is what you want; often moderators need `change` and organisers do not.
4. In Django, `@login_required` runs first (outermost), so anonymous users are sent to log in; then
   `@permission_required(..., raise_exception=True)` returns 403 for logged-in users who lack the permission.
5. `raise PermissionDenied` anywhere in a view becomes a 403 response (your `403.html` template in production).
6. Filtering a queryset by `organizer=request.user` is authorization too: users simply never see rows that are not
   theirs. For private objects, returning **404** instead of 403 avoids revealing that the object exists.

## Another worked example

The first program answered yes or no. A view has to do more: pick the **right response** for each kind of denial.
Here a private guest list can be seen only by its organiser or a moderator.

```python
EVENTS = {
    "ai-meetup": {"organizer": "rina", "published": True, "guests": ["sami", "tania"]},
    "secret-plan": {"organizer": "rina", "published": False, "guests": []},
}
MODERATORS = {"karim"}

def guest_list(user, slug):
    if user is None:                                   # not logged in
        return 302, f"/accounts/login/?next=/events/{slug}/guests/"
    event = EVENTS.get(slug)
    if event is None:
        return 404, "Not Found"
    allowed = user == event["organizer"] or user in MODERATORS
    if not allowed:
        if not event["published"]:
            return 404, "Not Found"                    # do not reveal a hidden event
        return 403, "Forbidden"
    return 200, ", ".join(event["guests"]) or "no guests yet"

for user, slug in [(None, "ai-meetup"), ("sami", "ai-meetup"), ("sami", "secret-plan"),
                   ("rina", "secret-plan"), ("karim", "ai-meetup"), ("rina", "nothing")]:
    print(user, slug, "->", *guest_list(user, slug))
```

What is new here:

* **302** for an anonymous visitor: logging in might solve the problem, and `next` brings them back. The first
  line is `None ai-meetup -> 302 /accounts/login/?next=/events/ai-meetup/guests/`.
* **403** when the user is known, the object is public and the rule says no: `sami ai-meetup -> 403 Forbidden`.
* **404** for a hidden object, so `sami secret-plan -> 404 Not Found` looks the same as `rina nothing -> 404 Not
  Found`.
* The organiser and the moderator get through: `rina secret-plan -> 200 no guests yet` and
  `karim ai-meetup -> 200 sami, tania`.

## Common mistakes

* **Hiding the button but not protecting the view.** `{% if perms... %}` only changes what is shown. Anyone can
  still type `/events/new/` or send a POST. Always check in the view.
* **Checking permissions with the wrong format.** `has_perm("add_event")` or `has_perm("events.Event.add")` is
  always `False`. It must be `app_label.codename`.
* **Stale permission cache.** Django caches permissions on the user object. After adding a user to a group in the
  same request or test, re-fetch the user (`User.objects.get(pk=user.pk)`) before calling `has_perm` again.
* **Only checking on GET.** An edit view that checks ownership when showing the form but not when handling the POST
  is wide open.
* **Using `is_staff` as "may edit content".** `is_staff` only means "may log into the admin". Use permissions.

## Try it yourself

Three short drills. Write each one in the Playground, run it, and compare with the expected result.

1. **A new group.** In the first program add a `Moderators` group with `events.delete_event`, create a user in it
   and print `has_perm("events.delete_event")`. *Expected:* `True`.
2. **Union of permissions.** Give one user the groups `Organizers` and `Moderators` and print the number of
   permissions from `get_all_permissions()`. *Expected:* `3`.
3. **Publish rule.** Write `can_publish(user, event)`: the user must be active and have `events.publish_event`, and
   the event must not already be published. Print it for a user with the permission and a draft event, then for the
   same user and a published event. *Expected:* `True` and then `False`.

When a permission check says no and you expected yes, print `get_all_permissions()` and compare the strings
character by character.

## Mini assignment

Add an `event_edit` view and URL to Campus Events. Create two groups in the admin - Organizers (`add_event`) and
Moderators (`change_event`, `delete_event`) - and three test users: an organiser, a moderator and a plain student.
Log in as each and write down which pages return 200, 302 and 403. Then add a custom `publish_event` permission,
run `makemigrations` and `migrate`, and use it to show a **Publish** button only to Moderators - and to reject the
POST in the view for everyone else.

## Summary

* Authorization decides *what* an authenticated user may do.
* Every model gets `add`, `change`, `delete` and `view` permissions named `app_label.action_model`.
* Grant permissions through groups; check with `has_perm`, `@permission_required`, `PermissionRequiredMixin` or
  `{{ perms }}`.
* Object-level rules ("only the organiser") are your own code; enforce them in the view, on every method.
* Next: middleware - code that runs around every request, including the one that sets `request.user`.
