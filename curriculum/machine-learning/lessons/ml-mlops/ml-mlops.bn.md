---
title: "MLOps-এর মূল কথা: ML-কে পুনরাবৃত্তিযোগ্য করা"
objectives:
  - ML lifecycle এবং হাতে চালানো notebook থেকে স্বয়ংক্রিয় pipeline পর্যন্ত MLOps maturity level বর্ণনা করা।
  - MLflow দিয়ে experiment track করা, যাতে প্রতিটি মডেলকে তার কোড, ডেটা, parameter ও metric পর্যন্ত খুঁজে পাওয়া যায়।
  - seed, pin করা environment ও data versioning (DVC) দিয়ে training পুনরুৎপাদনযোগ্য করা।
  - feature store, ML-এর CI/CD/CT এবং model card-এর মতো governance উপাদান ব্যাখ্যা করা।
quiz:
  - question: আপনি `dvc add data/train.csv` দিয়ে একটি 5 GB training CSV track করলেন। Git-এ কী যায়?
    options:
      - "পুরো 5 GB ফাইল"
      - "ফাইলের hash সহ একটি ছোট data/train.csv.dvc ফাইল; ডেটা নিজে যায় DVC cache ও একটি remote storage-এ"
      - "কিছুই না"
      - "CSV-র একটি zip করা কপি"
    explanation: Git ছোট pointer ফাইলটি version করে। পুরনো commit checkout করে `dvc pull` চালালে সেই commit যে ডেটা ব্যবহার করেছিল ঠিক সেটিই ফিরে আসে।
  - question: এটি কী প্রিন্ট করে?
    explanation: dict দুটি সমান, কিন্তু json.dumps insertion ক্রম বজায় রাখে, তাই string আলাদা। sort_keys=True একটি মানসম্মত text দেয় - configuration hash করার সময় অপরিহার্য।
  - question: কোন stage গুলো আবার চালাতে হবে? এটি কী প্রিন্ট করে?
    explanation: features বদলালে তার পরের সবকিছু পুরনো হয়ে যায় (train, তারপর evaluate), আর আগের ধাপ prepare cache থেকেই ব্যবহার করা যায়।
  - question: MLOps maturity level 1 আর level 0-এর মূল পার্থক্য কী?
    options:
      - "Level 1 বড় GPU ব্যবহার করে"
      - "Level 1-এ training pipeline নিজেই স্বয়ংক্রিয় এবং নতুন ডেটায় retrain করতে পারে (continuous training), সাথে registry ও monitoring; level 0 হলো হাতে করা notebook কাজ, ফাইল হিসেবে হস্তান্তর"
      - "Level 1-এ কোনো test নেই"
      - "Level 1 মানে মডেল কোনো compiled ভাষায় লেখা"
    explanation: Level 0 পাঠায় একটি মডেল; level 1 পাঠায় এমন একটি pipeline যা মডেল বানায়। Level 2 সেই pipeline কোডের জন্য CI/CD যোগ করে।
  - question: training ডেটা বানানোর সময় feature store point-in-time correct join-এর উপর জোর দেয় কেন?
    options:
      - "কুয়েরি দ্রুত করতে"
      - "যাতে প্রতিটি training row শুধু সেই row-এর timestamp-এ জানা feature মানই দেখে; নইলে ভবিষ্যতের তথ্য training-এ ফাঁস হয়"
      - "কারণ SQL বাধ্য করে"
      - "storage খরচ কমাতে"
    explanation: আজকের 'total purchases' গত বছরের একটি label-এর সাথে জুড়লে এমন তথ্য ব্যবহার হয় যা মডেল অনুমানের সময় কখনো পায় না - leakage, যা offline score ফুলিয়ে দেয়।
  - question: model card-এ কোনটি থাকে?
    options:
      - "মডেলের ভেতরের weight"
      - "উদ্দিষ্ট ব্যবহার, training ডেটার বর্ণনা, প্রতি group-এর ফলাফলসহ evaluation metric, জানা সীমাবদ্ধতা ও যে কাজে ব্যবহার করা যাবে না"
      - "টিমের বেতন"
      - "শুধু accuracy-র সংখ্যা"
    explanation: model card হলো তাদের জন্য documentation যারা মডেল ব্যবহার, অনুমোদন বা audit করেন - এটি কীসের জন্য, কীভাবে পরীক্ষিত এবং কোথায় ভরসা করা যাবে না।
  - question: এটি কী প্রিন্ট করে?
    explanation: গড় 0.85 থেকে বেড়ে 0.87 হলো, অথচ group B 0.08 পড়ে গেল। শুধু গড় দেখা gate এটি ধরতে পারত না।
  - question: একটি run parameter ও metric টুকে রাখে কিন্তু data version রাখে না। আপনি আর কী করতে পারবেন না?
    options:
      - "F1 score দেখতে"
      - "সেই মডেল আবার বানাতে বা নতুন run কেন আলাদা তা ব্যাখ্যা করতে, কারণ কোন row-তে train হয়েছিল তা আপনি জানেন না"
      - "আরেকটি run শুরু করতে"
      - "parameter পড়তে"
    explanation: ফলাফল পুনরুৎপাদনে লাগে কোড, ডেটা, environment ও randomness। যেকোনো একটি না থাকলে শিকল ছিঁড়ে যায়।
exercise:
  prompt: >
    একটি training pipeline parameter, data version ও code commit-এর fingerprint দেখে আগে train হওয়া configuration-এর কাজ
    বাদ দেয়। starter কোড fingerprint বানায় `json.dumps(params) + data_version + code_commit` জুড়ে, তাই একই parameter ভিন্ন
    ক্রমে থাকলে নতুন দেখায়, আর `"v12" + "abc"` ধাক্কা খায় `"v1" + "2abc"`-এর সাথে। `fingerprint` ঠিক করুন যাতে সমান
    configuration সবসময় মেলে আর ভিন্নগুলো কখনো না মেলে:
    `json.dumps({"params": ..., "data": ..., "code": ...}, sort_keys=True)` hash করুন।
  hint: "তিনটি অংশ আলাদা key সহ একটি dict-এ রাখুন যাতে তাদের সীমানা ঘোলা না হয়, আর json.dumps-এ sort_keys=True দিন যাতে key-র ক্রম আর গুরুত্ব না পায়।"
---

## কেন এটা গুরুত্বপূর্ণ

"production-এর মডেলটি কোন ডেটায় train হয়েছিল?" "মার্চে যেমন ছিল ঠিক তেমন করে আবার train করতে পারবেন?" "নতুন মডেলটি খারাপ কেন?"
অনেক টিমেই কেউ এসবের উত্তর দিতে পারে না, কারণ মডেল notebook-এ হাতে train করে server-এ কপি করা হয়। **MLOps** হলো এমন কিছু অভ্যাস
যা ML কাজকে পুনরাবৃত্তিযোগ্য, অনুসরণযোগ্য ও স্বয়ংক্রিয় করে - DevOps-এর ধারণা (version control, CI/CD, automation, monitoring)
বাড়িয়ে ডেটা ও মডেল পর্যন্ত। নিয়োগদাতারা এখন junior ML ইঞ্জিনিয়ারের কাছেও experiment track করা ও ডেটা version করা আশা করেন, কারণ
এগুলো ছাড়া টিম নিরাপদে মডেল উন্নত করতে পারে না।

## সহজ ব্যাখ্যা

**ML lifecycle** একটি লুপ, সরলরেখা নয়: সমস্যা সংজ্ঞায়িত করা -> ডেটা সংগ্রহ ও version করা -> feature বানানো -> train ও experiment
track করা -> মূল্যায়ন -> register -> deploy -> monitor -> (drift বা নতুন ডেটা) -> retrain।

প্রধান উপাদানগুলো:

* **Experiment tracking** (প্রচলিত open-source পছন্দ MLflow): প্রতিটি training run টুকে রাখে তার parameter, metric, tag (data
  version, Git commit), artefact (মডেল ফাইল, plot) ও environment। আপনি শত শত run তুলনা করতে এবং যেকোনোটি আবার load করতে পারেন।
* **Reproducibility**-র জন্য চারটি জিনিস pin করতে হয়: **কোড** (একটি Git commit, কোনো uncommitted বদল ছাড়া), **ডেটা** (একটি version,
  যেমন DVC দিয়ে), **environment** (lock file বা Docker image-এ হুবহু package সংস্করণ) এবং **randomness** (`random_state=42`-এর মতো
  seed; কিছু GPU operation সামান্য অনির্ধারিতই থাকে)।
* **DVC দিয়ে data versioning**: বড় ফাইল থাকে cache ও remote storage-এ; Git রাখে hash সহ ছোট pointer ফাইল। `dvc.yaml` pipeline-এর
  stage গুলো তাদের dependency ও output সহ বর্ণনা করে, আর `dvc repro` শুধু যেগুলোর ইনপুট বদলেছে সেগুলোই আবার চালায়।
* **Feature store** (যেমন Feast) প্রতি feature-এর একটিই সংজ্ঞা রাখে, point-in-time correct join সহ training set বানাতে একটি *offline
  store*, আর serving-এর সময় দ্রুত lookup-এর জন্য একটি *online store*। দুটোর জন্য একটি সংজ্ঞা training-serving skew-এর একটি বড় উৎস
  সরিয়ে দেয়।
* **CI/CD/CT**: CI কোড *এবং* ডেটা test করে (schema check, feature ফাংশনের unit test, ছোট একটি training smoke test); CD মডেল বা
  pipeline deploy করে; **CT (continuous training)** সূচি বা monitoring trigger-এ আপনাআপনি retrain করে, তারপর কিছু promote করার আগে
  বর্তমান champion-এর সাথে মূল্যায়ন করে।
* **Maturity level** (বহুল ব্যবহৃত তিন ধাপের মাপ): level 0 - হাতে চালানো notebook, মডেল ফাইল হস্তান্তর; level 1 - CT, registry ও
  monitoring সহ স্বয়ংক্রিয় training pipeline; level 2 - pipeline কোডের নিজেরই CI/CD, তাই নতুন pipeline ধারণা দ্রুত ও নিরাপদে
  production-এ পৌঁছায়।
* **Governance**: model card, promote-এর আগে অনুমোদনের ধাপ, lineage (কোন ডেটা ও কোড কোন মডেল বানাল) এবং কে কখন কী deploy করল তার
  audit trail।

## বাস্তব জীবনের উপমা

ভালো রেস্তোরাঁ chain একজন বাবুর্চির স্মৃতির উপর ভর করে না। রেসিপি লেখা থাকে হুবহু পরিমাণসহ (কোড ও parameter), উপকরণ আসে লেবেল ও
তারিখ দেওয়া batch থেকে (data version), প্রতিটি শাখায় চুলা একইভাবে মাপা (environment), আর পরিবেশিত প্রতিটি পদকে তার রেসিপি সংস্করণ
ও উপকরণের batch পর্যন্ত খুঁজে পাওয়া যায়। নতুন রেসিপি আগে একটি রান্নাঘরে পরীক্ষা হয়, আর একটি food-safety ফাইল (model card) জানায়
কোন allergen আছে এবং কোন পদ কীসের সাথে পরিবেশন করা যাবে না।

## ছবিতে ব্যাখ্যা

```text
         +-----------------------------------------------------------------+
         |                                                                 |
 data (DVC) --> features --> train (MLflow run) --> evaluate --> registry --> deploy --> monitor
   v3            store        params, metrics,      vs champion    @champion             |
                              commit, data tag                                           |
         ^                                                                               |
         +---------------- CT: drift / new data / schedule triggers retraining <---------+

 dvc repro after editing src/features.py:
   prepare   (unchanged, cached)
   features  RERUN  -> train RERUN -> evaluate RERUN
```

## কোড উদাহরণ

MLflow 2.x দিয়ে একটি run track করা (নিজের কম্পিউটারে চালান; `pip install "mlflow>=2.15,<3" "scikit-learn>=1.5"`, তারপর run দেখতে
`mlflow ui`)। MLflow 3-এ `log_model`-এর `artifact_path` argument-এর নাম বদলে `name` হয়েছে।

```python norun
import mlflow
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import f1_score

mlflow.set_experiment("churn")                       # stored in ./mlruns unless a tracking URI is set
with mlflow.start_run(run_name="hgb-depth6"):
    params = {"max_depth": 6, "learning_rate": 0.1, "random_state": 42}
    mlflow.log_params(params)
    mlflow.set_tags({"data_version": "data@v3", "git_commit": commit})
    model = HistGradientBoostingClassifier(**params).fit(X_train, y_train)
    mlflow.log_metric("f1", f1_score(y_val, model.predict(X_val)))
    mlflow.sklearn.log_model(model, artifact_path="model")

best = mlflow.search_runs(experiment_names=["churn"], filter_string="metrics.f1 > 0.8",
                          order_by=["metrics.f1 DESC"], max_results=1)
```

একটি DVC pipeline ফাইল, `dvc.yaml` (`dvc repro` এটি চালায়; `dvc.lock` প্রতিটি input ও output-এর hash টুকে রাখে):

```yaml norun
stages:
  prepare:
    cmd: python src/prepare.py
    deps: [data/raw.csv, src/prepare.py]
    outs: [data/clean.csv]
  train:
    cmd: python src/train.py
    deps: [data/clean.csv, src/train.py]
    params: [train.max_depth, train.learning_rate]
    outs: [model.skops]
    metrics: [metrics.json]
```

সাধারণ পাইথনে experiment tracking-এর মূল অংশ, এখানেই চালানো যায়:

```python
import random


class Tracker:
    """A toy version of what MLflow records for every run."""

    def __init__(self):
        self.runs = []

    def start_run(self, name, params, data_version, seed):
        run = {"id": f"run-{len(self.runs) + 1}", "name": name, "params": params,
               "tags": {"data_version": data_version, "seed": seed}, "metrics": {}}
        self.runs.append(run)
        return run

    def log_metric(self, run, key, value):
        run["metrics"][key] = round(value, 3)


def fake_train(params, seed):
    rng = random.Random(seed)            # private, seeded generator: same seed -> same result
    noise = rng.uniform(-0.01, 0.01)
    f1 = 0.70 + 0.03 * params["depth"] - 0.5 * abs(params["lr"] - 0.1) + noise
    latency = 4 * params["depth"] + rng.uniform(0, 3)
    return min(f1, 0.99), latency


tracker = Tracker()
for depth in (3, 6, 9):
    for lr in (0.05, 0.1):
        params = {"depth": depth, "lr": lr}
        run = tracker.start_run(f"gbm-d{depth}-lr{lr}", params, "data@v3", seed=42)
        f1, latency = fake_train(params, seed=42)
        tracker.log_metric(run, "f1", f1)
        tracker.log_metric(run, "latency_ms", latency)

for run in tracker.runs:
    print(run["id"], run["name"], run["metrics"])

fast_enough = [r for r in tracker.runs if r["metrics"]["latency_ms"] <= 30]
best = max(fast_enough, key=lambda r: r["metrics"]["f1"])
print("best under 30 ms:", best["id"], best["params"], "f1", best["metrics"]["f1"])
print("rerun identical:", fake_train({"depth": 6, "lr": 0.1}, 42) == fake_train({"depth": 6, "lr": 0.1}, 42))
```

## ধাপে ধাপে বিশ্লেষণ

1. `mlflow.set_experiment` সম্পর্কিত run গুলোকে একসাথে রাখে; `start_run` একটি run খোলে, আর `with` ব্লকের ভেতরে log করা সবকিছু সেই
   run-এর। `mlflow.sklearn.autolog()` আপনাআপনি parameter ও metric log করতে পারে, তবে স্পষ্টভাবে log করলে বোঝা যায় কোনটি জরুরি।
2. tag গুলো lineage বহন করে: data version ও Git commit। এগুলো ছাড়া কোনো run-এর metric পুনরুৎপাদন করা যায় না।
3. `search_runs` run গুলোকে ডেটাবেসের মতো কুয়েরি করে, তাই "0.8-এর বেশি সেরা F1" scroll করে খোঁজার বদলে কোডে পরিণত হয়।
4. `dvc.yaml`-এ প্রতিটি stage তার `deps`, `params` ও `outs` তালিকা করে। DVC সেগুলোর hash `dvc.lock`-এর সাথে মেলায় এবং শুধু পুরনো হয়ে
   যাওয়া stage ও তাদের পরের সবকিছু আবার চালায়।
5. খেলনা `Tracker`-টি আসল tracker যা জমা রাখে তা-ই রাখে। `fake_train` নিজস্ব `random.Random(seed)` ব্যবহার করে, তাই আবার চালালে হুবহু
   একই সংখ্যা আসে - seed বদলে দেখুন noise বদলায়।
6. সেরা run বাছা মানে খুব কমই "সবচেয়ে উঁচু metric"। গভীরতম মডেলগুলো F1-এ জেতে কিন্তু 30 ms latency বাজেট ভাঙে, তাই run-4 হলো সেরা
   *deploy-যোগ্য* run।

## আরেকটি উদাহরণ

production-এর সামনে একটি **evaluation gate** থাকলে তবেই continuous training নিরাপদ। এই gate সদ্য train করা challenger-কে champion-এর
সাথে accuracy, latency ও প্রতিটি গ্রাহক group ধরে তুলনা করে, আর কারণগুলো একটি ছোট model card-এ লিখে রাখে।

```python
champion = {"version": 4, "f1": 0.81, "latency_ms": 22,
            "groups": {"Dhaka": 0.82, "Sylhet": 0.79, "Khulna": 0.80}}
challenger = {"version": 5, "f1": 0.85, "latency_ms": 27,
              "groups": {"Dhaka": 0.89, "Sylhet": 0.70, "Khulna": 0.82}}


def gate(new, old, max_latency=30, max_group_drop=0.03):
    problems = []
    if new["f1"] < old["f1"] + 0.01:
        problems.append("overall f1 did not improve by 0.01")
    if new["latency_ms"] > max_latency:
        problems.append(f"latency {new['latency_ms']} ms is over {max_latency} ms")
    for group, score in old["groups"].items():
        drop = score - new["groups"].get(group, 0.0)
        if drop > max_group_drop:
            problems.append(f"{group} f1 fell by {drop:.2f}")
    return problems


problems = gate(challenger, champion)
decision = "promote" if not problems else "keep champion"
card = [f"model: churn v{challenger['version']}",
        f"compared with: v{champion['version']}",
        f"overall f1: {champion['f1']} -> {challenger['f1']}",
        f"decision: {decision}"]
card += [f"blocker: {p}" for p in problems]
print("\n".join(card))
```

এখানে নতুন যা আছে:

* challenger সব মিলিয়ে ভালো (`0.81 -> 0.85`) এবং যথেষ্ট দ্রুত, তবুও সিদ্ধান্ত `keep champion`।
* একমাত্র বাধা `blocker: Sylhet f1 fell by 0.09`: গড় বাড়তে পারে অথচ একটি group অনেক খারাপ হয়ে যেতে পারে।
* নতুন ফলাফলে কোনো group না থাকলে সেটি 0.0 ধরা হয়, তাই মূল্যায়ন করতে ভুলে গেলে তা ফাঁক গলে যেতে পারে না।
* প্রিন্ট করা card টুকে রাখে কী তুলনা হলো এবং কেন - পরে একজন auditor বা নতুন সহকর্মীর ঠিক এটাই দরকার হয়।

## সাধারণ ভুলগুলো

* **শুধু notebook-এ training** - cell এলোমেলো ক্রমে চলে, লুকানো state, আবার চালানোর মতো কিছু নেই।
* **track না করা run** - "গত মঙ্গলবারের ভালো মডেলটি" খুঁজেও পাওয়া যায় না, বানানোও যায় না।
* **ডেটা Git-এ রাখা বা একেবারেই version না করা** - বড় ফাইলে Git হাঁপিয়ে ওঠে; version ছাড়া ডেটায় ফলাফল পুনরুৎপাদনযোগ্য নয়।
* **dirty working tree থেকে training** - run-এর commit hash আসলে চলা কোডের সাথে মেলে না।
* **pin না করা dependency** (`scikit-learn>=1.0`) - মাস কয়েক পরের নতুন install ভিন্ন ফলাফল দেয়।
* **global random state** - অন্য কোড random সংখ্যা খরচ করলে আপনার ফলাফল বদলায়; স্পষ্ট seed দিন।
* **evaluation gate ছাড়া retraining স্বয়ংক্রিয় করা** - CT-কে অবশ্যই নতুন মডেল champion-এর সাথে তুলনা করতে হবে এবং খারাপ হলে থামতে
  হবে।
* **documentation বাদ দেওয়া** - model card না থাকলে কেউ জানে না মডেলটি কোথায় ব্যবহার করা যাবে না।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। উপরের খেলনা tracker ও gate ব্যবহার করুন।

1. **আরও কড়া বাজেট।** প্রথম কোড উদাহরণে সর্বোচ্চ 20 ms latency-র মধ্যে সেরা run বাছুন। *প্রত্যাশিত:* `run-2`।
2. **gate ঢিলা করুন।** `gate(challenger, champion, max_group_drop=0.10)` কল করুন। *প্রত্যাশিত:* খালি লিস্ট, অর্থাৎ challenger promote
   হতো - তারপর এটি মেনে নেওয়া যায় কি না তা নিয়ে এক বাক্য লিখুন।
3. **পুরনো stage।** একটি DVC pipeline `prepare -> train -> evaluate`। আপনি শুধু evaluation script বদলালেন। `dvc repro` কোন stage
   গুলো আবার চালাবে? *প্রত্যাশিত:* শুধু `evaluate`।

গত মাসে বানানো যেকোনো একটি ফলাফল নিয়ে আবার বানানোর চেষ্টা করুন; যা যা পাবেন না সেটাই আপনার পরের MLOps কাজ।

## ছোট অ্যাসাইনমেন্ট

আপনার classification pipeline প্রজেক্টে যোগ করুন: `prepare`, `train` ও `evaluate` stage সহ একটি `dvc.yaml`; parameter, metric, data
version ও Git commit-এর MLflow logging; সর্বত্র একটি স্থির `random_state`; এবং হুবহু সংস্করণসহ `requirements.txt`। পাঁচটি
configuration-এর একটি ছোট grid চালান, `mlflow.search_runs` দিয়ে latency বা আকারের সীমা মেনে সেরা run বাছুন, আর তার জন্য এক পৃষ্ঠার
model card লিখুন (উদ্দিষ্ট ব্যবহার, ডেটা, metric, সীমাবদ্ধতা, যে কাজে ব্যবহার করা যাবে না)।

## সারসংক্ষেপ

* MLOps ML lifecycle-কে পুনরাবৃত্তিযোগ্য করে: কোড, ডেটা ও environment version করুন এবং randomness pin করুন।
* প্রতিটি run track করুন (parameter, metric, tag, artefact), যাতে যেকোনো মডেল তুলনা, অনুসরণ ও পুনর্নির্মাণ করা যায়।
* DVC ডেটা version করে এবং শুধু পুরনো pipeline stage আবার চালায়; feature store training ও serving-এ একই feature সংজ্ঞা ভাগ করে।
* CI কোড ও ডেটা test করে, CD পাঠায়, CT evaluation gate-এর পেছনে retrain করে; maturity বাড়ে level 0 থেকে level 2-এ।
* Governance - model card, অনুমোদন, lineage - মানুষকে বলে কখন মডেলকে বিশ্বাস করবেন আর কখন নয়।
