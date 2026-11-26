"""Run with:  python -m pytest -v"""
import pytest

from shopping_cart import SHIPPING_FEE, Cart


# --- 1. A plain test: arrange, act, assert -------------------------------------------
def test_new_cart_is_empty():
    cart = Cart()  # arrange
    count = cart.item_count  # act
    assert count == 0  # assert - plain `assert`, pytest explains failures for you


# --- 2. Using fixtures (see conftest.py) ---------------------------------------------
def test_add_item(empty_cart):
    empty_cart.add("Pen", 1.50, quantity=3)
    assert empty_cart.item_count == 3
    assert empty_cart.subtotal == pytest.approx(4.50)  # floats: never compare with ==


def test_adding_same_item_twice_increases_quantity(empty_cart):
    empty_cart.add("Pen", 1.50)
    empty_cart.add("Pen", 1.50, quantity=2)
    assert len(empty_cart.items) == 1
    assert empty_cart.items["Pen"].quantity == 3


def test_fixture_built_on_fixture(cart_with_books):
    assert cart_with_books.item_count == 3
    assert cart_with_books.subtotal == pytest.approx(50.00)


def test_remove_item(cart_with_books):
    cart_with_books.remove("Clean Code")
    assert "Clean Code" not in cart_with_books.items


# --- 3. Expecting exceptions ---------------------------------------------------------
def test_remove_missing_item_raises(empty_cart):
    with pytest.raises(KeyError, match="not in the cart"):
        empty_cart.remove("Ghost")


@pytest.mark.parametrize("price, quantity", [(1.0, 0), (1.0, -5), (-1.0, 1)])
def test_invalid_add_raises(empty_cart, price, quantity):
    with pytest.raises(ValueError):
        empty_cart.add("Thing", price, quantity)


# --- 4. Parametrize: one test function, many cases -----------------------------------
@pytest.mark.parametrize(
    "unit_price, quantity, expected_total",
    [
        (10.00, 1, 10.00 + SHIPPING_FEE),  # small order pays shipping
        (25.00, 2, 50.00),                 # exactly the free-shipping threshold
        (60.00, 1, 60.00),                 # above the threshold
    ],
    ids=["pays-shipping", "threshold", "free-shipping"],  # readable names in `pytest -v`
)
def test_total_with_shipping(empty_cart, unit_price, quantity, expected_total):
    empty_cart.add("Thing", unit_price, quantity)
    assert empty_cart.total() == pytest.approx(expected_total)


@pytest.mark.parametrize("code", ["WELCOME10", "welcome10", "  Welcome10 "])
def test_discount_codes_are_case_and_space_insensitive(cart_with_books, code):
    cart_with_books.apply_code(code)
    # 50.00 - 10% = 45.00, which is below 50 -> shipping is added again
    assert cart_with_books.total() == pytest.approx(45.00 + SHIPPING_FEE)


def test_unknown_discount_code(cart_with_books):
    with pytest.raises(ValueError, match="unknown discount code"):
        cart_with_books.apply_code("FREESTUFF")


def test_empty_cart_total_is_zero(empty_cart):
    assert empty_cart.total() == 0
