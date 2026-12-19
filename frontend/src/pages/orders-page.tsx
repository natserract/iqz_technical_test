import { ShoppingCartIcon } from "lucide-react"
import { useState } from "react"
import { useRequest, useViews } from "react-fate"
import { CountLine, DataTable, PageHeader, SearchField, StatusBadge } from "@/design-system"
import { OrderView } from "@/fate/views"
import { formatDateTime, formatMoney } from "@/lib/format"

function orderTone(status: string) {
  if (status === "fulfilled" || status === "paid") return "success" as const
  if (status === "pending") return "warning" as const
  return "danger" as const
}

export function OrdersPage() {
  const [query, setQuery] = useState("")
  const { orders } = useRequest({
    orders: {
      args: { query },
      list: OrderView,
    },
  })
  const rows = useViews(OrderView, orders)

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader icon={ShoppingCartIcon} title="Orders" />
      <div className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <CountLine label="Current orders" count={rows.length} />
        <SearchField
          label="Search orders"
          placeholder="Search orders..."
          value={query}
          onChange={setQuery}
        />
      </div>
      <DataTable
        rows={[...rows]}
        empty={query ? "No orders match this search." : "No orders yet."}
        columns={[
          {
            key: "id",
            header: "Order",
            cell: (row) => <span className="font-mono text-xs">{row.id}</span>,
          },
          {
            key: "customer",
            header: "Customer",
            cell: (row) => (
              <span className="block max-w-48 truncate" title={row.customer}>
                {row.customer}
              </span>
            ),
          },
          {
            key: "items",
            header: "Items",
            cell: (row) => <span className="font-mono text-xs">{row.items.length}</span>,
          },
          {
            key: "status",
            header: "Status",
            cell: (row) => <StatusBadge tone={orderTone(row.status)}>{row.status}</StatusBadge>,
          },
          {
            key: "total",
            header: "Total",
            cell: (row) => <span className="font-mono text-xs">{formatMoney(row.total)}</span>,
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
