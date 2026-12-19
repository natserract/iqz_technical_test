import { PackageIcon } from "lucide-react"
import { useState } from "react"
import { useRequest, useViews } from "react-fate"
import { CountLine, DataTable, PageHeader, SearchField, StatusBadge } from "@/design-system"
import { ProductView } from "@/fate/views"
import { formatMoney } from "@/lib/format"

function productTone(status: string) {
  if (status === "active") return "success" as const
  if (status === "low") return "warning" as const
  return "danger" as const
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
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge tone={productTone(row.status)}>{row.status}</StatusBadge>,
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
