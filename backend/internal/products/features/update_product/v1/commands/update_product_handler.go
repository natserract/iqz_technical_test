package commands

import (
	"context"

	"github.com/jackc/pgx/v5/pgtype"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/products/contracts/dto"
	"iqz-technical-test/internal/products/features/update_product/v1/dtos"
	"iqz-technical-test/internal/products/pgerr"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// UpdateProductHandler replaces mutable product fields.
type UpdateProductHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

// NewUpdateProductHandler constructs the update-product handler.
func NewUpdateProductHandler(db *postgres.Postgres, querier gen.Querier) *UpdateProductHandler {
	return &UpdateProductHandler{db: db, querier: querier}
}

// Handle updates name, price, description, and is_active.
func (h *UpdateProductHandler) Handle(ctx context.Context, cmd *UpdateProduct) (*dtos.UpdateProductResponseDTO, error) {
	row, err := h.querier.UpdateProduct(ctx, h.db.Db, gen.UpdateProductParams{
		ID:          cmd.ID,
		Name:        cmd.Name,
		Price:       cmd.Price,
		Description: textArg(cmd.Description),
		IsActive:    cmd.IsActive,
	})
	if err != nil {
		if pgerr.IsNoRows(err) {
			return nil, httpapi.NotFound("This product was not found.")
		}
		return nil, err
	}
	mapped := dto.MapProduct(
		row.ID, row.Sku, row.Name, row.Description, row.Price, row.Stock, row.IsActive, row.CreatedAt, row.LastMovementAt,
	)
	return &mapped, nil
}

func textArg(value *string) pgtype.Text {
	if value == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *value, Valid: true}
}
