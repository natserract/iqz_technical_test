package dtos

// GetDailySalesResponseDTO is GET /api/reports/daily-sales.
type GetDailySalesResponseDTO struct {
	Date           string `json:"date"`
	Timezone       string `json:"timezone"`
	OrderCount     int64  `json:"order_count"`
	ItemsSold      int64  `json:"items_sold"`
	TotalSales     int64  `json:"total_sales"`
	CancelledCount int64  `json:"cancelled_count"`
}
