import { PackageIcon } from "lucide-react"
import { useState } from "react"
import { useRequest, useViews } from "react-fate"
import { CountLine, DataTable, PageHeader, SearchField, StatusBadge } from "@/design-system"
import { ProductView } from "@/fate/views"
import { formatMoney } from "@/lib/format"

function stockLabel(stock: number) {
  if (stock === 0) return "out"
  if (stock <= 10) return "low"
  return "in stock"
}

function stockTone(stock: number) {
  if (stock === 0) return "danger" as const
  if (stock <= 10) return "warning" as const
  return "success" as const
}

export function ProductsPage() {
  const [query, setQuery] = useState("")
  const { products } = useRequest({
    products: {
      args: { query },
      list: ProductView,
    },
  })
  const rows = useViews(ProductView, products)

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader icon={PackageIcon} title="Products" />
      <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <CountLine label="Current products" count={rows.length} />
        <SearchField
          label="Search products"
          placeholder="Search products..."
          value={query}
          onChange={setQuery}
        />
      </div>
      <DataTable
        rows={[...rows]}
        empty={query ? "No products match this search." : "No products yet."}
        columns={[
          {
            key: "id",
            header: "ID",
            cell: (row) => <span className="font-mono text-xs">{row.id}</span>,
          },
          {
            key: "sku",
            header: "SKU",
            cell: (row) => <span className="font-mono text-xs">{row.sku}</span>,
          },
          {
            key: "name",
            header: "Name",
            cell: (row) => (
              <span className="block max-w-56 truncate" title={row.name}>
                {row.name}
              </span>
            ),
          },
          {
            key: "stock",
            header: "Stock",
            cell: (row) => <span className="font-mono text-xs">{row.stock}</span>,
          },
          {
            key: "stock-level",
            header: "Level",
            cell: (row) => (
              <StatusBadge tone={stockTone(row.stock)}>{stockLabel(row.stock)}</StatusBadge>
            ),
          },
          {
            key: "is_active",
            header: "Active",
            cell: (row) => (
              <StatusBadge tone={row.is_active ? "success" : "muted"}>
                {row.is_active ? "active" : "inactive"}
              </StatusBadge>
            ),
          },
          {
            key: "price",
            header: "Price",
            cell: (row) => <span className="font-mono text-xs">{formatMoney(row.price)}</span>,
          },
        ]}
      />
    </div>
  )
}
