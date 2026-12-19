package dtos

import (
	"fmt"

	"github.com/go-playground/validator/v10"
	"iqz-technical-test/internal/common/validate"
)

// OrderItemRequestDTO is one POST /api/orders line.
type OrderItemRequestDTO struct {
	SKU *string `json:"sku" validate:"required,sku"`
	Qty *int    `json:"qty" validate:"required,gt=0,lte=1000000"`
}

// CreateOrderRequestDTO is the POST /api/orders body.
type CreateOrderRequestDTO struct {
	Customer *string               `json:"customer" validate:"required,runemin=1,runemax=200"`
	Items    []OrderItemRequestDTO `json:"items" validate:"required,min=1,max=100,dive"`
}

// Normalize trims customer and canonicalizes item SKUs.
func (dto *CreateOrderRequestDTO) Normalize() {
	validate.TrimPtr(dto.Customer)
	for i := range dto.Items {
		validate.NormalizeSKU(dto.Items[i].SKU)
	}
}

// RegisterValidation adds duplicate-SKU checks for order bodies.
func RegisterValidation(v *validator.Validate) {
	v.RegisterStructValidation(validateOrderDuplicates, CreateOrderRequestDTO{})
}

func validateOrderDuplicates(sl validator.StructLevel) {
	order, ok := sl.Current().Interface().(CreateOrderRequestDTO)
	if !ok {
		return
	}
	seen := make(map[string]struct{}, len(order.Items))
	for i := range order.Items {
		item := order.Items[i]
		if item.SKU == nil {
			continue
		}
		sku := *item.SKU
		if _, exists := seen[sku]; exists {
			field := fmt.Sprintf("items[%d].sku", i)
			sl.ReportError(item.SKU, field, field, "duplicate_sku", "")
			continue
		}
		seen[sku] = struct{}{}
	}
}
