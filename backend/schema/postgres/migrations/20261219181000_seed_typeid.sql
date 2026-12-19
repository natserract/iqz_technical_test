-- +goose Up
-- +goose StatementBegin
SELECT set_config(
    'iqz.should_seed_typeid',
    CASE WHEN EXISTS (SELECT 1 FROM products) THEN '0' ELSE '1' END,
    true
);

INSERT INTO products (id, sku, name, description, price, stock, is_active)
SELECT v.id, v.sku, v.name, v.description, v.price, 0, v.is_active
FROM (
    VALUES
        ('prd_01ma6tke4df6pvwbqetjxmfwme', 'SKU-01MA6TKE4DF6PVWBQETJXMFWME', 'Kopi Arabica Gayo 250g', 'Single-origin Aceh Gayo arabica, 250g.', 85000::bigint, true),
        ('prd_01ma6tke4df6qap7a54hj1j3zb', 'SKU-01MA6TKE4DF6QAP7A54HJ1J3ZB', 'Teh Hijau Melati 50s', 'Jasmine green tea, 50 bags.', 35000::bigint, true),
        ('prd_01ma6tke4df6qrdd36b238kwtw', 'SKU-01MA6TKE4DF6QRDD36B238KWTW', 'Gula Aren Cair 500ml', 'Liquid palm sugar, 500ml.', 28000::bigint, true),
        ('prd_01ma6tke4df6r90de8phcgetf6', 'SKU-01MA6TKE4DF6R90DE8PHCGETF6', 'Keripik Singkong Balado 150g', 'Balado cassava chips, 150g.', 18000::bigint, true),
        ('prd_01ma6tke4df6rtw3g7zbd1ck6j', 'SKU-01MA6TKE4DF6RTW3G7ZBD1CK6J', 'Sambal Matah 200g', 'Balinese raw sambal, 200g.', 32000::bigint, true),
        ('prd_01ma6tke4df6s91x1a97v89j3g', 'SKU-01MA6TKE4DF6S91X1A97V89J3G', 'Minyak Kelapa 1L', 'Cooking coconut oil, 1L.', 45000::bigint, true),
        ('prd_01ma6tke4df6svr793fyg4e2zm', 'SKU-01MA6TKE4DF6SVR793FYG4E2ZM', 'Beras Pandan Wangi 5kg', 'Pandan fragrant rice, 5kg.', 89000::bigint, true),
        ('prd_01ma6tke4df6tbztbeepe8kbr2', 'SKU-01MA6TKE4DF6TBZTBEEPE8KBR2', 'Kecap Manis 600ml', 'Sweet soy sauce, 600ml.', 22000::bigint, true),
        ('prd_01ma6tke4df6tv6ecskt74pk3y', 'SKU-01MA6TKE4DF6TV6ECSKT74PK3Y', 'Susu UHT Full Cream 1L', 'Full cream UHT milk, 1L.', 19000::bigint, true),
        ('prd_01ma6tke4df6v9nm9rp5be30j8', 'SKU-01MA6TKE4DF6V9NM9RP5BE30J8', 'Mi Instan Goreng isi 5', 'Fried instant noodles, pack of 5.', 15000::bigint, true),
        ('prd_01ma6tke4df6vvzw13tabmcmcw', 'SKU-01MA6TKE4DF6VVZW13TABMCMCW', 'Sabun Cuci Piring 800ml', 'Dishwashing liquid, 800ml.', 17500::bigint, true),
        ('prd_01ma6tke4df6w91hcwcf03zd8a', 'SKU-01MA6TKE4DF6W91HCWCF03ZD8A', 'Tisu Wajah 250 sheets', 'Facial tissue, 250 sheets.', 14000::bigint, false),
        ('prd_01ma6tke4df6wspw5g9gdk84a4', 'SKU-01MA6TKE4DF6WSPW5G9GDK84A4', 'Air Mineral 600ml isi 24', 'Mineral water, 24 x 600ml.', 48000::bigint, false),
        ('prd_01ma6tke4df6x95f1df670rpv1', 'SKU-01MA6TKE4DF6X95F1DF670RPV1', 'Madu Hutan 250ml', 'Forest honey, 250ml.', 95000::bigint, true)
) AS v(id, sku, name, description, price, is_active)
WHERE current_setting('iqz.should_seed_typeid') = '1';

INSERT INTO stock_movements (id, product_id, type, qty, note, order_id)
SELECT v.id, p.id, 'in', v.qty, 'initial stock (seed)', NULL
FROM (
    VALUES
        ('mov_01ma6tke4df72b6tt7dt76pack', 'SKU-01MA6TKE4DF6PVWBQETJXMFWME', 42),
        ('mov_01ma6tke4df72r9wbqv68c00pm', 'SKU-01MA6TKE4DF6QAP7A54HJ1J3ZB', 28),
        ('mov_01ma6tke4df73bd81nag3b449a', 'SKU-01MA6TKE4DF6QRDD36B238KWTW', 8),
        ('mov_01ma6tke4df73rf0pm40qq6amd', 'SKU-01MA6TKE4DF6RTW3G7ZBD1CK6J', 15),
        ('mov_01ma6tke4df748rgz26p47btqc', 'SKU-01MA6TKE4DF6S91X1A97V89J3G', 6),
        ('mov_01ma6tke4df74shzx7703az67t', 'SKU-01MA6TKE4DF6SVR793FYG4E2ZM', 20),
        ('mov_01ma6tke4df75bc8jzxefxqe68', 'SKU-01MA6TKE4DF6TV6ECSKT74PK3Y', 50),
        ('mov_01ma6tke4df75t3qc3t71rpjpp', 'SKU-01MA6TKE4DF6V9NM9RP5BE30J8', 10),
        ('mov_01ma6tke4df769zatc3pht72h7', 'SKU-01MA6TKE4DF6VVZW13TABMCMCW', 12),
        ('mov_01ma6tke4df76v1a75rz28afhd', 'SKU-01MA6TKE4DF6W91HCWCF03ZD8A', 4),
        ('mov_01ma6tke4df77b1zrs91xp1f4s', 'SKU-01MA6TKE4DF6WSPW5G9GDK84A4', 30),
        ('mov_01ma6tke4df77s2983bm109gqx', 'SKU-01MA6TKE4DF6X95F1DF670RPV1', 3)
) AS v(id, sku, qty)
JOIN products p ON p.sku = v.sku
WHERE current_setting('iqz.should_seed_typeid') = '1';

UPDATE products p
SET stock = v.qty
FROM (
    VALUES
        ('SKU-01MA6TKE4DF6PVWBQETJXMFWME', 42),
        ('SKU-01MA6TKE4DF6QAP7A54HJ1J3ZB', 28),
        ('SKU-01MA6TKE4DF6QRDD36B238KWTW', 8),
        ('SKU-01MA6TKE4DF6RTW3G7ZBD1CK6J', 15),
        ('SKU-01MA6TKE4DF6S91X1A97V89J3G', 6),
        ('SKU-01MA6TKE4DF6SVR793FYG4E2ZM', 20),
        ('SKU-01MA6TKE4DF6TV6ECSKT74PK3Y', 50),
        ('SKU-01MA6TKE4DF6V9NM9RP5BE30J8', 10),
        ('SKU-01MA6TKE4DF6VVZW13TABMCMCW', 12),
        ('SKU-01MA6TKE4DF6W91HCWCF03ZD8A', 4),
        ('SKU-01MA6TKE4DF6WSPW5G9GDK84A4', 30),
        ('SKU-01MA6TKE4DF6X95F1DF670RPV1', 3)
) AS v(sku, qty)
WHERE current_setting('iqz.should_seed_typeid') = '1'
  AND p.sku = v.sku;

INSERT INTO sales_orders (id, customer, status, total, cancelled_at)
SELECT
    'ord_01ma6tke4df6xtqnbmk61nkav9',
    'PT Maju Jaya',
    'CREATED',
    (
        SELECT SUM(p.price * v.qty)
        FROM (VALUES ('SKU-01MA6TKE4DF6PVWBQETJXMFWME', 4), ('SKU-01MA6TKE4DF6RTW3G7ZBD1CK6J', 2)) AS v(sku, qty)
        JOIN products p ON p.sku = v.sku
    ),
    NULL
WHERE current_setting('iqz.should_seed_typeid') = '1';

INSERT INTO sales_orders (id, customer, status, total, cancelled_at)
SELECT
    'ord_01ma6tke4df6ya6fr4b24jb1w3',
    'Toko Sumber Rejeki',
    'CREATED',
    (
        SELECT SUM(p.price * v.qty)
        FROM (VALUES ('SKU-01MA6TKE4DF6QRDD36B238KWTW', 3), ('SKU-01MA6TKE4DF6V9NM9RP5BE30J8', 2)) AS v(sku, qty)
        JOIN products p ON p.sku = v.sku
    ),
    NULL
WHERE current_setting('iqz.should_seed_typeid') = '1';

INSERT INTO sales_orders (id, customer, status, total, cancelled_at)
SELECT
    'ord_01ma6tke4df6ysv2kgnz2bnvbd',
    'CV Nusantara',
    'CANCELLED',
    (
        SELECT SUM(p.price * v.qty)
        FROM (VALUES ('SKU-01MA6TKE4DF6SVR793FYG4E2ZM', 2), ('SKU-01MA6TKE4DF6TV6ECSKT74PK3Y', 5)) AS v(sku, qty)
        JOIN products p ON p.sku = v.sku
    ),
    now()
WHERE current_setting('iqz.should_seed_typeid') = '1';

INSERT INTO sales_order_items (id, order_id, product_id, sku, qty, unit_price)
SELECT v.id, o.id, p.id, p.sku, v.qty, p.price
FROM (
    VALUES
        ('oit_01ma6tke4df6za0smf1zyrn3bm', 'ord_01ma6tke4df6xtqnbmk61nkav9', 'SKU-01MA6TKE4DF6PVWBQETJXMFWME', 4),
        ('oit_01ma6tke4df6zrvbstta3h7mgb', 'ord_01ma6tke4df6xtqnbmk61nkav9', 'SKU-01MA6TKE4DF6RTW3G7ZBD1CK6J', 2),
        ('oit_01ma6tke4df708qfgdkkzm5ftv', 'ord_01ma6tke4df6ya6fr4b24jb1w3', 'SKU-01MA6TKE4DF6QRDD36B238KWTW', 3),
        ('oit_01ma6tke4df70th6njb0480tp5', 'ord_01ma6tke4df6ya6fr4b24jb1w3', 'SKU-01MA6TKE4DF6V9NM9RP5BE30J8', 2),
        ('oit_01ma6tke4df719had1y6h976xj', 'ord_01ma6tke4df6ysv2kgnz2bnvbd', 'SKU-01MA6TKE4DF6SVR793FYG4E2ZM', 2),
        ('oit_01ma6tke4df71sez2shvqqgm04', 'ord_01ma6tke4df6ysv2kgnz2bnvbd', 'SKU-01MA6TKE4DF6TV6ECSKT74PK3Y', 5)
) AS v(id, order_id, sku, qty)
JOIN sales_orders o ON o.id = v.order_id
JOIN products p ON p.sku = v.sku
WHERE current_setting('iqz.should_seed_typeid') = '1';

UPDATE products p
SET stock = p.stock - v.qty
FROM (
    VALUES
        ('SKU-01MA6TKE4DF6PVWBQETJXMFWME', 4),
        ('SKU-01MA6TKE4DF6RTW3G7ZBD1CK6J', 2),
        ('SKU-01MA6TKE4DF6QRDD36B238KWTW', 3),
        ('SKU-01MA6TKE4DF6V9NM9RP5BE30J8', 2)
) AS v(sku, qty)
WHERE current_setting('iqz.should_seed_typeid') = '1'
  AND p.sku = v.sku;

INSERT INTO stock_movements (id, product_id, type, qty, note, order_id)
SELECT v.id, p.id, 'out', v.qty, 'order ' || o.id, o.id
FROM (
    VALUES
        ('mov_01ma6tke4df78bzjb60x6wttjg', 'ord_01ma6tke4df6xtqnbmk61nkav9', 'SKU-01MA6TKE4DF6PVWBQETJXMFWME', 4),
        ('mov_01ma6tke4df78taqe2kfcnn6p1', 'ord_01ma6tke4df6xtqnbmk61nkav9', 'SKU-01MA6TKE4DF6RTW3G7ZBD1CK6J', 2),
        ('mov_01ma6tke4df79anyw1hqpdfkva', 'ord_01ma6tke4df6ya6fr4b24jb1w3', 'SKU-01MA6TKE4DF6QRDD36B238KWTW', 3),
        ('mov_01ma6tke4df79tdakt4bcfvpaq', 'ord_01ma6tke4df6ya6fr4b24jb1w3', 'SKU-01MA6TKE4DF6V9NM9RP5BE30J8', 2),
        ('mov_01ma6tke4df7abhzfc6s4dv4ey', 'ord_01ma6tke4df6ysv2kgnz2bnvbd', 'SKU-01MA6TKE4DF6SVR793FYG4E2ZM', 2),
        ('mov_01ma6tke4df7atw74nkzy8xda5', 'ord_01ma6tke4df6ysv2kgnz2bnvbd', 'SKU-01MA6TKE4DF6TV6ECSKT74PK3Y', 5)
) AS v(id, order_id, sku, qty)
JOIN sales_orders o ON o.id = v.order_id
JOIN products p ON p.sku = v.sku
WHERE current_setting('iqz.should_seed_typeid') = '1';

INSERT INTO stock_movements (id, product_id, type, qty, note, order_id)
SELECT v.id, p.id, 'in', v.qty, 'cancel order ' || o.id, o.id
FROM (
    VALUES
        ('mov_01ma6tke4df7batbe97csc8g73', 'ord_01ma6tke4df6ysv2kgnz2bnvbd', 'SKU-01MA6TKE4DF6SVR793FYG4E2ZM', 2),
        ('mov_01ma6tke4df7br34phs5dt4j2y', 'ord_01ma6tke4df6ysv2kgnz2bnvbd', 'SKU-01MA6TKE4DF6TV6ECSKT74PK3Y', 5)
) AS v(id, order_id, sku, qty)
JOIN sales_orders o ON o.id = v.order_id
JOIN products p ON p.sku = v.sku
WHERE current_setting('iqz.should_seed_typeid') = '1';
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DELETE FROM idempotency_keys;
DELETE FROM stock_movements;
DELETE FROM sales_order_items;
DELETE FROM sales_orders;
DELETE FROM products;
-- +goose StatementEnd
