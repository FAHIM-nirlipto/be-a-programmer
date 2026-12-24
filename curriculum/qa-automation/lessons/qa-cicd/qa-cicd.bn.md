---
title: "Tester দের জন্য CI/CD: Pipeline এ অটোমেটেড Suite"
objectives:
  - কোন টেস্ট pipeline এর কোন ধাপে চলবে তা ঠিক করা - commit, pull request, nightly, release।
  - রিপোর্ট ও artifact সহ GitHub Actions এ pytest ও Playwright suite চালানো।
  - retry দিয়ে না লুকিয়ে flaky টেস্ট শনাক্ত, quarantine ও ঠিক করা।
  - merge ও deployment এর জন্য টেস্টের ফলাফলকে quality gate হিসেবে ব্যবহার করা।
quiz:
  - question: একটি পূর্ণ UI regression suite চলতে 50 মিনিট লাগে। সাধারণত এটি কোথায় চালানো উচিত?
    options:
      - "প্রতিটি commit এ, ডেভেলপারদের আটকে রেখে"
      - "nightly ও release এর আগে, আর প্রতিটি pull request এ একটি দ্রুত smoke অংশ"
      - "কখনো না - UI টেস্টের CI তে জায়গা নেই"
      - "শুধু tester এর laptop এ"
    explanation: প্রতিটি পরিবর্তনে দ্রুত feedback আসে unit, API ও smoke টেস্ট থেকে; ধীর পূর্ণ suite চলে সময়সূচি মেনে বা release এর আগে।
  - question: একই commit এ একটি টেস্ট একবার ব্যর্থ হলো, আবার চালাতেই পাস করল। এটি কী?
    options: ["একটি regression", "একটি flaky টেস্ট", "একটি performance টেস্ট", "একটি passed টেস্ট"]
    explanation: একই কোড ও environment এ ভিন্ন ফলাফল মানে টেস্টটি (বা অ্যাপটি) non-deterministic - অর্থাৎ flaky।
  - question: এটি কী প্রিন্ট করে?
    explanation: একই কোডে যে টেস্টের PASS ও FAIL দুই ফলাফলই আছে, সেটি flaky।
  - question: Playwright এর HTML রিপোর্ট ও trace CI artifact হিসেবে কেন upload করবেন?
    options:
      - "pipeline ধীর করতে"
      - "যাতে যে কেউ ডাউনলোড করে ব্যর্থ রানে ঠিক কী ঘটেছিল তা screenshot ও trace সহ দেখতে পারেন"
      - "কারণ GitHub এটি বাধ্যতামূলক করে"
      - "password জমা রাখতে"
    explanation: CI মেশিন অস্থায়ী; failure debug করার প্রমাণ artifact ই সংরক্ষণ করে।
  - question: একটি pipeline প্রথম ব্যর্থ ধাপেই থেমে যায়। এটি কী প্রিন্ট করে?
    explanation: ব্যর্থ API ধাপে break লুপটি থামিয়ে দেয়, তাই ui-smoke চলেই না। দ্রুত ও সস্তা যাচাই আগে থাকে, যাতে failure হলে সময় বাঁচে।
  - question: একটি flaky UI টেস্ট আজ সবার pull request আটকে দিচ্ছে। আপনার কী করা উচিত?
    options:
      - "টেস্টটি মুছে ফেলা"
      - "ticket সহ একটি non-blocking job এ quarantine করা, তারপর মূল কারণ খুঁজে ঠিক করা"
      - "দশবার retry করে শুধু শেষ ফলাফলটি রিপোর্ট করা"
      - "branch protection বন্ধ করে দেওয়া"
    explanation: quarantine সমস্যাটি দৃশ্যমান রেখেই টিমকে মুক্ত করে। মুছে ফেললে coverage হারায়, আর সীমাহীন retry আসল অনিয়মিত বাগ লুকিয়ে রাখে।
exercise:
  prompt: >
    `gate(results)` সম্পূর্ণ করুন - একটি pull request এর quality gate। `results` প্রতিটি suite এর নামের সাথে
    (passed, failed, skipped) জুড়ে রাখে। ক্রমানুসারে প্রতিটি suite এর জন্য: failure থাকলে gate ব্যর্থ হবে (কারণ
    `<suite> has <n> failure(s)`), এবং নিজের টেস্টের 10% এর বেশি skip করলেও (কারণ `<suite> skipped <pct>% of its tests`,
    এক দশমিক স্থান)। ফেরত দিন "PASS" অথবা "FAIL: " এর পরে "; " দিয়ে জোড়া কারণগুলো।
  hint: "results.items() এর উপর লুপ চালান; total = passed + failed + skipped; আগে failed > 0, তারপর skipped / total > 0.10 যাচাই করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

অটোমেটেড টেস্ট তখনই product কে রক্ষা করে যখন সেগুলো চলে - প্রতিবার, প্রতিটি পরিবর্তনে, কাউকে চালাতে মনে না রেখেই।
**Continuous integration** আপনার suite কে একটি নিরাপত্তা জালে পরিণত করে: যে pull request login ভাঙে, সেটি merge হওয়ার আগেই
লাল চিহ্নিত হয়। কিন্তু ধীর বা flaky টেস্টে ভরা pipeline না থাকার চেয়েও খারাপ: ডেভেলপাররা লাল build উপেক্ষা করতে শিখে যান।
*কোন* টেস্ট *কোথায়* চলবে তা ডিজাইন করা, সেগুলোকে দ্রুত ও বিশ্বাসযোগ্য রাখা এবং ফলাফল দৃশ্যমান করা ক্রমেই QA automation
engineer এর দায়িত্ব হয়ে উঠছে।

## সহজ ব্যাখ্যা

ভিন্ন ভিন্ন যাচাই ভিন্ন ভিন্ন ধাপে থাকে, গতি আর গভীরতার মধ্যে বিনিময় করে:

```text
 commit / PR (কয়েক মিনিট)    lint -> unit -> API tests -> UI smoke (5-10টি মূল journey)   => merge এর gate
 main এ merge এর পর          পূর্ণ API suite, contract test, staging এ deploy
 nightly (ঘণ্টা লাগলেও চলে)    কয়েকটি ব্রাউজারে পূর্ণ UI regression, performance smoke, security scan
 release এর আগে              regression + exploratory testing + exit criteria র বিপরীতে sign-off
```

**Quality gate** হলো একটি নিয়ম যা pipeline জোর করে মানায়: কোনো ব্যর্থ টেস্ট নয়, coverage কমবে না, কোনো critical security
finding নয়। Branch protection দিয়ে merge এর জন্য gate টি বাধ্যতামূলক করা হয়।

CI তে একটি টেস্ট job এর যা লাগে:

* পরিষ্কার, পুনরুৎপাদনযোগ্য environment - নির্দিষ্ট করা টুল ভার্সন, lock file থেকে dependency, container (`docker compose`) বা
  CI service container এ চালু করা service;
* টেস্ট নিজেই তৈরি করে এমন টেস্ট ডেটা (হাতে সম্পাদিত shared ডেটাবেসের উপর নির্ভরতা নয়);
* মেশিনে পড়ার ফলাফল (JUnit XML) ও মানুষের পড়ার রিপোর্ট (pytest-html, Playwright HTML report), **artifact** হিসেবে upload করা,
  সাথে failure এর trace, screenshot ও video;
* suite বড় হলে parallelism (sharding)।

**Flaky টেস্ট** একই কোডে কখনো পাস করে, কখনো ফেল। কারণ: timing (নির্দিষ্ট sleep, wait না থাকা), টেস্টের মধ্যে shared state,
টেস্টের ক্রমের উপর নির্ভরতা, অস্থির টেস্ট ডেটা, বাইরের service, time zone ও তারিখ। সামলানোর উপায়: শনাক্ত করুন (re-run এর
ইতিহাস), **quarantine** করুন (ticket সহ একটি non-blocking job এ সরান), মূল কারণ খুঁজুন, ঠিক করুন, তারপর gate এ ফিরিয়ে আনুন।
স্বয়ংক্রিয় retry গোলমাল কমাতে পারে, কিন্তু যে টেস্টের পাস করতে retry লাগে সেটিকে তবুও রিপোর্ট ও track করতে হয়।

## বাস্তব জীবনের উপমা

pipeline হলো বিমানবন্দরের নিরাপত্তা প্রক্রিয়ার মতো। দ্রুত যাচাই সবার জন্য (boarding pass, ব্যাগ scan - unit ও smoke টেস্ট);
গভীর যাচাই হয় কিছু ব্যাগের এবং সময়সূচি মেনে (পূর্ণ regression)। যে scanner নিরীহ ব্যাগেও মাঝে মাঝে বিপ দেয় (flaky টেস্ট) তা
বিপজ্জনক: বিপ বাজলেও কর্মীরা লোক ছেড়ে দিতে শুরু করেন - সেই একবারও, যখন বিপটি আসল। আরও scanner যোগ করার চেয়ে scanner টি
ঠিক করা বেশি জরুরি।

## কোড উদাহরণ

একটি GitHub Actions workflow, যা প্রতিটি pull request এ pytest দিয়ে API suite এবং nightly Playwright UI suite চালায়।

```yaml
name: tests
on:
  pull_request:
  schedule:
    - cron: "0 20 * * *"          # 02:00 in Dhaka (UTC+6)

jobs:
  api-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker compose up -d --wait api db          # start the system under test
      - uses: actions/setup-python@v5
        with: { python-version: "3.12", cache: pip }
      - run: pip install -r tests/api/requirements.txt
      - run: pytest tests/api -m "not slow" --junitxml=reports/api.xml --html=reports/api.html
      - uses: actions/upload-artifact@v4
        if: always()                                    # upload even (especially) when tests fail
        with: { name: api-report, path: reports/ }

  ui-regression:
    if: github.event_name == 'schedule'
    runs-on: ubuntu-latest
    strategy:
      matrix: { browser: [chromium, firefox] }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci && npx playwright install --with-deps ${{ matrix.browser }}
      # playwright.config needs a webServer entry: it starts the application before the tests
      - run: npx playwright test --project=${{ matrix.browser }}
      - uses: actions/upload-artifact@v4
        if: always()
        with: { name: playwright-${{ matrix.browser }}, path: playwright-report/ }
```

আর তার আশপাশের tooling এর একটি চালানোর যোগ্য টুকরো: CI র ইতিহাস থেকে flaky টেস্ট খোঁজা (একই commit, ভিন্ন ফলাফল)।

```python
history = [
    # (commit, test, result)
    ("a1f", "test_login", "PASS"), ("a1f", "test_login", "FAIL"),
    ("a1f", "test_search", "PASS"), ("a1f", "test_search", "PASS"),
    ("b27", "test_checkout", "FAIL"), ("b27", "test_checkout", "FAIL"),
    ("b27", "test_login", "PASS"), ("c90", "test_login", "FAIL"), ("c90", "test_login", "PASS"),
]

outcomes = {}
for commit, test, result in history:
    outcomes.setdefault((commit, test), set()).add(result)

flaky = sorted({test for (commit, test), results in outcomes.items() if len(results) > 1})
broken = sorted({test for (commit, test), results in outcomes.items() if results == {"FAIL"}})
print("flaky (quarantine + investigate):", flaky)
print("consistently failing (real regression?):", broken)
```

## ধাপে ধাপে বিশ্লেষণ

1. workflow টি চালু হয় pull request এ (দ্রুত feedback) এবং nightly সময়সূচিতে (গভীর যাচাই)।
2. `docker compose up -d --wait` CI মেশিনে অ্যাপ্লিকেশন ও ডেটাবেস চালু করে, তাই টেস্ট চলে একটি জানা, ফেলে দেওয়ার যোগ্য
   environment এর বিরুদ্ধে।
3. pytest লেখে JUnit XML (CI dashboard এর জন্য) ও একটি HTML রিপোর্ট (মানুষের জন্য); `-m "not slow"` PR job টি দ্রুত রাখে।
4. `if: always()` টেস্ট ধাপ ব্যর্থ হলেও রিপোর্ট upload করে - ঠিক তখনই তো সেগুলো দরকার।
5. UI job শুধু সময়সূচিতে চলে, একটি browser matrix এ, এবং trace সহ Playwright রিপোর্ট upload করে।
6. পাইথন script টি ফলাফলকে commit ও টেস্ট অনুযায়ী দলবদ্ধ করে। **একই commit** এ যে টেস্টের PASS ও FAIL দুটোই আছে সেটি flaky;
   প্রতিবার যেটি ব্যর্থ হয় সেটি আসল, পুনরুৎপাদনযোগ্য failure - দুই ক্ষেত্রে করণীয় একেবারে আলাদা।

## আরেকটি উদাহরণ

nightly suite এক মেশিনে অনেক সময় নেয়। পাশাপাশি চলা কয়েকটি **shard** এ ভাগ করলে সাহায্য হয়, তবে shard গুলো ভারসাম্যপূর্ণ হলে।
এই script টি পরের সবচেয়ে লম্বা টেস্টটি সবচেয়ে কম কাজ পাওয়া runner কে দেয়।

```python
durations = {  # seconds, measured on the last run
    "test_checkout": 240, "test_search": 60, "test_login": 45, "test_profile": 90,
    "test_reports": 200, "test_admin": 150, "test_cart": 120, "test_signup": 75,
}

def shard(tests, runners):
    shards = [[] for _ in range(runners)]
    totals = [0] * runners
    for name, seconds in sorted(tests.items(), key=lambda item: -item[1]):
        lightest = totals.index(min(totals))
        shards[lightest].append(name)
        totals[lightest] += seconds
    return shards, totals

print("one runner:", sum(durations.values()), "s")
for runners in (2, 4):
    shards, totals = shard(durations, runners)
    print(f"{runners} runners: wall time {max(totals)} s, loads {totals}")
for number, names in enumerate(shard(durations, 4)[0], start=1):
    print(f"shard {number}: {', '.join(names)}")
```

এখানে নতুন যা আছে:

* parallel job এর অপেক্ষার সময় ঠিক করে **সবচেয়ে ধীর shard**, গড় নয়।
* script টি প্রিন্ট করে `one runner: 980 s`, `2 runners: wall time 495 s, loads [495, 485]` এবং
  `4 runners: wall time 260 s, loads [240, 260, 225, 255]`, তারপর চারটি shard এর টেস্টগুলো।
* চারটি runner চারগুণ দ্রুত নয়: 980 / 4 = 245 s পেতে ভাগটি নিখুঁত হতে হতো।
* shard কেবল স্বাধীন টেস্টে কাজ করে। Playwright এ `--shard=1/4` ভেতরেই আছে, আর `pytest-xdist` `-n` দিয়ে pytest টেস্ট parallel
  এ চালায়।

## সাধারণ ভুলগুলো

* **সব জায়গায় সবকিছু চালানো।** 60 মিনিটের PR pipeline ডেভেলপারদের সেটি পাশ কাটাতে বাধ্য করে। suite গুলো স্তরে সাজান।
* **সমাধান হিসেবে retry।** এটি flakiness ও আসল অনিয়মিত বাগ লুকায়; retry হওয়া প্রতিটি টেস্ট track করুন।
* **হাতে সম্পাদিত shared test environment।** তখন অন্যের ডেটার কারণে টেস্ট ব্যর্থ হয়।
* **artifact না রাখা।** "CI তে ব্যর্থ, reproduce করা যাচ্ছে না" - রিপোর্ট ও trace ছাড়া আপনি শুধু আন্দাজ করছেন।
* **লাল build উপেক্ষা করা** ("ওটা তো সেই flaky টেস্ট") - ঠিকমতো quarantine করুন অথবা সেদিনই ঠিক করুন।
* **টেস্ট কোডে secret।** credential এর জন্য CI secret ব্যবহার করুন এবং কখনো প্রিন্ট করবেন না।

## নিজে চেষ্টা করুন

সহজ থেকে কঠিন, তিনটি ছোট অনুশীলন।

1. **ধাপ বাছুন।** lint, UI smoke টেস্ট এবং পূর্ণ cross-browser regression কোথায় থাকবে? *প্রত্যাশিত:* প্রতিটি pull request এ
   lint ও smoke, আর nightly পূর্ণ regression।
2. **সময়সূচি দিন।** প্রতিদিন ঢাকার সময় 03:00 এ একটি job চালু করার cron expression লিখুন। *প্রত্যাশিত:* `0 21 * * *`।
3. **আরও runner।** উপরের আরেকটি উদাহরণে `(2, 4)` এ `8` যোগ করুন। *প্রত্যাশিত:* `8 runners: wall time 240 s`, সবচেয়ে লম্বা
   টেস্টটির দৈর্ঘ্য।

pipeline ধীর হলে আগে মাপুন; প্রায়ই সবচেয়ে লম্বা একটি টেস্টই সীমা ঠিক করে দেয়।

## ছোট অ্যাসাইনমেন্ট

আপনার API test suite প্রজেক্টে একটি GitHub Actions workflow যোগ করুন: docker compose দিয়ে backend চালু করুন, JUnit XML ও HTML
রিপোর্ট সহ pytest চালান, এবং সেগুলো artifact হিসেবে upload করুন। একটি `smoke` marker যোগ করে pull request এ শুধু smoke টেস্ট
এবং nightly সব টেস্ট চালান। তারপর ইচ্ছা করে একটি টেস্টকে flaky বানান (random failure), workflow টি কয়েকবার চালান এবং ফলাফলের
উপর flaky শনাক্ত করার script টি ব্যবহার করুন।

## সারসংক্ষেপ

* গতি অনুযায়ী টেস্ট স্তরে সাজান: প্রতিটি PR এ unit/API/smoke, nightly ও release এর আগে পূর্ণ regression।
* pipeline এর লাগে পুনরুৎপাদনযোগ্য environment, নিজের তৈরি টেস্ট ডেটা এবং artifact হিসেবে upload করা রিপোর্ট।
* quality gate ও branch protection টেস্টের ফলাফলকে বাধ্যতামূলক সিদ্ধান্তে রূপ দেয়।
* ইতিহাস থেকে flaky টেস্ট ধরুন, দৃশ্যমানভাবে quarantine করুন, মূল কারণ ঠিক করুন - retry দিয়ে লুকাবেন না।
