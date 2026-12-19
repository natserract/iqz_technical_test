package pathid

import (
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/id"
)

// Parse reads an order TypeID path parameter.
func Parse(raw string) (string, *httpapi.Error) {
	if !id.Valid(id.Order, raw) {
		return "", httpapi.Validation([]httpapi.Detail{{
			Field:   "id",
			Code:    httpapi.DetailInvalidValue,
			Message: "id must be an order TypeID",
		}})
	}
	return raw, nil
}
