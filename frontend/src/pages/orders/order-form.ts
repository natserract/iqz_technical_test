import type { ApiErrorBody, ErrorDetail } from "@/contracts"

export type OrderLineDraft = {
  key: string
  sku: string
  qty: string
}

export type OrderLineErrors = {
  sku?: string
  qty?: string
}

export type OrderFormErrors = {
  customer?: string
  items?: string
  lines: OrderLineErrors[]
}

export type ShortStockBySku = Record<string, number>

export function emptyOrderFormErrors(lineCount: number): OrderFormErrors {
  return { lines: Array.from({ length: lineCount }, () => ({})) }
}

export function newOrderLine(): OrderLineDraft {
  return { key: crypto.randomUUID(), sku: "", qty: "1" }
}

export function parseOrderQty(raw: string): { qty: number } | { error: string } {
  const trimmed = raw.trim()
  if (trimmed === "") {
    return { error: "Quantity is required" }
  }
  if (!/^\d+$/.test(trimmed)) {
    return { error: "Quantity must be a whole number" }
  }
  const qty = Number(trimmed)
  if (!Number.isSafeInteger(qty) || qty <= 0) {
    return { error: "Quantity must be greater than 0" }
  }
  return { qty }
}

export function fieldErrorsFromOrderDetails(
  details: ErrorDetail[] | undefined,
  lineCount: number,
): OrderFormErrors {
  const errors = emptyOrderFormErrors(lineCount)
  if (!details) {
    return errors
  }

  for (const detail of details) {
    const message = orderDetailMessage(detail)
    if (detail.field === "customer") {
      errors.customer = message
      continue
    }
    if (detail.field === "items") {
      errors.items = message
      continue
    }
    const nested = detail.field.match(/^items\[(\d+)\]\.(sku|qty)$/)
    if (!nested) {
      errors.items = errors.items ?? message
      continue
    }
    const index = Number(nested[1])
    const field = nested[2]
    if (index < 0 || index >= lineCount || (field !== "sku" && field !== "qty")) {
      errors.items = errors.items ?? message
      continue
    }
    const line = errors.lines[index] ?? {}
    line[field] = message
    errors.lines[index] = line
  }

  return errors
}

export function shortStockFromError(body: ApiErrorBody): ShortStockBySku {
  const short: ShortStockBySku = {}
  if (body.items && body.items.length > 0) {
    for (const item of body.items) {
      short[item.sku] = item.available
    }
    return short
  }
  if (body.sku != null && body.available != null) {
    short[body.sku] = body.available
  }
  return short
}

export function firstShortStock(body: ApiErrorBody): { sku: string; available: number } | null {
  const first = body.items?.[0]
  if (first) {
    return { sku: first.sku, available: first.available }
  }
  if (body.sku != null && body.available != null) {
    return { sku: body.sku, available: body.available }
  }
  return null
}

function orderDetailMessage(detail: ErrorDetail): string {
  switch (detail.code) {
    case "REQUIRED":
      return detail.field === "customer" ? "Customer is required." : "This field is required."
    case "TOO_SHORT":
      return "This field is too short."
    case "TOO_LONG":
      return "This field is too long."
    case "INVALID_SKU":
      return "SKU format is invalid."
    case "MUST_BE_INTEGER":
      return "Quantity must be a whole number."
    case "MUST_BE_NON_NEGATIVE":
      return "Quantity cannot be negative."
    case "MUST_BE_POSITIVE":
      return "Quantity must be greater than 0."
    case "OUT_OF_RANGE":
      return detail.message.endsWith(".") ? detail.message : `${detail.message}.`
    case "DUPLICATE_SKU_IN_ORDER":
      return "The same SKU cannot appear twice in one order."
    case "NOT_ALLOWED":
      return "This field cannot be set here."
    case "EMPTY":
      return "This field must not be empty."
    case "INVALID_JSON":
      return "The request could not be read."
    case "UNKNOWN_SKU":
      return "This SKU was not found."
    case "PRODUCT_INACTIVE":
      return "This product is inactive and cannot be ordered."
    case "INVALID_VALUE":
      return detail.message
    default: {
      const exhaustive: never = detail.code
      return exhaustive
    }
  }
}
