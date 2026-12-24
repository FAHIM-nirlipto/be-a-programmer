---
title: "Dependency ও supply-chain security: CVE, version, lock file এবং SBOM"
objectives:
  - "CVE ও security advisory কী তা ব্যাখ্যা করা এবং আক্রান্ত version range পড়তে পারা।"
  - "semantic version সঠিকভাবে তুলনা করা এবং ^1.4.2, ~1.4.2 ও ~=1.4.2-এর মতো range বুঝতে পারা।"
  - "lock file ও SBOM কেন গুরুত্বপূর্ণ এবং এগুলোতে কী থাকে তা ব্যাখ্যা করা।"
  - "third-party dependency-র জন্য একটি বাস্তবসম্মত update policy বর্ণনা করা।"
quiz:
  - question: এটি কী প্রিন্ট করে?
    explanation: "স্ট্রিং তুলনা হয় অক্ষর ধরে ধরে; তৃতীয় অক্ষরে \"1\" < \"9\", তাই \"1.10.0\" ছোট দেখায়। version তুলনা করতে হবে সংখ্যা হিসেবে।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "int-এর tuple সংখ্যা হিসেবে তুলনা হয়, তাই 10 > 9 ঠিক থাকে। কিন্তু (2, 1) আর (2, 1, 0) আলাদা tuple - তুলনার আগে সব version-কে সমান দৈর্ঘ্যে padding করুন।"
  - question: "npm-এ একটি dependency \"^1.4.2\" হিসেবে ঘোষণা করা আছে। কোন কোন version ইনস্টল হতে পারে?"
    options: [">=1.4.2 এবং <1.5.0", ">=1.4.2 এবং <2.0.0", "ঠিক 1.4.2", "যেকোনো version"]
    explanation: "caret একই major version-এর ভেতরে minor ও patch update মেনে নেয় (1.x ও তার ওপরের জন্য)। ~1.4.2 শুধু patch update মানত, <1.5.0।"
  - question: "lock file (package-lock.json, poetry.lock, uv.lock) commit করার প্রধান নিরাপত্তা-সুবিধা কী?"
    options:
      - "ইনস্টল দ্রুত হয়"
      - "প্রতিটি build ঠিক review করা version-গুলোই ইনস্টল করে (প্রায়ই hash-সহ), তাই সদ্য প্রকাশিত - হয়তো ক্ষতিকর - release চুপচাপ ঢুকতে পারে না"
      - "dependency-গুলো encrypt করে"
      - "vulnerability নিজে থেকেই সরিয়ে দেয়"
    explanation: "lock file transitive dependency-সহ পুরো dependency tree বেঁধে রাখে। ফলে update হয় ইচ্ছা করে, review করা pull request-এ।"
  - question: SBOM কী?
    options:
      - "পরিচিত আক্রমণকারীদের একটি তালিকা"
      - "একটি software-এর প্রতিটি component-এর (নাম, version, সরবরাহকারী, licence) যন্ত্রে-পড়ার-উপযোগী তালিকা"
      - "এক ধরনের firewall rule"
      - "একটি CVSS স্কোর"
    explanation: "Software Bill of Materials (প্রচলিত format - CycloneDX ও SPDX) থাকলে নতুন advisory প্রকাশ হলে কয়েক মিনিটেই \"আমরা কি আক্রান্ত?\" প্রশ্নের উত্তর দেওয়া যায়।"
  - question: এটি কী প্রিন্ট করে?
    explanation: "padding-এর কারণে 2.0 আর 2.0.0 একই tuple হয়, আর 10 তুলনা হয় 7-এর সাথে সংখ্যা হিসেবে, তাই 2.0.10 নতুনতর release।"
  - question: "একটি advisory-তে এমন একটি package-এর নাম আছে যা আপনার requirements.txt-এ নেই, কিন্তু lock file-এ আছে। এর মানে কী?"
    options:
      - "আপনি আক্রান্ত নন, কারণ আপনি এটি কখনো চাননি"
      - "এটি একটি transitive dependency যা আপনি ship করেন, তাই ইনস্টল করা version-টি আক্রান্ত range-এ পড়ে কি না যাচাই করুন"
      - "lock file-টি ভুল, মুছে ফেলা উচিত"
      - "যে package এটি ব্যবহার করে শুধু তার লেখকই কিছু করতে পারেন"
    explanation: "আপনি বেছে না নিলেও কোডটি আপনার অ্যাপ্লিকেশনেই চলে। version যাচাই করুন, তারপর হয় সরাসরি upgrade করুন, নয়তো যে dependency এটি টেনে আনে সেটি upgrade করুন।"
exercise:
  prompt: >
    release স্ক্রিপ্টটি sorted() দিয়ে version সাজায়, যা স্ট্রিং তুলনা করে, তাই 1.10.0 চলে আসে 1.2.0-এর আগে।
    `parse(version)` লিখুন যাতে লিস্টটি সংখ্যা হিসেবে সাজে, সবচেয়ে পুরোনোটি আগে।
  hint: "\".\" ধরে ভাগ করে প্রতিটি অংশকে int বানান - int-এর tuple ঠিক সেভাবেই তুলনা হয় যেভাবে version-এর হওয়া উচিত।"
---

## কেন এটা গুরুত্বপূর্ণ

একটি সাধারণ ওয়েব অ্যাপ্লিকেশনে নিজের টিমের কোডের চেয়ে অন্যদের কোড অনেক বেশি থাকে: framework, library, আর সেই library-গুলো
যেসব library ব্যবহার করে (transitive dependency)। এদের একটিতে ফুটো থাকলে ফুটোটি আপনার। 2021 সালের ডিসেম্বরে Log4Shell
(CVE-2021-44228) সেটি দেখিয়ে দিয়েছিল: হাজার হাজার জাভা প্রোডাক্টের গভীরে লুকানো একটি logging library-র কারণে remote code
execution সম্ভব হয়েছিল, আর অনেক কোম্পানির কয়েক সপ্তাহ গেছে শুধু *কোথায় কোথায়* সেটি ব্যবহার করেছে তা খুঁজতে। 2024 সালে xz
Utils-এর 5.6.0 ও 5.6.1 version-এ একটি backdoor ধরা পড়ে (CVE-2024-3094), যা বসিয়েছিলেন বছরের পর বছর ধরে আস্থা অর্জন করা একজন
contributor। এ কারণেই **A03:2025 Software Supply Chain Failures** এখন OWASP Top 10-এর তৃতীয় বড় ঝুঁকি।

## সহজ ব্যাখ্যা

**CVE** (Common Vulnerabilities and Exposures) হলো একটি প্রকাশ্য তালিকা, যা প্রতিটি পরিচিত vulnerability-কে
`CVE-2021-44228`-এর মতো একটি id দেয়। একটি **advisory** (vendor, GitHub Advisory Database, OSV বা NVD-র মতো জাতীয় ডেটাবেস থেকে)
বলে কোন package আক্রান্ত, কোন **version range** ঝুঁকিপূর্ণ, কোন version-এ তা **ঠিক** হয়েছে, আর সাধারণত একটি CVSS severity স্কোর।

**Semantic versioning** (`MAJOR.MINOR.PATCH`) কথা দেয়: patch = বাগ ফিক্স, minor = কিছু না ভেঙে নতুন feature, major = এমন
পরিবর্তন যা পুরোনো কোড ভাঙতে পারে। range দিয়ে আপনি update স্বয়ংক্রিয়ভাবে নিতে পারেন:

| Syntax | Ecosystem | মানে |
|---|---|---|
| `^1.4.2` | npm | `>=1.4.2, <2.0.0` (`^0.4.2`-এর জন্য: `<0.5.0`) |
| `~1.4.2` | npm | `>=1.4.2, <1.5.0` |
| `~=1.4.2` | Python (PEP 440) | `>=1.4.2, ==1.4.*` |
| `>=2.0,<2.3.1` | advisory | আক্রান্ত range |

range সুবিধাজনক, কিন্তু এর মানে "আজ যা সবচেয়ে নতুন তাই" - যা হতে পারে এক ঘণ্টা আগে চুরি হওয়া কোনো maintainer account থেকে
প্রকাশিত release। তাই:

* **lock file** tree-র *প্রতিটি* package-এর ঠিক version (সাধারণত একটি hash-সহ) লিখে রাখে। build ঠিক সেগুলোই ইনস্টল করে;
  update হয় review করা pull request-এ।
* **SBOM** (Software Bill of Materials, CycloneDX বা SPDX format-এ) হলো আপনি যা ship করেন তার সব component-এর তালিকা, তাই
  "আজকের advisory-তে আমরা কি আক্রান্ত?" প্রশ্নটি একটি দ্রুত সার্চ হয়ে যায়।
* **update policy** ঠিক করে আপনি কত দ্রুত ব্যবস্থা নেবেন: যেমন critical ফিক্স কয়েক দিনের মধ্যে, বাকিগুলো পরের sprint-এ, সাথে
  Dependabot বা Renovate-এর মতো টুল pull request খোলে এবং `pip-audit` বা `npm audit` CI-তে চলে।

```text
 আপনার কোড ──> requests 2.31.0 ──> urllib3 2.0.4   <- transitive: আপনি বেছে নেননি,
            └─> jinja2 3.1.2   ──> markupsafe 2.1.3    তবু ship করেন, patch-ও করতে হবে

 advisory: urllib3 >=2.0.0,<2.0.7 ঠিক হয়েছে 2.0.7-এ  ->  2.0.4 range-এর ভেতরে -> ঝুঁকিপূর্ণ
```

lock file-এর একটি entry আর SBOM-এর একটি entry দেখতে মোটামুটি এমন:

```text
# requirements.lock (pip-tools / uv style)
urllib3==2.0.4 \
    --hash=sha256:<64 hex characters>

# CycloneDX SBOM (JSON, shortened)
{"components": [{"type": "library", "name": "urllib3", "version": "2.0.4",
                 "purl": "pkg:pypi/urllib3@2.0.4"}]}
```

## বাস্তব জীবনের উপমা

একটি রেস্তোরাঁ সরবরাহকারীর কাছ থেকে উপকরণ কেনে। খাদ্য-নিরাপত্তার recall ("এই আটার 2.0.0 থেকে 2.0.6 ব্যাচ দূষিত") হলো
advisory। কোন পদে কোন ব্যাচ গেছে তার তালিকা থাকলেই কেবল রেস্তোরাঁ দ্রুত ব্যবস্থা নিতে পারে - সেটাই SBOM। নির্দিষ্ট ব্যাচ না
চেয়ে "আজ দোকানে যে আটা আছে তাই" কেনা হলো unpinned range; আর lock file হলো ঠিক ব্যাচ নম্বরটি লিখে রাখা এবং অন্য কিছু না নেওয়া।

## কোড উদাহরণ

এই checker একটি ছোট lock file-কে advisory তালিকার সাথে মেলায়। advisory id ও range-গুলো চর্চার জন্য সরলীকৃত উদাহরণ - আসল কাজে
আসল advisory পড়ুন।

```python
LOCKED = {"urllib3": "2.0.4", "jinja2": "3.1.4", "pillow": "10.0.0"}

ADVISORIES = [
    ("ADV-0001", "urllib3", ">=2.0.0,<2.0.7", "2.0.7"),
    ("ADV-0002", "jinja2", "<3.1.3", "3.1.3"),
    ("ADV-0003", "pillow", ">=9.0,<10.0.1", "10.0.1"),
]

def parse(version, width=4):
    parts = [int(p) for p in version.split(".")]
    return tuple(parts + [0] * (width - len(parts)))   # "10.0" == "10.0.0"

OPS = {
    ">=": lambda a, b: a >= b, "<=": lambda a, b: a <= b,
    ">": lambda a, b: a > b, "<": lambda a, b: a < b, "==": lambda a, b: a == b,
}

def in_range(version, spec):
    for condition in spec.split(","):
        for op in (">=", "<=", "==", ">", "<"):          # two-character operators first
            if condition.startswith(op):
                if not OPS[op](parse(version), parse(condition[len(op):])):
                    return False
                break
    return True

for adv_id, package, spec, fixed in ADVISORIES:
    installed = LOCKED.get(package)
    if installed and in_range(installed, spec):
        print(f"{adv_id}: {package} {installed} is affected ({spec}) - upgrade to {fixed}")
    elif installed:
        print(f"{adv_id}: {package} {installed} not affected")
```

আউটপুট:

```text
ADV-0001: urllib3 2.0.4 is affected (>=2.0.0,<2.0.7) - upgrade to 2.0.7
ADV-0002: jinja2 3.1.4 not affected
ADV-0003: pillow 10.0.0 is affected (>=9.0,<10.0.1) - upgrade to 10.0.1
```

## ধাপে ধাপে বিশ্লেষণ

1. `LOCKED` এখানে lock file-এর ভূমিকায়: নির্দিষ্ট version, কোনো অস্পষ্টতা নেই।
2. `parse` `"2.0.4"`-কে বানায় `(2, 0, 4, 0)`। padding-এর কারণে `9.0` আর `9.0.0` সমান হয়, আর পূর্ণসংখ্যা অংশের কারণে `10`
   হয় `9`-এর চেয়ে বড় (স্ট্রিং তুলনা দুটোতেই ভুল করে)।
3. `>=2.0.0,<2.0.7`-এর মতো range হলো AND দিয়ে জোড়া কয়েকটি শর্ত। `in_range` প্রতিটি যাচাই করে; দুই অক্ষরের operator আগে
   পরীক্ষা হয়, নইলে `>=` পড়া হতো `>` আর তার পরে `=2.0.0` হিসেবে।
4. প্রতিটি advisory-র জন্য আমরা ইনস্টল করা version খুঁজি এবং আক্রান্ত package-গুলো ফিক্স হওয়া version-সহ জানাই।
5. আসল version আরও জটিল হতে পারে (`2.0.0rc1`, `1.2.3-beta`, epoch)। production-এর টুল ecosystem-এর নিজস্ব নিয়ম মানে -
   পাইথনে `packaging` library - তাই CI-তে এই খেলনা নয়, `pip-audit`, `npm audit` বা OSV-Scanner ব্যবহার করুন।

## আরেকটি উদাহরণ

ওপরের checker বলে দেয় `urllib3` আক্রান্ত। আসল কাজে পরের প্রশ্নটি হলো "আমরা তো এটি চাইনি, তাহলে কে টেনে আনল?"। উত্তরটি বলে দেয়
কোন সরাসরি dependency upgrade করতে হবে। এই প্রোগ্রাম একটি ছোট dependency tree ঘুরে একটি package পর্যন্ত যাওয়ার সব chain প্রিন্ট
করে।

```python
DEPENDS_ON = {
    "my-shop": ["requests", "boto3", "jinja2"],
    "requests": ["urllib3", "idna"],
    "boto3": ["botocore"],
    "botocore": ["urllib3"],
    "jinja2": ["markupsafe"],
}

def chains_to(target, package="my-shop", path=()):
    path = path + (package,)
    if package == target:
        return [path]
    found = []
    for child in DEPENDS_ON.get(package, []):
        if child not in path:                       # never walk in a circle
            found += chains_to(target, child, path)
    return found

chains = chains_to("urllib3")
for chain in chains:
    print(" -> ".join(chain))
print("upgrade or check:", sorted({chain[1] for chain in chains}))
print("unused package:", chains_to("flask"))
```

এখানে নতুন যা আছে:

* dependency tree আসলে একটি **graph**: একই package-এ কয়েকটি পথে পৌঁছানো যায়, আর একটি মাত্র পথ ঠিক করলে পুরোনো version
  থেকেই যেতে পারে।
* `chains_to` প্রতিটি child-এর জন্য নিজেকেই কল করে এবং এ পর্যন্ত আসা `path` সাথে নিয়ে যায়। দুটি package একে অপরের ওপর নির্ভর
  করলে `child not in path` যাচাইটি অসীম লুপ ঠেকায়।
* প্রোগ্রামটি প্রিন্ট করে `my-shop -> requests -> urllib3` ও `my-shop -> boto3 -> botocore -> urllib3`, তারপর
  `upgrade or check: ['boto3', 'requests']`।
* `flask`-এর কোনো chain নেই, তাই শেষ লাইনটি `unused package: []` - "আমরা আক্রান্ত নই" বলার দ্রুত উপায়।
* আসল টুল একই উত্তর দেয়: npm-এ `npm ls <package>` আর পাইথনে `pipdeptree -r -p <package>`।

## সাধারণ ভুলগুলো

* **version স্ট্রিং হিসেবে তুলনা করা।** পাইথনে `"1.10.0" < "1.9.0"` হলো `True`।
* **শুধু সরাসরি dependency যাচাই করা।** বেশিরভাগ ঝুঁকিপূর্ণ কোড আসে transitive পথে; শুধু `requirements.txt` বা
  `package.json` নয়, lock file scan করুন।
* **lock file না রাখা, বা commit না করা।** তখন একই commit-এর দুটি build-এ আলাদা কোড থাকতে পারে।
* **কিছু ভাঙলে তবেই update করা।** পুরোনো version জমতে থাকে, শেষে একটি জরুরি ফিক্সের জন্য তিনটি major version ডিঙিয়ে ঝুঁকিপূর্ণ
  লাফ দিতে হয়। ছোট ছোট নিয়মিত update বেশি নিরাপদ।
* **নাম দেখে package-কে বিশ্বাস করা।** typosquat (`reqeusts`) ও dependency confusion (আপনার ভেতরের package-এর নামে একটি public
  package) বাস্তব আক্রমণ। বিশ্বস্ত registry ব্যবহার করুন এবং নাম মিলিয়ে দেখুন।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। কোডেরগুলো নিজের কম্পিউটারে চালিয়ে প্রত্যাশিত ফলাফলের সাথে মিলিয়ে দেখুন।

1. **লেখা নয়, সংখ্যা।** `"3.10.2"` ও `"3.9.18"`-কে int-এর tuple বানিয়ে বড় version-টি লেখা হিসেবে প্রিন্ট করুন।
   *প্রত্যাশিত:* `3.10.2`।
2. **একটি caret range পড়ুন।** npm-এর `^2.3.0`-এর জন্য ঠিক করুন `2.3.0`, `2.9.1`, `3.0.0` ও `2.2.9`-এর কোনগুলো ইনস্টল হতে
   পারে। *প্রত্যাশিত:* `2.3.0` এবং `2.9.1`।
3. **tree বাড়ান।** আরেকটি উদাহরণের `"botocore"`-এর লিস্টে `"idna"` যোগ করে `chains_to("idna")` কল করুন।
   *প্রত্যাশিত:* দুটি chain, একটি `requests` দিয়ে আর একটি `boto3` দিয়ে।

advisory এলে কিছু বদলানোর আগে ইনস্টল করা version, আক্রান্ত range আর chain-টি লিখে ফেলুন।

## ছোট অ্যাসাইনমেন্ট

নিজের কোনো প্রজেক্টে lock file না থাকলে তৈরি করুন, `pip-audit` (Python) বা `npm audit` (JavaScript) চালান, এবং একটি ছোট টেবিল
লিখুন: package, ইনস্টল করা version, advisory id, ফিক্স হওয়া version, আর আপনার সিদ্ধান্ত (এখনই upgrade / পরে upgrade / কারণসহ
"পৌঁছানো যায় না")। তারপর আপনার ecosystem-এর একটি CycloneDX টুল দিয়ে SBOM তৈরি করুন এবং এমন একটি transitive dependency খুঁজে বের
করুন যা আছে বলে আপনি জানতেন না।

## সারসংক্ষেপ

* CVE ও advisory আক্রান্ত version range আর ফিক্স হওয়া version-এর নাম দেয়; version তুলনা করুন সংখ্যা হিসেবে।
* range-এর syntax জেনে রাখুন: npm-এ `^` ও `~`, পাইথনে `~=`।
* lock file পুরো tree বেঁধে রাখে; SBOM (CycloneDX, SPDX) আপনার ship করা সবকিছুর তালিকা দেয়।
* CI-তে scanning স্বয়ংক্রিয় করুন এবং severity অনুযায়ী সময়সীমাসহ লিখিত update policy মেনে চলুন।
* supply-chain আক্রমণের লক্ষ্য আস্থা - যা ইনস্টল করেন তা pin, যাচাই ও review করুন।
