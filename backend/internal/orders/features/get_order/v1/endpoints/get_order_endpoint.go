package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/orders/contracts/params"
	"iqz-technical-test/internal/orders/features/get_order/v1/dtos"
	"iqz-technical-test/internal/orders/features/get_order/v1/queries"
	"iqz-technical-test/internal/orders/httperr"
	"iqz-technical-test/internal/orders/pathid"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type getOrderEndpoint struct {
	params.OrdersRouteParams
}

// NewGetOrderEndpoint registers GET /api/orders/{id}.
func NewGetOrderEndpoint(p params.OrdersRouteParams) contracts.Endpoint {
	return &getOrderEndpoint{OrdersRouteParams: p}
}

func (ep *getOrderEndpoint) MapEndpoint() {
	ep.OrdersGroup.GET("/:id", ep.handler())
}

func (ep *getOrderEndpoint) handler() app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		id, apiErr := pathid.Parse(c.Param("id"))
		if apiErr != nil {
			httpapi.Write(c, apiErr)
			return
		}

		result, err := mediatr.Send[*queries.GetOrder, *dtos.GetOrderResponseDTO](ctx, &queries.GetOrder{
			OrderID: id,
		})
		if err != nil {
			httperr.Write(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusOK, result)
	}
}
