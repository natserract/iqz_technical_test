import { BoxesIcon } from "lucide-react"
import { useState } from "react"
import { useRequest, useViews } from "react-fate"
import { CountLine, DataTable, PageHeader, SearchField, StatusBadge } from "@/design-system"
import { StockAdjustmentView } from "@/fate/views"
import { formatDateTime } from "@/lib/format"

export function StockPage() {
  const [query, setQuery] = useState("")
  const { stockAdjustments } = useRequest({
    stockAdjustments: {
      args: { query },
      list: StockAdjustmentView,
    },
  })
  const rows = useViews(StockAdjustmentView, stockAdjustments)

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader icon={BoxesIcon} title="Stock" />
      <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <CountLine label="Current adjustments" count={rows.length} />
        <SearchField
          label="Search stock adjustments"
          placeholder="Search stock..."
          value={query}
          onChange={setQuery}
        />
      </div>
      <DataTable
        rows={[...rows]}
        empty={query ? "No stock adjustments match this search." : "No stock adjustments yet."}
        columns={[
          {
            key: "sku",
            header: "SKU",
            cell: (row) => <span className="font-mono text-xs">{row.sku}</span>,
          },
          {
            key: "product",
            header: "Product",
            cell: (row) => (
              <span className="block max-w-56 truncate" title={row.productName}>
                {row.productName}
              </span>
            ),
          },
          {
            key: "direction",
            header: "Direction",
            cell: (row) => (
              <StatusBadge tone={row.direction === "in" ? "success" : "warning"}>
                {row.direction}
              </StatusBadge>
            ),
          },
          {
            key: "delta",
            header: "Delta",
            cell: (row) => (
              <span className="font-mono text-xs">
                {row.delta > 0 ? `+${row.delta}` : row.delta}
              </span>
            ),
          },
          {
            key: "reason",
            header: "Reason",
            cell: (row) => (
              <span className="block max-w-64 truncate" title={row.reason}>
                {row.reason}
              </span>
            ),
          },
          {
            key: "createdAt",
            header: "When",
            cell: (row) => (
              <span className="font-mono text-xs text-muted-foreground">
                {formatDateTime(row.createdAt)}
              </span>
            ),
          },
        ]}
      />
    </div>
  )
}
