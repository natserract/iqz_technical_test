package dto

import "github.com/jackc/pgx/v5/pgtype"

// StockMovementResponse is one stock_movements row in API JSON.
type StockMovementResponse struct {
	ID        string  `json:"id"`
	ProductID string  `json:"product_id"`
	Type      string  `json:"type"`
	Qty       int32   `json:"qty"`
	Note      *string `json:"note"`
	OrderID   *string `json:"order_id"`
	CreatedAt string  `json:"created_at"`
}

// MovementListResponse is GET /api/products/{id}/movements.
type MovementListResponse struct {
	Data []StockMovementResponse `json:"data"`
}

// MapMovement builds the brief movement JSON from sqlc columns.
func MapMovement(
	id, productID, movementType string,
	qty int32,
	note, orderID pgtype.Text,
	createdAt pgtype.Timestamptz,
) StockMovementResponse {
	return StockMovementResponse{
		ID:        id,
		ProductID: productID,
		Type:      movementType,
		Qty:       qty,
		Note:      textPtr(note),
		OrderID:   textPtr(orderID),
		CreatedAt: formatTime(createdAt),
	}
}
