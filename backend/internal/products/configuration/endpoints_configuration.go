package configuration

import (
	"context"

	"github.com/cloudwego/hertz/pkg/route"
	"github.com/go-playground/validator/v10"
	"go.uber.org/fx"
	"iqz-technical-test/config"
	"iqz-technical-test/internal/products/contracts/params"
	"iqz-technical-test/pkg/http/hertz"
	"iqz-technical-test/pkg/http/hertz/contracts"
	"iqz-technical-test/pkg/logger"
)

// ConfigureEndpoints registers the /api/products group. Routes land in later tasks.
func ConfigureEndpoints(
	lc fx.Lifecycle,
	r contracts.HertzHttpServer,
	cfg *config.Config,
	log logger.Logger,
	v *validator.Validate,
) {
	lc.Append(fx.Hook{
		OnStart: func(ctx context.Context) error {
			var group *route.RouterGroup
			r.RouteBuilder().RegisterGroupFunc("/api", func(api *route.RouterGroup) {
				group = api.Group("/products")
			})

			routeParams := params.ProductsRouteParams{
				Cfg:           cfg,
				Logger:        log,
				ProductsGroup: group,
				Validator:     v,
			}

			endpoints := []contracts.Endpoint{}
			_ = routeParams
			hertz.RegisterEndpoints(endpoints)
			return nil
		},
	})
}
