---
id: ml-mlops
title: "MLOps Fundamentals: Making ML Repeatable"
module: ml-mlops
order: 1
difficulty: advanced
minutes: 65
language: python
prerequisites: [ml-monitoring]
objectives:
  - Describe the ML lifecycle and the MLOps maturity levels from manual notebooks to automated pipelines.
  - Track experiments with MLflow so every model can be traced to its code, data, parameters and metrics.
  - Make training reproducible with seeds, pinned environments and data versioning (DVC).
  - Explain feature stores, CI/CD/CT for ML, and governance artefacts such as model cards.
challenges: [ml-mlops-ch-best-run, ml-mlops-ch-repro-checklist, ml-mlops-ch-stale-stages]
projects: [ml-classification-pipeline]
quiz:
  - type: choice
    question: You track a 5 GB training CSV with `dvc add data/train.csv`. What ends up in Git?
    options:
      - "The full 5 GB file"
      - "A small data/train.csv.dvc file with the file's hash; the data itself goes to the DVC cache and a remote storage"
      - "Nothing at all"
      - "A zipped copy of the CSV"
    answer: 1
    explanation: Git versions the small pointer file. Checking out an old commit and running `dvc pull` restores exactly the data that commit used.
  - type: output
    question: What does this print?
    code: |
      import json
      a = {"lr": 0.1, "depth": 6}
      b = {"depth": 6, "lr": 0.1}
      print(a == b, json.dumps(a) == json.dumps(b), json.dumps(a, sort_keys=True) == json.dumps(b, sort_keys=True))
    answer: "True False True"
    explanation: The dicts are equal, but json.dumps keeps insertion order, so the strings differ. sort_keys=True gives one canonical text - essential when hashing configurations.
  - type: output
    question: Which stages must rerun? What does this print?
    code: |
      deps = {"prepare": [], "features": ["prepare"], "train": ["features"], "evaluate": ["train", "features"]}
      changed = {"features"}
      for stage in deps:
          if stage in changed or any(d in changed for d in deps[stage]):
              changed.add(stage)
      print(sorted(changed))
    answer: "['evaluate', 'features', 'train']"
    explanation: A change to features makes everything downstream stale (train, then evaluate), while prepare, which is upstream, can be reused from cache.
  - type: choice
    question: What mainly separates MLOps maturity level 1 from level 0?
    options:
      - "Level 1 uses a bigger GPU"
      - "At level 1 the training pipeline itself is automated and can retrain on new data (continuous training), with a registry and monitoring; level 0 is manual notebook work handed over as a file"
      - "Level 1 has no tests"
      - "Level 1 means the model is written in a compiled language"
    answer: 1
    explanation: Level 0 ships a model; level 1 ships a pipeline that produces models. Level 2 adds CI/CD for that pipeline code itself.
  - type: choice
    question: Why do feature stores insist on point-in-time correct joins when building training data?
    options:
      - "To make queries faster"
      - "So each training row only sees feature values that were known at that row's timestamp; otherwise future information leaks into training"
      - "Because SQL requires it"
      - "To reduce storage cost"
    answer: 1
    explanation: Joining today's 'total purchases' onto a label from last year uses information the model can never have at prediction time - leakage that inflates offline scores.
  - type: choice
    question: Which item belongs in a model card?
    options:
      - "The model's internal weights"
      - "Intended use, training data description, evaluation metrics including per-group results, known limitations and out-of-scope uses"
      - "The team's salaries"
      - "Only the accuracy number"
    answer: 1
    explanation: A model card is documentation for people who use, approve or audit the model - what it is for, how it was tested and where it should not be trusted.
  - type: output
    question: What does this print?
    code: |
      old = {"A": 0.80, "B": 0.90}
      new = {"A": 0.92, "B": 0.82}
      print(round(sum(new.values()) / 2 - sum(old.values()) / 2, 2),
            [g for g in old if old[g] - new[g] > 0.05])
    answer: "0.02 ['B']"
    explanation: The average rose from 0.85 to 0.87 while group B fell by 0.08. A gate that looks only at the average would miss it.
  - type: choice
    question: A run records parameters and metrics but not the data version. What can you no longer do?
    options:
      - "See the F1 score"
      - "Rebuild that model or explain why a new run differs, because you do not know which rows it was trained on"
      - "Start another run"
      - "Read the parameters"
    answer: 1
    explanation: Reproducing a result needs code, data, environment and randomness. Missing any one breaks the chain.
exercise:
  prompt: >
    A training pipeline skips work when a configuration was already trained, using a fingerprint of the
    parameters, data version and code commit. The starter builds the fingerprint by concatenating
    `json.dumps(params) + data_version + code_commit`, so the same parameters in a different order look new, and
    `"v12" + "abc"` collides with `"v1" + "2abc"`. Fix `fingerprint` so equal configurations always match and
    different ones never do: hash `json.dumps({"params": ..., "data": ..., "code": ...}, sort_keys=True)`.
  language: python
  starter: |
    import hashlib
    import json


    def fingerprint(params, data_version, code_commit):
        text = json.dumps(params) + data_version + code_commit
        return hashlib.sha256(text.encode()).hexdigest()[:12]


    configs = [
        ({"lr": 0.1, "depth": 6}, "v1", "2abc"),
        ({"depth": 6, "lr": 0.1}, "v1", "2abc"),
        ({"depth": 6, "lr": 0.1}, "v2", "2abc"),
        ({"lr": 0.1, "depth": 6}, "v12", "abc"),
        ({"lr": 0.05, "depth": 6}, "v1", "2abc"),
        ({"depth": 6, "lr": 0.05}, "v1", "2abc"),
    ]
    cache = {}
    for i, (params, data, code) in enumerate(configs, 1):
        fp = fingerprint(params, data, code)
        if fp in cache:
            print(f"config {i}: reuse run {cache[fp]}")
        else:
            cache[fp] = i
            print(f"config {i}: train new run")
  expectedOutput: |
    config 1: train new run
    config 2: reuse run 1
    config 3: train new run
    config 4: train new run
    config 5: train new run
    config 6: reuse run 5
  hint: "Put the three parts into one dict with separate keys, so their boundaries cannot blur, and pass sort_keys=True to json.dumps so key order no longer matters."
  solution: |
    import hashlib
    import json


    def fingerprint(params, data_version, code_commit):
        text = json.dumps({"params": params, "data": data_version, "code": code_commit}, sort_keys=True)
        return hashlib.sha256(text.encode()).hexdigest()[:12]


    configs = [
        ({"lr": 0.1, "depth": 6}, "v1", "2abc"),
        ({"depth": 6, "lr": 0.1}, "v1", "2abc"),
        ({"depth": 6, "lr": 0.1}, "v2", "2abc"),
        ({"lr": 0.1, "depth": 6}, "v12", "abc"),
        ({"lr": 0.05, "depth": 6}, "v1", "2abc"),
        ({"depth": 6, "lr": 0.05}, "v1", "2abc"),
    ]
    cache = {}
    for i, (params, data, code) in enumerate(configs, 1):
        fp = fingerprint(params, data, code)
        if fp in cache:
            print(f"config {i}: reuse run {cache[fp]}")
        else:
            cache[fp] = i
            print(f"config {i}: train new run")
---

## Why it matters

"Which data was the production model trained on?" "Can you retrain it exactly as it was in March?" "Why is the new
model worse?" In many teams nobody can answer these, because models are trained by hand in notebooks and copied to a
server. **MLOps** is the set of practices that makes ML work repeatable, traceable and automated - DevOps ideas
(version control, CI/CD, automation, monitoring) extended to cover data and models. Employers increasingly expect
even junior ML engineers to track experiments and version data, because without them a team cannot improve a model
safely.

## The simple explanation

The **ML lifecycle** is a loop, not a line: define the problem -> collect and version data -> engineer features ->
train and track experiments -> evaluate -> register -> deploy -> monitor -> (drift or new data) -> retrain.

The main building blocks:

* **Experiment tracking** (MLflow is the common open-source choice): every training run records its parameters,
  metrics, tags (data version, Git commit), artefacts (the model file, plots) and the environment. You can compare
  hundreds of runs and reload any of them.
* **Reproducibility** needs four things pinned: **code** (a Git commit, with no uncommitted changes), **data** (a
  version, e.g. via DVC), **environment** (exact package versions in a lock file or Docker image) and
  **randomness** (seeds such as `random_state=42`; some GPU operations stay slightly non-deterministic).
* **Data versioning with DVC**: large files live in a cache and remote storage; Git stores small pointer files with
  their hashes. A `dvc.yaml` describes pipeline stages with their dependencies and outputs, and `dvc repro` reruns
  only the stages whose inputs changed.
* **Feature stores** (for example Feast) keep one definition per feature, an *offline store* for building training
  sets with point-in-time correct joins, and an *online store* for low-latency lookups when serving. One definition
  for both removes a major source of training-serving skew.
* **CI/CD/CT**: CI tests code *and* data (schema checks, unit tests for feature functions, a small training smoke
  test); CD deploys the model or the pipeline; **CT (continuous training)** retrains automatically on a schedule or
  a monitoring trigger, then evaluates against the current champion before anything is promoted.
* **Maturity levels** (a widely used three-level scale): level 0 - manual notebooks, a model file handed over;
  level 1 - an automated training pipeline with CT, a registry and monitoring; level 2 - the pipeline code itself has
  CI/CD, so new pipeline ideas reach production quickly and safely.
* **Governance**: model cards, approval steps before promotion, lineage (which data and code produced which model)
  and an audit trail of who deployed what and when.

## Real-world analogy

A good restaurant chain does not rely on one chef's memory. Recipes are written down with exact quantities (code and
parameters), ingredients come from labelled, dated batches (data versions), ovens are calibrated the same way in
every branch (environment), and every dish served can be traced to its recipe version and ingredient batch. New
recipes are tested in one kitchen first, and a food-safety file (model card) states allergens and what each dish
should not be served with.

## Visual explanation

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

## Code example

Tracking a run with MLflow 2.x (run locally; `pip install "mlflow>=2.15,<3" "scikit-learn>=1.5"`, then
`mlflow ui` to browse runs). In MLflow 3 the `artifact_path` argument of `log_model` was renamed `name`.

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

A DVC pipeline file, `dvc.yaml` (`dvc repro` runs it; `dvc.lock` records the hash of every input and output):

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

The core of experiment tracking in plain Python, runnable here:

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

## Step-by-step walkthrough

1. `mlflow.set_experiment` groups related runs; `start_run` opens one run, and everything logged inside the `with`
   block belongs to it. `mlflow.sklearn.autolog()` can log parameters and metrics automatically, but explicit
   logging makes clear what matters.
2. Tags carry the lineage: the data version and the Git commit. Without them a run's metrics cannot be reproduced.
3. `search_runs` queries runs like a database, so "best F1 above 0.8" becomes code rather than scrolling a UI.
4. In `dvc.yaml`, each stage lists `deps`, `params` and `outs`. DVC compares their hashes with `dvc.lock` and reruns
   only stale stages plus everything downstream of them.
5. The toy `Tracker` stores what a real tracker stores. `fake_train` uses its own `random.Random(seed)`, so a rerun
   returns identical numbers - try changing the seed and the noise changes.
6. Picking the best run is rarely "highest metric". The deepest models win on F1 but break the 30 ms latency
   budget, so run-4 is the best *deployable* run.

## Another worked example

Continuous training is only safe with an **evaluation gate** in front of production. This gate compares a freshly
trained challenger with the champion on accuracy, latency and every customer group, and writes the reasons into a
small model card.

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

What is new here:

* The challenger is better overall (`0.81 -> 0.85`) and fast enough, yet the decision is `keep champion`.
* The only blocker is `blocker: Sylhet f1 fell by 0.09`: an average can rise while one group gets much worse.
* A group missing from the new results counts as 0.0, so forgetting to evaluate it cannot slip through.
* The printed card records what was compared and why, which is what an auditor or a new colleague needs later.

## Common mistakes

* **Notebook-only training** - cells run out of order, hidden state, nothing to rerun.
* **Untracked runs** - "the good model from last Tuesday" cannot be found or rebuilt.
* **Data in Git or not versioned at all** - Git chokes on large files; unversioned data makes results unreproducible.
* **Training from a dirty working tree** - the commit hash in the run does not match the code that actually ran.
* **Unpinned dependencies** (`scikit-learn>=1.0`) - a fresh install months later gives different results.
* **Global random state** - other code consuming random numbers changes your results; pass explicit seeds.
* **Automating retraining without an evaluation gate** - CT must compare the new model with the champion and stop
  if it is worse.
* **Skipping documentation** - no model card means nobody knows where the model must not be used.

## Try it yourself

Three short drills. Use the toy tracker and the gate above.

1. **A tighter budget.** In the first code example, pick the best run with latency at most 20 ms. *Expected:*
   `run-2`.
2. **Loosen the gate.** Call `gate(challenger, champion, max_group_drop=0.10)`. *Expected:* an empty list, so the
   challenger would be promoted - then write one sentence on whether that is acceptable.
3. **Stale stages.** A DVC pipeline is `prepare -> train -> evaluate`. You edit only the evaluation script. Which
   stages does `dvc repro` rerun? *Expected:* `evaluate` only.

Pick any result you produced last month and try to rebuild it; whatever is missing is your next MLOps task.

## Mini assignment

Take your classification pipeline project and add: a `dvc.yaml` with `prepare`, `train` and `evaluate` stages; MLflow
logging of parameters, metrics, the data version and the Git commit; a fixed `random_state` everywhere; and a
`requirements.txt` with exact versions. Run a small grid of five configurations, pick the best run that meets a
latency or size constraint using `mlflow.search_runs`, and write a one-page model card for it (intended use, data,
metrics, limitations, out-of-scope uses).

## Summary

* MLOps makes the ML lifecycle repeatable: version code, data and environment, and pin randomness.
* Track every run (parameters, metrics, tags, artefacts) so any model can be compared, traced and rebuilt.
* DVC versions data and reruns only stale pipeline stages; feature stores share feature definitions between training
  and serving.
* CI tests code and data, CD ships, CT retrains behind an evaluation gate; maturity grows from level 0 to level 2.
* Governance - model cards, approvals, lineage - tells people when to trust the model and when not to.
