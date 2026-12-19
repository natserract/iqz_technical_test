package dtos

import "iqz-technical-test/internal/products/contracts/dto"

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

// AdjustStockResponseDTO is POST /api/products/{id}/stock.
type AdjustStockResponseDTO struct {
	Movement StockMovementResponse `json:"movement"`
	Product  dto.ProductResponse   `json:"product"`
}
