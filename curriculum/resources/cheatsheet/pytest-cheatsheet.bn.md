---
title: "pytest চিট শিট"
summary: "pytest টেস্ট চালানো, বাছাই করা ও লেখা - assert, raises, approx, fixture, conftest, parametrize, mark, monkeypatch, tmp_path, capsys ও coverage, এক পৃষ্ঠায়।"
---
# pytest চিট শিট

আপনার venv-এ `python -m pip install pytest` দিয়ে install করুন (pytest 8+)। টেস্ট থাকে `tests/test_*.py`-তে, টেস্ট
ফাংশনের নাম হয় `test_*`, আর ফলাফল যাচাই করেন সাধারণ `assert` দিয়ে।

## টেস্ট চালানো

| কমান্ড | কী করে |
|---|---|
| `python -m pytest` | সব চালায় (বর্তমান ফোল্ডারটিও `sys.path`-এ যোগ করে) |
| `python -m pytest -q` | সংক্ষিপ্ত আউটপুট |
| `python -m pytest -v` | প্রতি টেস্টে এক লাইন |
| `python -m pytest tests/test_cart.py` | একটি ফাইল |
| `python -m pytest tests/test_cart.py::test_total` | একটি টেস্ট |
| `python -m pytest -k "discount and not slow"` | যেসব টেস্টের নাম expression-এর সাথে মেলে |
| `python -m pytest -m slow` | নির্দিষ্ট mark-ওয়ালা টেস্ট |
| `python -m pytest -x` | প্রথম failure-এই থামে |
| `python -m pytest --maxfail=3` | 3টি failure-এর পরে থামে |
| `python -m pytest --lf` / `--ff` | শুধু শেষবারের failure / failure-গুলো আগে |
| `python -m pytest -s` | `print`-এর আউটপুট দেখায় (capturing বন্ধ করে) |
| `python -m pytest -l` | traceback-এ local ভেরিয়েবল দেখায় |
| `python -m pytest --pdb` | প্রথম failure-এ debugger খোলে |
| `python -m pytest --durations=5` | সবচেয়ে ধীর 5টি টেস্টের তালিকা |
| `python -m pytest --collect-only -q` | না চালিয়ে টেস্টের তালিকা দেখায় |

## Assert করা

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

প্রতিটি tuple আলাদা একটি টেস্ট হয়ে যায়: `test_grade[boundary-89]`। দুটি parametrize decorator একটির ওপর আরেকটি দিলে
cartesian product চলে।

## Fixture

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

| Scope | কতবার তৈরি হয় |
|---|---|
| `function` (ডিফল্ট) | প্রতি টেস্টে একবার |
| `class` | প্রতি test class-এ একবার |
| `module` | প্রতি টেস্ট ফাইলে একবার |
| `session` | পুরো রানে একবার |

shared fixture-গুলো `tests/conftest.py`-তে রাখুন; pytest নিজেই খুঁজে নেয়, import লাগে না।
`@pytest.fixture(autouse=True)` একটি fixture-কে তার scope-এর প্রতিটি টেস্টে প্রয়োগ করে।

## যে built-in fixture-গুলো সবচেয়ে বেশি লাগবে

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

অন্যগুলো: `tmp_path_factory`, `capfd`, `recwarn`, `request` (fixture introspection), `pytestconfig`।

## Mark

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

## দ্রুত mocking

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

নামটি যেখানে **ব্যবহার করা হয়** সেখানে patch করুন (`shop.client.requests.get`), যেখানে define করা হয়েছে সেখানে নয়।

## Async টেস্ট

`async def` টেস্টের জন্য pytest-এর একটি plugin লাগে: `python -m pip install pytest-asyncio`, তারপর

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

## ভালো টেস্টের অভ্যাস

* প্রতি টেস্টে একটি আচরণ, এবং সেই অনুযায়ী নাম: `test_withdraw_more_than_balance_raises`।
* Arrange - Act - Assert, অংশগুলোর মাঝে একটি করে ফাঁকা লাইন।
* edge case টেস্ট করুন: খালি, শূন্য, ঋণাত্মক, সীমানার মান, duplicate, বিশাল মান, unicode।
* network, আসল ঘড়ি বা shared state নয় - fake inject করুন, `tmp_path` ও `monkeypatch` ব্যবহার করুন।
* নতুন টেস্টকে pass করানোর আগে একবার fail করতে দেখুন।
* দ্রুত টেস্টগুলো প্রতিবার save করলেই চলে; ধীরগুলোকে mark করে CI-তে চালান।
