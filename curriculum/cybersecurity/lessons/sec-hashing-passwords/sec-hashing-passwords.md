---
id: sec-hashing-passwords
title: "Hashing and Password Storage: Salts, Slow Hashes and Safe Comparison"
module: sec-hashing-passwords
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [sec-crypto-basics]
objectives:
  - Explain the properties of a cryptographic hash function and why MD5 and SHA-1 are broken.
  - Explain why fast hashes are wrong for passwords and how salts defeat rainbow tables.
  - Hash and verify passwords with hashlib.pbkdf2_hmac or hashlib.scrypt and a self-describing record format.
  - Compare secrets with hmac.compare_digest instead of ==.
challenges: [sec-hashing-passwords-ch-verify-pbkdf2, sec-hashing-passwords-ch-md5-login]
quiz:
  - type: output
    question: What does this print?
    code: |
      import hashlib
      print(len(hashlib.sha256(b"x").hexdigest()), len(hashlib.sha256(b"x" * 10000).hexdigest()))
    answer: "64 64"
    explanation: A hash has a fixed output size no matter how long the input is. SHA-256 is 256 bits = 32 bytes = 64 hex characters.
  - type: choice
    question: Two users both choose the password "Dhaka2026". The database stores sha256(password) with no salt. What can an attacker who steals the table see immediately?
    options:
      - "Nothing - hashes hide everything"
      - "That both users have the same password, and if it is in a precomputed (rainbow) table or wordlist, what it is"
      - "Only the length of the password"
      - "The users' email passwords"
    answer: 1
    explanation: Unsalted hashes are identical for identical passwords, and fast hashes of common passwords are precomputed. A unique random salt per user makes every stored hash different.
  - type: choice
    question: Why is a slow password hash (scrypt, Argon2id, bcrypt, PBKDF2 with many iterations) better than SHA-256 for passwords?
    options:
      - "Slow hashes produce longer output"
      - "A legitimate login hashes once and barely notices the cost, but an attacker guessing billions of passwords is slowed down by the same factor"
      - "SHA-256 is reversible"
      - "Slow hashes do not need a salt"
    answer: 1
    explanation: "GPUs compute billions of SHA-256 hashes per second. A work factor (iterations or memory cost) makes each guess expensive. Slow hashes still need a salt."
  - type: output
    question: What does this print?
    code: |
      import hmac
      print(hmac.compare_digest(b"abc", b"abc"), hmac.compare_digest(b"abc", b"abd"))
    answer: "True False"
    explanation: compare_digest gives the same answer as ==, but its running time does not depend on where the first difference is, so it does not leak information through timing.
  - type: choice
    question: Which password storage choice is acceptable today?
    options:
      - "md5(password)"
      - "AES-encrypt the password with a key in the config file"
      - "Argon2id, scrypt or bcrypt with a unique salt (or PBKDF2-HMAC-SHA256 with a high iteration count)"
      - "sha1(salt + password)"
    answer: 2
    explanation: MD5 and SHA-1 are broken and fast; encryption is reversible by anyone who gets the key. Use a dedicated password hash.
  - type: output
    question: A stored record is checked against today's work factor. What does this print?
    code: |
      record = "pbkdf2_sha256$1000$aa11$bb22"
      algorithm, iterations, salt_hex, hash_hex = record.split("$")
      print(algorithm, int(iterations) < 600000, len(bytes.fromhex(salt_hex)))
    answer: "pbkdf2_sha256 True 2"
    explanation: The record splits into four parts. 1000 is lower than 600000, so it is outdated, and the four hex characters aa11 are two bytes of salt.
  - type: choice
    question: An attacker copied only the database. Where must a pepper be kept for it to still help?
    options:
      - "In the same table as the salt"
      - "Outside the database, for example in a secrets manager"
      - "Inside each password record after the hash"
      - "In the source of the login page sent to browsers"
    answer: 1
    explanation: A pepper helps only if the thief of the database does not get it too. The salt sits in the record; the pepper must live somewhere else.
exercise:
  prompt: >
    The program should print the first 16 hex characters of the PBKDF2-HMAC-SHA256 hash of the password
    "hunter2" with the salt b"academy-salt" and 1000 iterations. Right now it uses a single fast, unsalted SHA-256.
    Replace it with hashlib.pbkdf2_hmac. (1000 iterations keeps the exercise fast; production uses far more.)
  language: python
  starter: |
    import hashlib

    password = "hunter2"
    salt = b"academy-salt"
    iterations = 1000

    digest = hashlib.sha256(password.encode()).hexdigest()
    print(digest[:16])
  expectedOutput: "261a628d08d5810e"
  hint: "hashlib.pbkdf2_hmac('sha256', password.encode(), salt, iterations) returns bytes - call .hex() on it."
  solution: |
    import hashlib

    password = "hunter2"
    salt = b"academy-salt"
    iterations = 1000

    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, iterations).hex()
    print(digest[:16])
---

## Why it matters

Databases get stolen: through SQL injection, a leaked backup, a misconfigured cloud bucket or an insider. When that
happens, the only thing standing between the attacker and every user's password is **how you stored it**. People
reuse passwords, so a weak storage scheme on a small school portal can unlock the same people's email and bank
accounts. Storing passwords correctly is one of the few security tasks that almost every developer does, and the
correct recipe is well known - there is no excuse for getting it wrong.

## The simple explanation

A **cryptographic hash function** turns any input into a fixed-size fingerprint with these properties:

* **Deterministic** - the same input always gives the same hash.
* **One-way (pre-image resistant)** - given a hash, you cannot compute the input.
* **Collision resistant** - you cannot find two different inputs with the same hash.
* **Avalanche effect** - changing one character changes the whole hash.

MD5 and SHA-1 have lost collision resistance in practice, so they are broken for security. SHA-256 is fine for
fingerprints and integrity. But for **passwords**, even SHA-256 alone is wrong, because it is **fast**. An attacker
with a stolen hash just guesses: hash "123456", compare, hash "password", compare... billions of guesses per second
on a GPU. Most human passwords fall quickly.

Three defences fix this:

1. **Salt** - a random value (16 bytes from `secrets.token_bytes`) generated per user and stored next to the hash.
   Identical passwords now produce different hashes, and precomputed **rainbow tables** (giant lookup tables of
   hash -> password) become useless.
2. **Slow, tunable hash** - Argon2id, scrypt or bcrypt (or PBKDF2 with a high iteration count). A login costs a few
   tens of milliseconds; an attacker's billions of guesses cost the same per guess.
3. **Constant-time comparison** - `hmac.compare_digest` instead of `==`, so the time taken does not reveal how many
   leading bytes matched.

```text
 REGISTER                                         LOGIN
 password ---+                                    typed password ---+
             |   salt = secrets.token_bytes(16)                     |   read salt + iterations
             v                                                      v   from the stored record
   pbkdf2_hmac(sha256, password, salt, 600000)        pbkdf2_hmac(sha256, typed, salt, iterations)
             |                                                      |
             v                                                      v
  store "pbkdf2_sha256$600000$<salt hex>$<hash hex>"    hmac.compare_digest(new_hash, stored_hash)
```

The stored record is **self-describing**: algorithm, work factor, salt and hash in one string. That lets you raise
the work factor later - when a user logs in successfully with an old record, re-hash with the new settings.

## Real-world analogy

A fast hash is a cheap padlock: one guess takes a second, so a thief with a bucket of keys tries them all before
lunch. A slow hash is a lock that takes ten seconds per attempt - nothing for the owner who opens it once a day,
ruinous for someone trying ten thousand keys. The salt is engraving a different pattern on every lock, so a master
key cut for one lock does not open the others.

## Code example

```python
import hashlib
import hmac
import secrets

# Unsalted fast hashes: identical passwords give identical hashes
print("md5 alice:", hashlib.md5(b"password").hexdigest())
print("md5 bob:  ", hashlib.md5(b"password").hexdigest())

ITERATIONS = 600_000          # OWASP guidance for PBKDF2-HMAC-SHA256

def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, ITERATIONS)
    return f"pbkdf2_sha256${ITERATIONS}${salt.hex()}${digest.hex()}"

def verify_password(password: str, record: str) -> bool:
    algorithm, iterations, salt_hex, hash_hex = record.split("$")
    if algorithm != "pbkdf2_sha256":
        return False
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"),
                                 bytes.fromhex(salt_hex), int(iterations))
    return hmac.compare_digest(digest, bytes.fromhex(hash_hex))

alice = hash_password("password")
bob = hash_password("password")
print("same stored record?", alice == bob)
print("alice record starts:", alice[:30], "...")
print("correct password:", verify_password("password", alice))
print("wrong password:  ", verify_password("Password", alice))

# scrypt is also in the standard library (memory-hard)
s = hashlib.scrypt(b"password", salt=b"0123456789abcdef", n=2**14, r=8, p=1, dklen=32)
print("scrypt bytes:", len(s))
```

## Step-by-step walkthrough

1. The two MD5 lines print the same value (`5f4dcc3b...`). Anyone who has seen that hash before - and it is in
   every leaked-password list - knows it means "password".
2. `secrets.token_bytes(16)` creates a fresh, unpredictable salt for every call. Use `secrets`, never `random`, for
   anything security-related.
3. `hashlib.pbkdf2_hmac("sha256", ...)` runs HMAC-SHA256 600,000 times. The iteration count is the work factor.
4. The record stores everything needed to verify later. The salt is **not** secret; its job is uniqueness.
5. Because the salts differ, Alice and Bob get different records even with the same password (`same stored record?
   False`).
6. `verify_password` parses the record, re-computes the hash with the *stored* salt and iterations, and compares
   with `hmac.compare_digest`. Checking the algorithm name first means an unknown or downgraded record is rejected.
7. `hashlib.scrypt` is memory-hard: it needs a lot of RAM per guess, which hurts GPU attackers even more. Argon2id
   (via the `argon2-cffi` package) and bcrypt are the other recommended choices; frameworks like Django and Spring
   Security already implement them - prefer the framework's password hasher over your own code.

A **pepper** is an extra secret (stored outside the database, e.g. in a secrets manager) mixed into every hash. It
helps if only the database leaks. It is a bonus, never a replacement for salt and a slow hash.

## Another worked example

Good storage is only half of a safe login. This small login service uses the same hashing, and adds two things:
it answers the same way for "no such user" and "wrong password", and it locks an account after three failures.

```python
import hashlib
import hmac

ITERATIONS = 1000   # small only to keep this demo fast

def digest(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, ITERATIONS)

USERS = {"rahima": (b"salt-for-rahima!", digest("blue-river-42", b"salt-for-rahima!"))}
DUMMY = (b"salt-for-nobody!", digest("not-a-real-password", b"salt-for-nobody!"))
failures = {}

def login(name, password):
    if failures.get(name, 0) >= 3:
        return "too many attempts, try later"
    salt, stored = USERS.get(name, DUMMY)
    matches = hmac.compare_digest(digest(password, salt), stored)
    if matches and name in USERS:
        failures[name] = 0
        return "welcome"
    failures[name] = failures.get(name, 0) + 1
    return "wrong username or password"

for name, password in [("karim", "x"), ("rahima", "x"), ("rahima", "blue-river-42")]:
    print(name, "->", login(name, password))
for guess in ["1", "2", "3", "blue-river-42"]:
    print("guess", guess, "->", login("rahima", guess))
```

What is new here:

* An unknown name still runs one hash against `DUMMY`, so the answer takes about as long as for a real account. The
  message is the same too, so neither tells an attacker which accounts exist.
* The failure counter is checked **before** the password, so a locked account stays locked even for the right
  password. A real system unlocks after some minutes and also limits attempts per address.
* The first three lines are `karim -> wrong username or password`, `rahima -> wrong username or password` and
  `rahima -> welcome`.
* Then guesses `1`, `2` and `3` each print `wrong username or password`, and the last line is
  `guess blue-river-42 -> too many attempts, try later`.

## Common mistakes

* **Unsalted or fast hashes** - `md5(password)`, `sha1(password)`, a single `sha256(password)`.
* **One global salt** for all users. It stops generic rainbow tables but still lets identical passwords be spotted
  and attacked together. Use a unique salt per user.
* **Encrypting passwords** instead of hashing them. If the key leaks, every password leaks at once.
* **Comparing with `==`.** Use `hmac.compare_digest` for hashes, tokens and API keys.
* **Leaking which part failed** - "unknown user" vs "wrong password" lets attackers enumerate accounts. Return one
  generic message.
* **Never upgrading the work factor.** Hardware gets faster; store the parameters in the record and re-hash on login.
* **Putting limits in the wrong place** - truncating passwords silently, or forbidding long passphrases. Allow long
  passwords (at least 64 characters) and rate-limit login attempts instead.

## Try it yourself

Three short drills. Write each one in the Playground with made-up passwords only.

1. **Sizes.** Print the length of the MD5 hex digest of `b"abc"`.
   *Expected:* `32`.
2. **What a salt does.** Hash `b"tiger"` with `pbkdf2_hmac` (1000 iterations) twice with the salt `b"salt-a"` and once
   with `b"salt-b"`. Print whether the first equals the second, then whether the first equals the third.
   *Expected:* `True`, then `False`.
3. **Read a record.** Split `"pbkdf2_sha256$100000$00ff$abcd"` into its parts and print the algorithm, the iteration
   count and the number of **bytes** in the salt on one line.
   *Expected:* `pbkdf2_sha256 100000 2`.

Two hex characters make one byte: keep that in mind whenever you read a stored record.

## Mini assignment

Write a tiny command-line program (your own code, on your own machine) that registers users into a Python dict
and logs them in, storing records in the `pbkdf2_sha256$iterations$salt$hash` format. Time one `hash_password` call
with `time.perf_counter()` at 100,000, 600,000 and 1,000,000 iterations and write down the numbers. Then add a
`needs_rehash(record)` function that returns `True` when the stored iteration count is lower than your current
setting, and call it after every successful login.

## Summary

* A hash is a fixed-size, one-way fingerprint; MD5 and SHA-1 are broken for security.
* Passwords need a unique random salt and a deliberately slow hash: Argon2id, scrypt or bcrypt (PBKDF2 where
  required), all available through frameworks or `hashlib` in the standard library.
* Salts defeat rainbow tables and hide duplicate passwords; they are stored, not secret.
* Store algorithm, work factor, salt and hash together so you can upgrade later.
* Compare secrets with `hmac.compare_digest` and give one generic message for every failed login.
