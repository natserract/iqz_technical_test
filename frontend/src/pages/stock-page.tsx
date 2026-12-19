import { BoxesIcon } from "lucide-react"
import { useState } from "react"
import { useRequest, useViews, view } from "react-fate"
import { CountLine, DataTable, PageHeader, SearchField, StatusBadge } from "@/design-system"
import { mockProducts } from "@/data/mock"
import { StockMovementView } from "@/fate/views"
import type { ProductEntity } from "@/fate/types"
import { formatDateTime } from "@/lib/format"

const StockProductView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
})

const mockProductsById = new Map(mockProducts.map((product) => [product.id, product]))

export function StockPage() {
  const [query, setQuery] = useState("")
  const { stockMovements, products } = useRequest({
    stockMovements: {
      args: { query },
      list: StockMovementView,
    },
    products: {
      args: { limit: 100 },
      list: StockProductView,
    },
  })
  const rows = useViews(StockMovementView, stockMovements)
  const productRows = useViews(StockProductView, products).filter((product) => product != null)
  const productsById = new Map(productRows.map((product) => [product.id, product]))
  const productsBySku = new Map(productRows.map((product) => [product.sku, product]))

  function productForMovement(productId: number) {
    const live = productsById.get(productId)
    if (live) return live
    const mock = mockProductsById.get(productId)
    return mock ? productsBySku.get(mock.sku) : undefined
  }

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader icon={BoxesIcon} title="Stock" />
      <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <CountLine label="Current movements" count={rows.length} />
        <SearchField
          label="Search stock movements"
          placeholder="Search stock..."
          value={query}
          onChange={setQuery}
        />
      </div>
      <DataTable
        rows={[...rows]}
        empty={query ? "No stock movements match this search." : "No stock movements yet."}
        columns={[
          {
            key: "id",
            header: "ID",
            cell: (row) => <span className="font-mono text-xs">{row.id}</span>,
          },
          {
            key: "sku",
            header: "SKU",
            cell: (row) => (
              <span className="font-mono text-xs">
                {productForMovement(row.product_id)?.sku ?? row.product_id}
              </span>
            ),
          },
          {
            key: "product",
            header: "Product",
            cell: (row) => {
              const name = productForMovement(row.product_id)?.name ?? `Product ${row.product_id}`
              return (
                <span className="block max-w-56 truncate" title={name}>
                  {name}
                </span>
              )
            },
          },
          {
            key: "type",
            header: "Type",
            cell: (row) => (
              <StatusBadge tone={row.type === "in" ? "success" : "warning"}>{row.type}</StatusBadge>
            ),
          },
          {
            key: "qty",
            header: "Qty",
            cell: (row) => <span className="font-mono text-xs">{row.qty}</span>,
          },
          {
            key: "note",
            header: "Note",
            cell: (row) => (
              <span className="block max-w-64 truncate" title={row.note ?? ""}>
                {row.note ?? "—"}
              </span>
            ),
          },
          {
            key: "order_id",
            header: "Order",
            cell: (row) => (
              <span className="font-mono text-xs">{row.order_id ?? "—"}</span>
            ),
          },
          {
            key: "created_at",
            header: "When",
            cell: (row) => (
              <span className="font-mono text-xs text-muted-foreground">
                {formatDateTime(row.created_at)}
              </span>
            ),
          },
        ]}
      />
    </div>
  )
}
