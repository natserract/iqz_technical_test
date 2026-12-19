package queries

import (
	"context"
	"time"

	"iqz-technical-test/internal/reports/features/get_daily_sales/v1/dtos"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// GetDailySalesHandler loads sales totals for one report day.
type GetDailySalesHandler struct {
	db       *postgres.Postgres
	querier  gen.Querier
	location *time.Location
	timezone string
}

// NewGetDailySalesHandler constructs the daily-sales handler.
func NewGetDailySalesHandler(
	db *postgres.Postgres,
	querier gen.Querier,
	location *time.Location,
	timezone string,
) *GetDailySalesHandler {
	return &GetDailySalesHandler{
		db:       db,
		querier:  querier,
		location: location,
		timezone: timezone,
	}
}

// Handle returns daily sales for the requested calendar date.
func (h *GetDailySalesHandler) Handle(ctx context.Context, query *GetDailySales) (*dtos.GetDailySalesResponseDTO, error) {
	day, err := time.ParseInLocation(dateLayout, query.Date, h.location)
	if err != nil {
		return nil, err
	}
	from := day
	to := day.AddDate(0, 0, 1)

	row, err := h.querier.GetDailySales(ctx, h.db.Db, gen.GetDailySalesParams{
		FromTs: postgres.TimestamptzFromTime(from),
		ToTs:   postgres.TimestamptzFromTime(to),
	})
	if err != nil {
		return nil, err
	}

	return &dtos.GetDailySalesResponseDTO{
		Date:           query.Date,
		Timezone:       h.timezone,
		OrderCount:     row.OrderCount,
		ItemsSold:      row.ItemsSold,
		TotalSales:     row.TotalSales,
		CancelledCount: row.CancelledCount,
	}, nil
}
