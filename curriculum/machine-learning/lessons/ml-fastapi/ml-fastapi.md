---
id: ml-fastapi
title: "Serving a Model with FastAPI"
module: ml-fastapi
order: 1
difficulty: advanced
minutes: 55
language: python
prerequisites: [ml-pipelines]
objectives:
  - Explain how a trained pipeline becomes a prediction API that other systems call over HTTP.
  - Validate request bodies and return clear 4xx errors instead of crashing.
  - Build a FastAPI app with Pydantic models, a /health endpoint and a /predict endpoint.
  - Load the model once at start-up and version the API and the model.
challenges: [ml-fastapi-ch-read-endpoint, ml-fastapi-ch-model-upgrade]
projects: [ml-prediction-api]
quiz:
  - type: choice
    question: Where should the trained model be loaded in a prediction API?
    options:
      - "Inside the /predict function, on every request"
      - "Once when the application starts, then reused by every request"
      - "In the browser"
      - "It must be retrained for each request"
    answer: 1
    explanation: Loading a model file can take seconds. Load it once at start-up (or in a lifespan handler) and share it.
  - type: choice
    question: 'A client sends {"area_sqft": "big"}. With a Pydantic model declaring area_sqft as float, what does FastAPI return?'
    options:
      - "200 with a prediction"
      - "500 Internal Server Error"
      - "422 Unprocessable Entity with a description of the invalid field"
      - "404 Not Found"
    answer: 2
    explanation: FastAPI validates the body against the Pydantic model before your code runs and answers 422 with details of each problem.
  - type: output
    question: What does this print?
    code: |
      import json
      body = json.loads('{"area_sqft": 900, "city": "Sylhet"}')
      print(sorted(body), type(body["area_sqft"]).__name__)
    answer: "['area_sqft', 'city'] int"
    explanation: json.loads turns a JSON object into a dict; sorted() on a dict returns its keys. 900 has no decimal point, so it becomes an int.
  - type: choice
    question: Why return the model version in every prediction response?
    options:
      - "It looks professional"
      - "So predictions can be traced to the exact model that made them when debugging or monitoring"
      - "FastAPI requires it"
      - "To make responses bigger"
    answer: 1
    explanation: When a complaint arrives or metrics drift, you need to know which model version produced each prediction.
  - type: output
    question: What does this print?
    code: |
      print(isinstance(True, int), True + 1, isinstance("5", (int, float)))
    answer: "True 2 False"
    explanation: bool is a subclass of int in Python, so a hand-written number check must exclude booleans separately. A numeric string is still a string.
  - type: choice
    question: You must rename the input field area_sqft to area_m2, and three other teams call your API. What is the safe way?
    options:
      - "Rename it and email them afterwards"
      - "Publish /v2/predict with the new field, keep /v1 working, and remove v1 only after the callers have moved"
      - "Accept any field name"
      - "Return 500 for the old name"
    answer: 1
    explanation: The request shape is a contract. A new version lets each caller move in its own time.
exercise:
  prompt: >
    Write the request handler a prediction API needs, with the standard library only. `handle(raw)` receives the raw
    request body and returns `(status, body_dict)`: `400 {"detail": "invalid JSON"}` if it does not parse;
    `422` with detail `area_sqft must be a positive number` (missing, not a number, a boolean or <= 0),
    `city is required`, or `unknown city: X`; otherwise `200 {"price_k": P, "model_version": "1.0"}` where
    `P = round(400 + 4.1 * area_sqft + CITY[city], 1)`. The program prints `status json.dumps(body)` per request.
    The starter does no validation and turns every problem into a 500.
  language: python
  starter: |
    import json

    CITY = {"Dhaka": 1500, "Chattogram": 600, "Sylhet": 200}


    def handle(raw):
        try:
            data = json.loads(raw)
            price = round(400 + 4.1 * data["area_sqft"] + CITY[data["city"]], 1)
            return 200, {"price_k": price, "model_version": "1.0"}
        except Exception:
            return 500, {"detail": "internal error"}


    requests = [
        '{"area_sqft": 1000, "city": "Dhaka"}',
        '{"area_sqft": -5, "city": "Sylhet"}',
        '{"area_sqft": 800}',
        '{"area_sqft": 850, "city": "Paris"}',
        '{"area_sqft": true, "city": "Dhaka"}',
        'not json',
    ]
    for raw in requests:
        status, body = handle(raw)
        print(status, json.dumps(body))
  expectedOutput: |
    200 {"price_k": 6000.0, "model_version": "1.0"}
    422 {"detail": "area_sqft must be a positive number"}
    422 {"detail": "city is required"}
    422 {"detail": "unknown city: Paris"}
    422 {"detail": "area_sqft must be a positive number"}
    400 {"detail": "invalid JSON"}
  hint: "Check in this order: json.loads inside try/except json.JSONDecodeError; then area (isinstance(v, (int, float)) and not isinstance(v, bool) and v > 0); then 'city' in data; then city in CITY."
  solution: |
    import json

    CITY = {"Dhaka": 1500, "Chattogram": 600, "Sylhet": 200}


    def handle(raw):
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            return 400, {"detail": "invalid JSON"}
        area = data.get("area_sqft")
        if not isinstance(area, (int, float)) or isinstance(area, bool) or area <= 0:
            return 422, {"detail": "area_sqft must be a positive number"}
        if "city" not in data:
            return 422, {"detail": "city is required"}
        city = data["city"]
        if city not in CITY:
            return 422, {"detail": f"unknown city: {city}"}
        price = round(400 + 4.1 * area + CITY[city], 1)
        return 200, {"price_k": price, "model_version": "1.0"}


    requests = [
        '{"area_sqft": 1000, "city": "Dhaka"}',
        '{"area_sqft": -5, "city": "Sylhet"}',
        '{"area_sqft": 800}',
        '{"area_sqft": 850, "city": "Paris"}',
        '{"area_sqft": true, "city": "Dhaka"}',
        'not json',
    ]
    for raw in requests:
        status, body = handle(raw)
        print(status, json.dumps(body))
---

## Why it matters

A model in a notebook helps exactly one person. To be useful, its predictions must reach a website, a mobile app,
a spreadsheet macro or another service - and the usual way is an **HTTP API**: the client sends a JSON request
with the features, the server answers with a JSON prediction. FastAPI has become the most popular Python framework
for this job because it is fast, validates input automatically from type hints and generates interactive
documentation for free. "Can you put the model behind an API?" is one of the first things an ML engineer is asked.

Install locally (the FastAPI code is "run locally"; the exercise builds the validation logic with the standard
library):

```bash
pip install "fastapi>=0.115" "uvicorn[standard]>=0.30" "scikit-learn>=1.5" "pandas>=2.2" joblib
```

## The simple explanation

The serving flow has five parts:

1. **Train offline** and save the whole pipeline (preprocessing + model) with `joblib.dump`.
2. **Load once** when the API starts. Every request reuses the same in-memory object.
3. **Validate input.** Declare the expected body as a **Pydantic model** - field names, types, ranges, allowed
   values. FastAPI rejects bad requests with **422** and a clear message before your code runs.
4. **Predict.** Convert the validated body into the same table shape used in training (same column names), call
   `pipeline.predict`, and convert NumPy numbers to plain Python floats.
5. **Respond** with a response model: the prediction plus useful metadata such as `model_version`.

Add a **`GET /health`** endpoint so load balancers and Docker know the service is alive, and keep the API contract
stable: if you change the input fields, version the API (`/v2/predict`).

HTTP status codes you will use: **200** success, **400** malformed request (not JSON), **422** valid JSON but invalid
fields, **500** a bug on the server (should never be the answer to bad input), **503** model not loaded yet.
(FastAPI itself answers **422**, not 400, when the body is not valid JSON; the 400 is the convention our
hand-written validator follows.)

## Real-world analogy

A restaurant kitchen (the model) is protected by a waiter (the API). Customers do not walk into the kitchen; they
order from a menu with fixed choices (the schema). If a customer orders a dish that is not on the menu, the waiter
says so politely (422) instead of letting the chef panic (500). The chef prepared the sauces before opening (model
loaded at start-up), so each order is quick.

## Visual explanation

```text
 client                         FastAPI service                                model file
 ------                         ---------------                                ----------
 POST /predict                  1. parse JSON         (422 if broken)
 {"area_sqft": 1000,  ------>   2. validate schema    (422 if invalid)
  "city": "Dhaka",              3. DataFrame with training column names
  ...}                          4. pipeline.predict  <------ loaded ONCE at start-up <-- house_price_pipeline.joblib
                       <------  5. {"price_k": 6012.4, "model_version": "1.0"}   200

 GET /health  ------>  {"status": "ok", "model_loaded": true}
```

## Code example

`app.py` - a complete prediction service (run locally with `uvicorn app:app --reload`, then open
`http://127.0.0.1:8000/docs`):

```python norun
from contextlib import asynccontextmanager
from typing import Literal

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

MODEL_PATH = "house_price_pipeline.joblib"
MODEL_VERSION = "1.0"
state = {}

@asynccontextmanager
async def lifespan(app: FastAPI):
    state["model"] = joblib.load(MODEL_PATH)      # load once at start-up
    yield
    state.clear()

app = FastAPI(title="House price API", version=MODEL_VERSION, lifespan=lifespan)

class House(BaseModel):
    area_sqft: float = Field(gt=200, lt=10_000)
    bedrooms: int = Field(ge=1, le=10)
    bathrooms: int = Field(ge=1, le=10)
    age_years: float | None = Field(default=None, ge=0, le=150)   # missing is allowed: the pipeline imputes
    distance_km: float | None = Field(default=None, ge=0, le=100)
    city: Literal["Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi"]

class Prediction(BaseModel):
    price_k: float
    model_version: str

@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": "model" in state}

@app.post("/predict", response_model=Prediction)
def predict(house: House):
    model = state.get("model")
    if model is None:
        raise HTTPException(status_code=503, detail="model not loaded")
    row = pd.DataFrame([house.model_dump()])       # same column names as in training
    price = float(model.predict(row)[0])           # numpy float -> plain float for JSON
    return Prediction(price_k=round(price, 1), model_version=MODEL_VERSION)
```

Calling it from another program:

```python norun
import requests
r = requests.post("http://127.0.0.1:8000/predict",
                  json={"area_sqft": 1000, "bedrooms": 2, "bathrooms": 2, "city": "Dhaka"})
print(r.status_code, r.json())
```

What FastAPI and Pydantic do for you, written out with the standard library so you can run it:

```python
import json

ALLOWED_CITIES = {"Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi"}
SCHEMA = {"area_sqft": (float, 200, 10_000), "bedrooms": (int, 1, 10)}

def validate(raw):
    try:
        body = json.loads(raw)
    except json.JSONDecodeError as e:
        return 400, {"detail": f"invalid JSON: {e.msg}"}
    errors = []
    for field, (kind, lo, hi) in SCHEMA.items():
        value = body.get(field)
        ok_type = isinstance(value, (int, float)) and not isinstance(value, bool)
        if kind is int:
            ok_type = ok_type and float(value).is_integer()
        if not ok_type:
            errors.append({"loc": ["body", field], "msg": f"must be a {kind.__name__}"})
        elif not lo <= value <= hi:
            errors.append({"loc": ["body", field], "msg": f"must be between {lo} and {hi}"})
    if body.get("city") not in ALLOWED_CITIES:
        errors.append({"loc": ["body", "city"], "msg": "must be one of " + ", ".join(sorted(ALLOWED_CITIES))})
    return (422, {"detail": errors}) if errors else (200, body)

for raw in ['{"area_sqft": 1000, "bedrooms": 2, "city": "Dhaka"}',
            '{"area_sqft": 50, "bedrooms": 2.5, "city": "Dhaka"}',
            '{"area_sqft": 1000, "bedrooms": 3, "city": "Paris"}',
            '{"area_sqft": 1000,']:
    status, body = validate(raw)
    print(status, json.dumps(body))
```

## Step-by-step walkthrough

1. The `lifespan` function runs once at start-up: it loads the saved pipeline into `state`. Requests never touch
   the disk.
2. `House` is the contract. `Field(gt=200, lt=10_000)` rejects impossible areas; `Literal[...]` limits the city to
   known values; optional fields default to `None`, which the pipeline's imputer turns into the training median.
3. FastAPI reads the type hint `house: House`, parses the JSON body, validates it and returns 422 with a list of
   problems if anything is wrong - your function only ever sees valid data.
4. `house.model_dump()` (Pydantic v2) gives a dict; wrapping it in a one-row DataFrame preserves the column names
   the `ColumnTransformer` expects.
5. `float(...)` converts the NumPy value to a JSON-serialisable Python float. The response model documents and
   enforces the output shape.
6. `/health` lets Docker, Kubernetes or a load balancer check the service. Returning 503 when the model is missing
   tells callers to retry later instead of trusting a broken answer.
7. The plain-Python version shows what validation really means: parse, check types (careful: `True` is an `int`
   in Python), check ranges and allowed values, and collect all errors in a structured list like FastAPI does.

## Another worked example

The first example checked one request body. A real service also has to answer the **wrong path, the wrong method
and requests that arrive before the model is ready**, and to add a `/v2` without breaking `/v1` clients. This is
what a web framework's router does for you.

```python
MODEL = {}                                   # empty until start-up has finished


def predict_v1(body):
    return 200, {"price_k": round(MODEL["rate"] * body["area_sqft"], 1)}

def predict_v2(body):
    status, result = predict_v1(body)
    result["currency"] = "BDT"               # new field, only in v2
    return status, result

def health(body):
    ready = bool(MODEL)
    return (200 if ready else 503), {"model_loaded": ready}

ROUTES = {"/health": {"GET": health}, "/v1/predict": {"POST": predict_v1},
          "/v2/predict": {"POST": predict_v2}}

def app(method, path, body=None):
    if path not in ROUTES:
        return 404, {"detail": "Not Found"}
    if method not in ROUTES[path]:
        return 405, {"detail": "Method Not Allowed"}
    if path != "/health" and not MODEL:
        return 503, {"detail": "model not loaded"}
    return ROUTES[path][method](body)


print(app("GET", "/health"))
print(app("POST", "/v1/predict", {"area_sqft": 900}))
MODEL["rate"] = 6.5                          # start-up: the model is loaded once
for request in [("GET", "/health"), ("POST", "/v1/predict"), ("POST", "/v2/predict"),
                ("GET", "/v1/predict"), ("POST", "/predict")]:
    print(app(*request, {"area_sqft": 900}))
```

What is new here:

* Before loading, `/health` and `/v1/predict` both answer 503, which tells the caller "try again later".
* After loading, v1 returns `(200, {'price_k': 5850.0})` and v2 returns the same price plus `'currency': 'BDT'`.
  Old clients keep working because the v1 response did not change.
* `GET /v1/predict` gives 405 (the path exists, the method does not) and `/predict` gives 404.
* In FastAPI you get the 404 and 405 answers automatically; the 503 check is yours to write.

## Common mistakes

* **Loading the model inside the endpoint** - every request pays the loading cost.
* **Accepting `dict` instead of a Pydantic model**, so typos and wrong types reach the model and cause 500 errors
  or silent nonsense.
* **Different preprocessing in the API** than in training - save and load the whole pipeline instead.
* **Returning NumPy types**, which FastAPI cannot always serialise; convert with `float()` / `.tolist()`.
* **Unpinned versions**: a model saved with scikit-learn 1.5 may not load under a different version. Pin
  `scikit-learn==<training version>` in `requirements.txt`.
* **No logging of inputs, outputs and model version**, making later monitoring and debugging impossible.

## Try it yourself

Three short drills. Start from the standard-library validator in this lesson.

1. **A new field.** Add `"bathrooms": (int, 1, 10)` to `SCHEMA` and send the first request without it.
   *Expected:* status `422` with the message `must be a int` for `bathrooms`.
2. **A batch endpoint.** Write `validate_batch(list_of_json)` that returns how many items are valid and the
   positions of the invalid ones. *Expected:* for the four sample requests (with the original `SCHEMA`), `1` valid and invalid positions
   `[1, 2, 3]`.
3. **A limit.** Make the batch function answer `413` when it gets more than 100 items. *Expected:* 101 items give
   `413`, 100 items are processed.

Send your own API the worst input you can think of; every `500` you find is a bug to fix.

## Mini assignment

Train and save the house-price pipeline from the pipelines lesson, then build the FastAPI service above. Add a
`POST /predict/batch` endpoint that accepts a list of up to 100 houses, a request counter on `/health`, and three
tests with FastAPI's `TestClient` (valid request -> 200, unknown city -> 422, missing area -> 422). Write a
`README` section with an example `curl` command.

## Summary

* Serve the saved pipeline, loaded once at start-up, behind `POST /predict` and `GET /health`.
* Pydantic models validate input and document the API; invalid input is a 422, never a 500.
* Convert inputs to the training column layout and outputs to plain JSON types.
* Version the model and API, pin library versions, and log what the model saw and answered.
