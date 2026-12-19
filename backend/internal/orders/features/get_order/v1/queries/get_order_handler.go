package queries

import (
	"context"

	"iqz-technical-test/internal/orders/features/get_order/v1/dtos"
	"iqz-technical-test/internal/orders/orderload"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// GetOrderHandler loads one order by id.
type GetOrderHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

// NewGetOrderHandler constructs the get-order handler.
func NewGetOrderHandler(db *postgres.Postgres, querier gen.Querier) *GetOrderHandler {
	return &GetOrderHandler{db: db, querier: querier}
}

// Handle returns the order and its items, or NOT_FOUND.
func (h *GetOrderHandler) Handle(ctx context.Context, query *GetOrder) (*dtos.GetOrderResponseDTO, error) {
	return orderload.Load(ctx, h.querier, h.db.Db, query.OrderID)
}
