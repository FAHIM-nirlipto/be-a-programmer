---
title: সফটওয়্যার ডেভেলপমেন্ট লাইফসাইকেল
objectives:
  - সফটওয়্যার ডেভেলপমেন্ট লাইফসাইকেলের ধাপগুলোর নাম এবং প্রতিটিতে কী ঘটে তা বলা।
  - waterfall ও agile কাজের ধরন দুটির তুলনা করা।
  - Scrum এর মূল বিষয়গুলো ব্যাখ্যা করা - backlog, sprint, stand-up, review ও retrospective।
  - environment (dev, test, staging, production) এবং CI/CD কীভাবে কোডকে ব্যবহারকারীর কাছে পৌঁছে দেয় তা বর্ণনা করা।
quiz:
  - question: ব্যবহারকারীদের আসলে কী দরকার, তা আপনি কোন ধাপে খুঁজে বের করেন?
    options: ["Deployment", "Requirements / analysis", "Maintenance", "Testing"]
    explanation: ডিজাইন ও কোডিং শুরুর আগে requirements analysis একটি অস্পষ্ট ধারণাকে নির্দিষ্ট, টেস্ট করা যায় এমন চাহিদায় রূপ দেয়।
  - question: waterfall ও agile এর মূল পার্থক্য কী?
    options:
      - "agile এ কোনো পরিকল্পনাই নেই"
      - "waterfall প্রতিটি ধাপ ক্রমানুসারে একবার শেষ করে; agile ছোট ছোট চক্রে সব ধাপ বারবার করে"
      - "waterfall শুধু জাভা প্রজেক্টের জন্য"
      - "agile সফটওয়্যার টেস্ট করে না"
    explanation: agile ছোট ছোট iteration এ কাজ করে, প্রতিটিতে পরিকল্পনা, তৈরি, টেস্ট ও ডেলিভারি হয়; waterfall পুরো প্রজেক্টের জন্য প্রতিটি ধাপ একবারই করে।
  - question: এটি কী প্রিন্ট করে?
    explanation: গোনা শুরু হয় 0 থেকে, তাই index("test") হলো 2, সাথে 1 যোগ করলে 3; লিস্টে আইটেম 4টি।
  - question: আসল গ্রাহকরা সফটওয়্যারটি কোথায় ব্যবহার করবে?
    options: ["development environment", "staging environment", "production environment", "আপনার ল্যাপটপ"]
    explanation: production হলো live সিস্টেম। staging হলো শেষ যাচাইয়ের জন্য একটি কপি, আর dev ডেভেলপারদের জন্য।
  - question: এটি কী প্রিন্ট করে?
    explanation: শুধু শেষ হওয়া story গোনা হয় - 5 + 8 + 2 = 15। এই যোগফলই ওই sprint এ টিমের velocity।
  - question: এটি কী প্রিন্ট করে?
    explanation: এরই মধ্যে 3টি আইটেম in progress এ আছে এবং সীমা 3, তাই 3 < 3 হলো False। work-in-progress সীমা টিমকে নতুন কাজ ধরার আগে চলমান কাজ শেষ করতে বলে।
  - question: sprint এর মাঝখানে একজন গ্রাহক একটি বড় নতুন feature চাইলেন। Scrum এ সাধারণত কী করা হয়?
    options:
      - "যে ডেভেলপার কথাটি শুনলেন তিনি সাথে সাথে কোড লিখতে শুরু করেন"
      - "product owner সেটি product backlog এ যোগ করেন এবং অন্য আইটেমগুলোর তুলনায় অগ্রাধিকার ঠিক করেন"
      - "চিরতরে বাতিল করা হয়"
      - "টিম waterfall এ চলে যায়"
    explanation: নতুন অনুরোধ যায় backlog এ, যেখানে product owner অগ্রাধিকার ঠিক করেন। চলমান sprint এর লক্ষ্য সুরক্ষিত থাকে, আর feature টি পরের কোনো sprint এ পরিকল্পনা করা যায়।
---

## কেন এটা গুরুত্বপূর্ণ

কোড লেখা সফটওয়্যার তৈরির একটি অংশ মাত্র। কোডের আগে থাকে "আমরা কী বানাব?" প্রশ্নটি, আর কোডের পরে আসে টেস্টিং, রিলিজ,
production এ নজর রাখা এবং বছরের পর বছর ঠিকঠাক রাখা। কোম্পানিগুলো এই পুরো যাত্রাটি সাজায় একটি **software development
lifecycle (SDLC)** এবং **Scrum** বা **Kanban** এর মতো কোনো কাজের পদ্ধতি দিয়ে। প্রথম চাকরিতে প্রথম দিনই আপনি এরকম কোনো
প্রক্রিয়ার ভেতরে পড়বেন: টিকেট পাবেন, stand-up এ যোগ দেবেন, pull request খুলবেন এবং দেখবেন আপনার কোড "dev" থেকে
"production" এ যাচ্ছে। এই মানচিত্রটি জানা থাকলে আপনি অনেক দ্রুত কাজে লাগতে পারবেন - আর ইন্টারভিউতেও এটি প্রায়ই
জিজ্ঞেস করা হয়।

## সহজ ব্যাখ্যা

প্রচলিত SDLC এর ছয়টি ধাপ:

1. **Planning** - ধারণাটি কি করার মতো? বাজেট ও ডেডলাইন কত?
2. **Requirements / analysis** - সফটওয়্যারটিকে ঠিক কী করতে হবে? প্রায়ই *user story* হিসেবে লেখা হয়:
   "একজন শিক্ষার্থী হিসেবে আমি আমার মার্কশিট PDF আকারে ডাউনলোড করতে চাই, যাতে বিশ্ববিদ্যালয়ে পাঠাতে পারি।"
3. **Design** - কীভাবে বানানো হবে? architecture, ডেটাবেস টেবিল, API endpoint, স্ক্রিনের খসড়া।
4. **Implementation** - ছোট ছোট commit এ কোড লেখা, সাথে code review।
5. **Testing** - unit test, integration test, ম্যানুয়াল ও স্বয়ংক্রিয় যাচাই যে এটি সত্যিই কাজ করে।
6. **Deployment and maintenance** - ব্যবহারকারীদের কাছে রিলিজ, monitoring, বাগ ঠিক করা, নতুন উন্নতি যোগ করা।

**Waterfall** পুরো প্রজেক্টের জন্য এই ধাপগুলো ক্রমানুসারে একবারই পার হয়। যেখানে requirement সত্যিই বদলাতে পারে না
(কিছু সরকারি বা হার্ডওয়্যার প্রজেক্ট) সেখানে এটি মানায়, কিন্তু গ্রাহক দেরিতে মত বদলালে খরচ অনেক বেড়ে যায়।

**Agile** সব ধাপ পার হয় **ছোট ছোট চক্রে** (সাধারণত ১-৩ সপ্তাহ), প্রতিবার একটি ছোট কার্যকর অংশ ডেলিভারি দেয় এবং
ফিডব্যাক অনুযায়ী নিজেকে ঠিক করে নেয়। বেশিরভাগ সফটওয়্যার কোম্পানি এভাবেই কাজ করে।

**Scrum** হলো সবচেয়ে জনপ্রিয় agile ফ্রেমওয়ার্ক:

* **Product backlog** - যা যা বানানো হতে পারে তার অগ্রাধিকার অনুযায়ী সাজানো তালিকা, এর মালিক **product owner**।
* **Sprint** - একটি নির্দিষ্ট সময়সীমা (সাধারণত ২ সপ্তাহ)। টিম **sprint planning** এ backlog থেকে কাজ বেছে নেয়।
* **Daily stand-up** - ১৫ মিনিট: গতকাল কী করেছি, আজ কী করব, কোথায় আটকে আছি।
* **Sprint review** - stakeholder দের কার্যকর সফটওয়্যারটি দেখানো।
* **Retrospective** - পরের sprint এ কীভাবে আরও ভালো কাজ করা যায় তা নিয়ে টিমের আলোচনা।
* **Scrum master** টিমকে প্রক্রিয়া মেনে চলতে সাহায্য করেন এবং বাধা (blocker) দূর করেন।

**Kanban** একটি হালকা বিকল্প: কলামসহ একটি বোর্ড (To do, In progress, Review, Done) এবং একসাথে কয়টি আইটেম "in progress"
থাকতে পারবে তার একটি সীমা।

**Environment ও CI/CD:** কোড সাধারণত সিস্টেমের কয়েকটি কপির ভেতর দিয়ে যায়:

* **dev** - যেখানে ডেভেলপাররা পরীক্ষা-নিরীক্ষা করেন,
* **test / QA** - যেখানে tester রা feature যাচাই করেন,
* **staging** - শেষ যাচাইয়ের জন্য production এর মতো একটি কপি,
* **production** - আসল ব্যবহারকারী ও আসল ডেটাসহ আসল সিস্টেম।

**CI (continuous integration)** প্রতিটি push স্বয়ংক্রিয়ভাবে build ও test করে। **CD (continuous delivery /
deployment)** টেস্ট পাস করলে স্বয়ংক্রিয়ভাবে রিলিজ প্রস্তুত করে বা রিলিজ করে দেয়।

## বাস্তব জীবনের উপমা

বাড়ি বানানোও একই লাইফসাইকেল মেনে চলে। পরিবার ঠিক করে খরচটা সামলানো যাবে (planning), জানায় তিনটি শোবার ঘর আর একটি হোম
অফিস দরকার (requirements), স্থপতি নকশা আঁকেন (design), রাজমিস্ত্রিরা বাড়ি তোলেন (implementation), পরিদর্শক ওয়্যারিং ও
পাইপ পরীক্ষা করেন (testing), পরিবার উঠে আসে এবং পাইপ লিক করলে প্লাম্বার ডাকে (deployment and maintenance)।

**waterfall** পদ্ধতির বাড়ি প্রথম ইটটি বসানোর আগেই পুরোপুরি নকশা করা হয়। **agile** পদ্ধতি হলো আগে একটি বাসযোগ্য ঘর
বানানো, পরিবারকে সেখানে থাকতে দেওয়া, তারপর যা শেখা গেল তার ভিত্তিতে পরের ঘরটি যোগ করা - "আসলে অফিস ঘরে আরও আলো
দরকার"।

## ছবিতে ব্যাখ্যা

```text
 WATERFALL (once, in order)
 Plan -> Requirements -> Design -> Build -> Test -> Deploy -> Maintain

 AGILE / SCRUM (repeat every sprint)
          +-------------------------------------------+
          |  sprint planning                          |
 backlog -+-> design -> build -> test -> review/demo -+--> working increment
   ^      |      daily stand-up every morning         |
   |      +----------------- retrospective -----------+
   +---------------- feedback from users -------------+

 CODE'S JOURNEY TO USERS
 laptop --git push--> CI (build + tests) --> dev --> test/QA --> staging --> production
```

## কোড উদাহরণ

Kanban বোর্ডের একটি ছোট সিমুলেশন। প্রতিটি টিকেট workflow ধরে এগোয়; প্রোগ্রামটি কোনো ধাপ টপকাতে দেয় না, ঠিক যেমন আসল
টিম review না হওয়া কোড deploy করে না।

```python
WORKFLOW = ["To do", "In progress", "Code review", "Testing", "Done"]

tickets = {
    "BAP-101": {"title": "Login page", "status": "Testing", "points": 5},
    "BAP-102": {"title": "Export marksheet PDF", "status": "In progress", "points": 8},
    "BAP-103": {"title": "Fix typo on home page", "status": "To do", "points": 1},
}

def move(ticket_id, new_status):
    ticket = tickets[ticket_id]
    current = WORKFLOW.index(ticket["status"])
    target = WORKFLOW.index(new_status)
    if target != current + 1:
        print(f"{ticket_id}: cannot jump from '{ticket['status']}' to '{new_status}'")
        return
    ticket["status"] = new_status
    print(f"{ticket_id}: moved to '{new_status}'")

move("BAP-101", "Done")
move("BAP-103", "Done")
move("BAP-102", "Code review")

print()
for column in WORKFLOW:
    ids = [tid for tid, t in tickets.items() if t["status"] == column]
    print(f"{column:12} | {', '.join(ids) if ids else '-'}")

velocity = sum(t["points"] for t in tickets.values() if t["status"] == "Done")
print("\nStory points done this sprint:", velocity)
```

## ধাপে ধাপে বিশ্লেষণ

1. `WORKFLOW` হলো বোর্ডের কলামগুলোর ক্রমানুসারে সাজানো একটি লিস্ট। SDLC এর ধাপের মতোই এখানে ক্রম গুরুত্বপূর্ণ।
2. প্রতিটি টিকেটের আছে একটি id (Jira key এর মতো), শিরোনাম, status এবং **story points** - কাজটি কত বড় তার একটি মোটামুটি
   অনুমান, যাতে টিম একমত হয়।
3. `move()` `index()` দিয়ে বর্তমান ও লক্ষ্য কলামের অবস্থান বের করে। শুধু ঠিক এক ধাপ সামনে যাওয়া অনুমোদিত।
4. `BAP-101` Testing থেকে Done এ যায় - অনুমোদিত। `BAP-103` To do থেকে সোজা Done এ লাফাতে চায় - প্রত্যাখ্যাত, কারণ এটি
   development, review ও testing বাদ দিয়েছে।
5. `WORKFLOW` এর উপর লুপটি বোর্ডটি কলাম ধরে ধরে প্রিন্ট করে, যেভাবে আপনি Jira, Trello বা GitHub Projects এ দেখেন।
6. **Velocity** হলো একটি sprint এ শেষ হওয়া story point এর যোগফল। টিম এটি দিয়ে পরেরবার কতটা কাজ নিতে পারবে তা পরিকল্পনা
   করে, মানুষে মানুষে তুলনা করার জন্য নয়।

## আরেকটি উদাহরণ

উপরের বোর্ডটি টিকেটকে এক ধাপ করে সরিয়েছে। এবার তার ঠিক আগের মুহূর্তটি দেখি: **sprint planning**। টিমের কাছে অগ্রাধিকার
অনুযায়ী সাজানো একটি backlog আছে এবং তারা প্রতি sprint এ মোটামুটি 16 story point শেষ করতে পারে, তাই ঠিক করতে হবে কোনটি
ভেতরে যাবে আর কোনটি অপেক্ষা করবে।

```python
CAPACITY = 16

backlog = [
    ("Student login", 5, True),
    ("Online fee payment", 13, True),
    ("Download marksheet", 8, True),
    ("Dark mode", 3, False),
    ("Fix slow search", 3, True),
]

sprint = []
waiting = []
used = 0
for title, points, ready in backlog:          # already ordered by priority
    if not ready:
        waiting.append(f"{title} (requirement unclear)")
    elif used + points > CAPACITY:
        waiting.append(f"{title} (no room this sprint)")
    else:
        sprint.append(title)
        used += points

print("Sprint:", ", ".join(sprint))
print(f"Planned {used} of {CAPACITY} points")
for item in waiting:
    print("Later:", item)
```

এখানে নতুন যা আছে:

* প্রতিটি backlog আইটেমে তৃতীয় একটি তথ্য আছে: এটি কি **ready**? অনেক টিম একে বলে *definition of ready* - যে আইটেমের
  requirement অস্পষ্ট ("Dark mode": কোন কোন স্ক্রিন?) সেটি যত ছোটই হোক, শুরু করা হয় না।
* "Online fee payment" হলো 13 point। 5 point এর login এর পরে এটি আর আঁটে না, তাই অপেক্ষা করে। আসল টিমে আপনি একে ছোট
  story তে ভাগ করতেন, যেমন "বকেয়া টাকার পরিমাণ দেখানো" এবং "মোবাইল ব্যাংকিং দিয়ে পরিশোধ"।
* একটি বড় আইটেম বাদ পড়ার পরও লুপটি চলতে থাকে, তাই যেসব ছোট আইটেম এখনো আঁটে সেগুলো নেওয়া হয়: sprint হয়
  `Student login, Download marksheet, Fix slow search` এবং প্রোগ্রাম প্রিন্ট করে `Planned 16 of 16 points`।
* তিনটি `Later:` লাইনের মানে "বাতিল" নয়। ওই আইটেমগুলো backlog এ থেকে যায় এবং পরের planning এ আবার আলোচনা হয়।

## সাধারণ ভুলগুলো

* **Requirement পরিষ্কার হওয়ার আগেই কোড শুরু করা।** আগে প্রশ্ন করুন। "ফাইলটি খালি হলে কী হবে?" - এর উত্তর রিলিজের পরে
  খোঁজার চেয়ে কোড লেখার আগে খোঁজা অনেক সস্তা।
* **ভাবা যে agile মানে "কোনো documentation নেই, পরিকল্পনা নেই"।** agile প্রতি sprint এ পরিকল্পনা করে; শুধু ছোট ছোট টুকরোয়
  করে এবং মানিয়ে নেয়।
* **বিশাল টিকেট।** তিন সপ্তাহের একটি কাজ সমস্যা লুকিয়ে রাখে। প্রতিটি টুকরো এক-দুই দিনে শেষ করার মতো না হওয়া পর্যন্ত ভাগ করুন।
* **শুধু শেষে টেস্ট করা।** দেরিতে পাওয়া বাগের খরচ সবচেয়ে বেশি। বানাতে বানাতেই টেস্ট লিখুন।
* **"আমার মেশিনে তো চলে"।** production এর মতো কোনো environment (staging) এ টেস্ট না হলে সেটি আসলে টেস্টই হয়নি।
* **নীরব blocker।** ঘণ্টার পর ঘণ্টা আটকে থাকলে stand-up এ বলুন। মিটিংটা সেজন্যই।

## নিজে চেষ্টা করুন

তিনটি ছোট চিন্তা ও কোডিং এর কাজ।

1. **ধাপের নাম বলুন।** প্রতিটি পরিস্থিতির জন্য SDLC ধাপটি লিখুন: (a) একজন দোকানি কীভাবে বিক্রির হিসাব রাখেন তা নিয়ে তার
   সাক্ষাৎকার নিচ্ছেন, (b) ডেটাবেস টেবিল আঁকছেন, (c) রাতে একটি crash করা সার্ভার restart করছেন। *প্রত্যাশিত:*
   requirements, design, maintenance।
2. **একটি user story লিখুন।** একটি লাইব্রেরি চায় সদস্যরা ধার নেওয়া বই অনলাইনে renew করুক। story টি ও দুটি acceptance
   criteria লিখুন। *প্রত্যাশিত:* "As a ..., I want ... so that ..." আকারের একটি বাক্য এবং দুটি যাচাই, যার প্রতিটির উত্তর
   হ্যাঁ বা না দিয়ে দেওয়া যায়।
3. **capacity বদলান।** উপরের উদাহরণে `CAPACITY = 24` দিন এবং রান করার আগে sprint টি অনুমান করুন। *প্রত্যাশিত:*
   `Student login, Online fee payment, Fix slow search` এবং `Planned 21 of 24 points`।

কোনো criterion যদি টেস্ট করা না যায় ("পেজটি সুন্দর হওয়া উচিত"), তবে এমনভাবে আবার লিখুন যাতে একজন tester যাচাই করতে পারেন।

## ছোট অ্যাসাইনমেন্ট

একটি ছোট অ্যাপের ধারণা বেছে নিন, যেমন "স্টাডি গ্রুপের জন্য একটি to-do list"। লিখুন:

1. "As a ..., I want ... so that ..." আকারে তিনটি user story।
2. প্রতিটি story র জন্য দুটি **acceptance criteria** - কাজ শেষ হয়েছে তা প্রমাণ করে এমন নির্দিষ্ট যাচাই।
3. কাগজে বা কোনো ফ্রি টুলে (GitHub Projects, Trello) একটি Kanban বোর্ড, যেখানে story গুলো সর্বোচ্চ এক দিনের কাজে ভাগ করা।

তারপর উপরের পাইথন বোর্ডটি বাড়ান: একটি `move_back()` ফাংশন যোগ করুন, যা reviewer পরিবর্তন চাইলে টিকেটকে "Code review"
থেকে "In progress" এ ফেরত পাঠায়।

## সারসংক্ষেপ

* SDLC এর ধাপ: planning, requirements, design, implementation, testing, deployment ও maintenance।
* Waterfall প্রতিটি ধাপ ক্রমানুসারে একবার করে; agile ছোট চক্রে নিয়মিত ফিডব্যাকসহ বারবার করে।
* Scrum: backlog, sprint planning, daily stand-up, review, retrospective; product owner ও Scrum master এর ভূমিকা।
* Kanban: কলামসহ একটি বোর্ড এবং work-in-progress সীমা।
* কোড CI/CD pipeline ধরে dev -> test -> staging -> production এ যায়।
* এরপর আপনি পুরো চক্রের সবচেয়ে মূল্যবান দৈনন্দিন দক্ষতাটি শিখবেন: ডিবাগিং।
