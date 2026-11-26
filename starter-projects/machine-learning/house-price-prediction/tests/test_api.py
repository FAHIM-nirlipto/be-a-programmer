"""API tests with FastAPI's TestClient - no real server needed."""
import pytest
from fastapi.testclient import TestClient

from api import app

VALID_HOUSE = {
    "area_sqft": 1800,
    "bedrooms": 3,
    "bathrooms": 2,
    "age_years": 15,
    "distance_to_center_km": 8.5,
    "neighborhood": "Suburb",
    "has_garage": True,
    "condition": "good",
}


@pytest.fixture
def client(trained_model_path, monkeypatch):
    monkeypatch.setenv("MODEL_PATH", str(trained_model_path))
    with TestClient(app) as test_client:  # `with` runs the startup (lifespan) code
        yield test_client


def test_health(client):
    assert client.get("/health").json() == {"status": "ok", "model_loaded": True}


def test_predict_returns_a_price(client):
    response = client.post("/predict", json=VALID_HOUSE)
    assert response.status_code == 200
    body = response.json()
    assert 50_000 < body["predicted_price"] < 1_000_000
    assert body["currency"] == "USD"
    assert body["model_name"]


@pytest.mark.parametrize(
    "field, bad_value",
    [("area_sqft", -5), ("bedrooms", 0), ("neighborhood", "Atlantis"), ("condition", "brand new")],
)
def test_invalid_input_is_rejected_with_422(client, field, bad_value):
    response = client.post("/predict", json={**VALID_HOUSE, field: bad_value})
    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"][-1] == field


def test_missing_field_is_rejected(client):
    house = dict(VALID_HOUSE)
    del house["bedrooms"]
    assert client.post("/predict", json=house).status_code == 422


def test_unknown_field_is_rejected(client):
    assert client.post("/predict", json={**VALID_HOUSE, "bedroms": 3}).status_code == 422


def test_missing_model_gives_503(tmp_path, monkeypatch):
    monkeypatch.setenv("MODEL_PATH", str(tmp_path / "does-not-exist.joblib"))
    with TestClient(app) as client:
        response = client.post("/predict", json=VALID_HOUSE)
    assert response.status_code == 503
    assert "train.py" in response.json()["detail"]
