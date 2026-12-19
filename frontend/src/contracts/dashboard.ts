import { z } from "zod"

export const dashboardSchema = z.object({
  id: z.string().min(1),
  productCount: z.number().int().nonnegative(),
  lowStockCount: z.number().int().nonnegative(),
  openOrderCount: z.number().int().nonnegative(),
  inventoryValue: z.number().nonnegative(),
})

export type Dashboard = z.infer<typeof dashboardSchema>
