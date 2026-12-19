package orderload

import (
	"context"

	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/orders/contracts/dto"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/schema/postgres/gen"
)

// Load returns one order with its items, or NOT_FOUND.
func Load(ctx context.Context, querier gen.Querier, db gen.DBTX, orderID string) (*dto.OrderResponse, error) {
	order, err := querier.GetSalesOrder(ctx, db, orderID)
	if err != nil {
		if postgres.IsNoRows(err) {
			return nil, httpapi.NotFound("This order was not found.")
		}
		return nil, err
	}

	rows, err := querier.ListSalesOrderItems(ctx, db, orderID)
	if err != nil {
		return nil, err
	}

	items := make([]dto.OrderItemResponse, 0, len(rows))
	for _, row := range rows {
		items = append(items, dto.MapItem(row.ID, row.ProductID, row.Sku, row.Qty, row.UnitPrice))
	}

	mapped := dto.MapOrder(
		order.ID,
		order.Customer,
		order.Status,
		order.Total,
		order.CreatedAt,
		order.CancelledAt,
		items,
	)
	return &mapped, nil
}
