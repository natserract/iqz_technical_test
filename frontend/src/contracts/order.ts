import { z } from "zod"
import {
  idSchema,
  moneySchema,
  qtySchema,
  skuSchema,
  timestampSchema,
} from "@/contracts/primitives"

export const orderStatusSchema = z.enum(["CREATED", "CANCELLED"])

export const orderItemSchema = z.object({
  id: idSchema,
  product_id: idSchema,
  sku: skuSchema,
  qty: qtySchema,
  unit_price: moneySchema,
  line_total: moneySchema,
})

export const orderSchema = z.object({
  id: idSchema,
  customer: z.string().min(1).max(200),
  status: orderStatusSchema,
  total: moneySchema,
  created_at: timestampSchema,
  cancelled_at: timestampSchema.nullable(),
  items: z.array(orderItemSchema).min(1).max(100),
})

export const listOrdersResponseSchema = z.object({
  data: z.array(orderSchema),
})

export const createOrderItemRequestSchema = z.object({
  sku: skuSchema,
  qty: qtySchema,
})

export const createOrderRequestSchema = z
  .object({
    customer: z.string().min(1).max(200),
    items: z.array(createOrderItemRequestSchema).min(1).max(100),
  })
  .superRefine((value, ctx) => {
    const seen = new Set<string>()
    for (const [index, item] of value.items.entries()) {
      if (seen.has(item.sku)) {
        ctx.addIssue({
          code: "custom",
          path: ["items", index, "sku"],
          message: "duplicate SKU in order",
        })
        continue
      }
      seen.add(item.sku)
    }
  })

export type OrderStatus = z.infer<typeof orderStatusSchema>
export type OrderItem = z.infer<typeof orderItemSchema>
export type Order = z.infer<typeof orderSchema>
export type CreateOrderItemRequest = z.infer<typeof createOrderItemRequestSchema>
export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>
export type ListOrdersResponse = z.infer<typeof listOrdersResponseSchema>
