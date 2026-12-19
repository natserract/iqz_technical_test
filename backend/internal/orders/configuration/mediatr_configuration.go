package configuration

import (
	"github.com/go-playground/validator/v10"
	"github.com/mehdihadeli/go-mediatr"
	cancelcommands "iqz-technical-test/internal/orders/features/cancel_order/v1/commands"
	canceldtos "iqz-technical-test/internal/orders/features/cancel_order/v1/dtos"
	createcommands "iqz-technical-test/internal/orders/features/create_order/v1/commands"
	createorderdtos "iqz-technical-test/internal/orders/features/create_order/v1/dtos"
	getdtos "iqz-technical-test/internal/orders/features/get_order/v1/dtos"
	getqueries "iqz-technical-test/internal/orders/features/get_order/v1/queries"
	listdtos "iqz-technical-test/internal/orders/features/list_orders/v1/dtos"
	listqueries "iqz-technical-test/internal/orders/features/list_orders/v1/queries"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// ConfigureMediator registers order handlers and order-body validation.
func ConfigureMediator(v *validator.Validate, db *postgres.Postgres, querier gen.Querier) error {
	createorderdtos.RegisterValidation(v)
	if err := mediatr.RegisterRequestHandler[*createcommands.CreateOrder, *createorderdtos.CreateOrderResponseDTO](
		createcommands.NewCreateOrderHandler(db, querier),
	); err != nil {
		return err
	}
	if err := mediatr.RegisterRequestHandler[*getqueries.GetOrder, *getdtos.GetOrderResponseDTO](
		getqueries.NewGetOrderHandler(db, querier),
	); err != nil {
		return err
	}
	if err := mediatr.RegisterRequestHandler[*listqueries.ListOrders, *listdtos.ListOrdersResponseDTO](
		listqueries.NewListOrdersHandler(db, querier),
	); err != nil {
		return err
	}
	return mediatr.RegisterRequestHandler[*cancelcommands.CancelOrder, *canceldtos.CancelOrderResponseDTO](
		cancelcommands.NewCancelOrderHandler(db, querier),
	)
}
