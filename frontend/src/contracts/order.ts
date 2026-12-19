import { z } from "zod"

export const orderStatusSchema = z.enum(["pending", "paid", "fulfilled", "cancelled"])

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  sku: z.string().min(1),
  name: z.string().min(1),
  quantity: z.number().int().positive(),
  unitPrice: z.number().nonnegative(),
})

export const orderSchema = z.object({
  id: z.string().min(1),
  status: orderStatusSchema,
  customer: z.string().min(1),
  items: z.array(orderItemSchema).min(1),
  total: z.number().nonnegative(),
  createdAt: z.string().min(1),
})

export type Order = z.infer<typeof orderSchema>
export type OrderStatus = z.infer<typeof orderStatusSchema>
export type OrderItem = z.infer<typeof orderItemSchema>
