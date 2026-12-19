import { view } from "react-fate"
import type {
  ActivityEventEntity,
  DashboardEntity,
  OrderEntity,
  ProductEntity,
  StockAdjustmentEntity,
} from "@/fate/types"

export const ProductView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
  description: true,
  price: true,
  stock: true,
  status: true,
})

export const StockAdjustmentView = view<StockAdjustmentEntity>()({
  id: true,
  productId: true,
  productName: true,
  sku: true,
  delta: true,
  direction: true,
  reason: true,
  createdAt: true,
})

export const OrderView = view<OrderEntity>()({
  id: true,
  status: true,
  customer: true,
  items: true,
  total: true,
  createdAt: true,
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
