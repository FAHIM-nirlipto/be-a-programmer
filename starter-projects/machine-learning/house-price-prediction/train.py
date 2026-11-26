"""Train, evaluate and save the house price model.

    python train.py

Steps:
  1. load the CSV
  2. hold out 20% as a TEST set - never looked at until the very end
  3. on the remaining 80%, compare candidate models with 5-fold CROSS-VALIDATION
  4. refit the best one on the whole training set
  5. evaluate ONCE on the test set: MAE, RMSE, R2
  6. save the fitted pipeline + metadata with joblib
"""
import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import sklearn
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import KFold, cross_validate, train_test_split

from pipeline import DATA_PATH, MODEL_PATH, RANDOM_STATE, build_pipeline, candidate_models, load_data, split_features_target


def evaluate(y_true, y_pred) -> dict:
    return {
        "mae": float(mean_absolute_error(y_true, y_pred)),   # average absolute error, in dollars
        "rmse": float(root_mean_squared_error(y_true, y_pred)),  # punishes big misses more
        "r2": float(r2_score(y_true, y_pred)),   # 1.0 = perfect, 0.0 = no better than the mean
    }


def cross_validate_models(X_train, y_train, folds: int = 5) -> dict:
    """Return mean CV scores per candidate model. Each fold re-fits the WHOLE pipeline,
    so the scaler/encoder never see the fold they are evaluated on."""
    cv = KFold(n_splits=folds, shuffle=True, random_state=RANDOM_STATE)
    results = {}
    for name, model in candidate_models().items():
        scores = cross_validate(
            build_pipeline(model),
            X_train,
            y_train,
            cv=cv,
            scoring={"mae": "neg_mean_absolute_error", "rmse": "neg_root_mean_squared_error", "r2": "r2"},
        )
        results[name] = {
            "mae": float(-scores["test_mae"].mean()),  # sklearn maximises scores, so errors are negated
            "rmse": float(-scores["test_rmse"].mean()),
            "rmse_std": float(scores["test_rmse"].std()),
            "r2": float(scores["test_r2"].mean()),
        }
    return results


def train(data_path: Path = DATA_PATH, model_path: Path = MODEL_PATH, verbose: bool = True) -> dict:
    df = load_data(data_path)
    X, y = split_features_target(df)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=RANDOM_STATE)
    log = print if verbose else (lambda *a, **k: None)
    log(f"Loaded {len(df)} rows -> {len(X_train)} train / {len(X_test)} test\n")

    log("5-fold cross-validation on the training set:")
    log(f"  {'model':<15}{'MAE':>12}{'RMSE':>12}{'(+/- std)':>12}{'R2':>8}")
    cv_results = cross_validate_models(X_train, y_train)
    for name, s in cv_results.items():
        log(f"  {name:<15}{s['mae']:>12,.0f}{s['rmse']:>12,.0f}{s['rmse_std']:>12,.0f}{s['r2']:>8.3f}")

    best_name = min((n for n in cv_results if n != "baseline_mean"), key=lambda n: cv_results[n]["rmse"])
    log(f"\nBest model by CV RMSE: {best_name}")

    pipeline = build_pipeline(candidate_models()[best_name])
    pipeline.fit(X_train, y_train)
    test_metrics = evaluate(y_test, pipeline.predict(X_test))
    log("\nHold-out test set (seen for the first time now):")
    log(f"  MAE  = {test_metrics['mae']:,.0f}")
    log(f"  RMSE = {test_metrics['rmse']:,.0f}")
    log(f"  R2   = {test_metrics['r2']:.3f}")
    log(f"  (average price in test set: {y_test.mean():,.0f})")

    model_path.parent.mkdir(parents=True, exist_ok=True)
    artifact = {
        "pipeline": pipeline,
        "model_name": best_name,
        "features": list(X.columns),
        "test_metrics": test_metrics,
        "cv_results": cv_results,
        "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "sklearn_version": sklearn.__version__,  # loading with a different version may break
    }
    joblib.dump(artifact, model_path)
    model_path.with_suffix(".metrics.json").write_text(
        json.dumps({k: v for k, v in artifact.items() if k != "pipeline"}, indent=2), encoding="utf-8"
    )
    log(f"\nSaved model to {model_path}")
    return artifact


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--data", type=Path, default=DATA_PATH)
    parser.add_argument("--out", type=Path, default=MODEL_PATH)
    args = parser.parse_args()
    np.set_printoptions(suppress=True)
    train(args.data, args.out)
