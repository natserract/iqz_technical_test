import { useState } from "react"
import { useFateClient, useView, view, type ViewRef } from "react-fate"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { updateProductRequestSchema } from "@/contracts"
import { ExcerptId } from "@/design-system"
import type { ProductEntity } from "@/fate/types"

export const ProductEditView = view<ProductEntity>()({
  id: true,
  sku: true,
  name: true,
  price: true,
  description: true,
  is_active: true,
  stock: true,
})

export function ProductEditForm({
  product,
  list,
  onCancel,
  onSaved,
}: {
  product: ViewRef<"Product">
  list: ReadonlyArray<ViewRef<"Product">>
  onCancel: () => void
  onSaved: () => Promise<void>
}) {
  const fate = useFateClient()
  const current = useView(ProductEditView, product)
  const [name, setName] = useState(current.name)
  const [price, setPrice] = useState(String(current.price))
  const [description, setDescription] = useState(current.description ?? "")
  const [isActive, setIsActive] = useState(current.is_active)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  return (
    <form
      className="grid w-full max-w-xl gap-3 rounded-lg border border-border p-3"
      onSubmit={(event) => {
        event.preventDefault()
        const parsed = updateProductRequestSchema.safeParse({
          name,
          price: Number(price),
          description: description.trim() === "" ? null : description,
          is_active: isActive,
        })
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message ?? "VALIDATION_ERROR")
          return
        }

        setPending(true)
        setError(null)
        void fate.mutations.product
          .update({
            input: { id: current.id, ...parsed.data },
            invalidate: [list],
            view: ProductEditView,
          })
          .then(async ({ error: mutationError }) => {
            if (mutationError) {
              setError(mutationError.message)
              return
            }
            await onSaved()
          })
          .catch((caught: unknown) => {
            setError(caught instanceof Error ? caught.message : "Update failed")
          })
          .finally(() => setPending(false))
      }}
    >
      <p className="text-xs text-muted-foreground">
        SKU <ExcerptId value={current.sku} /> and stock {current.stock} stay read-only.
      </p>
      <div className="grid gap-2">
        <Label htmlFor={`edit-name-${current.id}`}>Name</Label>
        <Input
          id={`edit-name-${current.id}`}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`edit-price-${current.id}`}>Price</Label>
        <Input
          id={`edit-price-${current.id}`}
          inputMode="numeric"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
        />
      </div>
      <div className="grid gap-2">
        <Label htmlFor={`edit-description-${current.id}`}>Description</Label>
        <Textarea
          id={`edit-description-${current.id}`}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
        />
        Active
      </label>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          Save
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
