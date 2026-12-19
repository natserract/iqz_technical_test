package commands

import (
	"context"

	"github.com/jackc/pgx/v5/pgtype"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/common/id"
	"iqz-technical-test/internal/common/pgerr"
	"iqz-technical-test/internal/products/contracts/dto"
	"iqz-technical-test/internal/products/features/create_product/v1/dtos"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

const createAttempts = 5

// CreateProductHandler inserts a product with stock 0.
type CreateProductHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

// NewCreateProductHandler constructs the create-product handler.
func NewCreateProductHandler(db *postgres.Postgres, querier gen.Querier) *CreateProductHandler {
	return &CreateProductHandler{db: db, querier: querier}
}

// Handle inserts the product and maps unique SKU failures.
func (h *CreateProductHandler) Handle(ctx context.Context, cmd *CreateProduct) (*dtos.CreateProductResponseDTO, error) {
	var lastErr error
	for range createAttempts {
		productID, err := id.New(id.Product)
		if err != nil {
			return nil, err
		}
		sku, err := id.SKU()
		if err != nil {
			return nil, err
		}

		row, err := h.querier.InsertProduct(ctx, h.db.Db, gen.InsertProductParams{
			ID:          productID,
			Sku:         sku,
			Name:        cmd.Name,
			Description: textArg(cmd.Description),
			Price:       cmd.Price,
			IsActive:    cmd.IsActive,
		})
		if err == nil {
			mapped := dto.MapProduct(
				row.ID, row.Sku, row.Name, row.Description, row.Price, row.Stock, row.IsActive, row.CreatedAt, row.LastMovementAt,
			)
			return &mapped, nil
		}
		lastErr = err
		if pgerr.UniqueConstraint(err) == "" {
			if apiErr := pgerr.MapWriteError(err); apiErr != nil {
				return nil, apiErr
			}
			return nil, err
		}
	}
	if apiErr := pgerr.MapWriteError(lastErr); apiErr != nil {
		return nil, apiErr
	}
	return nil, httpapi.Conflict(httpapi.CodeSKUAlreadyExists, "A product with this SKU already exists.", httpapi.Body{})
}

func textArg(value *string) pgtype.Text {
	if value == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *value, Valid: true}
}
