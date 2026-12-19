import type { Transport } from "@nkzw/fate"
import {
  dataListSchema,
  orderSchema,
  productListSchema,
  productSchema,
  searchArgsSchema,
  stockMovementSchema,
} from "@/contracts"
import {
  mockActivity,
  mockDashboard,
  mockMovementList,
  mockOrderList,
  mockProductList,
  mockProducts,
} from "@/data/mock"
import { matchesQuery } from "@/lib/format"
import { activityEventSchema } from "@/views/activity"
import { dashboardSchema } from "@/views/dashboard"

const productsById = new Map(mockProducts.map((product) => [product.id, product]))

function productList(data: typeof mockProductList.data) {
  return productListSchema(productSchema).parse({
    data,
    page: 1,
    limit: 20,
    total: data.length,
  })
}

function movementList(data: typeof mockMovementList.data) {
  return dataListSchema(stockMovementSchema).parse({ data })
}

function orderList(data: typeof mockOrderList.data) {
  return dataListSchema(orderSchema).parse({ data })
}

function toConnection<T extends { id: string | number }>(items: T[], typename: string) {
  return {
    items: items.map((item) => ({
      cursor: String(item.id),
      node: { ...item, __typename: typename },
    })),
    pagination: {
      hasNext: false,
      hasPrevious: false,
    },
  }
}

function queryFromArgs(args: Record<string, unknown> | undefined) {
  return searchArgsSchema.parse({
    query: typeof args?.query === "string" ? args.query : undefined,
  }).query
}

function movementSearchValues(movement: (typeof mockMovementList.data)[number]) {
  const product = productsById.get(movement.product_id)
  return [
    movement.id,
    movement.product_id,
    movement.type,
    movement.qty,
    movement.note ?? "",
    movement.order_id ?? "",
    product?.sku ?? "",
    product?.name ?? "",
  ]
}

export const inventoryTransport: Transport = {
  async fetchById(type, ids) {
    const wanted = new Set(ids.map(String))

    if (type === "Product") {
      const parsed = productList(mockProductList.data)
      return parsed.data
        .filter((item) => wanted.has(String(item.id)))
        .map((item) => ({ ...item, __typename: "Product" }))
    }

    if (type === "StockMovement") {
      const parsed = movementList(mockMovementList.data)
      return parsed.data
        .filter((item) => wanted.has(String(item.id)))
        .map((item) => ({ ...item, __typename: "StockMovement" }))
    }

    if (type === "Order") {
      const parsed = orderList(mockOrderList.data)
      return parsed.data
        .filter((item) => wanted.has(String(item.id)))
        .map((item) => ({ ...item, __typename: "Order" }))
    }

    if (type === "ActivityEvent") {
      const parsed = activityEventSchema.array().parse(mockActivity)
      return parsed
        .filter((item) => wanted.has(item.id))
        .map((item) => ({ ...item, __typename: "ActivityEvent" }))
    }

    if (type === "Dashboard") {
      const parsed = dashboardSchema.parse(mockDashboard)
      return wanted.has(parsed.id) ? [{ ...parsed, __typename: "Dashboard" }] : []
    }

    throw new Error(`Unsupported entity type: ${type}`)
  },

  async fetchList(proc, _select, args) {
    const query = queryFromArgs(args)

    if (proc === "products") {
      const parsed = productList(
        mockProductList.data.filter((item) =>
          matchesQuery(query, [
            item.id,
            item.sku,
            item.name,
            item.description ?? "",
            item.is_active ? "active" : "inactive",
            item.stock,
          ]),
        ),
      )
      return toConnection(parsed.data, "Product")
    }

    if (proc === "stockMovements") {
      const parsed = movementList(
        mockMovementList.data.filter((item) => matchesQuery(query, movementSearchValues(item))),
      )
      return toConnection(parsed.data, "StockMovement")
    }

    if (proc === "orders") {
      const parsed = orderList(
        mockOrderList.data.filter((item) =>
          matchesQuery(query, [item.id, item.customer, item.status]),
        ),
      )
      return toConnection(parsed.data, "Order")
    }

    if (proc === "activity") {
      const parsed = activityEventSchema
        .array()
        .parse(
          mockActivity.filter((item) => matchesQuery(query, [item.id, item.kind, item.message])),
        )
      return toConnection(parsed, "ActivityEvent")
    }

    throw new Error(`Unsupported list procedure: ${proc}`)
  },

  async fetchQuery(proc) {
    if (proc === "dashboard") {
      const parsed = dashboardSchema.parse(mockDashboard)
      return { ...parsed, __typename: "Dashboard" }
    }

    throw new Error(`Unsupported query procedure: ${proc}`)
  },
}
