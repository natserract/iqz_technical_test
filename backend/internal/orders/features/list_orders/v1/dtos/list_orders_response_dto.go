package dtos

import "iqz-technical-test/internal/orders/contracts/dto"

// ListOrdersResponseDTO is GET /api/orders.
type ListOrdersResponseDTO struct {
	Data []dto.OrderResponse `json:"data"`
}
