package configuration

import (
	"github.com/cloudwego/hertz/pkg/route"
	"github.com/go-playground/validator/v10"
	"iqz-technical-test/config"
	"iqz-technical-test/internal/orders/contracts/params"
	cancelendpoints "iqz-technical-test/internal/orders/features/cancel_order/v1/endpoints"
	createendpoints "iqz-technical-test/internal/orders/features/create_order/v1/endpoints"
	getendpoints "iqz-technical-test/internal/orders/features/get_order/v1/endpoints"
	listendpoints "iqz-technical-test/internal/orders/features/list_orders/v1/endpoints"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/pkg/http/hertz"
	"iqz-technical-test/pkg/http/hertz/contracts"
	"iqz-technical-test/pkg/logger"
	"iqz-technical-test/schema/postgres/gen"
)

// ConfigureEndpoints registers order routes under /api/orders.
func ConfigureEndpoints(
	r contracts.HertzHttpServer,
	cfg *config.Config,
	log logger.Logger,
	v *validator.Validate,
	db *postgres.Postgres,
	querier gen.Querier,
) {
	var group *route.RouterGroup
	r.RouteBuilder().RegisterGroupFunc("/api", func(api *route.RouterGroup) {
		group = api.Group("/orders")
	})

	routeParams := params.OrdersRouteParams{
		Cfg:         cfg,
		Logger:      log,
		OrdersGroup: group,
		Validator:   v,
		DB:          db,
		Querier:     querier,
	}

	hertz.RegisterEndpoints([]contracts.Endpoint{
		createendpoints.NewCreateOrderEndpoint(routeParams),
		listendpoints.NewListOrdersEndpoint(routeParams),
		getendpoints.NewGetOrderEndpoint(routeParams),
		cancelendpoints.NewCancelOrderEndpoint(routeParams),
	})
}
