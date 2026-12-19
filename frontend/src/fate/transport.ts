import type { Transport } from "@nkzw/fate"
import type { ProductEntity } from "@/fate/types"
import {
  apiErrorSchema,
  createProductRequestSchema,
  createProductResponseSchema,
  dataListSchema,
  listProductsQuerySchema,
  listProductsResponseSchema,
  orderSchema,
  productSchema,
  searchArgsSchema,
  adjustStockRequestSchema,
  adjustStockResponseSchema,
  stockMovementSchema,
  updateProductRequestSchema,
  updateProductResponseSchema,
  type CreateProductRequest,
  type ListProductsQuery,
  type Product,
  type ProductAdjustStockInput,
  type ProductDeleteInput,
  type ProductUpdateInput,
} from "@/contracts"
import {
  mockActivity,
  mockDashboard,
  mockMovementList,
  mockOrderList,
  mockProducts,
} from "@/data/mock"
import { matchesQuery } from "@/lib/format"
import { API_BASE_URL } from "@/lib/api"
import { readableApiError } from "@/lib/errors"
import { activityEventSchema } from "@/views/activity"
import { dashboardSchema } from "@/views/dashboard"

const productsById = new Map(mockProducts.map((product) => [product.id, product]))

const productMutations = {
  "product.create": true,
  "product.update": true,
  "product.delete": true,
  "product.adjustStock": true,
} as const

type ProductMutationName = keyof typeof productMutations

function movementList(data: typeof mockMovementList.data) {
  return dataListSchema(stockMovementSchema).parse({ data })
}

function orderList(data: typeof mockOrderList.data) {
  return dataListSchema(orderSchema).parse({ data })
}

function toConnection<T extends { id: string | number }>(
  items: T[],
  typename: string,
  pagination?: { hasNext: boolean; hasPrevious: boolean },
) {
  return {
    items: items.map((item) => ({
      cursor: String(item.id),
      node: { ...item, __typename: typename },
    })),
    pagination: pagination ?? {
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

function productListArgs(args: Record<string, unknown> | undefined): ListProductsQuery {
  return listProductsQuerySchema.parse({
    search: typeof args?.search === "string" ? args.search : undefined,
    page: typeof args?.page === "number" ? args.page : undefined,
    limit: typeof args?.limit === "number" ? args.limit : undefined,
    status:
      args?.status === "all" || args?.status === "active" || args?.status === "inactive"
        ? args.status
        : undefined,
    low_stock: typeof args?.low_stock === "boolean" ? args.low_stock : undefined,
  })
}

function productListSearch(query: ListProductsQuery) {
  const params = new URLSearchParams()
  if (query.search) params.set("search", query.search)
  if (query.page) params.set("page", String(query.page))
  if (query.limit) params.set("limit", String(query.limit))
  if (query.status) params.set("status", query.status)
  if (query.low_stock != null) params.set("low_stock", String(query.low_stock))
  const encoded = params.toString()
  return encoded ? `?${encoded}` : ""
}

async function readApiError(response: Response): Promise<never> {
  const payload: unknown = await response.json().catch(() => null)
  const parsed = apiErrorSchema.safeParse(payload)
  if (parsed.success) {
    throw new Error(readableApiError(parsed.data.error))
  }
  throw new Error("Something went wrong. Try again.")
}

async function requestJson(path: string, init?: RequestInit) {
  const response = await fetch(`${API_BASE_URL}${path}`, init)
  if (!response.ok) {
    await readApiError(response)
  }
  if (response.status === 204) {
    return null
  }
  return response.json() as Promise<unknown>
}

function asProductEntity(product: Product) {
  return { ...product, __typename: "Product" as const }
}

async function fetchProductList(query: ListProductsQuery) {
  const payload = await requestJson(`/api/products${productListSearch(query)}`)
  return listProductsResponseSchema.parse(payload)
}

type ProductTransportMutations = {
  "product.create": { input: CreateProductRequest; output: ProductEntity }
  "product.update": { input: ProductUpdateInput; output: ProductEntity }
  "product.delete": { input: ProductDeleteInput; output: ProductEntity }
  "product.adjustStock": { input: ProductAdjustStockInput; output: ProductEntity }
}

export const inventoryTransport: Transport<ProductTransportMutations> = {
  async fetchById(type, ids) {
    const wanted = new Set(ids.map(String))

    if (type === "Product") {
      const parsed = await fetchProductList({ limit: 100 })
      return parsed.data
        .filter((item) => wanted.has(String(item.id)))
        .map((item) => asProductEntity(productSchema.parse(item)))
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
    if (proc === "products") {
      const query = productListArgs(args)
      const parsed = await fetchProductList(query)
      const page = parsed.page
      const limit = parsed.limit
      return toConnection(parsed.data, "Product", {
        hasNext: page * limit < parsed.total,
        hasPrevious: page > 1,
      })
    }

    const query = queryFromArgs(args)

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

  async mutate(proc, input) {
    if (!(proc in productMutations)) {
      throw new Error(`Unsupported mutation: ${proc}`)
    }

    const name = proc as ProductMutationName
    if (name === "product.create") {
      const body = createProductRequestSchema.parse(input)
      const payload = await requestJson("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      return asProductEntity(createProductResponseSchema.parse(payload))
    }

    if (name === "product.update") {
      const parsed = updateProductRequestSchema
        .extend({ id: productSchema.shape.id })
        .parse(input)
      const { id, ...body } = parsed
      const payload = await requestJson(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      return asProductEntity(updateProductResponseSchema.parse(payload))
    }

    if (name === "product.adjustStock") {
      const parsed = adjustStockRequestSchema
        .extend({ id: productSchema.shape.id })
        .parse(input)
      const { id, ...body } = parsed
      const payload = await requestJson(`/api/products/${id}/stock`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      return asProductEntity(adjustStockResponseSchema.parse(payload).product)
    }

    const parsed = productSchema.pick({ id: true }).parse(input)
    await requestJson(`/api/products/${parsed.id}`, { method: "DELETE" })
    return asProductEntity({
      id: parsed.id,
      sku: "DELETED",
      name: "Deleted",
      description: null,
      price: 0,
      stock: 0,
      is_active: false,
      created_at: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
      last_movement_at: null,
    })
  },
}

function movementSearchValues(movement: (typeof mockMovementList.data)[number]) {
  return [
    movement.id,
    movement.product_id,
    movement.type,
    movement.qty,
    movement.note ?? "",
    movement.order_id ?? "",
    productsById.get(movement.product_id)?.sku ?? "",
    productsById.get(movement.product_id)?.name ?? "",
  ]
}
