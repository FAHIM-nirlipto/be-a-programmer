---
title: "সিকিউরিটি গ্লসারি"
summary: "Cyber Security ট্র্যাক ও জব ইন্টারভিউতে ব্যবহৃত সিকিউরিটি টার্মগুলোর সহজ ভাষার সংজ্ঞা, access control থেকে zero trust পর্যন্ত।"
---
# সিকিউরিটি গ্লসারি

এই ট্র্যাকে, advisory-তে আর ইন্টারভিউতে যেসব শব্দের দেখা পাবেন, সেগুলোর ছোট ও সহজ ভাষার সংজ্ঞা।
টার্মগুলো ইংরেজি বর্ণানুক্রমে সাজানো; সংজ্ঞার ভেতরে **bold** করা শব্দের নিজস্ব এন্ট্রি আছে।

## A

**Access control** - যেসব নিয়ম ঠিক করে একজন authenticated ইউজার কী করতে পারবেন। **Broken access control** (যেমন একটি
id বদলে অন্য ইউজারের invoice পড়ে ফেলা) ওয়েবের সবচেয়ে প্রচলিত দুর্বলতাগুলোর একটি।

**Allow-list** - কী কী অনুমোদিত তার তালিকা; বাকি সবকিছু প্রত্যাখ্যাত হয়। deny-list-এর চেয়ে নিরাপদ, কারণ deny-list খারাপ
সবকিছুর তালিকা করতে চায় এবং সবসময়ই কিছু না কিছু বাদ পড়ে।

**Attack surface** - যেসব জায়গায় একজন attacker সিস্টেমের সাথে যোগাযোগ করতে পারে: খোলা port, ওয়েব পেজ, API, ফাইল আপলোড,
এমন মানুষ যাদের ধোঁকা দেওয়া যায়।

**Authentication (authn)** - আপনি কে তা প্রমাণ করা: পাসওয়ার্ড, একবার ব্যবহারযোগ্য কোড, security key।

**Authorisation (authz)** - authenticate হওয়ার পর আপনি কী করার অনুমতি পাবেন তা ঠিক করা।

## B

**Blue team** - রক্ষণকারী দল, যারা নজরদারি, শনাক্তকরণ ও প্রতিক্রিয়ার কাজ করে। **red team**-ও দেখুন।

**Brute force** - কোনো একটি কাজ না করা পর্যন্ত অনেক পাসওয়ার্ড বা key চেষ্টা করা। rate limiting, lockout, MFA আর ধীরগতির
**password hashing** দিয়ে প্রতিরোধ করা হয়।

## C

**Chain of custody** - কে, কখন কোনো প্রমাণ সংগ্রহ, নাড়াচাড়া ও সংরক্ষণ করেছেন তার লিখিত রেকর্ড, যাতে পরে প্রমাণটির উপর
আস্থা রাখা যায়।

**CIA triad** - Confidentiality (গোপনীয়তা), integrity (অখণ্ডতা) ও availability (প্রাপ্যতা): সিকিউরিটি যে তিনটি বৈশিষ্ট্য
রক্ষা করে।

**CSRF (Cross-Site Request Forgery)** - একটি ক্ষতিকর পেজ ভিকটিমের ব্রাউজারকে দিয়ে এমন সাইটে রিকোয়েস্ট পাঠায় যেখানে তিনি
লগইন করা আছেন। CSRF token ও SameSite cookie দিয়ে প্রতিরোধ করা হয়।

**CVE** - Common Vulnerabilities and Exposures: একটি পরিচিত vulnerability-র জন্য CVE-YYYY-NNNNN (বছর, তারপর একটি সংখ্যা)
আকারের একটি পাবলিক identifier।

**CVSS** - Common Vulnerability Scoring System: কয়েকটি metric-এর vector থেকে পাওয়া 0.0-10.0 মাত্রার severity স্কোর।
বর্তমান ভার্সন 4.0; 3.1 এখনো ব্যাপকভাবে ব্যবহৃত হয়।

**CWE** - Common Weakness Enumeration: দুর্বলতার *ধরন*-এর একটি catalogue, যেমন SQL injection-এর জন্য CWE-89।

## D

**Defence in depth** - সুরক্ষার কয়েকটি স্বাধীন স্তর, যাতে একটি ব্যর্থ হলেই breach না হয়।

**Denial of service (DoS / DDoS)** - কোনো সার্ভিসকে অকেজো করে দেওয়া, প্রায়ই রিকোয়েস্টের বন্যা বইয়ে; অনেক মেশিন অংশ নিলে
তাকে "distributed" বলে।

## E

**Encoding** - ডেটার ফরম্যাট বদলানো (Base64, URL encoding)। যে কেউ উল্টে ফেলতে পারে - এটি কোনো সিকিউরিটি control নয়।

**Encryption** - key ছাড়া ডেটা পড়ার অযোগ্য করে ফেলা। Symmetric (একটি ভাগাভাগি করা key, যেমন AES) অথবা public-key (একজোড়া
key, যেমন RSA, elliptic curve)।

**EPSS** - Exploit Prediction Scoring System: আগামী 30 দিনে কোনো vulnerability exploit হওয়ার আনুমানিক সম্ভাবনা।

**Exploit** - এমন কৌশল বা কোড যা একটি **vulnerability**-র সুযোগ নেয়।

## F

**False positive / false negative** - নিরীহ কিছুর জন্য alert / ক্ষতিকর কিছুর জন্য alert না আসা। Detection tuning এই দুটির
মধ্যে ভারসাম্য রাখে।

**Firewall** - নিয়ম (ঠিকানা, port, protocol) অনুযায়ী নেটওয়ার্ক ট্রাফিক অনুমোদন বা ব্লক করে এমন একটি control।

## H

**Hash function** - একটি একমুখী ফাংশন যা যেকোনো ইনপুটকে নির্দিষ্ট আকারের ফিঙ্গারপ্রিন্টে রূপ দেয় (SHA-256)। integrity
যাচাইয়ে ব্যবহার হয়; সিকিউরিটির কাজে MD5 আর SHA-1 ভাঙা।

**HMAC** - একটি গোপন key-র সাথে মেলানো hash, যা প্রমাণ করে মেসেজটি key আছে এমন কেউ তৈরি করেছেন এবং সেটি বদলানো হয়নি।

## I

**IAM (Identity and Access Management)** - ইউজার, group, role ও policy-র cloud বা কোম্পানির সিস্টেম, যা অ্যাক্সেস নিয়ন্ত্রণ
করে।

**IDOR (Insecure Direct Object Reference)** - শুধু id অনুমান করে বা বদলে কোনো object-এ পৌঁছে যাওয়া, কারণ সার্ভার মালিকানা
যাচাই করে না।

**Incident response** - সিকিউরিটি ঘটনা সামলানোর সুসংগঠিত প্রক্রিয়া: প্রস্তুতি, শনাক্তকরণ ও বিশ্লেষণ, বিস্তার রোধ, নির্মূল,
পুনরুদ্ধার ও শিক্ষা গ্রহণ (NIST SP 800-61)।

**Indicator of compromise (IOC)** - সিস্টেম আক্রান্ত হয়ে থাকতে পারে তার প্রমাণ: ক্ষতিকর IP address, ফাইলের hash বা
অস্বাভাবিক লগইন।

**Injection** - অবিশ্বস্ত ইনপুটকে কোড বা কমান্ড হিসেবে ব্যাখ্যা করা (SQL, OS command, LDAP)। ডেটা আর কোড আলাদা রেখে ঠিক
করা হয়, যেমন parameterised query দিয়ে।

## J

**JWT (JSON Web Token)** - একটি signed token (RFC 7519), যা user id ও expiry-র মতো claim বহন করে। অবশ্যই নির্দিষ্ট একটি
algorithm দিয়ে verify করতে হবে এবং এর `exp` যাচাই করতে হবে।

## K

**KEV** - CISA-র Known Exploited Vulnerabilities catalogue: যেসব vulnerability বাস্তবে exploit হওয়ার প্রমাণ আছে; আগে ঠিক
করার জোরালো সংকেত।

## L

**Least privilege** - প্রতিটি ইউজার, সার্ভিস ও key-কে ঠিক যতটুকু অ্যাক্সেস দরকার ততটুকুই দেওয়া, এর বেশি নয়।

**Lateral movement** - প্রথমে আক্রান্ত মেশিন থেকে attacker-এর নেটওয়ার্কের ভেতরের অন্য মেশিনে সরে যাওয়া।

## M

**Malware** - ক্ষতিকর সফটওয়্যার: virus, worm, trojan, ransomware, spyware।

**MFA (Multi-Factor Authentication)** - দুই বা ততোধিক ধরনের প্রমাণ চাওয়া: আপনি যা জানেন, যা আপনার কাছে আছে, বা যা আপনি
নিজে।

## O

**OWASP Top 10** - ওয়েব অ্যাপ্লিকেশনের সবচেয়ে গুরুতর সিকিউরিটি ঝুঁকিগুলোর OWASP প্রজেক্টের তালিকা; বর্তমান সংস্করণ হলো
OWASP Top 10:2025।

## P

**Password hashing** - ইচ্ছাকৃতভাবে ধীর, salt-যুক্ত ফাংশন (Argon2id, scrypt, bcrypt) দিয়ে পাসওয়ার্ড জমা রাখা, যাতে চুরি
হওয়া hash ভাঙা ব্যয়বহুল হয়।

**Path traversal** - ফাইলের নামে `../` ধারা ব্যবহার করে নির্ধারিত ফোল্ডারের বাইরে বেরিয়ে যাওয়া।

**Penetration test (pentest)** - অনুমোদিত, নির্দিষ্ট scope-এর একটি simulated আক্রমণ, যা প্রমাণ করে কোন দুর্বলতাগুলো exploit
করা যায়; ফলাফল রিপোর্ট আকারে দেওয়া হয়।

**Phishing** - সাধারণত ভুয়া ইমেইল বা সাইটের মাধ্যমে মানুষকে ধোঁকা দিয়ে credential আদায় বা malware চালানো।

**Principle of secure defaults** - সিস্টেম শুরু থেকেই নিরাপদ অবস্থায় থাকা উচিত; ঝুঁকি নিতে চাইলে ইউজার নিজে opt in
করবেন, ঝুঁকি থেকে বাঁচতে opt out করতে হবে না।

## R

**Ransomware** - এমন malware যা ডেটা encrypt বা চুরি করে টাকা দাবি করে। backup, patching, least privilege ও detection দিয়ে
প্রতিরোধ করা হয়।

**Red team** - যে tester-রা দীর্ঘ সময় ধরে আসল শত্রুর মতো আচরণ করে detection ও response পরীক্ষা করেন।

**Risk** - কোনো threat একটি vulnerability exploit করার সম্ভাবনা এবং তা হলে যে প্রভাব পড়বে - দুটোর সমন্বয়।

**Rules of engagement (RoE)** - লিখিত চুক্তি, যা সিকিউরিটি টেস্টের scope, সময়সীমা, অনুমোদিত কৌশল ও যোগাযোগের মানুষ ঠিক
করে দেয়।

## S

**Salt** - প্রতিটি পাসওয়ার্ড hash-এর সাথে রাখা একটি random মান, যাতে একই পাসওয়ার্ডের hash আলাদা হয়।

**SBOM (Software Bill of Materials)** - একটি সফটওয়্যারের ভেতরের প্রতিটি component ও ভার্সনের তালিকা।

**Scope** - টেস্ট বা assessment ঠিক কোন কোন সিস্টেম ছুঁতে পারবে। বাকি সবকিছু সীমার বাইরে।

**Secrets management** - পাসওয়ার্ড, key ও token নিরাপদে রাখা ও বিতরণ করা (একটি vault বা secrets manager), সাথে rotation
ও auditing।

**Session** - ইউজার লগইন করা আছেন - সার্ভারের এই স্মৃতি, সাধারণত একটি cookie দিয়ে যার উল্লেখ করা হয়।

**Shared responsibility model** - cloud-এ provider অবকাঠামো সুরক্ষিত রাখে; গ্রাহক নিজের ডেটা, identity ও কনফিগারেশন
সুরক্ষিত রাখেন।

**SIEM** - Security Information and Event Management: একটি সিস্টেম যা log এক জায়গায় সংগ্রহ করে detection rule চালায়।

**SOC (Security Operations Centre)** - যে দল alert পর্যবেক্ষণ করে এবং incident-এ সাড়া দেয়।

**SQL injection** - ডেটাবেস কুয়েরিতে **injection**; parameterised query দিয়ে ঠিক করা হয়।

**STRIDE** - threat modelling-এর একটি checklist: Spoofing, Tampering, Repudiation, Information disclosure, Denial of
service, Elevation of privilege।

**Supply-chain attack** - সফটওয়্যার যার উপর নির্ভর করে তার মাধ্যমে সেটিকে আক্রান্ত করা: কোনো library, build tool বা update
server।

## T

**Threat** - এমন ব্যক্তি বা ঘটনা যা একটি vulnerability-র সুযোগ নিয়ে ক্ষতি করতে পারে।

**Threat model** - সিস্টেম বানানোর আগেই তার ডিজাইনে কী কী ভুল হতে পারে তা খুঁজে বের করার সুসংগঠিত পর্যালোচনা।

**TOTP** - Time-based one-time password (RFC 6238): 6 অঙ্কের একটি কোড যা প্রতি 30 সেকেন্ডে বদলায়।

**Trust boundary** - ডিজাইনের এমন একটি রেখা যেখানে ভিন্ন মাত্রার আস্থার অংশগুলোর মধ্যে ডেটা যায়, যেমন ব্রাউজার থেকে
সার্ভারে।

## V

**Vulnerability** - সফটওয়্যার, কনফিগারেশন বা প্রক্রিয়ার এমন দুর্বলতা যা exploit করা যেতে পারে।

**Vulnerability management** - vulnerability খোঁজা, triage করা, অগ্রাধিকার দেওয়া, ঠিক করা ও যাচাই করার অবিরাম চক্র।

## X

**XSS (Cross-Site Scripting)** - পেজ আউটপুট encode না করায় attacker-এর নিয়ন্ত্রিত script অন্য ইউজারের ব্রাউজারে চলা।
output encoding ও Content Security Policy দিয়ে ঠিক করা হয়।

## Z

**Zero-day** - vendor fix প্রকাশ করার আগেই যে vulnerability exploit হচ্ছে।

**Zero trust** - এমন একটি মডেল যা রিকোয়েস্টটি নেটওয়ার্কের ভেতর থেকে এসেছে বলেই তাকে বিশ্বাস করে না; প্রতিটি রিকোয়েস্ট
authenticate, authorise ও যাচাই করা হয়।
