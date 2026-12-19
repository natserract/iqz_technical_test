import { MoreHorizontalIcon } from "lucide-react"
import { useView, view, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { TableCell, TableRow } from "@/components/ui/table"
import { ExcerptId, StatusBadge } from "@/design-system"
import type { ProductEntity } from "@/fate/types"
import { formatDateTime, formatMoney } from "@/lib/format"
import { stockLabel, stockTone } from "@/pages/products/product-stock"

export const ProductRowView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
  stock: true,
  is_active: true,
  price: true,
  created_at: true,
})

export function ProductRow({
  product,
  onOpenDetail,
  onEdit,
  onAdjust,
  onHistory,
  onDelete,
}: {
  product: ViewRef<"Product">
  onOpenDetail: (product: ViewRef<"Product">) => void
  onEdit: (product: ViewRef<"Product">) => void
  onAdjust: (product: ViewRef<"Product">) => void
  onHistory: (product: ViewRef<"Product">) => void
  onDelete: (product: ViewRef<"Product">) => void
}) {
  const row = useView(ProductRowView, product)

  return (
    <TableRow className="border-border">
      <TableCell className="px-4 py-2.5 text-sm">
        <button
          type="button"
          className="rounded-sm text-left hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          onClick={() => onOpenDetail(product)}
        >
          <ExcerptId value={row.sku} />
        </button>
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm">
        <button
          type="button"
          className="block max-w-56 truncate rounded-sm text-left hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          title={row.name}
          onClick={() => onOpenDetail(product)}
        >
          {row.name}
        </button>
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
          onHistory={onHistory}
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
  onHistory,
  onDelete,
}: {
  product: ViewRef<"Product">
  onEdit: (product: ViewRef<"Product">) => void
  onAdjust: (product: ViewRef<"Product">) => void
  onHistory: (product: ViewRef<"Product">) => void
  onDelete: (product: ViewRef<"Product">) => void
}) {
  return (
    <div className="flex gap-2">
      <Button type="button" size="sm" variant="outline" onClick={() => onEdit(product)}>
        Edit
      </Button>
      <Button type="button" size="sm" variant="destructive" onClick={() => onDelete(product)}>
        Delete
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" size="icon-sm" variant="outline" aria-label="More actions">
            <MoreHorizontalIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 min-w-44">
          <DropdownMenuItem onSelect={() => onAdjust(product)}>Manage Stock</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onHistory(product)}>Check Histories</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
