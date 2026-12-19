-- name: GetDailySales :one
WITH day_orders AS (
    SELECT id, status, total
    FROM sales_orders
    WHERE created_at >= sqlc.arg(from_ts)
      AND created_at < sqlc.arg(to_ts)
)
SELECT
    COUNT(*) FILTER (WHERE status = 'CREATED')::bigint AS order_count,
    COALESCE((
        SELECT SUM(i.qty)::bigint
        FROM sales_order_items i
        INNER JOIN day_orders o ON o.id = i.order_id
        WHERE o.status = 'CREATED'
    ), 0)::bigint AS items_sold,
    COALESCE(SUM(total) FILTER (WHERE status = 'CREATED'), 0)::bigint AS total_sales,
    COUNT(*) FILTER (WHERE status = 'CANCELLED')::bigint AS cancelled_count
FROM day_orders;

-- name: GetProductSummary :one
SELECT
    COUNT(*)::bigint AS total_products,
    COUNT(*) FILTER (WHERE is_active)::bigint AS active_products,
    COALESCE(SUM(price * stock), 0)::bigint AS total_stock_value,
    COUNT(*) FILTER (WHERE stock <= 10)::bigint AS low_stock_count
FROM products;

