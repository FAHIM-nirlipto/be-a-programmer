---
id: sec-logging-monitoring
title: "Logging, Monitoring and Detection Rules"
module: sec-logging-monitoring
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [sec-dependencies]
objectives:
  - Decide which security events an application must log - and which data must never appear in a log.
  - Read sshd-style authentication log lines and extract the user, source IP and result with a regular expression.
  - Write a threshold-and-time-window detection rule such as "N failed logins from one IP within W seconds".
  - Explain alert fatigue and tune rules so that alerts stay rare, specific and actionable.
challenges: [sec-logging-monitoring-ch-brute-force-detector, sec-logging-monitoring-ch-window-bug]
quiz:
  - type: choice
    question: Which of these fields must NEVER be written to an application log?
    options:
      - "The username of a failed login"
      - "The source IP address of the request"
      - "The password the user typed, or the full session token"
      - "The timestamp in UTC"
    answer: 2
    explanation: Logs are read by many people and copied to many systems. A password or a live token in a log turns every log reader into a possible account thief. Log that a login failed, never the secret itself.
  - type: output
    question: What does this print?
    code: |
      from collections import Counter
      ips = ["203.0.113.5", "198.51.100.7", "203.0.113.5", "203.0.113.5"]
      print(Counter(ips).most_common(1)[0])
    answer: "('203.0.113.5', 3)"
    explanation: most_common(1) returns a list with the single most frequent item as an (item, count) tuple; [0] takes that tuple.
  - type: output
    question: "A rule counts failures inside a 60-second window ending at the newest event (t=140). What does this print?"
    code: |
      times = [0, 20, 50, 130, 140]
      window = 60
      print([t for t in times if 140 - t <= window])
    answer: "[130, 140]"
    explanation: Only events at most 60 seconds older than 140 survive, so 0, 20 and 50 fall out of the window.
  - type: choice
    question: Your SOC receives 4,000 "failed login" alerts a day and analysts have started ignoring them. What is the best first step?
    options:
      - "Delete the alert rule so nobody is bothered"
      - "Tune the rule: alert on several failures from one source in a short window, and raise severity when a success follows"
      - "Send the alerts to more people"
      - "Turn off authentication logging to save disk space"
    answer: 1
    explanation: Alert fatigue is fixed by making rules specific and actionable, not by removing visibility. Keep the raw logs; make the alert fire only on patterns that need a human.
  - type: choice
    question: Why should servers log timestamps in UTC (or with an explicit offset)?
    options:
      - "UTC timestamps are shorter"
      - "So events from servers in different time zones can be put on one correct timeline"
      - "Because local time is illegal in logs"
      - "UTC makes the log encrypted"
    answer: 1
    explanation: During an investigation you merge logs from many machines. Without a shared time reference the order of events becomes guesswork.
  - type: output
    question: A server in Dhaka logs a failed login with its local time and offset. What does this print?
    code: |
      from datetime import datetime, timezone
      local = datetime.fromisoformat("2026-12-23T08:14:00+06:00")
      print(local.astimezone(timezone.utc).strftime("%H:%M"))
    answer: "02:14"
    explanation: +06:00 means the local clock is six hours ahead of UTC, so 08:14 in Dhaka is 02:14 UTC.
  - type: choice
    question: "Which of these should get the highest priority?"
    options:
      - "One failed login for a known user at 09:00"
      - "Thirty failed logins from one IP, all blocked"
      - "Thirty failed logins from one IP followed by a successful one for an admin account"
      - "A successful login by a user from their usual address"
    answer: 2
    explanation: Failures alone show an attempt. A success after them suggests the attempt worked, on an account that can do the most damage.
exercise:
  prompt: >
    Complete `safe_event(event)` so it returns a copy of the event dictionary in which every sensitive field
    (`password`, `token`, `secret`, `api_key`, `authorization`) is replaced by the text `[REDACTED]`. Other fields
    stay exactly as they are, and the original dictionary must not be changed.
  language: python
  starter: |
    import json

    SENSITIVE = {"password", "token", "secret", "api_key", "authorization"}

    def safe_event(event):
        # TODO: return a copy where sensitive values are replaced by "[REDACTED]"
        return event

    events = [
        {"event": "login_failed", "user": "rina", "password": "hunter2", "ip": "198.51.100.23"},
        {"event": "api_call", "user": "tamim", "token": "eyJhbGciOiJIUzI1NiJ9.e30.x", "path": "/api/orders"},
        {"event": "password_reset", "user": "nadia", "ip": "198.51.100.40"},
    ]
    for e in events:
        print(json.dumps(safe_event(e), sort_keys=True))
  expectedOutput: |
    {"event": "login_failed", "ip": "198.51.100.23", "password": "[REDACTED]", "user": "rina"}
    {"event": "api_call", "path": "/api/orders", "token": "[REDACTED]", "user": "tamim"}
    {"event": "password_reset", "ip": "198.51.100.40", "user": "nadia"}
  hint: "Build a new dict: {k: ('[REDACTED]' if k.lower() in SENSITIVE else v) for k, v in event.items()}. Check keys, not values - 'password_reset' is a harmless event name."
  solution: |
    import json

    SENSITIVE = {"password", "token", "secret", "api_key", "authorization"}

    def safe_event(event):
        return {k: ("[REDACTED]" if k.lower() in SENSITIVE else v) for k, v in event.items()}

    events = [
        {"event": "login_failed", "user": "rina", "password": "hunter2", "ip": "198.51.100.23"},
        {"event": "api_call", "user": "tamim", "token": "eyJhbGciOiJIUzI1NiJ9.e30.x", "path": "/api/orders"},
        {"event": "password_reset", "user": "nadia", "ip": "198.51.100.40"},
    ]
    for e in events:
        print(json.dumps(safe_event(e), sort_keys=True))
---

## Why it matters

Almost every serious breach report contains the same sad sentence: *"the attacker was inside for weeks before anyone
noticed."* Prevention always fails sometimes - a password is reused, a dependency has a new CVE, a developer
misconfigures a bucket. What decides whether that becomes a small incident or a disaster is **how fast you notice**.
You can only notice what you record, and you only record what you planned to record.

That is why OWASP lists *Logging and Alerting Failures* in its Top 10: an application that does not log failed
logins, permission denials and admin actions is blind, and an application that logs everything but never alerts is
just as blind - nobody reads a million lines by hand. In this lesson you learn both halves: **what to log** and
**how to turn logs into a few alerts a human can act on**.

All examples use documentation IP addresses (`203.0.113.x`, `198.51.100.x`, reserved by RFC 5737) and your own
sample data. Only ever analyse logs of systems you own or are authorised to monitor.

## The simple explanation

A **log** is an append-only diary of events: *who* did *what*, *when*, *from where*, and *was it allowed*.

**Log these security events:**

* Authentication: login success and failure, logout, MFA failure, password reset requested/completed, account lockout.
* Authorisation: access denied (403), attempts to reach another user's data.
* Admin and high-value actions: role changes, refunds, data exports, configuration changes.
* Input validation failures that look like attacks, and unexpected server errors.

**Each entry needs:** a UTC timestamp, event type, user id (or "anonymous"), source IP, the resource, the result,
and a request or correlation id so you can follow one request through several services. Structured formats such
as one JSON object per line are much easier to search than free text.

**Never log:** passwords (even wrong ones - a typo is often one letter away from the real password), session ids,
access or refresh tokens, API keys, full card numbers, and more personal data than you need. If a value is a
secret, log *that it existed* (`"token": "[REDACTED]"`), never the value.

**Monitoring** is reading logs automatically. A **detection rule** is a small program that says "when this pattern
appears, raise an alert". The most common shape is **threshold + window + group-by**: *5 failed logins (threshold)
within 60 seconds (window) from the same IP (group-by)*.

```text
   app / sshd / firewall          log pipeline              detection             people
  +---------------------+     +-------------------+     +---------------+     +-----------+
  | Failed password ... | --> | collect, parse,   | --> | rule: >=4 fail| --> | on-call   |
  | Accepted key ...    |     | add UTC + host    |     | per IP / 60 s |     | analyst   |
  +---------------------+     +-------------------+     +---------------+     +-----------+
         events                 central storage            alerts (few!)        decisions
```

## Real-world analogy

Think of the security guard at a residential building in Dhaka. The **visitor book** is the log: name, flat number,
time in, time out. Nobody re-reads the book all day - that would be useless. Instead the guard has simple rules in
his head: "the same stranger tried five different flats in ten minutes" or "someone entered at 3 a.m. without
signing" - and only *then* he calls the manager. If he called the manager for every visitor, the manager would stop
answering the phone. That is **alert fatigue**, and it is the reason good rules are specific.

## Code example

A small detector for sshd-style authentication logs. It parses each line, keeps the recent failures per IP, alerts
once when an IP reaches the threshold inside the window, and escalates if that same IP then logs in successfully -
the classic sign that a password guess worked.

```python
import re
from collections import defaultdict
from datetime import datetime

AUTH_LOG = """\
Dec 23 02:14:01 web1 sshd[901]: Failed password for invalid user admin from 203.0.113.50 port 50122 ssh2
Dec 23 02:14:03 web1 sshd[901]: Failed password for invalid user admin from 203.0.113.50 port 50124 ssh2
Dec 23 02:14:04 web1 sshd[903]: Failed password for root from 203.0.113.50 port 50126 ssh2
Dec 23 02:14:06 web1 sshd[905]: Failed password for root from 203.0.113.50 port 50130 ssh2
Dec 23 02:14:09 web1 sshd[907]: Accepted password for root from 203.0.113.50 port 50133 ssh2
Dec 23 08:30:12 web1 sshd[1220]: Accepted publickey for rina from 198.51.100.23 port 61001 ssh2
Dec 23 09:02:44 web1 sshd[1301]: Failed password for nadia from 198.51.100.40 port 40211 ssh2
"""

LINE = re.compile(
    r"^(?P<ts>\w{3} [ \d]\d \d\d:\d\d:\d\d) \S+ sshd\[\d+\]: "
    r"(?P<result>Failed|Accepted) (?P<method>password|publickey) for "
    r"(?:invalid user )?(?P<user>\S+) from (?P<ip>\S+) port \d+"
)
THRESHOLD = 4      # failures ...
WINDOW = 60        # ... within this many seconds

failures = defaultdict(list)   # ip -> datetimes of recent failures
alerted = set()

for line in AUTH_LOG.splitlines():
    m = LINE.match(line)
    if not m:
        continue                                   # not an auth line we understand
    when = datetime.strptime("2026 " + m["ts"], "%Y %b %d %H:%M:%S")
    ip = m["ip"]
    if m["result"] == "Failed":
        recent = [t for t in failures[ip] if (when - t).total_seconds() <= WINDOW]
        recent.append(when)
        failures[ip] = recent
        if len(recent) >= THRESHOLD and ip not in alerted:
            alerted.add(ip)
            print(f"ALERT brute force: {len(recent)} failures from {ip} by {when:%H:%M:%S}")
    elif ip in alerted:
        print(f"CRITICAL: {m['user']} logged in from {ip} after a brute-force alert at {when:%H:%M:%S}")
```

Output:

```text
ALERT brute force: 4 failures from 203.0.113.50 by 02:14:06
CRITICAL: root logged in from 203.0.113.50 after a brute-force alert at 02:14:09
```

## Step-by-step walkthrough

1. **Parse, do not guess.** The regular expression names every part we need (`ts`, `result`, `user`, `ip`).
   `(?:invalid user )?` handles both "for root" and "for invalid user admin" - the second means the account does not
   even exist, a strong hint of automated guessing.
2. **Add the missing year.** Classic syslog lines have no year and no time zone. Real pipelines add both on ingest;
   here we prepend 2026. This is exactly why the lesson recommends logging ISO 8601 timestamps in UTC.
3. **Sliding window.** For each failure we keep only the failures of the same IP that are at most `WINDOW`
   seconds old, then add the new one. Old failures fall out, so ten typos spread over a week never add up to an alert.
4. **Alert once.** The `alerted` set stops the rule from firing again for the fourth, fifth and fiftieth failure.
   One incident should produce one alert, not a flood.
5. **Correlate.** A success from an IP that just brute-forced is far more important than the failures themselves,
   so it gets a higher severity (`CRITICAL`). Nadia's single typo at 09:02 produces nothing - correct behaviour.

## Another worked example

The detector above watched logins. Attackers who are already logged in leave a different trace: they try to open
records that belong to other people. This rule reads structured JSON log lines and alerts when one user is refused
access to **several different** records.

```python
import json
from collections import defaultdict

APP_LOG = """\
{"ts": "2026-12-23T03:00:01Z", "user": "u17", "path": "/orders/501", "status": 200}
{"ts": "2026-12-23T03:00:05Z", "user": "u17", "path": "/orders/502", "status": 403}
{"ts": "2026-12-23T03:00:06Z", "user": "u17", "path": "/orders/503", "status": 403}
{"ts": "2026-12-23T03:00:07Z", "user": "u22", "path": "/orders/777", "status": 403}
{"ts": "2026-12-23T03:00:08Z", "user": "u22", "path": "/orders/777", "status": 403}
{"ts": "2026-12-23T03:00:09Z", "user": "u22", "path": "/orders/777", "status": 403}
not a json line
{"ts": "2026-12-23T03:00:12Z", "user": "u17", "path": "/orders/504", "status": 403}
"""

denied = defaultdict(set)      # user -> different paths that were refused
alerted = set()
bad_lines = 0

for line in APP_LOG.splitlines():
    try:
        event = json.loads(line)
    except json.JSONDecodeError:
        bad_lines += 1
        continue
    if event["status"] != 403:
        continue
    user = event["user"]
    denied[user].add(event["path"])
    if len(denied[user]) >= 3 and user not in alerted:
        alerted.add(user)
        print(f"ALERT probing: {user} refused on {len(denied[user])} records at {event['ts']}")

print("unreadable lines:", bad_lines)
```

What is new here:

* With **JSON lines** there is no regular expression to maintain: each field already has a name.
* The rule counts **distinct** records with a `set`. `u22` is refused three times on the same order, perhaps a page
  that reloads itself, and stays quiet. `u17` is refused on three different orders, which looks like guessing ids.
* The only alert is `ALERT probing: u17 refused on 3 records at 2026-12-23T03:00:12Z`.
* A broken line must not stop the detector, but it is **counted**, not silently dropped. The last line printed is
  `unreadable lines: 1`, and a sudden rise in that number deserves a look of its own.
* This small version has no time window. Add one before using the idea on real traffic.

## Common mistakes

* **Logging secrets.** Request-body logging middleware that dumps `{"password": "..."}` into the log. Redact by key.
* **No time zone.** Mixing servers in UTC and UTC+6 makes an attacker appear to act before they arrived.
* **Counting forever.** A rule without a window ("5 failures ever") alerts on every long-lived account. You will
  fix exactly this bug in a challenge.
* **Alerting on everything.** Thousands of low-value alerts train analysts to click "dismiss". Every alert should
  answer: what happened, how sure are we, and what should the analyst do next.
* **Logs the attacker can edit.** If logs live only on the compromised server, the attacker deletes them. Ship them
  to a central, append-only store with restricted access.
* **Not testing the rule.** Feed it known good and known bad sample logs, like the tests in the challenges.

## Try it yourself

Three short drills. Use only your own sample data and compare with the expected result.

1. **Count by source.** With `Counter`, count `["198.51.100.7", "203.0.113.5", "198.51.100.7"]` and print the most
   common address with its count. *Expected:* `('198.51.100.7', 2)`.
2. **Mask a card number.** Write `mask(card)` that replaces every character except the last four with `*`, and call
   it with the made-up number `"4111111111111111"`. *Expected:* `************1111`.
3. **Find the moment.** A rule needs 4 failures within 60 seconds. The failures arrive at seconds
   `0, 10, 20, 100, 105, 110, 115`. Print the second at which it first fires. *Expected:* `115`.

For every rule, keep one sample that must fire it and one that must not.

## Mini assignment

Take the log above and extend the detector with a second rule: **password spraying** - one IP failing against
*three or more different usernames* within five minutes (attackers try one common password on many accounts to
avoid lockouts). Write six sample log lines that should trigger it and four that should not, and print which rule
fired for each IP. Then write down, in two sentences each, what an analyst should do when each rule fires.

## Summary

* Log authentication, authorisation failures, admin actions and errors - with UTC time, user, IP, result and a
  request id - preferably as structured JSON lines.
* Never log passwords, tokens, keys or card numbers; redact by field name.
* A detection rule is usually threshold + time window + group-by key, and should alert once per incident.
* Correlated events (failures followed by a success) deserve higher severity than single events.
* Fight alert fatigue with specific, tested, actionable rules - never by turning logging off.
