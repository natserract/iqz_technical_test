package commands

import (
	"github.com/go-playground/validator/v10"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/products/features/update_sku/v1/dtos"
	"iqz-technical-test/internal/validate"
)

// UpdateSKU is the canonical SKU-change command.
type UpdateSKU struct {
	ID  string
	SKU string
}

// NewUpdateSKU maps a validated request DTO onto a command.
func NewUpdateSKU(id string, dto *dtos.UpdateSKURequestDTO) *UpdateSKU {
	return &UpdateSKU{
		ID:  id,
		SKU: *dto.SKU,
	}
}

// Parse decodes, normalizes, validates, and maps a SKU-change body.
func Parse(v *validator.Validate, id string, body []byte) (*UpdateSKU, *httpapi.Error) {
	req := &dtos.UpdateSKURequestDTO{}
	if err := httpapi.DecodeJSON(body, req); err != nil {
		return nil, err
	}
	req.Normalize()
	if err := validate.Check(v, req); err != nil {
		return nil, err
	}
	return NewUpdateSKU(id, req), nil
}
