"""Data checks: catch a broken or changed CSV before it silently ruins the model."""
from pipeline import CONDITIONS, FEATURES, NEIGHBORHOODS, TARGET


def test_expected_columns_present(data):
    assert set(FEATURES + [TARGET]) <= set(data.columns)


def test_enough_rows(data):
    assert len(data) == 300


def test_target_has_no_missing_and_is_positive(data):
    assert data[TARGET].notna().all()
    assert (data[TARGET] > 0).all()


def test_value_ranges_are_plausible(data):
    assert data["area_sqft"].between(200, 10_000).all()
    assert data["bedrooms"].between(1, 10).all()
    assert data["age_years"].between(0, 200).all()
    assert set(data["has_garage"].unique()) <= {0, 1}


def test_categories_are_known(data):
    assert set(data["neighborhood"].dropna()) <= set(NEIGHBORHOODS)
    assert set(data["condition"].dropna()) <= set(CONDITIONS)


def test_missing_values_are_rare(data):
    # The pipeline imputes gaps, but if a column is suddenly 50% empty something is wrong.
    assert (data[FEATURES].isna().mean() < 0.10).all()
