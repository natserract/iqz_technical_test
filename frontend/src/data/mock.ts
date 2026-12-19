import {
  dataListSchema,
  orderSchema,
  productListSchema,
  productSchema,
  stockMovementSchema,
  type Order,
  type Product,
  type StockMovement,
} from "@/contracts"
import {
  activityEventSchema,
  type ActivityEvent,
} from "@/views/activity"
import { dashboardSchema, type Dashboard } from "@/views/dashboard"

const createdAt = "2026-12-19T01:00:00Z"
const seedMovementAt = "2026-12-19T01:05:00Z"
const order1At = "2026-12-19T02:10:00Z"
const order2At = "2026-12-19T03:20:00Z"
const order3At = "2026-12-19T04:00:00Z"
const cancel3At = "2026-12-19T04:30:00Z"

const products = productSchema.array().parse([
  {
    id: 1,
    sku: "SKU-001",
    name: "Kopi Arabica Gayo 250g",
    description: "Single-origin Aceh Gayo arabica, 250g.",
    price: 85000,
    stock: 38,
    is_active: true,
    created_at: createdAt,
    last_movement_at: order1At,
  },
  {
    id: 2,
    sku: "SKU-002",
    name: "Teh Hijau Melati 50s",
    description: "Jasmine green tea, 50 bags.",
    price: 35000,
    stock: 28,
    is_active: true,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
  {
    id: 3,
    sku: "SKU-003",
    name: "Gula Aren Cair 500ml",
    description: "Liquid palm sugar, 500ml.",
    price: 28000,
    stock: 5,
    is_active: true,
    created_at: createdAt,
    last_movement_at: order2At,
  },
  {
    id: 4,
    sku: "SKU-004",
    name: "Keripik Singkong Balado 150g",
    description: "Balado cassava chips, 150g.",
    price: 18000,
    stock: 0,
    is_active: true,
    created_at: createdAt,
    last_movement_at: null,
  },
  {
    id: 5,
    sku: "SKU-005",
    name: "Sambal Matah 200g",
    description: "Balinese raw sambal, 200g.",
    price: 32000,
    stock: 13,
    is_active: true,
    created_at: createdAt,
    last_movement_at: order1At,
  },
  {
    id: 6,
    sku: "SKU-006",
    name: "Minyak Kelapa 1L",
    description: "Cooking coconut oil, 1L.",
    price: 45000,
    stock: 6,
    is_active: true,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
  {
    id: 7,
    sku: "SKU-007",
    name: "Beras Pandan Wangi 5kg",
    description: "Pandan fragrant rice, 5kg.",
    price: 89000,
    stock: 20,
    is_active: true,
    created_at: createdAt,
    last_movement_at: cancel3At,
  },
  {
    id: 8,
    sku: "SKU-008",
    name: "Kecap Manis 600ml",
    description: "Sweet soy sauce, 600ml.",
    price: 22000,
    stock: 0,
    is_active: true,
    created_at: createdAt,
    last_movement_at: null,
  },
  {
    id: 9,
    sku: "SKU-009",
    name: "Susu UHT Full Cream 1L",
    description: "Full cream UHT milk, 1L.",
    price: 19000,
    stock: 50,
    is_active: true,
    created_at: createdAt,
    last_movement_at: cancel3At,
  },
  {
    id: 10,
    sku: "SKU-010",
    name: "Mi Instan Goreng isi 5",
    description: "Fried instant noodles, pack of 5.",
    price: 15000,
    stock: 8,
    is_active: true,
    created_at: createdAt,
    last_movement_at: order2At,
  },
  {
    id: 11,
    sku: "SKU-011",
    name: "Sabun Cuci Piring 800ml",
    description: "Dishwashing liquid, 800ml.",
    price: 17500,
    stock: 12,
    is_active: true,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
  {
    id: 12,
    sku: "SKU-012",
    name: "Tisu Wajah 250 sheets",
    description: "Facial tissue, 250 sheets.",
    price: 14000,
    stock: 4,
    is_active: false,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
  {
    id: 13,
    sku: "SKU-013",
    name: "Air Mineral 600ml isi 24",
    description: "Mineral water, 24 x 600ml.",
    price: 48000,
    stock: 30,
    is_active: false,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
  {
    id: 14,
    sku: "SKU-014",
    name: "Madu Hutan 250ml",
    description: "Forest honey, 250ml.",
    price: 95000,
    stock: 3,
    is_active: true,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
])

const orders = orderSchema.array().parse([
  {
    id: 1,
    customer: "PT Maju Jaya",
    status: "CREATED",
    total: 404000,
    created_at: order1At,
    cancelled_at: null,
    items: [
      {
        id: 1,
        product_id: 1,
        sku: "SKU-001",
        qty: 4,
        unit_price: 85000,
        line_total: 340000,
      },
      {
        id: 2,
        product_id: 5,
        sku: "SKU-005",
        qty: 2,
        unit_price: 32000,
        line_total: 64000,
      },
    ],
  },
  {
    id: 2,
    customer: "Toko Sumber Rejeki",
    status: "CREATED",
    total: 114000,
    created_at: order2At,
    cancelled_at: null,
    items: [
      {
        id: 3,
        product_id: 3,
        sku: "SKU-003",
        qty: 3,
        unit_price: 28000,
        line_total: 84000,
      },
      {
        id: 4,
        product_id: 10,
        sku: "SKU-010",
        qty: 2,
        unit_price: 15000,
        line_total: 30000,
      },
    ],
  },
  {
    id: 3,
    customer: "CV Nusantara",
    status: "CANCELLED",
    total: 273000,
    created_at: order3At,
    cancelled_at: cancel3At,
    items: [
      {
        id: 5,
        product_id: 7,
        sku: "SKU-007",
        qty: 2,
        unit_price: 89000,
        line_total: 178000,
      },
      {
        id: 6,
        product_id: 9,
        sku: "SKU-009",
        qty: 5,
        unit_price: 19000,
        line_total: 95000,
      },
    ],
  },
])

const seedIns: Array<[number, number]> = [
  [1, 42],
  [2, 28],
  [3, 8],
  [5, 15],
  [6, 6],
  [7, 20],
  [9, 50],
  [10, 10],
  [11, 12],
  [12, 4],
  [13, 30],
  [14, 3],
]

const movements = stockMovementSchema.array().parse([
  ...seedIns.map(([productId, qty], index) => ({
    id: index + 1,
    product_id: productId,
    type: "in" as const,
    qty,
    note: "initial stock (seed)",
    order_id: null,
    created_at: seedMovementAt,
  })),
  {
    id: 13,
    product_id: 1,
    type: "out",
    qty: 4,
    note: "order #1",
    order_id: 1,
    created_at: order1At,
  },
  {
    id: 14,
    product_id: 5,
    type: "out",
    qty: 2,
    note: "order #1",
    order_id: 1,
    created_at: order1At,
  },
  {
    id: 15,
    product_id: 3,
    type: "out",
    qty: 3,
    note: "order #2",
    order_id: 2,
    created_at: order2At,
  },
  {
    id: 16,
    product_id: 10,
    type: "out",
    qty: 2,
    note: "order #2",
    order_id: 2,
    created_at: order2At,
  },
  {
    id: 17,
    product_id: 7,
    type: "out",
    qty: 2,
    note: "order #3",
    order_id: 3,
    created_at: order3At,
  },
  {
    id: 18,
    product_id: 9,
    type: "out",
    qty: 5,
    note: "order #3",
    order_id: 3,
    created_at: order3At,
  },
  {
    id: 19,
    product_id: 7,
    type: "in",
    qty: 2,
    note: "cancel order #3",
    order_id: 3,
    created_at: cancel3At,
  },
  {
    id: 20,
    product_id: 9,
    type: "in",
    qty: 5,
    note: "cancel order #3",
    order_id: 3,
    created_at: cancel3At,
  },
])

const activity = activityEventSchema.array().parse([
  {
    id: "act_01",
    kind: "stock",
    message: "Seeded initial stock for 12 products.",
    createdAt: seedMovementAt,
  },
  {
    id: "act_02",
    kind: "order",
    message: "Order 1 created for PT Maju Jaya.",
    createdAt: order1At,
  },
  {
    id: "act_03",
    kind: "stock",
    message: "Order 1 consumed 4 SKU-001 and 2 SKU-005.",
    createdAt: order1At,
  },
  {
    id: "act_04",
    kind: "order",
    message: "Order 2 created for Toko Sumber Rejeki.",
    createdAt: order2At,
  },
  {
    id: "act_05",
    kind: "stock",
    message: "Order 2 consumed 3 SKU-003 and 2 SKU-010.",
    createdAt: order2At,
  },
  {
    id: "act_06",
    kind: "order",
    message: "Order 3 created for CV Nusantara.",
    createdAt: order3At,
  },
  {
    id: "act_07",
    kind: "order",
    message: "Order 3 cancelled and stock restored.",
    createdAt: cancel3At,
  },
  {
    id: "act_08",
    kind: "product",
    message: "SKU-004 and SKU-008 have no stock on hand.",
    createdAt: createdAt,
  },
])

function buildDashboard(items: Product[], sales: Order[]): Dashboard {
  return dashboardSchema.parse({
    id: "main",
    productCount: items.length,
    lowStockCount: items.filter((item) => item.stock <= 10).length,
    openOrderCount: sales.filter((order) => order.status === "CREATED").length,
    inventoryValue: items.reduce((sum, item) => sum + item.price * item.stock, 0),
  })
}

export const mockProducts: Product[] = products
export const mockOrders: Order[] = orders
export const mockMovements: StockMovement[] = movements
export const mockActivity: ActivityEvent[] = activity
export const mockDashboard: Dashboard = buildDashboard(products, orders)

export const mockProductList = productListSchema(productSchema).parse({
  data: mockProducts,
  page: 1,
  limit: 20,
  total: mockProducts.length,
})

export const mockMovementList = dataListSchema(stockMovementSchema).parse({
  data: mockMovements,
})

export const mockOrderList = dataListSchema(orderSchema).parse({
  data: mockOrders,
})
