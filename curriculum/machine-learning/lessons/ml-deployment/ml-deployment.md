---
id: ml-deployment
title: "Model Deployment: From a Fitted Pipeline to a Safe Release"
module: ml-deployment
order: 1
difficulty: advanced
minutes: 60
language: python
prerequisites: [ml-pipelines]
objectives:
  - Save a fitted pipeline as a versioned artifact with joblib or skops, pinned library versions and a checksum.
  - Choose between batch and online inference, and between a model service and an embedded model.
  - Store a feature schema next to the model and validate every input against it before predicting.
  - Use a model registry, shadow and canary releases, and a one-step rollback to ship models safely.
challenges: [ml-deployment-ch-feature-schema, ml-deployment-ch-registry-rollback, ml-deployment-ch-batch-scoring]
projects: [ml-prediction-api]
quiz:
  - type: choice
    question: You trained and pickled a pipeline with scikit-learn 1.5.2. Why should the serving environment pin scikit-learn==1.5.2?
    options:
      - "Newer versions are always slower"
      - "A pickle stores the object's internal attributes and class references, which can change between versions; loading in another version may warn, fail or silently behave differently"
      - "joblib refuses to run with any other version"
      - "Pinning is only needed for deep learning models"
    answer: 1
    explanation: Since scikit-learn 1.3 an InconsistentVersionWarning is raised when versions differ, but the real point is that internals are not guaranteed to be compatible. Pin the exact training version.
  - type: choice
    question: A bank wants a churn score for each of its 2 million customers every night, used by the call centre the next morning. Which inference style fits best?
    options:
      - "Online inference: a REST call per customer when an agent opens the profile"
      - "Batch inference: a scheduled job scores everyone and writes the scores to a table"
      - "Streaming inference on every card swipe"
      - "Train a new model per customer"
    answer: 1
    explanation: Nobody needs the score within milliseconds, and the inputs change slowly. A nightly batch job is cheaper, simpler and easy to re-run if it fails.
  - type: choice
    question: What is a shadow deployment of a new model version?
    options:
      - "The new model replaces the old one for 5% of users"
      - "The new model receives a copy of real traffic and its predictions are logged and compared, but users still get the old model's answers"
      - "The old model is deleted and the new one hidden from monitoring"
      - "The new model runs only at night"
    answer: 1
    explanation: Shadow mode tests the new model on real inputs with zero user impact. A canary is the next step, where a small share of users really receives the new answers.
  - type: output
    question: What does this print?
    code: |
      schema = {"age": (18, 99), "income": (0, 1_000_000)}
      row = {"age": 17, "income": 52000, "city": "Dhaka"}
      bad = [k for k, (lo, hi) in schema.items() if not lo <= row.get(k, lo - 1) <= hi]
      extra = sorted(set(row) - set(schema))
      print(bad, extra)
    answer: "['age'] ['city']"
    explanation: age 17 is below 18, income is inside its range, and city is a column the model was never trained on.
  - type: output
    question: What does this print?
    code: |
      alias = {"champion": 7}
      history = [5, 6, 7]
      alias["champion"] = 9
      history.append(9)
      alias["champion"] = history[-2]
      print(alias["champion"], len(history))
    answer: "7 4"
    explanation: Version 9 was promoted and appended, then the rollback points the alias back to the previous version, 7. The history keeps all four entries.
  - type: output
    question: What does this print?
    code: |
      buckets = {"a": 3, "b": 42, "c": 7, "d": 90}
      for percent in (5, 25):
          print(sorted(u for u, n in buckets.items() if n < percent))
    answer: |
      ['a']
      ['a', 'c']
    explanation: Raising the canary share only adds users. Everyone who already had the new version keeps it.
  - type: choice
    question: A new model looks good offline but uses a feature that the online service cannot compute in time. What should you do?
    options:
      - "Deploy it and send 0 for that feature"
      - "Treat it as not deployable as it is - retrain without the feature or make it available at prediction time, then evaluate again"
      - "Raise the request timeout to one minute"
      - "Remove the schema check"
    answer: 1
    explanation: A model is only as good as the inputs it really receives. Filling a fake value creates training-serving skew.
exercise:
  prompt: >
    Write the safety check a model server runs before it loads an artifact. `can_load(meta, runtime, payload)`
    returns a list of problems: `checksum mismatch` if the SHA-256 of `payload` differs from `meta["sha256"]`; then,
    for each library in `meta["libraries"]` (in the order given), `<lib> missing` if the runtime does not have it, or
    `<lib> <trained> != <runtime>` if the **major.minor** parts differ (patch differences are fine). The program prints
    `<case>: OK` or `<case>: REFUSE (<problem>; <problem>)`. The starter accepts everything.
  language: python
  starter: |
    import hashlib


    def sha256(text):
        return hashlib.sha256(text.encode()).hexdigest()


    def can_load(meta, runtime, payload):
        problems = []
        # TODO: verify the checksum and the library versions
        return problems


    PAYLOAD = '{"coef": [0.4, 1.2], "intercept": 3.0}'
    META = {"sha256": sha256(PAYLOAD), "libraries": {"scikit-learn": "1.5.2", "numpy": "2.1.0"}}
    cases = [
        ("same env", {"scikit-learn": "1.5.2", "numpy": "2.1.0"}, PAYLOAD),
        ("patch upgrade", {"scikit-learn": "1.5.1", "numpy": "2.1.3"}, PAYLOAD),
        ("minor upgrade", {"scikit-learn": "1.6.0", "numpy": "2.1.0"}, PAYLOAD),
        ("tampered", {"scikit-learn": "1.5.2"}, PAYLOAD.replace("1.2", "9.2")),
    ]
    for name, runtime, payload in cases:
        problems = can_load(META, runtime, payload)
        print(f"{name}: OK" if not problems else f"{name}: REFUSE ({'; '.join(problems)})")
  expectedOutput: |
    same env: OK
    patch upgrade: OK
    minor upgrade: REFUSE (scikit-learn 1.5.2 != 1.6.0)
    tampered: REFUSE (checksum mismatch; numpy missing)
  hint: "Compare sha256(payload) with meta['sha256'] first. For versions, v.split('.')[:2] gives ['1', '5'] - compare those lists, and check `lib not in runtime` before reading runtime[lib]."
  solution: |
    import hashlib


    def sha256(text):
        return hashlib.sha256(text.encode()).hexdigest()


    def can_load(meta, runtime, payload):
        problems = []
        if sha256(payload) != meta["sha256"]:
            problems.append("checksum mismatch")
        for lib, trained in meta["libraries"].items():
            if lib not in runtime:
                problems.append(f"{lib} missing")
            elif trained.split(".")[:2] != runtime[lib].split(".")[:2]:
                problems.append(f"{lib} {trained} != {runtime[lib]}")
        return problems


    PAYLOAD = '{"coef": [0.4, 1.2], "intercept": 3.0}'
    META = {"sha256": sha256(PAYLOAD), "libraries": {"scikit-learn": "1.5.2", "numpy": "2.1.0"}}
    cases = [
        ("same env", {"scikit-learn": "1.5.2", "numpy": "2.1.0"}, PAYLOAD),
        ("patch upgrade", {"scikit-learn": "1.5.1", "numpy": "2.1.3"}, PAYLOAD),
        ("minor upgrade", {"scikit-learn": "1.6.0", "numpy": "2.1.0"}, PAYLOAD),
        ("tampered", {"scikit-learn": "1.5.2"}, PAYLOAD.replace("1.2", "9.2")),
    ]
    for name, runtime, payload in cases:
        problems = can_load(META, runtime, payload)
        print(f"{name}: OK" if not problems else f"{name}: REFUSE ({'; '.join(problems)})")
---

## Why it matters

Most models that get trained never reach a user. The gap is not maths; it is engineering: the model has to leave
the notebook as a file, be loaded somewhere else months later, receive inputs it has never seen, and be replaced by
a better version without breaking anything. Deployment is where an ML engineer earns trust. A model that predicts
well but cannot be reproduced, validated or rolled back is a liability, not an asset.

This lesson covers everything around the API itself (the FastAPI lesson shows how to put a model behind HTTP):
packaging the artifact, choosing how predictions are delivered, guarding the input, versioning, and releasing.

## The simple explanation

Deployment has five questions:

1. **What do we ship?** The *whole fitted pipeline* (preprocessing + model), saved to a file, plus metadata: model
   version, training date, exact library versions, the feature schema and a checksum of the file. Two common formats:
   * `joblib` - fast and standard, but it is pickle underneath: loading a file **can execute code**, so only load
     files you created or fully trust.
   * `skops` - a safer format for scikit-learn objects; loading checks which types the file contains and refuses
     unknown ones unless you explicitly trust them.
2. **When do we predict?** **Batch** inference scores many rows on a schedule (nightly churn scores written to a
   table). **Online** inference answers one request at a time within milliseconds (fraud check at payment time).
   Batch is cheaper and easier; choose online only when the answer is needed *now* and the inputs exist only now.
3. **Where does the model run?** As a **service** (its own API that other systems call; one place to update and
   monitor) or **embedded** inside another application, a mobile app, a database or a spreadsheet (no network hop,
   but every app must be redeployed to update the model).
4. **What may come in?** A **feature schema** saved at training time: required columns, types, valid ranges and
   allowed categories. Validate every row against it before `predict`, in batch jobs as well as in APIs.
5. **How do we release and undo?** A **model registry** stores numbered versions and labels such as
   `champion`/`challenger` (MLflow calls them *aliases*; older MLflow versions used *stages* like `Staging` and
   `Production`, deprecated since MLflow 2.9). New versions go through **shadow** mode, then a **canary** (a small
   share of real traffic), then full rollout. **Rollback** means pointing the label back to the previous version.

## Real-world analogy

A pharmacy does not hand out pills from an unlabelled jar. Every box has a batch number, an expiry date, a list of
ingredients and a seal. The pharmacist checks the seal (checksum), checks the prescription matches what the medicine
is for (schema validation), and if a batch is recalled, the previous batch goes back on the shelf the same day
(rollback). A new medicine is first given to a small trial group (canary) before everyone gets it.

## Visual explanation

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

## Code example

Saving and loading with the real libraries (run locally; `pip install "scikit-learn==1.5.2" joblib skops`):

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

Registering and promoting with MLflow 2.x (run locally):

```python norun
import mlflow
from mlflow import MlflowClient

result = mlflow.register_model(f"runs:/{run_id}/model", "house-price")
client = MlflowClient()
client.set_registered_model_alias("house-price", "champion", result.version)
model = mlflow.pyfunc.load_model("models:/house-price@champion")
```

A container pins everything the model needs (`requirements.txt` lists exact versions such as `scikit-learn==1.5.2`):

```dockerfile norun
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY model.skops model.json serve.py ./
CMD ["python", "serve.py"]
```

The same packaging ideas with the standard library only, runnable here:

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

## Step-by-step walkthrough

1. `joblib.dump` and `sio.dump` both save the **fitted pipeline**, so the server never re-implements preprocessing.
   The skops loader first lists the types inside the file; you review them once and pass them as `trusted`.
2. The metadata file records what the artifact needs: Python and library versions, the feature list
   (`feature_names_in_` exists after fitting on a DataFrame) and a SHA-256 checksum of the exact bytes.
3. The registry gives each saved model a version number. Moving the `champion` alias is the release; moving it back
   is the rollback. Clients load `models:/house-price@champion` and never hard-code a version.
4. The Dockerfile freezes the operating system, Python and every package, so "works on my laptop" becomes "works
   everywhere the image runs".
5. In the runnable version, `load` refuses an artifact whose checksum does not match: a single changed digit in
   the coefficients is caught before the model answers anything.
6. `predict` checks the schema first: a missing feature or an impossible value (40 sqft) becomes a clear error
   instead of a confident nonsense prediction. 4.0 + 0.012 x 900 + 1.5 x 2 = 17.8.

Release in practice: run the new version in **shadow** for a few days and compare its predictions and latency with
the champion; then send a **canary** share (for example 5%) of real traffic and watch business metrics; widen in
steps; keep the previous version loaded or loadable so rollback takes seconds, not a retraining.

## Another worked example

The first example guarded a single model. A release runs **two**: the champion answers, the challenger gets a small
canary share. This router sends each user to a version by a stable hash, and compares both predictions in shadow
so you can see how far apart they are.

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

What is new here:

* `bucket` turns a user id into a number from 0 to 99. Unlike `random`, it gives the **same answer every time**, so
  a user does not jump between versions from one request to the next.
* With 0% nobody sees v2 and with 100% everybody does. At 5% and 25% the counts are 40 and 259 - close to 50 and 250 but not
  exact - a hash splits traffic only on average.
* Users who were in the 5% canary stay in the new version at 25%, because their bucket is still below the limit.
* `mean gap 6.99, largest gap 13.98`: the two models disagree more for larger flats. That is worth explaining
  **before** widening the canary.

## Common mistakes

* **Saving only the estimator** and rewriting preprocessing in the serving code - the two silently diverge.
* **Loading pickles from untrusted sources** - `joblib.load` can run arbitrary code. Use skops or only trusted files.
* **No version pinning** - the server upgrades scikit-learn or NumPy and the model breaks or changes behaviour.
* **Overwriting `model.pkl` in place** - there is no previous version to roll back to and no way to know which file
  produced yesterday's predictions. Version every artifact.
* **Validating only in the API** - the nightly batch job feeds the same model, so it needs the same schema check.
* **Choosing online inference by default** - a real-time service costs more to run and monitor; batch is often enough.
* **Big-bang releases** - switching 100% of traffic at once, with no shadow or canary period, turns a bad model into
  an incident.

## Try it yourself

Three short drills. They need only the standard library.

1. **Checksum sensitivity.** Print the first 8 characters of the SHA-256 of `"model-v1"` and of `"model-v2"`.
   *Expected:* two completely different strings, although one character changed.
2. **Types too.** Extend `predict` in the first code example so that a text value such as `"900"` returns
   `error: area_sqft must be a number` instead of crashing. *Expected:* the error message, and normal rows still
   work.
3. **A tiny registry.** Keep a list of released versions, write `promote(v)` and `rollback()`, then promote 1, 2, 3
   and roll back twice. *Expected:* the champion is version `1`.

For every release, write the rollback command down **before** you run the release command.

## Mini assignment

Take the house-price pipeline from the pipelines lesson. Save it with skops together with a `model.json` that holds
the version, library versions, feature names, value ranges from the training data and a checksum. Write
`score_batch.py` that loads the artifact, refuses to run if the checksum or scikit-learn version does not match,
validates every row of a CSV against the schema, writes predictions for valid rows and an `errors.csv` for the rest.
Finally write a one-paragraph release plan for version 2: shadow, canary percentage, the metric you will watch, and
the exact rollback step.

## Summary

* Ship the whole fitted pipeline plus metadata: versions, feature schema and checksum. Prefer skops over pickle for
  files you do not fully control.
* Batch inference for scheduled scoring, online inference only when the answer is needed immediately.
* A service is easy to update and monitor; an embedded model avoids the network but is harder to update.
* Validate every input against the training schema, in batch jobs and APIs alike.
* Use a registry with aliases, release through shadow and canary stages, and make rollback a one-line change.
