---
title: "Production এ চালানো: health check, zero-downtime release, rollback এবং log"
objectives:
  - liveness ও readiness health check এবং load balancer সেগুলো দিয়ে কী করে তা ব্যাখ্যা করা।
  - rolling, blue-green ও canary release তুলনা করা এবং প্রতিটি কীভাবে downtime এড়ায় তা বোঝা।
  - versioned artifact ও backward-compatible database migration দিয়ে rollback এর পরিকল্পনা করা।
  - stdout এ structured log লেখা এবং তা দিয়ে production এর সমস্যা তদন্ত করা।
quiz:
  - question: "অ্যাপের process চলছে, কিন্তু তার database connection pool এখনো চালু হচ্ছে। কোন check টি ব্যর্থ হওয়া উচিত?"
    options:
      - "Liveness - process টি restart করা"
      - "Readiness - রিকোয়েস্ট সামলাতে পারার আগ পর্যন্ত instance টিকে load balancer এর বাইরে রাখা"
      - "দুটোই, এবং সার্ভার মুছে ফেলা"
      - "কোনোটিই না - process তো চলছেই"
    explanation: Readiness উত্তর দেয় "আমি কি এখন traffic নিতে পারি?"। Liveness উত্তর দেয় "আমি কি মেরামতের অযোগ্যভাবে আটকে গেছি?"। ডেটাবেস ধীর বলে অ্যাপ restart করলে অবস্থা শুধু খারাপই হয়।
  - question: blue-green deployment কী?
    options:
      - "frontend এ দুটি রঙের theme"
      - "পুরোনোটির (blue) পাশে নতুন ভার্সন (green) চালিয়ে একবারে সব traffic সরিয়ে দেওয়া, আর সাথে সাথে ফিরে যাওয়ার জন্য পুরোনোটি প্রস্তুত রাখা"
      - "শুধু সপ্তাহের কর্মদিবসে deploy করা"
      - "1% ব্যবহারকারীকে নতুন ভার্সনে পাঠানো"
    explanation: router কে আবার blue তে ফিরিয়ে দেওয়াই rollback। আগে অল্প অংশের traffic পাঠানোকে বলে canary release।
  - question: version কে স্ট্রিং হিসেবে তুলনা করা বিপজ্জনক কেন? এটি কী প্রিন্ট করে?
    explanation: sort() অক্ষর ধরে ধরে টেক্সট তুলনা করে, আর "1" সাজানোয় "2" ও "9" এর আগে আসে। এভাবে তুলনা করা deploy script ভাববে 1.9.0, 1.10.0 এর চেয়ে নতুন।
  - question: ভার্সন 2.0 একটি migration এ ডেটাবেস কলাম `name` এর নাম বদলে `full_name` করে। rolling deploy এ কী সমস্যা হয়?
    options:
      - "কিছুই না"
      - "rollout চলার সময় তখনও চালু থাকা পুরোনো instance গুলো `name` কুয়েরি করে, যা আর নেই, আর 1.x এ rollback ও ভেঙে যায়"
      - "migration দ্রুত চলে"
      - "শুধু frontend ভাঙে"
    explanation: rolling deploy এর সময় পুরোনো ও নতুন কোড একই ডেটাবেসের বিপরীতে একসাথে চলে। expand-and-contract ব্যবহার করুন - নতুন কলাম যোগ করুন, deploy করুন, backfill করুন, আর পরের release এ পুরোনো কলাম ফেলুন।
  - question: container এ চলা backend এর log কোথায় লেখা উচিত?
    options:
      - "container এর ভেতরের একটি ফাইলে"
      - "standard output এ, প্রতি ঘটনায় একটি structured (যেমন JSON) লাইন, এবং platform কে সেগুলো সংগ্রহ করতে দেওয়া"
      - "ডেটাবেসে"
      - "কোথাও না, log অ্যাপকে ধীর করে"
    explanation: container প্রায়ই বদলে ফেলা হয় এবং তাদের ফাইল হারিয়ে যায়। platform stdout সংগ্রহ করে এমন log সিস্টেমে পাঠায় যেখানে JSON field ধরে খোঁজা যায়।
  - question: একটি release script error rate হিসাব করে। এটি কী প্রিন্ট করে?
    explanation: শুধু 500 ও 503 হলো server error। 404 সাধারণত client এর ভুল, তাই গোনা হয় না। 8 টির মধ্যে 2 হলো 25.0%।
  - question: release এর পর ডেটাবেস দুই মিনিট ধীর হয়ে গেল। liveness check ডেটাবেসে কুয়েরি করে। সম্ভাব্য ফল কী?
    options:
      - "কিছুই না, check টি শুধু তথ্যের জন্য"
      - "সব instance কে মৃত ধরে একসাথে restart করা হয়, ফলে ধীরগতি পরিণত হয় outage এ"
      - "ডেটাবেস দ্রুত হয়ে যায়"
      - "শুধু নতুন ভার্সনটি rollback হয়"
    explanation: সব instance একই ডেটাবেস ব্যবহার করে, তাই একসাথে সবার liveness ব্যর্থ হয়। dependency যাচাই readiness এ রাখুন, আর liveness হোক শুধু process নিয়ে।
exercise:
  prompt: >
    log সিস্টেম আপনাকে কাঁচা লাইন দেয়। শুধু `error` ঘটনাগুলো `<time> [<requestId>] <msg>` আকারে প্রিন্ট করুন, বৈধ JSON নয় এমন
    লাইন ক্র্যাশ না করে বাদ দিন, এবং শেষে `<errors> errors, <bad> unparseable line(s)` লাইনটি প্রিন্ট করুন।
  hint: "JSON.parse কে try/catch দিয়ে মুড়ে ব্যর্থতা গুনুন; বাদ দিতে `continue` ব্যবহার করুন। শুধু event.level === 'error' হলে প্রিন্ট করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

ভার্সন 1 অনলাইনে আনা সহজ অংশ। আসল কাজ শুরু হয় ভার্সন 2 থেকে: সপ্তাহে কয়েকবার পরিবর্তন পাঠানো site **বন্ধ না করে**, release
ভাঙলে দ্রুত টের পাওয়া, কয়েক মিনিটে শেষ ভালো ভার্সনে ফিরে যাওয়া, আর শুধু log দেখে কিছু *কেন* ব্যর্থ হলো তা বের করা, কারণ
production এ debugger লাগানো যায় না। একজন developer কতটা পরিণত তা টিম বিচার করে তাঁর release গুলো কতটা একঘেয়ে তা দিয়ে - আর
একঘেয়ে হওয়াটাই লক্ষ্য।

## সহজ ব্যাখ্যা

**Health check।** একটি load balancer বা orchestrator (Nginx upstream, AWS ALB, Kubernetes, Docker Swarm) কয়েক সেকেন্ড পরপর
আপনার অ্যাপের প্রতিটি instance কে HTTP তে একটি প্রশ্ন করে:

* **Liveness** - "process টি কি বেঁচে আছে, নাকি আটকে গেছে?" কয়েকবার ব্যর্থ হলে platform instance টি *restart* করে। এটি সরল রাখুন:
  ডেটাবেস যাচাই করা উচিত নয়।
* **Readiness** - "আপনি কি এই মুহূর্তে traffic নিতে পারেন?" এটি যাচাই করে একটি রিকোয়েস্টের যা লাগে (ডেটাবেসে পৌঁছানো যায়, cache
  গরম, migration শেষ)। ব্যর্থ হলে instance টি *rotation থেকে সরানো* হয়, কিন্তু চালু থাকে।

Spring Boot Actuator `/actuator/health/liveness` ও `/actuator/health/readiness` দেয়; Django তে আপনি একটি ছোট view লেখেন (অথবা
`django-health-check` এর মতো প্যাকেজ ব্যবহার করেন)।

**Zero-downtime release এর কৌশল:**

```text
 rolling     একটি (বা কয়েকটি) করে instance বদলানো; পরেরটি ছোঁয়ার আগে প্রতিটিকে readiness পাস করতে হয়
             [v1 v1 v1] -> [v2 v1 v1] -> [v2 v2 v1] -> [v2 v2 v2]

 blue-green  পুরোনোটির (blue) পাশে পুরো নতুন সেট (green) চালু করা, টেস্ট করা, তারপর এক ধাপে router সরানো
             router --> blue(v1)        router --> green(v2)     (সাথে সাথে ফেরার জন্য blue চালু থাকে)

 canary      অল্প অংশের traffic v2 তে পাঠানো, error rate ও latency দেখা, তারপর ধাপে ধাপে বাড়ানো
             95% --> v1, 5% --> v2  ...  0% --> v1, 100% --> v2
```

**Rollback** মানে আগের *artifact* এ ফিরে যাওয়া, যা সম্ভব কেবল যদি artifact গুলো versioned ও সংরক্ষিত থাকে (tag করা Docker image,
registry তে jar) এবং ডেটাবেস তখনও পুরোনো কোডের সাথে মানানসই থাকে।

**Log** হলো অ্যাপের flight recorder। প্রতি ঘটনায় একটি লাইন **stdout** এ লিখুন, JSON আকারে, সাথে level, timestamp এবং একটি
**request id** যা রিকোয়েস্টটির সাথে প্রতিটি service এ যায়, যাতে একবার খুঁজলেই পুরো গল্প পাওয়া যায়।

## বাস্তব জীবনের উপমা

বাস সার্ভিস চালু রেখে পুরো বহরের টায়ার বদলানো: কখনো সব বাস একসাথে রাস্তা থেকে তোলেন না (rolling), আর প্রতিটি মেরামত করা বাস
যাত্রী নেওয়ার আগে ডিপোতে test drive করা হয় (readiness)। নতুন ব্র্যান্ডের টায়ার বারবার পাংচার হলে, পুরোনো টায়ারগুলো store room এ
রেখে দিয়েছেন বলে আবার লাগিয়ে নেন (rollback)। আর প্রতি লাইনে টিকিট নম্বর সহ conductor এর টিকিট খাতা থেকেই পরে বের করেন কোন trip
এ সমস্যা ছিল।

## কোড উদাহরণ

rolling deployment এর একটি চালানোর যোগ্য মডেল, যা readiness মানে এবং নিজে থেকেই rollback করে:

```javascript
function rollingDeploy(instances, newVersion, isReady) {
  const log = [];
  const previous = instances.map(i => i.version);
  for (let i = 0; i < instances.length; i++) {
    const inst = instances[i];
    log.push(`drain ${inst.name} (stop sending it new requests)`);
    inst.version = newVersion;
    if (!isReady(inst)) {
      log.push(`${inst.name} not ready on ${newVersion} -> ROLLBACK`);
      for (let j = 0; j <= i; j++) instances[j].version = previous[j];
      log.push(`all instances back on ${previous[0]}`);
      return log;
    }
    log.push(`${inst.name} ready on ${newVersion}, back in rotation`);
  }
  log.push(`deployed ${newVersion} to ${instances.length} instances`);
  return log;
}

const fleet = () => ["app-1", "app-2", "app-3"].map(name => ({ name, version: "1.3.0" }));

console.log(rollingDeploy(fleet(), "1.4.0", () => true).join("\n"));
console.log("---");
// 1.4.1 has a bug that only shows up on app-2 (say, a missing environment variable there)
console.log(rollingDeploy(fleet(), "1.4.1", inst => inst.name !== "app-2").join("\n"));
```

production এর গাঁথুনিগুলো দেখতে এরকম (framework configuration, এখানে চালানো যায় না):

```yaml norun
# Spring Boot application.yml - separate liveness and readiness groups, graceful shutdown
management:
  endpoint:
    health:
      probes:
        enabled: true          # /actuator/health/liveness and /actuator/health/readiness
server:
  shutdown: graceful           # finish in-flight requests before stopping
spring:
  lifecycle:
    timeout-per-shutdown-phase: 20s
```

```json norun
{"time":"2026-12-03T10:00:02Z","level":"ERROR","requestId":"b7f3","userId":42,"path":"/api/orders","status":500,"msg":"db timeout after 5000ms"}
```

## ধাপে ধাপে বিশ্লেষণ

1. মডেলটি কিছু ছোঁয়ার আগে প্রতিটি instance এর `previous` ভার্সন মনে রাখে - সেটাই rollback এর পরিকল্পনা।
2. **Draining** instance এ নতুন রিকোয়েস্ট পাঠানো বন্ধ করে এবং চলমানগুলো শেষ হতে দেয়। এটি না থাকলে ব্যবহারকারীরা রিকোয়েস্টের
   মাঝপথে connection error পান। `server.shutdown: graceful` হলো একই ধারণার অ্যাপের দিকের অংশ।
3. নতুন ভার্সন ইনস্টল হয় এবং লুপ এগোনোর আগে **readiness** পাস করতে হয়। দ্বিতীয় রানে app-2 কখনো ready হয় না, তাই মাত্র দুটি
   instance ছোঁয়ার পর rollout থেমে যায় এবং দুটি পুরোনো ভার্সনেই থাকে - বেশিরভাগ ব্যবহারকারী টেরই পাননি।
4. rollback সংরক্ষিত ভার্সন ফিরিয়ে আনে। বাস্তবে এর মানে আগের image tag বা jar আবার deploy করা, আর এজন্যই কখনো `latest` deploy করবেন
   না এবং আগের artifact মুছবেন না।
5. JSON log লাইনটির field গুলো log সিস্টেম index করতে পারে: `requestId:"b7f3"` খুঁজে ওই রিকোয়েস্টের সব লাইন দেখতে পারেন, বা release
   এর পর প্রতি মিনিটে `status:500` এর graph আঁকতে পারেন।
6. deploy কমান্ড শেষ হলেই release শেষ হয় না। কয়েক মিনিট error rate, latency ও log দেখুন; canary ও blue-green release তখনই সিদ্ধান্ত
   নেয় এগোবে নাকি ফিরে যাবে।

## আরেকটি উদাহরণ

প্রথম মডেলটি readiness দেখত। কিছু বাগ readiness পাস করে যায় এবং শুধু **আসল traffic** এ ধরা দেয়। canary release নতুন ভার্সনে অল্প
traffic পাঠায় এবং আরও এগোনোর আগে তার সংখ্যাগুলো পুরোনোটির সাথে তুলনা করে।

```javascript
const errorRate = stats => stats.errors / stats.requests;

function judge(stable, canary) {
  if (canary.requests < 100) return "wait: not enough traffic";
  if (errorRate(canary) > errorRate(stable) + 0.01) return "rollback: more errors";
  if (canary.p95ms > stable.p95ms * 1.5) return "rollback: too slow";
  return "promote";
}

function canaryRelease(stable, measurements) {
  const steps = [5, 25, 50, 100];
  for (let i = 0; i < steps.length; i++) {
    const canary = measurements[i];
    const verdict = judge(stable, canary);
    console.log(`${steps[i]}% canary -> ${verdict}`);
    if (verdict !== "promote") return "stayed on old version";
  }
  return "new version is live";
}

const stable = { requests: 20000, errors: 40, p95ms: 200 };

console.log(canaryRelease(stable, [
  { requests: 500, errors: 1, p95ms: 210 },
  { requests: 2500, errors: 6, p95ms: 220 },
  { requests: 5000, errors: 190, p95ms: 230 },
]));
console.log(judge(stable, { requests: 30, errors: 0, p95ms: 100 }));
console.log(judge(stable, { requests: 900, errors: 2, p95ms: 650 }));
```

এখানে নতুন যা আছে:

* সিদ্ধান্তটি পুরোনো ভার্সনের **সাপেক্ষে**। স্থির কোনো সীমা থাকলে আগে থেকেই থাকা সমস্যার দায়ও release এর উপর পড়ত।
* **p95** latency হলো যে সময়ের মধ্যে 95% রিকোয়েস্ট শেষ হয়। গড় যে ধীর রিকোয়েস্টগুলো লুকিয়ে ফেলে, এটি সেগুলো ধরে।
* ন্যূনতম sample size একটি ভাগ্যবান বা দুর্ভাগা রিকোয়েস্টকে release এর ভাগ্য নির্ধারণ করতে দেয় না।
* তৃতীয় ধাপে 5000 রিকোয়েস্টে 190টি error (0.2% এর বিপরীতে 3.8%), তাই 50% এ এসে থেমে যায় এবং ব্যবহারকারীদের ফিরিয়ে আনা হয়।
* আউটপুট হলো `5% canary -> promote`, `25% canary -> promote`, `50% canary -> rollback: more errors`,
  `stayed on old version`, `wait: not enough traffic` এবং `rollback: too slow`।

## সাধারণ ভুলগুলো

* **ডেটাবেস কল করে এমন liveness check।** ডেটাবেস হোঁচট খেলেই সব instance একসাথে restart হয় এবং ছোট outage বড় হয়ে যায়।
* **সবসময় 200 দেয় এমন health endpoint।** load balancer তখন ভাঙা instance এ traffic পাঠায়।
* **এক ধাপে ডেটাবেসের ভাঙনধরানো পরিবর্তন।** পুরোনো কোড চলা অবস্থায় কলাম rename বা drop করা। expand-and-contract migration ব্যবহার
  করুন, যাতে পুরোনো ও নতুন দুই ভার্সনই একটি release জুড়ে কাজ করে।
* **`latest` deploy করা** বা পুরোনো artifact overwrite করা - তখন ফিরে যাওয়ার কিছু থাকে না।
* **গদ্য আকারের, প্রসঙ্গহীন log**: request id, user, path বা কারণ ছাড়া শুধু `Error occurred`।
* password, token বা পুরো কার্ড নম্বরের মতো **secret বা ব্যক্তিগত ডেটা log করা**।
* script এ **version কে টেক্সট হিসেবে তুলনা করা** - "1.10.0" সাজানোয় "1.9.0" এর আগে আসে।

## নিজে চেষ্টা করুন

দুটি মডেল বদলে রান করুন।

1. **আরও একটি instance।** `rollingDeploy` এর `fleet` এ চতুর্থ instance `app-4` যোগ করুন। *প্রত্যাশিত:* সফল রানটি শেষ হয়
   `deployed 1.4.0 to 4 instances` দিয়ে।
2. **সঠিক version sort।** ডটের মাঝের সংখ্যাগুলো তুলনা করে `["1.10.0", "1.9.0", "1.2.0"]` সাজান। *প্রত্যাশিত:* `1.2.0 1.9.0 1.10.0`।
3. **কড়া বিচারক।** `judge` বদলান যাতে p95 10% এর বেশি বাড়লেই `"rollback: too slow"` দেয়, এবং canary আবার চালান।
   *প্রত্যাশিত:* 25% ধাপটি তবুও promote হয় (220 হলো 200 এর ঠিক 10% উপরে), আর 50% ধাপটি তবুও বেশি error জানায়, কারণ error আগে যাচাই
   হয়।

release এর **আগেই** rollback এর সীমা ঠিক করে রাখুন। চাপের মুখে যেকোনো খারাপ সংখ্যাকে ব্যাখ্যা দিয়ে উড়িয়ে দেওয়া সহজ।

## ছোট অ্যাসাইনমেন্ট

আপনার একটি backend এর জন্য: ডেটাবেস যাচাই করে এমন একটি readiness endpoint এবং যাচাই করে না এমন একটি liveness endpoint যোগ করুন
(Spring Boot এ Actuator probe, Django তে একটি ছোট view)। logging কে প্রতি রিকোয়েস্টে request id সহ এক লাইন JSON এ বদলান
(Spring Boot 3.4+ এ Logback এর structured logging, অথবা `python-json-logger`)। তারপর একটি ছোট `RELEASE.md` checklist লিখুন:
কীভাবে deploy করবেন, পরের পাঁচ মিনিট কী কী দেখবেন, এবং আগের ভার্সনে rollback করার হুবহু কমান্ড।

## সারসংক্ষেপ

* **Liveness** আটকে যাওয়া process restart করে; **readiness** এখনো প্রস্তুত নয় এমন instance কে rotation এর বাইরে রাখে।
* rolling, blue-green ও canary release কখনো একসাথে সব না বদলে downtime এড়ায়।
* rollback এর জন্য দরকার versioned ও সংরক্ষিত artifact এবং backward-compatible database migration।
* request id সহ structured JSON log stdout এ লিখুন, secret কখনো নয়; প্রতিটি release এর পর metric ও log দেখুন।
* এরপর: **Docker** দিয়ে অ্যাপ ও তার environment কে একটি container image এ প্যাক করা।
