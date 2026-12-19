-- name: LockProductsBySKUs :many
SELECT id, sku, price, stock, is_active
FROM products
WHERE sku = ANY(sqlc.arg(skus)::text[])
ORDER BY id
FOR UPDATE;

-- name: LockProductsByIDs :many
SELECT id, sku, price, stock, is_active
FROM products
WHERE id = ANY(sqlc.arg(ids)::text[])
ORDER BY id
FOR UPDATE;

-- name: InsertSalesOrder :one
INSERT INTO sales_orders (id, customer, status, total)
VALUES (
    sqlc.arg(id),
    sqlc.arg(customer),
    'CREATED',
    sqlc.arg(total)
)
RETURNING id, customer, status, total, created_at, cancelled_at;

-- name: InsertSalesOrderItem :one
INSERT INTO sales_order_items (id, order_id, product_id, sku, qty, unit_price)
VALUES (
    sqlc.arg(id),
    sqlc.arg(order_id),
    sqlc.arg(product_id),
    sqlc.arg(sku),
    sqlc.arg(qty),
    sqlc.arg(unit_price)
)
RETURNING id, order_id, product_id, sku, qty, unit_price;

-- name: GetSalesOrder :one
SELECT id, customer, status, total, created_at, cancelled_at
FROM sales_orders
WHERE id = sqlc.arg(id);

-- name: ListSalesOrders :many
SELECT id, customer, status, total, created_at, cancelled_at
FROM sales_orders
ORDER BY created_at DESC, id DESC;

-- name: ListSalesOrderItems :many
SELECT id, order_id, product_id, sku, qty, unit_price
FROM sales_order_items
WHERE order_id = sqlc.arg(order_id)
ORDER BY id;

-- name: ListSalesOrderItemsByProduct :many
SELECT id, order_id, product_id, sku, qty, unit_price
FROM sales_order_items
WHERE order_id = sqlc.arg(order_id)
ORDER BY product_id;

-- name: CancelSalesOrder :one
UPDATE sales_orders
SET status = 'CANCELLED', cancelled_at = now()
WHERE id = sqlc.arg(id)
  AND status = 'CREATED'
RETURNING id, customer, status, total, created_at, cancelled_at;

-- name: ClaimIdempotencyKey :execrows
INSERT INTO idempotency_keys (key, request_hash)
VALUES (
    sqlc.arg(key),
    sqlc.arg(request_hash)
)
ON CONFLICT (key) DO NOTHING;

-- name: GetIdempotencyKey :one
SELECT key, request_hash, order_id, response_status, response_body, created_at
FROM idempotency_keys
WHERE key = sqlc.arg(key);

-- name: CompleteIdempotencyKey :execrows
UPDATE idempotency_keys
SET order_id = sqlc.arg(order_id),
    response_status = sqlc.arg(response_status),
    response_body = sqlc.arg(response_body)
WHERE key = sqlc.arg(key)
  AND order_id IS NULL;
