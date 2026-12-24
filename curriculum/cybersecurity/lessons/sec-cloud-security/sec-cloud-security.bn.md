---
title: "Cloud security-র ভিত্তি: shared responsibility, IAM, storage ও secret"
objectives:
  - "IaaS, PaaS ও SaaS-এর জন্য shared-responsibility model ব্যাখ্যা করা।"
  - "একটি IAM policy পড়া এবং allow, implicit deny ও explicit deny কীভাবে একসাথে কাজ করে তা ব্যাখ্যা করা।"
  - "অতি-চওড়া permission ও public হয়ে থাকা storage চেনা এবং least privilege দিয়ে সেগুলো ঠিক করা।"
  - "secret কোডের বাইরে রাখা এবং incident তদন্তের জন্য দরকারি audit log চালু করা।"
quiz:
  - question: আপনার কোম্পানি virtual machine-এ (IaaS) একটি ওয়েব অ্যাপ চালায়। সেই VM-গুলোর operating system patch করার দায়িত্ব কার?
    options:
      - "সবসময় cloud provider-এর"
      - "আপনার কোম্পানির - IaaS-এ provider রক্ষা করে hardware ও hypervisor, গ্রাহক রক্ষা করে OS ও তার ওপরের সবকিছু"
      - "কারোরই না, cloud নিজেকে নিজেই patch করে"
      - "শেষ ব্যবহারকারীদের"
    explanation: "provider রক্ষা করে cloud-কে; আপনি রক্ষা করেন তার ভেতরে যা রাখেন। IaaS-এ তার মধ্যে পড়ে guest OS, অ্যাপ, ডেটা ও access rule।"
  - question: একটি policy-তে একটি bucket-এর ওপর s3:*-এর একটি Allow statement আর একই bucket-এর ওপর s3:DeleteObject-এর একটি Deny statement আছে। ব্যবহারকারী কি অবজেক্ট মুছতে পারবেন?
    options:
      - "হ্যাঁ, Allow আগে এসেছে"
      - "না, explicit Deny সবসময় যেকোনো Allow-কে হারায়"
      - "হ্যাঁ, s3:* একটি মাত্র action-এর চেয়ে শক্তিশালী"
      - "শুধু সোমবারে"
    explanation: "মূল্যায়ন ডিফল্টে deny; কোনো Deny না মিললে তবেই Allow access দেয়। statement-এর ক্রমে কিছু যায় আসে না।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "* wildcard যেকোনো অক্ষরমালার সাথে মেলে, তাই s3:Get* GetObject-কে ধরে, PutObject-কে নয়।"
  - question: এক ডেভেলপার একটি public Git repository-তে access key push করলেন এবং এক ঘণ্টা পরে commit-টি মুছে দিলেন। কী করতেই হবে?
    options:
      - "কিছু না, commit তো মুছে গেছে"
      - "সঙ্গে সঙ্গে key-টি বাতিল (deactivate) ও rotate করা, তারপর তার কোনো ব্যবহার হয়েছে কি না audit log-এ দেখা"
      - "repository-টি private করা"
      - "ডেভেলপারের laptop-এর পাসওয়ার্ড বদলানো"
    explanation: "bot-রা কয়েক মিনিটের মধ্যেই public repository scan করে, আর ইতিহাস সহজেই কপি হয়ে যায়। ফাঁস হওয়া যেকোনো secret-কে হাতছাড়া ধরে নিন।"
  - question: শুধু একটি bucket পড়ে এমন একটি reporting job-এর জন্য কোন পরিবর্তনটি least privilege-এর সবচেয়ে ভালো অনুসরণ?
    options:
      - "যাতে কখনো ব্যর্থ না হয় সেজন্য AdministratorAccess দেওয়া"
      - "* -এর ওপর s3:* অনুমোদন করা"
      - "সাময়িক credential-সহ একটি role দিয়ে শুধু ওই একটি bucket-এ s3:GetObject ও s3:ListBucket অনুমোদন করা"
      - "root account-এর পাসওয়ার্ড job-টিকে দিয়ে দেওয়া"
    explanation: "job-এর যে action ও resource দরকার শুধু সেটুকু একটি role-এর মাধ্যমে দিন, যাতে job-টি দখল হলে যতটা কম সম্ভব উন্মুক্ত হয়।"
  - question: policy-র একটি field স্ট্রিংও হতে পারে, লিস্টও। এটি কী প্রিন্ট করে?
    explanation: "স্ট্রিংয়ের ওপর `in` লেখার একটি টুকরো খোঁজে; লিস্টের ওপর খোঁজে একটি সমান আইটেম। এ কারণেই linter তুলনার আগে প্রতিটি মানকে লিস্ট বানিয়ে নেয়।"
  - question: আপনার স্কুল একটি hosted ইমেইল সার্ভিস (SaaS) ব্যবহার করে, আর একজন সাবেক শিক্ষক এখনো sign in করতে পারেন। এটি ঠেকানোর দায়িত্ব কার ছিল?
    options:
      - "provider-এর, কারণ সার্ভিসটি সে চালায়"
      - "স্কুলের, কারণ প্রতিটি model-এই account ও নিজের ডেটায় access গ্রাহকের দায়িত্ব"
      - "কারোরই না, কারণ SaaS-এ account থাকে না"
      - "সাবেক শিক্ষকের internet provider-এর"
    explanation: "provider সার্ভিসটিকেই রক্ষা করে। কার account থাকবে আর কখন সরানো হবে তা ঠিক করে গ্রাহক।"
exercise:
  prompt: >
    configuration ফাইলের জন্য একটি ছোট secret scanner লিখুন। `scan(text)` সম্পূর্ণ করুন: প্রতিটি AWS ধাঁচের access key ID (AKIA
    বা ASIA-র পরে 16টি বড় হাতের অক্ষর বা অঙ্ক) জানান `line N: AWS access key ID ending in XXXX` হিসেবে, আর এমন প্রতিটি
    `name=value` লাইন, যার নামে "secret" বা "password" আছে (যেকোনো case) এবং মান ফাঁকা নয়, জানান
    `line N: secret value in <name>` হিসেবে। পুরো secret কখনো প্রিন্ট করবেন না।
  hint: "enumerate(text.splitlines(), start=1) ব্যবহার করুন। KEY_ID.findall(line) key-গুলো দেয়; line.partition('=') নাম ও মান আলাদা করে - দুটোই strip করুন এবং মান ফাঁকা নয় তা যাচাই করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

বেশিরভাগ কোম্পানি এখন তাদের সিস্টেমের অন্তত কিছু অংশ AWS, Microsoft Azure বা Google Cloud-এ চালায়। cloud provider চমৎকার data centre চালায়,
তবু cloud breach অহরহ ঘটে - আর তার কারণ খুব কমই provider। সেগুলো আসে **গ্রাহকের ভুল** থেকে: internet-এ খোলা রেখে দেওয়া একটি storage bucket,
Git-এ commit করা একটি access key, সবকিছু করতে পারে এমন একটি role, কখনো চালু না করা logging। এগুলো configuration-এর সমস্যা, আর cloud-এ deploy
করেন এমন প্রতিটি ডেভেলপার এগুলো ঘটাতেও পারেন, ঠেকাতেও পারেন। cloud security-র জ্ঞান এখন backend ডেভেলপার, DevOps ইঞ্জিনিয়ার আর প্রতিটি
security পদের কাছে প্রত্যাশিত।

## সহজ ব্যাখ্যা

**Shared responsibility।** provider দায়ী cloud-**এর** security-র জন্য (ভবন, hardware, network, hypervisor)। আপনি দায়ী cloud-এর **ভেতরের**
security-র জন্য। কতটা আপনার তা নির্ভর করে সার্ভিস model-এর ওপর:

```text
                         On-premises    IaaS (VMs)    PaaS (managed DB,   SaaS (email,
                                                      app platform)       office apps)
  ডেটা ও access rule         আপনি          আপনি            আপনি               আপনি
  Application                আপনি          আপনি            আপনি             provider
  Runtime / OS patch         আপনি          আপনি          provider           provider
  Virtualisation             আপনি        provider        provider           provider
  Hardware, ভবন              আপনি        provider        provider           provider
```

ওপরের সারিটি খেয়াল করুন: **আপনার ডেটা আর কে তাতে access পাবে তা সবসময় আপনার কাজ**, SaaS-এও।

**IAM (Identity and Access Management)** ঠিক করে কে কী করতে পারবে। এর মূল উপাদান **identity** (user, group, সার্ভিসের জন্য role) আর
**policy** - statement-এর তালিকা-সহ নথি, যেমন "এই bucket-এ `s3:GetObject` অনুমোদন করো"। মূল্যায়ন চলে তিনটি নিয়মে, যা সব বড় cloud-এ একই
ধারণা:

1. সবকিছু শুরু হয় **denied** হিসেবে (implicit deny)।
2. action ও resource-এর সাথে মেলে এমন **Allow** access দেয়...
3. ...যদি না কোনো **explicit Deny** মেলে। statement-এর ক্রম যা-ই হোক, Deny সবসময় জেতে।

**Least privilege** মানে কোনো কাজের যে action ও resource দরকার শুধু সেটুকু দেওয়া। দীর্ঘমেয়াদি access key-র বদলে **সাময়িক credential-সহ
role** বেছে নিন, মানুষের জন্য MFA বাধ্যতামূলক করুন, দৈনন্দিন কাজে root/owner account কখনো ব্যবহার করবেন না, আর নিয়মিত permission review
করুন।

**Storage exposure।** Object storage (S3 bucket, Azure Blob container, Google Cloud Storage bucket) একটি মাত্র setting-এ public করা যায় -
"AllUsers"-কে অনুমতি দেওয়া একটি access-control list, অথবা এমন bucket policy যার principal `"*"`। AWS এখন নতুন bucket-এ ডিফল্টে **Block
Public Access** চালু ও ACL বন্ধ রাখে (April 2023 থেকে), কিন্তু পুরোনো bucket আর কপি করা template থেকে এখনো ফাঁস হয়। প্রতিটি bucket যাচাই
করুন, জমা থাকা ডেটা encrypt করুন, আর public ফাইল খোলা bucket-এর বদলে CDN দিয়ে দিন।

**Secrets management।** পাসওয়ার্ড, API key ও ডেটাবেস URL-এর জায়গা একটি secrets manager (AWS Secrets Manager, Azure Key Vault, Google Secret
Manager), অথবা অন্তত deploy-এর সময় দেওয়া environment variable - কখনো সোর্স কোড, image বা Git ইতিহাস নয়। secret rotate করুন এবং CI-তে secret
scanning চালান।

**Logging।** audit trail চালু করুন - AWS CloudTrail, Azure Activity Log, Google Cloud Audit Logs - সাথে storage access log, এগুলো আলাদা একটি
সুরক্ষিত account-এ পাঠান, আর বিপজ্জনক event-এ alert দিন, যেমন policy পরিবর্তন, নতুন access key বা কোনো bucket public হয়ে যাওয়া।

## বাস্তব জীবনের উপমা

ফ্ল্যাট ভাড়া নেওয়া cloud ব্যবহারের মতো। ভবনের দেয়াল, তার আর মূল ফটকের দায়িত্ব বাড়িওয়ালার (cloud-এর security)। আপনার দায়িত্ব নিজের দরজায়
তালা দেওয়া, চাবির কপি কে পাবে তা ঠিক করা, চাবি দরজায় টেপ দিয়ে না লাগানো (কোডে secret), আর জানালা খোলা না রাখা (public bucket)। যিনি শুধু
একটি পার্সেল দিতে এসেছেন তাঁর হাতে master key (admin role) ধরিয়ে দিলে বাড়িওয়ালার চমৎকার ফটক কোনো কাজে আসে না।

## কোড উদাহরণ

একটি ছোট **least-privilege linter**: এটি AWS-এ ব্যবহৃত JSON গঠনের একটি policy পড়ে এবং যেসব statement কাজের সাধারণ প্রয়োজনের চেয়ে অনেক
বেশি দেয় সেগুলো নিয়ে সতর্ক করে। সবকিছু চলে নিজের কম্পিউটারে - কোনো cloud account-এ হাত পড়ে না।

```python
import json

POLICY = json.loads("""
{
  "Statement": [
    {"Sid": "ReadReports", "Effect": "Allow", "Action": ["s3:GetObject", "s3:ListBucket"],
     "Resource": ["arn:aws:s3:::school-reports", "arn:aws:s3:::school-reports/*"]},
    {"Sid": "Oops", "Effect": "Allow", "Action": "*", "Resource": "*"},
    {"Sid": "AllOfDynamo", "Effect": "Allow", "Action": "dynamodb:*", "Resource": "*"},
    {"Sid": "NoDeletes", "Effect": "Deny", "Action": "s3:Delete*", "Resource": "*"}
  ]
}
""")

def as_list(value):
    return [value] if isinstance(value, str) else list(value)

def lint(statement):
    if statement["Effect"] != "Allow":
        return []                                   # a Deny can only reduce access
    actions = as_list(statement["Action"])
    resources = as_list(statement["Resource"])
    problems = []
    if "*" in actions:
        problems.append("allows EVERY action (full admin)")
    else:
        problems += [f"allows every {a.split(':')[0]} action" for a in actions if a.endswith(":*")]
    if "*" in resources:
        problems.append("applies to EVERY resource")
    return problems

for statement in POLICY["Statement"]:
    problems = lint(statement)
    status = "OK" if not problems else "WARN " + "; ".join(problems)
    print(f"{statement['Sid']:12} {status}")
```

## ধাপে ধাপে বিশ্লেষণ

1. policy সাদামাটা JSON, তাই `json.loads` সেটিকে ডিকশনারি ও লিস্টে পরিণত করে। AWS policy-তে `Action` ও `Resource` একটি স্ট্রিংও হতে পারে,
   লিস্টও; `as_list` দুই গঠনকেই একরূপ করে।
2. `lint` Deny statement উপেক্ষা করে: এগুলো কেবল access কমায়, তাই কখনো policy-কে অতি-চওড়া করতে পারে না।
3. Action `"*"` মানে প্রতিটি সার্ভিসের প্রতিটি action - administrator access-এর সমান।
4. `service:*` (যেমন `dynamodb:*`) বেশিরভাগ কাজের জন্য তবুও অতি-চওড়া: এর মধ্যে table মুছে ফেলাও পড়ে।
5. Resource `"*"` মানে "account-এর প্রতিটি bucket, table ও সার্ভার", যা একটি অ্যাপের ছোট বাগকে পুরো account-এর incident বানিয়ে দেয়।
6. আউটপুট `ReadReports` ও `NoDeletes`-কে OK দেখায়, আর `Oops` ও `AllOfDynamo` নিয়ে সতর্ক করে। IAM Access Analyzer ও cloud security posture
   management (CSPM) প্রোডাক্টের মতো আসল টুল এ ধরনের শত শত যাচাই চালায়।

## আরেকটি উদাহরণ

linter policy যাচাই করে সমস্যা ঘটার **আগে**। audit log দেখায় পরে আসলে কী ঘটেছে। এই প্রোগ্রাম সরলীকৃত cloud audit trail-এর মতো গঠনের কয়েকটি
event পড়ে এবং বিপজ্জনকগুলোর জন্য alert দেয়।

```python
EVENTS = [
    {"time": "09:00", "user": "ci-deploy", "action": "PutObject", "mfa": False, "error": None},
    {"time": "09:12", "user": "rina", "action": "CreateAccessKey", "mfa": True, "error": None},
    {"time": "02:41", "user": "intern", "action": "PutBucketPolicy", "mfa": False, "error": None},
    {"time": "02:43", "user": "intern", "action": "StopLogging", "mfa": False, "error": "AccessDenied"},
]

SENSITIVE = {
    "CreateAccessKey": "a new long-lived key exists",
    "PutBucketPolicy": "who can read a bucket may have changed",
    "StopLogging": "someone tried to switch off the audit trail",
}

def review(event):
    reason = SENSITIVE.get(event["action"])
    if reason is None:
        return None
    if event["error"]:
        return f"BLOCKED  {reason}"
    if not event["mfa"]:
        return f"HIGH     {reason}, without MFA"
    return f"CHECK    {reason}"

for event in sorted(EVENTS, key=lambda e: e["time"]):
    verdict = review(event)
    if verdict:
        print(event["time"], f"{event['user']:<7}", verdict)
```

এখানে নতুন যা আছে:

* এটি **ধরা (detection)**, প্রতিরোধ নয়: এটি ধরেই নেয় কোনো permission ইতিমধ্যে বেশি চওড়া, আর প্রশ্ন করে কে সেটি ব্যবহার করল।
* প্রথম প্রিন্ট হওয়া লাইনটি `02:41 intern  HIGH     who can read a bucket may have changed, without MFA`।
* প্রত্যাখ্যাত চেষ্টাও জানানো হয়: `02:43 intern  BLOCKED  someone tried to switch off the audit trail`। least privilege সেটি আটকেছে, আর
  চেষ্টাটি নিজেই একটি প্রশ্ন তোলার মতো।
* শেষ লাইনটি `09:12 rina    CHECK    a new long-lived key exists`। এটি পরিকল্পিত কাজ হতে পারে, যা একজন মানুষ দ্রুত নিশ্চিত করতে পারেন।
* সাধারণ `PutObject`-এ কিছুই আসে না, তাই যে অল্প কয়েকটি লাইন আসে সেগুলো পড়া হয়।

## সাধারণ ভুলগুলো

* **ভাবা যে provider সবকিছু রক্ষা করে।** configuration, identity ও ডেটা আপনার।
* **"কাজ করানোর জন্য" `"Action": "*"`।** শূন্য থেকে শুরু করুন আর error মেসেজ যে permission-গুলোর নাম বলে ঠিক সেগুলো যোগ করুন।
* role ও স্বল্পমেয়াদি credential-এর বদলে laptop ও CI-তে **দীর্ঘমেয়াদি access key**।
* সুবিধার জন্য **public bucket**, কিংবা একটি ফাইল শেয়ার করতে Block Public Access বন্ধ করা।
* **কোড, Dockerfile বা Git-এ commit করা `.env` ফাইলে secret।** commit মুছলে ফাঁস ফিরে আসে না।
* **audit log না থাকা**, অথবা এমন account-এ লগ রাখা যা আক্রমণকারী মুছে ফেলতে পারে।
* দৈনন্দিন কাজে বা MFA ছাড়া **root account ব্যবহার**।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোনো cloud account লাগবে না।

1. **Wildcard।** `fnmatchcase` দিয়ে `s3:*Object` প্যাটার্নের সাথে `s3:GetObject` ও `s3:ListBucket` পরীক্ষা করুন। *প্রত্যাশিত:* `True`, তারপর
   `False`।
2. **দায়িত্ব কার?** প্রতিটির উত্তরে "আপনি" বা "provider" বলুন: managed ডেটাবেসের (PaaS) নিচের OS patch করা; office অ্যাপে (SaaS) কে নথি পড়তে
   পারবেন তা ঠিক করা; আপনার VM-এর (IaaS) পেছনের physical সার্ভার। *প্রত্যাশিত:* provider, আপনি, provider।
3. **একটি সরু statement লিখুন।** আপনার কল্পিত একটি bucket থেকে শুধু অবজেক্ট পড়ার একটি Allow statement লিখে linter-এর policy-তে যোগ করে চালান।
   *প্রত্যাশিত:* আপনার statement-টি `OK` দেখাবে।

permission error এলে ঠিক যে action-এর নাম বলেছে, ঠিক সেই resource-এর ওপর সেটুকুই যোগ করুন।

## ছোট অ্যাসাইনমেন্ট

কোনো cloud resource তৈরি না করে একটি "nightly report" job-এর জন্য JSON-এ দুটি IAM ধাঁচের policy লিখুন: একটি খারাপ, যা কাজ করবে কিন্তু অনেক
বেশি চওড়া, আর একটি least-privilege (একটি bucket পড়া, একটি `reports/` prefix-এ লেখা)। কোড উদাহরণের linter দুটিতেই চালান এবং নিজের একটি নতুন
rule যোগ করুন, যেমন "`iam:*`-এ সতর্ক করো" অথবা "কোনো Allow-এ `NotAction` থাকলে সতর্ক করো"। আপনার নিজের free-tier cloud account থাকলে তার IAM
ও storage setting খুলে দেখুন আপনার user-এ MFA চালু আছে কি না, account-এ Block Public Access চালু আছে কি না এবং audit trail রেকর্ড করছে কি না -
আর যা পেলেন লিখে রাখুন। কেবল নিজের account-ই দেখবেন।

## সারসংক্ষেপ

* cloud-**এর** security provider-এর কাজ; cloud-এর **ভেতরের** security - ডেটা, identity, configuration - আপনার।
* IAM ডিফল্টে deny; কোনো explicit Deny না মিললে তবেই Allow access দেয়, ক্রম যা-ই হোক।
* Least privilege: ঠিক নির্দিষ্ট resource-এ ঠিক নির্দিষ্ট action, সাময়িক credential-সহ role, MFA, দৈনন্দিন কাজে root নয়।
* storage ডিফল্টে private রাখুন, secret রাখুন secrets manager-এ, আর ফাঁস হওয়া যেকোনো কিছু rotate করুন।
* audit logging চালু করুন, লগগুলো রক্ষা করুন, আর বিপজ্জনক পরিবর্তনে alert দিন।
