import { useView, view, type ViewRef } from "react-fate"
import { ExcerptId } from "@/design-system"
import type { ProductEntity } from "@/fate/types"
import { ProductMovementHistory } from "@/pages/stock/movement-history"

export const ProductHistoryView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
})

export function ProductHistoryDialog({ product }: { product: ViewRef<"Product"> }) {
  const current = useView(ProductHistoryView, product)

  return (
    <div className="grid gap-3">
      <p className="text-xs text-muted-foreground">
        {current.name} · SKU <ExcerptId value={current.sku} />
      </p>
      <ProductMovementHistory productId={current.id} empty="No stock movements yet." />
    </div>
  )
}
