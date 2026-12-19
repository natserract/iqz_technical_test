package params

import (
	"github.com/cloudwego/hertz/pkg/route"
	"github.com/go-playground/validator/v10"
	"iqz-technical-test/config"
	"iqz-technical-test/pkg/logger"
)

// ProductsRouteParams holds shared dependencies for product endpoints.
type ProductsRouteParams struct {
	Cfg           *config.Config
	Logger        logger.Logger
	ProductsGroup *route.RouterGroup
	Validator     *validator.Validate
}
