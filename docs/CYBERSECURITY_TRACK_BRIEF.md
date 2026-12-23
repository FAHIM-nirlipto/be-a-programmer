# Cyber Security track - writer brief (Be A Programmer, F:\be-a-programmer)

Read first, in this order, and follow them exactly:
1. F:\be-a-programmer\docs\CONTENT_AUTHORING_BRIEF.md (rules, verification, shell notes)
2. F:\be-a-programmer\docs\CURRICULUM_ARCHITECTURE.md (file formats = the contract)
3. Quality bar: F:\be-a-programmer\curriculum\java\lessons\java-variables\java-variables.md and
   F:\be-a-programmer\curriculum\qa-automation\lessons\qa-api-testing\qa-api-testing.md (+ a few challenges in
   curriculum\qa-automation\challenges\ and curriculum\python\challenges\)
4. F:\be-a-programmer\curriculum\cybersecurity\track.yaml - module ids are FIXED; never edit track.yaml.

## Per module you own
* ONE lesson: `curriculum/cybersecurity/lessons/<module-id>/<module-id>.md` (lesson id == module id, order: 1).
  700-1600 words of body, all eight required `##` sections in order, ASCII diagram(s) in ```text blocks where they
  help, at least one REAL runnable Python 3.12 standard-library example (```python), quiz of 4-6 questions (mix
  `choice` and `output`; every `output` answer must be what the code really prints), plus an `exercise` (runnable,
  checked by expectedOutput) and `challenges: [...]` listing your challenge ids. `language: python` by default.
  Prerequisites: the previous module id in track order (first module: [fund-how-computers-work] is fine to omit;
  use [] if unsure).
* TWO OR THREE challenges per module in `curriculum/cybersecurity/challenges/<module-id>-ch-<slug>.yaml`.
  At least one runnable `write-code` / `find-bug` / `complete-code` / `debugging-mission` in Python (stdin -> stdout,
  >=3 tests, >=1 hidden edge-case test, progressive hints, explanation, solution). Concept modules may add one
  `multiple-choice` or `code-reading` challenge. A `sql` challenge must use an existing dataset (datasets/sql/*.sql -
  read the schema first).

## Security-content rules (non-negotiable)
* DEFENSIVE and EDUCATIONAL. Explain how an attack works conceptually so the learner can recognise, detect and fix
  it in THEIR OWN code. Labs only ever run against the learner's own program/data in the sandbox (stdin/stdout,
  in-memory sqlite3). No real targets, no IP ranges of real organisations, no working malware, no exploit chains
  for real products, no instructions to evade detection, no credential theft/phishing kits.
* Payload examples (e.g. `' OR '1'='1`, `<script>`) are fine ONLY inside a "see the bug, then fix it" lesson or test
  input, always next to the fix.
* Always say: test only systems you own or have WRITTEN permission to test; unauthorised access is a crime.
* Use only the Python standard library (hashlib, hmac, secrets, base64, ipaddress, sqlite3, html, json, re, datetime,
  collections, urllib.parse ...). Must run offline in the sandbox: no network, no files outside cwd, no subprocess.

## Facts to use (verified 2026-12-23 - do not contradict them)
* OWASP Top 10 current edition is **OWASP Top 10:2025** (published late 2025, finalised early 2026). Confirmed:
  A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures (new, grew from
  "Vulnerable and Outdated Components"), A04 Cryptographic Failures, A09 Logging & Alerting Failures,
  A10 Mishandling of Exceptional Conditions (new). Injection, Insecure Design, Authentication Failures and
  Software/Data Integrity Failures fill A05-A08 - the sec-owasp-top10 writer must confirm exact positions/names at
  https://owasp.org/Top10/2025/ before writing the list; everyone else should name categories without numbers.
* Bangladesh: the Cyber Security Act 2023 was repealed and replaced by the **Cyber Security Ordinance 2025**
  (gazetted May 2025). Mention it as "the cyber law in force (check the current text)"; do not quote section numbers.
  Also mention that most countries criminalise unauthorised access (e.g. the US CFAA, the UK Computer Misuse Act).
* Password hashing: recommend Argon2id/scrypt/bcrypt; in labs use `hashlib.scrypt` or `hashlib.pbkdf2_hmac`
  (stdlib). Compare secrets with `hmac.compare_digest`. MD5/SHA-1 are broken for security use.
* TOTP = RFC 6238 (30 s step, HMAC-SHA1, 6 digits by default); HOTP = RFC 4226.
* JWT = RFC 7519; HS256 = HMAC-SHA256 over `base64url(header).base64url(payload)`; never accept `alg: none`;
  always check `exp`.
* CVSS: v4.0 is current (2023); v3.1 is still widely used. If you compute a score, use the official v3.1 base
  formula exactly and verify with known vectors (AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H = 9.8;
  AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H = 8.8; AV:L/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H = 7.8). Round-up = ceiling to 1
  decimal as in the spec.
* Incident response lifecycle: NIST SP 800-61 (Rev. 3, 2025, aligned with CSF 2.0). STRIDE = Spoofing, Tampering,
  Repudiation, Information disclosure, Denial of service, Elevation of privilege.

## Verify (PowerShell; Bash is broken on this PC)
```powershell
$env:PATH = "$env:USERPROFILE\tools\jdk-21.0.13+9\bin;$env:PATH"
cd F:\be-a-programmer
python scripts/validate_curriculum.py --run --only cybersecurity   # add a module id for a faster run, e.g. --only sec-injection
```
Your own files must produce 0 errors and 0 failing-example warnings (warnings about OTHER writers' files not
existing yet are fine). Write files with the Write tool (UTF-8, no BOM). Touch ONLY your own module folders and
challenge files - other writers work in the same track at the same time. Do not edit track.yaml, the backend, the
frontend or other tracks. Do not commit.

Final report: files created, lesson/challenge counts, the final validator line for your files, anything unfinished.
