package dtos

import "iqz-technical-test/internal/common/validate"

// UpdateProductRequestDTO is the PUT /api/products/{id} body.
type UpdateProductRequestDTO struct {
	Name        *string `json:"name" validate:"required,runemin=1,runemax=200"`
	Price       *int64  `json:"price" validate:"required,gt=0,lte=1000000000000"`
	Description *string `json:"description" validate:"omitempty,runemax=2000"`
	IsActive    *bool   `json:"is_active" validate:"required"`
}

// Normalize trims strings. Empty description becomes null.
func (dto *UpdateProductRequestDTO) Normalize() {
	validate.TrimPtr(dto.Name)
	validate.EmptyToNil(&dto.Description)
}
