import type {
  ActivityEvent,
  Dashboard,
  Order,
  Product,
  StockAdjustment,
} from "@/contracts"

export type ProductEntity = Product & { __typename: "Product" }
export type StockAdjustmentEntity = StockAdjustment & { __typename: "StockAdjustment" }
export type OrderEntity = Order & { __typename: "Order" }
export type ActivityEventEntity = ActivityEvent & { __typename: "ActivityEvent" }
export type DashboardEntity = Dashboard & { __typename: "Dashboard" }
