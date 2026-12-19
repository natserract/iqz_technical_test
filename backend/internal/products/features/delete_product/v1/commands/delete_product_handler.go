package commands

import (
	"context"

	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/common/pgerr"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// DeleteResult is an empty success payload for 204.
type DeleteResult struct{}

// DeleteProductHandler deletes a product with no movements.
type DeleteProductHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

// NewDeleteProductHandler constructs the delete-product handler.
func NewDeleteProductHandler(db *postgres.Postgres, querier gen.Querier) *DeleteProductHandler {
	return &DeleteProductHandler{db: db, querier: querier}
}

// Handle deletes the product or returns 404/409.
func (h *DeleteProductHandler) Handle(ctx context.Context, cmd *DeleteProduct) (*DeleteResult, error) {
	affected, err := h.querier.DeleteProductIfNoHistory(ctx, h.db.Db, cmd.ID)
	if err != nil {
		if apiErr := pgerr.MapWriteError(err); apiErr != nil {
			return nil, apiErr
		}
		return nil, err
	}
	if affected > 0 {
		return &DeleteResult{}, nil
	}

	exists, err := h.querier.ProductExists(ctx, h.db.Db, cmd.ID)
	if err != nil {
		return nil, err
	}
	if !exists {
		return nil, httpapi.NotFound("This product was not found.")
	}
	return nil, httpapi.Conflict(httpapi.CodeProductHasHistory, "This product cannot be deleted because it has stock or order history.", httpapi.Body{})
}
