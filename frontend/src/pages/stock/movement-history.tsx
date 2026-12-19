import { Suspense } from "react"
import { useRequest, useViews } from "react-fate"
import { DataTable, ExcerptId, StatusBadge } from "@/design-system"
import { StockMovementView } from "@/fate/views"
import { formatDateTime } from "@/lib/format"

export function ProductMovementHistory({
  productId,
  query,
  empty,
}: {
  productId: string
  query?: string
  empty: string
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-32 items-center justify-center text-sm text-muted-foreground">
          Loading movements...
        </div>
      }
    >
      <ProductMovementHistoryTable productId={productId} query={query} empty={empty} />
    </Suspense>
  )
}

function ProductMovementHistoryTable({
  productId,
  query,
  empty,
}: {
  productId: string
  query?: string
  empty: string
}) {
  const { stockMovements } = useRequest(
    {
      stockMovements: {
        args: { product_id: productId, query },
        list: StockMovementView,
      },
    },
    { mode: "network-only" },
  )
  const rows = useViews(StockMovementView, stockMovements)

  return (
    <DataTable
      rows={[...rows]}
      empty={empty}
      columns={[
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
  )
}
