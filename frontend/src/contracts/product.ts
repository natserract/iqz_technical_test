import { z } from "zod"
import {
  idSchema,
  moneySchema,
  skuSchema,
  stockQtySchema,
  timestampSchema,
} from "@/contracts/primitives"

export const productSchema = z.object({
  id: idSchema,
  sku: skuSchema,
  name: z.string().min(1).max(200),
  description: z.string().max(2000).nullable(),
  price: moneySchema,
  stock: stockQtySchema,
  is_active: z.boolean(),
  created_at: timestampSchema,
  last_movement_at: timestampSchema.nullable(),
})

export const createProductRequestSchema = z.object({
  sku: skuSchema,
  name: z.string().min(1).max(200),
  price: moneySchema,
  description: z.string().max(2000).nullable().optional(),
  is_active: z.boolean().optional(),
})

export const updateProductRequestSchema = z.object({
  name: z.string().min(1).max(200),
  price: moneySchema,
  description: z.string().max(2000).nullable(),
  is_active: z.boolean(),
})

export const updateSkuRequestSchema = z.object({
  sku: skuSchema,
})

export const productListStatusSchema = z.enum(["all", "active", "inactive"])

export const productListQuerySchema = z.object({
  search: z.string().optional(),
  page: z.int().positive().optional(),
  limit: z.int().min(1).max(100).optional(),
  status: productListStatusSchema.optional(),
  low_stock: z.boolean().optional(),
})

export type Product = z.infer<typeof productSchema>
export type CreateProductRequest = z.infer<typeof createProductRequestSchema>
export type UpdateProductRequest = z.infer<typeof updateProductRequestSchema>
export type UpdateSkuRequest = z.infer<typeof updateSkuRequestSchema>
export type ProductListStatus = z.infer<typeof productListStatusSchema>
export type ProductListQuery = z.infer<typeof productListQuerySchema>
