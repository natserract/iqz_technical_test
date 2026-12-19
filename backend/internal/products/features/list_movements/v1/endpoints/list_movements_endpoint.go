package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/common/id"
	"iqz-technical-test/internal/products/contracts/params"
	"iqz-technical-test/internal/products/features/list_movements/v1/dtos"
	"iqz-technical-test/internal/products/features/list_movements/v1/queries"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type listMovementsEndpoint struct {
	params.ProductsRouteParams
}

// NewListMovementsEndpoint registers GET /api/products/{id}/movements.
func NewListMovementsEndpoint(p params.ProductsRouteParams) contracts.Endpoint {
	return &listMovementsEndpoint{ProductsRouteParams: p}
}

func (ep *listMovementsEndpoint) MapEndpoint() {
	ep.ProductsGroup.GET("/:id/movements", ep.handler())
}

func (ep *listMovementsEndpoint) handler() app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		productID := c.Param("id")
		if !id.Valid(id.Product, productID) {
			httpapi.Write(c, httpapi.Validation([]httpapi.Detail{{
				Field:   "id",
				Code:    httpapi.DetailInvalidValue,
				Message: "id must be a product TypeID",
			}}))
			return
		}

		result, err := mediatr.Send[*queries.ListMovements, *dtos.ListMovementsResponseDTO](ctx, &queries.ListMovements{
			ProductID: productID,
		})
		if err != nil {
			httpapi.WriteError(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusOK, result)
	}
}
