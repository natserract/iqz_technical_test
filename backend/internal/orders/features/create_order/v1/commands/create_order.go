package commands

import (
	"github.com/go-playground/validator/v10"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/orders/features/create_order/v1/dtos"
	"iqz-technical-test/internal/validate"
)

// OrderItem is one canonical order line.
type OrderItem struct {
	SKU string
	Qty int
}

// CreateOrder is the canonical create-order command.
type CreateOrder struct {
	Customer string
	Items    []OrderItem
}

// NewCreateOrder maps a validated request DTO onto a command.
func NewCreateOrder(dto *dtos.CreateOrderRequestDTO) *CreateOrder {
	items := make([]OrderItem, 0, len(dto.Items))
	for _, item := range dto.Items {
		items = append(items, OrderItem{
			SKU: *item.SKU,
			Qty: *item.Qty,
		})
	}
	return &CreateOrder{
		Customer: *dto.Customer,
		Items:    items,
	}
}

// Parse decodes, normalizes, validates, and maps an order body.
func Parse(v *validator.Validate, body []byte) (*CreateOrder, *httpapi.Error) {
	req := &dtos.CreateOrderRequestDTO{}
	if err := httpapi.DecodeJSON(body, req); err != nil {
		return nil, err
	}
	req.Normalize()
	if err := validate.Check(v, req); err != nil {
		return nil, err
	}
	return NewCreateOrder(req), nil
}
