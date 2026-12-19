import { BoxesIcon } from "lucide-react"
import { useState } from "react"
import { useRequest, useViews, view } from "react-fate"
import { CountLine, DataTable, ExcerptId, PageHeader, SearchField, StatusBadge } from "@/design-system"
import { StockMovementView } from "@/fate/views"
import type { ProductEntity } from "@/fate/types"
import { excerptId, formatDateTime } from "@/lib/format"

const StockProductView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
})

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
  const productRows = useViews(StockProductView, products)
  const productsById = new Map(
    productRows.filter((product) => product != null).map((product) => [product.id, product]),
  )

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
            cell: (row) => <ExcerptId value={row.id} />,
          },
          {
            key: "sku",
            header: "SKU",
            cell: (row) => (
              <ExcerptId value={productsById.get(row.product_id)?.sku ?? row.product_id} />
            ),
          },
          {
            key: "product",
            header: "Product",
            cell: (row) => {
              const name =
                productsById.get(row.product_id)?.name ?? `Product ${excerptId(row.product_id)}`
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
            cell: (row) => <ExcerptId value={row.order_id} />,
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
