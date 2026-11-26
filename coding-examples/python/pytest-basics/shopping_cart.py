"""A tiny shopping cart - just enough logic to be worth testing."""
from dataclasses import dataclass, field

# Discount codes and the fraction they take off the subtotal.
DISCOUNT_CODES = {"WELCOME10": 0.10, "HALFPRICE": 0.50}
FREE_SHIPPING_FROM = 50.00
SHIPPING_FEE = 4.99


@dataclass
class Item:
    name: str
    unit_price: float
    quantity: int = 1

    @property
    def line_total(self) -> float:
        return self.unit_price * self.quantity


@dataclass
class Cart:
    items: dict[str, Item] = field(default_factory=dict)
    discount: float = 0.0

    def add(self, name: str, unit_price: float, quantity: int = 1) -> None:
        if quantity < 1:
            raise ValueError("quantity must be at least 1")
        if unit_price < 0:
            raise ValueError("price cannot be negative")
        if name in self.items:  # adding the same product again increases the quantity
            self.items[name].quantity += quantity
        else:
            self.items[name] = Item(name, unit_price, quantity)

    def remove(self, name: str) -> None:
        if name not in self.items:
            raise KeyError(f"{name!r} is not in the cart")
        del self.items[name]

    def apply_code(self, code: str) -> None:
        try:
            self.discount = DISCOUNT_CODES[code.strip().upper()]
        except KeyError:
            raise ValueError(f"unknown discount code {code!r}") from None

    @property
    def item_count(self) -> int:
        return sum(item.quantity for item in self.items.values())

    @property
    def subtotal(self) -> float:
        return sum(item.line_total for item in self.items.values())

    def total(self) -> float:
        """Subtotal minus discount, plus shipping unless the order is big enough (or empty)."""
        discounted = self.subtotal * (1 - self.discount)
        shipping = 0.0 if discounted >= FREE_SHIPPING_FROM or not self.items else SHIPPING_FEE
        return round(discounted + shipping, 2)
