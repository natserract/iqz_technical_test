package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/products/contracts/params"
	"iqz-technical-test/internal/products/features/list_products/v1/dtos"
	"iqz-technical-test/internal/products/features/list_products/v1/queries"
	"iqz-technical-test/internal/products/httperr"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type listProductsEndpoint struct {
	params.ProductsRouteParams
}

// NewListProductsEndpoint registers GET /api/products.
func NewListProductsEndpoint(p params.ProductsRouteParams) contracts.Endpoint {
	return &listProductsEndpoint{ProductsRouteParams: p}
}

func (ep *listProductsEndpoint) MapEndpoint() {
	ep.ProductsGroup.GET("", ep.handler())
}

func (ep *listProductsEndpoint) handler() app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		query, apiErr := queries.Parse(c)
		if apiErr != nil {
			httpapi.Write(c, apiErr)
			return
		}

		result, err := mediatr.Send[*queries.ListProducts, *dtos.ListProductsResponseDTO](ctx, query)
		if err != nil {
			httperr.Write(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusOK, result)
	}
}
