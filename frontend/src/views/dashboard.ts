import { z } from "zod"

export const dashboardSummarySchema = z.object({
  total_products: z.int().nonnegative(),
  active_products: z.int().nonnegative(),
  total_stock_value: z.int().nonnegative(),
  low_stock_count: z.int().nonnegative(),
})

export const dashboardSchema = dashboardSummarySchema.extend({
  id: z.string().min(1),
})

export type DashboardSummary = z.infer<typeof dashboardSummarySchema>
export type Dashboard = z.infer<typeof dashboardSchema>
