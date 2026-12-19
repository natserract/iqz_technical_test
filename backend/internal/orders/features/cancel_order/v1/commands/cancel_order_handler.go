package commands

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/common/id"
	"iqz-technical-test/internal/orders/features/cancel_order/v1/dtos"
	"iqz-technical-test/internal/orders/orderload"
	"iqz-technical-test/internal/common/pgerr"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

const cancelAttempts = 3

// CancelOrderHandler restores stock and marks an order cancelled in one transaction.
type CancelOrderHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

// NewCancelOrderHandler constructs the cancel-order handler.
func NewCancelOrderHandler(db *postgres.Postgres, querier gen.Querier) *CancelOrderHandler {
	return &CancelOrderHandler{db: db, querier: querier}
}

// Handle flips CREATED to CANCELLED, restores stock, and writes in movements.
func (h *CancelOrderHandler) Handle(ctx context.Context, cmd *CancelOrder) (*dtos.CancelOrderResponseDTO, error) {
	var result *dtos.CancelOrderResponseDTO
	var lastErr error
	for range cancelAttempts {
		result = nil
		err := h.db.WithTx(ctx, nil, func(tx pgx.Tx) error {
			cancelled, err := h.cancel(ctx, tx, cmd.OrderID)
			if err != nil {
				return err
			}
			result = cancelled
			return nil
		})
		if err == nil {
			return result, nil
		}
		lastErr = err
		if !pgerr.IsRetryable(err) {
			return nil, err
		}
	}
	return nil, lastErr
}

func (h *CancelOrderHandler) cancel(ctx context.Context, tx pgx.Tx, orderID string) (*dtos.CancelOrderResponseDTO, error) {
	if _, err := h.querier.CancelSalesOrder(ctx, tx, orderID); err != nil {
		if !postgres.IsNoRows(err) {
			return nil, err
		}
		order, getErr := h.querier.GetSalesOrder(ctx, tx, orderID)
		if getErr != nil {
			if postgres.IsNoRows(getErr) {
				return nil, httpapi.NotFound("This order was not found.")
			}
			return nil, getErr
		}
		if order.Status == "CANCELLED" {
			return nil, httpapi.Conflict(
				httpapi.CodeOrderAlreadyCanceled,
				"This order is already cancelled.",
				httpapi.Body{},
			)
		}
		return nil, httpapi.NotFound("This order was not found.")
	}

	items, err := h.querier.ListSalesOrderItemsByProduct(ctx, tx, orderID)
	if err != nil {
		return nil, err
	}

	ids := make([]string, 0, len(items))
	for _, item := range items {
		ids = append(ids, item.ProductID)
	}
	if _, err := h.querier.LockProductsByIDs(ctx, tx, ids); err != nil {
		return nil, err
	}

	note := pgtype.Text{String: "cancel order " + orderID, Valid: true}
	orderRef := pgtype.Text{String: orderID, Valid: true}
	for _, item := range items {
		if _, err := h.querier.IncreaseProductStock(ctx, tx, gen.IncreaseProductStockParams{
			Qty: item.Qty,
			ID:  item.ProductID,
		}); err != nil {
			return nil, err
		}

		movementID, err := id.New(id.Movement)
		if err != nil {
			return nil, err
		}
		if _, err := h.querier.InsertStockMovement(ctx, tx, gen.InsertStockMovementParams{
			ID:        movementID,
			ProductID: item.ProductID,
			Type:      "in",
			Qty:       item.Qty,
			Note:      note,
			OrderID:   orderRef,
		}); err != nil {
			return nil, err
		}
	}

	return orderload.Load(ctx, h.querier, tx, orderID)
}
