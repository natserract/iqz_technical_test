import { SearchIcon, XIcon } from "lucide-react"
import { Suspense, useEffect, useId, useRef, useState } from "react"
import { useRequest, useViews, view } from "react-fate"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ProductEntity } from "@/fate/types"

export type StockProductOption = {
  id: string
  sku: string
  name: string
}

const StockProductView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
})

const DEFAULT_LIMIT = 5
const SEARCH_LIMIT = 100

export function ProductAutocomplete({
  selected,
  onSelect,
  onClear,
}: {
  selected: StockProductOption | null
  onSelect: (product: StockProductOption) => void
  onClear: () => void
}) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(selected?.name ?? "")

  function clearProduct() {
    onClear()
    setQuery("")
    setOpen(false)
  }

  useEffect(() => {
    if (!open) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current?.contains(event.target as Node)) {
        return
      }
      setOpen(false)
      setQuery(selected?.name ?? "")
    }

    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [open, selected])

  return (
    <div ref={rootRef} className="relative w-full max-w-md">
      <label className="relative block">
        <span className="sr-only">Search products</span>
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-label="Search products"
          placeholder="Search products..."
          value={query}
          className={selected ? "h-9 bg-background pr-9 pl-8" : "h-9 bg-background pl-8"}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value)
            setOpen(true)
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setOpen(false)
              setQuery(selected?.name ?? "")
            }
          }}
        />
      </label>
      {selected ? (
        <Button
          type="button"
          size="icon-xs"
          variant="ghost"
          aria-label="Clear product"
          className="absolute top-1/2 right-1.5 -translate-y-1/2"
          onClick={clearProduct}
        >
          <XIcon />
        </Button>
      ) : null}
      {open ? (
        <div
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"
        >
          <Suspense
            fallback={<p className="px-2 py-1.5 text-sm text-muted-foreground">Loading products...</p>}
          >
            <ProductSuggestionList
              query={query}
              selected={selected}
              onSelect={(product) => {
                onSelect(product)
                setQuery(product.name)
                setOpen(false)
              }}
            />
          </Suspense>
        </div>
      ) : null}
    </div>
  )
}

function ProductSuggestionList({
  query,
  selected,
  onSelect,
}: {
  query: string
  selected: StockProductOption | null
  onSelect: (product: StockProductOption) => void
}) {
  const search = query.trim()
  const showingSelectedName = selected != null && search === selected.name
  const showDefaultProducts = search === "" || showingSelectedName
  const { products } = useRequest({
    products: {
      args: showDefaultProducts ? { limit: DEFAULT_LIMIT } : { search, limit: SEARCH_LIMIT },
      list: StockProductView,
    },
  })
  const rows = useViews(StockProductView, products).filter((product) => product != null)
  const visible = showDefaultProducts
    ? rows
    : rows.filter(
        (product) =>
          product.name.toLowerCase().includes(search.toLowerCase()) ||
          product.sku.toLowerCase().includes(search.toLowerCase()),
      )

  if (visible.length === 0) {
    return <p className="px-2 py-1.5 text-sm text-muted-foreground">No products match this search.</p>
  }

  return (
    <ul className="grid gap-0.5">
      {visible.map((product) => (
        <li key={product.id}>
          <button
            type="button"
            role="option"
            aria-selected={product.id === selected?.id}
            className="flex w-full flex-col rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
            onClick={() => onSelect({ id: product.id, sku: product.sku, name: product.name })}
          >
            <span>{product.name}</span>
            <span className="font-mono text-xs text-muted-foreground">{product.sku}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
