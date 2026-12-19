package dtos

import "iqz-technical-test/internal/validate"

// CreateProductRequestDTO is the POST /api/products body.
type CreateProductRequestDTO struct {
	SKU         *string `json:"sku" validate:"required,sku"`
	Name        *string `json:"name" validate:"required,runemin=1,runemax=200"`
	Price       *int64  `json:"price" validate:"required,gte=0,lte=1000000000000"`
	Description *string `json:"description" validate:"omitempty,runemax=2000"`
	IsActive    *bool   `json:"is_active"`
}

// Normalize trims strings and uppercases SKU.
func (dto *CreateProductRequestDTO) Normalize() {
	validate.NormalizeSKU(dto.SKU)
	validate.TrimPtr(dto.Name)
	validate.EmptyToNil(&dto.Description)
}
