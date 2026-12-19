package configuration

import (
	"github.com/cloudwego/hertz/pkg/route"
	"iqz-technical-test/config"
	"iqz-technical-test/internal/reports/contracts/params"
	dailyendpoints "iqz-technical-test/internal/reports/features/get_daily_sales/v1/endpoints"
	summaryendpoints "iqz-technical-test/internal/reports/features/get_summary/v1/endpoints"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/pkg/http/hertz"
	"iqz-technical-test/pkg/http/hertz/contracts"
	"iqz-technical-test/pkg/logger"
	"iqz-technical-test/schema/postgres/gen"
)

// ConfigureEndpoints registers report routes under /api.
func ConfigureEndpoints(
	r contracts.HertzHttpServer,
	cfg *config.Config,
	log logger.Logger,
	db *postgres.Postgres,
	querier gen.Querier,
) {
	var apiGroup *route.RouterGroup
	r.RouteBuilder().RegisterGroupFunc("/api", func(api *route.RouterGroup) {
		apiGroup = api
	})

	routeParams := params.ReportsRouteParams{
		Cfg:      cfg,
		Logger:   log,
		APIGroup: apiGroup,
		DB:       db,
		Querier:  querier,
	}

	hertz.RegisterEndpoints([]contracts.Endpoint{
		dailyendpoints.NewGetDailySalesEndpoint(routeParams),
		summaryendpoints.NewGetSummaryEndpoint(routeParams),
	})
}
