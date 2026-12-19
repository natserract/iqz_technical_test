import { z } from "zod"
import { dataListSchema } from "@/contracts/envelope"
import { productSchema, type Product } from "@/contracts/product"
import { idSchema, qtySchema, timestampSchema } from "@/contracts/primitives"

export const stockMovementTypeSchema = z.enum(["in", "out"])

export const stockMovementSchema = z.object({
  id: idSchema,
  product_id: idSchema,
  type: stockMovementTypeSchema,
  qty: qtySchema,
  note: z.string().max(500).nullable(),
  order_id: idSchema.nullable(),
  created_at: timestampSchema,
})

export const adjustStockRequestSchema = z.object({
  type: stockMovementTypeSchema,
  qty: qtySchema,
  note: z.string().max(500).nullable().optional(),
})

export const adjustStockResponseSchema = z.object({
  movement: stockMovementSchema,
  product: productSchema,
})

export const listMovementsResponseSchema = dataListSchema(stockMovementSchema)

export const movementListArgsSchema = z.object({
  product_id: idSchema,
  query: z.string().optional(),
})

export type StockMovementType = z.infer<typeof stockMovementTypeSchema>
export type StockMovement = z.infer<typeof stockMovementSchema>
export type AdjustStockRequest = z.infer<typeof adjustStockRequestSchema>
export type AdjustStockResponse = z.infer<typeof adjustStockResponseSchema>
export type ListMovementsResponse = z.infer<typeof listMovementsResponseSchema>
export type MovementListArgs = z.infer<typeof movementListArgsSchema>
export type ProductAdjustStockInput = AdjustStockRequest & { id: Product["id"] }
