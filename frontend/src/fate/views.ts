import { view } from "react-fate"
import type {
  DashboardEntity,
  OrderEntity,
  StockMovementEntity,
} from "@/fate/types"

export const StockMovementView = view<StockMovementEntity>()({
  id: true,
  product_id: true,
  type: true,
  qty: true,
  note: true,
  order_id: true,
  created_at: true,
})

export const OrderView = view<OrderEntity>()({
  id: true,
  customer: true,
  status: true,
  total: true,
  created_at: true,
  cancelled_at: true,
  items: true,
})

export const DashboardView = view<DashboardEntity>()({
  id: true,
  total_products: true,
  active_products: true,
  total_stock_value: true,
  low_stock_count: true,
})
