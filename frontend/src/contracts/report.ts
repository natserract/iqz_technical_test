import { z } from "zod"
import { moneySchema } from "@/contracts/primitives"

export const dailySalesReportSchema = z.object({
  date: z.iso.date(),
  timezone: z.string().min(1),
  order_count: z.int().nonnegative(),
  items_sold: z.int().nonnegative(),
  total_sales: moneySchema,
  cancelled_count: z.int().nonnegative(),
})

export type DailySalesReport = z.infer<typeof dailySalesReportSchema>
