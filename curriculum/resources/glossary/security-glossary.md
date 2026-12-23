---
id: security-glossary
title: Security Glossary
category: glossary
tracks: [cybersecurity]
languages: [text]
summary: Plain-language definitions of the security terms used in the Cyber Security track and in job interviews, from access control to zero trust.
---
# Security Glossary

Short, plain-language definitions of the words you will meet in this track, in advisories and in interviews.
Terms are in alphabetical order; a word in **bold** inside a definition has its own entry.

## A

**Access control** - The rules that decide what an authenticated user may do. **Broken access control** (for example
reading another user's invoice by changing an id) is one of the most common web weaknesses.

**Allow-list** - A list of what is permitted; everything else is rejected. Safer than a deny-list, which tries to
list everything bad and always misses something.

**Attack surface** - All the places where an attacker could interact with a system: open ports, web pages, APIs,
file uploads, people who can be tricked.

**Authentication (authn)** - Proving who you are: a password, a one-time code, a security key.

**Authorisation (authz)** - Deciding what you are allowed to do after you are authenticated.

## B

**Blue team** - Defenders who monitor, detect and respond. See also **red team**.

**Brute force** - Trying many passwords or keys until one works. Defended with rate limiting, lockouts, MFA and
slow **password hashing**.

## C

**Chain of custody** - The written record of who collected, handled and stored a piece of evidence and when, so it
can be trusted later.

**CIA triad** - Confidentiality, integrity and availability: the three properties security protects.

**CSRF (Cross-Site Request Forgery)** - A malicious page makes the victim's browser send a request to a site where
they are logged in. Prevented with CSRF tokens and SameSite cookies.

**CVE** - Common Vulnerabilities and Exposures: a public identifier of the form CVE-YYYY-NNNNN (year, then a number) for one known
vulnerability.

**CVSS** - Common Vulnerability Scoring System: a 0.0-10.0 severity score from a vector of metrics. Version 4.0 is
current; 3.1 is still widely used.

**CWE** - Common Weakness Enumeration: a catalogue of weakness *types*, for example CWE-89 for SQL injection.

## D

**Defence in depth** - Several independent layers of protection, so one failure does not mean a breach.

**Denial of service (DoS / DDoS)** - Making a service unavailable, often by flooding it; "distributed" when many
machines take part.

## E

**Encoding** - Changing data's format (Base64, URL encoding). Reversible by anyone - not a security control.

**Encryption** - Making data unreadable without a key. Symmetric (one shared key, e.g. AES) or public-key (a key
pair, e.g. RSA, elliptic curves).

**EPSS** - Exploit Prediction Scoring System: the estimated probability that a vulnerability is exploited in the
next 30 days.

**Exploit** - A technique or piece of code that takes advantage of a **vulnerability**.

## F

**False positive / false negative** - An alert for something harmless / no alert for something harmful. Detection
tuning balances the two.

**Firewall** - A control that allows or blocks network traffic according to rules (addresses, ports, protocols).

## H

**Hash function** - A one-way function that turns any input into a fixed-size fingerprint (SHA-256). Used for
integrity checks; MD5 and SHA-1 are broken for security use.

**HMAC** - A hash combined with a secret key, proving that a message was created by someone with the key and not
changed.

## I

**IAM (Identity and Access Management)** - The cloud or company system of users, groups, roles and policies that
controls access.

**IDOR (Insecure Direct Object Reference)** - Access to an object just by guessing or changing its id, because the
server does not check ownership.

**Incident response** - The organised process for handling a security incident: prepare, detect and analyse,
contain, eradicate, recover and learn (NIST SP 800-61).

**Indicator of compromise (IOC)** - Evidence that a system may be compromised: a malicious IP address, file hash or
unusual login.

**Injection** - Untrusted input interpreted as code or commands (SQL, OS commands, LDAP). Fixed by keeping data and
code separate, for example with parameterised queries.

## J

**JWT (JSON Web Token)** - A signed token (RFC 7519) carrying claims such as the user id and expiry. Must be
verified with a fixed algorithm and its `exp` checked.

## K

**KEV** - CISA's Known Exploited Vulnerabilities catalogue: vulnerabilities with evidence of real-world
exploitation, a strong signal to fix first.

## L

**Least privilege** - Giving every user, service and key only the access it needs, and nothing more.

**Lateral movement** - An attacker moving from the first compromised machine to others inside the network.

## M

**Malware** - Malicious software: viruses, worms, trojans, ransomware, spyware.

**MFA (Multi-Factor Authentication)** - Requiring two or more kinds of proof: something you know, have or are.

## O

**OWASP Top 10** - The OWASP project's list of the most critical web application security risks; the current
edition is the OWASP Top 10:2025.

## P

**Password hashing** - Storing passwords with a deliberately slow, salted function (Argon2id, scrypt, bcrypt) so
stolen hashes are expensive to crack.

**Path traversal** - Using `../` sequences in a file name to escape the intended folder.

**Penetration test (pentest)** - An authorised, scoped, simulated attack that proves which weaknesses are
exploitable, delivered as a report.

**Phishing** - Tricking people into revealing credentials or running malware, usually through fake emails or sites.

**Principle of secure defaults** - Systems should be safe out of the box; users must opt in to risk, not opt out.

## R

**Ransomware** - Malware that encrypts or steals data and demands payment. Defended with backups, patching, least
privilege and detection.

**Red team** - Testers who simulate real adversaries over time to test detection and response.

**Risk** - The likelihood that a threat exploits a vulnerability, combined with the impact if it does.

**Rules of engagement (RoE)** - The written agreement that defines a security test's scope, time window, allowed
techniques and contacts.

## S

**Salt** - A random value stored with each password hash so identical passwords produce different hashes.

**SBOM (Software Bill of Materials)** - A list of every component and version inside a piece of software.

**Scope** - Exactly which systems a test or assessment may touch. Everything else is out of bounds.

**Secrets management** - Storing and distributing passwords, keys and tokens securely (a vault or secrets manager),
with rotation and auditing.

**Session** - The server's memory that a user is logged in, usually referenced by a cookie.

**Shared responsibility model** - In the cloud, the provider secures the infrastructure; the customer secures their
data, identities and configuration.

**SIEM** - Security Information and Event Management: a system that collects logs centrally and runs detection rules.

**SOC (Security Operations Centre)** - The team that monitors alerts and responds to incidents.

**SQL injection** - **Injection** into a database query, fixed with parameterised queries.

**STRIDE** - A threat-modelling checklist: Spoofing, Tampering, Repudiation, Information disclosure, Denial of
service, Elevation of privilege.

**Supply-chain attack** - Compromising software through something it depends on: a library, a build tool or an
update server.

## T

**Threat** - A person or event that could cause harm by exploiting a vulnerability.

**Threat model** - A structured look at a system's design to find what could go wrong before it is built.

**TOTP** - Time-based one-time password (RFC 6238): a 6-digit code that changes every 30 seconds.

**Trust boundary** - A line in a design where data passes between parts with different levels of trust, such as
from the browser to the server.

## V

**Vulnerability** - A weakness in software, configuration or process that could be exploited.

**Vulnerability management** - The continuous cycle of finding, triaging, prioritising, fixing and verifying
vulnerabilities.

## X

**XSS (Cross-Site Scripting)** - Attacker-controlled script running in another user's browser because a page did not
encode output. Fixed with output encoding and a Content Security Policy.

## Z

**Zero-day** - A vulnerability that is exploited before the vendor has released a fix.

**Zero trust** - A model that never trusts a request just because it comes from inside the network; every request is
authenticated, authorised and checked.
