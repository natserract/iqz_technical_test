import { z } from "zod"

export const errorCodeSchema = z.enum([
  "INVALID_JSON",
  "VALIDATION_ERROR",
  "NOT_FOUND",
  "INTERNAL",
  "SKU_ALREADY_EXISTS",
  "PRODUCT_HAS_HISTORY",
  "INSUFFICIENT_STOCK",
  "ORDER_ALREADY_CANCELLED",
  "IDEMPOTENCY_KEY_REUSED",
])

export const errorDetailCodeSchema = z.enum([
  "REQUIRED",
  "TOO_SHORT",
  "TOO_LONG",
  "INVALID_SKU",
  "MUST_BE_INTEGER",
  "MUST_BE_NON_NEGATIVE",
  "MUST_BE_POSITIVE",
  "OUT_OF_RANGE",
  "INVALID_VALUE",
  "DUPLICATE_SKU_IN_ORDER",
  "NOT_ALLOWED",
  "EMPTY",
  "INVALID_JSON",
  "UNKNOWN_SKU",
  "PRODUCT_INACTIVE",
])

export const errorDetailSchema = z.object({
  field: z.string().min(1),
  code: errorDetailCodeSchema,
  message: z.string().min(1),
})

export const insufficientStockItemSchema = z.object({
  sku: z.string().min(1),
  requested: z.int().positive(),
  available: z.int().nonnegative(),
})

export const apiErrorBodySchema = z.object({
  code: errorCodeSchema,
  message: z.string().min(1),
  details: z.array(errorDetailSchema).optional(),
  sku: z.string().min(1).optional(),
  available: z.int().nonnegative().optional(),
  items: z.array(insufficientStockItemSchema).optional(),
})

export const apiErrorSchema = z.object({
  error: apiErrorBodySchema,
})

export function productListSchema<T extends z.ZodType>(item: T) {
  return z.object({
    data: z.array(item),
    page: z.int().positive(),
    limit: z.int().positive(),
    total: z.int().nonnegative(),
  })
}

export function dataListSchema<T extends z.ZodType>(item: T) {
  return z.object({
    data: z.array(item),
  })
}

export type ErrorCode = z.infer<typeof errorCodeSchema>
export type ErrorDetailCode = z.infer<typeof errorDetailCodeSchema>
export type ErrorDetail = z.infer<typeof errorDetailSchema>
export type InsufficientStockItem = z.infer<typeof insufficientStockItemSchema>
export type ApiErrorBody = z.infer<typeof apiErrorBodySchema>
export type ApiError = z.infer<typeof apiErrorSchema>
export type ProductList<T> = {
  data: T[]
  page: number
  limit: number
  total: number
}
export type DataList<T> = {
  data: T[]
}
