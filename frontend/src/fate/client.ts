import { clientRoot, createClient, mutation } from "react-fate"
import { inventoryTransport } from "@/fate/transport"
import type {
  ActivityEventEntity,
  DashboardEntity,
  OrderEntity,
  ProductEntity,
  StockMovementEntity,
} from "@/fate/types"
import type {
  CreateProductRequest,
  ListProductsQuery,
  ProductAdjustStockInput,
  ProductDeleteInput,
  MovementListArgs,
  ProductUpdateInput,
  SearchArgs,
} from "@/contracts"

const roots = {
  products: clientRoot<ProductEntity[], "Product", ListProductsQuery>("Product"),
  stockMovements: clientRoot<StockMovementEntity[], "StockMovement", MovementListArgs>("StockMovement"),
  orders: clientRoot<OrderEntity[], "Order", SearchArgs>("Order"),
  activity: clientRoot<ActivityEventEntity[], "ActivityEvent", SearchArgs>("ActivityEvent"),
  dashboard: clientRoot<DashboardEntity, "Dashboard">("Dashboard"),
}

const mutations = {
  "product.create": mutation<ProductEntity, CreateProductRequest, ProductEntity>("Product"),
  "product.update": mutation<ProductEntity, ProductUpdateInput, ProductEntity>("Product"),
  "product.delete": mutation<ProductEntity, ProductDeleteInput, ProductEntity>("Product"),
  "product.adjustStock": mutation<ProductEntity, ProductAdjustStockInput, ProductEntity>("Product"),
}

type InventoryRoots = typeof roots
type InventoryMutations = typeof mutations

export const fateClient = createClient<[InventoryRoots, InventoryMutations]>({
  roots,
  mutations,
  transport: inventoryTransport,
  types: [
    { type: "Product" },
    { type: "StockMovement" },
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
