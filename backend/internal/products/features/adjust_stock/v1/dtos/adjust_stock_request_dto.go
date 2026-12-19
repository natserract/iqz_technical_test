package dtos

import "iqz-technical-test/internal/common/validate"

// AdjustStockRequestDTO is the POST /api/products/{id}/stock body.
type AdjustStockRequestDTO struct {
	Type *string `json:"type" validate:"required,oneof=in out"`
	Qty  *int    `json:"qty" validate:"required,gt=0,lte=1000000"`
	Note *string `json:"note" validate:"omitempty,runemax=500"`
}

// Normalize trims type and note.
func (dto *AdjustStockRequestDTO) Normalize() {
	validate.TrimPtr(dto.Type)
	validate.EmptyToNil(&dto.Note)
}
