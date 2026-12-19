package params

import (
	"github.com/cloudwego/hertz/pkg/route"
	"github.com/go-playground/validator/v10"
	"iqz-technical-test/config"
	"iqz-technical-test/pkg/logger"
)

// OrdersRouteParams holds shared dependencies for order endpoints.
type OrdersRouteParams struct {
	Cfg         *config.Config
	Logger      logger.Logger
	OrdersGroup *route.RouterGroup
	Validator   *validator.Validate
}
