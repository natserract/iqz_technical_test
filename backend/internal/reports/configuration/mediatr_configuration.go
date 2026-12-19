package configuration

import (
	"fmt"
	"strings"
	"time"

	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/config"
	dailydtos "iqz-technical-test/internal/reports/features/get_daily_sales/v1/dtos"
	dailyqueries "iqz-technical-test/internal/reports/features/get_daily_sales/v1/queries"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

const defaultReportTimezone = "Asia/Jakarta"

// ConfigureMediator registers report query handlers.
func ConfigureMediator(cfg *config.Config, db *postgres.Postgres, querier gen.Querier) error {
	timezone := defaultReportTimezone
	if cfg != nil && strings.TrimSpace(cfg.ReportTimezone) != "" {
		timezone = strings.TrimSpace(cfg.ReportTimezone)
	}
	location, err := time.LoadLocation(timezone)
	if err != nil {
		return fmt.Errorf("REPORT_TIMEZONE %q: %w", timezone, err)
	}

	return mediatr.RegisterRequestHandler[*dailyqueries.GetDailySales, *dailydtos.GetDailySalesResponseDTO](
		dailyqueries.NewGetDailySalesHandler(db, querier, location, timezone),
	)
}
