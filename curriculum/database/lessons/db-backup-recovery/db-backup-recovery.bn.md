---
title: "Backup ও Recovery"
objectives:
  - RPO ও RTO সংজ্ঞায়িত করা এবং সেগুলোকে একটি backup কৌশলে রূপ দেওয়া।
  - physical backup (RMAN) ও logical export (Data Pump) আলাদা করা এবং কোনটি কখন লাগে তা জানা।
  - ARCHIVELOG mode, RESTORE ও RECOVER কীভাবে point-in-time recovery সম্ভব করে তা বর্ণনা করা।
  - পাইথন থেকে একটি SQLite ডেটাবেস backup, ক্ষতি ও restore করা, এবং restore কেন টেস্ট করতেই হয় তা ব্যাখ্যা করা।
quiz:
  - question: ব্যবসা বলছে "বড়জোর 15 মিনিটের order হারাতে পারি, আর দোকান 2 ঘণ্টার মধ্যে ফিরতে হবে"। এই সংখ্যাগুলো কী?
    options: ["RPO = 2 h, RTO = 15 min", "RPO = 15 min, RTO = 2 h", "দুটোই RTO", "দুটোই RPO"]
    explanation: RPO (recovery point objective) হলো কতটুকু ডেটা হারানো চলে; RTO (recovery time objective) হলো recovery তে কত সময় লাগতে পারে।
  - question: point-in-time recovery র জন্য Oracle ডেটাবেসকে কেন ARCHIVELOG mode এ চলতে হয়?
    options:
      - "archived redo log এ backup এর পরের প্রতিটি পরিবর্তন থাকে, তাই RMAN বেছে নেওয়া মুহূর্ত পর্যন্ত সেগুলো replay করতে পারে"
      - "ARCHIVELOG datafile compress করে"
      - "এটি backup দ্রুত করে"
      - "Data Pump এর জন্য এটি লাগে"
    explanation: archived redo ছাড়া আপনি কেবল শেষ (consistent) backup এর মুহূর্তে ফিরতে পারেন।
  - question: এক ঘণ্টা আগে একজন developer 2 TB র production ডেটাবেসের একটি টেবিল drop করে ফেলেছেন। সাধারণত কোন হাতিয়ার সবচেয়ে দ্রুত ও কম বিঘ্নকারী সমাধান?
    options:
      - "গত রাতের RMAN backup থেকে পুরো ডেটাবেস restore করা"
      - "recycle bin থেকে FLASHBACK TABLE ... TO BEFORE DROP (অথবা Data Pump export থেকে শুধু সেই টেবিল import)"
      - "টেবিলটি খালি অবস্থায় আবার তৈরি করা"
      - "instance restart করা"
    explanation: পুরো ডেটাবেস restore করলে backup এর পরে সবার করা কাজ হারিয়ে যেত। flashback বা একটি টেবিল import শুধু ক্ষতিটুকুই সারায়।
  - question: এই পাইথন স্নিপেট কী প্রিন্ট করে?
    explanation: backup হলো DELETE এর আগে নেওয়া একটি স্বাধীন কপি, তাই তাতে তিনটি row-ই আছে।
  - question: point-in-time recovery র এই পাইথন মডেল কী প্রিন্ট করে?
    explanation: backup (100) থেকে শুরু করে শুধু 10:42 এর আগের পরিবর্তনগুলো replay করুন, পাবেন 100 + 50 - 30 = 120।
  - question: প্রতি রাতে 01:00 এ full backup হয়, আর ডেটাবেস NOARCHIVELOG mode এ। বিকেল 17:00 এ disk নষ্ট হলো। আজকের কাজের কী হবে?
    options:
      - "redo log থেকে নিজে থেকেই ফিরে আসবে"
      - "প্রায় 16 ঘণ্টার পরিবর্তন হারাবে, কারণ 01:00 এর backup এর উপর replay করার মতো কোনো archived redo নেই"
      - "backup validate করা থাকলে কিছুই হারাবে না"
      - "শুধু uncommitted transaction হারাবে"
    explanation: archived redo ছাড়া সর্বোচ্চ যা পারেন তা হলো শেষ backup এ ফেরা। তখন আসল RPO হয় পুরো একদিন পর্যন্ত।
exercise:
  prompt: >
    কেউ WHERE ছাড়া `DELETE FROM orders` চালিয়ে দিয়েছে। আগে একটি backup নেওয়া ছিল। backup থেকে live ডেটাবেস restore
    করুন (`backup()` দিয়ে backup টি ফিরিয়ে কপি করুন), যাতে প্রোগ্রাম প্রিন্ট করে `before 3`, `after delete 0`,
    `after restore 3`।
  hint: backup() যে connection এর উপর কল করেন তার থেকে target এ কপি করে। backup connection এর উপর live কে target করে কল করুন।
---

## কেন এটা গুরুত্বপূর্ণ

disk নষ্ট হয়, data centre ডুবে যায়, ransomware সার্ভার encrypt করে, আর - সবচেয়ে বেশি যা ঘটে - একজন মানুষ `WHERE` ছাড়া
`DELETE` চালায়। একটি কোম্পানি প্রায় যেকোনো outage টিকে যেতে পারে, স্থায়ীভাবে ডেটা হারানো ছাড়া। তাই backup ও recovery হলো
DBA র প্রথম দায়িত্ব, tuning বা অন্য সবকিছুর আগে। DBA পদের ইন্টারভিউতে প্রায় সবসময় জিজ্ঞেস করা হয় "অমুক ঘটলে আপনি কীভাবে
recover করবেন?" এবং আশা করা হয় আপনি RPO, RTO, archived log ও টেস্ট করা restore এর কথা বলবেন।

## সহজ ব্যাখ্যা

**backup** হলো ডেটার এমন কপি যাতে আপনি ফিরে যেতে পারেন। **recovery** হলো আবার কার্যক্ষম ডেটাবেস ফিরে পাওয়ার প্রক্রিয়া -
প্রায়ই একটি backup restore করে তারপর তার পরের পরিবর্তনগুলো *replay* করা।

দুটি সংখ্যা প্রতিটি সিদ্ধান্ত চালায়:

* **RPO - Recovery Point Objective**: কতটুকু ডেটা হারানো চলে, সময়ের হিসাবে ("বড়জোর 5 মিনিটের order")।
* **RTO - Recovery Time Objective**: recovery র সময় সিস্টেম কতক্ষণ বন্ধ থাকতে পারে ("1 ঘণ্টার মধ্যে ফিরতে হবে")।

দুই ধরনের backup:

* **Physical backup** ডেটাবেসের ফাইলগুলো কপি করে (datafile, control file, archived redo log)। Oracle এ হাতিয়ারটি হলো **RMAN**
  (Recovery Manager)। এরা পুরো ডেটাবেস বা tablespace দ্রুত restore করে এবং point-in-time recovery সাপোর্ট করে।
* **Logical backup** row ও object এর সংজ্ঞা একটি export ফাইলে রপ্তানি করে। Oracle এর হাতিয়ার **Data Pump**
  (`expdp` / `impdp`)। ডেটাবেসের মধ্যে schema সরানো, upgrade ও একটি টেবিল restore এর জন্য ভালো - কিন্তু physical backup এর
  বিকল্প নয় (point-in-time recovery নেই, বড় ডেটাবেসে ধীর)।

Oracle প্রতিটি পরিবর্তন আগে **redo log** এ লেখে। **ARCHIVELOG** mode এ প্রতিটি ভরে যাওয়া redo log পুনরায় ব্যবহারের আগে একটি
archive এ কপি হয়। গত রাতের backup restore + archived log replay = ডেটাবেস ঠিক যেমন ছিল, ধরুন, 10:41:59 এ, খারাপ `DELETE`
এর এক সেকেন্ড আগে।

## বাস্তব জীবনের উপমা

একজন হিসাবরক্ষকের খতিয়ান ভাবুন। প্রতি রবিবার তিনি পুরো খতিয়ান photocopy করেন (full backup)। প্রতিদিন প্রতিটি লেনদেনের রসিদ
ক্রমানুসারে রাখেন (archived redo)। বৃহস্পতিবার অফিস পুড়ে গেলে তিনি রবিবারের photocopy নিয়ে বুধবার সন্ধ্যা পর্যন্ত রসিদগুলো
আবার তোলেন - অথবা যে ভুল entry টি বাতিল করতে চান তার ঠিক আগ পর্যন্ত। শুধু photocopy থাকলে চার দিন হারায়; শুধু রসিদ থাকলে
শুরুর বিন্দু ছাড়া সেগুলো অকেজো।

## ছবিতে ব্যাখ্যা

```text
 সময়  --->  রবি 01:00           সোম .. বুধ                   বৃহঃ 10:42
             full backup        redo log archive হচ্ছে         WHERE ছাড়া DELETE
             (RMAN level 0)     অবিরাম                       (দুর্ঘটনা)
                 |                   |||||||||||                |
                 v                   vvvvvvvvvvv                v
 RECOVERY:   RESTORE  ------->  RECOVER (redo replay) ---> UNTIL TIME '10:41:59'
             datafile           বেছে নেওয়া মুহূর্ত পর্যন্ত       OPEN RESETLOGS

 RPO = recovery point এর পরে যা হারায়          RTO = restore + replay + যাচাই
```

## কোড উদাহরণ

সাধারণ Oracle 19c/23ai কমান্ড। এগুলোর আসল Oracle সার্ভার লাগে, তাই চালানোর অযোগ্য হিসেবে চিহ্নিত। Docker এ Oracle
Database Free তে অনুশীলন করুন (`docker run -d -p 1521:1521 -e ORACLE_PWD=Learn123
container-registry.oracle.com/database/free`, তারপর `docker exec -it <container> bash` দিয়ে ঢুকে `rman target /` চালান)।
ফেলে দেওয়ার মতো container ব্যবহার করুন: আপনি ইচ্ছা করেই এটি ভাঙবেন।

```sql norun
-- Is the database in ARCHIVELOG mode? (SQL*Plus as SYSDBA)
ARCHIVE LOG LIST;
SHUTDOWN IMMEDIATE;
STARTUP MOUNT;
ALTER DATABASE ARCHIVELOG;
ALTER DATABASE OPEN;
```

```bash norun
# RMAN: full backup including archived logs, then check it is usable
rman target /
RMAN> CONFIGURE CONTROLFILE AUTOBACKUP ON;
RMAN> BACKUP DATABASE PLUS ARCHIVELOG;
RMAN> LIST BACKUP SUMMARY;
RMAN> RESTORE DATABASE VALIDATE;          # reads the backup without restoring it

# Point-in-time recovery to one second before the accident
RMAN> SHUTDOWN IMMEDIATE;
RMAN> STARTUP MOUNT;
RMAN> RUN {
        SET UNTIL TIME "TO_DATE('2025-11-20 10:41:59','YYYY-MM-DD HH24:MI:SS')";
        RESTORE DATABASE;
        RECOVER DATABASE;
      }
RMAN> ALTER DATABASE OPEN RESETLOGS;

# Data Pump: logical export / import of one schema
expdp system/Learn123@FREEPDB1 schemas=HR directory=DATA_PUMP_DIR dumpfile=hr_%U.dmp logfile=hr_exp.log
impdp system/Learn123@FREEPDB1 directory=DATA_PUMP_DIR dumpfile=hr_%U.dmp tables=HR.EMPLOYEES remap_table=HR.EMPLOYEES:EMPLOYEES_RESTORED
```

```sql norun
-- Flashback: undo smaller accidents without restoring anything
FLASHBACK TABLE hr.employees TO BEFORE DROP;                  -- from the recycle bin
SELECT * FROM hr.employees AS OF TIMESTAMP SYSTIMESTAMP - INTERVAL '15' MINUTE;   -- uses undo data
```

SQLite একটি ডেটাবেস একটি ফাইলে রাখে, আর পাইথনের `sqlite3` module SQLite এর **online backup API** দেয়। এই চালানোর যোগ্য
demo একটি backup নেয়, live ডেটাবেসের ক্ষতি করে, restore করে এবং একটি logical dump ও তৈরি করে:

```python
import sqlite3

live = sqlite3.connect(":memory:")
live.executescript("""
    CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
    INSERT INTO customers (name) VALUES ('Arif'), ('Bristy'), ('Chandni');
""")

# 1. physical-style backup: a page-by-page copy of the whole database
backup = sqlite3.connect(":memory:")
live.backup(backup)

# 2. logical backup: SQL statements that rebuild the data (like a tiny Data Pump export)
dump = "\n".join(live.iterdump())
print(dump.splitlines()[1])

# 3. the incident
live.execute("DELETE FROM customers")
live.commit()
print("after accident:", live.execute("SELECT COUNT(*) FROM customers").fetchone()[0])

# 4. restore from the physical copy and VERIFY
backup.backup(live)
print("after restore:", live.execute("SELECT COUNT(*) FROM customers").fetchone()[0])

# 5. a restore test from the logical dump into a brand-new database
test = sqlite3.connect(":memory:")
test.executescript(dump)
print("logical restore:", [r[0] for r in test.execute("SELECT name FROM customers ORDER BY id")])
```

## ধাপে ধাপে বিশ্লেষণ

1. `ARCHIVE LOG LIST` log mode দেখায়। ARCHIVELOG এ যেতে ডেটাবেস mounted কিন্তু open নয় অবস্থায় থাকতে হয়।
2. `CONFIGURE CONTROLFILE AUTOBACKUP ON` RMAN কে প্রতিটি backup এর সাথে control file (ডেটাবেসের "সূচিপত্র") সংরক্ষণ করায় -
   এটি ছাড়া সম্পূর্ণ ক্ষতি থেকে ফেরা অনেক কঠিন।
3. `BACKUP DATABASE PLUS ARCHIVELOG` datafile এবং সেগুলোকে consistent করতে দরকারি archived log backup করে।
4. `RESTORE DATABASE VALIDATE` প্রমাণ করে backup এর টুকরোগুলো পড়া যায় - একটি সস্তা, নিয়মিত টেস্ট।
5. `SET UNTIL TIME` + `RESTORE` + `RECOVER` ফাইলগুলো পুনর্গঠন করে বেছে নেওয়া মুহূর্ত পর্যন্ত redo replay করে;
   `OPEN RESETLOGS` একটি নতুন "incarnation" শুরু করে, কারণ ওই বিন্দুর পরের ইতিহাস বাতিল হয়ে গেছে।
6. Data Pump সার্ভারে চলে এবং একটি `DIRECTORY` object এ লেখে; `remap_table` live টেবিলের পাশে একটি কপি import করে, যাতে তুলনা
   করে শুধু দরকারি row গুলো ফিরিয়ে আনতে পারেন।
7. পাইথন demo তে `backup()` প্রতিটি page কপি করে; `iterdump()` `CREATE` ও `INSERT` statement লেখে। দুটোই **restore করে যাচাই
   করা হয়েছে** - যে backup কখনো restore করেননি সেটি কেবল একটি আশা।

## আরেকটি উদাহরণ

প্রথম demo একটি কপি restore করেছিল এবং কিছু হারায়নি, কারণ backup আর দুর্ঘটনার মাঝে কিছু ঘটেনি। বাস্তবে backup এর পরেও কাজ
চলতে থাকে। এখানে আমরা `RECOVER ... UNTIL` যেভাবে করে সেভাবে ডেটাবেস পুনর্গঠন করি: backup restore করি, লগ করা পরিবর্তনগুলো
replay করি, এবং খারাপটির ঠিক আগে থামি।

```python
import sqlite3

live = sqlite3.connect(":memory:")
live.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, total INTEGER)")
live.execute("INSERT INTO orders VALUES (1, 500)")
live.commit()

backup = sqlite3.connect(":memory:")
live.backup(backup)                        # the nightly full backup

redo_log = []                              # every later change, in order


def change(time, sql):
    live.execute(sql)
    live.commit()
    redo_log.append((time, sql))


change("09:10", "INSERT INTO orders VALUES (2, 900)")
change("10:05", "UPDATE orders SET total = 550 WHERE id = 1")
change("10:42", "DELETE FROM orders")      # the accident
change("10:50", "INSERT INTO orders VALUES (3, 120)")

recovered = sqlite3.connect(":memory:")
backup.backup(recovered)                   # RESTORE
for time, sql in redo_log:                 # RECOVER ... UNTIL 10:42
    if time >= "10:42":
        break
    recovered.execute(sql)
recovered.commit()

print("damaged  :", live.execute("SELECT * FROM orders ORDER BY id").fetchall())
print("recovered:", recovered.execute("SELECT * FROM orders ORDER BY id").fetchall())
print("to re-enter by hand:", [sql for t, sql in redo_log if t > "10:42"])
```

এখানে নতুন যা আছে:

* redo log-ই "গত রাতের ডেটা"কে "10:41 এর ডেটা"য় পরিণত করে।
* recovery ক্ষতিকর পরিবর্তনের **আগে** থামে, কারণ সবকিছু replay করলে delete টিও আবার ঘটত।
* point-in-time recovery ওই বিন্দুর পরের ভালো পরিবর্তনগুলোও ফেলে দেয় (order 3)। কাউকে সেগুলো খুঁজে আবার তুলতে হয় - ছোট
  দুর্ঘটনায় Flashback বা একটি টেবিল import বেছে নেওয়ার এটি একটি কারণ।
* আমরা **আলাদা** একটি ডেটাবেসে restore করি, তাই ক্ষতিগ্রস্তটি তদন্তের জন্য অক্ষত থাকে।
* আউটপুট হলো `damaged  : [(3, 120)]`, `recovered: [(1, 550), (2, 900)]` এবং order 3 এর একটিমাত্র `INSERT` সহ তালিকাটি।

## সাধারণ ভুলগুলো

* **restore কখনো টেস্ট না করা।** "আমাদের backup ছিল" ধরনের বেশিরভাগ বিপর্যয়ে দেখা যায় backup অসম্পূর্ণ, নষ্ট অথবা archived
  log অনুপস্থিত। restore drill নির্ধারণ করুন এবং RTO র বিপরীতে সময় মাপুন।
* **ডেটাবেসের একই সার্ভার বা disk এ backup রাখা।** অন্য মেশিন, অন্য site, এবং ransomware এর বিরুদ্ধে একটি immutable/offline
  কপি রাখুন।
* **production এ NOARCHIVELOG mode এ চলা।** কেবল শেষ backup এ ফেরা যায়, তাই RPO হলো "গত রাত থেকে"।
* **Data Pump export কে backup কৌশল মনে করা।** এরা কেবল শুরুর সময় পর্যন্ত consistent (`flashback_time` সহ) এবং বড় পরিসরে
  restore ধীর।
* **ডেটাবেস খোলা থাকা অবস্থায় `cp` দিয়ে ফাইল কপি।** কপিটি অসঙ্গত। RMAN (Oracle), `pg_basebackup` (PostgreSQL) বা backup
  API / `VACUUM INTO` (SQLite) ব্যবহার করুন।
* **ছোট ভুলের জন্য পুরো ডেটাবেস restore** - Flashback Query, Flashback Table বা একটি টেবিল import এ অনেক কম কাজ হারায়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন: দুটি কাগজে, একটি কোডে।

1. **চাহিদাটি পড়ুন।** "বড়জোর 1 ঘণ্টার ডেটা হারাতে পারি এবং 30 মিনিটের মধ্যে ফিরতে হবে।" RPO ও RTO লিখুন।
   *প্রত্যাশিত:* RPO = 1 ঘণ্টা, RTO = 30 মিনিট।
2. **ক্ষতি হিসাব করুন।** শুধু 00:00 ও 12:00 এ backup হয়, কোনো archived redo নেই। 17:30 এ disk নষ্ট হলো। কতটুকু কাজ হারাল?
   *প্রত্যাশিত:* 5 ঘণ্টা 30 মিনিট।
3. **recovery point সরান।** আরেকটি উদাহরণে `10:05` এর আগে recovery থামান। *প্রত্যাশিত:*
   `recovered: [(1, 500), (2, 900)]`।

আপনার লেখা প্রতিটি পরিকল্পনার জন্য বলুন restore যে সত্যিই কাজ করে তা কীভাবে প্রমাণ করবেন।

## ছোট অ্যাসাইনমেন্ট

shop এর জন্য এক পাতার একটি backup পরিকল্পনা লিখুন: মালিক মেনে নেবেন বলে মনে করেন এমন RPO ও RTO বলুন, full ও incremental RMAN
backup কত ঘন ঘন হবে, retention (`CONFIGURE RETENTION POLICY TO RECOVERY WINDOW OF 7 DAYS`), কপি কোথায় থাকবে এবং কত ঘন ঘন
restore টেস্ট হবে তা বেছে নিন। তারপর Oracle Database Free তে একটি RMAN backup নিন, একটি টেবিলের row মুছে ফেলুন, এবং যেকোনো
একটি উপায়ে ফিরিয়ে আনুন: Flashback Query, Data Pump দিয়ে টেবিল import, অথবা point-in-time recovery। কমান্ডগুলো এবং প্রতি ধাপে
কত সময় লাগল টুকে রাখুন।

## সারসংক্ষেপ

* RPO = কতটুকু ডেটা হারানো চলে; RTO = recovery তে কত সময় লাগতে পারে। এরাই কৌশল ঠিক করে।
* Physical backup (RMAN) + archived redo = point-in-time recovery; logical export (Data Pump) object সরায় ও উদ্ধার করে।
* Flashback ফিচার পুরো restore ছাড়াই ছোট মানবিক ভুল ঠিক করে।
* কপি সার্ভারের বাইরে রাখুন, এবং **নিয়মিত restore টেস্ট করুন**।
* এরপর: যাদের ডেটা দেখা বা বদলানো উচিত নয় তাদের থেকে ডেটা রক্ষা - database security।
