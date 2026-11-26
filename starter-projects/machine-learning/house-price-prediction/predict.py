"""Predict the price of one house from the command line.

    python predict.py --area 1800 --bedrooms 3 --bathrooms 2 --age 15 \
                      --distance 8.5 --neighborhood Suburb --garage --condition good
"""
import argparse
from functools import lru_cache
from pathlib import Path

import joblib
import pandas as pd

from pipeline import CONDITIONS, MODEL_PATH, NEIGHBORHOODS


@lru_cache(maxsize=4)  # load each model file once, not on every prediction
def load_model(path: Path = MODEL_PATH) -> dict:
    if not Path(path).exists():
        raise FileNotFoundError(f"No model at {path}. Run `python train.py` first.")
    return joblib.load(path)


def predict_price(house: dict, model_path: Path = MODEL_PATH) -> float:
    """`house` uses the CSV column names, e.g. {"area_sqft": 1800, "neighborhood": "Suburb", ...}."""
    artifact = load_model(Path(model_path))
    row = pd.DataFrame([house], columns=artifact["features"])  # a one-row table, columns in training order
    return float(artifact["pipeline"].predict(row)[0])


def main() -> None:
    parser = argparse.ArgumentParser(description="Predict a house price")
    parser.add_argument("--area", type=float, required=True, help="living area in square feet")
    parser.add_argument("--bedrooms", type=int, required=True)
    parser.add_argument("--bathrooms", type=int, required=True)
    parser.add_argument("--age", type=int, required=True, help="age of the building in years")
    parser.add_argument("--distance", type=float, required=True, help="km to the city centre")
    parser.add_argument("--neighborhood", choices=NEIGHBORHOODS, required=True)
    parser.add_argument("--garage", action="store_true", help="the house has a garage")
    parser.add_argument("--condition", choices=CONDITIONS, default="good")
    parser.add_argument("--model", type=Path, default=MODEL_PATH)
    args = parser.parse_args()

    house = {
        "area_sqft": args.area,
        "bedrooms": args.bedrooms,
        "bathrooms": args.bathrooms,
        "age_years": args.age,
        "distance_to_center_km": args.distance,
        "has_garage": int(args.garage),
        "neighborhood": args.neighborhood,
        "condition": args.condition,
    }
    price = predict_price(house, args.model)
    print(f"Predicted price: ${price:,.0f}")


if __name__ == "__main__":
    main()
