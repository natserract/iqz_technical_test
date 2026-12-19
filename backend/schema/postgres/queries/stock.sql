-- name: IncreaseProductStock :one
UPDATE products
SET stock = stock + sqlc.arg(qty)
WHERE id = sqlc.arg(id)
RETURNING id, stock;

-- name: DecreaseProductStock :one
UPDATE products
SET stock = stock - sqlc.arg(qty)
WHERE id = sqlc.arg(id)
  AND stock >= sqlc.arg(qty)
RETURNING id, stock;

-- name: InsertStockMovement :one
INSERT INTO stock_movements (id, product_id, type, qty, note, order_id)
VALUES (
    sqlc.arg(id),
    sqlc.arg(product_id),
    sqlc.arg(type),
    sqlc.arg(qty),
    sqlc.narg(note),
    sqlc.narg(order_id)
)
RETURNING
    id,
    product_id,
    type,
    qty,
    note,
    order_id,
    created_at;

-- name: ListProductMovements :many
SELECT id, product_id, type, qty, note, order_id, created_at
FROM stock_movements
WHERE product_id = sqlc.arg(product_id)
ORDER BY created_at DESC, id DESC;
