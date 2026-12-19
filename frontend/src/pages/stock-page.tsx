import { BoxesIcon } from "lucide-react"
import { useState } from "react"
import { useRequest, view } from "react-fate"
import { CountLine, PageHeader, SearchField } from "@/design-system"
import type { ProductEntity } from "@/fate/types"
import { ProductMovementHistory } from "@/pages/stock/movement-history"
import {
  ProductAutocomplete,
  type StockProductOption,
} from "@/pages/stock/product-autocomplete"

const StockCountView = view<ProductEntity>()({
  id: true,
})

export function StockPage() {
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<StockProductOption | null>(null)
  const { products } = useRequest({
    products: {
      args: { limit: 100 },
      list: StockCountView,
    },
  })

  return (
    <div className="flex min-h-full flex-col">
      <PageHeader icon={BoxesIcon} title="Stock" />
      <div className="px-4 py-3">
        <CountLine label="Current products" count={products.length} />
      </div>
      <div
        className={
          selected
            ? "flex flex-col items-center gap-3 px-4 pb-3"
            : "flex min-h-64 flex-1 flex-col items-center justify-center gap-3 px-4"
        }
      >
        <ProductAutocomplete
          selected={selected}
          onSelect={setSelected}
          onClear={() => {
            setSelected(null)
            setQuery("")
          }}
        />
        {selected ? null : (
          <p className="text-sm text-muted-foreground">Search and select a product to see movements.</p>
        )}
      </div>
      {selected ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-col gap-3 px-4 pb-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              {selected.name} · {selected.sku}
            </p>
            <SearchField
              label="Search stock movements"
              placeholder="Search stock..."
              value={query}
              onChange={setQuery}
            />
          </div>
          <ProductMovementHistory
            productId={selected.id}
            query={query}
            empty={query ? "No stock movements match this search." : "No stock movements yet."}
          />
        </div>
      ) : null}
    </div>
  )
}
