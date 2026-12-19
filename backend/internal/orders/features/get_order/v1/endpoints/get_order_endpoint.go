package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/common/id"
	"iqz-technical-test/internal/orders/contracts/params"
	"iqz-technical-test/internal/orders/features/get_order/v1/dtos"
	"iqz-technical-test/internal/orders/features/get_order/v1/queries"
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
		orderID := c.Param("id")
		if !id.Valid(id.Order, orderID) {
			httpapi.Write(c, httpapi.Validation([]httpapi.Detail{{
				Field:   "id",
				Code:    httpapi.DetailInvalidValue,
				Message: "id must be an order TypeID",
			}}))
			return
		}

		result, err := mediatr.Send[*queries.GetOrder, *dtos.GetOrderResponseDTO](ctx, &queries.GetOrder{
			OrderID: orderID,
		})
		if err != nil {
			httpapi.WriteError(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusOK, result)
	}
}
