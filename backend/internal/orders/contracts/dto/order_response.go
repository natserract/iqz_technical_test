package dto

import (
	"time"

	"github.com/jackc/pgx/v5/pgtype"
)

// OrderItemResponse is one order line in the brief JSON.
type OrderItemResponse struct {
	ID        string `json:"id"`
	ProductID string `json:"product_id"`
	SKU       string `json:"sku"`
	Qty       int32  `json:"qty"`
	UnitPrice int64  `json:"unit_price"`
	LineTotal int64  `json:"line_total"`
}

// OrderResponse is the unwrapped StockFlow order JSON.
type OrderResponse struct {
	ID          string              `json:"id"`
	Customer    string              `json:"customer"`
	Status      string              `json:"status"`
	Total       int64               `json:"total"`
	CreatedAt   string              `json:"created_at"`
	CancelledAt *string             `json:"cancelled_at"`
	Items       []OrderItemResponse `json:"items"`
}

// MapOrder builds the brief order JSON from sqlc rows.
func MapOrder(
	id, customer, status string,
	total int64,
	createdAt, cancelledAt pgtype.Timestamptz,
	items []OrderItemResponse,
) OrderResponse {
	if items == nil {
		items = []OrderItemResponse{}
	}
	return OrderResponse{
		ID:          id,
		Customer:    customer,
		Status:      status,
		Total:       total,
		CreatedAt:   formatTime(createdAt),
		CancelledAt: formatOptionalTime(cancelledAt),
		Items:       items,
	}
}

// MapItem builds one order line, including the computed line total.
func MapItem(id, productID, sku string, qty int32, unitPrice int64) OrderItemResponse {
	return OrderItemResponse{
		ID:        id,
		ProductID: productID,
		SKU:       sku,
		Qty:       qty,
		UnitPrice: unitPrice,
		LineTotal: int64(qty) * unitPrice,
	}
}

func formatTime(value pgtype.Timestamptz) string {
	if !value.Valid {
		return ""
	}
	return value.Time.UTC().Format(time.RFC3339)
}

func formatOptionalTime(value pgtype.Timestamptz) *string {
	if !value.Valid {
		return nil
	}
	s := value.Time.UTC().Format(time.RFC3339)
	return &s
}
