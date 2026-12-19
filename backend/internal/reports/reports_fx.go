package reports

import (
	_ "time/tzdata"

	"iqz-technical-test/internal/reports/configuration"

	"go.uber.org/fx"
)

// Module wires the reports feature module.
var Module = fx.Module(
	"reports_fx",
	fx.Invoke(configuration.ConfigureMediator),
	fx.Invoke(configuration.ConfigureEndpoints),
)
