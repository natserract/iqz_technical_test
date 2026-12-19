import type { Order, Product, StockMovement } from "@/contracts"
import type { Dashboard } from "@/views/dashboard"

export type ProductEntity = Product & { __typename: "Product" }
export type StockMovementEntity = StockMovement & { __typename: "StockMovement" }
export type OrderEntity = Order & { __typename: "Order" }
export type DashboardEntity = Dashboard & { __typename: "Dashboard" }
