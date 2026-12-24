---
id: sec-cloud-security
title: "Cloud Security Basics: Shared Responsibility, IAM, Storage and Secrets"
module: sec-cloud-security
order: 1
difficulty: intermediate
minutes: 45
language: python
prerequisites: [sec-pentest-method]
objectives:
  - Explain the shared-responsibility model for IaaS, PaaS and SaaS.
  - Read an IAM policy and explain how allow, implicit deny and explicit deny combine.
  - Recognise over-broad permissions and publicly exposed storage, and fix them with least privilege.
  - Keep secrets out of code and turn on the audit logs you need to investigate incidents.
challenges: [sec-cloud-security-ch-iam-evaluator, sec-cloud-security-ch-public-bucket-audit]
projects: []
quiz:
  - type: choice
    question: Your company runs a web app on virtual machines (IaaS). Who is responsible for patching the operating system on those VMs?
    options:
      - "The cloud provider, always"
      - "Your company - with IaaS the provider secures the hardware and hypervisor, the customer secures the OS and everything above it"
      - "Nobody, the cloud patches itself"
      - "The end users"
    answer: 1
    explanation: The provider secures the cloud itself; you secure what you put in it. With IaaS that includes the guest OS, the app, the data and the access rules.
  - type: choice
    question: A policy has one Allow statement for s3:* on a bucket and one Deny statement for s3:DeleteObject on the same bucket. Can the user delete objects?
    options:
      - "Yes, the Allow comes first"
      - "No, an explicit Deny always wins over any Allow"
      - "Yes, s3:* is more powerful than a single action"
      - "Only on Mondays"
    answer: 1
    explanation: Evaluation is deny-by-default; an Allow grants access only if no Deny matches. Statement order does not matter.
  - type: output
    question: What does this print?
    code: |
      from fnmatch import fnmatchcase
      print(fnmatchcase("s3:GetObject", "s3:Get*"), fnmatchcase("s3:PutObject", "s3:Get*"))
    answer: "True False"
    explanation: The * wildcard matches any sequence of characters, so s3:Get* covers GetObject but not PutObject.
  - type: choice
    question: A developer pushed an access key to a public Git repository and deleted the commit an hour later. What must happen?
    options:
      - "Nothing, the commit is deleted"
      - "Revoke (deactivate) and rotate the key immediately, then check the audit logs for any use of it"
      - "Make the repository private"
      - "Change the developer's laptop password"
    answer: 1
    explanation: Public repositories are scanned by bots within minutes and history is easily copied. Treat any exposed secret as compromised.
  - type: choice
    question: Which change best follows least privilege for a reporting job that only reads one bucket?
    options:
      - "Give it AdministratorAccess so it never fails"
      - "Allow s3:* on *"
      - "Allow s3:GetObject and s3:ListBucket on that one bucket only, using a role with temporary credentials"
      - "Share the root account password with the job"
    answer: 2
    explanation: Grant only the actions and resources the job needs, through a role, so a compromise of the job exposes as little as possible.
  - type: output
    question: A policy field can be a string or a list. What does this print?
    code: |
      print("*" in "s3:*", "*" in ["s3:*"])
    answer: "True False"
    explanation: On a string, `in` looks for a piece of text; on a list, it looks for an equal item. That is why a linter turns every value into a list before comparing.
  - type: choice
    question: Your school uses a hosted email service (SaaS), and a former teacher can still sign in. Whose job was it to prevent that?
    options:
      - "The provider's, because it runs the service"
      - "The school's, because accounts and access to its data are the customer's responsibility in every model"
      - "Nobody's, because SaaS has no accounts"
      - "The former teacher's internet provider"
    answer: 1
    explanation: The provider secures the service itself. Who has an account, and when it is removed, is decided by the customer.
exercise:
  prompt: >
    Write a tiny secret scanner for configuration files. Complete `scan(text)`: report every AWS-style access key ID
    (AKIA or ASIA followed by 16 upper-case letters or digits) as `line N: AWS access key ID ending in XXXX`, and
    every `name=value` line whose name contains "secret" or "password" (any case) and whose value is not empty as
    `line N: secret value in <name>`. Never print the full secret.
  language: python
  starter: |
    import re

    CONFIG = """DB_HOST=db.internal
    AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
    DEBUG=false
    aws_secret_access_key = wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
    GREETING=Hello AKIA
    DB_PASSWORD=
    """

    KEY_ID = re.compile(r"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b")

    def scan(text):
        issues = []
        # TODO: check every line (numbered from 1) for key IDs and secret-looking settings
        return issues

    found = scan(CONFIG)
    for issue in found:
        print(issue)
    print(f"{len(found)} issue(s) found")
  expectedOutput: |
    line 2: AWS access key ID ending in MPLE
    line 4: secret value in aws_secret_access_key
    2 issue(s) found
  hint: "Use enumerate(text.splitlines(), start=1). KEY_ID.findall(line) gives the keys; line.partition('=') splits name and value - strip both and check the value is not empty."
  solution: |
    import re

    CONFIG = """DB_HOST=db.internal
    AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
    DEBUG=false
    aws_secret_access_key = wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
    GREETING=Hello AKIA
    DB_PASSWORD=
    """

    KEY_ID = re.compile(r"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b")

    def scan(text):
        issues = []
        for number, line in enumerate(text.splitlines(), start=1):
            for key in KEY_ID.findall(line):
                issues.append(f"line {number}: AWS access key ID ending in {key[-4:]}")
            name, sep, value = line.partition("=")
            if sep and value.strip() and any(word in name.lower() for word in ("secret", "password")):
                issues.append(f"line {number}: secret value in {name.strip()}")
        return issues

    found = scan(CONFIG)
    for issue in found:
        print(issue)
    print(f"{len(found)} issue(s) found")
---

## Why it matters

Most companies now run at least part of their systems on AWS, Microsoft Azure or Google Cloud. The cloud provider
runs excellent data centres, yet cloud breaches happen all the time - and they are rarely caused by the provider.
They come from **customer mistakes**: a storage bucket left open to the internet, an access key committed to Git, a
role that can do everything, logging that was never turned on. These are configuration problems, and every
developer who deploys to the cloud can create or prevent them. Cloud security knowledge is now expected of backend
developers, DevOps engineers and every security role.

## The simple explanation

**Shared responsibility.** The provider is responsible for security **of** the cloud (buildings, hardware,
network, the hypervisor). You are responsible for security **in** the cloud. How much is yours depends on the
service model:

```text
                         On-premises    IaaS (VMs)    PaaS (managed DB,   SaaS (email,
                                                      app platform)       office apps)
  Data and access rules      YOU           YOU             YOU                YOU
  Application                YOU           YOU             YOU              provider
  Runtime / OS patches       YOU           YOU           provider           provider
  Virtualisation             YOU         provider        provider           provider
  Hardware, building         YOU         provider        provider           provider
```

Notice the top row: **your data and who can access it are always your job**, even with SaaS.

**IAM (Identity and Access Management)** decides who can do what. The building blocks are **identities** (users,
groups, roles for services) and **policies** - documents that list statements such as "Allow `s3:GetObject` on
this bucket". Evaluation follows three rules that are the same idea in all big clouds:

1. Everything starts as **denied** (implicit deny).
2. An **Allow** that matches the action and resource grants access...
3. ...unless any **explicit Deny** matches. Deny always wins, whatever the statement order.

**Least privilege** means granting only the actions and resources a job needs. Prefer **roles with temporary
credentials** over long-lived access keys, require MFA for humans, never use the root/owner account for daily
work, and review permissions regularly.

**Storage exposure.** Object storage (S3 buckets, Azure Blob containers, Google Cloud Storage buckets) can be made
public with one setting - through an access-control list granting "AllUsers", or a bucket policy whose principal is
`"*"`. AWS now enables **Block Public Access** and disables ACLs on new buckets by default (since April 2023), but
older buckets and copied templates still cause leaks. Check every bucket, encrypt data at rest, and serve public
files through a CDN rather than an open bucket.

**Secrets management.** Passwords, API keys and database URLs belong in a secrets manager (AWS Secrets Manager,
Azure Key Vault, Google Secret Manager) or at least in environment variables injected at deploy time - never in
source code, images or Git history. Rotate secrets, and run secret scanning in CI.

**Logging.** Turn on the audit trail - AWS CloudTrail, the Azure Activity Log, Google Cloud Audit Logs - plus
storage access logs, send them to a separate protected account, and alert on dangerous events such as a policy
change, a new access key or a bucket becoming public.

## Real-world analogy

Renting a flat is like using the cloud. The landlord is responsible for the building's walls, wiring and the front
gate (security of the cloud). You are responsible for locking your own door, deciding who gets a copy of your key,
not taping the key to the door (a secret in code), and not leaving your window open (a public bucket). The landlord's
excellent gate does not help if you hand a master key (an admin role) to the delivery person who only needed to
drop off a parcel.

## Code example

A small **least-privilege linter**: it reads a policy in the JSON shape used by AWS and warns about statements that
grant far more than a job usually needs. Everything runs locally - no cloud account is touched.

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

## Step-by-step walkthrough

1. The policy is plain JSON, so `json.loads` turns it into dictionaries and lists. In AWS policies `Action` and
   `Resource` can be a single string or a list; `as_list` normalises both shapes.
2. `lint` ignores Deny statements: they only remove access, so they can never make a policy too broad.
3. An Action of `"*"` means every action in every service - the equivalent of administrator access.
4. `service:*` (for example `dynamodb:*`) is still too broad for most jobs: it includes deleting tables.
5. A Resource of `"*"` means "every bucket, table and server in the account", which turns a small bug in one app
   into an account-wide incident.
6. The output marks `ReadReports` and `NoDeletes` as OK and warns about `Oops` and `AllOfDynamo`. Real tools such as
   IAM Access Analyzer and cloud security posture management (CSPM) products run hundreds of checks like these.

## Another worked example

The linter checks a policy **before** it causes trouble. Audit logs show what actually happened afterwards. This
program reads a few events shaped like a simplified cloud audit trail and raises an alert for the dangerous ones.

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

What is new here:

* This is **detection**, not prevention: it assumes that some permission is already too wide and asks who used it.
* The first line printed is `02:41 intern  HIGH     who can read a bucket may have changed, without MFA`.
* A refused attempt is still reported: `02:43 intern  BLOCKED  someone tried to switch off the audit trail`. Least
  privilege stopped it, and the attempt itself is worth a question.
* The last line is `09:12 rina    CHECK    a new long-lived key exists`. It may be planned work, which a person can
  confirm quickly.
* The ordinary `PutObject` produces nothing, so the few lines that appear get read.

## Common mistakes

* **Thinking the provider secures everything.** Configuration, identities and data are yours.
* **`"Action": "*"` to "make it work".** Start from nothing and add the exact permissions the error messages name.
* **Long-lived access keys** on laptops and in CI instead of roles and short-lived credentials.
* **Public buckets** for convenience, or turning off Block Public Access to share one file.
* **Secrets in code, Dockerfiles or `.env` files committed to Git.** Deleting the commit does not un-leak them.
* **No audit logs**, or logs stored in the same account an attacker can wipe.
* **Using the root account** for daily work or without MFA.

## Try it yourself

Three short drills. No cloud account is needed.

1. **Wildcards.** With `fnmatchcase`, test `s3:GetObject` and `s3:ListBucket` against the pattern `s3:*Object`.
   *Expected:* `True`, then `False`.
2. **Who is responsible?** Answer "you" or "provider" for each: patching the OS under a managed database (PaaS);
   deciding who may read documents in an office app (SaaS); the physical servers behind your VMs (IaaS).
   *Expected:* provider, you, provider.
3. **Write a narrow statement.** Write one Allow statement that only reads objects from one bucket of your invention,
   add it to the linter's policy and run it. *Expected:* your statement is marked `OK`.

When a permission error appears, add exactly the action it names, on exactly that resource.

## Mini assignment

Without creating any cloud resources, write two IAM-style policies in JSON for a "nightly report" job: a bad one
that would work but is far too broad, and a least-privilege one (read one bucket, write to one `reports/` prefix).
Run the linter from the code example on both and extend it with one new rule of your own, such as "warn on `iam:*`"
or "warn when an Allow uses `NotAction`". If you have your own free-tier cloud account, open its IAM and storage
settings, check that MFA is on for your user, that Block Public Access is enabled on the account, and that the audit
trail is recording - and write down what you found. Only ever inspect accounts you own.

## Summary

* Security **of** the cloud is the provider's job; security **in** the cloud - data, identities, configuration - is yours.
* IAM is deny by default; an Allow grants access only when no explicit Deny matches, regardless of order.
* Least privilege: exact actions on exact resources, roles with temporary credentials, MFA, no root for daily use.
* Keep storage private by default, keep secrets in a secrets manager, and rotate anything that leaks.
* Turn on audit logging, protect the logs, and alert on dangerous changes.
