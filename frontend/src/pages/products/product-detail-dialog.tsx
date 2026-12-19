import { useView, view, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import { DialogFooter } from "@/components/ui/dialog"
import { StatusBadge } from "@/design-system"
import type { ProductEntity } from "@/fate/types"
import { formatDateTime, formatMoney } from "@/lib/format"
import { stockLabel, stockTone } from "@/pages/products/product-stock"

export const ProductDetailView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
  description: true,
  price: true,
  stock: true,
  is_active: true,
  created_at: true,
  last_movement_at: true,
})

export function ProductDetailDialog({
  product,
  onManageStock,
  onCheckHistories,
}: {
  product: ViewRef<"Product">
  onManageStock: () => void
  onCheckHistories: () => void
}) {
  const current = useView(ProductDetailView, product)

  return (
    <div className="grid gap-4">
      <dl className="grid gap-3 text-sm">
        <DetailItem label="Name" value={current.name} />
        <DetailItem label="SKU" value={current.sku} mono />
        <DetailItem label="Description" value={current.description ?? "—"} />
        <div className="grid grid-cols-2 gap-3">
          <DetailItem label="Price" value={formatMoney(current.price)} mono />
          <DetailItem label="Stock" value={String(current.stock)} mono />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1">
            <dt className="text-xs text-muted-foreground">Level</dt>
            <dd>
              <StatusBadge tone={stockTone(current.stock)}>{stockLabel(current.stock)}</StatusBadge>
            </dd>
          </div>
          <div className="grid gap-1">
            <dt className="text-xs text-muted-foreground">Status</dt>
            <dd>
              <StatusBadge tone={current.is_active ? "success" : "muted"}>
                {current.is_active ? "active" : "inactive"}
              </StatusBadge>
            </dd>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <DetailItem label="Created" value={formatDateTime(current.created_at)} mono />
          <DetailItem
            label="Last movement"
            value={current.last_movement_at ? formatDateTime(current.last_movement_at) : "—"}
            mono
          />
        </div>
      </dl>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCheckHistories}>
          Check Histories
        </Button>
        <Button type="button" onClick={onManageStock}>
          Manage Stock
        </Button>
      </DialogFooter>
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
