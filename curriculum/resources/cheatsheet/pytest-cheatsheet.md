---
id: pytest-cheatsheet
title: pytest Cheat Sheet
category: cheatsheet
tracks: [python, django, qa-automation]
languages: [python, bash]
summary: Running, selecting and writing pytest tests - asserts, raises, approx, fixtures, conftest, parametrize, marks, monkeypatch, tmp_path, capsys and coverage on one page.
---
# pytest Cheat Sheet

Install in your venv with `python -m pip install pytest` (pytest 8+). Tests live in `tests/test_*.py`, test
functions are named `test_*`, and you check results with plain `assert`.

## Running tests

| Command | What it does |
|---|---|
| `python -m pytest` | run everything (also puts the current folder on `sys.path`) |
| `python -m pytest -q` | quiet output |
| `python -m pytest -v` | one line per test |
| `python -m pytest tests/test_cart.py` | one file |
| `python -m pytest tests/test_cart.py::test_total` | one test |
| `python -m pytest -k "discount and not slow"` | tests whose names match an expression |
| `python -m pytest -m slow` | tests with a mark |
| `python -m pytest -x` | stop at the first failure |
| `python -m pytest --maxfail=3` | stop after 3 failures |
| `python -m pytest --lf` / `--ff` | only last failures / failures first |
| `python -m pytest -s` | show `print` output (disable capturing) |
| `python -m pytest -l` | show local variables in tracebacks |
| `python -m pytest --pdb` | open the debugger at the first failure |
| `python -m pytest --durations=5` | list the 5 slowest tests |
| `python -m pytest --collect-only -q` | list tests without running them |

## Asserting

```python
import math
import pytest


def test_basic():
    assert add(2, 3) == 5
    assert "error" not in message
    assert items == [1, 2, 3]                       # pytest shows a diff on failure
    assert isinstance(result, dict), "result must be a dict"   # custom message


def test_floats():
    assert 0.1 + 0.2 == pytest.approx(0.3)
    assert [0.1 + 0.2, 1.0] == pytest.approx([0.3, 1.0])
    assert math.isclose(price, 9.99, rel_tol=1e-9)


def test_raises():
    with pytest.raises(ValueError, match=r"must be positive"):
        withdraw(-5)

    with pytest.raises(KeyError) as excinfo:
        lookup("missing")
    assert excinfo.value.args[0] == "missing"


def test_warns():
    with pytest.warns(DeprecationWarning):
        old_function()
```

## Parametrize

```python
@pytest.mark.parametrize(
    ("score", "grade"),
    [(95, "A"), (90, "A"), (89, "B"), (0, "F")],
    ids=["high", "boundary-90", "boundary-89", "zero"],
)
def test_grade(score, grade):
    assert to_grade(score) == grade


@pytest.mark.parametrize("bad", ["", "abc", "-1"])
def test_rejects_bad_input(bad):
    with pytest.raises(ValueError):
        parse_qty(bad)
```

Each tuple becomes its own test: `test_grade[boundary-89]`. Stacking two parametrize decorators runs the cartesian
product.

## Fixtures

```python
@pytest.fixture
def cart():
    return Cart(items=[Item("pen", 10, 2)])          # fresh object for every test


@pytest.fixture
def db():
    con = sqlite3.connect(":memory:")
    create_schema(con)
    yield con                                        # the test runs here
    con.close()                                      # teardown, even if the test failed


@pytest.fixture(scope="session")
def big_dataset():
    return load_fixture_file("orders.json")          # built once for the whole run


def test_total(cart):                                # requested by parameter name
    assert cart.total() == 20


def test_insert(db):
    db.execute("INSERT INTO users (email) VALUES (?)", ("a@x.com",))
    assert db.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 1
```

| Scope | Created once per |
|---|---|
| `function` (default) | test |
| `class` | test class |
| `module` | test file |
| `session` | whole run |

Put shared fixtures in `tests/conftest.py`; pytest finds them automatically, no import needed.
`@pytest.fixture(autouse=True)` applies a fixture to every test in its scope.

## Built-in fixtures you will use most

```python
def test_writes_report(tmp_path):                    # unique temporary directory (pathlib.Path)
    out = tmp_path / "report.txt"
    write_report(out)
    assert out.read_text(encoding="utf-8").startswith("Total")


def test_env(monkeypatch):                           # temporary changes, undone after the test
    monkeypatch.setenv("API_URL", "http://test")
    monkeypatch.setattr("shop.payments.charge", lambda amount: "ok")
    monkeypatch.delenv("DEBUG", raising=False)


def test_output(capsys):                             # capture stdout / stderr
    main(["--version"])
    captured = capsys.readouterr()
    assert captured.out.strip() == "1.2.0"


def test_logs(caplog):                               # capture log records
    with caplog.at_level("WARNING"):
        process([])
    assert "empty input" in caplog.text
```

Others: `tmp_path_factory`, `capfd`, `recwarn`, `request` (fixture introspection), `pytestconfig`.

## Marks

```python
@pytest.mark.skip(reason="feature not built yet")
def test_export_pdf(): ...

@pytest.mark.skipif(sys.platform == "win32", reason="POSIX permissions only")
def test_chmod(): ...

@pytest.mark.xfail(reason="known rounding bug #42", strict=True)
def test_rounding(): ...

@pytest.mark.slow                                    # custom mark - register it in config
def test_full_import(): ...
```

## Configuration (`pyproject.toml`)

```toml
[tool.pytest.ini_options]
testpaths = ["tests"]
addopts = "-ra --strict-markers"
markers = ["slow: tests that take more than a second"]
```

## Mocking quickly

```python
from unittest.mock import Mock, patch

def test_notifier_called():
    notifier = Mock()
    checkout(cart, notifier=notifier)               # dependency injection makes this easy
    notifier.send.assert_called_once_with("rina@example.com", "Order confirmed")


def test_with_patch():
    with patch("shop.client.requests.get") as fake_get:
        fake_get.return_value.status_code = 200
        fake_get.return_value.json.return_value = {"temp": 31}
        assert get_temp("Dhaka") == 31
```

Patch the name **where it is used** (`shop.client.requests.get`), not where it is defined.

## Async tests

pytest needs a plugin for `async def` tests: `python -m pip install pytest-asyncio`, then

```python
import pytest

@pytest.mark.asyncio
async def test_fetch_all():
    assert await fetch_all([]) == []
```

## Coverage

```bash
python -m pip install pytest-cov
python -m pytest --cov=src/shop --cov-report=term-missing
python -m pytest --cov=src/shop --cov-report=html     # open htmlcov/index.html
```

## Habits of good tests

* One behaviour per test, named after it: `test_withdraw_more_than_balance_raises`.
* Arrange - Act - Assert, with a blank line between the parts.
* Test edges: empty, zero, negative, boundaries, duplicates, huge values, unicode.
* No network, real clock or shared state - inject fakes, use `tmp_path` and `monkeypatch`.
* Watch a new test fail once before making it pass.
* Fast tests run on every save; mark slow ones and run them in CI.
