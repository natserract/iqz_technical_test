package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/orders/contracts/params"
	"iqz-technical-test/internal/orders/features/list_orders/v1/dtos"
	"iqz-technical-test/internal/orders/features/list_orders/v1/queries"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type listOrdersEndpoint struct {
	params.OrdersRouteParams
}

// NewListOrdersEndpoint registers GET /api/orders.
func NewListOrdersEndpoint(p params.OrdersRouteParams) contracts.Endpoint {
	return &listOrdersEndpoint{OrdersRouteParams: p}
}

func (ep *listOrdersEndpoint) MapEndpoint() {
	ep.OrdersGroup.GET("", ep.handler())
}

func (ep *listOrdersEndpoint) handler() app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		result, err := mediatr.Send[*queries.ListOrders, *dtos.ListOrdersResponseDTO](ctx, &queries.ListOrders{})
		if err != nil {
			httpapi.WriteError(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusOK, result)
	}
}
