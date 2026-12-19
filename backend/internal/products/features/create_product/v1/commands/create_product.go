package commands

import (
	"github.com/go-playground/validator/v10"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/products/features/create_product/v1/dtos"
	"iqz-technical-test/internal/common/validate"
)

const (
	msgStockOnCreate = "Stock cannot be set when creating a product."
	msgSKUOnCreate   = "SKU is generated automatically and cannot be set."
)

// CreateProduct is the canonical create-product command.
type CreateProduct struct {
	Name        string
	Price       int64
	Description *string
	IsActive    bool
}

// NewCreateProduct maps a validated request DTO onto a command.
func NewCreateProduct(dto *dtos.CreateProductRequestDTO) *CreateProduct {
	active := true
	if dto.IsActive != nil {
		active = *dto.IsActive
	}
	return &CreateProduct{
		Name:        *dto.Name,
		Price:       *dto.Price,
		Description: dto.Description,
		IsActive:    active,
	}
}

// Parse decodes, normalizes, validates, and maps a create-product body.
func Parse(v *validator.Validate, body []byte) (*CreateProduct, *httpapi.Error) {
	req := &dtos.CreateProductRequestDTO{}
	if err := httpapi.DecodeJSON(body, req); err != nil {
		return nil, rewriteBannedCreateFields(err)
	}
	req.Normalize()
	if err := validate.Check(v, req); err != nil {
		return nil, err
	}
	return NewCreateProduct(req), nil
}

func rewriteBannedCreateFields(err *httpapi.Error) *httpapi.Error {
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
		case "stock":
			out[i].Message = msgStockOnCreate
		case "sku":
			out[i].Message = msgSKUOnCreate
		}
	}
	return httpapi.Validation(out)
}
