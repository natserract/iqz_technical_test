package queries

import (
	"context"

	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/products/contracts/dto"
	"iqz-technical-test/internal/products/features/list_movements/v1/dtos"
	"iqz-technical-test/internal/products/pgerr"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// ListMovementsHandler loads a product's movement history newest first.
type ListMovementsHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

// NewListMovementsHandler constructs the list-movements handler.
func NewListMovementsHandler(db *postgres.Postgres, querier gen.Querier) *ListMovementsHandler {
	return &ListMovementsHandler{db: db, querier: querier}
}

// Handle returns {data} for an existing product.
func (h *ListMovementsHandler) Handle(ctx context.Context, query *ListMovements) (*dtos.ListMovementsResponseDTO, error) {
	if _, err := h.querier.GetProduct(ctx, h.db.Db, query.ProductID); err != nil {
		if pgerr.IsNoRows(err) {
			return nil, httpapi.NotFound("This product was not found.")
		}
		return nil, err
	}

	rows, err := h.querier.ListProductMovements(ctx, h.db.Db, query.ProductID)
	if err != nil {
		return nil, err
	}

	data := make([]dto.StockMovementResponse, 0, len(rows))
	for _, row := range rows {
		data = append(data, dto.MapMovement(
			row.ID, row.ProductID, row.Type, row.Qty, row.Note, row.OrderID, row.CreatedAt,
		))
	}
	return &dtos.ListMovementsResponseDTO{Data: data}, nil
}
