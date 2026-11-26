"""Everything shared by train.py, predict.py, api.py and the tests:
column definitions, data loading and the scikit-learn Pipeline.

Why a Pipeline? It bundles preprocessing AND the model into one object. You call
.fit() once and .predict() on raw rows - the exact same scaling/encoding learned on the
training data is re-applied at prediction time. That prevents two classic bugs:
  * "training/serving skew" (preprocessing done differently in the API than in training)
  * "data leakage" (scaling statistics computed on test data during cross-validation)
"""
from pathlib import Path

import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import Ridge
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

PROJECT_DIR = Path(__file__).parent
DATA_PATH = PROJECT_DIR / "data" / "house_prices.csv"
MODEL_PATH = PROJECT_DIR / "models" / "house_price_model.joblib"

NUMERIC_FEATURES = ["area_sqft", "bedrooms", "bathrooms", "age_years", "distance_to_center_km", "has_garage"]
CATEGORICAL_FEATURES = ["neighborhood", "condition"]
FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES
TARGET = "price"

NEIGHBORHOODS = ["Downtown", "Riverside", "Hillside", "Suburb", "Industrial"]
CONDITIONS = ["poor", "fair", "good", "excellent"]

RANDOM_STATE = 42  # fixed seed -> reproducible splits and models


def load_data(path: Path = DATA_PATH) -> pd.DataFrame:
    return pd.read_csv(path)


def split_features_target(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series]:
    return df[FEATURES], df[TARGET]


def build_preprocessor() -> ColumnTransformer:
    """Different columns need different treatment - ColumnTransformer routes each group."""
    numeric = Pipeline(
        [
            ("impute", SimpleImputer(strategy="median")),  # fill gaps with the column median
            ("scale", StandardScaler()),  # mean 0, std 1 -> features on comparable scales
        ]
    )
    categorical = Pipeline(
        [
            ("impute", SimpleImputer(strategy="most_frequent")),
            # "Suburb" -> [0,0,0,1,0]. handle_unknown="ignore": an unseen category at
            # prediction time becomes all zeros instead of crashing the API.
            ("onehot", OneHotEncoder(handle_unknown="ignore")),
        ]
    )
    return ColumnTransformer(
        [
            ("num", numeric, NUMERIC_FEATURES),
            ("cat", categorical, CATEGORICAL_FEATURES),
        ]
    )


def candidate_models() -> dict:
    """Models compared by train.py. Always include a dumb baseline: a model is only
    useful if it clearly beats 'predict the average price for every house'."""
    return {
        "baseline_mean": DummyRegressor(strategy="mean"),
        "ridge": Ridge(alpha=1.0),
        "random_forest": RandomForestRegressor(n_estimators=300, min_samples_leaf=2, random_state=RANDOM_STATE, n_jobs=-1),
    }


def build_pipeline(model=None) -> Pipeline:
    return Pipeline([("preprocess", build_preprocessor()), ("model", model if model is not None else Ridge(alpha=1.0))])
