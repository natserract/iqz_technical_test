package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/common/id"
	"iqz-technical-test/internal/orders/contracts/params"
	"iqz-technical-test/internal/orders/features/cancel_order/v1/commands"
	"iqz-technical-test/internal/orders/features/cancel_order/v1/dtos"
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
		orderID := c.Param("id")
		if !id.Valid(id.Order, orderID) {
			httpapi.Write(c, httpapi.Validation([]httpapi.Detail{{
				Field:   "id",
				Code:    httpapi.DetailInvalidValue,
				Message: "id must be an order TypeID",
			}}))
			return
		}

		result, err := mediatr.Send[*commands.CancelOrder, *dtos.CancelOrderResponseDTO](ctx, &commands.CancelOrder{
			OrderID: orderID,
		})
		if err != nil {
			httpapi.WriteError(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusOK, result)
	}
}
