package dtos

import "iqz-technical-test/internal/validate"

// UpdateSKURequestDTO is the PATCH /api/products/{id}/sku body.
type UpdateSKURequestDTO struct {
	SKU *string `json:"sku" validate:"required,sku"`
}

// Normalize trims and uppercases SKU.
func (dto *UpdateSKURequestDTO) Normalize() {
	validate.NormalizeSKU(dto.SKU)
}
