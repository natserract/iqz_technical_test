import { BoxesIcon } from "lucide-react"
import { useState } from "react"
import { useRequest, useViews } from "react-fate"
import { CountLine, DataTable, PageHeader, SearchField, StatusBadge } from "@/design-system"
import { ProductView, StockMovementView } from "@/fate/views"
import { formatDateTime } from "@/lib/format"

export function StockPage() {
  const [query, setQuery] = useState("")
  const { stockMovements, products } = useRequest({
    stockMovements: {
      args: { query },
      list: StockMovementView,
    },
    products: {
      list: ProductView,
    },
  })
  const rows = useViews(StockMovementView, stockMovements)
  const productRows = useViews(ProductView, products)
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
            cell: (row) => <span className="font-mono text-xs">{row.id}</span>,
          },
          {
            key: "sku",
            header: "SKU",
            cell: (row) => (
              <span className="font-mono text-xs">
                {productsById.get(row.product_id)?.sku ?? row.product_id}
              </span>
            ),
          },
          {
            key: "product",
            header: "Product",
            cell: (row) => {
              const name = productsById.get(row.product_id)?.name ?? `Product ${row.product_id}`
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
