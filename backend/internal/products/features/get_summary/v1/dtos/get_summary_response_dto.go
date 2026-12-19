package dtos

// GetSummaryResponseDTO is GET /api/summary.
type GetSummaryResponseDTO struct {
	TotalProducts   int64 `json:"total_products"`
	ActiveProducts  int64 `json:"active_products"`
	TotalStockValue int64 `json:"total_stock_value"`
	LowStockCount   int64 `json:"low_stock_count"`
}
