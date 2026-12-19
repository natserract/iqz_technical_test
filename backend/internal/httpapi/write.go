package httpapi

import (
	"github.com/cloudwego/hertz/pkg/app"
	"iqz-technical-test/pkg/logger"
)

// Write sends the envelope and aborts the request. Callers must return after Write.
func Write(c *app.RequestContext, apiErr *Error) {
	if apiErr == nil {
		apiErr = InternalError()
	}
	c.Abort()
	c.JSON(apiErr.Status, apiErr.Payload)
}

// WriteInternal logs the cause once and writes a generic 500 envelope.
func WriteInternal(c *app.RequestContext, log logger.Logger, err error) {
	if log != nil && err != nil {
		log.Err("internal error", err)
	}
	Write(c, InternalError())
}
