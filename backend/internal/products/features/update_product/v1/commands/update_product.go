package commands

import (
	"github.com/go-playground/validator/v10"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/products/features/update_product/v1/dtos"
	"iqz-technical-test/internal/validate"
)

const (
	msgSKUOnUpdate   = "sku cannot be updated here; use PATCH /api/products/{id}/sku"
	msgStockOnUpdate = "stock cannot be updated here; use POST /api/products/{id}/stock"
)

// UpdateProduct is the canonical update-product command.
type UpdateProduct struct {
	ID          string
	Name        string
	Price       int64
	Description *string
	IsActive    bool
}

// NewUpdateProduct maps a validated request DTO onto a command.
func NewUpdateProduct(id string, dto *dtos.UpdateProductRequestDTO) *UpdateProduct {
	return &UpdateProduct{
		ID:          id,
		Name:        *dto.Name,
		Price:       *dto.Price,
		Description: dto.Description,
		IsActive:    *dto.IsActive,
	}
}

// Parse decodes, normalizes, validates, and maps an update-product body.
func Parse(v *validator.Validate, id string, body []byte) (*UpdateProduct, *httpapi.Error) {
	req := &dtos.UpdateProductRequestDTO{}
	if err := httpapi.DecodeJSON(body, req); err != nil {
		return nil, rewriteBanned(err)
	}
	req.Normalize()
	if err := validate.Check(v, req); err != nil {
		return nil, err
	}
	return NewUpdateProduct(id, req), nil
}

func rewriteBanned(err *httpapi.Error) *httpapi.Error {
	if err == nil || err.Payload.Error.Code != httpapi.CodeValidationError {
		return err
	}
	details := err.Payload.Error.Details
	out := make([]httpapi.Detail, len(details))
	for i, detail := range details {
		out[i] = detail
		if detail.Code != httpapi.DetailNotAllowed {
			continue
		}
		switch detail.Field {
		case "sku":
			out[i].Message = msgSKUOnUpdate
		case "stock":
			out[i].Message = msgStockOnUpdate
		}
	}
	return httpapi.Validation(out)
}
