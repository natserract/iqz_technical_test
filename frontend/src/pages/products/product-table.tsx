import { view, type ViewRef } from "react-fate"
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { ProductEntity } from "@/fate/types"
import { ProductEditView } from "@/pages/products/product-edit-form"
import { ProductRow, ProductRowView } from "@/pages/products/product-row"
import { ProductStockAdjustView } from "@/pages/products/product-stock-adjust-form"

export const ProductTableView = view<ProductEntity>()({
  ...ProductRowView,
  ...ProductEditView,
  ...ProductStockAdjustView,
})

export function ProductTable({
  products,
  empty,
  onEdit,
  onAdjust,
  onDelete,
}: {
  products: ReadonlyArray<ViewRef<"Product">>
  empty: string
  onEdit: (product: ViewRef<"Product">) => void
  onAdjust: (product: ViewRef<"Product">) => void
  onDelete: (product: ViewRef<"Product">) => void
}) {
  if (products.length === 0) {
    return (
      <div className="flex min-h-48 items-center justify-center border-t border-border px-4 text-sm text-muted-foreground">
        {empty}
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border hover:bg-transparent">
          <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">SKU</TableHead>
          <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">Name</TableHead>
          <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">Stock</TableHead>
          <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">Level</TableHead>
          <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">Active</TableHead>
          <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">Price</TableHead>
          <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">Created</TableHead>
          <TableHead className="h-9 px-4 text-xs font-medium text-muted-foreground">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <ProductRow
            key={String(product.id)}
            product={product}
            onEdit={onEdit}
            onAdjust={onAdjust}
            onDelete={onDelete}
          />
        ))}
      </TableBody>
    </Table>
  )
}
