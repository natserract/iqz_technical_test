package products

import (
	"iqz-technical-test/internal/products/configuration"

	"go.uber.org/fx"
)

// Module wires the products feature module.
var Module = fx.Module(
	"products_fx",
	fx.Invoke(configuration.ConfigureMediator),
	fx.Invoke(configuration.ConfigureEndpoints),
)
