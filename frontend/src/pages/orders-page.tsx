import { ShoppingCartIcon } from "lucide-react"
import { useState } from "react"
import { useFateClient, useRefetch, useRequest, useViews } from "react-fate"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { CountLine, DataTable, ExcerptId, PageHeader, SearchField, StatusBadge } from "@/design-system"
import type { Order } from "@/contracts"
import { OrderView } from "@/fate/views"
import { readableCaughtError } from "@/lib/errors"
import { formatDateTime, formatMoney } from "@/lib/format"
import { refreshDashboard } from "@/lib/dashboard"
import { fetchOrder } from "@/lib/orders-api"
import { OrderCancelConfirm } from "@/pages/orders/order-cancel-confirm"
import { OrderCreateForm } from "@/pages/orders/order-create-form"
import { OrderDetailDialog } from "@/pages/orders/order-detail-dialog"
import { ProductTableView } from "@/pages/products/product-table"

function orderTone(status: string) {
  if (status === "CREATED") return "success" as const
  return "danger" as const
}

export function OrdersPage() {
  const fate = useFateClient()
  const [query, setQuery] = useState("")
  const [createOpen, setCreateOpen] = useState(false)
  const [detailOrder, setDetailOrder] = useState<Order | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const request = {
    orders: {
      args: { query },
      list: OrderView,
    },
  }
  const { orders } = useRequest(request)
  const refetch = useRefetch(request)
  const rows = useViews(OrderView, orders)

  async function refreshOrders() {
    await refetch()
  }

  async function refreshProducts() {
    await fate.request({
      products: {
        args: {
          status: "all",
          page: 1,
          limit: 20,
        },
        list: ProductTableView,
      },
    })
  }

  async function openOrder(orderId: string) {
    setDetailError(null)
    try {
      const order = await fetchOrder(orderId)
      setDetailOrder(order)
    } catch (caught: unknown) {
      setDetailOrder(null)
      setDetailError(readableCaughtError(caught, "Could not load this order."))
    }
  }

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader
        icon={ShoppingCartIcon}
        title="Orders"
        trailing={
          <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
            Create order
          </Button>
        }
      />
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create order</DialogTitle>
            <DialogDescription>
              Customer and one or more SKU quantities. Totals are calculated by the server.
            </DialogDescription>
          </DialogHeader>
          {createOpen ? (
            <OrderCreateForm
              onCancel={() => setCreateOpen(false)}
              onCreated={async (order) => {
                await refreshOrders()
                await refreshProducts()
                await refreshDashboard(fate)
                setCreateOpen(false)
                setDetailOrder(order)
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
      <Dialog
        open={detailOrder != null || detailError != null}
        onOpenChange={(open) => {
          if (!open) {
            setDetailOrder(null)
            setDetailError(null)
            setCancelOpen(false)
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Order detail</DialogTitle>
            <DialogDescription>Items, status, and the server-computed total.</DialogDescription>
          </DialogHeader>
          {detailError ? <p className="text-sm text-destructive">{detailError}</p> : null}
          {detailOrder ? (
            <OrderDetailDialog
              order={detailOrder}
              onCancelOrder={() => setCancelOpen(true)}
            />
          ) : null}
        </DialogContent>
      </Dialog>
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel order</DialogTitle>
            <DialogDescription>
              Confirm before cancelling this order and restoring stock.
            </DialogDescription>
          </DialogHeader>
          {detailOrder && cancelOpen ? (
            <OrderCancelConfirm
              order={detailOrder}
              onCancel={() => setCancelOpen(false)}
              onCancelled={async (cancelled) => {
                setDetailOrder(cancelled)
                setCancelOpen(false)
                await refreshOrders()
                await refreshProducts()
                await refreshDashboard(fate)
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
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
            cell: (row) => (
              <button
                type="button"
                className="rounded-sm text-left hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                onClick={() => {
                  void openOrder(row.id)
                }}
              >
                <ExcerptId value={row.id} />
              </button>
            ),
          },
          {
            key: "customer",
            header: "Customer",
            cell: (row) => (
              <button
                type="button"
                className="block max-w-48 truncate rounded-sm text-left hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                title={row.customer}
                onClick={() => {
                  void openOrder(row.id)
                }}
              >
                {row.customer}
              </button>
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
