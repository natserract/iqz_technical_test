package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/reports/contracts/params"
	"iqz-technical-test/internal/reports/features/get_daily_sales/v1/dtos"
	"iqz-technical-test/internal/reports/features/get_daily_sales/v1/queries"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type getDailySalesEndpoint struct {
	params.ReportsRouteParams
}

// NewGetDailySalesEndpoint registers GET /api/reports/daily-sales.
func NewGetDailySalesEndpoint(p params.ReportsRouteParams) contracts.Endpoint {
	return &getDailySalesEndpoint{ReportsRouteParams: p}
}

func (ep *getDailySalesEndpoint) MapEndpoint() {
	ep.APIGroup.GET("/reports/daily-sales", ep.handler())
}

func (ep *getDailySalesEndpoint) handler() app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		query, apiErr := queries.Parse(c)
		if apiErr != nil {
			httpapi.WriteError(c, ep.Logger, apiErr)
			return
		}
		result, err := mediatr.Send[*queries.GetDailySales, *dtos.GetDailySalesResponseDTO](ctx, query)
		if err != nil {
			httpapi.WriteError(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusOK, result)
	}
}
