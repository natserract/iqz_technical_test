-- +goose Up
-- +goose StatementBegin
CREATE INDEX IF NOT EXISTS products_created_at_id_idx ON products (created_at DESC, id DESC);
-- +goose StatementEnd

-- +goose Down
-- +goose StatementBegin
DROP INDEX IF EXISTS products_created_at_id_idx;
-- +goose StatementEnd
