package app

import (
	"context"
	"fmt"
	"time"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/app/middlewares/server/recovery"
	"github.com/cloudwego/hertz/pkg/common/hlog"
	"github.com/cloudwego/hertz/pkg/common/utils"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/getsentry/sentry-go"
	"github.com/hertz-contrib/cors"
	"github.com/hertz-contrib/hertzsentry"
	"go.uber.org/fx"
	appconfig "iqz-technical-test/config"
	"iqz-technical-test/internal/orders"
	"iqz-technical-test/internal/products"
	"iqz-technical-test/internal/validate"
	"iqz-technical-test/pkg/config"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/pkg/environment"
	"iqz-technical-test/pkg/fxapp"
	"iqz-technical-test/pkg/http/hertz"
	"iqz-technical-test/pkg/http/hertz/contracts"
	"iqz-technical-test/pkg/logger"
	"iqz-technical-test/pkg/logger/external/fxlog"
	"iqz-technical-test/pkg/sentryutil"
	"iqz-technical-test/schema/postgres/gen"
)

type App struct {
	// changes the application's start timeout.
	timeoutDuration time.Duration
}

func NewApp() *fx.App {
	app := App{
		timeoutDuration: 30 * time.Second,
	}

	// Configure App
	appModule := fx.Module("appfx",
		app.RegisterSharedModules(),
		app.RegisterFeatureModules(),
		app.RegisterRootEndpoints(),
	)

	env := environment.ConfigAppEnv()
	log := logger.NewLogger("debug", env)
	appFx := fx.New(
		fx.Options(
			fx.StartTimeout(app.timeoutDuration),
			config.ModuleFunc(env),
			logger.ModuleFunc(log),
			fxlog.FxLogger,
			fx.ErrorHook(fxapp.NewFxErrorHandler(log)),
			appModule,
		),
	)

	return appFx
}

func (a *App) RegisterSharedModules() fx.Option {
	return fx.Options(
		appconfig.Module,
		hertz.Module,
		postgres.Module,
		fx.Provide(validate.New),
		// Register sqlc querier
		fx.Provide(func() gen.Querier {
			return gen.New()
		}),
	)
}

func (a *App) RegisterFeatureModules() fx.Option {
	return fx.Options(
		products.Module,
		orders.Module,
	)
}

func (a *App) RegisterRootEndpoints() fx.Option {
	return fx.Invoke(
		func(
			lc fx.Lifecycle,
			server contracts.HertzHttpServer,
			cfg *appconfig.Config,
			env environment.Environment,
			log logger.Logger,
		) error {
			// Initialize sentry
			lc.Append(fx.Hook{
				OnStart: func(context.Context) error {
					sentryutil.InitSentry(cfg.SentryDsn, "iqz-technical-test", env)
					return nil
				},
				OnStop: func(ctx context.Context) error {
					sentry.Flush(time.Second)

					return nil
				},
			})

			// config root endpoint
			server.RouteBuilder().
				RegisterRoutes(func(h *hertz.Hertz) {
					server.SetupDefaultMiddlewares()

					h.Use(cors.New(cors.Config{
						AllowOrigins: []string{
							"http://localhost:3000",
							"http://localhost:3001",
							"http://localhost:3002",
							"http://localhost:3003",
							"http://localhost:3004",
							"http://localhost:3005",
							"http://localhost:5173",
						},
						AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"},
						AllowHeaders:     []string{"*"},
						MaxAge:           86400,
						ExposeHeaders:    []string{"X-Access-Token", "X-Refresh-Token"},
						AllowCredentials: true,
					}))

					h.Use(hertzsentry.NewSentry(
						hertzsentry.WithSendRequest(true),
						hertzsentry.WithRePanic(true),
					))

					// Recovery with sentry handler
					h.Use(recovery.Recovery(recovery.WithRecoveryHandler(
						func(ctx context.Context, c *app.RequestContext, err interface{}, stack []byte) {
							// send sentry
							sentryutil.SentryErrorWithContext(err.(error), c)
							hlog.SystemLogger().CtxErrorf(ctx, "[Recovery] err=%v\nstack=%s", err, stack)
							c.AbortWithStatus(consts.StatusInternalServerError)
						},
					)))

					h.GET("", func(ctx context.Context, c *app.RequestContext) {
						c.String(consts.StatusOK,
							fmt.Sprintf(
								"%s is running...",
								cfg.AppOptions.GetMicroserviceNameUpper(),
							),
						)
					})

					h.GET("/health", func(ctx context.Context, c *app.RequestContext) {
						c.JSON(consts.StatusOK, utils.H{
							"status":  "ok",
							"version": 1,
						})
					})
				})

			return nil
		},
	)
}
