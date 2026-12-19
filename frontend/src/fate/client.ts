import { clientRoot, createClient } from "react-fate"
import { inventoryTransport } from "@/fate/transport"
import type {
  ActivityEventEntity,
  DashboardEntity,
  OrderEntity,
  ProductEntity,
  StockAdjustmentEntity,
} from "@/fate/types"
import type { SearchArgs } from "@/contracts"

const roots = {
  products: clientRoot<ProductEntity[], "Product", SearchArgs>("Product"),
  stockAdjustments: clientRoot<StockAdjustmentEntity[], "StockAdjustment", SearchArgs>(
    "StockAdjustment",
  ),
  orders: clientRoot<OrderEntity[], "Order", SearchArgs>("Order"),
  activity: clientRoot<ActivityEventEntity[], "ActivityEvent", SearchArgs>("ActivityEvent"),
  dashboard: clientRoot<DashboardEntity, "Dashboard">("Dashboard"),
}

type InventoryRoots = typeof roots
type InventoryMutations = Record<never, never>

export const fateClient = createClient<[InventoryRoots, InventoryMutations]>({
  roots,
  transport: inventoryTransport,
  types: [
    { type: "Product" },
    { type: "StockAdjustment" },
    { type: "Order" },
    { type: "ActivityEvent" },
    { type: "Dashboard" },
  ],
})

export type AppClient = typeof fateClient

declare module "@nkzw/fate" {
  interface ClientRegistration {
    client: AppClient
  }
}
