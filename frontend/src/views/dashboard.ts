import { z } from "zod"

export const dashboardSchema = z.object({
  id: z.string().min(1),
  productCount: z.int().nonnegative(),
  lowStockCount: z.int().nonnegative(),
  openOrderCount: z.int().nonnegative(),
  inventoryValue: z.int().nonnegative(),
})

export type Dashboard = z.infer<typeof dashboardSchema>
