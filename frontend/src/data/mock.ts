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
    id: "prd_01ma6tke4df6pvwbqetjxmfwme",
    sku: "SKU-01MA6TKE4DF6PVWBQETJXMFWME",
    name: "Kopi Arabica Gayo 250g",
    description: "Single-origin Aceh Gayo arabica, 250g.",
    price: 85000,
    stock: 38,
    is_active: true,
    created_at: createdAt,
    last_movement_at: order1At,
  },
  {
    id: "prd_01ma6tke4df6qap7a54hj1j3zb",
    sku: "SKU-01MA6TKE4DF6QAP7A54HJ1J3ZB",
    name: "Teh Hijau Melati 50s",
    description: "Jasmine green tea, 50 bags.",
    price: 35000,
    stock: 28,
    is_active: true,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
  {
    id: "prd_01ma6tke4df6qrdd36b238kwtw",
    sku: "SKU-01MA6TKE4DF6QRDD36B238KWTW",
    name: "Gula Aren Cair 500ml",
    description: "Liquid palm sugar, 500ml.",
    price: 28000,
    stock: 5,
    is_active: true,
    created_at: createdAt,
    last_movement_at: order2At,
  },
  {
    id: "prd_01ma6tke4df6r90de8phcgetf6",
    sku: "SKU-01MA6TKE4DF6R90DE8PHCGETF6",
    name: "Keripik Singkong Balado 150g",
    description: "Balado cassava chips, 150g.",
    price: 18000,
    stock: 0,
    is_active: true,
    created_at: createdAt,
    last_movement_at: null,
  },
  {
    id: "prd_01ma6tke4df6rtw3g7zbd1ck6j",
    sku: "SKU-01MA6TKE4DF6RTW3G7ZBD1CK6J",
    name: "Sambal Matah 200g",
    description: "Balinese raw sambal, 200g.",
    price: 32000,
    stock: 13,
    is_active: true,
    created_at: createdAt,
    last_movement_at: order1At,
  },
  {
    id: "prd_01ma6tke4df6s91x1a97v89j3g",
    sku: "SKU-01MA6TKE4DF6S91X1A97V89J3G",
    name: "Minyak Kelapa 1L",
    description: "Cooking coconut oil, 1L.",
    price: 45000,
    stock: 6,
    is_active: true,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
  {
    id: "prd_01ma6tke4df6svr793fyg4e2zm",
    sku: "SKU-01MA6TKE4DF6SVR793FYG4E2ZM",
    name: "Beras Pandan Wangi 5kg",
    description: "Pandan fragrant rice, 5kg.",
    price: 89000,
    stock: 20,
    is_active: true,
    created_at: createdAt,
    last_movement_at: cancel3At,
  },
  {
    id: "prd_01ma6tke4df6tbztbeepe8kbr2",
    sku: "SKU-01MA6TKE4DF6TBZTBEEPE8KBR2",
    name: "Kecap Manis 600ml",
    description: "Sweet soy sauce, 600ml.",
    price: 22000,
    stock: 0,
    is_active: true,
    created_at: createdAt,
    last_movement_at: null,
  },
  {
    id: "prd_01ma6tke4df6tv6ecskt74pk3y",
    sku: "SKU-01MA6TKE4DF6TV6ECSKT74PK3Y",
    name: "Susu UHT Full Cream 1L",
    description: "Full cream UHT milk, 1L.",
    price: 19000,
    stock: 50,
    is_active: true,
    created_at: createdAt,
    last_movement_at: cancel3At,
  },
  {
    id: "prd_01ma6tke4df6v9nm9rp5be30j8",
    sku: "SKU-01MA6TKE4DF6V9NM9RP5BE30J8",
    name: "Mi Instan Goreng isi 5",
    description: "Fried instant noodles, pack of 5.",
    price: 15000,
    stock: 8,
    is_active: true,
    created_at: createdAt,
    last_movement_at: order2At,
  },
  {
    id: "prd_01ma6tke4df6vvzw13tabmcmcw",
    sku: "SKU-01MA6TKE4DF6VVZW13TABMCMCW",
    name: "Sabun Cuci Piring 800ml",
    description: "Dishwashing liquid, 800ml.",
    price: 17500,
    stock: 12,
    is_active: true,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
  {
    id: "prd_01ma6tke4df6w91hcwcf03zd8a",
    sku: "SKU-01MA6TKE4DF6W91HCWCF03ZD8A",
    name: "Tisu Wajah 250 sheets",
    description: "Facial tissue, 250 sheets.",
    price: 14000,
    stock: 4,
    is_active: false,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
  {
    id: "prd_01ma6tke4df6wspw5g9gdk84a4",
    sku: "SKU-01MA6TKE4DF6WSPW5G9GDK84A4",
    name: "Air Mineral 600ml isi 24",
    description: "Mineral water, 24 x 600ml.",
    price: 48000,
    stock: 30,
    is_active: false,
    created_at: createdAt,
    last_movement_at: seedMovementAt,
  },
  {
    id: "prd_01ma6tke4df6x95f1df670rpv1",
    sku: "SKU-01MA6TKE4DF6X95F1DF670RPV1",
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
    id: "ord_01ma6tke4df6xtqnbmk61nkav9",
    customer: "PT Maju Jaya",
    status: "CREATED",
    total: 404000,
    created_at: order1At,
    cancelled_at: null,
    items: [
      {
        id: "oit_01ma6tke4df6za0smf1zyrn3bm",
        product_id: "prd_01ma6tke4df6pvwbqetjxmfwme",
        sku: "SKU-01MA6TKE4DF6PVWBQETJXMFWME",
        qty: 4,
        unit_price: 85000,
        line_total: 340000,
      },
      {
        id: "oit_01ma6tke4df6zrvbstta3h7mgb",
        product_id: "prd_01ma6tke4df6rtw3g7zbd1ck6j",
        sku: "SKU-01MA6TKE4DF6RTW3G7ZBD1CK6J",
        qty: 2,
        unit_price: 32000,
        line_total: 64000,
      },
    ],
  },
  {
    id: "ord_01ma6tke4df6ya6fr4b24jb1w3",
    customer: "Toko Sumber Rejeki",
    status: "CREATED",
    total: 114000,
    created_at: order2At,
    cancelled_at: null,
    items: [
      {
        id: "oit_01ma6tke4df708qfgdkkzm5ftv",
        product_id: "prd_01ma6tke4df6qrdd36b238kwtw",
        sku: "SKU-01MA6TKE4DF6QRDD36B238KWTW",
        qty: 3,
        unit_price: 28000,
        line_total: 84000,
      },
      {
        id: "oit_01ma6tke4df70th6njb0480tp5",
        product_id: "prd_01ma6tke4df6v9nm9rp5be30j8",
        sku: "SKU-01MA6TKE4DF6V9NM9RP5BE30J8",
        qty: 2,
        unit_price: 15000,
        line_total: 30000,
      },
    ],
  },
  {
    id: "ord_01ma6tke4df6ysv2kgnz2bnvbd",
    customer: "CV Nusantara",
    status: "CANCELLED",
    total: 273000,
    created_at: order3At,
    cancelled_at: cancel3At,
    items: [
      {
        id: "oit_01ma6tke4df719had1y6h976xj",
        product_id: "prd_01ma6tke4df6svr793fyg4e2zm",
        sku: "SKU-01MA6TKE4DF6SVR793FYG4E2ZM",
        qty: 2,
        unit_price: 89000,
        line_total: 178000,
      },
      {
        id: "oit_01ma6tke4df71sez2shvqqgm04",
        product_id: "prd_01ma6tke4df6tv6ecskt74pk3y",
        sku: "SKU-01MA6TKE4DF6TV6ECSKT74PK3Y",
        qty: 5,
        unit_price: 19000,
        line_total: 95000,
      },
    ],
  },
])

const seedIns: Array<[string, string, number]> = [
  ["mov_01ma6tke4df72b6tt7dt76pack", "prd_01ma6tke4df6pvwbqetjxmfwme", 42],
  ["mov_01ma6tke4df72r9wbqv68c00pm", "prd_01ma6tke4df6qap7a54hj1j3zb", 28],
  ["mov_01ma6tke4df73bd81nag3b449a", "prd_01ma6tke4df6qrdd36b238kwtw", 8],
  ["mov_01ma6tke4df73rf0pm40qq6amd", "prd_01ma6tke4df6rtw3g7zbd1ck6j", 15],
  ["mov_01ma6tke4df748rgz26p47btqc", "prd_01ma6tke4df6s91x1a97v89j3g", 6],
  ["mov_01ma6tke4df74shzx7703az67t", "prd_01ma6tke4df6svr793fyg4e2zm", 20],
  ["mov_01ma6tke4df75bc8jzxefxqe68", "prd_01ma6tke4df6tv6ecskt74pk3y", 50],
  ["mov_01ma6tke4df75t3qc3t71rpjpp", "prd_01ma6tke4df6v9nm9rp5be30j8", 10],
  ["mov_01ma6tke4df769zatc3pht72h7", "prd_01ma6tke4df6vvzw13tabmcmcw", 12],
  ["mov_01ma6tke4df76v1a75rz28afhd", "prd_01ma6tke4df6w91hcwcf03zd8a", 4],
  ["mov_01ma6tke4df77b1zrs91xp1f4s", "prd_01ma6tke4df6wspw5g9gdk84a4", 30],
  ["mov_01ma6tke4df77s2983bm109gqx", "prd_01ma6tke4df6x95f1df670rpv1", 3],
]

const movements = stockMovementSchema.array().parse([
  ...seedIns.map(([id, productId, qty]) => ({
    id,
    product_id: productId,
    type: "in" as const,
    qty,
    note: "initial stock (seed)",
    order_id: null,
    created_at: seedMovementAt,
  })),
  {
    id: "mov_01ma6tke4df78bzjb60x6wttjg",
    product_id: "prd_01ma6tke4df6pvwbqetjxmfwme",
    type: "out",
    qty: 4,
    note: "order #1",
    order_id: "ord_01ma6tke4df6xtqnbmk61nkav9",
    created_at: order1At,
  },
  {
    id: "mov_01ma6tke4df78taqe2kfcnn6p1",
    product_id: "prd_01ma6tke4df6rtw3g7zbd1ck6j",
    type: "out",
    qty: 2,
    note: "order #1",
    order_id: "ord_01ma6tke4df6xtqnbmk61nkav9",
    created_at: order1At,
  },
  {
    id: "mov_01ma6tke4df79anyw1hqpdfkva",
    product_id: "prd_01ma6tke4df6qrdd36b238kwtw",
    type: "out",
    qty: 3,
    note: "order #2",
    order_id: "ord_01ma6tke4df6ya6fr4b24jb1w3",
    created_at: order2At,
  },
  {
    id: "mov_01ma6tke4df79tdakt4bcfvpaq",
    product_id: "prd_01ma6tke4df6v9nm9rp5be30j8",
    type: "out",
    qty: 2,
    note: "order #2",
    order_id: "ord_01ma6tke4df6ya6fr4b24jb1w3",
    created_at: order2At,
  },
  {
    id: "mov_01ma6tke4df7abhzfc6s4dv4ey",
    product_id: "prd_01ma6tke4df6svr793fyg4e2zm",
    type: "out",
    qty: 2,
    note: "order #3",
    order_id: "ord_01ma6tke4df6ysv2kgnz2bnvbd",
    created_at: order3At,
  },
  {
    id: "mov_01ma6tke4df7atw74nkzy8xda5",
    product_id: "prd_01ma6tke4df6tv6ecskt74pk3y",
    type: "out",
    qty: 5,
    note: "order #3",
    order_id: "ord_01ma6tke4df6ysv2kgnz2bnvbd",
    created_at: order3At,
  },
  {
    id: "mov_01ma6tke4df7batbe97csc8g73",
    product_id: "prd_01ma6tke4df6svr793fyg4e2zm",
    type: "in",
    qty: 2,
    note: "cancel order #3",
    order_id: "ord_01ma6tke4df6ysv2kgnz2bnvbd",
    created_at: cancel3At,
  },
  {
    id: "mov_01ma6tke4df7br34phs5dt4j2y",
    product_id: "prd_01ma6tke4df6tv6ecskt74pk3y",
    type: "in",
    qty: 5,
    note: "cancel order #3",
    order_id: "ord_01ma6tke4df6ysv2kgnz2bnvbd",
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
    message: "Order 1 consumed 4 SKU-01MA6TKE4DF6PVWBQETJXMFWME and 2 SKU-01MA6TKE4DF6RTW3G7ZBD1CK6J.",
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
    message: "Order 2 consumed 3 SKU-01MA6TKE4DF6QRDD36B238KWTW and 2 SKU-01MA6TKE4DF6V9NM9RP5BE30J8.",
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
    message: "SKU-01MA6TKE4DF6R90DE8PHCGETF6 and SKU-01MA6TKE4DF6TBZTBEEPE8KBR2 have no stock on hand.",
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
