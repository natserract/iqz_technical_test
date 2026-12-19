import { SearchIcon, XIcon } from "lucide-react"
import { useEffect, useId, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Product } from "@/contracts"
import { fetchOrderProducts } from "@/lib/orders-api"

export type OrderSkuOption = {
  sku: string
  name: string
  stock: number
}

export function OrderSkuPicker({
  id,
  selected,
  invalid,
  describedBy,
  onSelect,
  onTypedSku,
}: {
  id: string
  selected: OrderSkuOption | null
  invalid: boolean
  describedBy?: string
  onSelect: (product: OrderSkuOption | null) => void
  onTypedSku: (sku: string) => void
}) {
  const listId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(selectedLabel(selected))
  const [products, setProducts] = useState<OrderSkuOption[]>([])
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    if (selected) {
      setQuery(selectedLabel(selected))
    }
  }, [selected])

  useEffect(() => {
    if (!open) {
      return
    }

    let cancelled = false
    const search = query.trim()
    const showingSelected = selected != null && search === selectedLabel(selected)
    setLoading(true)
    setLoadError(null)
    void fetchOrderProducts(showingSelected ? "" : search)
      .then((rows) => {
        if (cancelled) {
          return
        }
        setProducts(rows.map(toOption))
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Could not load products.")
          setProducts([])
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [open, query, selected])

  useEffect(() => {
    if (!open) {
      return
    }

    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current?.contains(event.target as Node)) {
        return
      }
      setOpen(false)
      if (selected) {
        setQuery(selectedLabel(selected))
      }
    }

    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [open, selected])

  return (
    <div ref={rootRef} className="relative">
      <SearchIcon
        className="pointer-events-none absolute top-1/2 left-2.5 z-10 size-3.5 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-invalid={invalid}
        aria-describedby={describedBy}
        placeholder="Search products..."
        value={query}
        className={selected ? "pr-9 pl-8" : "pl-8"}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onChange={(event) => {
          const next = event.target.value
          setQuery(next)
          setOpen(true)
          onTypedSku(next.trim().toUpperCase())
          if (selected) {
            onSelect(null)
          }
        }}
          onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation()
            setOpen(false)
            if (selected) {
              setQuery(selectedLabel(selected))
            }
          }
        }}
      />
      {selected ? (
        <Button
          type="button"
          size="icon-xs"
          variant="ghost"
          aria-label="Clear SKU"
          className="absolute top-1/2 right-1.5 -translate-y-1/2"
          onClick={() => {
            onSelect(null)
            onTypedSku("")
            setQuery("")
            setOpen(false)
          }}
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
          {loading ? (
            <p className="px-2 py-1.5 text-sm text-muted-foreground">Loading products...</p>
          ) : loadError ? (
            <p className="px-2 py-1.5 text-sm text-destructive">{loadError}</p>
          ) : products.length === 0 ? (
            <p className="px-2 py-1.5 text-sm text-muted-foreground">No products match this search.</p>
          ) : (
            <ul className="grid gap-0.5">
              {products.map((product) => (
                <li key={product.sku}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={product.sku === selected?.sku}
                    className="flex w-full flex-col rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                    onClick={() => {
                      onSelect(product)
                      setQuery(selectedLabel(product))
                      setOpen(false)
                    }}
                  >
                    <span>{product.name}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {product.sku} · stock {product.stock}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  )
}

function selectedLabel(selected: OrderSkuOption | null) {
  if (!selected) {
    return ""
  }
  return `${selected.name} · ${selected.sku}`
}

function toOption(product: Product): OrderSkuOption {
  return { sku: product.sku, name: product.name, stock: product.stock }
}
