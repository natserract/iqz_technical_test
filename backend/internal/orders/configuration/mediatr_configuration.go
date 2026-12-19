package configuration

import (
	"github.com/go-playground/validator/v10"
	"github.com/mehdihadeli/go-mediatr"
	createorderdtos "iqz-technical-test/internal/orders/features/create_order/v1/dtos"
)

// ConfigureMediator registers order handlers and order-body validation.
// Command handlers land with the first order route.
func ConfigureMediator(v *validator.Validate) error {
	createorderdtos.RegisterValidation(v)
	_ = mediatr.RegisterRequestHandler[struct{}, struct{}]
	return nil
}
