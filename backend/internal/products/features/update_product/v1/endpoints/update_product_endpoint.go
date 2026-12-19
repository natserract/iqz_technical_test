package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/common/id"
	"iqz-technical-test/internal/products/contracts/params"
	"iqz-technical-test/internal/products/features/update_product/v1/commands"
	"iqz-technical-test/internal/products/features/update_product/v1/dtos"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type updateProductEndpoint struct {
	params.ProductsRouteParams
}

// NewUpdateProductEndpoint registers PUT /api/products/{id}.
func NewUpdateProductEndpoint(p params.ProductsRouteParams) contracts.Endpoint {
	return &updateProductEndpoint{ProductsRouteParams: p}
}

func (ep *updateProductEndpoint) MapEndpoint() {
	ep.ProductsGroup.PUT("/:id", ep.handler())
}

func (ep *updateProductEndpoint) handler() app.HandlerFunc {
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

		cmd, apiErr := commands.Parse(ep.Validator, productID, c.Request.Body())
		if apiErr != nil {
			httpapi.Write(c, apiErr)
			return
		}

		result, err := mediatr.Send[*commands.UpdateProduct, *dtos.UpdateProductResponseDTO](ctx, cmd)
		if err != nil {
			httpapi.WriteError(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusOK, result)
	}
}
