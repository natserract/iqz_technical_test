package commands

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/id"
	"iqz-technical-test/internal/products/contracts/dto"
	"iqz-technical-test/internal/products/features/adjust_stock/v1/dtos"
	"iqz-technical-test/internal/products/pgerr"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// AdjustStockHandler updates stock and writes a movement in one transaction.
type AdjustStockHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

// NewAdjustStockHandler constructs the stock-adjust handler.
func NewAdjustStockHandler(db *postgres.Postgres, querier gen.Querier) *AdjustStockHandler {
	return &AdjustStockHandler{db: db, querier: querier}
}

// Handle applies an in/out adjustment and returns the movement plus updated product.
func (h *AdjustStockHandler) Handle(ctx context.Context, cmd *AdjustStock) (*dtos.AdjustStockResponseDTO, error) {
	var result *dtos.AdjustStockResponseDTO
	err := h.db.WithTx(ctx, nil, func(tx pgx.Tx) error {
		if err := h.applyStock(ctx, tx, cmd); err != nil {
			return err
		}

		movementID, err := id.New(id.Movement)
		if err != nil {
			return err
		}
		movement, err := h.querier.InsertStockMovement(ctx, tx, gen.InsertStockMovementParams{
			ID:        movementID,
			ProductID: cmd.ProductID,
			Type:      cmd.Type,
			Qty:       int32(cmd.Qty),
			Note:      textArg(cmd.Note),
		})
		if err != nil {
			if apiErr := pgerr.MapStockWriteError(err); apiErr != nil {
				return apiErr
			}
			return err
		}

		product, err := h.querier.GetProduct(ctx, tx, cmd.ProductID)
		if err != nil {
			return err
		}

		result = &dtos.AdjustStockResponseDTO{
			Movement: mapMovement(movement),
			Product: dto.MapProduct(
				product.ID, product.Sku, product.Name, product.Description, product.Price, product.Stock, product.IsActive, product.CreatedAt, product.LastMovementAt,
			),
		}
		return nil
	})
	if err != nil {
		return nil, err
	}
	return result, nil
}

func (h *AdjustStockHandler) applyStock(ctx context.Context, tx pgx.Tx, cmd *AdjustStock) error {
	qty := int32(cmd.Qty)
	var err error
	switch cmd.Type {
	case "in":
		_, err = h.querier.IncreaseProductStock(ctx, tx, gen.IncreaseProductStockParams{
			Qty: qty,
			ID:  cmd.ProductID,
		})
	case "out":
		_, err = h.querier.DecreaseProductStock(ctx, tx, gen.DecreaseProductStockParams{
			Qty: qty,
			ID:  cmd.ProductID,
		})
	default:
		return httpapi.Validation([]httpapi.Detail{{
			Field:   "type",
			Code:    httpapi.DetailInvalidValue,
			Message: "type must be in or out",
		}})
	}
	if err == nil {
		return nil
	}
	if apiErr := pgerr.MapStockWriteError(err); apiErr != nil {
		return apiErr
	}
	if !pgerr.IsNoRows(err) {
		return err
	}

	product, getErr := h.querier.GetProduct(ctx, tx, cmd.ProductID)
	if getErr != nil {
		if pgerr.IsNoRows(getErr) {
			return httpapi.NotFound("This product was not found.")
		}
		return getErr
	}
	if cmd.Type != "out" {
		return httpapi.NotFound("This product was not found.")
	}

	available := int(product.Stock)
	return httpapi.Conflict(
		httpapi.CodeInsufficientStock,
		"There is not enough stock for this request.",
		httpapi.Body{Available: &available},
	)
}

func mapMovement(row *gen.StockMovements) dtos.StockMovementResponse {
	return dtos.StockMovementResponse{
		ID:        row.ID,
		ProductID: row.ProductID,
		Type:      row.Type,
		Qty:       row.Qty,
		Note:      textPtr(row.Note),
		OrderID:   textPtr(row.OrderID),
		CreatedAt: row.CreatedAt.Time.UTC().Format(time.RFC3339),
	}
}

func textArg(value *string) pgtype.Text {
	if value == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *value, Valid: true}
}

func textPtr(value pgtype.Text) *string {
	if !value.Valid {
		return nil
	}
	s := value.String
	return &s
}
