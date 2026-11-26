"""conftest.py is loaded by pytest automatically. Fixtures defined here can be used by
every test file in this folder - just name them as a test function parameter."""
import pytest

from shopping_cart import Cart


@pytest.fixture
def empty_cart() -> Cart:
    """A brand-new cart. Each test gets its OWN fresh instance (default scope="function")."""
    return Cart()


@pytest.fixture
def cart_with_books(empty_cart: Cart) -> Cart:
    """Fixtures can use other fixtures: this one builds on `empty_cart`."""
    empty_cart.add("Python Crash Course", 30.00)
    empty_cart.add("Clean Code", 10.00, quantity=2)
    return empty_cart
