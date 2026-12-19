package queries

import (
	"strings"
	"time"

	"github.com/cloudwego/hertz/pkg/app"
	"iqz-technical-test/internal/common/httpapi"
)

const dateLayout = "2006-01-02"

// GetDailySales is the canonical daily-sales query.
type GetDailySales struct {
	Date string
}

// Parse reads and validates GET /api/reports/daily-sales query params.
func Parse(c *app.RequestContext) (*GetDailySales, *httpapi.Error) {
	raw := strings.TrimSpace(string(c.Query("date")))
	if raw == "" {
		return nil, httpapi.Validation([]httpapi.Detail{{
			Field:   "date",
			Code:    httpapi.DetailRequired,
			Message: "date is required",
		}})
	}
	if _, err := time.Parse(dateLayout, raw); err != nil {
		return nil, httpapi.Validation([]httpapi.Detail{{
			Field:   "date",
			Code:    httpapi.DetailInvalidValue,
			Message: "date must be YYYY-MM-DD",
		}})
	}
	return &GetDailySales{Date: raw}, nil
}
