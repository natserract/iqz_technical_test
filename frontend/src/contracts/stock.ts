import { z } from "zod"

export const stockDirectionSchema = z.enum(["in", "out"])

export const stockAdjustmentSchema = z.object({
  id: z.string().min(1),
  productId: z.string().min(1),
  productName: z.string().min(1),
  sku: z.string().min(1),
  delta: z.number().int(),
  direction: stockDirectionSchema,
  reason: z.string().min(1),
  createdAt: z.string().min(1),
})

export type StockAdjustment = z.infer<typeof stockAdjustmentSchema>
export type StockDirection = z.infer<typeof stockDirectionSchema>
