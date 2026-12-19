package orders

import (
	"iqz-technical-test/internal/orders/configuration"

	"go.uber.org/fx"
)

// Module wires the orders feature module.
var Module = fx.Module(
	"orders_fx",
	fx.Invoke(configuration.ConfigureMediator),
	fx.Invoke(configuration.ConfigureEndpoints),
)
