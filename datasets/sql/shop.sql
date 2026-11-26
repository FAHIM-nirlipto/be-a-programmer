-- Dataset "shop": a small online shop. Original sample data for Be A Programmer (CC0).
-- Tables: categories, products, customers, orders, order_items, payments.

CREATE TABLE categories (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL UNIQUE
);

CREATE TABLE products (
    id           INTEGER PRIMARY KEY,
    sku          TEXT NOT NULL UNIQUE,
    name         TEXT NOT NULL,
    category_id  INTEGER NOT NULL REFERENCES categories(id),
    price        REAL NOT NULL CHECK (price >= 0),
    stock        INTEGER NOT NULL CHECK (stock >= 0),
    active       INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1))
);

CREATE TABLE customers (
    id          INTEGER PRIMARY KEY,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL UNIQUE,
    city        TEXT NOT NULL,
    joined_on   TEXT NOT NULL
);

CREATE TABLE orders (
    id           INTEGER PRIMARY KEY,
    customer_id  INTEGER NOT NULL REFERENCES customers(id),
    ordered_at   TEXT NOT NULL,           -- ISO date-time
    status       TEXT NOT NULL CHECK (status IN ('NEW', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'))
);

CREATE TABLE order_items (
    order_id    INTEGER NOT NULL REFERENCES orders(id),
    product_id  INTEGER NOT NULL REFERENCES products(id),
    quantity    INTEGER NOT NULL CHECK (quantity > 0),
    unit_price  REAL NOT NULL CHECK (unit_price >= 0),  -- price at the time of the order
    PRIMARY KEY (order_id, product_id)
);

CREATE TABLE payments (
    id        INTEGER PRIMARY KEY,
    order_id  INTEGER NOT NULL REFERENCES orders(id),
    method    TEXT NOT NULL CHECK (method IN ('CARD', 'BKASH', 'CASH_ON_DELIVERY')),
    amount    REAL NOT NULL CHECK (amount > 0),
    paid_at   TEXT NOT NULL
);

INSERT INTO categories (id, name) VALUES
 (1, 'Books'), (2, 'Electronics'), (3, 'Stationery'), (4, 'Clothing'), (5, 'Home');

INSERT INTO products (id, sku, name, category_id, price, stock, active) VALUES
 (1, 'BK-001', 'Learn Java in Steps', 1, 850.00, 40, 1),
 (2, 'BK-002', 'Python Notebook Guide', 1, 720.00, 25, 1),
 (3, 'BK-003', 'SQL Pocket Reference', 1, 450.00, 0, 1),
 (4, 'EL-001', 'Wireless Mouse', 2, 1200.00, 60, 1),
 (5, 'EL-002', 'Mechanical Keyboard', 2, 5400.00, 12, 1),
 (6, 'EL-003', 'USB-C Hub', 2, 2300.00, 8, 1),
 (7, 'EL-004', 'Noise Cancelling Headphones', 2, 9800.00, 5, 1),
 (8, 'ST-001', 'Dotted Notebook A5', 3, 180.00, 300, 1),
 (9, 'ST-002', 'Gel Pen Pack', 3, 120.00, 500, 1),
 (10, 'ST-003', 'Desk Organizer', 3, 650.00, 0, 0),
 (11, 'CL-001', 'Developer T-Shirt', 4, 550.00, 80, 1),
 (12, 'CL-002', 'Hoodie', 4, 1500.00, 30, 1),
 (13, 'HM-001', 'Coffee Mug', 5, 350.00, 120, 1),
 (14, 'HM-002', 'Desk Lamp', 5, 1900.00, 15, 1),
 (15, 'HM-003', 'Plant Pot', 5, 400.00, 0, 1);

INSERT INTO customers (id, name, email, city, joined_on) VALUES
 (1, 'Arif Chowdhury', 'arif@example.org', 'Dhaka', '2024-01-10'),
 (2, 'Bristy Saha', 'bristy@example.org', 'Chattogram', '2024-02-02'),
 (3, 'Chandni Akter', 'chandni@example.org', 'Dhaka', '2024-03-15'),
 (4, 'Dipu Barua', 'dipu@example.org', 'Sylhet', '2024-04-20'),
 (5, 'Eva Rahman', 'eva@example.org', 'Khulna', '2024-05-05'),
 (6, 'Fuad Hasan', 'fuad@example.org', 'Dhaka', '2024-06-18'),
 (7, 'Gulshan Ara', 'gulshan@example.org', 'Rajshahi', '2024-07-01'),
 (8, 'Habib Ullah', 'habib@example.org', 'Dhaka', '2024-08-22'),
 (9, 'Ishrat Jahan', 'ishrat@example.org', 'Chattogram', '2024-09-09'),
 (10, 'Jamil Ahmed', 'jamil@example.org', 'Barishal', '2025-01-03');

INSERT INTO orders (id, customer_id, ordered_at, status) VALUES
 (1, 1, '2025-01-05 10:15:00', 'DELIVERED'),
 (2, 2, '2025-01-07 14:20:00', 'DELIVERED'),
 (3, 1, '2025-02-11 09:00:00', 'DELIVERED'),
 (4, 3, '2025-02-14 18:45:00', 'CANCELLED'),
 (5, 4, '2025-03-01 11:30:00', 'SHIPPED'),
 (6, 5, '2025-03-03 16:10:00', 'DELIVERED'),
 (7, 6, '2025-03-20 12:00:00', 'PAID'),
 (8, 1, '2025-04-02 08:25:00', 'DELIVERED'),
 (9, 7, '2025-04-15 19:40:00', 'NEW'),
 (10, 8, '2025-05-01 13:05:00', 'DELIVERED'),
 (11, 2, '2025-05-18 10:50:00', 'SHIPPED'),
 (12, 9, '2025-06-06 15:15:00', 'DELIVERED'),
 (13, 3, '2025-06-21 17:35:00', 'PAID'),
 (14, 6, '2025-07-04 09:45:00', 'DELIVERED'),
 (15, 8, '2025-07-30 20:00:00', 'CANCELLED'),
 (16, 1, '2025-08-12 11:11:00', 'NEW');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
 (1, 1, 1, 800.00), (1, 8, 3, 180.00),
 (2, 4, 1, 1200.00), (2, 9, 2, 120.00),
 (3, 5, 1, 5200.00),
 (4, 7, 1, 9800.00),
 (5, 2, 2, 720.00), (5, 13, 1, 350.00),
 (6, 12, 1, 1500.00), (6, 11, 2, 550.00),
 (7, 6, 1, 2300.00), (7, 4, 1, 1200.00),
 (8, 3, 1, 450.00), (8, 2, 1, 720.00), (8, 9, 5, 120.00),
 (9, 14, 1, 1900.00),
 (10, 7, 1, 9500.00),
 (11, 13, 4, 350.00), (11, 8, 2, 180.00),
 (12, 1, 1, 850.00), (12, 5, 1, 5400.00),
 (13, 11, 3, 550.00),
 (14, 4, 2, 1200.00), (14, 14, 1, 1900.00),
 (15, 12, 1, 1500.00),
 (16, 8, 10, 180.00);

INSERT INTO payments (id, order_id, method, amount, paid_at) VALUES
 (1, 1, 'CARD', 1340.00, '2025-01-05 10:16:00'),
 (2, 2, 'BKASH', 1440.00, '2025-01-07 14:21:00'),
 (3, 3, 'CARD', 5200.00, '2025-02-11 09:01:00'),
 (4, 5, 'CASH_ON_DELIVERY', 1790.00, '2025-03-04 12:00:00'),
 (5, 6, 'BKASH', 2600.00, '2025-03-03 16:12:00'),
 (6, 7, 'CARD', 3500.00, '2025-03-20 12:01:00'),
 (7, 8, 'BKASH', 1770.00, '2025-04-02 08:26:00'),
 (8, 10, 'CARD', 9500.00, '2025-05-01 13:06:00'),
 (9, 11, 'BKASH', 1760.00, '2025-05-18 10:51:00'),
 (10, 12, 'CARD', 6250.00, '2025-06-06 15:16:00'),
 (11, 13, 'CASH_ON_DELIVERY', 1650.00, '2025-06-25 10:00:00'),
 (12, 14, 'BKASH', 4300.00, '2025-07-04 09:46:00');
