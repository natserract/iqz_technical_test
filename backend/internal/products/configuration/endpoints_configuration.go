package configuration

import (
	"github.com/cloudwego/hertz/pkg/route"
	"github.com/go-playground/validator/v10"
	"iqz-technical-test/config"
	"iqz-technical-test/internal/products/contracts/params"
	adjustendpoints "iqz-technical-test/internal/products/features/adjust_stock/v1/endpoints"
	createendpoints "iqz-technical-test/internal/products/features/create_product/v1/endpoints"
	deleteendpoints "iqz-technical-test/internal/products/features/delete_product/v1/endpoints"
	summaryendpoints "iqz-technical-test/internal/products/features/get_summary/v1/endpoints"
	movementendpoints "iqz-technical-test/internal/products/features/list_movements/v1/endpoints"
	listendpoints "iqz-technical-test/internal/products/features/list_products/v1/endpoints"
	updateendpoints "iqz-technical-test/internal/products/features/update_product/v1/endpoints"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/pkg/http/hertz"
	"iqz-technical-test/pkg/http/hertz/contracts"
	"iqz-technical-test/pkg/logger"
	"iqz-technical-test/schema/postgres/gen"
)

// ConfigureEndpoints registers product routes under /api/products.
func ConfigureEndpoints(
	r contracts.HertzHttpServer,
	cfg *config.Config,
	log logger.Logger,
	v *validator.Validate,
	db *postgres.Postgres,
	querier gen.Querier,
) {
	var apiGroup *route.RouterGroup
	var group *route.RouterGroup
	r.RouteBuilder().RegisterGroupFunc("/api", func(api *route.RouterGroup) {
		apiGroup = api
		group = api.Group("/products")
	})

	routeParams := params.ProductsRouteParams{
		Cfg:           cfg,
		Logger:        log,
		APIGroup:      apiGroup,
		ProductsGroup: group,
		Validator:     v,
		DB:            db,
		Querier:       querier,
	}

	hertz.RegisterEndpoints([]contracts.Endpoint{
		createendpoints.NewCreateProductEndpoint(routeParams),
		listendpoints.NewListProductsEndpoint(routeParams),
		updateendpoints.NewUpdateProductEndpoint(routeParams),
		deleteendpoints.NewDeleteProductEndpoint(routeParams),
		adjustendpoints.NewAdjustStockEndpoint(routeParams),
		movementendpoints.NewListMovementsEndpoint(routeParams),
		summaryendpoints.NewGetSummaryEndpoint(routeParams),
	})
}
