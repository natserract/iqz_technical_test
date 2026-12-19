-- name: InsertProduct :one
INSERT INTO products (id, sku, name, description, price, stock, is_active)
VALUES (
    sqlc.arg(id),
    sqlc.arg(sku),
    sqlc.arg(name),
    sqlc.narg(description),
    sqlc.arg(price),
    0,
    sqlc.arg(is_active)
)
RETURNING
    id,
    sku,
    name,
    description,
    price,
    stock,
    is_active,
    created_at,
    NULL::timestamptz AS last_movement_at;

-- name: GetProduct :one
SELECT
    p.id,
    p.sku,
    p.name,
    p.description,
    p.price,
    p.stock,
    p.is_active,
    p.created_at,
    (
        SELECT MAX(m.created_at)
        FROM stock_movements m
        WHERE m.product_id = p.id
    ) AS last_movement_at
FROM products p
WHERE p.id = sqlc.arg(id);

-- name: ListProducts :many
SELECT
    p.id,
    p.sku,
    p.name,
    p.description,
    p.price,
    p.stock,
    p.is_active,
    p.created_at,
    (
        SELECT MAX(m.created_at)
        FROM stock_movements m
        WHERE m.product_id = p.id
    ) AS last_movement_at
FROM products p
WHERE
    (
        sqlc.narg(search)::text IS NULL
        OR p.sku ILIKE '%' || sqlc.narg(search)::text || '%' ESCAPE '\'
        OR p.name ILIKE '%' || sqlc.narg(search)::text || '%' ESCAPE '\'
    )
    AND (
        sqlc.narg(is_active)::boolean IS NULL
        OR p.is_active = sqlc.narg(is_active)::boolean
    )
    AND (
        NOT sqlc.arg(low_stock)::boolean
        OR p.stock <= 10
    )
ORDER BY p.created_at DESC, p.id DESC
LIMIT sqlc.arg(page_limit)::int
OFFSET sqlc.arg(page_offset)::int;

-- name: CountProducts :one
SELECT COUNT(*)::bigint
FROM products p
WHERE
    (
        sqlc.narg(search)::text IS NULL
        OR p.sku ILIKE '%' || sqlc.narg(search)::text || '%' ESCAPE '\'
        OR p.name ILIKE '%' || sqlc.narg(search)::text || '%' ESCAPE '\'
    )
    AND (
        sqlc.narg(is_active)::boolean IS NULL
        OR p.is_active = sqlc.narg(is_active)::boolean
    )
    AND (
        NOT sqlc.arg(low_stock)::boolean
        OR p.stock <= 10
    );

-- name: UpdateProduct :one
UPDATE products AS p
SET
    name = sqlc.arg(name),
    price = sqlc.arg(price),
    description = sqlc.narg(description),
    is_active = sqlc.arg(is_active)
WHERE p.id = sqlc.arg(id)
RETURNING
    p.id,
    p.sku,
    p.name,
    p.description,
    p.price,
    p.stock,
    p.is_active,
    p.created_at,
    (
        SELECT MAX(m.created_at)
        FROM stock_movements m
        WHERE m.product_id = p.id
    ) AS last_movement_at;

-- name: DeleteProductIfNoHistory :execrows
DELETE FROM products p
WHERE p.id = sqlc.arg(id)
  AND NOT EXISTS (
      SELECT 1
      FROM stock_movements m
      WHERE m.product_id = p.id
  );

-- name: ProductExists :one
SELECT EXISTS(
    SELECT 1
    FROM products
    WHERE id = sqlc.arg(id)
);

-- name: GetProductSummary :one
SELECT
    COUNT(*)::bigint AS total_products,
    COUNT(*) FILTER (WHERE is_active)::bigint AS active_products,
    COALESCE(SUM(price * stock), 0)::bigint AS total_stock_value,
    COUNT(*) FILTER (WHERE stock <= 10)::bigint AS low_stock_count
FROM products;
