# House Price Prediction - a complete scikit-learn project

Predict a house's sale price from its size, age, location and condition - and take the
model all the way from a CSV file to a tested HTTP API.

```
data/house_prices.csv --> eda.py --> train.py --> models/house_price_model.joblib --> predict.py
                                                                                  \-> api.py (FastAPI)
```

| What | Version (tested on Python 3.14.8, Windows 11) |
|---|---|
| pandas / numpy | 3.1.1 / 2.5.5 |
| scikit-learn / joblib | 1.9.1 / 1.6.0 |
| FastAPI / pydantic / uvicorn | 0.165.0 / 2.14.4 / 0.54.0 |
| pytest | 9.2.0 (20 tests) |

## 1. Set up

**Windows (PowerShell)**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

**Linux / macOS**

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

## 2. The data - `data/house_prices.csv`

300 rows of **synthetic, original** data made by `generate_data.py` (standard library only,
fixed seed, so `python generate_data.py` recreates the identical file). Because we wrote the
formula ourselves, we know the true answer - handy for checking what the model learned.

| Column | Type | Meaning |
|---|---|---|
| `area_sqft` | number | living area in square feet |
| `bedrooms`, `bathrooms` | integer | room counts |
| `age_years` | integer | age of the building |
| `distance_to_center_km` | number | distance to the city centre (about 3% missing) |
| `neighborhood` | category | Downtown, Riverside, Hillside, Suburb, Industrial |
| `has_garage` | 0 / 1 | garage or not |
| `condition` | category | poor, fair, good, excellent (about 3% missing) |
| `price` | integer | **target** - the sale price in USD |

The true price = a linear formula (area, rooms, age, distance, neighbourhood premium,
garage) multiplied by a condition factor, plus random noise with a standard deviation of
$20,000. That noise is the floor: no model can honestly get its error much below ~$20k.

## 3. Explore first - `python eda.py`

Prints shape, types, missing values, summary statistics, category counts, median price per
group, correlations with price, and possible outliers. Things it shows on this data:

- 9 missing distances and 8 missing conditions - the pipeline must **impute** them.
- `area_sqft` (0.78), `bedrooms` (0.73) and `bathrooms` (0.61) correlate most with price;
  `distance_to_center_km` is negative (-0.47).
- `has_garage` has a correlation of **0.00** although the formula adds $15,000 for a garage!
  Downtown houses (the most expensive) rarely have garages, which hides the effect. A
  lesson: correlation looks at one feature at a time; a model looks at all of them together.
- One house is more than 3 standard deviations above the mean price ($584,000) - large,
  new, Downtown, excellent condition, so it is a genuine value, not an error.

## 4. Train - `python train.py`

What `train.py` does, step by step (`pipeline.py` holds the shared building blocks):

1. **Load** the CSV with pandas.
2. **Train/test split** (80/20, `random_state=42`). The 60 test rows are locked away until
   the very end - they are our honest estimate of performance on new houses.
3. **Pipeline** = `ColumnTransformer` + model:
   - numeric columns -> `SimpleImputer(median)` -> `StandardScaler`
   - categorical columns -> `SimpleImputer(most_frequent)` -> `OneHotEncoder(handle_unknown="ignore")`
   - then the regression model.
   Because preprocessing lives *inside* the pipeline, it is re-learned on each training
   fold (no data leakage) and re-applied identically at prediction time.
4. **5-fold cross-validation** on the training set compares three candidates:
   a `DummyRegressor` baseline (always predicts the mean), `Ridge` regression and a
   `RandomForestRegressor`.
5. The model with the lowest CV RMSE is **refit** on all training rows and **evaluated once**
   on the test set: MAE, RMSE, R2.
6. The fitted pipeline plus metadata (feature list, metrics, scikit-learn version, time) is
   saved with **joblib** to `models/house_price_model.joblib`, and the metrics to
   `models/house_price_model.metrics.json`.

### Results I actually got

```
Loaded 300 rows -> 240 train / 60 test

5-fold cross-validation on the training set:
  model                   MAE        RMSE   (+/- std)      R2
  baseline_mean        80,754     100,126       8,136  -0.018
  ridge                16,833      21,149       2,515   0.954
  random_forest        29,801      38,616       5,081   0.848

Best model by CV RMSE: ridge

Hold-out test set (seen for the first time now):
  MAE  = 18,405
  RMSE = 22,855
  R2   = 0.931
  (average price in test set: 285,083)
```

How to read this:

- **MAE $18,405**: on average the prediction is off by about $18k on a ~$285k house (~6%).
- **RMSE $22,855** is close to the $20k noise we injected - the model has found almost all
  of the signal there is.
- **R2 0.931**: the model explains 93% of the variance in price. The baseline's R2 of about
  0 is exactly what "predict the average" should get.
- **Ridge beats the random forest** here because the true relationship is (almost) linear
  and we only have 240 training rows. Forests shine on non-linear data with more rows -
  never assume the fancier model wins; let cross-validation decide.
- Test scores are close to the CV scores, so the model is not overfitting.

## 5. Predict - `python predict.py`

```bash
python predict.py --area 1800 --bedrooms 3 --bathrooms 2 --age 15 \
                  --distance 8.5 --neighborhood Suburb --garage --condition good
# Predicted price: $317,915
```

## 6. Serve - `api.py`

```bash
uvicorn api:app --port 8001 --reload
```

Open http://localhost:8001/docs for Swagger UI, or:

```bash
curl -X POST http://localhost:8001/predict -H "Content-Type: application/json" \
  -d '{"area_sqft":1800,"bedrooms":3,"bathrooms":2,"age_years":15,"distance_to_center_km":8.5,"neighborhood":"Suburb","has_garage":true,"condition":"good"}'
# {"predicted_price":317900.0,"currency":"USD","model_name":"ridge"}
```

(On Windows PowerShell use `curl.exe` and keep the single quotes.)

- The pydantic model `HouseFeatures` validates the request: ranges (`area_sqft > 200`,
  `bedrooms 1-10`...), allowed categories (`Literal[...]`) and no unknown fields. Bad input
  gets **422** with the failing field named.
- The model is loaded once at startup (`lifespan`). Without a trained model the API still
  starts and `/predict` answers **503** "run train.py first".
- `GET /health` reports whether a model file is present.
- Port 8001 is used so it does not clash with the Student Management API on 8000.

## 7. Test - `python -m pytest -v`

20 tests, about 7 seconds. The tests train their own model into a temporary folder, so
they work on a fresh clone and never overwrite `models/`.

| File | Checks |
|---|---|
| `tests/test_data.py` | columns exist, 300 rows, target present and positive, value ranges, known categories, missing values < 10% |
| `tests/test_pipeline.py` | pipeline fits and predicts, R2 > 0.85 on hold-out, survives NaN/unknown categories, saved artifact has metrics and beats the baseline, a bigger house costs more |
| `tests/test_api.py` | `/health`, `/predict` returns a plausible price, 422 for bad/missing/unknown fields, 503 without a model |

## 8. Project layout

```
house-price-prediction/
├── data/house_prices.csv   the dataset (committed)
├── generate_data.py        recreates the dataset
├── pipeline.py             column lists, load_data(), build_pipeline(), candidate models
├── eda.py                  exploratory analysis printed to the terminal
├── train.py                CV model comparison, final fit, test metrics, joblib save
├── predict.py              load the model + predict one house (CLI)
├── api.py                  FastAPI service
├── models/                 trained model files (git-ignored - regenerate with train.py)
└── tests/                  pytest suite
```

## 9. Exercises

1. Add a feature `rooms_total = bedrooms + bathrooms`. Does CV RMSE improve? Why (not)?
2. Try `Ridge(alpha=...)` with several values, or use `GridSearchCV` to choose it.
3. Remove the `StandardScaler`. What happens to Ridge? To the random forest? Why?
4. Change `generate_data.py` to make price depend on `area_sqft ** 2`, regenerate, and
   retrain. Which model wins now?
5. Log every API prediction to a CSV file - the first step towards monitoring a model.

## Caveats

- The data is synthetic; real house prices have many more influences and much more noise.
- A model saved with one scikit-learn version may not load in another - that is why the
  version is stored in the artifact and pinned in `requirements.txt`.
- Only load joblib/pickle files you trust: loading one can run arbitrary code.
