import pytest

from pipeline import load_data
from train import train


@pytest.fixture(scope="session")
def data():
    return load_data()


@pytest.fixture(scope="session")
def trained_model_path(tmp_path_factory):
    """Train once for the whole test session, into a temporary folder - the tests never
    depend on (or overwrite) the model you trained yourself in models/."""
    path = tmp_path_factory.mktemp("model") / "model.joblib"
    train(model_path=path, verbose=False)
    return path
