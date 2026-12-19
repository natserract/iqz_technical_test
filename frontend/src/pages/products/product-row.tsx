import { useView, view, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"
import { ExcerptId, StatusBadge } from "@/design-system"
import type { ProductEntity } from "@/fate/types"
import { formatDateTime, formatMoney } from "@/lib/format"

export const ProductRowView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
  stock: true,
  is_active: true,
  price: true,
  created_at: true,
})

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

export function ProductRow({
  product,
  onEdit,
  onAdjust,
  onDelete,
}: {
  product: ViewRef<"Product">
  onEdit: (product: ViewRef<"Product">) => void
  onAdjust: (product: ViewRef<"Product">) => void
  onDelete: (product: ViewRef<"Product">) => void
}) {
  const row = useView(ProductRowView, product)

  return (
    <TableRow className="border-border">
      <TableCell className="px-4 py-2.5 text-sm">
        <ExcerptId value={row.sku} />
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm">
        <span className="block max-w-56 truncate" title={row.name}>
          {row.name}
        </span>
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm">
        <span className="font-mono text-xs">{row.stock}</span>
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm">
        <StatusBadge tone={stockTone(row.stock)}>{stockLabel(row.stock)}</StatusBadge>
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm">
        <StatusBadge tone={row.is_active ? "success" : "muted"}>
          {row.is_active ? "active" : "inactive"}
        </StatusBadge>
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm">
        <span className="font-mono text-xs">{formatMoney(row.price)}</span>
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm">
        <span className="font-mono text-xs text-muted-foreground">{formatDateTime(row.created_at)}</span>
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm">
        <ProductRowActions
          product={product}
          onEdit={onEdit}
          onAdjust={onAdjust}
          onDelete={onDelete}
        />
      </TableCell>
    </TableRow>
  )
}

export function ProductRowActions({
  product,
  onEdit,
  onAdjust,
  onDelete,
}: {
  product: ViewRef<"Product">
  onEdit: (product: ViewRef<"Product">) => void
  onAdjust: (product: ViewRef<"Product">) => void
  onDelete: (product: ViewRef<"Product">) => void
}) {
  return (
    <div className="flex gap-2">
      <Button type="button" size="sm" variant="outline" onClick={() => onEdit(product)}>
        Edit
      </Button>
      <Button type="button" size="sm" variant="outline" onClick={() => onAdjust(product)}>
        Stock
      </Button>
      <Button type="button" size="sm" variant="destructive" onClick={() => onDelete(product)}>
        Delete
      </Button>
    </div>
  )
}
