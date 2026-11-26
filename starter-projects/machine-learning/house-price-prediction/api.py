"""Serve the trained model over HTTP with FastAPI.

    uvicorn api:app --port 8001 --reload
    open http://localhost:8001/docs   (interactive Swagger UI, generated from the pydantic models)

The pydantic model validates every request BEFORE it reaches the model: a negative area or
an unknown neighbourhood is rejected with 422 and a clear message, instead of producing a
nonsense price.
"""
import os
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from pipeline import MODEL_PATH
from predict import load_model, predict_price


class HouseFeatures(BaseModel):
    model_config = ConfigDict(
        extra="forbid",  # reject unknown fields (typos like "bedroms")
        json_schema_extra={
            "example": {
                "area_sqft": 1800,
                "bedrooms": 3,
                "bathrooms": 2,
                "age_years": 15,
                "distance_to_center_km": 8.5,
                "neighborhood": "Suburb",
                "has_garage": True,
                "condition": "good",
            }
        },
    )

    area_sqft: float = Field(gt=200, le=10_000, description="Living area in square feet")
    bedrooms: int = Field(ge=1, le=10)
    bathrooms: int = Field(ge=1, le=10)
    age_years: int = Field(ge=0, le=200)
    distance_to_center_km: float = Field(ge=0, le=100)
    neighborhood: Literal["Downtown", "Riverside", "Hillside", "Suburb", "Industrial"]
    has_garage: bool
    condition: Literal["poor", "fair", "good", "excellent"]


class Prediction(BaseModel):
    predicted_price: float
    currency: str = "USD"
    model_name: str


def model_path() -> Path:
    # An environment variable lets tests (and deployments) point at a different file.
    return Path(os.environ.get("MODEL_PATH", MODEL_PATH))


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load the model once at startup, not on the first request. If it is missing we still
    # start, and /predict explains what to do (503) - friendlier than a crash.
    try:
        load_model(model_path())
    except FileNotFoundError as error:
        print(f"WARNING: {error}")
    yield


app = FastAPI(title="House Price Prediction API", version="1.0.0", lifespan=lifespan)


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "model_loaded": model_path().exists()}


@app.post("/predict", response_model=Prediction)
def predict(features: HouseFeatures) -> Prediction:
    path = model_path()
    try:
        artifact = load_model(path)
    except FileNotFoundError as error:
        raise HTTPException(status_code=503, detail=str(error))
    house = features.model_dump()
    house["has_garage"] = int(house["has_garage"])  # the model was trained on 0/1
    price = predict_price(house, path)
    return Prediction(predicted_price=round(price, -2), model_name=artifact["model_name"])
