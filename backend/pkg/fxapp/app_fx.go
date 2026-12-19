package fxapp

import (
	"time"

	"go.uber.org/fx"
	"iqz-technical-test/pkg/config"
	"iqz-technical-test/pkg/logger"
	"iqz-technical-test/pkg/logger/external/fxlog"
)

func CreateFxApp(
	app *application,
) *fx.App {
	var opts []fx.Option

	opts = append(opts, fx.Provide(app.provides...))
	opts = append(opts, fx.Decorate(app.decorates...))
	opts = append(opts, fx.Invoke(app.invokes...))

	app.options = append(app.options, opts...)
	AppModule := fx.Module("fxapp",
		app.options...,
	)

	duration := 30 * time.Second

	// build phase of container will do in this stage, containing provides and invokes but app not started yet and will be started in the future with `fxApp.Register`
	fxApp := fx.New(
		fx.StartTimeout(duration),
		config.ModuleFunc(app.environment),
		logger.ModuleFunc(app.logger),
		fxlog.FxLogger,
		fx.ErrorHook(NewFxErrorHandler(app.logger)),
		AppModule,
	)

	return fxApp
}
