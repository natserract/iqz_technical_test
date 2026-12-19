package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/products/contracts/params"
	"iqz-technical-test/internal/products/features/adjust_stock/v1/commands"
	"iqz-technical-test/internal/products/features/adjust_stock/v1/dtos"
	"iqz-technical-test/internal/products/httperr"
	"iqz-technical-test/internal/products/pathid"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type adjustStockEndpoint struct {
	params.ProductsRouteParams
}

// NewAdjustStockEndpoint registers POST /api/products/{id}/stock.
func NewAdjustStockEndpoint(p params.ProductsRouteParams) contracts.Endpoint {
	return &adjustStockEndpoint{ProductsRouteParams: p}
}

func (ep *adjustStockEndpoint) MapEndpoint() {
	ep.ProductsGroup.POST("/:id/stock", ep.handler())
}

func (ep *adjustStockEndpoint) handler() app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		id, apiErr := pathid.Parse(c.Param("id"))
		if apiErr != nil {
			httpapi.Write(c, apiErr)
			return
		}

		cmd, apiErr := commands.Parse(ep.Validator, id, c.Request.Body())
		if apiErr != nil {
			httpapi.Write(c, apiErr)
			return
		}

		result, err := mediatr.Send[*commands.AdjustStock, *dtos.AdjustStockResponseDTO](ctx, cmd)
		if err != nil {
			httperr.Write(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusCreated, result)
	}
}
