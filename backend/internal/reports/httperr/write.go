package httperr

import (
	"errors"

	"github.com/cloudwego/hertz/pkg/app"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/pkg/logger"
)

// Write sends a handled API error or a generic 500.
func Write(c *app.RequestContext, log logger.Logger, err error) {
	var apiErr *httpapi.Error
	if errors.As(err, &apiErr) {
		httpapi.Write(c, apiErr)
		return
	}
	httpapi.WriteInternal(c, log, err)
}
