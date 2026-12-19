import { z } from "zod"
import {
  idSchema,
  moneySchema,
  productPriceSchema,
  skuSchema,
  stockQtySchema,
  timestampSchema,
} from "@/contracts/primitives"
import { productListSchema } from "@/contracts/envelope"

export const productResponseSchema = z.object({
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

export const productSchema = productResponseSchema

export const createProductResponseSchema = productResponseSchema
export const updateProductResponseSchema = productResponseSchema

export const createProductRequestSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(1, { error: "Name is required" })
    .max(200, { error: "Name must be 200 characters or fewer" }),
  price: productPriceSchema,
  description: z
    .string()
    .max(2000, { error: "Description must be 2000 characters or fewer" })
    .nullable()
    .optional(),
  is_active: z.boolean().optional(),
})

export const updateProductRequestSchema = z.object({
  name: z
    .string({ error: "Name is required" })
    .trim()
    .min(1, { error: "Name is required" })
    .max(200, { error: "Name must be 200 characters or fewer" }),
  price: productPriceSchema,
  description: z
    .string()
    .max(2000, { error: "Description must be 2000 characters or fewer" })
    .nullable(),
  is_active: z.boolean({ error: "Active status is required" }),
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

export const listProductsQuerySchema = productListQuerySchema
export const listProductsResponseSchema = productListSchema(productResponseSchema)

export type Product = z.infer<typeof productResponseSchema>
export type ProductResponse = z.infer<typeof productResponseSchema>
export type CreateProductRequest = z.infer<typeof createProductRequestSchema>
export type CreateProductResponse = z.infer<typeof createProductResponseSchema>
export type UpdateProductRequest = z.infer<typeof updateProductRequestSchema>
export type UpdateProductResponse = z.infer<typeof updateProductResponseSchema>
export type UpdateSkuRequest = z.infer<typeof updateSkuRequestSchema>
export type ProductListStatus = z.infer<typeof productListStatusSchema>
export type ProductListQuery = z.infer<typeof productListQuerySchema>
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>
export type ListProductsResponse = z.infer<typeof listProductsResponseSchema>
export type ProductUpdateInput = UpdateProductRequest & { id: Product["id"] }
export type ProductDeleteInput = { id: Product["id"] }
