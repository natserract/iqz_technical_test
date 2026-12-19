import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { ExcerptId, StatusBadge } from "@/design-system"
import type { Order } from "@/contracts"
import { formatDateTime, formatMoney } from "@/lib/format"

function orderTone(status: Order["status"]) {
  if (status === "CREATED") return "success" as const
  return "danger" as const
}

export function OrderDetailDialog({
  order,
  onCancelOrder,
}: {
  order: Order
  onCancelOrder: () => void
}) {
  return (
    <div className="grid gap-4">
      <dl className="grid gap-3 text-sm">
        <DetailItem label="Order" value={order.id} mono />
        <DetailItem label="Customer" value={order.customer} />
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1">
            <dt className="text-xs text-muted-foreground">Status</dt>
            <dd>
              <StatusBadge tone={orderTone(order.status)}>{order.status}</StatusBadge>
            </dd>
          </div>
          <DetailItem label="Total" value={formatMoney(order.total)} mono />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <DetailItem label="Created" value={formatDateTime(order.created_at)} mono />
          <DetailItem
            label="Cancelled"
            value={order.cancelled_at ? formatDateTime(order.cancelled_at) : "—"}
            mono
          />
        </div>
      </dl>
      <div className="grid gap-2">
        <p className="text-xs text-muted-foreground">Items</p>
        <ul className="grid gap-2">
          {order.items.map((item) => (
            <li key={item.id} className="rounded-lg border border-border p-2 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <ExcerptId value={item.sku} />
                  <p className="font-mono text-xs text-muted-foreground">
                    {item.qty} × {formatMoney(item.unit_price)}
                  </p>
                </div>
                <span className="font-mono text-xs">{formatMoney(item.line_total)}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {order.status === "CREATED" ? (
        <DialogFooter>
          <Button type="button" variant="destructive" onClick={onCancelOrder}>
            Cancel order
          </Button>
        </DialogFooter>
      ) : null}
    </div>
  )
}

function DetailItem({
  label,
  value,
  mono = false,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="grid gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={mono ? "font-mono text-xs" : undefined}>{value}</dd>
    </div>
  )
}
