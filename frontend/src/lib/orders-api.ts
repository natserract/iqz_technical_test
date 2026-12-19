import {
  apiErrorSchema,
  createOrderRequestSchema,
  listOrdersResponseSchema,
  listProductsResponseSchema,
  orderSchema,
  type ApiErrorBody,
  type CreateOrderRequest,
  type Order,
  type Product,
} from "@/contracts"
import { API_BASE_URL } from "@/lib/api"
import { ApiRequestError } from "@/lib/errors"

async function readApiError(response: Response): Promise<never> {
  const payload: unknown = await response.json().catch(() => null)
  const parsed = apiErrorSchema.safeParse(payload)
  if (parsed.success) {
    throw new ApiRequestError(response.status, parsed.data.error)
  }
  const fallback: ApiErrorBody = {
    code: "INTERNAL",
    message: "Something went wrong. Try again.",
  }
  throw new ApiRequestError(response.status, fallback)
}

async function requestJson(path: string, init?: RequestInit) {
  const response = await fetch(`${API_BASE_URL}${path}`, init)
  if (!response.ok) {
    await readApiError(response)
  }
  return response.json() as Promise<unknown>
}

export async function fetchOrders(): Promise<Order[]> {
  const payload = await requestJson("/api/orders")
  return listOrdersResponseSchema.parse(payload).data
}

export async function fetchOrder(orderId: string): Promise<Order> {
  const payload = await requestJson(`/api/orders/${orderId}`)
  return orderSchema.parse(payload)
}

export async function createOrder(input: CreateOrderRequest): Promise<Order> {
  const body = createOrderRequestSchema.parse(input)
  const payload = await requestJson("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  return orderSchema.parse(payload)
}

export async function cancelOrder(orderId: string): Promise<Order> {
  const payload = await requestJson(`/api/orders/${orderId}/cancel`, {
    method: "POST",
  })
  return orderSchema.parse(payload)
}

export async function fetchOrderProducts(search: string): Promise<Product[]> {
  const params = new URLSearchParams({
    status: "active",
    limit: "100",
  })
  if (search.trim() !== "") {
    params.set("search", search.trim())
  } else {
    params.set("limit", "5")
  }
  const payload = await requestJson(`/api/products?${params.toString()}`)
  return listProductsResponseSchema.parse(payload).data
}
