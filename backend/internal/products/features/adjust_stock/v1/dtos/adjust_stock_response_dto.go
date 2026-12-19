package dtos

import "iqz-technical-test/internal/products/contracts/dto"

// AdjustStockResponseDTO is POST /api/products/{id}/stock.
type AdjustStockResponseDTO struct {
	Movement dto.StockMovementResponse `json:"movement"`
	Product  dto.ProductResponse       `json:"product"`
}
