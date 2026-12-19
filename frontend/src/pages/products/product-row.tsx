import { useState } from "react"
import { useFateClient, useView, view, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"
import { StatusBadge } from "@/design-system"
import type { ProductEntity } from "@/fate/types"
import { formatMoney } from "@/lib/format"
import { ProductEditForm, ProductEditView } from "@/pages/products/product-edit-form"

export const ProductRowView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
  stock: true,
  is_active: true,
  price: true,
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
  list,
  onChanged,
  onError,
}: {
  product: ViewRef<"Product">
  list: ReadonlyArray<ViewRef<"Product">>
  onChanged: () => Promise<void>
  onError: (message: string | null) => void
}) {
  const row = useView(ProductRowView, product)

  return (
    <TableRow className="border-border">
      <TableCell className="px-4 py-2.5 text-sm">
        <span className="font-mono text-xs">{row.id}</span>
      </TableCell>
      <TableCell className="px-4 py-2.5 text-sm">
        <span className="font-mono text-xs">{row.sku}</span>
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
        <ProductRowActions
          product={product}
          list={list}
          onChanged={onChanged}
          onError={onError}
        />
      </TableCell>
    </TableRow>
  )
}

export function ProductRowActions({
  product,
  list,
  onChanged,
  onError,
}: {
  product: ViewRef<"Product">
  list: ReadonlyArray<ViewRef<"Product">>
  onChanged: () => Promise<void>
  onError: (message: string | null) => void
}) {
  const fate = useFateClient()
  const row = useView(ProductEditView, product)
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  return (
    <div className="flex min-w-56 flex-col items-start gap-2">
      <div className="flex gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => setEditing((open) => !open)}>
          {editing ? "Close" : "Edit"}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="destructive"
          disabled={pending}
          onClick={() => {
            setPending(true)
            setError(null)
            onError(null)
            void fate.mutations.product
              .delete({
                input: { id: row.id },
                delete: true,
                invalidate: [list],
              })
              .then(async ({ error: mutationError }) => {
                if (mutationError) {
                  setError(mutationError.message)
                  onError(mutationError.message)
                  return
                }
                await onChanged()
              })
              .catch((caught: unknown) => {
                const message = caught instanceof Error ? caught.message : "Delete failed"
                setError(message)
                onError(message)
              })
              .finally(() => setPending(false))
          }}
        >
          Delete
        </Button>
      </div>
      {error ? <p className="max-w-56 text-xs text-destructive">{error}</p> : null}
      {editing ? (
        <ProductEditForm
          product={product}
          list={list}
          onCancel={() => setEditing(false)}
          onSaved={async () => {
            setEditing(false)
            await onChanged()
          }}
        />
      ) : null}
    </div>
  )
}
