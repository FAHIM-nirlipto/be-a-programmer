"""The pipeline trains, handles messy input, and is clearly better than a baseline."""
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split

from pipeline import FEATURES, RANDOM_STATE, build_pipeline, split_features_target
from predict import predict_price


def test_pipeline_fits_and_predicts_one_value_per_row(data):
    X, y = split_features_target(data)
    pipe = build_pipeline().fit(X, y)
    predictions = pipe.predict(X.head(10))
    assert predictions.shape == (10,)
    assert np.isfinite(predictions).all()


def test_pipeline_beats_a_reasonable_quality_bar(data):
    X, y = split_features_target(data)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=RANDOM_STATE)
    score = build_pipeline().fit(X_train, y_train).score(X_test, y_test)  # R2
    assert score > 0.85


def test_missing_and_unknown_values_do_not_crash(data):
    X, y = split_features_target(data)
    pipe = build_pipeline().fit(X, y)
    messy = pd.DataFrame(
        [{**X.iloc[0].to_dict(), "distance_to_center_km": np.nan, "neighborhood": "Atlantis", "condition": None}]
    )
    assert np.isfinite(pipe.predict(messy[FEATURES])).all()


def test_saved_artifact_contains_model_and_metrics(trained_model_path):
    artifact = joblib.load(trained_model_path)
    assert artifact["features"] == FEATURES
    assert artifact["test_metrics"]["r2"] > 0.85
    assert artifact["cv_results"]["baseline_mean"]["rmse"] > artifact["test_metrics"]["rmse"]


def test_bigger_house_costs_more(trained_model_path):
    house = {
        "area_sqft": 1200, "bedrooms": 3, "bathrooms": 2, "age_years": 20,
        "distance_to_center_km": 10, "has_garage": 1, "neighborhood": "Suburb", "condition": "good",
    }
    small = predict_price(house, trained_model_path)
    large = predict_price({**house, "area_sqft": 2400}, trained_model_path)
    assert large > small
