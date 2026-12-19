package queries

import (
	"context"

	"iqz-technical-test/internal/products/features/get_summary/v1/dtos"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// GetSummaryHandler loads product counts and inventory value.
type GetSummaryHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

// NewGetSummaryHandler constructs the summary handler.
func NewGetSummaryHandler(db *postgres.Postgres, querier gen.Querier) *GetSummaryHandler {
	return &GetSummaryHandler{db: db, querier: querier}
}

// Handle returns the catalog summary.
func (h *GetSummaryHandler) Handle(ctx context.Context, _ *GetSummary) (*dtos.GetSummaryResponseDTO, error) {
	row, err := h.querier.GetProductSummary(ctx, h.db.Db)
	if err != nil {
		return nil, err
	}
	return &dtos.GetSummaryResponseDTO{
		TotalProducts:   row.TotalProducts,
		ActiveProducts:  row.ActiveProducts,
		TotalStockValue: row.TotalStockValue,
		LowStockCount:   row.LowStockCount,
	}, nil
}
