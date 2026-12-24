---
title: "Model Deployment: fit করা pipeline থেকে নিরাপদ release"
objectives:
  - joblib বা skops দিয়ে fit করা pipeline-কে pin করা library version ও checksum সহ versioned artifact হিসেবে save করা।
  - batch ও online inference-এর মধ্যে, এবং model service ও embedded মডেলের মধ্যে বেছে নেওয়া।
  - মডেলের পাশে একটি feature schema রাখা এবং অনুমানের আগে প্রতিটি ইনপুট তার সাথে validate করা।
  - মডেল নিরাপদে ছাড়তে model registry, shadow ও canary release এবং এক ধাপের rollback ব্যবহার করা।
quiz:
  - question: আপনি scikit-learn 1.5.2 দিয়ে একটি pipeline train করে pickle করলেন। serving environment-এ scikit-learn==1.5.2 pin করা উচিত কেন?
    options:
      - "নতুন সংস্করণ সবসময় ধীর"
      - "pickle অবজেক্টের ভেতরের attribute ও class reference জমা রাখে, যা সংস্করণভেদে বদলাতে পারে; অন্য সংস্করণে load করলে warning, ব্যর্থতা বা নীরবে ভিন্ন আচরণ হতে পারে"
      - "joblib অন্য কোনো সংস্করণে চলতেই চায় না"
      - "pin করা শুধু deep learning মডেলের জন্য দরকার"
    explanation: scikit-learn 1.3 থেকে সংস্করণ না মিললে InconsistentVersionWarning দেখানো হয়, কিন্তু আসল কথা হলো ভেতরের গঠনের সামঞ্জস্যের কোনো নিশ্চয়তা নেই। training-এর হুবহু সংস্করণটি pin করুন।
  - question: একটি ব্যাংক প্রতি রাতে তার 20 লাখ গ্রাহকের প্রত্যেকের churn score চায়, যা পরদিন সকালে call centre ব্যবহার করবে। কোন ধরনের inference সবচেয়ে মানানসই?
    options:
      - "Online inference: agent প্রোফাইল খুললে প্রতি গ্রাহকের জন্য একটি REST call"
      - "Batch inference: একটি scheduled job সবাইকে score করে একটি টেবিলে লিখে রাখে"
      - "প্রতিটি card swipe-এ streaming inference"
      - "প্রতি গ্রাহকের জন্য নতুন মডেল train করা"
    explanation: score মিলিসেকেন্ডের মধ্যে কারও দরকার নেই, আর ইনপুট ধীরে বদলায়। রাতের batch job সস্তা, সহজ এবং ব্যর্থ হলে সহজেই আবার চালানো যায়।
  - question: নতুন মডেল সংস্করণের shadow deployment কী?
    options:
      - "নতুন মডেল 5% ব্যবহারকারীর জন্য পুরনোটির জায়গা নেয়"
      - "নতুন মডেল আসল traffic-এর একটি কপি পায় এবং তার অনুমান log করে তুলনা করা হয়, কিন্তু ব্যবহারকারী তখনও পুরনো মডেলের উত্তরই পায়"
      - "পুরনো মডেল মুছে নতুনটি monitoring থেকে লুকানো হয়"
      - "নতুন মডেল শুধু রাতে চলে"
    explanation: shadow mode ব্যবহারকারীর উপর কোনো প্রভাব ছাড়াই আসল ইনপুটে নতুন মডেল পরীক্ষা করে। পরের ধাপ canary, যেখানে অল্প কিছু ব্যবহারকারী সত্যিই নতুন উত্তর পায়।
  - question: এটি কী প্রিন্ট করে?
    explanation: age 17 হলো 18-এর নিচে, income তার range-এর ভেতরে, আর city এমন একটি column যার উপর মডেল কখনো train হয়নি।
  - question: এটি কী প্রিন্ট করে?
    explanation: version 9 promote হয়ে যোগ হয়েছিল, তারপর rollback alias-কে আগের version 7-এ ফিরিয়ে নেয়। history-তে চারটি entry-ই থাকে।
  - question: এটি কী প্রিন্ট করে?
    explanation: canary-র অংশ বাড়ালে শুধু নতুন ব্যবহারকারী যোগ হয়। যারা আগে থেকেই নতুন সংস্করণ পেয়েছে তারা সেটিতেই থাকে।
  - question: একটি নতুন মডেল offline-এ ভালো দেখায়, কিন্তু এমন একটি feature ব্যবহার করে যা online service সময়মতো হিসাব করতে পারে না। আপনার কী করা উচিত?
    options:
      - "deploy করে সেই feature-এ 0 পাঠান"
      - "এই অবস্থায় এটিকে deploy-অযোগ্য ধরুন - feature ছাড়া আবার train করুন বা অনুমানের সময় সেটি পাওয়ার ব্যবস্থা করুন, তারপর আবার মূল্যায়ন করুন"
      - "request timeout বাড়িয়ে এক মিনিট করুন"
      - "schema check সরিয়ে দিন"
    explanation: মডেল ততটাই ভালো যতটা ভালো সে বাস্তবে যে ইনপুট পায়। নকল মান বসালে training-serving skew তৈরি হয়।
exercise:
  prompt: >
    একটি model server কোনো artifact load করার আগে যে নিরাপত্তা যাচাই চালায় সেটি লিখুন। `can_load(meta, runtime, payload)`
    সমস্যার একটি লিস্ট ফেরত দেয়: `payload`-এর SHA-256 যদি `meta["sha256"]` থেকে আলাদা হয় তবে `checksum mismatch`; তারপর
    `meta["libraries"]`-এর প্রতিটি library-র জন্য (দেওয়া ক্রমে), runtime-এ না থাকলে `<lib> missing`, অথবা **major.minor** অংশ
    আলাদা হলে `<lib> <trained> != <runtime>` (patch-এর পার্থক্য চলবে)। প্রোগ্রাম প্রিন্ট করে `<case>: OK` বা
    `<case>: REFUSE (<problem>; <problem>)`। starter কোড সবকিছু মেনে নেয়।
  hint: "আগে sha256(payload)-কে meta['sha256']-এর সাথে তুলনা করুন। সংস্করণের জন্য v.split('.')[:2] দেয় ['1', '5'] - সেই লিস্ট দুটি তুলনা করুন, আর runtime[lib] পড়ার আগে `lib not in runtime` যাচাই করুন।"
---

## কেন এটা গুরুত্বপূর্ণ

train করা বেশিরভাগ মডেল কখনো কোনো ব্যবহারকারীর কাছে পৌঁছায় না। ফারাকটা গণিতের নয়; ইঞ্জিনিয়ারিং-এর: মডেলকে notebook থেকে ফাইল
হয়ে বের হতে হয়, মাস কয়েক পরে অন্য জায়গায় load হতে হয়, কখনো না-দেখা ইনপুট নিতে হয়, আর কিছু না ভেঙে আরও ভালো সংস্করণ দিয়ে
প্রতিস্থাপিত হতে হয়। deployment-এই একজন ML ইঞ্জিনিয়ার আস্থা অর্জন করেন। যে মডেল ভালো অনুমান করে কিন্তু পুনরায় বানানো, যাচাই বা
rollback করা যায় না, সেটি সম্পদ নয়, দায়।

এই লেসনে API-র চারপাশের সবকিছু আছে (মডেলকে HTTP-র পেছনে কীভাবে রাখতে হয় তা FastAPI লেসনে): artifact packaging, অনুমান কীভাবে
পৌঁছাবে তা বাছা, ইনপুট পাহারা দেওয়া, versioning এবং release।

## সহজ ব্যাখ্যা

deployment-এর পাঁচটি প্রশ্ন:

1. **কী পাঠাব?** *পুরো fit করা pipeline* (preprocessing + মডেল), একটি ফাইলে save করা, সাথে metadata: মডেল version, training-এর
   তারিখ, library-র হুবহু সংস্করণ, feature schema ও ফাইলের checksum। প্রচলিত দুটি format:
   * `joblib` - দ্রুত ও মানসম্মত, কিন্তু ভেতরে এটি pickle: ফাইল load করলে **কোড চলতে পারে**, তাই শুধু নিজের বানানো বা পুরোপুরি
     বিশ্বস্ত ফাইল load করুন।
   * `skops` - scikit-learn অবজেক্টের জন্য নিরাপদতর format; load করার সময় ফাইলে কী কী type আছে তা যাচাই করে এবং আপনি স্পষ্টভাবে
     বিশ্বাস না করলে অচেনা type ফিরিয়ে দেয়।
2. **কখন অনুমান করব?** **Batch** inference নির্ধারিত সময়ে অনেক row score করে (রাতের churn score টেবিলে লেখা)। **Online**
   inference এক একটি রিকোয়েস্টের উত্তর মিলিসেকেন্ডে দেয় (payment-এর সময় fraud check)। batch সস্তা ও সহজ; উত্তর *এখনই* দরকার
   এবং ইনপুট কেবল এখনই পাওয়া যায় এমন হলেই online বাছুন।
3. **মডেল কোথায় চলবে?** **service** হিসেবে (নিজস্ব API যা অন্য সিস্টেম কল করে; update ও monitor করার একটিই জায়গা), অথবা অন্য
   application, মোবাইল app, ডেটাবেস বা spreadsheet-এর ভেতরে **embedded** (network hop নেই, কিন্তু মডেল update করতে সব app আবার
   deploy করতে হয়)।
4. **ভেতরে কী ঢুকতে পারে?** training-এর সময় save করা একটি **feature schema**: কোন column বাধ্যতামূলক, type, বৈধ range ও
   অনুমোদিত category। `predict`-এর আগে প্রতিটি row এর সাথে validate করুন - API-তে যেমন, batch job-এও তেমনি।
5. **কীভাবে ছাড়ব ও ফেরাব?** **model registry** সংখ্যাযুক্ত version এবং `champion`/`challenger`-এর মতো label রাখে (MLflow এগুলোকে
   বলে *alias*; পুরনো MLflow সংস্করণে ছিল `Staging` ও `Production`-এর মতো *stage*, যা MLflow 2.9 থেকে deprecated)। নতুন সংস্করণ
   যায় **shadow** mode-এ, তারপর **canary** (আসল traffic-এর অল্প অংশ), তারপর পুরো rollout। **Rollback** মানে label-কে আগের
   সংস্করণে ফিরিয়ে দেওয়া।

## বাস্তব জীবনের উপমা

ফার্মেসি লেবেলহীন বয়াম থেকে ওষুধ দেয় না। প্রতিটি বাক্সে থাকে batch number, মেয়াদ, উপাদানের তালিকা ও সিল। ফার্মাসিস্ট সিল
দেখেন (checksum), প্রেসক্রিপশনের সাথে ওষুধের কাজ মেলে কি না দেখেন (schema validation), আর কোনো batch ফেরত ডাকা হলে সেদিনই আগের
batch তাকে ফেরে (rollback)। নতুন ওষুধ সবার আগে অল্প কিছু মানুষের উপর পরীক্ষা হয় (canary)।

## ছবিতে ব্যাখ্যা

```text
 training run                       registry                         serving
 ------------                       --------                         -------
 fit pipeline ---> model.skops  ---> house-price v1                  batch job (nightly)  --> scores table
                   + metadata       house-price v2  <-- @champion -->  or
                   (versions,       house-price v3  <-- @challenger    online service     --> JSON answer
                    schema, sha256)
 release:  v3 shadow (logged only) --> v3 canary 5% --> 25% --> 100% --> v3 becomes @champion
 rollback: @champion moves back to v2 (no retraining, no rebuild)
```

## কোড উদাহরণ

আসল library দিয়ে save ও load (নিজের কম্পিউটারে চালান; `pip install "scikit-learn==1.5.2" joblib skops`):

```python norun
import json, hashlib, sys
import joblib, sklearn
import skops.io as sio

joblib.dump(pipe, "model.joblib")                     # pickle-based: load only trusted files
sio.dump(pipe, "model.skops")                         # safer format for scikit-learn objects

meta = {
    "name": "house-price", "version": 3,
    "python": f"{sys.version_info.major}.{sys.version_info.minor}",
    "libraries": {"scikit-learn": sklearn.__version__},
    "features": list(pipe.feature_names_in_),          # column names seen during fit
    "sha256": hashlib.sha256(open("model.skops", "rb").read()).hexdigest(),
}
json.dump(meta, open("model.json", "w"), indent=2)

# later, on the server
unknown = sio.get_untrusted_types(file="model.skops")  # review this list once
pipe = sio.load("model.skops", trusted=unknown)
```

MLflow 2.x দিয়ে register ও promote (নিজের কম্পিউটারে চালান):

```python norun
import mlflow
from mlflow import MlflowClient

result = mlflow.register_model(f"runs:/{run_id}/model", "house-price")
client = MlflowClient()
client.set_registered_model_alias("house-price", "champion", result.version)
model = mlflow.pyfunc.load_model("models:/house-price@champion")
```

মডেলের যা যা লাগে container সব pin করে রাখে (`requirements.txt`-এ থাকে `scikit-learn==1.5.2`-এর মতো হুবহু সংস্করণ):

```dockerfile norun
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY model.skops model.json serve.py ./
CMD ["python", "serve.py"]
```

শুধু standard library দিয়ে packaging-এর একই ধারণা, এখানেই চালানো যায়:

```python
import hashlib
import json

# a tiny "trained" model: monthly rent in thousand taka
model = {"intercept": 4.0, "coef": {"area_sqft": 0.012, "bedrooms": 1.5}}
payload = json.dumps(model, sort_keys=True)
artifact = {
    "name": "rent-model", "version": 3,
    "libraries": {"scikit-learn": "1.5.2"},
    "features": {"area_sqft": [150, 5000], "bedrooms": [1, 8]},
    "sha256": hashlib.sha256(payload.encode()).hexdigest(),
    "payload": payload,
}

def load(artifact):
    data = artifact["payload"]
    if hashlib.sha256(data.encode()).hexdigest() != artifact["sha256"]:
        raise ValueError("checksum mismatch - corrupted or tampered artifact")
    return json.loads(data)

def predict(model, schema, row):
    for name, (lo, hi) in schema.items():
        if name not in row:
            return f"error: missing {name}"
        if not lo <= row[name] <= hi:
            return f"error: {name}={row[name]} outside [{lo}, {hi}]"
    y = model["intercept"] + sum(w * row[f] for f, w in model["coef"].items())
    return round(y, 2)

m = load(artifact)
print("loaded", artifact["name"], "v" + str(artifact["version"]))
for row in [{"area_sqft": 900, "bedrooms": 2}, {"area_sqft": 40, "bedrooms": 1}, {"bedrooms": 3}]:
    print(row, "->", predict(m, artifact["features"], row))

artifact["payload"] = artifact["payload"].replace("0.012", "0.021")   # one changed digit
try:
    load(artifact)
except ValueError as e:
    print("refused:", e)
```

## ধাপে ধাপে বিশ্লেষণ

1. `joblib.dump` ও `sio.dump` দুটোই **fit করা pipeline** save করে, তাই server-কে কখনো preprocessing আবার লিখতে হয় না। skops
   loader আগে ফাইলের ভেতরের type গুলো তালিকা করে; আপনি একবার পর্যালোচনা করে সেগুলো `trusted` হিসেবে দেন।
2. metadata ফাইল টুকে রাখে artifact-এর কী কী লাগে: পাইথন ও library-র সংস্করণ, feature-এর তালিকা (DataFrame-এ fit করার পরে
   `feature_names_in_` থাকে) এবং হুবহু byte-গুলোর SHA-256 checksum।
3. registry প্রতিটি save করা মডেলকে একটি version number দেয়। `champion` alias সরানোই release; ফিরিয়ে আনাই rollback। client
   `models:/house-price@champion` load করে, কখনো version hard-code করে না।
4. Dockerfile operating system, পাইথন ও প্রতিটি package স্থির করে দেয়, তাই "আমার laptop-এ চলে" হয়ে যায় "image যেখানে চলে সবখানে
   চলে"।
5. চালানো যায় এমন সংস্করণে `load` checksum না মিললে artifact ফিরিয়ে দেয়: coefficient-এর একটি মাত্র অঙ্ক বদলালেও মডেল কিছু
   বলার আগেই ধরা পড়ে।
6. `predict` আগে schema দেখে: feature না থাকা বা অসম্ভব মান (40 sqft) আত্মবিশ্বাসী আজগুবি অনুমানের বদলে পরিষ্কার error হয়।
   4.0 + 0.012 x 900 + 1.5 x 2 = 17.8।

বাস্তবে release: নতুন সংস্করণ কয়েক দিন **shadow**-তে চালিয়ে champion-এর সাথে অনুমান ও latency তুলনা করুন; তারপর আসল traffic-এর
একটি **canary** অংশ (যেমন 5%) পাঠিয়ে ব্যবসার metric দেখুন; ধাপে ধাপে বাড়ান; আগের সংস্করণ load করা বা load-যোগ্য রাখুন, যাতে
rollback-এ লাগে কয়েক সেকেন্ড, নতুন training নয়।

## আরেকটি উদাহরণ

প্রথম উদাহরণ একটি মডেলকে পাহারা দিয়েছিল। release-এ চলে **দুটি**: champion উত্তর দেয়, challenger পায় অল্প canary অংশ। এই
router একটি স্থির hash দিয়ে প্রতিটি ব্যবহারকারীকে একটি সংস্করণে পাঠায়, আর shadow-তে দুই অনুমান তুলনা করে যাতে তারা কত দূরে
তা দেখা যায়।

```python
import hashlib


def champion(area):
    return round(4 + 0.012 * area, 2)


def challenger(area):
    return round(3 + 0.014 * area, 2)


def bucket(user_id):
    digest = hashlib.sha256(user_id.encode()).hexdigest()
    return int(digest, 16) % 100            # the same user always gets the same number


def serve(user_id, area, canary_percent):
    old, new = champion(area), challenger(area)        # shadow: both are computed
    use_new = bucket(user_id) < canary_percent
    return ("v2" if use_new else "v1"), (new if use_new else old), abs(new - old)


users = [(f"user-{i}", 500 + 7 * i) for i in range(1000)]
for percent in (0, 5, 25, 100):
    results = [serve(u, a, percent) for u, a in users]
    on_new = sum(1 for version, _, _ in results if version == "v2")
    print(f"canary {percent:>3}%: {on_new} of {len(users)} users got v2")

gaps = [gap for _, _, gap in results]
print(f"mean gap {sum(gaps) / len(gaps):.2f}, largest gap {max(gaps):.2f}")
```

এখানে নতুন যা আছে:

* `bucket` user id-কে 0 থেকে 99-এর একটি সংখ্যায় বদলায়। `random`-এর বিপরীতে এটি **প্রতিবার একই উত্তর** দেয়, তাই ব্যবহারকারী এক
  রিকোয়েস্ট থেকে আরেকটিতে সংস্করণ বদল করে না।
* 0% হলে কেউ v2 দেখে না, 100% হলে সবাই দেখে। 5% ও 25%-এ সংখ্যা 40 ও 259 - 50 ও 250-এর কাছাকাছি কিন্তু হুবহু নয়; hash traffic
  ভাগ করে কেবল গড় হিসেবে।
* 5% canary-তে থাকা ব্যবহারকারীরা 25%-এও নতুন সংস্করণে থাকে, কারণ তাদের bucket তখনও সীমার নিচে।
* `mean gap 6.99, largest gap 13.98`: ফ্ল্যাট বড় হলে দুই মডেলের মতভেদ বাড়ে। canary বাড়ানোর **আগে** এর ব্যাখ্যা দরকার।

## সাধারণ ভুলগুলো

* **শুধু estimator save করা** এবং serving কোডে preprocessing আবার লেখা - দুটো নীরবে আলাদা হয়ে যায়।
* **অবিশ্বস্ত উৎস থেকে pickle load করা** - `joblib.load` যেকোনো কোড চালাতে পারে। skops বা শুধু বিশ্বস্ত ফাইল ব্যবহার করুন।
* **সংস্করণ pin না করা** - server scikit-learn বা NumPy upgrade করল, আর মডেল ভাঙল বা আচরণ বদলাল।
* **`model.pkl` সেই জায়গাতেই overwrite করা** - rollback করার মতো আগের সংস্করণ থাকে না, গতকালের অনুমান কোন ফাইল বানিয়েছিল তাও
  জানার উপায় থাকে না। প্রতিটি artifact version করুন।
* **শুধু API-তে validate করা** - রাতের batch job-ও একই মডেলকে খাওয়ায়, তাই তারও একই schema check দরকার।
* **default হিসেবে online inference বেছে নেওয়া** - real-time service চালানো ও monitor করা ব্যয়বহুল; অনেক সময় batch-ই যথেষ্ট।
* **Big-bang release** - shadow বা canary ছাড়া একবারে 100% traffic সরালে একটি খারাপ মডেল incident হয়ে যায়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। শুধু standard library লাগবে।

1. **checksum-এর সংবেদনশীলতা।** `"model-v1"` ও `"model-v2"`-এর SHA-256-এর প্রথম 8টি অক্ষর প্রিন্ট করুন। *প্রত্যাশিত:* একটি মাত্র
   অক্ষর বদলালেও দুটি সম্পূর্ণ আলাদা string।
2. **type-ও দেখুন।** প্রথম কোড উদাহরণের `predict` বাড়ান যাতে `"900"`-এর মতো text মান crash না করে
   `error: area_sqft must be a number` ফেরত দেয়। *প্রত্যাশিত:* error মেসেজটি, আর স্বাভাবিক row আগের মতোই কাজ করে।
3. **খুদে registry।** release করা সংস্করণের একটি লিস্ট রাখুন, `promote(v)` ও `rollback()` লিখুন, তারপর 1, 2, 3 promote করে দুবার
   roll back করুন। *প্রত্যাশিত:* champion হলো version `1`।

প্রতিটি release-এর ক্ষেত্রে release কমান্ড চালানোর **আগে** rollback কমান্ডটি লিখে রাখুন।

## ছোট অ্যাসাইনমেন্ট

pipeline লেসনের house-price pipeline নিন। skops দিয়ে save করুন, সাথে একটি `model.json` যাতে থাকবে version, library-র সংস্করণ,
feature-এর নাম, training ডেটা থেকে মানের range ও checksum। `score_batch.py` লিখুন যা artifact load করে, checksum বা scikit-learn
সংস্করণ না মিললে চলতে অস্বীকার করে, CSV-র প্রতিটি row schema-র সাথে validate করে, বৈধ row-এর অনুমান লেখে আর বাকিগুলোর জন্য একটি
`errors.csv`। শেষে version 2-এর জন্য এক অনুচ্ছেদের release plan লিখুন: shadow, canary-র শতাংশ, কোন metric-এ নজর রাখবেন এবং
rollback-এর হুবহু ধাপ।

## সারসংক্ষেপ

* পুরো fit করা pipeline পাঠান, সাথে metadata: সংস্করণ, feature schema ও checksum। যে ফাইলে পুরো নিয়ন্ত্রণ নেই সেখানে pickle-এর
  চেয়ে skops ভালো।
* নির্ধারিত সময়ের scoring-এ batch inference, উত্তর তৎক্ষণাৎ লাগলে তবেই online inference।
* service update ও monitor করা সহজ; embedded মডেল network এড়ায় কিন্তু update করা কঠিন।
* batch job ও API দুই জায়গাতেই প্রতিটি ইনপুট training schema-র সাথে validate করুন।
* alias সহ registry ব্যবহার করুন, shadow ও canary ধাপ দিয়ে release করুন, আর rollback রাখুন এক লাইনের বদল।
