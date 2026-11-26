# pytest-basics - testing Python code with pytest

A small `shopping_cart.py` module and a test suite that shows the pytest features you will
use every day.

## Run

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate      Linux/macOS: source .venv/bin/activate
python -m pip install -r requirements.txt
python -m pytest -v
```

Expected: **17 passed** (11 test functions; the parametrized ones count once per case).

## Files

```
pytest-basics/
├── shopping_cart.py          the code under test
├── pytest.ini                tells pytest where tests are and makes the root importable
└── tests/
    ├── conftest.py           shared fixtures (empty_cart, cart_with_books)
    └── test_shopping_cart.py the tests
```

## What each part teaches

| Feature | Example |
|---|---|
| Plain `assert` (pytest shows the values when it fails) | `test_new_cart_is_empty` |
| Arrange / Act / Assert | `test_new_cart_is_empty` |
| Fixtures - fresh test data per test, shared via `conftest.py` | `empty_cart`, `cart_with_books` |
| A fixture that uses another fixture | `cart_with_books(empty_cart)` |
| Comparing floats safely | `pytest.approx(4.50)` |
| Expecting an exception (and its message) | `pytest.raises(KeyError, match=...)` |
| One test, many inputs | `@pytest.mark.parametrize` with `ids=` for readable names |

## Useful commands

```bash
python -m pytest -v                       # verbose: one line per test
python -m pytest -k discount              # only tests whose name contains "discount"
python -m pytest -x                       # stop at the first failure
python -m pytest --lf                     # re-run only the tests that failed last time
python -m pytest tests/test_shopping_cart.py::test_remove_item   # one test
```

## Exercises

1. Break `Cart.total()` (e.g. change `>=` to `>`) and see which test catches it.
2. Add a `"FREESHIP"` discount code that removes shipping. Write the test first.
3. Add a `scope="module"` fixture and print when it is created - how often does it run?
