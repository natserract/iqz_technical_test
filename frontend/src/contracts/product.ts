import { z } from "zod"

export const productStatusSchema = z.enum(["active", "low", "out"])

export const productSchema = z.object({
  id: z.string().min(1),
  sku: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  price: z.number().nonnegative(),
  stock: z.number().int().nonnegative(),
  status: productStatusSchema,
})

export type Product = z.infer<typeof productSchema>
export type ProductStatus = z.infer<typeof productStatusSchema>
