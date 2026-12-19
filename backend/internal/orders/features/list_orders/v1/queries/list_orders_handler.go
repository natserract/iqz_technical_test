package queries

import (
	"context"

	"iqz-technical-test/internal/orders/contracts/dto"
	"iqz-technical-test/internal/orders/features/list_orders/v1/dtos"
	"iqz-technical-test/internal/orders/orderload"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// ListOrdersHandler loads orders newest first, including items.
type ListOrdersHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

// NewListOrdersHandler constructs the list-orders handler.
func NewListOrdersHandler(db *postgres.Postgres, querier gen.Querier) *ListOrdersHandler {
	return &ListOrdersHandler{db: db, querier: querier}
}

// Handle returns {data} with the same order shape as get.
func (h *ListOrdersHandler) Handle(ctx context.Context, _ *ListOrders) (*dtos.ListOrdersResponseDTO, error) {
	rows, err := h.querier.ListSalesOrders(ctx, h.db.Db)
	if err != nil {
		return nil, err
	}

	data := make([]dto.OrderResponse, 0, len(rows))
	for _, row := range rows {
		order, err := orderload.Load(ctx, h.querier, h.db.Db, row.ID)
		if err != nil {
			return nil, err
		}
		data = append(data, *order)
	}
	return &dtos.ListOrdersResponseDTO{Data: data}, nil
}
