import type { Transport } from "@nkzw/fate"
import {
  activityEventSchema,
  dashboardSchema,
  okResponseSchema,
  orderSchema,
  paginatedResponseSchema,
  productSchema,
  searchArgsSchema,
  stockAdjustmentSchema,
} from "@/contracts"
import {
  mockActivity,
  mockDashboard,
  mockOrders,
  mockProducts,
  mockStockAdjustments,
} from "@/data/mock"
import { matchesQuery } from "@/lib/format"

const productListSchema = paginatedResponseSchema(productSchema)
const stockListSchema = paginatedResponseSchema(stockAdjustmentSchema)
const orderListSchema = paginatedResponseSchema(orderSchema)
const activityListSchema = paginatedResponseSchema(activityEventSchema)
const dashboardResponseSchema = okResponseSchema(dashboardSchema)

function ok<T>(data: T) {
  return {
    code: "OK",
    status: 200,
    data,
  }
}

function paginated<T>(data: T[]) {
  return {
    code: "OK",
    status: 200,
    data,
    meta: {
      currentPage: 1,
      prevPage: null,
      nextPage: null,
      totalPages: 1,
      totalCount: data.length,
    },
  }
}

function toConnection<T extends { id: string }>(items: T[], typename: string) {
  return {
    items: items.map((item) => ({
      cursor: item.id,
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

export const inventoryTransport: Transport = {
  async fetchById(type, ids) {
    const wanted = new Set(ids.map(String))

    if (type === "Product") {
      const parsed = productListSchema.parse(paginated(mockProducts))
      return parsed.data
        .filter((item) => wanted.has(item.id))
        .map((item) => ({ ...item, __typename: "Product" }))
    }

    if (type === "StockAdjustment") {
      const parsed = stockListSchema.parse(paginated(mockStockAdjustments))
      return parsed.data
        .filter((item) => wanted.has(item.id))
        .map((item) => ({ ...item, __typename: "StockAdjustment" }))
    }

    if (type === "Order") {
      const parsed = orderListSchema.parse(paginated(mockOrders))
      return parsed.data
        .filter((item) => wanted.has(item.id))
        .map((item) => ({ ...item, __typename: "Order" }))
    }

    if (type === "ActivityEvent") {
      const parsed = activityListSchema.parse(paginated(mockActivity))
      return parsed.data
        .filter((item) => wanted.has(item.id))
        .map((item) => ({ ...item, __typename: "ActivityEvent" }))
    }

    if (type === "Dashboard") {
      const parsed = dashboardResponseSchema.parse(ok(mockDashboard))
      return wanted.has(parsed.data.id)
        ? [{ ...parsed.data, __typename: "Dashboard" }]
        : []
    }

    throw new Error(`Unsupported entity type: ${type}`)
  },

  async fetchList(proc, _select, args) {
    const query = queryFromArgs(args)

    if (proc === "products") {
      const parsed = productListSchema.parse(
        paginated(
          mockProducts.filter((item) =>
            matchesQuery(query, [item.id, item.sku, item.name, item.status, item.description]),
          ),
        ),
      )
      return toConnection(parsed.data, "Product")
    }

    if (proc === "stockAdjustments") {
      const parsed = stockListSchema.parse(
        paginated(
          mockStockAdjustments.filter((item) =>
            matchesQuery(query, [
              item.id,
              item.sku,
              item.productName,
              item.reason,
              item.direction,
            ]),
          ),
        ),
      )
      return toConnection(parsed.data, "StockAdjustment")
    }

    if (proc === "orders") {
      const parsed = orderListSchema.parse(
        paginated(
          mockOrders.filter((item) =>
            matchesQuery(query, [item.id, item.customer, item.status]),
          ),
        ),
      )
      return toConnection(parsed.data, "Order")
    }

    if (proc === "activity") {
      const parsed = activityListSchema.parse(
        paginated(
          mockActivity.filter((item) => matchesQuery(query, [item.id, item.kind, item.message])),
        ),
      )
      return toConnection(parsed.data, "ActivityEvent")
    }

    throw new Error(`Unsupported list procedure: ${proc}`)
  },

  async fetchQuery(proc) {
    if (proc === "dashboard") {
      const parsed = dashboardResponseSchema.parse(ok(mockDashboard))
      return { ...parsed.data, __typename: "Dashboard" }
    }

    throw new Error(`Unsupported query procedure: ${proc}`)
  },
}
