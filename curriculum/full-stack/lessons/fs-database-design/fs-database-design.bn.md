---
title: "টেবিল ডিজাইন: entity, key এবং সম্পর্ক"
objectives:
  - একটি feature এর বর্ণনা থেকে entity, attribute ও relationship বের করা।
  - primary key (surrogate, natural, composite) বেছে নেওয়া এবং foreign key দিয়ে সম্পর্ক বাধ্যতামূলক করা।
  - one-to-many মডেল করা একটি foreign key কলাম দিয়ে এবং many-to-many মডেল করা একটি join table দিয়ে।
  - NOT NULL, UNIQUE ও CHECK constraint ব্যবহার করা, যাতে ডেটাবেস নিজেই নিজের ডেটা রক্ষা করে।
quiz:
  - question: একজন student অনেক club এ যোগ দিতে পারে এবং একটি club এ অনেক student থাকে। এটি কীভাবে মডেল করবেন?
    options:
      - "students টেবিলে একটি club_id কলাম যোগ করা"
      - "clubs টেবিলে কমা দিয়ে আলাদা করা id রাখার জন্য student_ids নামে একটি text কলাম যোগ করা"
      - "দুই দিকের জন্য foreign key সহ একটি join table club_members(club_id, student_id) তৈরি করা"
      - "student এর কলামগুলো clubs টেবিলে কপি করা"
    explanation: many-to-many এর জন্য তৃতীয় একটি টেবিল লাগে, যার row গুলোই হলো সংযোগ। একটি club_id কলাম থাকলে প্রতি student মাত্র একটি club এ থাকতে পারত; আর কমা দেওয়া লিস্টকে join, index বা foreign key দিয়ে রক্ষা করা যায় না।
  - question: "\"একজন গ্রাহক অনেকগুলো অর্ডার দেন\" - এই one-to-many সম্পর্কে foreign key কোথায় যাবে?"
    options: ["customers.order_id", "orders.customer_id", "দুই টেবিলেই", "আলাদা একটি join table এ"]
    explanation: foreign key থাকে "many" দিকে। প্রতিটি order row ঠিক একজন গ্রাহকের দিকে ইশারা করে।
  - question: users এর primary key হিসেবে ইমেইল ব্যবহার না করে অনেক টিম কেন surrogate key (স্বয়ংক্রিয়ভাবে তৈরি id) পছন্দ করে?
    options:
      - "ডেটাবেসে ইমেইল রাখা যায় না"
      - "ইমেইল বদলাতে পারে, আর তখন সেই user এর দিকে ইশারা করা প্রতিটি foreign key ও বদলাতে হতো"
      - "surrogate key সবসময় ছোট টেক্সট হয়"
      - "আইন অনুযায়ী primary key সংখ্যা হতেই হবে"
    explanation: primary key কখনো বদলানো উচিত নয়। ইমেইলকে UNIQUE কলাম হিসেবে রাখুন - পরিচয় হিসেবে ব্যবহার না করেও অনন্যতার নিশ্চয়তা পাবেন।
  - question: "enrollments টেবিলে PRIMARY KEY (student_id, course_id, term) আছে। 3 নম্বর student এর 2025-T1 এ course 1 এর একটি row আগেই আছে। পাইথনে sqlite3 দিয়ে এটি চালালে কী প্রিন্ট হবে? (INSERT টি হুবহু সেই সমন্বয়টিই আবার দিচ্ছে।)"
    explanation: composite primary key পুরো সমন্বয়টিকে অনন্য করে। আপনার অ্যাপ্লিকেশন কোড নয়, ডেটাবেস নিজেই নিশ্চিত করে যে একই term এ একই course এ একজন student দুইবার ভর্তি হতে পারবে না।
  - question: একটি join table এ composite primary key আছে। এটি কী প্রিন্ট করে?
    explanation: (1, 10) জোড়াটি দুইবার আসে। composite key প্রতিটি জোড়া একবারই রাখতে দেয়, আর OR IGNORE পুনরাবৃত্তিটি চুপচাপ বাদ দেয়, তাই 3টি row থাকে।
  - question: "একটি হাসপাতালের সিস্টেমে রাখতে হবে যে একজন রোগী একই ডাক্তারকে বহুবার দেখাতে পারেন, প্রতিটি সাক্ষাতের আলাদা তারিখ ও রোগনির্ণয় সহ। কোন ডিজাইনটি মানায়?"
    options:
      - "patients.doctor_id"
      - "নিজস্ব id, patient_id, doctor_id, visit_at ও diagnosis সহ একটি appointments টেবিল"
      - "PRIMARY KEY (patient_id, doctor_id) সহ একটি join table"
      - "doctors টেবিলে একটি diagnosis কলাম"
    explanation: সাক্ষাৎটি নিজেই attribute সহ একটি entity, এবং একই জোড়া বারবার আসে। শুধু (patient_id, doctor_id) key হলে জীবনে একবারই সাক্ষাৎ রাখা যেত।
exercise:
  prompt: >
    নিচের schema বই ও লেখকের many-to-many সম্পর্ক `book_authors` দিয়ে মডেল করেছে। TODO কুয়েরিটি বদলান যাতে প্রোগ্রামটি
    প্রত্যেক লেখক কয়টি বই লিখেছেন তা `<name>: <count>` আকারে নাম অনুযায়ী সাজিয়ে প্রিন্ট করে। যাঁদের কোনো বই নেই
    তাঁদের 0 সহ দেখাতে হবে।
  hint: "FROM authors দিয়ে শুরু করুন, author id এর উপর book_authors কে LEFT JOIN করুন, লেখক অনুযায়ী GROUP BY করুন, এবং COUNT(ba.book_id) ব্যবহার করুন - COUNT(*) বইহীন লেখকের জন্য 1 গুনত।"
---

## কেন এটা গুরুত্বপূর্ণ

কোড বদলানো সহজ; ডেটা বদলানো সহজ নয়। একটি React component আপনি এক বিকেলেই নতুন করে লিখে ফেলতে পারেন, কিন্তু যে বাজে
ডিজাইনের টেবিলে ইতিমধ্যে বিশ লক্ষ row জমে গেছে, সেটি ঠিক করতে সাবধানী migration এ কয়েক সপ্তাহ লাগে। "রিপোর্টের সংখ্যা
মিলছে না" বা "এই গ্রাহক দুইবার দেখাচ্ছে" ধরনের প্রায় প্রতিটি বাগ রিপোর্টের পেছনে খুঁজলে পাবেন টেবিল ডিজাইনের কোনো
একটি সিদ্ধান্ত। API ও schema দুটোই যেহেতু আপনি লিখছেন, সিদ্ধান্তটাও আপনার - সাধারণত প্রজেক্টের প্রথম সপ্তাহেই - ডেটা
বছরের পর বছর বিশ্বাসযোগ্য থাকবে কি না।

## সহজ ব্যাখ্যা

ডেটাবেস ডিজাইন শুরু হয় feature বর্ণনার **বিশেষ্য** গুলো থেকে। "Student রা teacher দের পড়ানো course এ ভর্তি হয়" - এখান
থেকে পাওয়া যায় তিনটি **entity** - student, course, teacher - প্রতিটি হয় একটি করে **টেবিল**। প্রতিটি entity সম্পর্কে
তথ্যগুলো (নাম, জন্মতারিখ, credit) হলো **attribute**, যা হয় **কলাম**।

প্রতিটি টেবিলে একটি **primary key** (PK) দরকার: একটি কলাম বা কলামের সেট, যা একটি row কে চিনিয়ে দেয় এবং কখনো বদলায় না।

* **Surrogate key** - ডেটাবেসের তৈরি করা অর্থহীন একটি সংখ্যা (`id INTEGER PRIMARY KEY`)। সাধারণত এটাই ডিফল্ট।
* **Natural key** - বাস্তব জগতের একটি মান, যেমন ISBN বা course code। কখনো বদলাতে পারে এমন হলে এটিকে PK না করে `UNIQUE`
  কলাম হিসেবে রাখুন।
* **Composite key** - একাধিক কলাম মিলে, join table এ সাধারণ: `PRIMARY KEY (student_id, course_id, term)`।

entity গুলো **relationship** দিয়ে যুক্ত, আর ডিজাইন ঠিক করে **cardinality** (কার সাথে কয়টি):

| সম্পর্ক | উদাহরণ | কীভাবে রাখবেন |
|---|---|---|
| one-to-many (1:N) | একজন teacher অনেক course পড়ান | "many" দিকে foreign key: `courses.teacher_id` |
| many-to-many (M:N) | student অনেক course নেয়, course এ অনেক student | একটি **join table**: `enrollments(student_id, course_id, ...)` |
| one-to-one (1:1) | একজন user এর একটি profile | `UNIQUE` সহ foreign key, অথবা স্রেফ একই টেবিল |

**foreign key** (FK) হলো এমন কলাম যার মান অবশ্যই অন্য টেবিলের একটি primary key হিসেবে থাকতে হবে। তখন ডেটাবেস অনাথ row
প্রত্যাখ্যান করে - যেমন 999 নম্বর student এর ভর্তি, যার অস্তিত্বই নেই।

সবশেষে, **constraint** ডেটাবেসকে নিজেকে রক্ষা করতে দেয়, যে অ্যাপ, script বা intern ই তাতে লিখুক না কেন: `NOT NULL` (মান
থাকতেই হবে), `UNIQUE` (ডুপ্লিকেট নয়), `CHECK` (একটি নিয়ম, যেমন `credits BETWEEN 1 AND 6`)।

## বাস্তব জীবনের উপমা

একটি স্কুল অফিসের কাগজের ফাইলের কথা ভাবুন। প্রত্যেক student এর একটি করে ফোল্ডার (টেবিলের একটি row), মলাটে অনন্য roll
নম্বর (primary key)। course register এ প্রত্যেকের ঠিকানা আবার লেখা হয় না; শুধু roll নম্বরের তালিকা থাকে (foreign key)।
আর "Physics, Term 1" এর হাজিরা খাতা হলো আলাদা একটি পাতা, যা roll নম্বরকে একটি course এর সাথে জোড়া দেয় - সেটাই join
table। কোনো student বাসা বদলালে অফিস একটি ফোল্ডার হালনাগাদ করে, আর সব register আপনা-আপনি ঠিক থাকে।

## ছবিতে ব্যাখ্যা

```text
 departments 1 ──< teachers 1 ──< courses >── 1 departments
                                     1
                                     │
                                     ^ অনেক
 students 1 ──────────────< enrollments
                     (student_id, course_id, term) = composite PK
                     score থাকে জোড়াটির, কোনো একটি দিকের নয়
```

## কোড উদাহরণ

`school` dataset আগে থেকেই এই নিয়মগুলো মেনে চলে। One-to-many: প্রতিটি course সর্বোচ্চ একজন teacher এর দিকে ইশারা করে।

```sql dataset=school
SELECT t.full_name AS teacher, c.code, c.title
FROM teachers t
JOIN courses c ON c.teacher_id = t.id
WHERE t.id IN (1, 3, 5)
ORDER BY t.full_name, c.code;
```

Many-to-many: `enrollments` student ও course কে যুক্ত করে, এবং সংযোগটির নিজের তথ্য (term, score) রাখে।

```sql dataset=school
SELECT s.first_name || ' ' || s.last_name AS student, c.code, e.term, e.score
FROM enrollments e
JOIN students s ON s.id = e.student_id
JOIN courses  c ON c.id = e.course_id
WHERE s.id = 4
ORDER BY e.term, c.code;
```

এবার একটি নতুন feature ডিজাইন করুন - "student রা club এ যোগ দিতে পারবে, প্রতিটি club এর একজন teacher advisor থাকবে, একজন
সদস্য captain হতে পারে" - এবং তাতে কুয়েরি চালান। **Run** চাপুন: টেবিলগুলো শুধু এই রানের in-memory কপিতে থাকে।

```sql dataset=school
CREATE TABLE clubs (
    id          INTEGER PRIMARY KEY,
    name        TEXT NOT NULL UNIQUE,
    advisor_id  INTEGER NOT NULL REFERENCES teachers(id)
);

CREATE TABLE club_members (
    club_id     INTEGER NOT NULL REFERENCES clubs(id) ON DELETE CASCADE,
    student_id  INTEGER NOT NULL REFERENCES students(id),
    joined_on   TEXT NOT NULL,
    role        TEXT NOT NULL DEFAULT 'MEMBER' CHECK (role IN ('MEMBER', 'CAPTAIN')),
    PRIMARY KEY (club_id, student_id)
);

INSERT INTO clubs (id, name, advisor_id) VALUES (1, 'Coding Club', 6), (2, 'Debate Society', 5);
INSERT INTO club_members (club_id, student_id, joined_on, role) VALUES
 (1, 1, '2025-02-01', 'CAPTAIN'), (1, 4, '2025-02-03', 'MEMBER'), (1, 7, '2025-02-10', 'MEMBER'),
 (2, 1, '2025-03-05', 'MEMBER'), (2, 19, '2025-03-05', 'CAPTAIN');

SELECT cl.name AS club, t.full_name AS advisor,
       COUNT(*) AS members, SUM(m.role = 'CAPTAIN') AS captains
FROM clubs cl
JOIN teachers t ON t.id = cl.advisor_id
JOIN club_members m ON m.club_id = cl.id
GROUP BY cl.id, cl.name, t.full_name
ORDER BY cl.name;
```

## ধাপে ধাপে বিশ্লেষণ

1. **entity খুঁজুন।** "Club" নিজস্ব attribute সহ একটি নতুন বিশেষ্য, তাই তার নিজের টেবিল। "Member" কোনো নতুন মানুষ নয় - এটি
   বিদ্যমান একজন student আর একটি club এর মধ্যে *সংযোগ*।
2. **key বাছুন।** `clubs.id` একটি surrogate key; তবু `name` কে `UNIQUE` দিয়ে রক্ষা করা হয়েছে, যাতে কেউ দুটি "Coding Club"
   row না বানায়।
3. **One-to-many: advisor।** একটি club এর ঠিক একজন advisor, আর একজন teacher একাধিক club দেখতে পারেন, তাই FK `advisor_id`
   থাকে `clubs` এ, এবং `NOT NULL` advisor কে বাধ্যতামূলক করে।
4. **Many-to-many: সদস্যপদ।** `club_members` এ দুই দিকের জন্য একটি করে FK এবং composite PK `(club_id, student_id)` আছে, যা
   একই student কে একই club এ দুইবার যোগ দিতেও বাধা দেয়।
5. **সম্পর্কের attribute** (`joined_on`, `role`) থাকে join table এ, কারণ এগুলো *সদস্যপদ* কে বর্ণনা করে, student বা club কে
   নয়। `CHECK` `role` কে পরিচিত মানগুলোর মধ্যে সীমাবদ্ধ রাখে।
6. `ON DELETE CASCADE` বলে: club মুছলে তার সদস্যপদের row ও মুছে যাবে। `student_id` তে আমরা ডিফল্ট রেখেছি, যা এখনো সদস্য
   আছে এমন student কে মুছতে বাধা দেয় - এটি ভেবেচিন্তে নেওয়া সিদ্ধান্ত।
7. অ্যাপ্লিকেশন কোডে একই ডিজাইন দেখা দেয় JPA তে `@ManyToOne` / `@ManyToMany` (অথবা স্পষ্ট একটি join entity) হিসেবে, আর
   Django তে `ForeignKey` / `ManyToManyField(through=...)` হিসেবে। সংযোগটির নিজস্ব attribute থাকলে, যেমন এখানে, স্পষ্ট
   join entity ব্যবহার করুন।

## আরেকটি উদাহরণ

club ছিল many-to-many। এবার একটি উদাহরণ যেখানে **one-to-one** এবং **একই টেবিলের দিকে দুটি foreign key** আছে: একটি chat অ্যাপ,
যেখানে প্রত্যেক user এর সর্বোচ্চ একটি profile এবং প্রতিটি message এর একজন প্রেরক ও একজন প্রাপক।

```sql dataset=school
CREATE TABLE users (
    id    INTEGER PRIMARY KEY,
    email TEXT NOT NULL UNIQUE
);
CREATE TABLE profiles (
    user_id  INTEGER PRIMARY KEY REFERENCES users(id),
    nickname TEXT NOT NULL
);
CREATE TABLE messages (
    id          INTEGER PRIMARY KEY,
    sender_id   INTEGER NOT NULL REFERENCES users(id),
    receiver_id INTEGER NOT NULL REFERENCES users(id),
    body        TEXT NOT NULL,
    CHECK (sender_id <> receiver_id)
);

INSERT INTO users VALUES (1, 'nila@example.org'), (2, 'omar@example.org'), (3, 'rumi@example.org');
INSERT INTO profiles VALUES (1, 'Nila'), (2, 'Omar');
INSERT INTO messages VALUES (1, 1, 2, 'Are you free?'), (2, 2, 1, 'After class'), (3, 3, 1, 'Hello');

SELECT m.id,
       COALESCE(sp.nickname, s.email) AS sender,
       COALESCE(rp.nickname, r.email) AS receiver,
       m.body
FROM messages m
JOIN users s ON s.id = m.sender_id
JOIN users r ON r.id = m.receiver_id
LEFT JOIN profiles sp ON sp.user_id = s.id
LEFT JOIN profiles rp ON rp.user_id = r.id
ORDER BY m.id;
```

এখানে নতুন যা আছে:

* **One-to-one:** `profiles.user_id` একই সাথে primary key ও foreign key, তাই কোনো user দ্বিতীয় profile পেতে পারে না।
* **দুটি ভূমিকা, একটি টেবিল:** `sender_id` ও `receiver_id` দুটোই `users` এর দিকে ইশারা করে, তাই কুয়েরি দুটি আলাদা alias
  দিয়ে `users` কে দুইবার join করে।
* `CHECK (sender_id <> receiver_id)` একই row র দুটি কলাম তুলনা করে এবং নিজেকে message পাঠানো বন্ধ করে।
* Rumi র কোনো profile নেই, তাই `LEFT JOIN` তার message টি রেখে দেয় এবং `COALESCE` ইমেইল দেখায়।
* ফলাফলের row গুলো হলো `1 | Nila | Omar | Are you free?`, `2 | Omar | Nila | After class` এবং
  `3 | rumi@example.org | Nila | Hello`।

## সাধারণ ভুলগুলো

* **একটি কলামে কমা দিয়ে লিস্ট রাখা** (`tags = 'gift,sale'`)। এগুলো join, index বা constrain করা যায় না, আর `LIKE '%sale%'`
  "wholesale" কেও মিলিয়ে ফেলে। join table ব্যবহার করুন।
* **"অ্যাপই তো যাচাই করে" ভেবে foreign key না দেওয়া।** script, admin panel ও ভবিষ্যতের service আপনার অ্যাপকে পাশ কাটিয়ে
  যায়। লক্ষ্য করুন: SQLite এগুলো কার্যকর করে শুধু `PRAGMA foreign_keys = ON` দিলে - PostgreSQL ও MySQL/InnoDB সবসময় করে।
* **বদলাতে পারে এমন মানকে primary key করা** (ইমেইল, ফোন নম্বর, পণ্যের নাম)।
* **জোড়ার উপর unique key ছাড়া join table** - ডুপ্লিকেট ঢুকে পড়ে এবং প্রতিটি গণনা দ্বিগুণ হয়ে যায়।
* **একই তথ্য দুই জায়গায় রাখা** (student এর শহর `students` ও `enrollments` দুটোতেই)। একদিন দুটো অমিল হবেই। পরের লেসন এটিকেই
  একটি নিয়মে পরিণত করে: normalization।
* **সবকিছু nullable রাখা।** প্রতিটি nullable কলাম এমন একটি প্রশ্ন যার উত্তর আপনার কোডকে চিরকাল দিতে হবে: এখানে NULL মানে কী?

## নিজে চেষ্টা করুন

`school` dataset দিয়ে SQL এডিটরে এগুলো লিখুন।

1. **একটি lookup টেবিল।** `rooms(id, code)` তৈরি করুন যেখানে `code` বাধ্যতামূলক ও unique, `A-101` ও `B-202` insert করুন, এবং
   code অনুযায়ী সাজিয়ে select করুন। *প্রত্যাশিত:* দুটি row, প্রথমে `A-101`।
2. **পাহারা দেওয়া একটি নিয়ম।** composite primary key সহ `bookings(room_id, day, slot)` টেবিল যোগ করুন, সাথে `CHECK` যে
   `slot` 1 থেকে 8 এর মধ্যে। একই booking দুইবার insert করুন। *প্রত্যাশিত:* দ্বিতীয় insert টি `UNIQUE constraint failed`
   error দিয়ে ব্যর্থ হয়।
3. **পুরো একটি ডিজাইন।** "একটি course এর অনেক assignment; একজন student প্রতিটি assignment সর্বোচ্চ একবার জমা দেয়।"
   `assignments` ও `submissions` তৈরি করুন, তারপর `LEFT JOIN` দিয়ে প্রতি assignment এর submission গুনুন। *প্রত্যাশিত:* যে
   assignment এ কোনো submission নেই তাতে `0` দেখায়, row টি বাদ পড়ে না।

কোনো SQL লেখার আগে প্রতিটি সম্পর্ক মুখে বলুন: "একটি X এর অনেক Y আছে"।

## ছোট অ্যাসাইনমেন্ট

একটি ছোট library অ্যাপের টেবিলগুলো ডিজাইন করুন: সদস্যরা বইয়ের কপি ধার নেন; একটি বইয়ের একাধিক লেখক ও একাধিক কপি থাকতে
পারে; একটি loan রেকর্ড করে কপিটি কখন ধার নেওয়া ও ফেরত দেওয়া হলো। entity ও সম্পর্কগুলো আঁকুন, key ও constraint সহ
`CREATE TABLE` স্টেটমেন্ট লিখুন, কয়েকটি row insert করুন, এবং একটি কুয়েরি লিখুন যা বর্তমানে ধারে থাকা প্রতিটি বই সদস্যের
নাম সহ দেখায়। কোনো সদস্য মুছে ফেলা হলে কী হওয়া উচিত তা ঠিক করে লিখে রাখুন।

## সারসংক্ষেপ

* entity হয় টেবিল, attribute হয় কলাম, আর প্রতিটি টেবিল পায় একটি primary key যা কখনো বদলায় না।
* One-to-many: "many" দিকে একটি foreign key। Many-to-many: দুই দিকের FK ও composite key সহ একটি join table।
* সম্পর্কের attribute থাকে join table এ।
* constraint (`NOT NULL`, `UNIQUE`, `CHECK`, foreign key) ডেটাবেসকে নিজের ডেটা রক্ষা করায়।
* এরপর: normalization, index ও migration।
