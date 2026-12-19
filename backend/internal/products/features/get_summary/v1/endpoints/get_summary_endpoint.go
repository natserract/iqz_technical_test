package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/products/contracts/params"
	"iqz-technical-test/internal/products/features/get_summary/v1/dtos"
	"iqz-technical-test/internal/products/features/get_summary/v1/queries"
	"iqz-technical-test/internal/products/httperr"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type getSummaryEndpoint struct {
	params.ProductsRouteParams
}

// NewGetSummaryEndpoint registers GET /api/summary.
func NewGetSummaryEndpoint(p params.ProductsRouteParams) contracts.Endpoint {
	return &getSummaryEndpoint{ProductsRouteParams: p}
}

func (ep *getSummaryEndpoint) MapEndpoint() {
	ep.APIGroup.GET("/summary", ep.handler())
}

func (ep *getSummaryEndpoint) handler() app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		result, err := mediatr.Send[*queries.GetSummary, *dtos.GetSummaryResponseDTO](ctx, &queries.GetSummary{})
		if err != nil {
			httperr.Write(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusOK, result)
	}
}
