package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/orders/contracts/params"
	"iqz-technical-test/internal/orders/features/cancel_order/v1/commands"
	"iqz-technical-test/internal/orders/features/cancel_order/v1/dtos"
	"iqz-technical-test/internal/orders/httperr"
	"iqz-technical-test/internal/orders/pathid"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type cancelOrderEndpoint struct {
	params.OrdersRouteParams
}

// NewCancelOrderEndpoint registers POST /api/orders/{id}/cancel.
func NewCancelOrderEndpoint(p params.OrdersRouteParams) contracts.Endpoint {
	return &cancelOrderEndpoint{OrdersRouteParams: p}
}

func (ep *cancelOrderEndpoint) MapEndpoint() {
	ep.OrdersGroup.POST("/:id/cancel", ep.handler())
}

func (ep *cancelOrderEndpoint) handler() app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		id, apiErr := pathid.Parse(c.Param("id"))
		if apiErr != nil {
			httpapi.Write(c, apiErr)
			return
		}

		result, err := mediatr.Send[*commands.CancelOrder, *dtos.CancelOrderResponseDTO](ctx, &commands.CancelOrder{
			OrderID: id,
		})
		if err != nil {
			httperr.Write(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusOK, result)
	}
}
