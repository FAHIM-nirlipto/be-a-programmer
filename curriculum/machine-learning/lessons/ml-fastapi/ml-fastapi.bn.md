---
title: "FastAPI দিয়ে মডেল serve করা"
objectives:
  - train করা pipeline কীভাবে একটি prediction API হয়, যা অন্য সিস্টেম HTTP-তে কল করে, তা ব্যাখ্যা করা।
  - request body validate করা এবং crash না করে পরিষ্কার 4xx error ফেরত দেওয়া।
  - Pydantic model, একটি /health endpoint ও একটি /predict endpoint সহ FastAPI app বানানো।
  - start-up-এ মডেল একবার load করা এবং API ও মডেলকে version করা।
quiz:
  - question: একটি prediction API-তে train করা মডেল কোথায় load করা উচিত?
    options:
      - "/predict ফাংশনের ভেতরে, প্রতিটি রিকোয়েস্টে"
      - "application চালু হওয়ার সময় একবার, তারপর প্রতিটি রিকোয়েস্ট সেটিই ব্যবহার করে"
      - "ব্রাউজারে"
      - "প্রতিটি রিকোয়েস্টের জন্য নতুন করে train করতে হবে"
    explanation: মডেল ফাইল load করতে কয়েক সেকেন্ড লাগতে পারে। start-up-এ (বা lifespan handler-এ) একবার load করে ভাগ করে নিন।
  - question: 'একটি client পাঠাল {"area_sqft": "big"}। Pydantic model-এ area_sqft float ঘোষণা করা থাকলে FastAPI কী ফেরত দেয়?'
    options:
      - "200 ও একটি অনুমান"
      - "500 Internal Server Error"
      - "422 Unprocessable Entity, সাথে ভুল field-এর বর্ণনা"
      - "404 Not Found"
    explanation: আপনার কোড চলার আগেই FastAPI body-কে Pydantic model-এর সাথে validate করে এবং প্রতিটি সমস্যার বিবরণ সহ 422 দেয়।
  - question: এটি কী প্রিন্ট করে?
    explanation: json.loads একটি JSON অবজেক্টকে dict বানায়; dict-এ sorted() তার key গুলো ফেরত দেয়। 900-এ দশমিক নেই, তাই এটি int হয়।
  - question: প্রতিটি prediction response-এ মডেল version কেন ফেরত দেবেন?
    options:
      - "পেশাদার দেখায়"
      - "যাতে debug বা monitor করার সময় অনুমানগুলোকে ঠিক যে মডেল বানিয়েছে তার সাথে মেলানো যায়"
      - "FastAPI বাধ্য করে"
      - "response বড় করতে"
    explanation: অভিযোগ এলে বা metric সরে গেলে জানতে হয় কোন মডেল version কোন অনুমান দিয়েছিল।
  - question: এটি কী প্রিন্ট করে?
    explanation: পাইথনে bool হলো int-এর subclass, তাই হাতে লেখা সংখ্যা যাচাইয়ে boolean-কে আলাদাভাবে বাদ দিতে হয়। সংখ্যার মতো দেখতে string তবুও string।
  - question: আপনাকে ইনপুট field area_sqft-এর নাম বদলে area_m2 করতে হবে, আর তিনটি অন্য টিম আপনার API কল করে। নিরাপদ উপায় কোনটি?
    options:
      - "নাম বদলে পরে তাদের ইমেইল করুন"
      - "নতুন field সহ /v2/predict প্রকাশ করুন, /v1 চালু রাখুন, আর caller-রা সরে যাওয়ার পরেই v1 সরান"
      - "যেকোনো field নাম গ্রহণ করুন"
      - "পুরনো নামের জন্য 500 ফেরত দিন"
    explanation: রিকোয়েস্টের আকার একটি চুক্তি। নতুন version প্রতিটি caller-কে নিজের সময়ে সরতে দেয়।
exercise:
  prompt: >
    একটি prediction API-র যে request handler দরকার সেটি শুধু standard library দিয়ে লিখুন। `handle(raw)` কাঁচা request body
    পায় এবং `(status, body_dict)` ফেরত দেয়: parse না হলে `400 {"detail": "invalid JSON"}`; `422` সাথে detail
    `area_sqft must be a positive number` (না থাকলে, সংখ্যা না হলে, boolean হলে বা <= 0 হলে), `city is required`, অথবা
    `unknown city: X`; নইলে `200 {"price_k": P, "model_version": "1.0"}` যেখানে
    `P = round(400 + 4.1 * area_sqft + CITY[city], 1)`। প্রোগ্রাম প্রতিটি রিকোয়েস্টের জন্য `status json.dumps(body)` প্রিন্ট
    করে। starter কোড কোনো validation করে না এবং সব সমস্যাকে 500 বানায়।
  hint: "এই ক্রমে যাচাই করুন: try/except json.JSONDecodeError-এর ভেতরে json.loads; তারপর area (isinstance(v, (int, float)) and not isinstance(v, bool) and v > 0); তারপর data-তে 'city' আছে কি না; তারপর CITY-তে city আছে কি না।"
---

## কেন এটা গুরুত্বপূর্ণ

notebook-এর মডেল সাহায্য করে ঠিক একজনকে। কাজে লাগতে হলে তার অনুমান পৌঁছাতে হবে ওয়েবসাইট, মোবাইল app, spreadsheet macro বা
আরেকটি service-এ - আর প্রচলিত উপায় হলো **HTTP API**: client feature গুলো সহ JSON রিকোয়েস্ট পাঠায়, server JSON অনুমান দিয়ে
উত্তর দেয়। এ কাজে FastAPI সবচেয়ে জনপ্রিয় পাইথন framework হয়ে উঠেছে, কারণ এটি দ্রুত, type hint থেকে ইনপুট আপনাআপনি validate
করে এবং বিনামূল্যে interactive documentation বানায়। "মডেলটিকে একটি API-র পেছনে রাখতে পারবেন?" - ML ইঞ্জিনিয়ারকে প্রথম যে
প্রশ্নগুলো করা হয় তার একটি এটি।

নিজের কম্পিউটারে install করুন (FastAPI কোডটি "নিজের কম্পিউটারে চালান"; exercise-টি validation logic বানায় standard library
দিয়ে):

```bash
pip install "fastapi>=0.115" "uvicorn[standard]>=0.30" "scikit-learn>=1.5" "pandas>=2.2" joblib
```

## সহজ ব্যাখ্যা

serving-এর প্রবাহে পাঁচটি অংশ:

1. **offline-এ train করুন** এবং পুরো pipeline (preprocessing + মডেল) `joblib.dump` দিয়ে save করুন।
2. API চালু হলে **একবার load করুন**। প্রতিটি রিকোয়েস্ট memory-র সেই একই অবজেক্ট ব্যবহার করে।
3. **ইনপুট validate করুন।** প্রত্যাশিত body-কে একটি **Pydantic model** হিসেবে ঘোষণা করুন - field-এর নাম, type, range, অনুমোদিত
   মান। FastAPI আপনার কোড চলার আগেই ভুল রিকোয়েস্টকে **422** ও পরিষ্কার মেসেজ দিয়ে ফিরিয়ে দেয়।
4. **অনুমান করুন।** validate করা body-কে training-এ ব্যবহৃত একই টেবিল আকারে (একই column নাম) বদলান, `pipeline.predict` কল করুন,
   আর NumPy সংখ্যাকে সাধারণ পাইথন float বানান।
5. response model দিয়ে **উত্তর দিন**: অনুমান ও `model_version`-এর মতো দরকারি metadata।

একটি **`GET /health`** endpoint যোগ করুন যাতে load balancer ও Docker জানে service সচল আছে, আর API-র চুক্তি স্থির রাখুন: ইনপুট
field বদলালে API version করুন (`/v2/predict`)।

যে HTTP status code গুলো ব্যবহার করবেন: **200** সফল, **400** ভুল গঠনের রিকোয়েস্ট (JSON নয়), **422** বৈধ JSON কিন্তু ভুল field,
**500** server-এর bug (খারাপ ইনপুটের উত্তর কখনোই এটি হওয়া উচিত নয়), **503** মডেল এখনো load হয়নি।
(body বৈধ JSON না হলে FastAPI নিজে 400 নয়, **422** দেয়; 400 হলো আমাদের হাতে লেখা validator-এর মেনে চলা রীতি।)

## বাস্তব জীবনের উপমা

রেস্তোরাঁর রান্নাঘরকে (মডেল) রক্ষা করে ওয়েটার (API)। ক্রেতা রান্নাঘরে ঢোকেন না; নির্দিষ্ট পছন্দের মেনু (schema) থেকে অর্ডার
দেন। মেনুতে নেই এমন পদ চাইলে ওয়েটার ভদ্রভাবে জানিয়ে দেন (422), বাবুর্চিকে ঘাবড়ে যেতে দেন না (500)। বাবুর্চি দোকান খোলার আগেই
সস বানিয়ে রেখেছেন (start-up-এ মডেল load), তাই প্রতিটি অর্ডার দ্রুত হয়।

## ছবিতে ব্যাখ্যা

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

## কোড উদাহরণ

`app.py` - একটি পূর্ণ prediction service (নিজের কম্পিউটারে `uvicorn app:app --reload` দিয়ে চালান, তারপর
`http://127.0.0.1:8000/docs` খুলুন):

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

অন্য প্রোগ্রাম থেকে কল করা:

```python norun
import requests
r = requests.post("http://127.0.0.1:8000/predict",
                  json={"area_sqft": 1000, "bedrooms": 2, "bathrooms": 2, "city": "Dhaka"})
print(r.status_code, r.json())
```

FastAPI ও Pydantic আপনার হয়ে যা করে, standard library দিয়ে লিখে দেওয়া হলো যাতে চালাতে পারেন:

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

## ধাপে ধাপে বিশ্লেষণ

1. `lifespan` ফাংশনটি start-up-এ একবার চলে: save করা pipeline-কে `state`-এ load করে। রিকোয়েস্ট কখনো disk ছোঁয় না।
2. `House` হলো চুক্তি। `Field(gt=200, lt=10_000)` অসম্ভব ক্ষেত্রফল ফিরিয়ে দেয়; `Literal[...]` শহরকে জানা মানে সীমাবদ্ধ রাখে;
   ঐচ্ছিক field-এর default `None`, যা pipeline-এর imputer training median-এ বদলে দেয়।
3. FastAPI `house: House` type hint পড়ে JSON body parse ও validate করে, আর কিছু ভুল থাকলে সমস্যার তালিকা সহ 422 দেয় - আপনার
   ফাংশন শুধু বৈধ ডেটাই দেখে।
4. `house.model_dump()` (Pydantic v2) একটি dict দেয়; এক row-এর DataFrame-এ মুড়লে `ColumnTransformer`-এর প্রত্যাশিত column নাম
   বজায় থাকে।
5. `float(...)` NumPy মানকে JSON-এ রূপান্তরযোগ্য পাইথন float বানায়। response model আউটপুটের আকার document ও বাধ্যতামূলক করে।
6. `/health` দিয়ে Docker, Kubernetes বা load balancer service যাচাই করে। মডেল না থাকলে 503 ফেরত দিলে caller বোঝে ভাঙা উত্তরে
   ভরসা না করে পরে আবার চেষ্টা করতে হবে।
7. সাধারণ পাইথন সংস্করণটি দেখায় validation আসলে কী: parse করা, type যাচাই (সাবধান: পাইথনে `True` একটি `int`), range ও অনুমোদিত
   মান যাচাই, আর FastAPI-র মতো সব error একটি গোছানো লিস্টে জড়ো করা।

## আরেকটি উদাহরণ

প্রথম উদাহরণ একটি request body যাচাই করেছিল। আসল service-কে **ভুল path, ভুল method এবং মডেল প্রস্তুত হওয়ার আগে আসা
রিকোয়েস্টেরও** উত্তর দিতে হয়, আর `/v1`-এর client না ভেঙে `/v2` যোগ করতে হয়। web framework-এর router আপনার হয়ে এটিই করে।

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

এখানে নতুন যা আছে:

* load হওয়ার আগে `/health` ও `/v1/predict` দুটোই 503 দেয়, যা caller-কে বলে "পরে আবার চেষ্টা করুন"।
* load হওয়ার পর v1 ফেরত দেয় `(200, {'price_k': 5850.0})`, আর v2 একই দাম সাথে `'currency': 'BDT'`। v1-এর response বদলায়নি বলে
  পুরনো client ঠিকই কাজ করে।
* `GET /v1/predict` দেয় 405 (path আছে, method নেই) আর `/predict` দেয় 404।
* FastAPI-তে 404 ও 405 উত্তর আপনাআপনি পান; 503 যাচাইটি আপনাকেই লিখতে হয়।

## সাধারণ ভুলগুলো

* **endpoint-এর ভেতরে মডেল load করা** - প্রতিটি রিকোয়েস্ট load-এর খরচ দেয়।
* Pydantic model-এর বদলে **`dict` গ্রহণ করা**, ফলে টাইপো ও ভুল type মডেলে পৌঁছে 500 error বা নীরব আজগুবি ফলাফল দেয়।
* **API-তে training-এর চেয়ে ভিন্ন preprocessing** - বরং পুরো pipeline save ও load করুন।
* **NumPy type ফেরত দেওয়া**, যা FastAPI সবসময় serialise করতে পারে না; `float()` / `.tolist()` দিয়ে বদলান।
* **সংস্করণ pin না করা**: scikit-learn 1.5-এ save করা মডেল অন্য সংস্করণে load না-ও হতে পারে। `requirements.txt`-এ
  `scikit-learn==<training version>` pin করুন।
* **ইনপুট, আউটপুট ও মডেল version log না করা**, ফলে পরে monitoring ও debugging অসম্ভব হয়ে যায়।

## নিজে চেষ্টা করুন

তিনটি ছোট অনুশীলন। এই লেসনের standard-library validator থেকে শুরু করুন।

1. **নতুন একটি field।** `SCHEMA`-তে `"bathrooms": (int, 1, 10)` যোগ করে এটি ছাড়া প্রথম রিকোয়েস্টটি পাঠান। *প্রত্যাশিত:* status
   `422`, আর `bathrooms`-এর জন্য মেসেজ `must be a int`।
2. **batch endpoint।** `validate_batch(list_of_json)` লিখুন যা কতগুলো item বৈধ এবং অবৈধগুলোর অবস্থান ফেরত দেয়। *প্রত্যাশিত:*
   চারটি নমুনা রিকোয়েস্টের জন্য (মূল `SCHEMA` সহ) `1`টি বৈধ এবং অবৈধ অবস্থান `[1, 2, 3]`।
3. **একটি সীমা।** 100-এর বেশি item পেলে batch ফাংশন যেন `413` দেয়। *প্রত্যাশিত:* 101টি item-এ `413`, 100টি item process হয়।

যত খারাপ ইনপুট ভাবতে পারেন সব আপনার API-তে পাঠান; প্রতিটি `500` হলো সারানোর মতো একটি bug।

## ছোট অ্যাসাইনমেন্ট

pipeline লেসনের house-price pipeline train করে save করুন, তারপর উপরের FastAPI service বানান। একটি `POST /predict/batch` endpoint
যোগ করুন যা সর্বোচ্চ 100টি বাড়ির লিস্ট নেয়, `/health`-এ একটি request counter, আর FastAPI-র `TestClient` দিয়ে তিনটি test (বৈধ
রিকোয়েস্ট -> 200, অজানা শহর -> 422, area নেই -> 422)। একটি উদাহরণ `curl` কমান্ড সহ `README` অংশ লিখুন।

## সারসংক্ষেপ

* save করা pipeline serve করুন, start-up-এ একবার load করে, `POST /predict` ও `GET /health`-এর পেছনে।
* Pydantic model ইনপুট validate করে এবং API document করে; ভুল ইনপুট মানে 422, কখনো 500 নয়।
* ইনপুটকে training-এর column বিন্যাসে আর আউটপুটকে সাধারণ JSON type-এ বদলান।
* মডেল ও API version করুন, library-র সংস্করণ pin করুন, আর মডেল কী দেখল ও কী উত্তর দিল তা log করুন।
