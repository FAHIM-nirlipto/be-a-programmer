---
title: "GitHub Actions দিয়ে CI/CD"
objectives:
  - continuous integration, continuous delivery ও continuous deployment ব্যাখ্যা করা।
  - একটি GitHub Actions workflow পড়া ও লেখা - trigger, job, step, runner।
  - caching ও job dependency ব্যবহার করে একটি full stack প্রজেক্ট install, lint, test ও build করে এমন pipeline বানানো।
  - secret নিরাপদে সামলানো এবং required check দিয়ে main branch রক্ষা করা।
quiz:
  - question: continuous integration (CI) কী?
    options:
      - "প্রতি ঘণ্টায় production এ deploy করা"
      - "push বা প্রস্তাব করা প্রতিটি পরিবর্তন স্বয়ংক্রিয়ভাবে build ও test করা, যাতে কয়েক মিনিটের মধ্যে সমস্যা ধরা পড়ে"
      - "মাসে একবার সব branch merge করা"
      - "দলবদ্ধ হয়ে কোড লেখা"
    explanation: CI প্রতিটি push ও pull request এ build ও test চালায়। delivery ও deployment এর উপরেই গড়ে ওঠে।
  - question: "একটি workflow এ `deploy` job এ `needs: [test, build]` আছে। এটি কখন চলে?"
    options:
      - "test ও build এর সাথে সমান্তরালে"
      - "test ও build দুটোই সফলভাবে শেষ হওয়ার পরেই"
      - "test এর আগে"
      - "শুধু শুক্রবারে"
    explanation: needs একটি নির্ভরতা তৈরি করে। needs ছাড়া job গুলো ডিফল্টভাবে সমান্তরালে চলে।
  - question: deploy এর সময় ব্যবহৃত একটি API key কোথায় রাখা উচিত?
    options:
      - "workflow YAML ফাইলে"
      - "repository বা environment secret এ, secrets.NAME হিসেবে ব্যবহার করে"
      - "README তে"
      - "package.json এ"
    explanation: secret encrypt করা থাকে, log এ mask হয় এবং কখনো commit হয় না। YAML এর যেকোনো কিছু read access থাকা সবাই দেখতে পায়।
  - question: একটি matrix প্রতিটি সমন্বয়ের জন্য একটি করে job চালায়। এটি কয়টি job তৈরি করে?
    explanation: প্রতিটি node ভার্সন প্রতিটি OS এর সাথে মেলানো হয় - 3 x 2 = 6টি job।
  - question: একটি deploy job এ event ও branch এর উপর শর্ত আছে। এটি কী প্রিন্ট করে?
    explanation: দুটি শর্তই পূরণ হতে হবে। pull request কখনো deploy করে না, অন্য branch এ push ও করে না।
  - question: একটি job build artifact ডাউনলোড করে তারপর repository তে থাকা `./deploy.sh` চালায়। job টি "No such file or directory" দিয়ে ব্যর্থ হলো। কেন?
    options:
      - "artifact shell script মুছে ফেলে"
      - "প্রতিটি job একটি নতুন runner এ শুরু হয়, তাই script চালানোর আগে এই job কে repository checkout করতে হবে"
      - "needs: শুধু YAML ফাইল কপি করে"
      - "ubuntu-latest এ shell script চলে না"
    explanation: job গুলো filesystem ভাগ করে না। ফাইল আসে শুধু actions/checkout, artifact বা cache এর মাধ্যমে।
exercise:
  prompt: >
    একটি pipeline এর status "success" হয় কেবল যদি প্রতিটি job সফল হয়, কোনো job ব্যর্থ হলে "failure", নাহলে "running"।
    `pipelineStatus(jobs)` সম্পূর্ণ করুন এবং তিনটি pipeline এর status প্রিন্ট করুন।
  hint: "const states = Object.values(jobs); আগে states.includes('failure') যাচাই করুন, তারপর states.every(s => s === 'success')।"
---

## কেন এটা গুরুত্বপূর্ণ

"আমার মেশিনে তো চলে" হলো software এর সবচেয়ে ব্যয়বহুল বাক্য। automation না থাকলে কেউ টেস্ট চালাতে ভুলে যায়, ভাঙা build main branch এ
পৌঁছে যায়, আর পুরো টিমের একটি বিকেল নষ্ট হয়। **CI/CD** একটি মেশিনকে দিয়ে প্রতিটি পরিবর্তনে একই যাচাই চালায় এবং প্রতিবার একইভাবে
ফলাফল পাঠায়। আপনার portfolio র জন্য, repository তে একটি সবুজ CI badge reviewer কে এক নজরেই জানায় যে প্রজেক্টটি build হয় এবং টেস্ট
পাস করে। চাকরিতে, pipeline সেটআপ করা এমন একটি দক্ষতা যা টিম junior দের কাছেও আশা করে।

## সহজ ব্যাখ্যা

* **Continuous Integration (CI)** - প্রতিটি push ও pull request স্বয়ংক্রিয়ভাবে build ও test হয়। কিছু ব্যর্থ হলে লেখক কয়েক মিনিটের
  মধ্যেই জানতে পারেন, যখন পরিবর্তনটি মাথায় তাজা।
* **Continuous Delivery** - CI পাস করা প্রতিটি পরিবর্তন একটি release artifact (একটি build, একটি Docker image) তৈরি করে, যা এক ক্লিকে
  deploy করা *যেতে পারে*।
* **Continuous Deployment** - পাস করা পরিবর্তন কোনো manual ক্লিক ছাড়াই স্বয়ংক্রিয়ভাবে deploy হয়।

**GitHub Actions** হলো GitHub এর নিজস্ব CI/CD। আপনি `.github/workflows/` এর ভেতরে একটি YAML ফাইলে একটি **workflow** বর্ণনা করেন।
শব্দগুলো:

```text
 workflow (.github/workflows/ci.yml)
   on:        trigger    - push, pull_request, schedule, workflow_dispatch (manual বাটন)
   jobs:      ডিফল্টভাবে সমান্তরালে (PARALLEL) চলে, প্রতিটি একটি নতুন virtual machine (runner) এ
     test:    runs-on: ubuntu-latest
       steps: ক্রম মেনে (ORDER) চলে; প্রতিটি একটি shell কমান্ড (run:) বা পুনঃব্যবহারযোগ্য action (uses:)
     deploy:  needs: [test]   <- test সফল হওয়া পর্যন্ত অপেক্ষা করে
```

প্রতিটি job একটি পরিষ্কার মেশিনে শুরু হয়, তাই তাকে নিজেই কোড checkout ও dependency install করতে হয়। **Caching** (npm, Maven, pip এর জন্য)
বারবার install দ্রুত করে। **Secret** (token, password) repository settings এ encrypt করে রাখা হয় এবং `${{ secrets.NAME }}` হিসেবে পড়া
হয়; log এ এগুলো mask করা থাকে। **Branch protection** pull request merge করার আগে CI check পাস করা বাধ্যতামূলক করতে পারে - `main` কে
আসলে সবুজ রাখে এটিই।

## বাস্তব জীবনের উপমা

CI হলো একটি garment কারখানার সেলাই লাইনের শেষের quality control station। প্রতিটি শার্ট যাচাই হয় - সেলাই, মাপ, বোতাম - স্বয়ংক্রিয়ভাবে,
শুধু supervisor এর মনে পড়লে নয়। ত্রুটিপূর্ণ শার্ট station এই ধরা পড়ে, অন্য দেশের কোনো গ্রাহকের হাতে নয়। continuous delivery হলো
অনুমোদিত প্রতিটি শার্ট ভাঁজ করে, label লাগিয়ে, বাক্সে ভরে রাখা, যাতে অর্ডার আসামাত্র পাঠানো যায়। `needs:` keyword হলো সেই নিয়ম যে
পরিদর্শনে পাস করার আগে কিছুই বাক্সে যাবে না।

## কোড উদাহরণ

`frontend/` এ React frontend এবং `backend/` এ Node বা Java backend সহ একটি full stack repository র CI workflow (YAML হলো configuration,
তাই এখানে চালানো যায় না):

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  frontend:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: frontend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
          cache-dependency-path: frontend/package-lock.json
      - run: npm ci                 # exact install from the lock file
      - run: npm run lint
      - run: npm test -- --run      # vitest in CI mode
      - run: npm run build
      - uses: actions/upload-artifact@v4
        with:
          name: frontend-dist
          path: frontend/dist

  backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
          cache: maven
      - run: mvn -B verify
        working-directory: backend

  deploy:
    needs: [frontend, backend]
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4   # a fresh runner has no files, and deploy.sh lives in the repository
      - uses: actions/download-artifact@v4
        with:
          name: frontend-dist
          path: dist
      - run: ./deploy.sh dist
        env:
          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
```

আর CI সিস্টেম কোন কোন job শুরু হতে পারবে তা কীভাবে ঠিক করে তার একটি ছোট চালানোর যোগ্য মডেল - `needs:` এর সেই একই logic:

```javascript
const jobs = { lint: [], unit: [], build: ["lint", "unit"], e2e: ["build"], deploy: ["build", "e2e"] };
const done = new Set();
let wave = 1;
while (done.size < Object.keys(jobs).length) {
  const ready = Object.keys(jobs).filter(j => !done.has(j) && jobs[j].every(d => done.has(d)));
  console.log(`wave ${wave++}: ${ready.join(", ")}`);
  ready.forEach(j => done.add(j));
}
```

## ধাপে ধাপে বিশ্লেষণ

1. `on:` `main` এ push এবং প্রতিটি pull request এ workflow চালায়, তাই সমস্যা দেখা দেয় merge এর *আগেই*।
2. `frontend` ও `backend` job এ `needs` নেই, তাই এরা আলাদা নতুন runner এ সমান্তরালে চলে।
3. `actions/checkout` কোড আনে; `setup-node`/`setup-java` dependency caching সহ নির্দিষ্ট ভার্সন ইনস্টল করে।
4. `npm ci` ঠিক সেটাই install করে যা `package-lock.json` এ লেখা - `npm install` এর মতো নয়, পুনরুৎপাদনযোগ্য।
5. lint, test ও build ক্রম মেনে চলে; প্রথম ব্যর্থ step job টি থামিয়ে লাল করে দেয়।
6. তৈরি frontend টি **artifact** হিসেবে আপলোড হয়, যাতে পরের job হুবহু একই ফাইল ব্যবহার করতে পারে।
7. `deploy` এর দুটি job ই দরকার, এবং এর `if:` একে `main` এ push এ সীমাবদ্ধ রাখে - pull request কখনো deploy করে না। এটি নতুন runner এ
   চলে, তাই আগে `actions/checkout` করে `deploy.sh` আনে, তারপর artifact ডাউনলোড করে।
8. `environment: production` manual অনুমোদন বাধ্যতামূলক করতে পারে, আর deploy token আসে secret থেকে, কখনো ফাইল থেকে নয়।
9. JavaScript মডেলটি দেখায় `needs` কীভাবে "wave" তৈরি করে: যাদের সব dependency শেষ, সেই job গুলো একসাথে শুরু হয়।

## আরেকটি উদাহরণ

wave মডেলটি ধরে নিয়েছিল প্রতিটি job সফল হয়। আসল pipeline কে **ব্যর্থতার পরে** কী হবে তাও ঠিক করতে হয়: ব্যর্থ job এর উপর নির্ভরশীল job
গুলো skip হয়, আর সম্পর্কহীন job গুলো তবুও চলে।

```javascript
function runPipeline(jobs, failing, event) {
  const result = {};
  let progress = true;
  while (progress) {
    progress = false;
    for (const [name, job] of Object.entries(jobs)) {
      if (result[name] || !job.needs.every(dep => result[dep])) continue;
      const blocked = job.needs.some(dep => result[dep] !== "success");
      const excluded = job.onlyOn && job.onlyOn !== event;
      if (blocked || excluded) result[name] = "skipped";
      else result[name] = failing.includes(name) ? "failure" : "success";
      progress = true;
    }
  }
  return result;
}

const jobs = {
  lint: { needs: [] },
  unit: { needs: [] },
  build: { needs: ["lint", "unit"] },
  docs: { needs: ["lint"] },
  deploy: { needs: ["build"], onlyOn: "push" },
};

const show = result => console.log(Object.entries(result).map(([k, v]) => `${k}=${v}`).join(" "));

show(runPipeline(jobs, [], "push"));
show(runPipeline(jobs, ["unit"], "push"));
show(runPipeline(jobs, [], "pull_request"));
```

এখানে নতুন যা আছে:

* একটি job `needs` এর সবকিছুর **ফলাফল** আসা পর্যন্ত অপেক্ষা করে, তারপর চলে কেবল যদি প্রতিটি ফলাফল `success` হয়।
* skip ছড়িয়ে পড়ে: `unit` ব্যর্থ হলে `build` skip হয়, আর তাই `deploy` ও skip হয়।
* `docs` `unit` এর উপর নির্ভর করে না, তাই সেটি তবুও সফল হয় এবং লেখক একবার চালিয়েই বেশি তথ্য পান।
* `onlyOn` এখানে `if:` এর ভূমিকা পালন করে: pull request এ সবকিছু যাচাই হয়, কিন্তু কিছুই deploy হয় না।
* আউটপুট লাইনগুলো হলো `lint=success unit=success build=success docs=success deploy=success`, তারপর
  `lint=success unit=failure build=skipped docs=success deploy=skipped`, তারপর
  `lint=success unit=success build=success docs=success deploy=skipped`।

## সাধারণ ভুলগুলো

* **YAML বা কোডে secret রাখা।** একবার commit হলে ধরে নিন secret ফাঁস হয়ে গেছে এবং rotate করুন।
* **`npm ci` এর বদলে `npm install`** - আপনি local এ যা টেস্ট করেছেন CI তার চেয়ে ভিন্ন ভার্সন install করতে পারে।
* **branch protection না থাকা।** যে CI ব্যর্থ হলেও চলে, সেটি কেবল সাজসজ্জা; check বাধ্যতামূলক করুন।
* **flaky test কে re-run দিয়ে উপেক্ষা করা।** ঠিক করুন বা আলাদা (quarantine) করুন; নাহলে মানুষ লাল build বিশ্বাস করা ছেড়ে দেয়।
* **ধীর pipeline।** dependency cache করুন, স্বাধীন job সমান্তরালে চালান, আর end-to-end test গুলো লক্ষ্যভেদী রাখুন।
* **pull request থেকে** বা যেকোনো branch থেকে deploy করা। deployment কে `main` এ সীমাবদ্ধ করুন (ভালো হয় একটি tag বা অনুমোদন সহ)।
* `node-version: latest` এর মতো **অনির্দিষ্ট ভার্সন**; ভার্সন pin করুন যাতে build পুনরুৎপাদনযোগ্য হয়।

## নিজে চেষ্টা করুন

দুটি pipeline মডেল ব্যবহার করুন।

1. **আরও একটি job।** wave মডেলে `security: []` যোগ করুন এবং `deploy` কে সেটিও দরকার করান। *প্রত্যাশিত:* `security` দেখা দেয় wave 1 এ, আর
   `deploy` আগের মতোই wave 4 এ।
2. **শুরুতেই ব্যর্থতা।** দ্বিতীয় মডেলে push এ `lint` ব্যর্থ করান। *প্রত্যাশিত:* `unit` সফল, আর `build`, `docs` ও `deploy` সবই `skipped`।
3. **একটি status লাইন।** `skipped` কীভাবে গোনা হবে তা ঠিক করে, দ্বিতীয় মডেলের প্রতিটি ফলাফল exercise এর `pipelineStatus` এ পাঠান।
   *প্রত্যাশিত:* `unit` ব্যর্থ হওয়া রানটি দেয় `failure`, আর কোনো ব্যর্থতা ছাড়া pull request দেয় `success`।

আসল কোনো pipeline লাল হলে কিছু বদলানোর আগে **প্রথম** ব্যর্থ step টি খুলুন এবং error থেকে উপরের দিকে পড়ুন।

## ছোট অ্যাসাইনমেন্ট

আপনার একটি repository তে `.github/workflows/ci.yml` যোগ করুন। প্রতিটি push ও pull request এ এটি যেন install, lint, test ও build করে। ইচ্ছা করে
ব্যর্থ একটি টেস্ট সহ pull request খুলে নিশ্চিত করুন check টি লাল হয়, তারপর ঠিক করুন। README তে workflow status badge যোগ করুন এবং `main` এ
check টি বাধ্যতামূলক করে branch protection চালু করুন। বোনাস: Node 22 ও 24 তে টেস্ট করে এমন একটি matrix যোগ করুন।

## সারসংক্ষেপ

* CI প্রতিটি পরিবর্তন স্বয়ংক্রিয়ভাবে টেস্ট করে; delivery পাস করা প্রতিটি build কে release এর যোগ্য রাখে; deployment সেটি পাঠায়।
* GitHub Actions workflow থাকে `.github/workflows/*.yml` এ, trigger, সমান্তরাল job ও ক্রমানুসারী step সহ।
* `needs:` job এর ক্রম ঠিক করে, caching গতি বাড়ায়, artifact job গুলোর মধ্যে ফাইল পাঠায়।
* secret রাখুন GitHub secrets এ, টুলের ভার্সন pin করুন এবং required check দিয়ে `main` রক্ষা করুন।
