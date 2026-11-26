"""Generate the synthetic dataset data/house_prices.csv (300 rows).

The data is ORIGINAL and made up: prices come from a known formula plus random noise.
That is useful for learning - you know the "true" relationships, so you can check whether
the model found them. Real data is messier; the ideas are the same.

Uses only the standard library and a fixed random seed, so everyone gets the same file:
    python generate_data.py
"""
import csv
import random
from pathlib import Path

OUTPUT = Path(__file__).parent / "data" / "house_prices.csv"
ROWS = 300
SEED = 2026

NEIGHBORHOOD_PREMIUM = {"Downtown": 90_000, "Riverside": 60_000, "Hillside": 40_000, "Suburb": 15_000, "Industrial": -20_000}
CONDITION_FACTOR = {"poor": 0.85, "fair": 0.95, "good": 1.00, "excellent": 1.10}


def make_row(rng: random.Random) -> dict:
    neighborhood = rng.choices(list(NEIGHBORHOOD_PREMIUM), weights=[2, 2, 2, 4, 1])[0]
    bedrooms = rng.choices([1, 2, 3, 4, 5], weights=[1, 3, 4, 3, 1])[0]
    bathrooms = max(1, min(4, bedrooms - rng.choice([0, 1, 1, 2])))
    area_sqft = round(rng.gauss(450 + 380 * bedrooms, 150))
    age_years = rng.randint(0, 80)
    distance_km = round(rng.uniform(0.5, 4) if neighborhood == "Downtown" else rng.uniform(2, 30), 1)
    has_garage = rng.random() < (0.3 if neighborhood == "Downtown" else 0.7)
    condition = rng.choices(list(CONDITION_FACTOR), weights=[1, 3, 5, 2])[0]

    # The "true" price formula the model has to discover.
    price = (
        40_000
        + 130 * area_sqft
        + 8_000 * bedrooms
        + 10_000 * bathrooms
        - 900 * age_years
        - 2_500 * distance_km
        + NEIGHBORHOOD_PREMIUM[neighborhood]
        + (15_000 if has_garage else 0)
    ) * CONDITION_FACTOR[condition]
    price += rng.gauss(0, 20_000)  # everything the formula does not capture
    price = max(50_000, round(price, -3))  # round to the nearest 1,000

    row = {
        "area_sqft": area_sqft,
        "bedrooms": bedrooms,
        "bathrooms": bathrooms,
        "age_years": age_years,
        "distance_to_center_km": distance_km,
        "neighborhood": neighborhood,
        "has_garage": int(has_garage),
        "condition": condition,
        "price": int(price),
    }
    # Real datasets have gaps. Blank out ~3% of two columns so the pipeline must impute.
    if rng.random() < 0.03:
        row["distance_to_center_km"] = ""
    if rng.random() < 0.03:
        row["condition"] = ""
    return row


def main() -> None:
    rng = random.Random(SEED)
    rows = [make_row(rng) for _ in range(ROWS)]
    OUTPUT.parent.mkdir(exist_ok=True)
    with OUTPUT.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    print(f"Wrote {len(rows)} rows to {OUTPUT}")


if __name__ == "__main__":
    main()
