---
id: db-backup-recovery
title: Backup and Recovery
module: db-backup-recovery
order: 1
difficulty: advanced
minutes: 50
language: sql
prerequisites: [db-triggers]
objectives:
  - Define RPO and RTO and turn them into a backup strategy.
  - Distinguish physical backups (RMAN) from logical exports (Data Pump) and know when each is used.
  - Describe how ARCHIVELOG mode, RESTORE and RECOVER enable point-in-time recovery.
  - Back up, damage and restore a SQLite database from Python, and explain why restores must be tested.
challenges: [db-backup-recovery-ch-rman-restore, db-backup-recovery-ch-datapump]
quiz:
  - type: choice
    question: The business says "we can lose at most 15 minutes of orders, and the shop must be back within 2 hours". Which numbers are these?
    options: ["RPO = 2 h, RTO = 15 min", "RPO = 15 min, RTO = 2 h", "Both are RTO", "Both are RPO"]
    answer: 1
    explanation: RPO (recovery point objective) is how much data you may lose; RTO (recovery time objective) is how long recovery may take.
  - type: choice
    question: Why must an Oracle database run in ARCHIVELOG mode for point-in-time recovery?
    options:
      - "Archived redo logs contain every change since the backup, so RMAN can replay them up to a chosen moment"
      - "ARCHIVELOG compresses the datafiles"
      - "It makes backups faster"
      - "It is required for Data Pump"
    answer: 0
    explanation: Without archived redo, you can only restore to the moment of the last (consistent) backup.
  - type: choice
    question: A developer dropped one table in a 2 TB production database an hour ago. Which tool is usually the fastest, least disruptive fix?
    options:
      - "Restore the whole database from last night's RMAN backup"
      - "FLASHBACK TABLE ... TO BEFORE DROP from the recycle bin (or import that one table from a Data Pump export)"
      - "Re-create the table empty"
      - "Restart the instance"
    answer: 1
    explanation: Restoring the whole database would throw away everybody else's work since the backup. Flashback or a single-table import targets just the damage.
  - type: output
    question: What does this Python snippet print?
    code: |
      import sqlite3
      src = sqlite3.connect(":memory:")
      src.execute("CREATE TABLE t (x)")
      src.executemany("INSERT INTO t VALUES (?)", [(1,), (2,), (3,)])
      src.commit()
      bak = sqlite3.connect(":memory:")
      src.backup(bak)
      src.execute("DELETE FROM t")
      print(bak.execute("SELECT COUNT(*) FROM t").fetchone()[0])
    answer: "3"
    explanation: The backup is an independent copy taken before the DELETE, so it still has all three rows.
  - type: output
    question: What does this Python model of point-in-time recovery print?
    code: |
      backup = 100
      log = [("10:00", 50), ("10:20", -30), ("10:42", -120), ("10:50", 10)]
      balance = backup
      for time, change in log:
          if time >= "10:42":
              break
          balance += change
      print(balance)
    answer: "120"
    explanation: Start from the backup (100) and replay only the changes made before 10:42, giving 100 + 50 - 30 = 120.
  - type: choice
    question: A full backup runs every night at 01:00, and the database is in NOARCHIVELOG mode. The disk dies at 17:00. What happens to today's work?
    options:
      - "It is recovered from the redo logs automatically"
      - "About 16 hours of changes are lost, because there is no archived redo to replay on top of the 01:00 backup"
      - "Nothing is lost if the backup was validated"
      - "Only uncommitted transactions are lost"
    answer: 1
    explanation: Without archived redo, the best you can do is return to the last backup. The real RPO is then up to a whole day.
exercise:
  prompt: >
    Someone ran `DELETE FROM orders` without a WHERE clause. A backup was taken earlier. Restore the live
    database from the backup (copy the backup back with `backup()`), so the program prints `before 3`, `after delete 0`,
    `after restore 3`.
  language: python
  starter: |
    import sqlite3

    live = sqlite3.connect(":memory:")
    live.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, total INTEGER)")
    live.executemany("INSERT INTO orders VALUES (?, ?)", [(1, 500), (2, 900), (3, 120)])
    live.commit()

    backup = sqlite3.connect(":memory:")
    live.backup(backup)

    count = lambda db: db.execute("SELECT COUNT(*) FROM orders").fetchone()[0]
    print("before", count(live))
    live.execute("DELETE FROM orders")
    live.commit()
    print("after delete", count(live))
    # TODO: restore live from backup
    print("after restore", count(live))
  expectedOutput: |
    before 3
    after delete 0
    after restore 3
  hint: backup() copies FROM the connection you call it on INTO the target. Call it on the backup connection with live as the target.
  solution: |
    import sqlite3

    live = sqlite3.connect(":memory:")
    live.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, total INTEGER)")
    live.executemany("INSERT INTO orders VALUES (?, ?)", [(1, 500), (2, 900), (3, 120)])
    live.commit()

    backup = sqlite3.connect(":memory:")
    live.backup(backup)

    count = lambda db: db.execute("SELECT COUNT(*) FROM orders").fetchone()[0]
    print("before", count(live))
    live.execute("DELETE FROM orders")
    live.commit()
    print("after delete", count(live))
    backup.backup(live)
    print("after restore", count(live))
---

## Why it matters

Disks fail, data centres flood, ransomware encrypts servers, and - most often - a person runs `DELETE` without a
`WHERE`. A company can survive almost any outage except permanently losing its data. Backup and recovery is
therefore the first duty of a DBA, ahead of tuning or anything else. Interviewers for DBA roles nearly always ask
"how would you recover from ...?" and expect you to talk about RPO, RTO, archived logs and tested restores.

## The simple explanation

A **backup** is a copy of the data you can return to. **Recovery** is the process of getting a working database
back - often restoring a backup and then *replaying* the changes made after it.

Two numbers drive every decision:

* **RPO - Recovery Point Objective**: how much data may be lost, measured in time ("at most 5 minutes of orders").
* **RTO - Recovery Time Objective**: how long the system may be down while you recover ("back within 1 hour").

Two kinds of backup:

* **Physical backups** copy the database's files (datafiles, control file, archived redo logs). In Oracle the tool
  is **RMAN** (Recovery Manager). They restore the whole database or tablespaces, fast, and support point-in-time
  recovery.
* **Logical backups** export rows and object definitions as an export file. Oracle's tool is **Data Pump**
  (`expdp` / `impdp`). Good for moving schemas between databases, upgrades, and restoring single tables - but not a
  replacement for physical backups (no point-in-time recovery, slow for big databases).

Oracle writes every change to **redo logs** first. In **ARCHIVELOG** mode each filled redo log is copied to an
archive before it is reused. Restore last night's backup + replay archived logs = the database exactly as it was
at, say, 10:41:59, one second before the bad `DELETE`.

## Real-world analogy

Think of an accountant's ledger. Every Sunday she photocopies the whole ledger (the full backup). Every day she also
keeps the receipts of each transaction in order (the archived redo). If the office burns on Thursday, she takes
Sunday's photocopy and re-enters the receipts up to Wednesday evening - or up to just before the wrong entry she wants
to undo. The photocopy alone loses four days; the receipts alone are useless without a starting point.

## Visual explanation

```text
 time  --->  Sun 01:00          Mon .. Wed                 Thu 10:42
             full backup        redo logs archived         DELETE without WHERE
             (RMAN level 0)     continuously               (the incident)
                 |                   |||||||||||                |
                 v                   vvvvvvvvvvv                v
 RECOVERY:   RESTORE  ------->  RECOVER (replay redo) ---> UNTIL TIME '10:41:59'
             datafiles          up to the chosen moment     OPEN RESETLOGS

 RPO = what is lost after the recovery point     RTO = restore + replay + checks
```

## Code example

Typical Oracle 19c/23ai commands. These need a real Oracle server, so they are marked not runnable. Practise them on
Oracle Database Free in Docker (`docker run -d -p 1521:1521 -e ORACLE_PWD=Learn123
container-registry.oracle.com/database/free`, then `docker exec -it <container> bash` and run `rman target /`). Use a
throw-away container: you are going to break it on purpose.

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

SQLite keeps a database in one file, and Python's `sqlite3` module exposes SQLite's **online backup API**. This
runnable demo takes a backup, damages the live database, restores it, and also produces a logical dump:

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

## Step-by-step walkthrough

1. `ARCHIVE LOG LIST` shows the log mode. Switching to ARCHIVELOG needs the database mounted but not open.
2. `CONFIGURE CONTROLFILE AUTOBACKUP ON` makes RMAN save the control file (the database's "table of contents") with
   every backup - without it a total loss is much harder to recover.
3. `BACKUP DATABASE PLUS ARCHIVELOG` backs up datafiles and the archived logs needed to make them consistent.
4. `RESTORE DATABASE VALIDATE` proves the backup pieces are readable - a cheap, regular test.
5. `SET UNTIL TIME` + `RESTORE` + `RECOVER` rebuilds the files and replays redo up to the chosen moment;
   `OPEN RESETLOGS` starts a new "incarnation" because history after that point was discarded.
6. Data Pump runs on the server and writes to a `DIRECTORY` object; `remap_table` imports a copy beside the live
   table so you can compare and copy back only the rows you need.
7. In the Python demo, `backup()` copies every page; `iterdump()` writes `CREATE` and `INSERT` statements. Both are
   **restored and checked** - a backup you have never restored is only a hope.

## Another worked example

The first demo restored a copy and lost nothing, because nothing happened between the backup and the accident. In
real life work continues after the backup. Here we rebuild the database the way `RECOVER ... UNTIL` does: restore
the backup, replay the logged changes, and stop just before the bad one.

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

What is new here:

* The redo log is what turns "last night's data" into "data as of 10:41".
* Recovery stops **before** the harmful change, because replaying everything would repeat the delete.
* Point-in-time recovery also throws away good changes made after that point (order 3). Someone has to find and
  re-enter them, which is one reason to prefer Flashback or a single-table import for small accidents.
* We restore into a **separate** database, so the damaged one is still there for investigation.
* The output is `damaged  : [(3, 120)]`, `recovered: [(1, 550), (2, 900)]` and the list with the one `INSERT` of
  order 3.

## Common mistakes

* **Never testing restores.** Most "we had backups" disasters are backups that turned out to be incomplete,
  corrupt, or missing the archived logs. Schedule restore drills and time them against the RTO.
* **Keeping backups on the same server or disk** as the database. Use another machine, another site, and an
  immutable/offline copy against ransomware.
* **Running in NOARCHIVELOG mode in production.** You can only go back to the last backup, so the RPO is "since last
  night".
* **Treating Data Pump exports as the backup strategy.** They are consistent only to their start time
  (with `flashback_time`) and are slow to restore at scale.
* **Copying the database files with `cp` while the database is open.** The copy is inconsistent. Use RMAN (Oracle),
  `pg_basebackup` (PostgreSQL) or the backup API / `VACUUM INTO` (SQLite).
* **Restoring the whole database for a small mistake** - Flashback Query, Flashback Table or a single-table import
  loses far less work.

## Try it yourself

Three short drills: two on paper, one in code.

1. **Read the requirement.** "We can lose at most 1 hour of data and must be back within 30 minutes." Write the RPO
   and RTO. *Expected:* RPO = 1 hour, RTO = 30 minutes.
2. **Calculate the loss.** Backups run only at 00:00 and 12:00, with no archived redo. The disk fails at 17:30. How
   much work is lost? *Expected:* 5 hours 30 minutes.
3. **Move the recovery point.** In the worked example, stop recovery before `10:05` instead. *Expected:*
   `recovered: [(1, 500), (2, 900)]`.

For each plan you write, say how you would prove that the restore really works.

## Mini assignment

Write a one-page backup plan for the shop: state an RPO and RTO you think the owner would accept, choose full and
incremental RMAN backup frequency, retention (`CONFIGURE RETENTION POLICY TO RECOVERY WINDOW OF 7 DAYS`), where
copies are stored, and how often a restore is tested. Then, on Oracle Database Free, take an RMAN backup, delete a
table's rows, and recover them using one of: Flashback Query, Data Pump import of the table, or point-in-time
recovery. Record the commands and how long each step took.

## Summary

* RPO = how much data you may lose; RTO = how long recovery may take. They decide the strategy.
* Physical backups (RMAN) + archived redo = point-in-time recovery; logical exports (Data Pump) move and rescue
  objects.
* Flashback features fix small human errors without a full restore.
* Keep copies off the server, and **test restores regularly**.
* Next: keeping the data safe from people who should not see or change it - database security.
