package pathid

import (
	"strconv"

	"iqz-technical-test/internal/httpapi"
)

// Parse reads a positive integer path id.
func Parse(raw string) (int64, *httpapi.Error) {
	id, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || id < 1 {
		return 0, httpapi.Validation([]httpapi.Detail{{
			Field:   "id",
			Code:    httpapi.DetailInvalidValue,
			Message: "id must be a positive integer",
		}})
	}
	return id, nil
}
