---
title: "Authorization: Permission, Group ও Object Rule"
objectives:
  - স্বয়ংক্রিয় add/change/delete/view permission এবং app_label.codename বিন্যাস ব্যবহার করা।
  - group-এর মাধ্যমে permission দেওয়া এবং has_perm, decorator ও {{ perms }} দিয়ে তা যাচাই করা।
  - "\"শুধু organizer-ই এই ইভেন্ট সম্পাদনা করতে পারবে\" এর মতো object-level নিয়ম লেখা।"
  - access নাকচ হলে 403, 404 ও login redirect-এর মধ্যে সঠিকটি বেছে নেওয়া।
quiz:
  - question: events app-এর Event পরিবর্তনের জন্য Django স্বয়ংক্রিয়ভাবে কোন permission স্ট্রিং তৈরি করে?
    options: ["event.change", "events.change_event", "change_events_event", "events.Event.change"]
    explanation: permission-এর নাম <app_label>.<action>_<lowercase-এ model_name>। ডিফল্ট চারটি action হলো add, change, delete ও view।
  - question: একজন inactive ব্যবহারকারীর (is_active=False) is_superuser=True। ডিফল্ট ModelBackend-এ user.has_perm("events.add_event") কী রিটার্ন করে?
    options: ["True, superuser-এর সব permission আছে", "False, inactive ব্যবহারকারীর কোনো permission নেই", "PermissionDenied তোলে", "ব্যবহারকারীর group-এর উপর নির্ভর করে"]
    explanation: ModelBackend inactive ব্যবহারকারীকে কোনো permission দেয় না। superuser-এর সুবিধা কেবল active account-এ প্রযোজ্য।
  - question: এটি কী প্রিন্ট করে?
    explanation: change_event set-টিতে নেই; দুটি permission-ই একটিমাত্র app label "events"-এর।
  - question: permission নেই এমন একজন logged-in ব্যবহারকারীর বেলায় @permission_required("events.add_event", raise_exception=True) কী করে?
    options: ["login পেজে redirect করে", "403 Forbidden রিটার্ন করে", "404 রিটার্ন করে", "তবুও view চালায় এবং একটি warning লেখে"]
    explanation: raise_exception=True থাকলে এটি PermissionDenied তোলে, যা Django 403 হিসেবে render করে। না থাকলে ব্যবহারকারীকে login পেজে পাঠানো হয় - আগে থেকে লগইন করা কারও জন্য যা বিভ্রান্তিকর।
  - question: এটি কী প্রিন্ট করে?
    explanation: object-level নিয়ম ব্যবহারকারীকে নির্দিষ্ট অবজেক্টের একটি field-এর সাথে তুলনা করে, তাই একই ব্যবহারকারী ভিন্ন ভিন্ন ইভেন্টে ভিন্ন উত্তর পায়।
  - question: একজন ব্যবহারকারীর নিজের একটি permission আছে এবং সে দুটি group-এর সদস্য। এটি কী প্রিন্ট করে?
    explanation: ব্যবহারকারীর permission হলো তার নিজের এবং সব group-এর permission-এর union - এখানে 1 + 1 + 2 = 4। publish_event ব্যবহারকারী বা কোনো group-কেই দেওয়া হয়নি, তাই এটি নেই।
  - question: "template শুধু `{% if perms.events.delete_event %}`-এর ভেতরে Delete বোতাম দেখায়, আর delete view-তে আছে শুধু `@login_required`। সাধারণ ছাত্র Sami একটি script দিয়ে /events/ai-meetup/delete/ এ POST পাঠাল। কী হবে?"
    options:
      - "কিছুই না - বোতাম লুকানো ছিল, তাই URL-টি তার জন্য কাজ করে না"
      - "ইভেন্টটি মুছে যাবে, কারণ view কখনো permission যাচাই করে না"
      - "template-এর যাচাই ব্যর্থ হওয়ায় Django নিজে থেকেই 403 দেবে"
      - "তাকে login পেজে redirect করা হবে"
    explanation: template-এর যাচাই শুধু ঠিক করে পেজে কী আঁকা হবে। কাজটি থামানোর একমাত্র জায়গা view, আর এখানে সেটি শুধু জিজ্ঞেস করে "কেউ কি লগইন করা আছে?"। Sami লগইন করা, তাই delete চলে। প্রতিটি view-কে সার্ভারে নিয়মটি আবার প্রয়োগ করতে হবে।
  - question: এটি কী প্রিন্ট করে?
    explanation: এটি filtering দিয়ে authorization। Rina-র নিজের লিস্টের ভেতরে ইভেন্ট b খুঁজলে কিছুই পাওয়া যায় না, যা view-তে 404 হয়ে যায়।
  - question: একটি edit view করে get_object_or_404(Event, slug=slug, organizer=request.user)। অন্য একজন logged-in ব্যবহারকারী কী পাবে?
    options: ["edit form-সহ 200", "403 Forbidden", "404 Not Found", "500 Server Error"]
    explanation: মালিকানার শর্তটি lookup-এরই অংশ, তাই অন্য কারও জন্য কোনো row মেলে না। এতে ইভেন্টটি আছে কিনা তা-ও লুকানো থাকে। খেয়াল করুন, আলাদা করে না সামলালে এটি moderator-দেরও আটকে দেয়।
exercise:
  prompt: >
    এই নিয়মগুলো দিয়ে `can_delete(user, event)` লিখুন, এই ক্রমে যাচাই করে: inactive ব্যবহারকারী কখনোই মুছতে পারবে না;
    superuser সবসময় পারবে; যার "events.delete_event" permission আছে (সরাসরি বা group থেকে) সে পারবে; organizer নিজের
    ইভেন্ট মুছতে পারবে কেবল যতক্ষণ তাতে কোনো registration নেই; বাকি কেউ পারবে না।
  hint: তাড়াতাড়ি return করুন - active না হলে return False; superuser হলে return True; "events.delete_event" all_perms(user)-এ থাকলে return True; শেষে organizer মিল এবং registrations == 0 রিটার্ন করুন।
---

## কেন এটা গুরুত্বপূর্ণ

Authentication Campus Events-কে জানিয়েছে *কে* এসেছে। এবার সাইটকে ঠিক করতে হবে প্রত্যেকে কী করতে পারবে: যেকোনো ছাত্র রেজিস্টার
করতে পারে, কেবল কিছু মানুষ ইভেন্ট তৈরি করতে পারে, একজন organizer *নিজের* ইভেন্ট সম্পাদনা করতে পারেন কিন্তু অন্যেরটা নয়, আর
ছাত্র সংসদের moderator-রা আপত্তিকর যেকোনো কিছু সরাতে পারেন। এখানকার ভুলই বাস্তবের সবচেয়ে সাধারণ security বাগগুলোর মধ্যে পড়ে -
"broken access control" বসে আছে OWASP Top 10-এর শীর্ষে। সমাধান সাধারণত চতুর কোনো কোড নয়; বরং স্পষ্ট কিছু নিয়ম, যা প্রতিটি view-তে
ধারাবাহিকভাবে প্রয়োগ করা হয়।

## সহজ ব্যাখ্যা

Django তিন স্তরের building block দেয়:

1. **ব্যবহারকারীর flag**: `is_active` (আদৌ লগইন করতে পারে কিনা), `is_staff` (admin সাইটে ঢুকতে পারে), `is_superuser`
   (সব permission আছে)।
2. **Model permission**: প্রতিটি model-এর জন্য `migrate` চারটি permission তৈরি করে - `add`, `change`, `delete`, `view`। পুরো নাম
   `<app_label>.<action>_<modelname>`, যেমন `events.add_event`। নিজেরটাও `Meta.permissions`-এ যোগ করতে পারেন।
3. **Group**: permission-এর একটি নামওয়ালা থলে ("Organizers", "Moderators")। একটি একটি করে permission না দিয়ে ব্যবহারকারীকে
   group-এ রাখুন।

যাচাই করেন `user.has_perm("events.add_event")`, `@permission_required` decorator, class-based view-এর জন্য
`PermissionRequiredMixin`, অথবা template-এ `{% if perms.events.add_event %}` দিয়ে।

Model permission উত্তর দেয় "এই ব্যবহারকারী কি *সাধারণভাবে* ইভেন্ট বদলাতে পারে?"। "Rina কি *এই* ইভেন্টটি বদলাতে পারে?" এর উত্তর
দেয় না। ডিফল্ট `ModelBackend`-এ কোনো object-level permission নেই, তাই নির্দিষ্ট অবজেক্ট নিয়ে নিয়ম - organizer-এর নিয়মটি - আপনি
নিজেই লেখেন, view-তে বা model-এর মেথডে, সাধারণত একটি field-কে `request.user`-এর সাথে তুলনা করে।

## বাস্তব জীবনের উপমা

একটি বিশ্ববিদ্যালয় ভবনে key card system আছে। আপনার card সক্রিয় থাকলে মূল দরজা খোলে (authentication ও `is_active`)। card-এ
ভূমিকাও লেখা থাকে - "Lab assistant", "Cleaner" - যা পুরো এক শ্রেণির দরজা খোলে (group ও model permission)। কিন্তু আপনার locker আলাদা:
system আপনার ভূমিকা নিয়ে ভাবে না, শুধু দেখে *এই* locker-টি *আপনাকে* দেওয়া হয়েছে কিনা (object-level নিয়ম)। facilities manager-এর
master card সবকিছু খোলে (superuser) - যদি না সেটি নিষ্ক্রিয় করা হয়, তখন কিছুই খোলে না।

## কোড উদাহরণ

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

group তৈরি হয় admin-এ, অথবা কোডে `Group.objects.create(name="Organizers")` দিয়ে, তারপর
`group.permissions.add(Permission.objects.get(codename="add_event"))` ও `user.groups.add(group)`।

একই logic, রান-যোগ্য রূপে:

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

## ধাপে ধাপে বিশ্লেষণ

1. `has_perm` `ModelBackend`-এর অনুকরণ: inactive ব্যবহারকারী কিছুই পায় না, active superuser সব পায়, বাকিরা পায় নিজের ও group-এর
   permission-এর union। এ কারণেই superuser হওয়া সত্ত্বেও `gone` প্রিন্ট করে `False False`।
2. `rina`-র কোনো model permission-ই নেই, তবু নিজের ইভেন্টে `can_edit` `True` - object-level নিয়ম (`organizer == user`) তা দেয়।
3. `karim` Organizers group থেকে `events.add_event` ও `events.change_event` পায়, তাই সে যেকোনো ইভেন্ট সম্পাদনা করতে পারে। এটাই চান
   কিনা ভেবে ঠিক করুন; প্রায়ই moderator-দের `change` লাগে, organizer-দের নয়।
4. Django-তে `@login_required` আগে চলে (সবচেয়ে বাইরে), তাই anonymous ব্যবহারকারী লগইন পেজে যায়; তারপর
   `@permission_required(..., raise_exception=True)` permission-হীন logged-in ব্যবহারকারীকে 403 দেয়।
5. view-এর যেকোনো জায়গায় `raise PermissionDenied` একটি 403 রেসপন্স হয়ে যায় (production-এ আপনার `403.html` template)।
6. `organizer=request.user` দিয়ে queryset filter করাও authorization: ব্যবহারকারী কখনো অন্যের row দেখতেই পায় না। private অবজেক্টে
   403-এর বদলে **404** দিলে অবজেক্টটি যে আছে তা প্রকাশ পায় না।

## আরেকটি উদাহরণ

প্রথম প্রোগ্রামটি হ্যাঁ বা না উত্তর দিয়েছে। view-কে আরও কিছু করতে হয়: প্রতি ধরনের নাকচের জন্য **সঠিক রেসপন্সটি** বেছে নিতে হয়।
এখানে একটি private অতিথি-তালিকা দেখতে পারেন কেবল organizer অথবা moderator।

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

এখানে নতুন যা আছে:

* anonymous দর্শকের জন্য **302**: লগইন করলে সমস্যা মিটতে পারে, আর `next` তাকে ফিরিয়ে আনে। প্রথম লাইনটি
  `None ai-meetup -> 302 /accounts/login/?next=/events/ai-meetup/guests/`।
* ব্যবহারকারী চেনা, অবজেক্টটি public এবং নিয়ম না বললে **403**: `sami ai-meetup -> 403 Forbidden`।
* লুকানো অবজেক্টে **404**, তাই `sami secret-plan -> 404 Not Found` দেখতে `rina nothing -> 404 Not Found`-এর মতোই।
* organizer ও moderator পার হয়ে যায়: `rina secret-plan -> 200 no guests yet` এবং `karim ai-meetup -> 200 sami, tania`।

## সাধারণ ভুলগুলো

* **বোতাম লুকিয়ে view রক্ষা না করা।** `{% if perms... %}` শুধু বদলায় কী দেখানো হবে। যে কেউ এখনো `/events/new/` টাইপ করতে বা POST
  পাঠাতে পারে। সবসময় view-তে যাচাই করুন।
* **ভুল বিন্যাসে permission যাচাই।** `has_perm("add_event")` বা `has_perm("events.Event.add")` সবসময় `False`। হতে হবে
  `app_label.codename`।
* **বাসি permission cache।** Django user অবজেক্টে permission cache করে। একই রিকোয়েস্ট বা টেস্টে ব্যবহারকারীকে group-এ যোগ করার পর
  আবার `has_perm` কল করার আগে user-টি আবার আনুন (`User.objects.get(pk=user.pk)`)।
* **শুধু GET-এ যাচাই।** যে edit view form দেখানোর সময় মালিকানা যাচাই করে কিন্তু POST সামলানোর সময় করে না, সেটি পুরোপুরি খোলা।
* **`is_staff`-কে "content সম্পাদনা করতে পারে" ধরা।** `is_staff` মানে শুধু "admin-এ লগইন করতে পারে"। permission ব্যবহার করুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। প্রতিটি Playground-এ লিখুন, রান করুন, তারপর প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **নতুন group।** প্রথম প্রোগ্রামে `events.delete_event` সহ একটি `Moderators` group যোগ করুন, তাতে একজন ব্যবহারকারী তৈরি করুন এবং
   `has_perm("events.delete_event")` প্রিন্ট করুন। *প্রত্যাশিত:* `True`।
2. **permission-এর union।** একজন ব্যবহারকারীকে `Organizers` ও `Moderators` group দিন এবং `get_all_permissions()`-এর permission সংখ্যা
   প্রিন্ট করুন। *প্রত্যাশিত:* `3`।
3. **publish-এর নিয়ম।** `can_publish(user, event)` লিখুন: ব্যবহারকারী active হতে হবে ও `events.publish_event` থাকতে হবে, আর ইভেন্টটি
   আগে থেকে published হতে পারবে না। permission-ওয়ালা ব্যবহারকারী ও একটি draft ইভেন্টের জন্য প্রিন্ট করুন, তারপর একই ব্যবহারকারী ও
   published ইভেন্টের জন্য। *প্রত্যাশিত:* `True`, তারপর `False`।

যেখানে হ্যাঁ আশা করেছিলেন সেখানে permission যাচাই না বললে `get_all_permissions()` প্রিন্ট করে স্ট্রিংগুলো অক্ষরে অক্ষরে মিলিয়ে দেখুন।

## ছোট অ্যাসাইনমেন্ট

Campus Events-এ একটি `event_edit` view ও URL যোগ করুন। admin-এ দুটি group তৈরি করুন - Organizers (`add_event`) ও Moderators
(`change_event`, `delete_event`) - এবং তিনজন test user: একজন organizer, একজন moderator, একজন সাধারণ ছাত্র। প্রত্যেকের পরিচয়ে লগইন
করে লিখে রাখুন কোন পেজ 200, 302 ও 403 দেয়। তারপর একটি custom `publish_event` permission যোগ করুন, `makemigrations` ও `migrate`
চালান, এবং সেটি দিয়ে শুধু Moderators-কে **Publish** বোতাম দেখান - আর বাকি সবার POST view-তে ফিরিয়ে দিন।

## সারসংক্ষেপ

* Authorization ঠিক করে একজন authenticated ব্যবহারকারী *কী* করতে পারবে।
* প্রতিটি model পায় `add`, `change`, `delete` ও `view` permission, নাম `app_label.action_model`।
* group-এর মাধ্যমে permission দিন; যাচাই করুন `has_perm`, `@permission_required`, `PermissionRequiredMixin` বা `{{ perms }}` দিয়ে।
* object-level নিয়ম ("শুধু organizer") আপনার নিজের কোড; প্রতিটি মেথডে view-তে তা প্রয়োগ করুন।
* এরপর: middleware - প্রতিটি রিকোয়েস্টের চারপাশে চলা কোড, যার মধ্যে `request.user` বসায় এমনটিও আছে।
