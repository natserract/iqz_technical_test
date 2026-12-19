package endpoints

import (
	"context"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"github.com/mehdihadeli/go-mediatr"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/products/contracts/params"
	"iqz-technical-test/internal/products/features/create_product/v1/commands"
	"iqz-technical-test/internal/products/features/create_product/v1/dtos"
	"iqz-technical-test/internal/products/httperr"
	"iqz-technical-test/pkg/http/hertz/contracts"
)

type createProductEndpoint struct {
	params.ProductsRouteParams
}

// NewCreateProductEndpoint registers POST /api/products.
func NewCreateProductEndpoint(p params.ProductsRouteParams) contracts.Endpoint {
	return &createProductEndpoint{ProductsRouteParams: p}
}

func (ep *createProductEndpoint) MapEndpoint() {
	ep.ProductsGroup.POST("", ep.handler())
}

func (ep *createProductEndpoint) handler() app.HandlerFunc {
	return func(ctx context.Context, c *app.RequestContext) {
		cmd, apiErr := commands.Parse(ep.Validator, c.Request.Body())
		if apiErr != nil {
			httpapi.Write(c, apiErr)
			return
		}

		result, err := mediatr.Send[*commands.CreateProduct, *dtos.CreateProductResponseDTO](ctx, cmd)
		if err != nil {
			httperr.Write(c, ep.Logger, err)
			return
		}
		c.JSON(consts.StatusCreated, result)
	}
}
