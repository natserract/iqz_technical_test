package configuration

import (
	"github.com/mehdihadeli/go-mediatr"
	adjustcommands "iqz-technical-test/internal/products/features/adjust_stock/v1/commands"
	adjustdtos "iqz-technical-test/internal/products/features/adjust_stock/v1/dtos"
	createcommands "iqz-technical-test/internal/products/features/create_product/v1/commands"
	createdtos "iqz-technical-test/internal/products/features/create_product/v1/dtos"
	deletecommands "iqz-technical-test/internal/products/features/delete_product/v1/commands"
	summarydtos "iqz-technical-test/internal/products/features/get_summary/v1/dtos"
	summaryqueries "iqz-technical-test/internal/products/features/get_summary/v1/queries"
	movementdtos "iqz-technical-test/internal/products/features/list_movements/v1/dtos"
	movementqueries "iqz-technical-test/internal/products/features/list_movements/v1/queries"
	listdtos "iqz-technical-test/internal/products/features/list_products/v1/dtos"
	listqueries "iqz-technical-test/internal/products/features/list_products/v1/queries"
	updatecommands "iqz-technical-test/internal/products/features/update_product/v1/commands"
	updatedtos "iqz-technical-test/internal/products/features/update_product/v1/dtos"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// ConfigureMediator registers product command and query handlers.
func ConfigureMediator(db *postgres.Postgres, querier gen.Querier) error {
	if err := mediatr.RegisterRequestHandler[*createcommands.CreateProduct, *createdtos.CreateProductResponseDTO](
		createcommands.NewCreateProductHandler(db, querier),
	); err != nil {
		return err
	}
	if err := mediatr.RegisterRequestHandler[*listqueries.ListProducts, *listdtos.ListProductsResponseDTO](
		listqueries.NewListProductsHandler(db, querier),
	); err != nil {
		return err
	}
	if err := mediatr.RegisterRequestHandler[*updatecommands.UpdateProduct, *updatedtos.UpdateProductResponseDTO](
		updatecommands.NewUpdateProductHandler(db, querier),
	); err != nil {
		return err
	}
	if err := mediatr.RegisterRequestHandler[*deletecommands.DeleteProduct, *deletecommands.DeleteResult](
		deletecommands.NewDeleteProductHandler(db, querier),
	); err != nil {
		return err
	}
	if err := mediatr.RegisterRequestHandler[*adjustcommands.AdjustStock, *adjustdtos.AdjustStockResponseDTO](
		adjustcommands.NewAdjustStockHandler(db, querier),
	); err != nil {
		return err
	}
	if err := mediatr.RegisterRequestHandler[*movementqueries.ListMovements, *movementdtos.ListMovementsResponseDTO](
		movementqueries.NewListMovementsHandler(db, querier),
	); err != nil {
		return err
	}
	return mediatr.RegisterRequestHandler[*summaryqueries.GetSummary, *summarydtos.GetSummaryResponseDTO](
		summaryqueries.NewGetSummaryHandler(db, querier),
	)
}
