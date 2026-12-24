---
id: sec-forensics
title: "Digital Forensics Basics: Evidence, Hashes and Timelines"
module: sec-forensics
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [sec-incident-response]
objectives:
  - Prove that evidence has not changed by recording and re-checking SHA-256 hashes.
  - Keep a chain-of-custody record that shows who handled the evidence, when and why.
  - Collect evidence in the order of volatility, starting with what disappears first.
  - Build and question a timeline from file times and logs, including clock and time-zone problems.
challenges: [sec-forensics-ch-verify-hashes, sec-forensics-ch-order-of-volatility]
quiz:
  - type: output
    question: What does this print?
    code: |
      import hashlib
      print(hashlib.sha256(b"abc").hexdigest()[:8], hashlib.sha256(b"abc ").hexdigest()[:8] == "ba7816bf")
    answer: "ba7816bf False"
    explanation: "SHA-256 of b'abc' starts with ba7816bf. Adding one space produces a completely different hash - that sensitivity is what makes hashes useful for proving integrity."
  - type: choice
    question: Why does a forensic analyst work on a verified COPY instead of the original disk?
    options:
      - "Copies are faster to read"
      - "Analysis tools can change data (even access times); the untouched original and its hash prove the evidence is unchanged"
      - "The original is always encrypted"
      - "It is not allowed to look at the original"
    answer: 1
    explanation: The original is preserved (ideally through a write blocker) and hashed. Analysts work on copies whose hash matches; if a copy is damaged, a new one can be made.
  - type: output
    question: "Ranks follow the order of volatility (1 = most volatile). What does this print?"
    code: |
      items = [("disk image", 4), ("RAM", 1), ("backup tape", 5), ("network connections", 2)]
      print([name for name, rank in sorted(items, key=lambda x: x[1])][:2])
    answer: "['RAM', 'network connections']"
    explanation: Memory and live network state vanish when the machine is switched off, so they are collected first.
  - type: choice
    question: What is the purpose of a chain-of-custody record?
    options:
      - "To store the evidence in encrypted form"
      - "To document every person who handled the evidence, when, why and with which hash, so its integrity can be shown later"
      - "To list the attacker's IP addresses"
      - "To replace the need for hashes"
    answer: 1
    explanation: If you cannot show who had the evidence at every moment, anyone can argue it was changed - and the hashes in the record prove it was not.
  - type: choice
    question: "A file's modification time on a seized laptop is 09:14, but the laptop's clock was 7 minutes fast and set to UTC+6. What is the real UTC time of the modification?"
    options:
      - "09:14 UTC"
      - "03:07 UTC"
      - "03:14 UTC"
      - "15:07 UTC"
    answer: 1
    explanation: Correct the clock drift (09:14 - 7 min = 09:07 local), then convert UTC+6 to UTC (09:07 - 6 h = 03:07). Always record drift and time zone when you acquire a system.
  - type: output
    question: What does this print?
    code: |
      import hashlib
      h = hashlib.sha256()
      h.update(b"auth ")
      h.update(b"log")
      print(h.hexdigest() == hashlib.sha256(b"auth log").hexdigest())
    answer: "True"
    explanation: Feeding the data in pieces gives the same hash as feeding it all at once. That is why a very large disk image can be hashed chunk by chunk.
  - type: choice
    question: The hash of your working copy no longer matches the value in the custody record. What does that tell you?
    options:
      - "Exactly which line was edited"
      - "Who edited the file"
      - "That the data differs from what was acquired, but not what changed, who changed it or why"
      - "Nothing, because hashes often change by themselves"
    answer: 2
    explanation: A mismatch only proves a difference. Stop using that copy, make a fresh verified one from the preserved original and record what happened.
exercise:
  prompt: >
    The script should verify two evidence files against the hashes recorded at acquisition, but it reports every file
    as ALTERED. Fix the hashing so it uses the same algorithm the custody record used (SHA-256, lowercase hex).
  language: python
  starter: |
    import hashlib

    recorded = {
        "auth.log": "90e3fd3b0359ca4288ac8e9cd26c7c827d0b07e288c49eb382895566271d9202",
        "access.log": "27814b98660e4c173976f8c5298d213959529feefff325b60a5d42b5fae7f096",
    }
    collected = {
        "auth.log": b"Dec 23 02:14:09 web1 sshd[907]: Accepted password for root from 203.0.113.50 port 50133 ssh2\n",
        "access.log": b'198.51.100.23 - - [23/Dec/2026:02:20:11 +0000] "GET /admin HTTP/1.1" 200 512\n',
    }

    for name in sorted(recorded):
        computed = hashlib.md5(collected[name]).hexdigest()
        print(f"{name}: {'intact' if computed == recorded[name] else 'ALTERED'}")
  expectedOutput: |
    access.log: ALTERED
    auth.log: intact
  hint: "The recorded hashes are 64 hex characters long - that is SHA-256, not MD5 (32 characters). Use hashlib.sha256(...).hexdigest()."
  solution: |
    import hashlib

    recorded = {
        "auth.log": "90e3fd3b0359ca4288ac8e9cd26c7c827d0b07e288c49eb382895566271d9202",
        "access.log": "27814b98660e4c173976f8c5298d213959529feefff325b60a5d42b5fae7f096",
    }
    collected = {
        "auth.log": b"Dec 23 02:14:09 web1 sshd[907]: Accepted password for root from 203.0.113.50 port 50133 ssh2\n",
        "access.log": b'198.51.100.23 - - [23/Dec/2026:02:20:11 +0000] "GET /admin HTTP/1.1" 200 512\n',
    }

    for name in sorted(recorded):
        computed = hashlib.sha256(collected[name]).hexdigest()
        print(f"{name}: {'intact' if computed == recorded[name] else 'ALTERED'}")
---

## Why it matters

After an incident, someone always asks: *what exactly happened, and can you prove it?* Management wants to know
which customers were affected, lawyers want evidence that holds up, and the security team wants the root cause.
**Digital forensics** is the careful collection and analysis of digital evidence so that the answer is reliable.

The key word is *careful*. Evidence is fragile: memory disappears when a machine is switched off, opening a file
can change its access time, and an innocent "cleanup" of a log destroys exactly the line that mattered. If you
cannot show that the evidence you analysed is identical to what you collected, your conclusions - however clever -
can be dismissed. Full forensic work for court cases is done by trained, often certified specialists, but every
defender and developer should know the basics so they do not destroy evidence during an incident.

Forensic collection is only ever done on systems you own or are authorised to examine; seizing or copying other
people's data without authority is itself a crime under the cyber law in force in your country.

## The simple explanation

Four ideas carry most of the field:

**1. Integrity with hashes.** A cryptographic hash such as **SHA-256** turns any amount of data into a 64-character
fingerprint. Change one bit and the fingerprint changes completely. So: hash the evidence the moment you acquire
it, write the hash down, and hash it again before every analysis and before presenting results. Same hash = same
data. (MD5 and SHA-1 are broken for security purposes because collisions can be manufactured; use SHA-256.)

**2. Chain of custody.** A written record of every hand-over: who, when (UTC), what was done, where it was stored,
and the hash at that moment. Gaps in the chain are gaps in trust.

**3. Order of volatility.** Collect what disappears first, first (RFC 3227 describes this ordering):

```text
 most volatile                                                      least volatile
 +-------------+  +----------------+  +-----------+  +--------+  +-------------+  +-----------+
 | CPU cache,  |->| RAM, running   |->| temp files|->| disk   |->| remote logs,|->| backups,  |
 | registers   |  | processes, net |  | swap      |  | image  |  | SIEM data   |  | archives  |
 +-------------+  | connections    |  +-----------+  +--------+  +-------------+  +-----------+
                  +----------------+
   seconds           until power-off      minutes/hours     years if preserved
```

This is why "pull the plug and reimage" is the wrong reflex - you lose memory, which may hold the malware that
never touched the disk, the attacker's network connections and decrypted keys.

**4. Timeline analysis.** You place every artefact on one UTC timeline: file times (modified, accessed, changed /
created - often called MAC times), log entries, email headers, browser history. Then you ask what came first and
what caused what. Clocks lie: record each system's time zone and clock drift when you collect it.

## Real-world analogy

Think of a crime-scene investigator. Footprints in the rain (RAM) are photographed first because they will be gone
in an hour; furniture (the disk) can wait. Every item goes into a sealed, numbered bag with a label - who collected
it, when, signature - and every time the bag changes hands, the label is signed again. If the seal is broken, the
court may refuse the item. A SHA-256 hash is a digital seal that anyone can check, and the chain-of-custody form is
the label.

## Code example

Hash evidence at acquisition, record it in a custody log, and verify copies before analysis.

```python
import hashlib
import json

def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

# 1. Acquisition: copy the evidence and hash it immediately
evidence = b"Dec 23 02:14:09 web1 sshd[907]: Accepted password for root from 203.0.113.50 port 50133 ssh2\n"
acquired = sha256(evidence)

# 2. Chain of custody: every hand-over is written down with the hash
custody = [
    {"utc": "2026-12-23T03:15:00Z", "who": "Rina (IR lead)", "action": "copied auth.log from web1", "sha256": acquired},
    {"utc": "2026-12-23T04:02:00Z", "who": "Tamim (analyst)", "action": "received copy for analysis", "sha256": acquired},
]
print(json.dumps(custody[0], indent=1))

# 3. Verification: before analysis, and before the evidence is presented
working_copy = evidence
edited_copy = evidence.replace(b"203.0.113.50", b"198.51.100.23")   # someone "tidied" the log

for label, data in [("working copy", working_copy), ("edited copy", edited_copy)]:
    digest = sha256(data)
    status = "MATCH" if digest == custody[-1]["sha256"] else "MISMATCH - do not trust this copy"
    print(f"{label:<12} {digest[:16]}... {status}")
```

Output:

```text
{
 "utc": "2026-12-23T03:15:00Z",
 "who": "Rina (IR lead)",
 "action": "copied auth.log from web1",
 "sha256": "90e3fd3b0359ca4288ac8e9cd26c7c827d0b07e288c49eb382895566271d9202"
}
working copy 90e3fd3b0359ca42... MATCH
edited copy  bad72153bb035b9c... MISMATCH - do not trust this copy
```

For real files, hash them in chunks so a 500 GB disk image does not have to fit in memory. Since Python 3.11,
`hashlib.file_digest` does this for you:

```python norun
import hashlib

with open("disk.img", "rb") as f:          # needs a real file, so not run here
    print(hashlib.file_digest(f, "sha256").hexdigest())
```

## Step-by-step walkthrough

1. `sha256()` works on **bytes**. Text must be encoded first; a different encoding or line ending (`\r\n` versus
   `\n`) gives a different hash - so always hash the exact bytes, never a "cleaned" version.
2. The hash is computed **at acquisition**, before anyone opens the evidence, and written into the custody record.
3. Each custody entry repeats the hash. If two entries disagree, you know exactly between which hand-overs the
   evidence changed.
4. Before analysis the copy is hashed again and compared with the last recorded value. The edited copy changed only
   one IP address, yet its fingerprint is totally different - the tampering is obvious.
5. A mismatch does not tell you *what* changed, only *that* something did. You then go back to the preserved
   original and make a fresh, verified copy.

## Another worked example

A hash protects the evidence file, but what protects the **custody record** itself? Somebody could rewrite an old
entry. One answer is a **hash chain**: every entry stores the hash of the entry before it, so a change in the past
breaks the links after it.

```python
import hashlib
import json

def entry_hash(entry):
    text = json.dumps(entry, sort_keys=True)          # same entry, same text
    return hashlib.sha256(text.encode()).hexdigest()

def add(chain, who, action):
    previous = entry_hash(chain[-1]) if chain else "start"
    chain.append({"who": who, "action": action, "previous": previous})

def first_broken_link(chain):
    for number in range(1, len(chain)):
        if chain[number]["previous"] != entry_hash(chain[number - 1]):
            return number + 1                         # entries are counted from 1
    return None

chain = []
add(chain, "Rina", "copied auth.log from web1")
add(chain, "Tamim", "received the copy")
add(chain, "Nadia", "analysed the copy")
print("broken at entry:", first_broken_link(chain))

chain[0]["who"] = "Someone else"                      # history is rewritten
print("broken at entry:", first_broken_link(chain))
```

What is new here:

* The first run prints `broken at entry: None`: every entry agrees with the one before it.
* After the old name is changed it prints `broken at entry: 2`, because entry 2 still remembers the hash of the
  original entry 1.
* `sort_keys=True` matters. The same data must always be turned into the same text, or the hashes would differ for
  no real reason.
* A chain alone does not protect the **last** entry, and someone who can edit the whole record can recompute every
  link. Keep a copy of the latest hash somewhere else, for example in a signed note or with a second person.

## Common mistakes

* **Analysing the original** - every tool you run may change it.
* **Hashing too late**, after the evidence has been opened, copied around or "tidied".
* **Using MD5 or SHA-1** for new evidence work; use SHA-256 (many teams record two hashes for extra assurance).
* **Rebooting or shutting down first** and losing memory, processes and network state.
* **Ignoring time zones and clock drift** when merging timelines from different machines.
* **Undocumented steps.** If it is not written in the custody record or case notes, it did not happen.
* **Jumping to conclusions.** A file's timestamp shows when it changed, not who changed it - attackers can even
  alter timestamps. Corroborate with independent sources (central logs, network records).

## Try it yourself

Three short drills. Use only text and files that you created yourself.

1. **Fingerprint.** Print the first 8 characters of the SHA-256 of `b"hello"`. *Expected:* `2cf24dba`.
2. **One letter.** Compare the full hashes of `b"hello"` and `b"Hello"` with `==` and print the result.
   *Expected:* `False`.
3. **Correct the clock.** A laptop set to UTC+6 was 3 minutes slow, and it shows 14:00 for an event. Work out the
   real UTC time. *Expected:* `08:03`.

Write every step down as you go, as you would in a custody record.

## Mini assignment

Pick a folder of your own files (photos or notes). Write a script that walks the folder, prints
`<sha256>  <relative path>` for every file (the same format `sha256sum` uses) and saves the output as a manifest.
Change one byte in one file, add a new file, delete another, and extend the script to compare the folder with the
manifest and report OK / TAMPERED / MISSING / UNEXPECTED. Finally fill in a one-row chain-of-custody record for the
manifest itself.

## Summary

* Hash evidence with SHA-256 at acquisition and re-verify before every use; one changed bit changes the hash.
* A chain-of-custody record documents every hand-over with time, person, action and hash.
* Collect in the order of volatility: memory and live state before disk, disk before backups.
* Work on verified copies; preserve the original untouched.
* Build timelines in UTC, correct for drift, and corroborate artefacts before drawing conclusions.
