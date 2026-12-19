package pathid

import (
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/id"
)

// Parse reads a product TypeID path parameter.
func Parse(raw string) (string, *httpapi.Error) {
	if !id.Valid(id.Product, raw) {
		return "", httpapi.Validation([]httpapi.Detail{{
			Field:   "id",
			Code:    httpapi.DetailInvalidValue,
			Message: "id must be a product TypeID",
		}})
	}
	return raw, nil
}
