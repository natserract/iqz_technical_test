package commands

import (
	"github.com/go-playground/validator/v10"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/products/features/adjust_stock/v1/dtos"
	"iqz-technical-test/internal/common/validate"
)

// AdjustStock is the canonical stock-adjust command.
type AdjustStock struct {
	ProductID string
	Type      string
	Qty       int
	Note      *string
}

// NewAdjustStock maps a validated request DTO onto a command.
func NewAdjustStock(productID string, dto *dtos.AdjustStockRequestDTO) *AdjustStock {
	return &AdjustStock{
		ProductID: productID,
		Type:      *dto.Type,
		Qty:       *dto.Qty,
		Note:      dto.Note,
	}
}

// Parse decodes, normalizes, validates, and maps a stock body.
func Parse(v *validator.Validate, productID string, body []byte) (*AdjustStock, *httpapi.Error) {
	req := &dtos.AdjustStockRequestDTO{}
	if err := httpapi.DecodeJSON(body, req); err != nil {
		return nil, err
	}
	req.Normalize()
	if err := validate.Check(v, req); err != nil {
		return nil, err
	}
	return NewAdjustStock(productID, req), nil
}
