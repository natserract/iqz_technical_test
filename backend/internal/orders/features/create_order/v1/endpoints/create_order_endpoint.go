package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/orders/contracts/params"
	"iqz-technical-test/internal/orders/features/create_order/v1/commands"
	"iqz-technical-test/internal/orders/features/create_order/v1/dtos"
	"iqz-technical-test/internal/orders/httperr"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type createOrderEndpoint struct {
	params.OrdersRouteParams
}

// NewCreateOrderEndpoint registers POST /api/orders.
func NewCreateOrderEndpoint(p params.OrdersRouteParams) contracts.Endpoint {
	return &createOrderEndpoint{OrdersRouteParams: p}
}

func (ep *createOrderEndpoint) MapEndpoint() {
	ep.OrdersGroup.POST("", ep.handler())
}

func (ep *createOrderEndpoint) handler() app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		cmd, apiErr := commands.Parse(ep.Validator, c.Request.Body())
		if apiErr != nil {
			httpapi.Write(c, apiErr)
			return
		}

		result, err := mediatr.Send[*commands.CreateOrder, *dtos.CreateOrderResponseDTO](ctx, cmd)
		if err != nil {
			httperr.Write(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusCreated, result)
	}
}
