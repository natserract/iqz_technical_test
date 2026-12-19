package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/common/id"
	"iqz-technical-test/internal/products/contracts/params"
	"iqz-technical-test/internal/products/features/delete_product/v1/commands"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type deleteProductEndpoint struct {
	params.ProductsRouteParams
}

// NewDeleteProductEndpoint registers DELETE /api/products/{id}.
func NewDeleteProductEndpoint(p params.ProductsRouteParams) contracts.Endpoint {
	return &deleteProductEndpoint{ProductsRouteParams: p}
}

func (ep *deleteProductEndpoint) MapEndpoint() {
	ep.ProductsGroup.DELETE("/:id", ep.handler())
}

func (ep *deleteProductEndpoint) handler() app.HandlerFunc {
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

		_, err := mediatr.Send[*commands.DeleteProduct, *commands.DeleteResult](ctx, &commands.DeleteProduct{ID: productID})
		if err != nil {
			httpapi.WriteError(c, ep.Logger, err)
			return
		}
		c.Status(consts.StatusNoContent)
	}
}
