"""Exploratory data analysis - in plain Python, no notebook needed.

    python eda.py

Before training anything, LOOK at the data: size, types, missing values, ranges,
outliers, and which features move together with the price.
"""
import pandas as pd

from pipeline import CATEGORICAL_FEATURES, NUMERIC_FEATURES, TARGET, load_data


def section(title: str) -> None:
    print(f"\n=== {title} " + "=" * (70 - len(title)))


def main() -> None:
    pd.set_option("display.width", 120)
    pd.set_option("display.float_format", "{:,.2f}".format)
    df = load_data()

    section("Shape and types")
    print(f"{df.shape[0]} rows x {df.shape[1]} columns")
    print(df.dtypes.to_string())

    section("First rows")
    print(df.head().to_string())

    section("Missing values per column")
    missing = df.isna().sum()
    print(missing[missing > 0].to_string() if missing.any() else "none")

    section("Numeric summary")
    print(df[NUMERIC_FEATURES + [TARGET]].describe().T.to_string())

    section("Categorical columns")
    for col in CATEGORICAL_FEATURES:
        print(f"\n{col}:")
        print(df[col].value_counts(dropna=False).to_string())

    section("Median price by neighbourhood")
    print(df.groupby("neighborhood")[TARGET].agg(["count", "median", "mean"]).sort_values("median").to_string())

    section("Median price by condition")
    print(df.groupby("condition")[TARGET].median().sort_values().to_string())

    section("Correlation of numeric features with price")
    # +1 = rise together, -1 = one rises as the other falls, 0 = no LINEAR relation
    print(df[NUMERIC_FEATURES + [TARGET]].corr()[TARGET].drop(TARGET).sort_values().to_string())

    section("Possible outliers (price more than 3 std from the mean)")
    z = (df[TARGET] - df[TARGET].mean()) / df[TARGET].std()
    outliers = df[z.abs() > 3]
    print(outliers.to_string() if len(outliers) else "none")


if __name__ == "__main__":
    main()
