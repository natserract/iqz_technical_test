package commands

import (
	"context"
	"encoding/json"
	"fmt"
	"math"
	"net/http"
	"sort"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/common/id"
	"iqz-technical-test/internal/orders/features/create_order/v1/dtos"
	"iqz-technical-test/internal/orders/orderload"
	"iqz-technical-test/internal/common/pgerr"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

const createAttempts = 3

// CreateOrderHandler creates an order and decrements stock in one transaction.
type CreateOrderHandler struct {
	db      *postgres.Postgres
	querier gen.Querier
}

type pricedItem struct {
	SKU       string
	Qty       int32
	ProductID string
	UnitPrice int64
	LineTotal int64
}

// NewCreateOrderHandler constructs the create-order handler.
func NewCreateOrderHandler(db *postgres.Postgres, querier gen.Querier) *CreateOrderHandler {
	return &CreateOrderHandler{db: db, querier: querier}
}

// Handle locks products, rejects invalid or short orders, and writes the order atomically.
func (h *CreateOrderHandler) Handle(ctx context.Context, cmd *CreateOrder) (*dtos.CreateOrderResult, error) {
	var result *dtos.CreateOrderResult
	var lastErr error
	for range createAttempts {
		result = nil
		err := h.db.WithTx(ctx, nil, func(tx pgx.Tx) error {
			created, err := h.create(ctx, tx, cmd)
			if err != nil {
				return err
			}
			result = created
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

func (h *CreateOrderHandler) create(ctx context.Context, tx pgx.Tx, cmd *CreateOrder) (*dtos.CreateOrderResult, error) {
	if cmd.IdempotencyKey != "" {
		replay, err := h.claimIdempotencyKey(ctx, tx, cmd)
		if err != nil {
			return nil, err
		}
		if replay != nil {
			return replay, nil
		}
	}

	skus := make([]string, 0, len(cmd.Items))
	for _, item := range cmd.Items {
		skus = append(skus, item.SKU)
	}

	locked, err := h.querier.LockProductsBySKUs(ctx, tx, skus)
	if err != nil {
		return nil, err
	}
	bySKU := make(map[string]*gen.LockProductsBySKUsRow, len(locked))
	for _, row := range locked {
		bySKU[row.Sku] = row
	}

	if details := collectProductErrors(cmd.Items, bySKU); len(details) > 0 {
		return nil, httpapi.Validation(details)
	}
	if short := collectShortItems(cmd.Items, bySKU); len(short) > 0 {
		return nil, insufficientStock(short)
	}

	priced, total, apiErr := priceItems(cmd.Items, bySKU)
	if apiErr != nil {
		return nil, apiErr
	}

	orderID, err := id.New(id.Order)
	if err != nil {
		return nil, err
	}
	if _, err := h.querier.InsertSalesOrder(ctx, tx, gen.InsertSalesOrderParams{
		ID:       orderID,
		Customer: cmd.Customer,
		Total:    total,
	}); err != nil {
		return nil, err
	}

	for _, item := range priced {
		itemID, err := id.New(id.OrderItem)
		if err != nil {
			return nil, err
		}
		if _, err := h.querier.InsertSalesOrderItem(ctx, tx, gen.InsertSalesOrderItemParams{
			ID:        itemID,
			OrderID:   orderID,
			ProductID: item.ProductID,
			Sku:       item.SKU,
			Qty:       item.Qty,
			UnitPrice: item.UnitPrice,
		}); err != nil {
			return nil, err
		}
	}

	stockOrder := append([]pricedItem(nil), priced...)
	sort.Slice(stockOrder, func(i, j int) bool {
		return stockOrder[i].ProductID < stockOrder[j].ProductID
	})
	note := pgtype.Text{String: "order " + orderID, Valid: true}
	orderRef := pgtype.Text{String: orderID, Valid: true}
	for _, item := range stockOrder {
		if _, err := h.querier.DecreaseProductStock(ctx, tx, gen.DecreaseProductStockParams{
			Qty: item.Qty,
			ID:  item.ProductID,
		}); err != nil {
			if apiErr := pgerr.MapStockWriteError(err); apiErr != nil {
				return nil, apiErr
			}
			if postgres.IsNoRows(err) {
				available := int(bySKU[item.SKU].Stock)
				return nil, insufficientStock([]httpapi.ShortItem{{
					SKU:       item.SKU,
					Requested: int(item.Qty),
					Available: available,
				}})
			}
			return nil, err
		}

		movementID, err := id.New(id.Movement)
		if err != nil {
			return nil, err
		}
		if _, err := h.querier.InsertStockMovement(ctx, tx, gen.InsertStockMovementParams{
			ID:        movementID,
			ProductID: item.ProductID,
			Type:      "out",
			Qty:       item.Qty,
			Note:      note,
			OrderID:   orderRef,
		}); err != nil {
			if apiErr := pgerr.MapStockWriteError(err); apiErr != nil {
				return nil, apiErr
			}
			return nil, err
		}
	}

	created, err := orderload.Load(ctx, h.querier, tx, orderID)
	if err != nil {
		return nil, err
	}
	body, err := json.Marshal(created)
	if err != nil {
		return nil, err
	}
	if cmd.IdempotencyKey != "" {
		updated, err := h.querier.CompleteIdempotencyKey(ctx, tx, gen.CompleteIdempotencyKeyParams{
			OrderID:        pgtype.Text{String: orderID, Valid: true},
			ResponseStatus: pgtype.Int4{Int32: http.StatusCreated, Valid: true},
			ResponseBody:   body,
			Key:            cmd.IdempotencyKey,
		})
		if err != nil {
			return nil, err
		}
		if updated != 1 {
			return nil, fmt.Errorf("complete idempotency key %q: updated %d rows", cmd.IdempotencyKey, updated)
		}
		stored, err := h.querier.GetIdempotencyKey(ctx, tx, cmd.IdempotencyKey)
		if err != nil {
			return nil, err
		}
		body = stored.ResponseBody
	}
	return &dtos.CreateOrderResult{
		Status: http.StatusCreated,
		Body:   body,
	}, nil
}

func (h *CreateOrderHandler) claimIdempotencyKey(ctx context.Context, tx pgx.Tx, cmd *CreateOrder) (*dtos.CreateOrderResult, error) {
	hash, err := requestHash(cmd)
	if err != nil {
		return nil, err
	}
	claimed, err := h.querier.ClaimIdempotencyKey(ctx, tx, gen.ClaimIdempotencyKeyParams{
		Key:         cmd.IdempotencyKey,
		RequestHash: hash,
	})
	if err != nil {
		return nil, err
	}
	if claimed == 1 {
		return nil, nil
	}

	existing, err := h.querier.GetIdempotencyKey(ctx, tx, cmd.IdempotencyKey)
	if err != nil {
		return nil, err
	}
	if existing.RequestHash != hash {
		return nil, httpapi.Unprocessable(
			httpapi.CodeIdempotencyKeyReused,
			"This idempotency key was already used with a different request.",
		)
	}
	if !existing.OrderID.Valid || !existing.ResponseStatus.Valid || len(existing.ResponseBody) == 0 {
		return nil, fmt.Errorf("idempotency key %q is incomplete", cmd.IdempotencyKey)
	}
	return &dtos.CreateOrderResult{
		Status:   int(existing.ResponseStatus.Int32),
		Body:     existing.ResponseBody,
		Replayed: true,
	}, nil
}

func collectProductErrors(items []OrderItem, bySKU map[string]*gen.LockProductsBySKUsRow) []httpapi.Detail {
	details := make([]httpapi.Detail, 0)
	for i, item := range items {
		field := fmt.Sprintf("items[%d].sku", i)
		product, ok := bySKU[item.SKU]
		if !ok {
			details = append(details, httpapi.Detail{
				Field:   field,
				Code:    httpapi.DetailUnknownSKU,
				Message: "This SKU was not found.",
			})
			continue
		}
		if !product.IsActive {
			details = append(details, httpapi.Detail{
				Field:   field,
				Code:    httpapi.DetailProductInactive,
				Message: "This product is inactive and cannot be ordered.",
			})
		}
	}
	return details
}

func collectShortItems(items []OrderItem, bySKU map[string]*gen.LockProductsBySKUsRow) []httpapi.ShortItem {
	short := make([]httpapi.ShortItem, 0)
	for _, item := range items {
		product := bySKU[item.SKU]
		if product.Stock < int32(item.Qty) {
			short = append(short, httpapi.ShortItem{
				SKU:       item.SKU,
				Requested: item.Qty,
				Available: int(product.Stock),
			})
		}
	}
	return short
}

func priceItems(items []OrderItem, bySKU map[string]*gen.LockProductsBySKUsRow) ([]pricedItem, int64, *httpapi.Error) {
	priced := make([]pricedItem, 0, len(items))
	var total int64
	for i, item := range items {
		product := bySKU[item.SKU]
		qty := int64(item.Qty)
		if product.Price != 0 && qty > math.MaxInt64/product.Price {
			return nil, 0, overflowError(fmt.Sprintf("items[%d].qty", i))
		}
		lineTotal := qty * product.Price
		if total > math.MaxInt64-lineTotal {
			return nil, 0, overflowError("items")
		}
		total += lineTotal
		priced = append(priced, pricedItem{
			SKU:       item.SKU,
			Qty:       int32(item.Qty),
			ProductID: product.ID,
			UnitPrice: product.Price,
			LineTotal: lineTotal,
		})
	}
	return priced, total, nil
}

func insufficientStock(items []httpapi.ShortItem) *httpapi.Error {
	first := items[0]
	available := first.Available
	return httpapi.Conflict(
		httpapi.CodeInsufficientStock,
		fmt.Sprintf("Insufficient stock for %d item(s)", len(items)),
		httpapi.Body{
			SKU:       first.SKU,
			Available: &available,
			Items:     items,
		},
	)
}

func overflowError(field string) *httpapi.Error {
	return httpapi.Validation([]httpapi.Detail{{
		Field:   field,
		Code:    httpapi.DetailOutOfRange,
		Message: "The order total is too large.",
	}})
}
