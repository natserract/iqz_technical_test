-- +goose Up
-- +goose StatementBegin
SELECT set_config(
    'iqz.should_seed',
    CASE WHEN EXISTS (SELECT 1 FROM products) THEN '0' ELSE '1' END,
    true
);

INSERT INTO products (sku, name, description, price, stock, is_active)
SELECT v.sku, v.name, v.description, v.price, 0, v.is_active
FROM (
    VALUES
        ('SKU-001', 'Kopi Arabica Gayo 250g', 'Single-origin Aceh Gayo arabica, 250g.', 85000::bigint, true),
        ('SKU-002', 'Teh Hijau Melati 50s', 'Jasmine green tea, 50 bags.', 35000::bigint, true),
        ('SKU-003', 'Gula Aren Cair 500ml', 'Liquid palm sugar, 500ml.', 28000::bigint, true),
        ('SKU-004', 'Keripik Singkong Balado 150g', 'Balado cassava chips, 150g.', 18000::bigint, true),
        ('SKU-005', 'Sambal Matah 200g', 'Balinese raw sambal, 200g.', 32000::bigint, true),
        ('SKU-006', 'Minyak Kelapa 1L', 'Cooking coconut oil, 1L.', 45000::bigint, true),
        ('SKU-007', 'Beras Pandan Wangi 5kg', 'Pandan fragrant rice, 5kg.', 89000::bigint, true),
        ('SKU-008', 'Kecap Manis 600ml', 'Sweet soy sauce, 600ml.', 22000::bigint, true),
        ('SKU-009', 'Susu UHT Full Cream 1L', 'Full cream UHT milk, 1L.', 19000::bigint, true),
        ('SKU-010', 'Mi Instan Goreng isi 5', 'Fried instant noodles, pack of 5.', 15000::bigint, true),
        ('SKU-011', 'Sabun Cuci Piring 800ml', 'Dishwashing liquid, 800ml.', 17500::bigint, true),
        ('SKU-012', 'Tisu Wajah 250 sheets', 'Facial tissue, 250 sheets.', 14000::bigint, false),
        ('SKU-013', 'Air Mineral 600ml isi 24', 'Mineral water, 24 x 600ml.', 48000::bigint, false),
        ('SKU-014', 'Madu Hutan 250ml', 'Forest honey, 250ml.', 95000::bigint, true)
) AS v(sku, name, description, price, is_active)
WHERE current_setting('iqz.should_seed') = '1';

INSERT INTO stock_movements (product_id, type, qty, note, order_id)
SELECT p.id, 'in', v.qty, 'initial stock (seed)', NULL
FROM (
    VALUES
        ('SKU-001', 42),
        ('SKU-002', 28),
        ('SKU-003', 8),
        ('SKU-005', 15),
        ('SKU-006', 6),
        ('SKU-007', 20),
        ('SKU-009', 50),
        ('SKU-010', 10),
        ('SKU-011', 12),
        ('SKU-012', 4),
        ('SKU-013', 30),
        ('SKU-014', 3)
) AS v(sku, qty)
JOIN products p ON p.sku = v.sku
WHERE current_setting('iqz.should_seed') = '1';

UPDATE products p
SET stock = v.qty
FROM (
    VALUES
        ('SKU-001', 42),
        ('SKU-002', 28),
        ('SKU-003', 8),
        ('SKU-005', 15),
        ('SKU-006', 6),
        ('SKU-007', 20),
        ('SKU-009', 50),
        ('SKU-010', 10),
        ('SKU-011', 12),
        ('SKU-012', 4),
        ('SKU-013', 30),
        ('SKU-014', 3)
) AS v(sku, qty)
WHERE current_setting('iqz.should_seed') = '1'
  AND p.sku = v.sku;

INSERT INTO sales_orders (customer, status, total, cancelled_at)
SELECT
    'PT Maju Jaya',
    'CREATED',
    (
        SELECT SUM(p.price * v.qty)
        FROM (VALUES ('SKU-001', 4), ('SKU-005', 2)) AS v(sku, qty)
        JOIN products p ON p.sku = v.sku
    ),
    NULL
WHERE current_setting('iqz.should_seed') = '1';

INSERT INTO sales_orders (customer, status, total, cancelled_at)
SELECT
    'Toko Sumber Rejeki',
    'CREATED',
    (
        SELECT SUM(p.price * v.qty)
        FROM (VALUES ('SKU-003', 3), ('SKU-010', 2)) AS v(sku, qty)
        JOIN products p ON p.sku = v.sku
    ),
    NULL
WHERE current_setting('iqz.should_seed') = '1';

INSERT INTO sales_orders (customer, status, total, cancelled_at)
SELECT
    'CV Nusantara',
    'CANCELLED',
    (
        SELECT SUM(p.price * v.qty)
        FROM (VALUES ('SKU-007', 2), ('SKU-009', 5)) AS v(sku, qty)
        JOIN products p ON p.sku = v.sku
    ),
    now()
WHERE current_setting('iqz.should_seed') = '1';

INSERT INTO sales_order_items (order_id, product_id, sku, qty, unit_price)
SELECT o.id, p.id, p.sku, v.qty, p.price
FROM (
    VALUES
        ('PT Maju Jaya', 'SKU-001', 4),
        ('PT Maju Jaya', 'SKU-005', 2),
        ('Toko Sumber Rejeki', 'SKU-003', 3),
        ('Toko Sumber Rejeki', 'SKU-010', 2),
        ('CV Nusantara', 'SKU-007', 2),
        ('CV Nusantara', 'SKU-009', 5)
) AS v(customer, sku, qty)
JOIN sales_orders o ON o.customer = v.customer
JOIN products p ON p.sku = v.sku
WHERE current_setting('iqz.should_seed') = '1';

UPDATE products p
SET stock = p.stock - v.qty
FROM (
    VALUES
        ('SKU-001', 4),
        ('SKU-005', 2),
        ('SKU-003', 3),
        ('SKU-010', 2)
) AS v(sku, qty)
WHERE current_setting('iqz.should_seed') = '1'
  AND p.sku = v.sku;

INSERT INTO stock_movements (product_id, type, qty, note, order_id)
SELECT p.id, 'out', v.qty, 'order #' || o.id::text, o.id
FROM (
    VALUES
        ('PT Maju Jaya', 'SKU-001', 4),
        ('PT Maju Jaya', 'SKU-005', 2),
        ('Toko Sumber Rejeki', 'SKU-003', 3),
        ('Toko Sumber Rejeki', 'SKU-010', 2),
        ('CV Nusantara', 'SKU-007', 2),
        ('CV Nusantara', 'SKU-009', 5)
) AS v(customer, sku, qty)
JOIN sales_orders o ON o.customer = v.customer
JOIN products p ON p.sku = v.sku
WHERE current_setting('iqz.should_seed') = '1';

INSERT INTO stock_movements (product_id, type, qty, note, order_id)
SELECT p.id, 'in', v.qty, 'cancel order #' || o.id::text, o.id
FROM (
    VALUES
        ('CV Nusantara', 'SKU-007', 2),
        ('CV Nusantara', 'SKU-009', 5)
) AS v(customer, sku, qty)
JOIN sales_orders o ON o.customer = v.customer
JOIN products p ON p.sku = v.sku
WHERE current_setting('iqz.should_seed') = '1';
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DELETE FROM idempotency_keys
WHERE NOT EXISTS (
    SELECT 1
    FROM products
    WHERE sku NOT IN (
        'SKU-001', 'SKU-002', 'SKU-003', 'SKU-004', 'SKU-005', 'SKU-006', 'SKU-007',
        'SKU-008', 'SKU-009', 'SKU-010', 'SKU-011', 'SKU-012', 'SKU-013', 'SKU-014'
    )
);

DELETE FROM stock_movements
WHERE NOT EXISTS (
    SELECT 1
    FROM products
    WHERE sku NOT IN (
        'SKU-001', 'SKU-002', 'SKU-003', 'SKU-004', 'SKU-005', 'SKU-006', 'SKU-007',
        'SKU-008', 'SKU-009', 'SKU-010', 'SKU-011', 'SKU-012', 'SKU-013', 'SKU-014'
    )
);

DELETE FROM sales_order_items
WHERE NOT EXISTS (
    SELECT 1
    FROM products
    WHERE sku NOT IN (
        'SKU-001', 'SKU-002', 'SKU-003', 'SKU-004', 'SKU-005', 'SKU-006', 'SKU-007',
        'SKU-008', 'SKU-009', 'SKU-010', 'SKU-011', 'SKU-012', 'SKU-013', 'SKU-014'
    )
);

DELETE FROM sales_orders
WHERE NOT EXISTS (
    SELECT 1
    FROM products
    WHERE sku NOT IN (
        'SKU-001', 'SKU-002', 'SKU-003', 'SKU-004', 'SKU-005', 'SKU-006', 'SKU-007',
        'SKU-008', 'SKU-009', 'SKU-010', 'SKU-011', 'SKU-012', 'SKU-013', 'SKU-014'
    )
);

DELETE FROM products
WHERE NOT EXISTS (
    SELECT 1
    FROM products p
    WHERE p.sku NOT IN (
        'SKU-001', 'SKU-002', 'SKU-003', 'SKU-004', 'SKU-005', 'SKU-006', 'SKU-007',
        'SKU-008', 'SKU-009', 'SKU-010', 'SKU-011', 'SKU-012', 'SKU-013', 'SKU-014'
    )
);
-- +goose StatementEnd
