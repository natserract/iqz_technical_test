-- +goose Up
-- +goose StatementBegin
DROP TABLE IF EXISTS idempotency_keys;
DROP TABLE IF EXISTS stock_movements;
DROP TABLE IF EXISTS sales_order_items;
DROP TABLE IF EXISTS sales_orders;
DROP TABLE IF EXISTS products;

CREATE TABLE products (
    id text PRIMARY KEY,
    sku text NOT NULL,
    name text NOT NULL,
    description text,
    price bigint NOT NULL,
    stock integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT products_id_format_check CHECK (id ~ '^prd_[0-7][0-9a-hjkmnp-tv-z]{25}$'),
    CONSTRAINT products_sku_key UNIQUE (sku),
    CONSTRAINT products_sku_format_check CHECK (sku ~ '^[A-Z0-9][A-Z0-9_-]{0,63}$'),
    CONSTRAINT products_name_length_check CHECK (char_length(name) BETWEEN 1 AND 200),
    CONSTRAINT products_description_length_check CHECK (description IS NULL OR char_length(description) <= 2000),
    CONSTRAINT products_price_check CHECK (price >= 0 AND price <= 1000000000000),
    CONSTRAINT products_stock_check CHECK (stock >= 0)
);

CREATE TABLE sales_orders (
    id text PRIMARY KEY,
    customer text NOT NULL,
    status text NOT NULL DEFAULT 'CREATED',
    total bigint NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    cancelled_at timestamptz,
    CONSTRAINT sales_orders_id_format_check CHECK (id ~ '^ord_[0-7][0-9a-hjkmnp-tv-z]{25}$'),
    CONSTRAINT sales_orders_customer_length_check CHECK (char_length(customer) BETWEEN 1 AND 200),
    CONSTRAINT sales_orders_status_check CHECK (status IN ('CREATED', 'CANCELLED')),
    CONSTRAINT sales_orders_total_check CHECK (total >= 0),
    CONSTRAINT sales_orders_cancelled_at_check CHECK (
        (status = 'CREATED' AND cancelled_at IS NULL)
        OR (status = 'CANCELLED' AND cancelled_at IS NOT NULL)
    )
);

CREATE TABLE sales_order_items (
    id text PRIMARY KEY,
    order_id text NOT NULL,
    product_id text NOT NULL,
    sku text NOT NULL,
    qty integer NOT NULL,
    unit_price bigint NOT NULL,
    CONSTRAINT sales_order_items_id_format_check CHECK (id ~ '^oit_[0-7][0-9a-hjkmnp-tv-z]{25}$'),
    CONSTRAINT sales_order_items_order_id_fkey
        FOREIGN KEY (order_id) REFERENCES sales_orders (id) ON DELETE NO ACTION,
    CONSTRAINT sales_order_items_product_id_fkey
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE NO ACTION,
    CONSTRAINT sales_order_items_order_product_key UNIQUE (order_id, product_id),
    CONSTRAINT sales_order_items_order_sku_key UNIQUE (order_id, sku),
    CONSTRAINT sales_order_items_sku_format_check CHECK (sku ~ '^[A-Z0-9][A-Z0-9_-]{0,63}$'),
    CONSTRAINT sales_order_items_qty_check CHECK (qty > 0),
    CONSTRAINT sales_order_items_unit_price_check CHECK (unit_price >= 0 AND unit_price <= 1000000000000)
);

CREATE TABLE stock_movements (
    id text PRIMARY KEY,
    product_id text NOT NULL,
    type text NOT NULL,
    qty integer NOT NULL,
    note text,
    order_id text,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT stock_movements_id_format_check CHECK (id ~ '^mov_[0-7][0-9a-hjkmnp-tv-z]{25}$'),
    CONSTRAINT stock_movements_product_id_fkey
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE NO ACTION,
    CONSTRAINT stock_movements_order_id_fkey
        FOREIGN KEY (order_id) REFERENCES sales_orders (id) ON DELETE NO ACTION,
    CONSTRAINT stock_movements_type_check CHECK (type IN ('in', 'out')),
    CONSTRAINT stock_movements_qty_check CHECK (qty > 0),
    CONSTRAINT stock_movements_note_length_check CHECK (note IS NULL OR char_length(note) <= 500)
);

CREATE TABLE idempotency_keys (
    key text PRIMARY KEY,
    request_hash text NOT NULL,
    order_id text,
    response_status integer,
    response_body jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT idempotency_keys_order_id_fkey
        FOREIGN KEY (order_id) REFERENCES sales_orders (id) ON DELETE NO ACTION,
    CONSTRAINT idempotency_keys_key_length_check CHECK (char_length(key) BETWEEN 1 AND 255),
    CONSTRAINT idempotency_keys_request_hash_check CHECK (request_hash ~ '^[0-9a-f]{64}$'),
    CONSTRAINT idempotency_keys_response_status_check CHECK (
        response_status IS NULL OR response_status BETWEEN 100 AND 599
    ),
    CONSTRAINT idempotency_keys_completion_check CHECK (
        (order_id IS NULL AND response_status IS NULL AND response_body IS NULL)
        OR (order_id IS NOT NULL AND response_status IS NOT NULL AND response_body IS NOT NULL)
    )
);

CREATE INDEX products_is_active_id_idx ON products (is_active, id);
CREATE INDEX products_stock_id_idx ON products (stock, id);
CREATE INDEX products_sku_trgm_idx ON products USING gin (sku gin_trgm_ops);
CREATE INDEX products_name_trgm_idx ON products USING gin (name gin_trgm_ops);

CREATE INDEX sales_orders_created_at_id_idx ON sales_orders (created_at, id);
CREATE INDEX sales_orders_status_created_at_idx ON sales_orders (status, created_at);

CREATE INDEX sales_order_items_order_id_idx ON sales_order_items (order_id);
CREATE INDEX sales_order_items_product_id_idx ON sales_order_items (product_id);

CREATE INDEX stock_movements_product_created_id_idx
    ON stock_movements (product_id, created_at DESC, id DESC);
CREATE INDEX stock_movements_order_id_idx ON stock_movements (order_id);

CREATE INDEX idempotency_keys_order_id_idx
    ON idempotency_keys (order_id)
    WHERE order_id IS NOT NULL;
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP TABLE IF EXISTS idempotency_keys;
DROP TABLE IF EXISTS stock_movements;
DROP TABLE IF EXISTS sales_order_items;
DROP TABLE IF EXISTS sales_orders;
DROP TABLE IF EXISTS products;

CREATE TABLE products (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sku text NOT NULL,
    name text NOT NULL,
    description text,
    price bigint NOT NULL,
    stock integer NOT NULL DEFAULT 0,
    is_active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT products_sku_key UNIQUE (sku),
    CONSTRAINT products_sku_format_check CHECK (sku ~ '^[A-Z0-9][A-Z0-9_-]{0,63}$'),
    CONSTRAINT products_name_length_check CHECK (char_length(name) BETWEEN 1 AND 200),
    CONSTRAINT products_description_length_check CHECK (description IS NULL OR char_length(description) <= 2000),
    CONSTRAINT products_price_check CHECK (price >= 0 AND price <= 1000000000000),
    CONSTRAINT products_stock_check CHECK (stock >= 0)
);

CREATE TABLE sales_orders (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer text NOT NULL,
    status text NOT NULL DEFAULT 'CREATED',
    total bigint NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    cancelled_at timestamptz,
    CONSTRAINT sales_orders_customer_length_check CHECK (char_length(customer) BETWEEN 1 AND 200),
    CONSTRAINT sales_orders_status_check CHECK (status IN ('CREATED', 'CANCELLED')),
    CONSTRAINT sales_orders_total_check CHECK (total >= 0),
    CONSTRAINT sales_orders_cancelled_at_check CHECK (
        (status = 'CREATED' AND cancelled_at IS NULL)
        OR (status = 'CANCELLED' AND cancelled_at IS NOT NULL)
    )
);

CREATE TABLE sales_order_items (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id bigint NOT NULL,
    product_id bigint NOT NULL,
    sku text NOT NULL,
    qty integer NOT NULL,
    unit_price bigint NOT NULL,
    CONSTRAINT sales_order_items_order_id_fkey
        FOREIGN KEY (order_id) REFERENCES sales_orders (id) ON DELETE NO ACTION,
    CONSTRAINT sales_order_items_product_id_fkey
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE NO ACTION,
    CONSTRAINT sales_order_items_order_product_key UNIQUE (order_id, product_id),
    CONSTRAINT sales_order_items_order_sku_key UNIQUE (order_id, sku),
    CONSTRAINT sales_order_items_sku_format_check CHECK (sku ~ '^[A-Z0-9][A-Z0-9_-]{0,63}$'),
    CONSTRAINT sales_order_items_qty_check CHECK (qty > 0),
    CONSTRAINT sales_order_items_unit_price_check CHECK (unit_price >= 0 AND unit_price <= 1000000000000)
);

CREATE TABLE stock_movements (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_id bigint NOT NULL,
    type text NOT NULL,
    qty integer NOT NULL,
    note text,
    order_id bigint,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT stock_movements_product_id_fkey
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE NO ACTION,
    CONSTRAINT stock_movements_order_id_fkey
        FOREIGN KEY (order_id) REFERENCES sales_orders (id) ON DELETE NO ACTION,
    CONSTRAINT stock_movements_type_check CHECK (type IN ('in', 'out')),
    CONSTRAINT stock_movements_qty_check CHECK (qty > 0),
    CONSTRAINT stock_movements_note_length_check CHECK (note IS NULL OR char_length(note) <= 500)
);

CREATE TABLE idempotency_keys (
    key text PRIMARY KEY,
    request_hash text NOT NULL,
    order_id bigint,
    response_status integer,
    response_body jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT idempotency_keys_order_id_fkey
        FOREIGN KEY (order_id) REFERENCES sales_orders (id) ON DELETE NO ACTION,
    CONSTRAINT idempotency_keys_key_length_check CHECK (char_length(key) BETWEEN 1 AND 255),
    CONSTRAINT idempotency_keys_request_hash_check CHECK (request_hash ~ '^[0-9a-f]{64}$'),
    CONSTRAINT idempotency_keys_response_status_check CHECK (
        response_status IS NULL OR response_status BETWEEN 100 AND 599
    ),
    CONSTRAINT idempotency_keys_completion_check CHECK (
        (order_id IS NULL AND response_status IS NULL AND response_body IS NULL)
        OR (order_id IS NOT NULL AND response_status IS NOT NULL AND response_body IS NOT NULL)
    )
);

CREATE INDEX products_is_active_id_idx ON products (is_active, id);
CREATE INDEX products_stock_id_idx ON products (stock, id);
CREATE INDEX products_sku_trgm_idx ON products USING gin (sku gin_trgm_ops);
CREATE INDEX products_name_trgm_idx ON products USING gin (name gin_trgm_ops);

CREATE INDEX sales_orders_created_at_id_idx ON sales_orders (created_at, id);
CREATE INDEX sales_orders_status_created_at_idx ON sales_orders (status, created_at);

CREATE INDEX sales_order_items_order_id_idx ON sales_order_items (order_id);
CREATE INDEX sales_order_items_product_id_idx ON sales_order_items (product_id);

CREATE INDEX stock_movements_product_created_id_idx
    ON stock_movements (product_id, created_at DESC, id DESC);
CREATE INDEX stock_movements_order_id_idx ON stock_movements (order_id);

CREATE INDEX idempotency_keys_order_id_idx
    ON idempotency_keys (order_id)
    WHERE order_id IS NOT NULL;
-- +goose StatementEnd
