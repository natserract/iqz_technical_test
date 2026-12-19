package queries

import (
	"context"

	"github.com/jackc/pgx/v5/pgtype"
	"iqz-technical-test/internal/products/contracts/dto"
	"iqz-technical-test/internal/products/features/list_products/v1/dtos"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// ListProductsHandler loads a filtered product page.
type ListProductsHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

// NewListProductsHandler constructs the list-products handler.
func NewListProductsHandler(db *postgres.Postgres, querier gen.Querier) *ListProductsHandler {
	return &ListProductsHandler{db: db, querier: querier}
}

// Handle returns {data, page, limit, total}.
func (h *ListProductsHandler) Handle(ctx context.Context, query *ListProducts) (*dtos.ListProductsResponseDTO, error) {
	filter := gen.CountProductsParams{
		Search:   textArg(query.Search),
		IsActive: boolArg(query.IsActive),
		LowStock: query.LowStock,
	}
	total, err := h.querier.CountProducts(ctx, h.db.Db, filter)
	if err != nil {
		return nil, err
	}

	rows, err := h.querier.ListProducts(ctx, h.db.Db, gen.ListProductsParams{
		Search:     filter.Search,
		IsActive:   filter.IsActive,
		LowStock:   filter.LowStock,
		PageOffset: int32((query.Page - 1) * query.Limit),
		PageLimit:  int32(query.Limit),
	})
	if err != nil {
		return nil, err
	}

	data := make([]dto.ProductResponse, 0, len(rows))
	for _, row := range rows {
		data = append(data, dto.MapProduct(
			row.ID, row.Sku, row.Name, row.Description, row.Price, row.Stock, row.IsActive, row.CreatedAt, row.LastMovementAt,
		))
	}
	return &dtos.ListProductsResponseDTO{
		Data:  data,
		Page:  query.Page,
		Limit: query.Limit,
		Total: total,
	}, nil
}

func textArg(value *string) pgtype.Text {
	if value == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *value, Valid: true}
}

func boolArg(value *bool) pgtype.Bool {
	if value == nil {
		return pgtype.Bool{}
	}
	return pgtype.Bool{Bool: *value, Valid: true}
}
