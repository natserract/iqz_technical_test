package params

import (
	"github.com/cloudwego/hertz/pkg/route"
	"iqz-technical-test/config"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/pkg/logger"
	"iqz-technical-test/schema/postgres/gen"
)

// ReportsRouteParams holds shared dependencies for report endpoints.
type ReportsRouteParams struct {
	Cfg      *config.Config
	Logger   logger.Logger
	APIGroup *route.RouterGroup
	DB       *postgres.Postgres
	Querier  gen.Querier
}
