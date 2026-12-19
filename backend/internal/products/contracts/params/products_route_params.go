package params

import (
	"github.com/cloudwego/hertz/pkg/route"
	"github.com/go-playground/validator/v10"
	"iqz-technical-test/config"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/pkg/logger"
	"iqz-technical-test/schema/postgres/gen"
)

// ProductsRouteParams holds shared dependencies for product endpoints.
type ProductsRouteParams struct {
	Cfg           *config.Config
	Logger        logger.Logger
	APIGroup      *route.RouterGroup
	ProductsGroup *route.RouterGroup
	Validator     *validator.Validate
	DB            *postgres.Postgres
	Querier       gen.Querier
}
