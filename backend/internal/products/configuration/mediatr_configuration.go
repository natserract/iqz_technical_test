package configuration

import "github.com/mehdihadeli/go-mediatr"

// ConfigureMediator registers product command and query handlers.
// Handlers land with the first product route.
func ConfigureMediator() error {
	_ = mediatr.RegisterRequestHandler[struct{}, struct{}]
	return nil
}
