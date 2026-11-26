---
id: fund-security-basics
title: Basic Security Concepts
module: fund-security-basics
order: 1
difficulty: beginner
minutes: 35
language: python
prerequisites: [fund-networking]
objectives:
  - Explain the difference between encryption and hashing.
  - Describe how passwords should be stored (salted, slow hashing) and why.
  - Apply the principle of least privilege and keep secrets out of source code.
  - Recognise common attacks such as SQL injection, XSS, phishing and brute force.
challenges: [fund-security-basics-ch-hashing]
quiz:
  - type: choice
    question: How should a website store user passwords?
    options:
      - "In plain text so support can read them"
      - "Encrypted with a key stored in the same database"
      - "As a salted hash made by a slow algorithm such as bcrypt or Argon2"
      - "Base64 encoded"
    answer: 2
    explanation: A slow, salted hash cannot be reversed, and the salt stops attackers from using precomputed tables. Base64 is just encoding, not protection.
  - type: output
    question: What does this print?
    code: |
      import hashlib
      a = hashlib.sha256(b"hello").hexdigest()
      b = hashlib.sha256(b"hello").hexdigest()
      print(a == b, len(a))
    answer: "True 64"
    explanation: A hash function is deterministic (same input, same output), and SHA-256 always produces 64 hex characters.
  - type: choice
    question: A reporting tool only needs to read sales data. Which database account should it use?
    options:
      - "The admin account, to avoid permission errors"
      - "A read-only account limited to the sales tables"
      - "Your personal account"
      - "Any account, it does not matter"
    answer: 1
    explanation: Least privilege - give each program only the permissions it needs, so a leak or bug does limited damage.
  - type: choice
    question: Which code is vulnerable to SQL injection?
    options:
      - 'cursor.execute("SELECT * FROM users WHERE name = ?", (name,))'
      - "cursor.execute(\"SELECT * FROM users WHERE name = '\" + name + \"'\")"
      - 'cursor.execute("SELECT COUNT(*) FROM users")'
      - "None of them"
    answer: 1
    explanation: Gluing user input into the SQL string lets an attacker change the query. Parameters (?) keep data and code separate.
  - type: output
    question: What does this print?
    code: |
      import hashlib
      h1 = hashlib.sha256(b"cat").hexdigest()
      h2 = hashlib.sha256(b"Cat").hexdigest()
      print(h1 == h2)
    answer: "False"
    explanation: Changing a single letter produces a completely different hash.
---

## Why it matters

Security is not a separate job that "the security team" does at the end. Every developer makes security decisions
every day: how a password is saved, which account an app uses to reach the database, whether an API key ends up on
GitHub, whether user input is trusted. Most real-world breaches come from ordinary mistakes - a leaked key, a
missing permission check, a query built from raw user input - not from genius hackers. Learning the basic vocabulary
now means you will spot these mistakes in your own code and in code reviews.

## The simple explanation

**The three goals (CIA):**

* **Confidentiality** - only the right people can read the data.
* **Integrity** - nobody can secretly change the data.
* **Availability** - the system works when people need it.

**Authentication vs authorization:**

* *Authentication* = "who are you?" (password, fingerprint, one-time code).
* *Authorization* = "what are you allowed to do?" (a student may view grades, a teacher may change them).

**Encryption vs hashing:**

* **Encryption** is reversible. With the right **key** you get the original back. Used for data you must read
  again: HTTPS traffic, an encrypted backup.
* **Hashing** is one-way. A hash function turns any input into a fixed-length fingerprint. You cannot turn the
  fingerprint back into the input. The same input always gives the same hash; a tiny change gives a totally
  different hash. Used for checking file integrity and storing passwords.
* **Encoding** (Base64, URL encoding) is neither - it only changes the format and anyone can reverse it.

**Storing passwords correctly:** never store the password itself. Store a **salted hash** made by a deliberately
**slow** algorithm (bcrypt, scrypt, Argon2, PBKDF2). The **salt** is a random value stored next to the hash; it
makes two users with the same password get different hashes and defeats precomputed "rainbow tables". Slowness
makes guessing billions of passwords too expensive. Fast hashes such as plain SHA-256 or MD5 are the wrong tool for
passwords.

**Least privilege:** every person and every program gets only the permissions it needs, nothing more. A bug in a
read-only reporting service cannot delete tables.

**Secrets management:** passwords, API keys and tokens never go into source code or Git. Keep them in environment
variables or a secrets manager, and add files like `.env` to `.gitignore`.

**Common attacks to recognise:**

| Attack | What happens | Main defence |
|---|---|---|
| SQL injection | user input is glued into a SQL query and changes it | parameterised queries |
| XSS (cross-site scripting) | attacker's JavaScript runs in other users' browsers | escape output, frameworks do it by default |
| Phishing | fake email or page tricks a person into giving a password | 2FA, training, check the URL |
| Brute force | trying millions of passwords | slow hashing, rate limiting, account lockout |
| Man-in-the-middle | someone reads or changes traffic on the network | HTTPS everywhere |

## Real-world analogy

A hotel is a good model. At the front desk you show your passport - that is **authentication**. You receive a
key card that opens *your* room and the gym, but not the kitchen or other guests' rooms - that is
**authorization** and **least privilege**. The hotel does not photocopy your house key; it only keeps a record
that proves the card is valid - like a **hash**, it can check but cannot rebuild the original. And a **phishing**
email is like a stranger in a hotel uniform asking for your key card: the uniform looks right, but the request is
wrong.

## Visual explanation

```text
 Sign-up                                   Login
 -------                                   -----
 password "sunrise42"                      user types "sunrise42"
        |                                         |
        + salt "x9Qp..." (random, new per user)    + same stored salt "x9Qp..."
        |                                         |
   slow hash (PBKDF2 / bcrypt / Argon2)       slow hash (same settings)
        |                                         |
   store: salt + hash  ------------------->  compare with stored hash
                                              equal?  yes -> logged in
   The password itself is NEVER stored.               no  -> rejected
```

## Code example

This program uses only the standard library. `hashlib.pbkdf2_hmac` is a slow, salted password hash; in real
projects you would usually use your framework's built-in helper (Spring Security, Django) which does the same thing.

```python
import hashlib
import hmac
import os

# 1. A hash is a fingerprint: same input -> same output, tiny change -> totally different
print(hashlib.sha256(b"hello").hexdigest()[:16])
print(hashlib.sha256(b"hello").hexdigest()[:16])
print(hashlib.sha256(b"hellO").hexdigest()[:16])

# 2. Storing a password properly
ITERATIONS = 200_000

def hash_password(password: str) -> tuple[bytes, bytes]:
    salt = os.urandom(16)                      # new random salt for every user
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)
    return salt, digest

def check_password(password: str, salt: bytes, stored: bytes) -> bool:
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)
    return hmac.compare_digest(digest, stored)  # constant-time comparison

salt, stored = hash_password("sunrise42")
print("Stored hash length:", len(stored), "bytes")
print("Correct password:", check_password("sunrise42", salt, stored))
print("Wrong password:  ", check_password("sunrise43", salt, stored))

# 3. Same password, two users -> different hashes thanks to the salt
_, other = hash_password("sunrise42")
print("Two users, same hash?", stored == other)
```

Secrets belong in the environment, not in the code:

```python norun
import os
db_password = os.environ["DB_PASSWORD"]      # set outside the program, never committed to Git
```

## Step-by-step walkthrough

1. The first three lines print the start of three SHA-256 hashes. The first two are identical; changing one letter
   to `O` makes the third completely different. This "avalanche effect" is what makes hashes good fingerprints.
2. `os.urandom(16)` produces 16 cryptographically random bytes - the salt. Never use `random.random()` for
   security; it is predictable.
3. `pbkdf2_hmac("sha256", ..., ITERATIONS)` runs the hash 200,000 times. One login barely notices, but an attacker
   guessing billions of passwords is slowed down enormously.
4. We store **both** the salt and the digest. The salt is not secret; its job is to be unique.
5. To check a login we hash the typed password again with the *same* salt and compare.
   `hmac.compare_digest` compares in constant time so an attacker cannot learn anything from how long the
   comparison takes.
6. Hashing the same password a second time with a new salt gives a different result, so the last line prints
   `False`.

## Common mistakes

* **Committing secrets.** An API key pushed to a public repository is found by bots within minutes. Deleting the
  file later does not help - it is still in Git history. Rotate (replace) the key immediately.
* **Using MD5 or plain SHA-256 for passwords.** They are fast, which is exactly what an attacker wants.
* **Writing your own crypto.** Use well-known libraries and framework features.
* **Trusting the front-end.** Checks in the browser can be skipped. The server must validate every input and every
  permission again.
* **Building SQL with string concatenation.** Always use parameters:
  `cursor.execute("SELECT * FROM users WHERE email = ?", (email,))`.
* **Running everything as admin/root.** If that process is compromised, the attacker gets admin too.
* **Detailed error messages to users.** A stack trace in the browser tells attackers your libraries and versions.
  Log the details on the server, show users a short message.

## Mini assignment

1. Write a Python program that reads a line of text from input and prints its SHA-256 hash. Run it with your name,
   then with your name plus one extra space, and compare.
2. Look at one of your own projects (or any public repository). Search for words like `password`, `secret`,
   `api_key` and `token`. Are any real values written in the code? How would you move them to environment
   variables?
3. Turn on two-factor authentication for your GitHub and email accounts today. A developer's accounts are a
   favourite target.

## Summary

* Security goals: confidentiality, integrity, availability. Authentication = who you are; authorization = what you
  may do.
* Encryption is reversible with a key; hashing is one-way; encoding is not security at all.
* Store passwords as salted, slow hashes (bcrypt, Argon2, PBKDF2) - never in plain text.
* Least privilege: every account and program gets only what it needs.
* Keep secrets out of code and Git; use environment variables or a secrets manager.
* Defend against SQL injection with parameters, XSS with output escaping, and everything on the network with HTTPS.
* Next you will see how all these practices fit into the full software development lifecycle.
