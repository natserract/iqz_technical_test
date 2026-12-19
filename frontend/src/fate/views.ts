import { view } from "react-fate"
import type {
  ActivityEventEntity,
  DashboardEntity,
  OrderEntity,
  ProductEntity,
  StockMovementEntity,
} from "@/fate/types"

export const ProductView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
  description: true,
  price: true,
  stock: true,
  is_active: true,
  created_at: true,
  last_movement_at: true,
})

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

export const ActivityEventView = view<ActivityEventEntity>()({
  id: true,
  kind: true,
  message: true,
  createdAt: true,
})

export const DashboardView = view<DashboardEntity>()({
  id: true,
  productCount: true,
  lowStockCount: true,
  openOrderCount: true,
  inventoryValue: true,
})
